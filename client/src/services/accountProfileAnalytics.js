/**
 * accountProfileAnalytics.js — Real-Time Unified Account Identity & Multi-Module Intelligence Engine
 *
 * Guarantees:
 * 1. NEVER displays stale placeholder profile data ("Học Viên Nhí Mới", "hocvien_moi@kidsenglish.edu.vn", "0900 000 000")
 *    when a real authenticated user is logged in — auto-heals & synchronizes directly from verified user identity.
 * 2. Aggregates 100% REAL live progress across EVERY module:
 *    - Learning Progress Hub (Stars, EN Vocab, ZH Vocab, Streak, HSK Lessons & Exams)
 *    - HSK 3.0 Vocab Bank + English Theory A0-C2 + Chinese Theory HSK 1-9
 *    - Super Arena 300 Stages, 6-Skill Cognitive Mastery, Arena IQ Elo & 8 Super Games 3D
 *    - Dino Runner Pro Records (Best Dist, Best Score, Evo Level, Bosses Defeated)
 *    - System-Wide Mistake Notebook Pro (Active, Repeated, Mastered, Mastery Rate)
 *    - Per-Account Attendance Ledger (14-day calendar, Streak, Longest Streak, Today's Sessions)
 *    - Dynamic 12-Achievement Calculator with real numeric progress!
 */

import {
  getCurrentAccountInfo,
  getAccountAttendanceSummary,
  canAccessSystemOperations,
  isMinhAnhPlannerAccount
} from './accountSessionEngine.js';
import { getUnifiedProgressSnapshot } from './learningProgressHub.js';
import { getSuperArenaState } from './superArenaStorage.js';
import { computeArenaMasterPlan } from './arenaAdaptiveDirector.js';
import { getMistakeNotebook, computeNotebookAnalytics } from './mistakeNotebookService.js';
import { TOTAL_STAGES } from './superArenaEngine.js';
import { VAULT_ACTIONS_KEY } from './userStateVault.js';

const PLACEHOLDER_NAMES = new Set(['học viên nhí mới', 'hoc vien nhi moi', 'bé mới học', 'be moi hoc', '']);
const PLACEHOLDER_EMAILS = new Set(['hocvien_moi@kidsenglish.edu.vn', 'demo@kidsenglish.edu.vn', '']);
const PLACEHOLDER_PHONES = new Set(['0900 000 000', '0900000000', '']);

