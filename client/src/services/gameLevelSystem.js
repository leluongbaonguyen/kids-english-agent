/**
 * gameLevelSystem.js — Unified OOP 100-Level Difficulty & Progression Architecture
 * (Cấp 1: Cơ Bản 🌱 -> Cấp 100: ĐỊA NGỤC 💀🔥)
 *
 * Uses clean class inheritance & encapsulation:
 * - BaseGameLevelEngine: shared clamping, 10 difficulty realms, boss cadence, reward curves & cloud-synced storage
 * - 9 Specialized Subclasses extending BaseGameLevelEngine for every single game in the system!
 */

import { getGameHellState } from './gameHellModeEngine.js';

export const MAX_GAME_LEVEL = 100;
export const GAME_LEVELS_STORAGE_KEY = 'kids_game_levels_100_v1';
export const GAME_LEVEL_UPDATED_EVENT = 'kids-game-levels-100-updated';

export const LEVEL_REALMS_100 = [
  { id: 'r1', index: 1, min: 1, max: 10, name: 'Cơ Bản', emoji: '🌱', tier: 1, badgeCls: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/45', accent: '#34d399', isHell: false },
  { id: 'r2', index: 2, min: 11, max: 20, name: 'Tập Sự', emoji: '🌿', tier: 2, badgeCls: 'bg-teal-500/20 text-teal-200 border-teal-400/45', accent: '#2dd4bf', isHell: false },
  { id: 'r3', index: 3, min: 21, max: 30, name: 'Tinh Anh', emoji: '⚡', tier: 3, badgeCls: 'bg-cyan-500/20 text-cyan-200 border-cyan-400/45', accent: '#38bdf8', isHell: false },
  { id: 'r4', index: 4, min: 31, max: 40, name: 'Cao Thủ', emoji: '🔷', tier: 4, badgeCls: 'bg-sky-500/20 text-sky-200 border-sky-400/45', accent: '#60a5fa', isHell: false },
  { id: 'r5', index: 5, min: 41, max: 50, name: 'Đại Sư', emoji: '💎', tier: 5, badgeCls: 'bg-indigo-500/20 text-indigo-200 border-indigo-400/45', accent: '#818cf8', isHell: false },
  { id: 'r6', index: 6, min: 51, max: 60, name: 'Chiến Thần', emoji: '⚔️', tier: 6, badgeCls: 'bg-violet-500/20 text-violet-200 border-violet-400/45', accent: '#a78bfa', isHell: false },
  { id: 'r7', index: 7, min: 61, max: 70, name: 'Huyền Thoại', emoji: '👑', tier: 7, badgeCls: 'bg-fuchsia-500/20 text-fuchsia-200 border-fuchsia-400/45', accent: '#e879f9', isHell: false },
  { id: 'r8', index: 8, min: 71, max: 80, name: 'Siêu Thần', emoji: '✨', tier: 7, badgeCls: 'bg-amber-500/20 text-amber-200 border-amber-400/45', accent: '#fbbf24', isHell: false },
  { id: 'r9', index: 9, min: 81, max: 90, name: 'Hỗn Mang', emoji: '🌋', tier: 8, badgeCls: 'bg-orange-500/25 text-orange-200 border-orange-400/55', accent: '#fb923c', isHell: false },
  { id: 'r10', index: 10, min: 91, max: 100, name: 'ĐỊA NGỤC', emoji: '💀', tier: 8, badgeCls: 'bg-rose-600/30 text-rose-100 border-rose-400/70', accent: '#fb7185', isHell: true }
];

function readStoreMap() {
  try {
    if (typeof localStorage === 'undefined') return {};
    const parsed = JSON.parse(localStorage.getItem(GAME_LEVELS_STORAGE_KEY) || '{}');
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeStoreMap(map) {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(GAME_LEVELS_STORAGE_KEY, JSON.stringify(map));
    }
  } catch {}
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(GAME_LEVEL_UPDATED_EVENT, { detail: map }));
  }
}

/**
 * Base class encapsulating all 100-level math, realm classification, boss checkpoints & storage.
 */
export class BaseGameLevelEngine {
  #gameId;
  #title;

  constructor(gameId, title) {
    this.#gameId = String(gameId || 'generic');
    this.#title = String(title || gameId);
  }

  get gameId() {
    return this.#gameId;
  }

  get title() {
    return this.#title;
  }