function safeParseJson(key, fallback = null) {
  try {
    if (typeof localStorage === 'undefined') return fallback;
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function safeCountCollection(val) {
  if (Array.isArray(val)) return val.length;
  if (val && typeof val === 'object') return Object.keys(val).length;
  return 0;
}

export function isPlaceholderName(val = '') {
  return PLACEHOLDER_NAMES.has(String(val || '').trim().toLowerCase());
}

export function isPlaceholderEmail(val = '') {
  return PLACEHOLDER_EMAILS.has(String(val || '').trim().toLowerCase());
}

export function isPlaceholderPhone(val = '') {
  return PLACEHOLDER_PHONES.has(String(val || '').trim().toLowerCase());
}

export function isFutureBirthday(dateStr = '') {
  if (!dateStr) return false;
  const ts = Date.parse(dateStr);
  if (Number.isNaN(ts)) return false;
  // Reject future dates AND newborn placeholder dates (< 2 years old from legacy reset bug)
  return ts > Date.now() - 2 * 365 * 86400_000;
}

export function getRolePresentation(userObj = null, actorFallback = '') {
  const role = String(userObj?.role || (actorFallback === 'bao_nguyen' ? 'admin' : actorFallback === 'parent_user' ? 'parent' : 'student')).toLowerCase();
  if (role === 'admin') {
    return {
      role: 'admin',
      badge: '👑 Quản Trị Viên Hệ Thống',
      shortLabel: 'Admin',
      badgeCls: 'bg-amber-500/25 text-amber-200 border-amber-400/60',
      defaultAvatar: '👨‍💼'
    };
  }
  if (role === 'parent') {
    return {
      role: 'parent',
      badge: '👨‍👩‍👧 Phụ Huynh Đồng Hành',
      shortLabel: 'Phụ Huynh',
      badgeCls: 'bg-cyan-500/25 text-cyan-200 border-cyan-400/60',
      defaultAvatar: '🌟'
    };
  }
  return {
    role: 'student',
    badge: isMinhAnhPlannerAccount(userObj) ? '👧 Học Viên Ưu Tú • Minh Anh' : '🎓 Học Viên Học Viện',
    shortLabel: 'Học Viên',
    badgeCls: 'bg-pink-500/25 text-pink-200 border-pink-400/60',
    defaultAvatar: '👧'
  };
}

/**
 * Resolves the authoritative profile for the logged-in user, automatically healing any
 * stale placeholder fields ("Học Viên Nhí Mới", "hocvien_moi@...", future birthday) from
 * real authenticated `v5_user_info` & `getCurrentAccountInfo()`.
 */
export function resolveVerifiedProfile(currentActor = '', currentUserProp = null) {
  const storedUser = safeParseJson('v5_user_info', null);
  const authUser = currentUserProp && typeof currentUserProp === 'object' ? currentUserProp : storedUser;
  const acctInfo = getCurrentAccountInfo();
  const saved = safeParseJson('kids_user_profile_data', null) || {};
  const roleMeta = getRolePresentation(authUser, currentActor);

  const verifiedName =
    authUser?.displayName ||
    authUser?.display_name ||
    authUser?.name ||
    acctInfo?.meta?.displayName ||
    (currentActor === 'bao_nguyen' ? 'Lê Lương Bảo Nguyên' : 'Học Viên Học Viện');
  const verifiedEmail =
    authUser?.email ||
    acctInfo?.meta?.email ||
    (currentActor === 'bao_nguyen' ? 'baonguyen@kidsenglish.edu.vn' : '');
  const verifiedUsername =
    authUser?.username ||
    acctInfo?.meta?.username ||
    currentActor ||
    acctInfo?.accountId ||
    'learner';

  const cleanFullName = !isPlaceholderName(saved.fullName) ? saved.fullName : verifiedName;
  const cleanNickname = !isPlaceholderName(saved.nickname)
    ? saved.nickname
    : (String(verifiedName).split(' ').slice(-2).join(' ') || verifiedName);
  const cleanEmail = !isPlaceholderEmail(saved.email) ? saved.email : (verifiedEmail || 'Chưa cập nhật email');
  const cleanPhone = !isPlaceholderPhone(saved.phone) ? saved.phone : '';
  const cleanBirthday = saved.birthday && !isFutureBirthday(saved.birthday) ? saved.birthday : '';
  const cleanAvatar = saved.avatarIcon && saved.avatarIcon !== '🐣' ? saved.avatarIcon : roleMeta.defaultAvatar;
  const cleanMotto =
    saved.motto && !/Khởi đầu hành trình Tiếng Anh siêu vui mỗi ngày/i.test(saved.motto)
      ? saved.motto
      : 'Mỗi ngày tiến bộ một bước — Chinh phục Song Ngữ Anh & Trung! ✨';

  const profile = {
    fullName: cleanFullName,
    nickname: cleanNickname,
    email: cleanEmail,
    phone: cleanPhone,
    birthday: cleanBirthday,
    gender: saved.gender || (roleMeta.role === 'admin' ? 'Nam' : 'Nữ'),
    schoolGrade: saved.schoolGrade || '',
    targetLevel: saved.targetLevel || (typeof localStorage !== 'undefined' ? localStorage.getItem('kids_target_level') || 'L6 • HSK 4' : 'L6 • HSK 4'),
    dailyGoalMinutes: Number(saved.dailyGoalMinutes) || (typeof localStorage !== 'undefined' ? Number(localStorage.getItem('kids_daily_goal_minutes')) || 30 : 30),
    motto: cleanMotto,
    coverTheme: saved.coverTheme || 'gradient-purple',
    avatarIcon: cleanAvatar
  };

  return {
    authUser,
    accountId: acctInfo?.accountId || verifiedUsername,
    username: verifiedUsername,
    roleMeta,
    canAccessSystemOps: canAccessSystemOperations(authUser),
    isMinhAnh: isMinhAnhPlannerAccount(authUser),
    profile
  };
}

export function computeAcademicLevelFromXP(xp = 0) {
  const safeXp = Math.max(0, Math.round(Number(xp) || 0));
  // Smooth progressive curve: Lv1 = 0, Lv2 = 400, Lv3 = 950, ...
  let level = 1;
  let threshold = 0;
  let step = 400;
  while (level < 99 && safeXp >= threshold + step) {
    threshold += step;
    level += 1;
    step = Math.round(step * 1.16);
  }
  const intoLevel = safeXp - threshold;
  const pct = Math.max(0, Math.min(100, Math.round((intoLevel / Math.max(1, step)) * 100)));
  const rankTitle =
    level >= 30 ? '🌟 Học Giả Song Ngữ Đại Sư'
      : level >= 20 ? '👑 Quán Quân Đấu Trường'
        : level >= 12 ? '🚀 Chiến Binh Ngôn Ngữ'
          : level >= 6 ? '⚡ Nhà Thám Hiểm Tri Thức'
            : '🌱 Tân Binh Học Viện';
  return {
    level,
    rankTitle,
    currentLevelXp: intoLevel,
    nextLevelSpan: step,
    xpToNext: Math.max(0, step - intoLevel),
    progressPct: pct
  };
}

/**
 * Computes a complete, verified multi-module account intelligence report
 * spanning identity, unified XP/stars/mastery, 6-skill AI analytics,
 * 300-stage & 8-game records, Mistake Notebook, 14-day attendance,
 * 12 real dynamic achievements, and Vault activity timeline.
 */
export function computeComprehensiveAccountReport({
  currentActor = '',
  currentUser = null,
  propStars = 0,
  propMasteredCount = 0,
  propTotalXP = 0,
  propSelectedLevel = 'L1'
} = {}) {
  const identity = resolveVerifiedProfile(currentActor, currentUser);
  const hub = getUnifiedProgressSnapshot();
  const arenaState = getSuperArenaState();
  const notebook = getMistakeNotebook();
  const nbStats = computeNotebookAnalytics(notebook);
  const attendance = getAccountAttendanceSummary(identity.accountId);
  const dinoSave = safeParseJson('kids_dino_runner_upgrades_v1', {}) || {};
  const hsk30Mastered = safeCountCollection(safeParseJson('kids_hsk30_vocab_mastered_v1', []));
  const enTheoryMastered = safeCountCollection(safeParseJson('kids_en_theory_mastered_v1', []));
  const zhTheoryMastered = safeCountCollection(safeParseJson('kids_zh_theory_mastered_v1', []));
  const recentVaultActions = (safeParseJson(VAULT_ACTIONS_KEY, []) || []).slice(0, 20);

  const stars = Math.max(Number(propStars) || 0, Number(hub?.stars) || 0);
  const arenaXP = Number(arenaState?.xp) || 0;
  const coins = Number(arenaState?.coins) || 0;
  const unifiedTotalXP = Math.max(Number(propTotalXP) || 0, Number(hub?.totalXP) || 0, stars * 10 + arenaXP);
  const levelInfo = computeAcademicLevelFromXP(unifiedTotalXP);

  const enVocabMastered = Math.max(Number(propMasteredCount) || 0, Number(hub?.enMastered) || 0);
  const zhVocabMastered = Math.max(Number(hub?.zhMastered) || 0, hsk30Mastered);
  const arenaCorrect = Number(arenaState?.totalCorrect) || 0;
  const arenaSolved = Number(arenaState?.totalSolved) || 0;
  const arenaAccuracyPct = arenaSolved > 0 ? Math.round((arenaCorrect / arenaSolved) * 100) : 0;
  const stagesCleared = Object.values(arenaState?.clearedStages || {}).filter((s) => s?.passed).length;
  const campaignStars = Object.values(arenaState?.clearedStages || {}).reduce(
    (sum, s) => sum + (s?.passed ? Math.max(0, Math.min(3, Number(s.stars) || 0)) : 0),
    0
  );

  // True multi-module mastery count (NEVER shows fake "0 Từ" when the learner has real Arena/HSK/Theory mastery!)
  const totalMasteredKnowledge =
    enVocabMastered + zhVocabMastered + enTheoryMastered + zhTheoryMastered + Math.floor(arenaCorrect / 2);

  let aiPlan = null;
  try {
    aiPlan = computeArenaMasterPlan(arenaState, null, null);
  } catch {}

  const streakDays = Math.max(Number(attendance?.streakDays) || 0, Number(hub?.streakDays) || 0);
  const dinoBestDist = Number(dinoSave?.bestDist) || 0;
  const dinoBestScore = Number(dinoSave?.bestScore) || 0;
  const dinoEvoLv = Math.max(1, Number(dinoSave?.evoLv) || 1);
  const monopolyWins = Number(arenaState?.games?.monopolyWins) || 0;
  const monopolyBestWealth = Number(arenaState?.games?.monopolyBestWealth) || 0;

  // 12 REAL Dynamically Calculated Achievements (Zero hardcoded fake unlocks!)
  const achievements = [
    {
      id: 'ach_checkin',
      icon: '📅',
      title: 'Chăm Chỉ Điểm Danh',
      desc: 'Điểm danh học tập ít nhất 3 ngày',
      current: attendance.totalDaysCheckedIn || 0,
      target: 3
    },
    {
      id: 'ach_streak7',
      icon: '🔥',
      title: 'Chiến Binh 7 Ngày',
      desc: 'Duy trì chuỗi học 7 ngày liên tiếp',
      current: Math.max(streakDays, attendance.longestStreak || 0),
      target: 7
    },
    {
      id: 'ach_stars500',
      icon: '⭐',
      title: 'Thợ Săn Ngôi Sao',
      desc: 'Tích lũy 500 Ngôi Sao thành tích',
      current: stars,
      target: 500
    },
    {
      id: 'ach_stars2000',
      icon: '🌟',
      title: 'Siêu Sao Học Viện',
      desc: 'Chạm mốc 2,000 Ngôi Sao lấp lánh',
      current: stars,
      target: 2000
    },
    {
      id: 'ach_vocab50',
      icon: '📚',
      title: 'Kho Từ Song Ngữ',
      desc: 'Làm chủ 50 đơn vị kiến thức Anh–Trung',
      current: totalMasteredKnowledge,
      target: 50
    },
    {
      id: 'ach_arena100',
      icon: '🧠',
      title: 'Bậc Thầy Bài Tập',
      desc: 'Giải đúng 100 câu trong Đấu Trường',
      current: arenaCorrect,
      target: 100
    },
    {
      id: 'ach_stage10',
      icon: '🗺️',
      title: 'Chinh Phục 300 Ải',
      desc: 'Vượt qua 10 ải chiến dịch đầu tiên',
      current: stagesCleared,
      target: 10
    },
    {
      id: 'ach_dino1000',
      icon: '🦖',
      title: 'Kỵ Sĩ Khủng Long',
      desc: 'Đạt kỷ lục chạy 1,000m trong Dino Pro',
      current: dinoBestDist,
      target: 1000
    },
    {
      id: 'ach_monopoly',
      icon: '🎩',
      title: 'Tỉ Phú Tri Thức',
      desc: 'Thắng ít nhất 1 trận Cờ Tỉ Phú 3D',
      current: monopolyWins,
      target: 1
    },
    {
      id: 'ach_mistake_fix',
      icon: '📓',
      title: 'Khắc Tinh Lỗi Sai',
      desc: 'Ôn và làm chủ 5 câu trong Sổ Tay Lỗi Sai',
      current: nbStats.masteredCount,
      target: 5
    },
    {
      id: 'ach_theory',
      icon: '📘',
      title: 'Nhà Ngữ Pháp Trẻ',
      desc: 'Hoàn thành 5 chuyên đề Lý Thuyết Anh/Trung',
      current: enTheoryMastered + zhTheoryMastered,
      target: 5
    },
    {
      id: 'ach_elo1400',
      icon: '🏆',
      title: 'Cao Thủ Elo 1400',
      desc: 'Đạt chỉ số Arena IQ Elo từ 1,400 trở lên',
      current: aiPlan?.profile?.elo || 1000,
      target: 1400
    }
  ].map((a) => {
    const pct = Math.min(100, Math.round((Math.min(a.current, a.target) / Math.max(1, a.target)) * 100));
    return { ...a, pct, unlocked: a.current >= a.target };
  });

  // Account Completeness & Health Score (0-100)
  const profileChecks = [
    !isPlaceholderName(identity.profile.fullName),
    !isPlaceholderEmail(identity.profile.email) && identity.profile.email.includes('@'),
    Boolean(identity.profile.phone),
    Boolean(identity.profile.birthday),
    Boolean(attendance.todayCheckedIn),
    nbStats.activeCount === 0 || nbStats.masteryRatePct >= 50
  ];
  const accountHealthScore = Math.round((profileChecks.filter(Boolean).length / profileChecks.length) * 100);

  return {
    identity,
    selectedLevel: propSelectedLevel || 'L1',
    stars,
    coins,
    unifiedTotalXP,
    levelInfo,
    accountHealthScore,
    mastery: {
      totalMasteredKnowledge,
      enVocabMastered,
      zhVocabMastered,
      enTheoryMastered,
      zhTheoryMastered,
      hskLessonsDone: Number(hub?.hskLessonsDone) || 0,
      hskExamsPassed: Number(hub?.hskExamsPassed) || 0
    },
    arena: {
      xp: arenaXP,
      solved: arenaSolved,
      correct: arenaCorrect,
      accuracyPct: arenaAccuracyPct,
      bestStreak: Number(arenaState?.bestStreak) || 0,
      stagesCleared,
      totalStages: TOTAL_STAGES,
      campaignStars,
      highestTier: Number(arenaState?.highestTier) || 1,
      elo: aiPlan?.profile?.elo || 1000,
      division: aiPlan?.profile?.division || { emoji: '🌱', name: 'Tân Binh' },
      skills: aiPlan?.profile?.skills || [],
      langBalance: aiPlan?.profile?.langBalance || { enSharePct: 50, zhSharePct: 50, enAccPct: 0, zhAccPct: 0 },
      coachSummary: aiPlan?.coachSummary || 'Hãy tiếp tục luyện đều mỗi ngày để nâng hạng Elo!',
      primaryMission: aiPlan?.primaryMission || null,
      games: {
        dinoBestDist,
        dinoBestScore,
        dinoEvoLv,
        bossesDefeated: Number(dinoSave?.bossesDefeated) || 0,
        monopolyWins,
        monopolyBestWealth,
        towerBestFloor: Number(arenaState?.games?.towerBestFloor) || 0,
        mazesEscaped: Number(arenaState?.games?.mazesEscaped) || 0,
        treasuresFound: Number(arenaState?.games?.treasuresFound) || 0
      }
    },
    mistakes: nbStats,
    attendance: {
      ...attendance,
      streakDays
    },
    achievements,
    unlockedAchievementsCount: achievements.filter((a) => a.unlocked).length,
    recentVaultActions
  };
}