  clampLevel(level = 1) {
    const n = Math.floor(Number(level) || 1);
    return Math.max(1, Math.min(MAX_GAME_LEVEL, n));
  }

  getRealm(level = 1) {
    const lv = this.clampLevel(level);
    return LEVEL_REALMS_100[Math.min(LEVEL_REALMS_100.length - 1, Math.floor((lv - 1) / 10))];
  }

  isBossLevel(level = 1) {
    const lv = this.clampLevel(level);
    return lv % 10 === 0;
  }

  getAcademicTier(level = 1) {
    return this.getRealm(level).tier;
  }

  getBaseCurve(level = 1) {
    const lv = this.clampLevel(level);
    const t = (lv - 1) / (MAX_GAME_LEVEL - 1); // 0.0 -> 1.0
    const realm = this.getRealm(lv);
    const isBoss = this.isBossLevel(lv);
    const isHell = realm.isHell;
    const hellState = getGameHellState(this.#gameId);
    const activeHell = isHell || hellState.isHellActive;
    // Smooth exponential-linear curve: gentle at Lv1..30, terrifying at Lv71..100 + Hell Overdrive!
    const baseDiff = 1 + t * 1.45 + Math.pow(t, 2.4) * 1.35 + (isBoss ? 0.18 : 0);
    const difficultyMult = Number((baseDiff * hellState.speedMult).toFixed(2));
    const baseReward = 1 + t * 2.4 + (isBoss ? 0.5 : 0) + (isHell ? 0.8 : 0);
    const rewardMult = Number((baseReward * hellState.rewardMult).toFixed(2));
    const rawTimer = Math.round((28 - t * 17 - (isHell ? 2 : 0)) * hellState.timerMult);
    const timerSec = Math.max(5, rawTimer);
    const passPct = Math.min(98, Math.round(60 + t * 28 + (activeHell ? 6 : 0)));
    return {
      gameId: this.#gameId,
      level: lv,
      maxLevel: MAX_GAME_LEVEL,
      progressRatio: t,
      realm,
      academicTier: realm.tier,
      isBoss,
      isHell: activeHell,
      hellTierId: hellState.tierId,
      hellRewardMult: hellState.rewardMult,
      hellSpeedMult: hellState.speedMult,
      hellHazardMult: hellState.hazardMult,
      hellObstaclesEnabled: hellState.hellObstaclesEnabled || isHell,
      difficultyMult,
      rewardMult,
      timerSec,
      passPct
    };
  }

  /** Overridden by each specialized game engine subclass */
  getConfig(level = 1) {
    return this.getBaseCurve(level);
  }

  getProgress() {
    const all = readStoreMap();
    const raw = all[this.#gameId];
    const cleared = raw?.cleared && typeof raw.cleared === 'object' ? raw.cleared : {};
    const clearedNums = Object.keys(cleared).map(Number).filter((n) => n >= 1 && n <= MAX_GAME_LEVEL);
    const highestCleared = clearedNums.length ? Math.max(...clearedNums) : 0;
    const currentLevel = this.clampLevel(raw?.currentLevel || Math.min(MAX_GAME_LEVEL, highestCleared + 1));
    const totalStars = Object.values(cleared).reduce((sum, entry) => sum + Math.max(0, Math.min(3, Number(entry?.stars) || 0)), 0);
    return {
      gameId: this.#gameId,
      currentLevel,
      highestCleared,
      clearedCount: clearedNums.length,
      totalStars,
      cleared
    };
  }

  setCurrentLevel(level = 1) {
    const lv = this.clampLevel(level);
    const all = readStoreMap();
    const prev = all[this.#gameId] || { cleared: {} };
    all[this.#gameId] = { ...prev, currentLevel: lv, updatedAt: Date.now() };
    writeStoreMap(all);
    return this.getProgress();
  }

  completeLevel(level = 1, stars = 3, score = 0) {
    const lv = this.clampLevel(level);
    const safeStars = Math.max(1, Math.min(3, Math.round(Number(stars) || 1)));
    const safeScore = Math.max(0, Math.round(Number(score) || 0));
    const all = readStoreMap();
    const prev = all[this.#gameId] || { cleared: {} };
    const prevCleared = prev.cleared && typeof prev.cleared === 'object' ? { ...prev.cleared } : {};
    const oldEntry = prevCleared[String(lv)];
    prevCleared[String(lv)] = {
      stars: Math.max(oldEntry?.stars || 0, safeStars),
      bestScore: Math.max(oldEntry?.bestScore || 0, safeScore),
      clearedAt: Date.now()
    };
    const nextSuggested = Math.min(MAX_GAME_LEVEL, Math.max(Number(prev.currentLevel) || 1, lv + 1));
    all[this.#gameId] = {
      ...prev,
      currentLevel: nextSuggested,
      cleared: prevCleared,
      updatedAt: Date.now()
    };
    writeStoreMap(all);
    return this.getProgress();
  }
}

export class DinoLevelEngine extends BaseGameLevelEngine {
  constructor() {
    super('dino_runner', 'Khủng Long Chạy Vô Cực');
  }
  getConfig(level = 1) {
    const base = this.getBaseCurve(level);
    const t = base.progressRatio;
    return {
      ...base,
      baseSpeed: Math.round(305 + t * 245 + (base.isHell ? 35 : 0)),
      gapFactor: Number(Math.max(0.62, 1.12 - t * 0.44 - (base.isHell ? 0.05 : 0)).toFixed(2)),
      targetDistM: Math.round(280 + Math.floor((base.level - 1) / 5) * 45),
      bossIntervalM: Math.max(200, Math.round(320 - t * 90)),
      bossHp: Math.round(4 + t * 18 + (base.isBoss ? 5 : 0) + (base.isHell ? 6 : 0)),
      bossFireIntervalSec: Number(Math.max(0.85, 2.25 - t * 1.18 - (base.isHell ? 0.16 : 0)).toFixed(2)),
      coinMult: Number((1 + t * 2.5 + (base.isHell ? 0.8 : 0)).toFixed(2))
    };
  }
}

export class TowerLevelEngine extends BaseGameLevelEngine {
  constructor() {
    super('tower', 'Chinh Phục Tháp Trí Tuệ');
  }
  getConfig(level = 1) {
    const base = this.getBaseCurve(level);
    const t = base.progressRatio;
    return {
      ...base,
      hpBonus: Math.floor(t * 4) + (base.isBoss ? 1 : 0) + (base.isHell ? 2 : 0),
      playerStartHp: base.isHell ? 3 : 4,
      questionTimerSec: Math.max(9, base.timerSec),
      bossNamePrefix: base.isHell ? '🔥 Địa Ngục' : base.isBoss ? '👑 Đại Vương' : base.realm.emoji
    };
  }
}

export class MazeLevelEngine extends BaseGameLevelEngine {
  constructor() {
    super('maze', 'Mê Cung Ngôn Ngữ');
  }
  getConfig(level = 1) {
    const base = this.getBaseCurve(level);
    const t = base.progressRatio;
    return {
      ...base,
      gateBonus: Math.floor(t * 5) + (base.isHell ? 2 : 0),
      fogRadius: base.isHell ? 1 : t > 0.55 ? 1 : 2,
      questionTimerSec: Math.max(10, base.timerSec)
    };
  }
}

export class TreasureLevelEngine extends BaseGameLevelEngine {
  constructor() {
    super('treasure', 'Kho Báu Đảo Tri Thức');
  }
  getConfig(level = 1) {
    const base = this.getBaseCurve(level);
    const t = base.progressRatio;
    return {
      ...base,
      extraTraps: Math.floor(t * 6) + (base.isHell ? 3 : 0),
      keysNeeded: Math.min(5, 3 + (base.level >= 51 ? 1 : 0) + (base.level >= 85 ? 1 : 0)),
      questionTimerSec: Math.max(10, base.timerSec)
    };
  }
}

export class PetLevelEngine extends BaseGameLevelEngine {
  constructor() {
    super('pet', 'Đền Thú Cưng Tri Thức');
  }
  getConfig(level = 1) {
    const base = this.getBaseCurve(level);
    return {
      ...base,
      questionsPerDrill: base.isHell ? 5 : base.level >= 41 ? 4 : 3,
      xpBonusMult: base.rewardMult,
      questionTimerSec: Math.max(10, base.timerSec)
    };
  }
}

export class GardenLevelEngine extends BaseGameLevelEngine {
  constructor() {
    super('garden', 'Nông Trại Cây Tri Thức');
  }
  getConfig(level = 1) {
    const base = this.getBaseCurve(level);
    return {
      ...base,
      questionsPerWater: base.isHell ? 4 : 3,
      harvestMult: base.rewardMult,
      questionTimerSec: Math.max(10, base.timerSec)
    };
  }
}

export class BrainShowLevelEngine extends BaseGameLevelEngine {
  constructor() {
    super('brain_sprint', 'Siêu Trí Tuệ Show');
  }
  getConfig(level = 1) {
    const base = this.getBaseCurve(level);
    const t = base.progressRatio;
    return {
      ...base,
      baseTimerSec: Math.max(8, Math.round(24 - t * 14 - (base.isHell ? 2 : 0))),
      scoreMult: Number((1 + t * 3.0 + (base.isHell ? 1.0 : 0)).toFixed(2)),
      flashMs: Math.max(1100, Math.round(3200 - t * 1900))
    };
  }
}

export class MonopolyLevelEngine extends BaseGameLevelEngine {
  constructor() {
    super('monopoly', 'Cờ Tỉ Phú Song Ngữ 3D');
  }
  getConfig(level = 1) {
    const base = this.getBaseCurve(level);
    const t = base.progressRatio;
    return {
      ...base,
      rentMult: Number((1 + t * 1.6 + (base.isHell ? 0.6 : 0)).toFixed(2)),
      rivalBoost: Number((1 + t * 1.2).toFixed(2)),
      questionTimerSec: Math.max(10, base.timerSec)
    };
  }
}

export class MemoryLevelEngine extends BaseGameLevelEngine {
  constructor() {
    super('memory_match', 'Lật Thẻ Trí Nhớ 3D');
  }
  getConfig(level = 1) {
    const base = this.getBaseCurve(level);
    const t = base.progressRatio;
    const vocabCycle = ['L1', 'COLOR', 'NUM', 'L2', 'BIO', 'L3', 'ENC', 'L4', 'L5', 'L6'];
    const vocabLevelId = vocabCycle[Math.min(vocabCycle.length - 1, Math.floor((base.level - 1) / 10))];
    const difficultyId =
      base.level <= 15 ? 'easy' :
      base.level <= 35 ? 'starter' :
      base.level <= 60 ? 'medium' :
      base.level <= 82 ? 'hard' : 'master';
    const pairs =
      difficultyId === 'easy' ? 3 :
      difficultyId === 'starter' ? 4 :
      difficultyId === 'medium' ? 6 :
      difficultyId === 'hard' ? 8 : 10;
    const timeLimitSec = Math.max(22, Math.round(pairs * 14 - t * 34 - (base.isHell ? 10 : 0)));
    return {
      ...base,
      vocabLevelId,
      difficultyId,
      pairs,
      timeLimitSec
    };
  }
}

export const GAME_LEVEL_ENGINES = Object.freeze({
  dino_runner: new DinoLevelEngine(),
  tower: new TowerLevelEngine(),
  maze: new MazeLevelEngine(),
  treasure: new TreasureLevelEngine(),
  pet: new PetLevelEngine(),
  garden: new GardenLevelEngine(),
  brain_sprint: new BrainShowLevelEngine(),
  monopoly: new MonopolyLevelEngine(),
  memory_match: new MemoryLevelEngine()
});

export function getGameLevelEngine(gameId) {
  return GAME_LEVEL_ENGINES[gameId] || new BaseGameLevelEngine(gameId, gameId);
}

export function getAllGames100Summary() {
  return Object.values(GAME_LEVEL_ENGINES).map((eng) => {
    const prog = eng.getProgress();
    const realm = eng.getRealm(prog.currentLevel);
    return {
      gameId: eng.gameId,
      title: eng.title,
      currentLevel: prog.currentLevel,
      highestCleared: prog.highestCleared,
      clearedCount: prog.clearedCount,
      totalStars: prog.totalStars,
      realm
    };
  });
}

export function subscribeGameLevelUpdates(callback) {
  if (typeof window === 'undefined' || typeof callback !== 'function') return () => {};
  window.addEventListener(GAME_LEVEL_UPDATED_EVENT, callback);
  window.addEventListener('kids-account-switched', callback);
  window.addEventListener('kids-vault-restored', callback);
  return () => {
    window.removeEventListener(GAME_LEVEL_UPDATED_EVENT, callback);
    window.removeEventListener('kids-account-switched', callback);
    window.removeEventListener('kids-vault-restored', callback);
  };
}
