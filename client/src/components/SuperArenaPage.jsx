import React, { useState, useEffect, useMemo, useCallback, useRef, Suspense } from 'react';
import { GameFullscreenContext, useGameFullscreen } from '../utils/gameFullscreen.js';
import FoldableSection from './FoldableSection.jsx';
import {
  BANK_TARGET_PER_MODE,
  TOTAL_TIERS,
  STAGES_PER_TIER,
  TOTAL_STAGES,
  MAX_CAMPAIGN_STARS,
  ARENA_TIERS,
  ARENA_ACHIEVEMENTS,
  EXERCISE_MODES,
  BRAIN_GAMES,
  DAILY_ARENA_MISSIONS,
  getPetEvolution,
  getRankTitleForTier,
  getNextUniqueExerciseBatch,
  buildWrongBookBatch,
  getExerciseTierStats,
  getMergedArenaTiers,
  getCampaignStageBlueprint,
  makeStageKey,
  isStageUnlocked,
  computeUnlockedAchievements,
  ACADEMIC_2000_TOTAL,
  getAcademic2000Summary,
  getNextAcademic2000Batch,
  UNIVERSAL_2000_TOTAL,
  getUniversal2000Summary,
  getUniversal2000Batch
} from '../services/superArenaEngine.js';
import {
  getSuperArenaState,
  subscribeSuperArenaUpdates,
  updateArenaPreferences,
  recordArenaSessionResult,
  reportArenaStatsToServer,
  removeWrongExercise,
  claimDailyArenaMission,
  claimDailyArenaChest,
  fetchMyArenaPolicy
} from '../services/superArenaStorage.js';
import {
  computeArenaMasterPlan,
  buildAdaptiveSmartBatch
} from '../services/arenaAdaptiveDirector.js';
import {
  getAllGames100Summary,
  subscribeGameLevelUpdates
} from '../services/gameLevelSystem.js';
import { getCloudSyncStatus, syncCloudVaultNow } from '../services/userStateVault.js';
import { isCurrentUserSystemOpsAllowed } from '../services/accountSessionEngine.js';
import { getLiveSystemSnapshot, subscribeLiveSystemConfig, refreshLiveSystemSnapshot } from '../services/liveSystemConfig.js';
import { adminApi } from '../services/adminApi.js';
import { speakWord, speakChineseWord } from '../services/nativeSpeechEngine.js';
import { lazyWithRetry } from '../utils/lazyWithRetry.js';
import SuperExerciseRunner from './SuperExerciseRunner.jsx';
import SuperArenaLeaderboard from './SuperArenaLeaderboard.jsx';
import Campaign300MapPanel from './Campaign300MapPanel.jsx';
import MistakeNotebookProModal from './MistakeNotebookProModal.jsx';
import OnlineCoPlayDock from './OnlineCoPlayDock.jsx';
import { COPLAY_AUTOLAUNCH_EVENT, consumePendingCoPlayAutoLaunch } from './GlobalCoPlayInviteOverlay.jsx';
import { useCoStudyRoom } from '../contexts/CoStudyRoomContext.jsx';
import {
  GameBannerArt,
  ExerciseModeBannerArt,
  KawaiiPetAvatar,
  CelebrationBurst,
  DiceCube3D,
  RadialGauge,
  SegmentedBar
} from './games/GameStudioHud.jsx';
import { playClickSound, playMatchSound, playVictorySound } from '../utils/gameAudio.js';
import { ARENA_COMMAND_EVENT, consumePendingArenaCommand } from '../services/aiCoachHub.js';
import { openStudyClockStudio } from '../services/studyTimerService.js';
import { ThemeMascotArt, useActiveLayoutMotif } from './ThemeMascotArt.jsx';
import {
  getLocalSubscriptionState,
  subscribeSubscriptionState,
  getEffectiveUserTier,
  isAdminUnrestricted,
  evaluateArenaStageAccess,
  evaluateExerciseModeAccess,
  evaluateGameAccess,
  openSubscriptionUpgradeModal
} from '../services/subscriptionTierEngine.js';
import '../styles/superArenaHud.css';

// Lazy-load each of the 7 rich standalone games so initial tab load stays ultra-fast
const TowerArenaGame = lazyWithRetry(() => import('./games/TowerArenaGame.jsx'));
const MazeArenaGame = lazyWithRetry(() => import('./games/MazeArenaGame.jsx'));
const TreasureArenaGame = lazyWithRetry(() => import('./games/TreasureArenaGame.jsx'));
const PetSanctuaryGame = lazyWithRetry(() => import('./games/PetSanctuaryGame.jsx'));
const KnowledgeGardenGame = lazyWithRetry(() => import('./games/KnowledgeGardenGame.jsx'));
const SuperBrainShowGame = lazyWithRetry(() => import('./games/SuperBrainShowGame.jsx'));
const MonopolyArenaGame = lazyWithRetry(() => import('./games/MonopolyArenaGame.jsx'));
const DinoRunnerArenaGame = lazyWithRetry(() => import('./games/DinoRunnerArenaGame.jsx'));
const PlantZombieDefenseGame = lazyWithRetry(() => import('./games/PlantZombieDefenseGame.jsx'));
const Game100ActionsStudio = lazyWithRetry(() => import('./games/Game100ActionsStudio.jsx'));

const LANG_OPTIONS = [
  { id: 'both', label: '🌍 Song Ngữ Anh–Trung', short: '🌍 Song Ngữ', desc: '1,500 Anh + 1,500 Trung đa sắc thái' },
  { id: 'en', label: '🇬🇧 Chỉ Tiếng Anh', short: '🇬🇧 Anh', desc: '3,000 bài chuyên sâu' },
  { id: 'zh', label: '🇨🇳 Chỉ Tiếng Trung', short: '🇨🇳 Trung', desc: '3,000 bài HSK & Hán tự' }
];

const SUB_TABS = [
  { id: 'campaign', icon: '🗺️', label: '300 Ải Vượt Cấp', short: '300 Ải' },
  { id: 'exercises', icon: '📝', label: '6 Siêu Bài Tập', short: '6 Bài Tập' },
  { id: 'games', icon: '🎮', label: '8 Siêu Game 3D', short: '8 Siêu Game' },
  { id: 'leaderboard', icon: '🏆', label: 'Bảng Xếp Hạng', short: 'Xếp Hạng' }
];

const MODE_FEATURES = {
  mcq: ['⚡ Trợ giúp 50:50', '⌨️ Phím tắt 1–4', '🎯 Điền khuyết & Ngược'],
  scramble: ['🔢 Đánh số vị trí', '🎯 Đặt sẵn 1 mảnh', '🧠 Gợi ý cấu trúc câu'],
  translate: ['📜 Khung trích dẫn', '🏷️ Tách từ khóa', '🔄 Dịch xuôi & ngược'],
  write_hanzi: ['🖌️ Bảng viết tay & 米字格', '🏮 Bộ thủ / Chữ cái & âm vị', '⌨️ Gõ hoặc ghép chữ'],
  vi_to_build: ['⚠️ Thẻ bẫy gây nhiễu', '🎯 Đặt sẵn 1 mảnh', '🚫 Đánh dấu bẫy sau chấm'],
  image_guess: ['🖼️ Khung trưng bày 3D', '💡 3 cấp gợi ý dần', '🐢 Nghe chậm 0.7x']
};

const GAME_META_V3 = {
  tower: { genre: 'RPG • 100 CẤP ĐỘ', difficulty: 4, tactic: 5, reward: 5, pace: 4, cta: 'Chinh Phục Tháp' },
  maze: { genre: 'BFS • 100 CẤP ĐỘ', difficulty: 3, tactic: 5, reward: 4, pace: 4, cta: 'Vào Mê Cung' },
  treasure: { genre: 'RADAR • 100 CẤP ĐỘ', difficulty: 4, tactic: 5, reward: 5, pace: 3, cta: 'Mở Hải Đồ 6×5' },
  pet: { genre: 'THÚ CƯNG • 100 CẤP ĐỘ', difficulty: 2, tactic: 3, reward: 4, pace: 3, cta: 'Vào Đền Thú Cưng' },
  garden: { genre: 'NÔNG TRẠI • 100 CẤP ĐỘ', difficulty: 2, tactic: 4, reward: 5, pace: 3, cta: 'Vào Nông Trại' },
  brain_sprint: { genre: 'IQ SHOW • 100 CẤP ĐỘ', difficulty: 5, tactic: 5, reward: 5, pace: 5, cta: 'Bắt Đầu Show' },
  monopoly: { genre: 'TỈ PHÚ 3D • 100 CẤP ĐỘ', difficulty: 4, tactic: 5, reward: 5, pace: 4, cta: 'Tung Xúc Xắc 3D' },
  dino_runner: { genre: 'KHỦNG LONG • 10 BOSS • 100 CẤP ĐỘ 💀', difficulty: 5, tactic: 5, reward: 5, pace: 5, cta: 'Chạy Ngay' }
};

const GAME_FEATURES = {
  tower: ['⚔️ 10 Vệ Thần + Boss', '💥 Combo chí mạng ×2', '🧪🛡️⚡ 3 kỹ năng RPG'],
  maze: ['🌫️ Sương mù Fog of War', '🧭 La bàn gợi ý BFS', '🔦🗝️ 3 vật phẩm thám hiểm'],
  treasure: ['🏝️ Đảo 6×5 (5 địa hình)', '📡 Radar Hot/Cold & 3×3', '🕸️ Bẫy cát lún & 3 🔑'],
  pet: ['🐣 5 cấp tiến hóa', '🍱 6 món ăn đặc sản', '👑 6 phụ kiện đeo trực tiếp'],
  garden: ['🌻 6 loài cây hiếm', '🌈 Thời tiết động +XP', '🐛 Bắt sâu & ✨ Phân bón'],
  brain_sprint: ['🎬 Gameshow 5 vòng', '👁️ Vòng 2 Flash Memory', '📊 Biểu đồ 5 năng lực IQ'],
  monopoly: ['🌍 4×30 (120 QG) + 300 Ô + 28 Ô 3D', '📚 3,000 bài tập riêng', '🐉 40 chướng ngại & 3 AI', '🏰 160 kỳ quan song ngữ'],
  dino_runner: ['🦖 Bé Khủng Long Siêu Cute • 8 Loài & 6 Phụ Kiện', '🌄 50 Cảnh Phía Sau • Đường Chạy Đặc Không Trong Suốt', '⚡ 42 Chướng Ngại • Chết & Chạy Lại Ngay']
};

const COUNT_OPTIONS = [5, 10, 15, 20];
const PACE_OPTIONS = [
  { id: 'chill', label: '🌿 Thư giãn', secs: 0 },
  { id: 'normal', label: '⚡ Phản xạ (20s)', secs: 20 },
  { id: 'turbo', label: '🔥 Siêu tốc (12s)', secs: 12 }
];

const GameLoadingFallback = (
  <div className="rounded-3xl border border-white/15 bg-slate-900 p-10 text-center text-white">
    <div className="text-4xl mb-2">🚀</div>
    <div className="text-sm font-bold text-cyan-200">Đang khởi động Siêu Game Vũ Trụ...</div>
  </div>
);

export default function SuperArenaPage() {
  const [arenaState, setArenaState] = useState(() => getSuperArenaState());
  const [subTab, setSubTab] = useState('campaign');
  const [selectedTier, setSelectedTier] = useState(() => getSuperArenaState().highestTier || 1);
  const [gameCategory, setGameCategory] = useState('all'); // 'all' | 'tactics' | 'action' | 'creative'
  const [questionCount, setQuestionCount] = useState(10);
  const [paceId, setPaceId] = useState('chill');
  const [showWrongBook, setShowWrongBook] = useState(false);
  const [mistakeNotebookOpen, setMistakeNotebookOpen] = useState(false);
  const [activeRunner, setActiveRunner] = useState(null);
  const [activeGame, setActiveGame] = useState(null);
  const [subState, setSubState] = useState(() => getLocalSubscriptionState());
  useEffect(() => subscribeSubscriptionState(setSubState), []);
  const currentUserObj = useMemo(() => {
    try { return JSON.parse(localStorage.getItem('v5_user_info') || 'null'); } catch { return null; }
  }, []);
  const effectiveUserTier = getEffectiveUserTier(currentUserObj);
  const adminUnrestrictedTier = isAdminUnrestricted(currentUserObj);
  const [syncBadge, setSyncBadge] = useState(() => getCloudSyncStatus());
  const [bannerMsg, setBannerMsg] = useState('');
  const [arenaBurstKey, setArenaBurstKey] = useState(0);
  const [openArenaFolder, setOpenArenaFolder] = useState(''); // '' | 'filters' | 'tools'
  const [showExerciseConfigFolder, setShowExerciseConfigFolder] = useState(false);
  const [showAcademic2000Folder, setShowAcademic2000Folder] = useState(false);
  const [mobileHeroExpanded, setMobileHeroExpanded] = useState(false);
  const [showUniversal2000Folder, setShowUniversal2000Folder] = useState(false);
  const [showAiDirectorMatrix, setShowAiDirectorMatrix] = useState(false);
  const [universalRegFilter, setUniversalRegFilter] = useState('all'); // 'all' | 'daily_comm' | 'academic'
  const [games100Map, setGames100Map] = useState(() =>
    Object.fromEntries(getAllGames100Summary().map((g) => [g.gameId, g]))
  );
  const [arenaPolicy, setArenaPolicy] = useState(() => getLiveSystemSnapshot()?.arenaConfig || null);
  const [isAdminUser, setIsAdminUser] = useState(false);
  const canAccessSystemOps = useMemo(() => Boolean(isAdminUser || isCurrentUserSystemOpsAllowed()), [isAdminUser]);
  const activeMotif = useActiveLayoutMotif();
  const coStudyRoom = useCoStudyRoom();
  const gameStageRef = useRef(null);
  const gameFullscreen = useGameFullscreen(gameStageRef, { active: Boolean(activeGame) });

  // Signal whole-app 60FPS game lock whenever ANY Arena game is mounted so festive/marquee/3D tilt pause cleanly!
  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    if (activeGame) {
      document.documentElement.dataset.gameActive = 'true';
    } else {
      delete document.documentElement.dataset.gameActive;
    }
    return () => {
      delete document.documentElement.dataset.gameActive;
    };
  }, [activeGame]);

  const loadPolicy = useCallback(async () => {
    const res = await fetchMyArenaPolicy();
    if (res?.policy) setArenaPolicy(res.policy);
    setIsAdminUser(Boolean(res?.isAdmin));
  }, []);

  useEffect(() => {
    const unsub = subscribeSuperArenaUpdates((next) => setArenaState(next));
    const unsubLevels = subscribeGameLevelUpdates(() => {
      setGames100Map(Object.fromEntries(getAllGames100Summary().map((g) => [g.gameId, g])));
    });
    const unsubLive = subscribeLiveSystemConfig((snap) => {
      if (snap?.arenaConfig) setArenaPolicy((prev) => ({ ...(prev || {}), ...snap.arenaConfig }));
    });
    const onVaultStatus = () => {
      const next = getCloudSyncStatus();
      setSyncBadge((prev) => (prev?.connected === next?.connected ? prev : next));
    };
    window.addEventListener('kids-vault-updated', onVaultStatus);
    loadPolicy();
    reportArenaStatsToServer(getSuperArenaState()).catch(() => { });
    return () => {
      unsub();
      unsubLevels();
      unsubLive();
      window.removeEventListener('kids-vault-updated', onVaultStatus);
    };
  }, [loadPolicy]);

  const langFilter = arenaState.langFilter || 'both';
  const mergedTiers = useMemo(() => getMergedArenaTiers(arenaPolicy), [arenaPolicy]);
  const highestTier = useMemo(() => {
    const base = arenaState.highestTier || 1;
    if (arenaPolicy?.unlockAllArenaStages) return TOTAL_TIERS;
    return Math.min(TOTAL_TIERS, Math.max(base, Number(arenaPolicy?.unlockedMaxTier) || 1));
  }, [arenaState.highestTier, arenaPolicy]);
  const wrongBook = arenaState.wrongBook || [];
  const paceObj = PACE_OPTIONS.find((p) => p.id === paceId) || PACE_OPTIONS[0];
  const petEvo = useMemo(() => getPetEvolution(arenaState.pet?.xp || 0), [arenaState.pet?.xp]);
  const rankTitle = useMemo(() => getRankTitleForTier(highestTier, arenaState.xp || 0), [highestTier, arenaState.xp]);
  const tierStats = useMemo(() => getExerciseTierStats(langFilter), [langFilter]);
  const stagesClearedCount = useMemo(
    () => Object.values(arenaState.clearedStages || {}).filter((s) => s?.passed).length,
    [arenaState.clearedStages]
  );
  const campaignStarsCount = useMemo(
    () =>
      Object.values(arenaState.clearedStages || {}).reduce(
        (sum, s) => sum + (s?.passed ? Math.max(0, Math.min(3, Number(s.stars) || 0)) : 0),
        0
      ),
    [arenaState.clearedStages]
  );
  const unlockedAchCount = useMemo(
    () => computeUnlockedAchievements(arenaState).filter((a) => a.unlocked).length,
    [arenaState]
  );
  const academicSummary = useMemo(
    () => getAcademic2000Summary(arenaState.seenByMode?.academic_2000 || []),
    [arenaState.seenByMode?.academic_2000]
  );
  const allSeenUniversalIds = useMemo(() => {
    const merged = new Set();
    Object.values(arenaState.seenByMode || {}).forEach((arr) => {
      if (Array.isArray(arr)) {
        for (const id of arr) {
          if (String(id).startsWith('u2000:')) merged.add(id);
        }
      }
    });
    return [...merged];
  }, [arenaState.seenByMode]);
  const universalSummary = useMemo(
    () => getUniversal2000Summary(allSeenUniversalIds),
    [allSeenUniversalIds]
  );

  const handleLangChange = (nextLang) => {
    playClickSound();
    setArenaState(updateArenaPreferences({ langFilter: nextLang }));
  };

  const handleManualSync = async () => {
    playClickSound();
    try {
      await syncCloudVaultNow();
      await reportArenaStatsToServer(arenaState);
      setSyncBadge(getCloudSyncStatus());
      setBannerMsg('✅ Đã đồng bộ toàn bộ bài tập, thú cưng, khu vườn, sổ lỗi sai và thứ hạng lên đám mây!');
      setTimeout(() => setBannerMsg(''), 4000);
    } catch { }
  };

  const handleAdminQuickToggleUnlockAll = async () => {
    if (!isAdminUser) return;
    playClickSound();
    const nextUnlock = !Boolean(arenaPolicy?.unlockAllArenaStages);
    try {
      await adminApi.unlockAllArenaContent({
        targetId: 'global',
        unlock: nextUnlock,
        includeLevelsL1L6: true,
        includeArena300: true,
        includeArena40: true,
        includeMemory10: true
      });
      await refreshLiveSystemSnapshot(true);
      await loadPolicy();
      if (nextUnlock) setSelectedTier(TOTAL_TIERS);
      setBannerMsg(
        nextUnlock
          ? '👑 Admin: Đã MỞ KHÓA TẤT CẢ (L1–L6 + 300/300 ải Arena + 10 cấp Lật Thẻ)!'
          : '👑 Admin: Đã KHÓA LẠI toàn bộ theo lộ trình mặc định!'
      );
      setTimeout(() => setBannerMsg(''), 4500);
    } catch (err) {
      setBannerMsg(`❌ ${err?.message || 'Không thể cập nhật quyền mở khóa'}`);
    }
  };

  const launchStage = (tier, stage) => {
    const freshState = getSuperArenaState();
    const bp = getCampaignStageBlueprint(tier, stage);
    const stageGate = evaluateArenaStageAccess(bp.globalNumber, {
      userTier: effectiveUserTier,
      isAdmin: adminUnrestrictedTier
    });
    if (!stageGate.allowed) {
      setBannerMsg(stageGate.summaryText);
      openSubscriptionUpgradeModal({ tier: stageGate.requiredTier, reason: stageGate.summaryText });
      return;
    }
    if (!isStageUnlocked(freshState, tier, stage, arenaPolicy)) return;
    playClickSound();
    const tierMeta = mergedTiers.find((t) => t.tier === tier) || mergedTiers[0];
    const baseRealmMeta = ARENA_TIERS.find((t) => t.tier === tier) || ARENA_TIERS[0];
    const customQuestions =
      tierMeta?.questionsPerStage && tierMeta.questionsPerStage !== baseRealmMeta.questionsPerStage
        ? Math.max(3, tierMeta.questionsPerStage + (bp.isRealmBoss ? 3 : bp.isChapterBoss ? 2 : 0))
        : bp.questionCount;
    const passPctOverride = bp.isRealmBoss
      ? Number(arenaPolicy?.bossPassPct) || bp.passPct
      : Number(arenaPolicy?.stagePassPct) || bp.passPct;
    const exercises = getNextUniqueExerciseBatch({
      mode: bp.modeId,
      langFilter: freshState.langFilter || langFilter,
      tier,
      count: customQuestions,
      seenIds: freshState.seenByMode?.[bp.modeId] || [],
      sessionSalt: bp.seed + Date.now(),
      sourceBucket: 'campaign_300'
    });
    const nextTarget =
      stage < STAGES_PER_TIER
        ? { tier, stage: stage + 1 }
        : tier < TOTAL_TIERS
          ? { tier: tier + 1, stage: 1 }
          : null;

    setActiveGame(null);
    setActiveRunner({
      key: `stage_${tier}_${stage}_${Date.now()}`,
      mode: bp.modeId,
      gameId: null,
      tier,
      stage,
      stageBlueprint: bp,
      passPctOverride,
      maxHearts: bp.maxHearts,
      secondsPerQuestion: bp.secondsPerQuestion,
      title: bp.isRealmBoss
        ? `👑 BOSS ĐẠI CÕI #${bp.globalNumber}/300 • ${bp.title}`
        : bp.isBoss
          ? `⚔️ Ải #${bp.globalNumber}/300 • ${bp.title}`
          : `${bp.realmEmoji} Ải #${bp.globalNumber}/300 • ${bp.title}`,
      subtitle: `${bp.realmName} (Cấp ${tier} • Chương ${bp.chapter}) • Đạt ≥ ${passPctOverride}% để mở khóa ải kế tiếp!`,
      exercises,
      replayFn: () => launchStage(tier, stage),
      nextStageFn: nextTarget ? () => launchStage(nextTarget.tier, nextTarget.stage) : null
    });
    if (typeof window !== 'undefined') window.scrollTo?.({ top: 0, behavior: 'smooth' });
  };

  const launchExerciseMode = (modeObj) => {
    if (arenaPolicy?.enabledModes && arenaPolicy.enabledModes[modeObj.id] === false && !isAdminUser) return;
    const modeGate = evaluateExerciseModeAccess(modeObj.id, {
      userTier: effectiveUserTier,
      isAdmin: adminUnrestrictedTier
    });
    if (!modeGate.allowed) {
      setBannerMsg(modeGate.summaryText);
      openSubscriptionUpgradeModal({ tier: modeGate.requiredTier, reason: modeGate.summaryText });
      return;
    }
    playClickSound();
    const freshState = getSuperArenaState();
    const tierToUse = Math.min(Math.max(highestTier, freshState.highestTier || 1), Math.max(1, selectedTier));
    const tierMeta = mergedTiers.find((t) => t.tier === tierToUse) || mergedTiers[0];
    const exercises = getNextUniqueExerciseBatch({
      mode: modeObj.id,
      langFilter: freshState.langFilter || langFilter,
      tier: tierToUse,
      count: questionCount,
      seenIds: freshState.seenByMode?.[modeObj.id] || [],
      sessionSalt: Date.now(),
      sourceBucket: `mode_${modeObj.id}`
    });
    setActiveGame(null);
    setActiveRunner({
      key: `mode_${modeObj.id}_${Date.now()}`,
      mode: modeObj.id,
      gameId: null,
      tier: tierToUse,
      stage: null,
      maxHearts: 0,
      secondsPerQuestion: paceObj.secs,
      title: `${modeObj.emoji} ${modeObj.name}`,
      subtitle: `Kho 3,000 bài • ${tierMeta.emoji} Cấp ${tierToUse} (${tierMeta.rankTitle}) • ${paceObj.label}`,
      exercises,
      replayFn: () => launchExerciseMode(modeObj)
    });
  };

  const launchAcademicLevel = (levelMeta) => {
    if (arenaPolicy?.enableAcademic2000 === false && !isAdminUser) return;
    playClickSound();
    const freshState = getSuperArenaState();
    const lvl = Math.max(1, Math.min(8, Number(levelMeta?.level) || 1));
    const exercises = getNextAcademic2000Batch({
      academicLevel: lvl,
      langFilter: freshState.langFilter || langFilter,
      modeFilter: 'all',
      count: questionCount,
      seenIds: freshState.seenByMode?.academic_2000 || [],
      sessionSalt: Date.now()
    });
    setActiveGame(null);
    setActiveRunner({
      key: `acad2000_${lvl}_${Date.now()}`,
      mode: 'academic_2000',
      gameId: null,
      tier: lvl,
      stage: null,
      maxHearts: 0,
      secondsPerQuestion: paceObj.secs,
      title: `${levelMeta.emoji} Kho +2,000 Bài: Cấp ${lvl} — ${levelMeta.name}`,
      subtitle: `${levelMeta.badge} • 250 câu tuyển chọn không trùng lặp (${paceObj.label})`,
      exercises,
      replayFn: () => launchAcademicLevel(levelMeta)
    });
  };

  const launchUniversal2000Bucket = (bucketMeta = null, regFilterOverride = null) => {
    playClickSound();
    const freshState = getSuperArenaState();
    const effectiveReg = regFilterOverride || universalRegFilter || 'all';
    const bId = bucketMeta?.id || 'all';
    const effectiveLang =
      bucketMeta?.langScope && bucketMeta.langScope !== 'both'
        ? bucketMeta.langScope
        : (freshState.langFilter || langFilter);
    const exercises = getUniversal2000Batch({
      bucketId: bId,
      mode: bucketMeta?.defaultMode || 'mixed',
      langFilter: effectiveLang,
      registerFilter: effectiveReg,
      count: questionCount,
      seenIds: allSeenUniversalIds,
      sessionSalt: Date.now()
    });
    const regTitle =
      effectiveReg === 'academic'
        ? '🎓 Học thuật chuẩn'
        : effectiveReg === 'daily_comm'
          ? '💬 Giao tiếp hằng ngày'
          : '🌟 Giao tiếp + Học thuật';
    setActiveGame(null);
    setActiveRunner({
      key: `univ2000_${bId}_${Date.now()}`,
      mode: 'universal_2000',
      gameId: null,
      tier: Math.min(highestTier, Math.max(1, selectedTier)),
      stage: null,
      maxHearts: 0,
      secondsPerQuestion: paceObj.secs,
      title: bucketMeta
        ? `${bucketMeta.emoji} +2,000 Chuẩn: ${bucketMeta.name} (100 câu)`
        : `🌟 Kho +2,000 Bài Tập Giao Tiếp & Học Thuật Siêu Chi Tiết`,
      subtitle: `${regTitle} • Đúng cấu trúc, ngữ nghĩa & sắc thái bản xứ (${paceObj.label})`,
      exercises,
      replayFn: () => launchUniversal2000Bucket(bucketMeta, effectiveReg)
    });
  };

  const launchBrainGame = (gameId) => {
    if (arenaPolicy?.enabledGames && arenaPolicy.enabledGames[gameId] === false && !isAdminUser) return;
    const gameGate = evaluateGameAccess(gameId, {
      userTier: effectiveUserTier,
      isAdmin: adminUnrestrictedTier
    });
    if (!gameGate.allowed) {
      setBannerMsg(gameGate.summaryText);
      openSubscriptionUpgradeModal({ tier: gameGate.requiredTier, reason: gameGate.summaryText });
      return;
    }
    playClickSound();
    setActiveRunner(null);
    setActiveGame(gameId);
    if (typeof window !== 'undefined') window.scrollTo?.({ top: 0, behavior: 'smooth' });
  };

  const safeGameTier = Math.min(highestTier, Math.max(1, selectedTier));

  const launchWrongBookPractice = () => {
    const fresh = getSuperArenaState();
    const batch = buildWrongBookBatch(fresh.wrongBook || [], 10, Date.now());
    if (!batch.length) {
      setBannerMsg('🎉 Sổ lỗi sai đang trống — bạn đã làm chủ tất cả!');
      setTimeout(() => setBannerMsg(''), 3000);
      return;
    }
    playClickSound();
    setShowWrongBook(false);
    setActiveGame(null);
    setActiveRunner({
      key: `wrongbook_${Date.now()}`,
      mode: 'mixed',
      gameId: null,
      tier: safeGameTier,
      stage: null,
      maxHearts: 0,
      secondsPerQuestion: 0,
      title: `📓 Ôn Luyện Sổ Lỗi Sai (${batch.length} câu)`,
      subtitle: 'Trả lời đúng sẽ tự động gạch khỏi Sổ Lỗi Sai & đồng bộ đám mây!',
      exercises: batch,
      replayFn: () => launchWrongBookPractice()
    });
  };

  const launchAdaptiveSmartSession = useCallback((customCount = null, customTier = null) => {
    playClickSound();
    const freshState = getSuperArenaState();
    const countToUse = Number(customCount) || questionCount || 10;
    const { exercises, planSummary } = buildAdaptiveSmartBatch({
      arenaState: freshState,
      arenaPolicy,
      langFilter: freshState.langFilter || langFilter,
      count: countToUse,
      targetTier: customTier || null,
      sessionSalt: Date.now()
    });
    const adaptivePace = PACE_OPTIONS.find((p) => p.id === planSummary.paceId) || paceObj;
    const mixNote = [
      planSummary.wrongCount > 0 ? `${planSummary.wrongCount} SRS lỗi cũ` : null,
      `${planSummary.weakCount} kỹ năng yếu`,
      planSummary.stretchCount > 0 ? `${planSummary.stretchCount} bứt phá` : null
    ].filter(Boolean).join(' • ');

    setShowWrongBook(false);
    setActiveGame(null);
    setActiveRunner({
      key: `adaptive_ai_${Date.now()}`,
      mode: 'mixed',
      gameId: null,
      tier: planSummary.optimalTier,
      stage: null,
      maxHearts: 0,
      secondsPerQuestion: adaptivePace.secs,
      title: `🧠 Phiên AI Thích Ứng Thông Minh (Cấp ${planSummary.optimalTier})`,
      subtitle: `${mixNote} • ${adaptivePace.label} • Đường cong tăng dần tự tin`,
      exercises,
      replayFn: () => launchAdaptiveSmartSession(countToUse, customTier)
    });
    if (typeof window !== 'undefined') window.scrollTo?.({ top: 0, behavior: 'smooth' });
  }, [arenaPolicy, langFilter, paceObj, questionCount]);

  const launchSmartMixed = () => {
    launchAdaptiveSmartSession(questionCount, Math.min(Math.max(highestTier, arenaState.highestTier || 1), Math.max(1, selectedTier)));
  };

  const launchMissedSubset = useCallback((missedExercises = []) => {
    if (!Array.isArray(missedExercises) || !missedExercises.length) return;
    playClickSound();
    setActiveGame(null);
    setActiveRunner({
      key: `retry_missed_${Date.now()}`,
      mode: 'mixed',
      gameId: null,
      tier: safeGameTier,
      stage: null,
      maxHearts: 0,
      secondsPerQuestion: 0,
      title: `🎯 Ôn Lại ${missedExercises.length} Câu Sai Vừa Rồi`,
      subtitle: 'Luyện kỹ lại ngay để ghi nhớ sâu vào trí nhớ dài hạn!',
      exercises: missedExercises.map((ex, i) => ({ ...ex, _wrongBookKey: ex._wrongBookKey || `${ex.mode}:${ex.uid || ex.term}`, _retryIdx: i })),
      replayFn: null
    });
  }, [safeGameTier]);

  const handleClaimDailyMission = (missionId) => {
    const res = claimDailyArenaMission(missionId);
    if (!res.ok) {
      setBannerMsg(`ℹ️ ${res.error || 'Chưa đủ điều kiện nhận.'}`);
      setTimeout(() => setBannerMsg(''), 3000);
      return;
    }
    playMatchSound();
    setArenaBurstKey((k) => k + 1);
    setArenaState(res.state);
    setBannerMsg(`🎁 Nhận nhiệm vụ "${res.mission.title}": +${res.mission.xp} XP • +${res.mission.coins} 🪙 • +${res.mission.stars} ⭐!`);
    setTimeout(() => setBannerMsg(''), 4000);
  };

  const handleClaimDailyChest = () => {
    const res = claimDailyArenaChest();
    if (!res.ok) {
      setBannerMsg(`🔒 ${res.error}`);
      setTimeout(() => setBannerMsg(''), 3200);
      return;
    }
    playVictorySound();
    setArenaBurstKey((k) => k + 1);
    setArenaState(res.state);
    setBannerMsg(`👑 Mở Rương Đấu Trường Hằng Ngày: +${res.reward.xp} XP • +${res.reward.coins} 🪙 • +${res.reward.stars} ⭐ • +1 ✨ Phân bón • +3 💧!`);
    setTimeout(() => setBannerMsg(''), 5000);
  };

  const handleRunnerComplete = useCallback(
    (res) => {
      if (!activeRunner) return;
      if (Array.isArray(res.wrongBookClearedKeys) && res.wrongBookClearedKeys.length > 0) {
        for (const k of res.wrongBookClearedKeys) {
          removeWrongExercise(k);
        }
      }
      const saved = recordArenaSessionResult({
        mode: activeRunner.mode,
        gameId: activeRunner.gameId,
        tier: activeRunner.tier,
        stage: activeRunner.stage,
        solved: res.solved,
        correct: res.correct,
        sessionBestStreak: res.bestStreak,
        exerciseIds: res.exerciseIds,
        avgElapsedSec: res.avgElapsedSec || 0,
        langBreakdown: res.langBreakdown || null,
        modeBreakdown: res.modeBreakdown || null
      });
      setArenaState(saved.state);
      if (saved.tierPromotedTo) {
        const promoMeta = ARENA_TIERS.find((t) => t.tier === saved.tierPromotedTo);
        setSelectedTier(saved.tierPromotedTo);
        setArenaBurstKey((k) => k + 1);
        setBannerMsg(
          `🚀 THĂNG CẤP ĐẠI CÕI! Mở khóa ${promoMeta?.emoji || '🌟'} Cấp ${saved.tierPromotedTo}: ${promoMeta?.name || ''} (+350 XP • +60 ⭐ • +150 🪙)`
        );
      } else if (saved.stagePassed) {
        setArenaBurstKey((k) => k + 1);
        const bpNum = saved.stageBlueprint ? ` #${saved.stageBlueprint.globalNumber}/300` : '';
        setBannerMsg(`🔓 Chinh phục Ải${bpNum} & mở khóa ải kế tiếp! (+${saved.xpGain} XP • +${saved.starsGain} ⭐ • +${saved.coinsGain || 0} 🪙)`);
      } else if (Array.isArray(res.wrongBookClearedKeys) && res.wrongBookClearedKeys.length > 0) {
        setBannerMsg(`✅ Đã thuộc & gạch ${res.wrongBookClearedKeys.length} câu khỏi Sổ Lỗi Sai! (+${saved.xpGain} XP • +${saved.coinsGain || 0} 🪙)`);
      }
    },
    [activeRunner]
  );

  const handleGameStateUpdated = useCallback((res) => {
    const nextState = res?.state || getSuperArenaState();
    setArenaState(nextState);
    if (coStudyRoom?.isInRoom && activeGame) {
      const gMeta = BRAIN_GAMES.find((g) => g.id === activeGame);
      coStudyRoom.publishCoPlayTelemetry(
        {
          kind: 'game',
          gameId: activeGame,
          activityTitle: `${gMeta?.emoji || '🎮'} ${gMeta?.name || activeGame}`,
          score: Number(res?.xpGain ? (nextState.xp || 0) : (nextState.xp || 0)),
          level: games100Map[activeGame]?.currentLevel || safeGameTier,
          streak: Number(nextState.bestStreak || 0),
          status: 'active'
        },
        { force: true }
      );
    }
  }, [coStudyRoom, activeGame, games100Map, safeGameTier]);

  const totalUniqueBankCount = EXERCISE_MODES.length * BANK_TARGET_PER_MODE;
  const grandTotalBankCount = totalUniqueBankCount + ACADEMIC_2000_TOTAL + 3000 + 3000; // 18k + 2k academic + 3k monopoly + 3k dino = 26,000+
  const globalAccPct = arenaState.totalSolved > 0 ? Math.round((arenaState.totalCorrect / arenaState.totalSolved) * 100) : 0;
  const campaignPct = Math.round((stagesClearedCount / TOTAL_STAGES) * 100);
  const maxTierCount = Math.max(1, ...Object.values(tierStats));
  const weakestModeObj = useMemo(() => {
    const enabled = EXERCISE_MODES.filter((m) => !(arenaPolicy?.enabledModes && arenaPolicy.enabledModes[m.id] === false));
    const pool = enabled.length > 0 ? enabled : EXERCISE_MODES;
    return pool.reduce((best, cur) => {
      const bSolved = arenaState.modeSolved?.[best.id] || 0;
      const cSolved = arenaState.modeSolved?.[cur.id] || 0;
      return cSolved < bSolved ? cur : best;
    }, pool[0]);
  }, [arenaState.modeSolved, arenaPolicy]);

  const dinoStats = useMemo(() => {
    if (typeof window === 'undefined' || !window.localStorage) return { bestDist: 0, bestScore: 0, evoLv: 1 };
    try {
      const raw = JSON.parse(window.localStorage.getItem('kids_dino_runner_upgrades_v1') || 'null');
      return {
        bestDist: Number(raw?.bestDist) || 0,
        bestScore: Number(raw?.bestScore) || 0,
        evoLv: Math.max(1, Number(raw?.evoLv) || 1)
      };
    } catch {
      return { bestDist: 0, bestScore: 0, evoLv: 1 };
    }
  }, [activeGame]);

  const GAME_CATEGORY_MAP = useMemo(
    () => ({
      tower: 'tactics',
      maze: 'tactics',
      treasure: 'tactics',
      brain_sprint: 'tactics',
      monopoly: 'action',
      dino_runner: 'action',
      pet: 'creative',
      garden: 'creative'
    }),
    []
  );
  const dailyArena = arenaState.dailyArena || { solvedToday: 0, bestStreakToday: 0, gamesCompletedToday: 0, claimedMissions: [], chestClaimed: false };
  const readyMissionCount = DAILY_ARENA_MISSIONS.filter(
    (m) => !dailyArena.claimedMissions.includes(m.id) && (Number(dailyArena[m.metric]) || 0) >= m.target
  ).length;
  const chestReady = !dailyArena.chestClaimed && dailyArena.claimedMissions.length >= DAILY_ARENA_MISSIONS.length;

  const nextRecommendedStage = useMemo(() => {
    for (const t of mergedTiers) {
      for (let s = 1; s <= STAGES_PER_TIER; s += 1) {
        const unlocked = isStageUnlocked(arenaState, t.tier, s, arenaPolicy);
        const passed = Boolean(arenaState.clearedStages?.[makeStageKey(t.tier, s)]?.passed);
        if (unlocked && !passed) return { tierMeta: t, stage: s };
      }
    }
    return { tierMeta: mergedTiers[Math.min(TOTAL_TIERS - 1, highestTier - 1)] || mergedTiers[0], stage: 1 };
  }, [mergedTiers, arenaState, arenaPolicy, highestTier]);

  const aiMasterPlan = useMemo(
    () => computeArenaMasterPlan(arenaState, arenaPolicy, nextRecommendedStage),
    [arenaState, arenaPolicy, nextRecommendedStage]
  );

  const executeAiMission = useCallback((mission) => {
    if (!mission) return;
    if (mission.actionType === 'wrong_book') {
      launchWrongBookPractice();
      return;
    }
    if (mission.actionType === 'campaign_stage' && mission.payload?.tier) {
      setSubTab('campaign');
      launchStage(mission.payload.tier, mission.payload.stage || 1);
      return;
    }
    if (mission.actionType === 'game_3d' && mission.payload?.gameId) {
      setSubTab('games');
      launchBrainGame(mission.payload.gameId);
      return;
    }
    if (mission.actionType === 'weak_skill' && mission.payload?.modeId) {
      const mObj = EXERCISE_MODES.find((m) => m.id === mission.payload.modeId);
      if (mObj) {
        launchExerciseMode(mObj);
        return;
      }
    }
    launchAdaptiveSmartSession(mission.payload?.count || questionCount, mission.payload?.tier || null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [questionCount, launchAdaptiveSmartSession]);

  // Execute 1-click commands dispatched by AI Coach Hub (subTab, game, stage, wrong book)
  useEffect(() => {
    const applyCmd = (cmd) => {
      if (!cmd || typeof cmd !== 'object') return;
      if (cmd.subTab) {
        setActiveRunner(null);
        setActiveGame(null);
        setSubTab(cmd.subTab);
      }
      if (cmd.openWrongBook) {
        setActiveRunner(null);
        setActiveGame(null);
        setShowWrongBook(true);
        return;
      }
      if (cmd.gameId) {
        setSubTab('games');
        launchBrainGame(cmd.gameId);
        return;
      }
      if (cmd.modeId) {
        const mObj = EXERCISE_MODES.find((m) => m.id === cmd.modeId);
        if (mObj) launchExerciseMode(mObj);
        return;
      }
      if (cmd.launchNextStage && nextRecommendedStage?.tierMeta) {
        launchStage(nextRecommendedStage.tierMeta.tier, nextRecommendedStage.stage);
      }
    };
    const pending = consumePendingArenaCommand();
    if (pending) applyCmd(pending);
    const onCmd = (e) => applyCmd(e?.detail);
    window.addEventListener(ARENA_COMMAND_EVENT, onCmd);
    return () => window.removeEventListener(ARENA_COMMAND_EVENT, onCmd);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nextRecommendedStage]);

  // Whole-web zero-lag lock: pause outer shell decorative animations while ANY 3D game is open
  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    if (activeGame) {
      document.documentElement.dataset.gameActive = 'true';
    } else {
      delete document.documentElement.dataset.gameActive;
    }
    return () => {
      delete document.documentElement.dataset.gameActive;
    };
  }, [activeGame]);

  const activeGameMeta = activeGame ? BRAIN_GAMES.find((g) => g.id === activeGame) : null;
  const isFocusSession = Boolean(activeGame || activeRunner);

  const currentCoPlayActivity = useMemo(() => {
    if (activeGame) {
      return {
        kind: 'game',
        gameId: activeGame,
        tier: safeGameTier,
        langFilter,
        title: `${activeGameMeta?.emoji || '🎮'} ${activeGameMeta?.name || activeGame}`,
        subtitle: `Cùng đua điểm & xem trực tiếp • Cấp ${safeGameTier}`
      };
    }
    const runnerSnap = activeRunner;
    if (runnerSnap) {
      return {
        kind: 'exercise',
        mode: runnerSnap.mode,
        tier: runnerSnap.tier || safeGameTier,
        stage: runnerSnap.stage || null,
        langFilter,
        paceId,
        questionCount: runnerSnap.exercises?.length || questionCount,
        title: runnerSnap.title || '📝 Làm Bài Tập Trực Tuyến',
        subtitle: runnerSnap.subtitle || 'Cùng giải chung bộ câu hỏi & xem tiến độ trực tiếp!',
        exercises: Array.isArray(runnerSnap.exercises) ? runnerSnap.exercises.slice(0, 15) : null
      };
    }
    return null;
  }, [activeGame, activeGameMeta, activeRunner, safeGameTier, langFilter, paceId, questionCount]);

  const handleJoinSharedSession = useCallback(
    (session) => {
      if (!session || typeof session !== 'object') return;
      playClickSound();
      if (session.kind === 'game' && session.gameId) {
        if (session.tier) {
          setSelectedTier(Math.min(highestTier, Math.max(1, Number(session.tier) || 1)));
        }
        setSubTab('games');
        setActiveRunner(null);
        setActiveGame(session.gameId);
        setBannerMsg(`🌐 Đã đồng bộ vào game trực tuyến cùng phòng: ${session.title}`);
        setTimeout(() => setBannerMsg(''), 4000);
        return;
      }
      if (session.kind === 'exercise') {
        const syncedTier = Math.min(highestTier, Math.max(1, Number(session.tier) || 1));
        const syncedLang = session.langFilter || langFilter;
        const syncedCount = Math.min(20, Math.max(5, Number(session.questionCount) || 10));
        const syncedExercises =
          Array.isArray(session.exercises) && session.exercises.length > 0
            ? session.exercises
            : getNextUniqueExerciseBatch({
                mode: session.mode && EXERCISE_MODES.some((m) => m.id === session.mode) ? session.mode : 'mixed',
                langFilter: syncedLang,
                tier: syncedTier,
                count: syncedCount,
                seenIds: [],
                sessionSalt: Number(session.seed) || 20260101,
                sourceBucket: 'coplay_sync'
              });
        const syncedPace = PACE_OPTIONS.find((p) => p.id === session.paceId) || PACE_OPTIONS[0];
        setActiveGame(null);
        setActiveRunner({
          key: `coplay_ex_${session.sessionId || Date.now()}`,
          mode: session.mode || 'mixed',
          gameId: null,
          tier: syncedTier,
          stage: session.stage || null,
          maxHearts: 0,
          secondsPerQuestion: syncedPace.secs,
          title: `🌐 ${session.title || 'Làm Bài Cùng Phòng Online'}`,
          subtitle: session.subtitle || 'Đang đồng bộ cùng bộ đề trực tuyến với cả phòng!',
          exercises: syncedExercises,
          replayFn: null
        });
        setBannerMsg(`🌐 Đã vào cùng bộ bài tập trực tuyến: ${session.title}`);
        setTimeout(() => setBannerMsg(''), 4000);
      }
    },
    [highestTier, langFilter]
  );

  // Publish game start & re-publish whenever a new friend joins so nobody stays stuck on "Đang sẵn sàng..."!
  useEffect(() => {
    if (!coStudyRoom?.isInRoom || !activeGame) return;
    const gMeta = BRAIN_GAMES.find((g) => g.id === activeGame);
    coStudyRoom.publishCoPlayTelemetry(
      {
        kind: 'game',
        gameId: activeGame,
        activityTitle: `${gMeta?.emoji || '🎮'} ${gMeta?.name || activeGame}`,
        level: games100Map[activeGame]?.currentLevel || safeGameTier,
        status: 'active'
      },
      { force: true }
    );
  }, [activeGame, coStudyRoom?.isInRoom, coStudyRoom?.peerCount]);

  // Listen for Global Co-Play Invite / Shared Vote Auto-Launch from ANY tab!
  useEffect(() => {
    const applyLaunch = (sess) => {
      if (!sess || sess._spectateOnly) return;
      handleJoinSharedSession(sess);
    };
    const pending = consumePendingCoPlayAutoLaunch();
    if (pending) applyLaunch(pending);
    const onAutoLaunch = (ev) => applyLaunch(ev?.detail);
    window.addEventListener(COPLAY_AUTOLAUNCH_EVENT, onAutoLaunch);
    return () => window.removeEventListener(COPLAY_AUTOLAUNCH_EVENT, onAutoLaunch);
  }, [handleJoinSharedSession]);

  // Listen for direct cross-game jumps (e.g., Garden -> PvZ, HomeHub Daily Watering Alert -> Garden)
  useEffect(() => {
    const openTarget = (gid) => {
      if (!gid) return;
      setSubTab('games');
      setActiveRunner(null);
      setActiveGame(gid);
    };
    try {
      const pending = sessionStorage.getItem('kids_arena_auto_game');
      if (pending) {
        sessionStorage.removeItem('kids_arena_auto_game');
        openTarget(pending);
      }
    } catch {}
    const onDirectLaunch = (ev) => {
      const gid = ev?.detail?.gameId;
      if (gid) openTarget(gid);
    };
    window.addEventListener('kids-launch-arena-game', onDirectLaunch);
    return () => window.removeEventListener('kids-launch-arena-game', onDirectLaunch);
  }, []);

  return (
    <div className={`arena-shell w-full mx-auto ${isFocusSession ? 'space-y-2.5 pb-6 sm:pb-8' : 'space-y-4 sm:space-y-5 pb-10 sm:pb-12'} text-white`}>
      {/* Studio Tactical Command Deck Header — slim 1-row bar while inside a game or active stage so boards & quizzes fit 1 viewport */}
        {isFocusSession ? (
          <div data-arena-slim-topbar="true" className="arena-panel rounded-2xl overflow-hidden border border-pink-300/30">
            <div className="arena-kawaii-topstripe" aria-hidden="true" />
            <div className="px-2.5 sm:px-4 py-1.5 sm:py-2 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <button
                  type="button"
                  onClick={() => { playClickSound(); setActiveGame(null); setActiveRunner(null); }}
                  className="px-2.5 py-1 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-[11px] font-black text-cyan-200 cursor-pointer shrink-0"
                >
                  ← Sảnh Arena
                </button>
                <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-pink-500/20 border border-pink-300/35 text-[10.5px] font-black text-pink-100 truncate max-w-[340px]">
                  {activeGame
                    ? `${activeGameMeta?.emoji || '🎮'} ${activeGameMeta?.name || 'Siêu Game 3D'}`
                    : activeRunner?.title || '⚔️ Đấu Trường 300 Ải'}
                </span>
                <div className="flex items-center gap-2 text-[11px] font-black">
                  <span className="text-amber-300">⚡ {(arenaState.xp || 0).toLocaleString()}</span>
                  <span className="text-yellow-300">⭐ {(arenaState.starsEarned || 0).toLocaleString()}</span>
                  <span className="text-amber-200 hidden sm:inline">🪙 {(arenaState.coins || 0).toLocaleString()}</span>
                  {canAccessSystemOps && (
                    <span className="hidden md:inline text-[10px] text-cyan-300">
                      {syncBadge?.connected ? '☁️ Sync' : '💾 Local'}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="hidden sm:flex items-center gap-1">
                  {LANG_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleLangChange(opt.id)}
                      className={`px-2 py-1 rounded-lg text-[10px] font-black border cursor-pointer ${langFilter === opt.id
                        ? 'bg-cyan-400 text-slate-950 border-cyan-200'
                        : 'bg-slate-900/80 text-slate-300 border-white/15 hover:bg-white/15'
                        }`}
                    >
                      {opt.short}
                    </button>
                  ))}
                </div>
                {canAccessSystemOps && (
                  <button
                    type="button"
                    onClick={handleManualSync}
                    className="px-2.5 py-1 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/35 text-[10.5px] font-black text-cyan-100 cursor-pointer"
                  >
                    ☁️ Sync
                  </button>
                )}
              </div>
            </div>
            {bannerMsg && (
              <div className="px-3 py-1.5 bg-emerald-500/20 border-t border-emerald-400/35 text-[11px] font-bold text-emerald-100">
                {bannerMsg}
              </div>
            )}
          </div>
        ) : (
          <div className="relative arena-hero-flagship arena-reticle rounded-2xl sm:rounded-[26px] overflow-hidden">
            <div className="arena-kawaii-topstripe hidden sm:block" aria-hidden="true" />
            <CelebrationBurst burstKey={arenaBurstKey} />
            {/* Mobile Ultra-Slim 1-Row Unified Arena Bar (Hides giant Pet/Badges/Gauges until tapped!) */}
            <div className="sm:hidden px-2.5 py-1.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="text-sm shrink-0">🧠</span>
                <span className="text-[11.5px] font-black text-white truncate">Đấu Trường • {stagesClearedCount}/{TOTAL_STAGES} Ải</span>
                <span className="text-[10px] font-black text-amber-300 shrink-0">⭐{campaignStarsCount}</span>
              </div>
              <button
                type="button"
                data-mobile-arena-more-tabs="true"
                onClick={() => setMobileHeroExpanded((v) => !v)}
                className="px-2 py-0.5 rounded-lg bg-white/10 border border-white/15 text-[10px] font-black text-cyan-200 shrink-0 cursor-pointer"
              >
                {mobileHeroExpanded ? '▲ Ẩn' : '▾ Thống kê'}
              </button>
            </div>
            <div className={`${mobileHeroExpanded ? 'block' : 'hidden sm:block'} p-2.5 sm:p-5 space-y-2.5 sm:space-y-3`}>
              {/* TOP 100% SYMMETRIC EVEN COMMAND HEADER (6+6 EQUAL HALVES — COMPACT HORIZONTAL ON MOBILE!) */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-3 sm:gap-4 items-stretch">
                {/* Left Equal Half (6/12): Mascot Medallion & Identity */}
                <div className="flex flex-row items-center gap-3 sm:gap-3.5 text-left min-w-0">
                  <button
                    type="button"
                    onClick={() => launchBrainGame('pet')}
                    title={`Thăm ${arenaState.pet?.name || 'Bông Sao'} trong Đền Thú Cưng`}
                    className="relative shrink-0 w-[60px] h-[60px] sm:w-[82px] sm:h-[82px] rounded-[18px] sm:rounded-[22px] kawaii-mascot-badge flex items-center justify-center cursor-pointer hover:scale-105 active:scale-95 transition-transform"
                  >
                    <KawaiiPetAvatar
                      stage={petEvo.stage}
                      accessory={arenaState.pet?.equippedAccessory || 'none'}
                      mood={arenaBurstKey > 0 ? 'excited' : 'happy'}
                      size={50}
                      reactKey={arenaBurstKey}
                    />
                    <span className="absolute -bottom-1.5 px-1.5 sm:px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-300 to-pink-400 text-slate-950 text-[8.5px] sm:text-[9px] font-black shadow">
                      C{petEvo.stage}/5
                    </span>
                  </button>

                  <div className="space-y-1 sm:space-y-1.5 min-w-0 flex-1 w-full">
                    {/* Crisp Telemetry Pills (compact on phones, full on sm+) */}
                    <div className="flex flex-wrap items-center justify-start gap-1 sm:gap-1.5">
                      <span className="px-2 sm:px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-300 via-pink-400 to-cyan-300 text-[9.5px] sm:text-[10px] font-black tracking-wide uppercase text-slate-950 shadow-sm whitespace-nowrap">
                        ARENA • 300 ẢI
                      </span>
                      <span className="px-2 sm:px-2.5 py-0.5 rounded-full bg-emerald-400/20 border border-emerald-300/45 text-[9.5px] sm:text-[10px] font-black text-emerald-100 whitespace-nowrap">
                        ⚡ {grandTotalBankCount.toLocaleString()}+ Bài
                      </span>
                      <span className="hidden sm:inline-flex px-2.5 py-0.5 rounded-full bg-fuchsia-400/20 border border-fuchsia-300/45 text-[10px] font-black text-fuchsia-100 whitespace-nowrap">
                        🔓 Mở Full {BRAIN_GAMES.length}/{BRAIN_GAMES.length} Siêu Game 3D
                      </span>
                      {canAccessSystemOps && (
                        <span className="hidden sm:inline-flex px-2.5 py-0.5 rounded-full bg-cyan-400/20 border border-cyan-300/45 text-[10px] font-black text-cyan-100 whitespace-nowrap">
                          {syncBadge?.connected ? '☁️ Sync <1s' : '💾 Auto-Sync'}
                        </span>
                      )}
                      <span className="hidden sm:inline-flex items-center gap-1 pl-1 pr-2 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/50 text-[10px] font-black text-amber-100 whitespace-nowrap">
                        <ThemeMascotArt motifId={activeMotif.id} size={18} showGlow={false} />
                        <span>{activeMotif.mascotName}</span>
                      </span>
                    </div>
                    <h1 className="arena-fluid-title font-black leading-tight bg-gradient-to-r from-amber-200 via-pink-200 to-cyan-200 bg-clip-text text-transparent">
                      Đấu Trường 300 Ải &amp; {BRAIN_GAMES.length} Siêu Game 3D
                    </h1>
                    <p className="arena-fluid-subtitle text-slate-200/90 leading-snug text-[11px] sm:text-xs">
                      <strong className="text-amber-300">{rankTitle}</strong> •{' '}
                      <strong className="text-cyan-200">Elo {aiMasterPlan.profile.elo.toLocaleString()}</strong>
                      <span className="hidden sm:inline"> ({aiMasterPlan.profile.division.name})</span> •{' '}
                      <strong className="text-emerald-300">⭐ {campaignStarsCount}/{MAX_CAMPAIGN_STARS}</strong>
                    </p>
                  </div>
                </div>

                {/* Right Equal Half (6/12): 2 Compact Gauges + 2 Clean Folder Triggers (Zero stacked 7-bar clutter!) */}
                <div className="flex flex-col justify-center gap-2 w-full">
                  <div className="grid grid-cols-2 gap-2 p-2 rounded-2xl bg-[#161036]/80 border border-pink-300/25 shadow-inner">
                    <div className="flex items-center justify-center gap-2 py-0.5">
                      <RadialGauge value={campaignPct} max={100} size={40} stroke={4.5} color="#34d399" centerText={`${campaignPct}%`} subText="300 Ải" />
                      <div className="text-left min-w-0">
                        <div className="text-[9.5px] font-bold text-slate-300 uppercase">Tiến Độ Ải</div>
                        <div className="text-xs sm:text-sm font-black text-emerald-300 whitespace-nowrap">{stagesClearedCount}/{TOTAL_STAGES} Ải</div>
                      </div>
                    </div>
                    <div className="flex items-center justify-center gap-2 py-0.5 border-l border-white/10">
                      <RadialGauge value={globalAccPct} max={100} size={40} stroke={4.5} color="#22d3ee" centerText={`${globalAccPct}%`} subText="Chính xác" />
                      <div className="text-left min-w-0">
                        <div className="text-[9.5px] font-bold text-slate-300 uppercase">Độ Chính Xác</div>
                        <div className="text-xs sm:text-sm font-black text-cyan-300 whitespace-nowrap">{(arenaState.totalSolved || 0).toLocaleString()} câu</div>
                      </div>
                    </div>
                  </div>

                  {isAdminUser && (
                    <button
                      type="button"
                      onClick={handleAdminQuickToggleUnlockAll}
                      className={`w-full arena-tactile-btn min-h-[34px] px-3 py-1 rounded-xl border text-[11px] font-black cursor-pointer text-center ${arenaPolicy?.unlockAllArenaStages
                        ? 'bg-emerald-500/30 border-emerald-300 text-emerald-100'
                        : 'bg-amber-500/25 border-amber-300 text-amber-100'
                        }`}
                    >
                      {arenaPolicy?.unlockAllArenaStages ? '👑 Admin: Đang Mở Full 300 Ải (Bấm Khóa Lại)' : '👑 Admin: Mở Khóa Full 300 Ải & 10 Đại Cõi'}
                    </button>
                  )}

                  {/* 2 CLEAN EXPANDABLE FOLDERS (Filters + Tools/KPIs/Missions — Closed by Default!) */}
                  <div className="grid grid-cols-2 gap-2 w-full">
                    <button
                      type="button"
                      data-arena-folder-btn="filters"
                      aria-expanded={openArenaFolder === 'filters'}
                      onClick={() => {
                        playClickSound();
                        setOpenArenaFolder((cur) => (cur === 'filters' ? '' : 'filters'));
                      }}
                      className={`w-full arena-tactile-btn min-h-[38px] px-2.5 py-1.5 rounded-xl border text-[11px] font-black cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap ${
                        openArenaFolder === 'filters'
                          ? 'bg-gradient-to-r from-cyan-400 to-sky-500 text-slate-950 border-cyan-100'
                          : 'bg-[#1a143f]/90 hover:bg-[#281e5c] border-cyan-300/40 text-cyan-100'
                      }`}
                    >
                      <span>🎚️</span>
                      <span className="truncate">
                        {(LANG_OPTIONS.find((o) => o.id === langFilter) || LANG_OPTIONS[0]).short} • C{safeGameTier}
                      </span>
                      <span className="text-[9px] opacity-80">{openArenaFolder === 'filters' ? '▲' : '▼'}</span>
                    </button>

                    <button
                      type="button"
                      data-arena-folder-btn="tools"
                      aria-expanded={openArenaFolder === 'tools'}
                      onClick={() => {
                        playClickSound();
                        setOpenArenaFolder((cur) => (cur === 'tools' ? '' : 'tools'));
                      }}
                      className={`relative w-full arena-tactile-btn min-h-[38px] px-2.5 py-1.5 rounded-xl border text-[11px] font-black cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap ${
                        openArenaFolder === 'tools'
                          ? 'bg-gradient-to-r from-amber-400 to-pink-500 text-slate-950 border-amber-100'
                          : 'bg-[#1a143f]/90 hover:bg-[#281e5c] border-amber-300/40 text-amber-100'
                      }`}
                    >
                      <span>🎁</span>
                      <span className="truncate">Công Cụ &amp; Quà</span>
                      <span className="text-[9px] opacity-80">{openArenaFolder === 'tools' ? '▲' : '▼'}</span>
                      {(readyMissionCount > 0 || chestReady || wrongBook.length > 0) && (
                        <span className="px-1.5 py-[1px] rounded-full bg-rose-500 text-white text-[9px] font-black shrink-0">
                          {readyMissionCount > 0 || chestReady ? '🎁' : wrongBook.length}
                        </span>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* FOLDER DRAWER A: LANGUAGE, DIFFICULTY TIER C1-C10 & 3D CLOCK (Only opens when user clicks Bộ Lọc!) */}
              {openArenaFolder === 'filters' && (
                <div className="rounded-2xl bg-[#140e33]/92 border border-cyan-300/35 p-3 space-y-2.5 animate-fadeIn">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 w-full">
                    {LANG_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleLangChange(opt.id)}
                        className={`w-full arena-tactile-btn min-h-[34px] px-2.5 py-1 rounded-xl text-[11px] font-bold border transition-all cursor-pointer flex items-center justify-center text-center whitespace-nowrap ${langFilter === opt.id
                          ? 'bg-gradient-to-r from-cyan-300 to-sky-400 text-slate-950 border-cyan-100 font-black shadow'
                          : 'bg-[#1a143f]/85 text-slate-200 border-white/15 hover:bg-[#281e5c]'
                          }`}
                        title={opt.desc}
                      >
                        <span className="sm:hidden">{opt.short}</span>
                        <span className="hidden sm:inline">{opt.label}</span>
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => openStudyClockStudio({ subjectId: 'arena300', tab: 'clock' })}
                      className="w-full arena-tactile-btn min-h-[34px] px-2.5 py-1 rounded-xl text-[11px] font-black border bg-gradient-to-r from-amber-400/25 to-pink-500/25 border-amber-300/50 text-amber-100 cursor-pointer flex items-center justify-center gap-1 whitespace-nowrap"
                    >
                      <span>⏱️</span>
                      <span>Đồng Hồ 3D</span>
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center gap-1 pt-2 border-t border-white/10">
                    <span className="text-[10.5px] font-black text-pink-200 mr-1 whitespace-nowrap">
                      🎚️ Cấp câu đố ({highestTier}/{TOTAL_TIERS}):
                    </span>
                    {ARENA_TIERS.map((t) => {
                      const locked = t.tier > highestTier;
                      return (
                        <button
                          key={t.tier}
                          type="button"
                          disabled={locked}
                          onClick={() => { playClickSound(); setSelectedTier(t.tier); }}
                          className={`px-2 py-0.5 rounded-lg text-[10.5px] font-black border transition ${locked
                            ? 'bg-slate-950/60 border-white/10 text-slate-500 cursor-not-allowed'
                            : selectedTier === t.tier
                              ? `bg-gradient-to-r ${t.gradient} text-white border-white/50 shadow cursor-pointer`
                              : 'bg-white/10 hover:bg-white/20 text-slate-200 border-white/15 cursor-pointer'
                            }`}
                        >
                          {locked ? `🔒C${t.tier}` : `${t.emoji}C${t.tier}`}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* FOLDER DRAWER B: UTILITIES (EVEN) + 8-STAT KPI + DAILY MISSIONS & CHEST (2×2 EVEN) */}
              {openArenaFolder === 'tools' && (
                <div className="rounded-2xl bg-[#140e33]/92 border border-amber-300/35 p-3 space-y-3 animate-fadeIn">
                  <div data-even-mobile="true" className="grid grid-cols-2 sm:grid-cols-4 gap-2 w-full">
                    <button
                      type="button"
                      onClick={() => window.dispatchEvent(new CustomEvent('kids-open-bilingual-dict', { detail: { term: 'love', tab: 'lookup' } }))}
                      className="w-full arena-tactile-btn min-h-[36px] px-2.5 py-1.5 rounded-xl bg-gradient-to-b from-indigo-500/35 to-indigo-700/45 border border-indigo-300/45 text-[11px] font-black text-indigo-100 cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap"
                    >
                      <span>📖</span>
                      <span>Từ Điển AI</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => window.dispatchEvent(new CustomEvent('kids-open-bilingual-dict', { detail: { term: '', tab: 'translate', sl: 'hy', tl: 'vi' } }))}
                      className="w-full arena-tactile-btn min-h-[36px] px-2.5 py-1.5 rounded-xl bg-gradient-to-b from-emerald-500/35 to-emerald-700/45 border border-emerald-300/45 text-[11px] font-black text-emerald-100 cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap"
                    >
                      <span>🇦🇲</span>
                      <span>Dịch hy↔vi</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playClickSound();
                        setMistakeNotebookOpen(true);
                      }}
                      className="w-full arena-tactile-btn min-h-[36px] px-2.5 py-1.5 rounded-xl bg-gradient-to-b from-rose-500/35 to-rose-700/45 border border-rose-300/45 text-[11px] font-black text-rose-100 cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap"
                    >
                      <span>📓</span>
                      <span>Sổ Lỗi Pro ({wrongBook.length})</span>
                    </button>
                    {canAccessSystemOps && (
                      <button
                        type="button"
                        onClick={handleManualSync}
                        className="w-full arena-tactile-btn min-h-[36px] px-2.5 py-1.5 rounded-xl bg-gradient-to-b from-cyan-500/35 to-cyan-700/45 border border-cyan-300/45 text-[11px] font-black text-cyan-100 cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap"
                      >
                        <span>☁️</span>
                        <span>Đồng Bộ</span>
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[
                      { label: '⚡ Điểm XP', val: (arenaState.xp || 0).toLocaleString(), cls: 'text-amber-300' },
                      { label: '⭐ Sao Thưởng', val: (arenaState.starsEarned || 0).toLocaleString(), cls: 'text-yellow-300' },
                      { label: '🪙 Xu Arena', val: (arenaState.coins || 0).toLocaleString(), cls: 'text-amber-200' },
                      { label: '🎯 Chính Xác', val: `${globalAccPct}%`, cls: 'text-sky-300' },
                      { label: '🗺️ Tiến Độ Ải', val: `${stagesClearedCount}/${TOTAL_STAGES}`, cls: 'text-emerald-300' },
                      { label: '🚀 Đại Cõi Mở', val: `Cấp ${highestTier}/${TOTAL_TIERS}`, cls: 'text-pink-300' },
                      { label: '🔥 Chuỗi Max', val: String(arenaState.bestStreak || 0), cls: 'text-orange-300' },
                      { label: '🏅 Huy Hiệu', val: `${unlockedAchCount}/${ARENA_ACHIEVEMENTS.length}`, cls: 'text-cyan-300' }
                    ].map((k) => (
                      <div key={k.label} className="rounded-xl bg-[#1b1442]/85 border border-pink-200/15 px-2.5 py-1.5 text-center">
                        <div className="text-[10px] font-bold text-slate-300 whitespace-nowrap">{k.label}</div>
                        <div className={`text-sm font-black leading-tight mt-0.5 whitespace-nowrap ${k.cls}`}>{k.val}</div>
                      </div>
                    ))}
                  </div>

                  {/* Daily Arena Missions & Mystery Chest inside Folder B (Exact 2×2 on mobile!) */}
                  <div className="grid grid-cols-2 xl:grid-cols-4 gap-2 pt-2 border-t border-white/10">
                    {DAILY_ARENA_MISSIONS.map((m) => {
                      const curVal = Math.min(m.target, Number(dailyArena[m.metric]) || 0);
                      const pct = Math.round((curVal / m.target) * 100);
                      const claimed = dailyArena.claimedMissions.includes(m.id);
                      const ready = !claimed && curVal >= m.target;
                      return (
                        <div key={m.id} className={`rounded-2xl border p-2.5 flex flex-col justify-between gap-1.5 ${claimed ? 'bg-emerald-500/10 border-emerald-400/35' : ready ? 'bg-amber-500/15 border-amber-300/60' : 'bg-slate-950/70 border-white/10'}`}>
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="text-[11px] font-black text-white truncate">{m.emoji} {m.title}</div>
                              <div className="text-[9.5px] text-amber-200 font-bold">+{m.xp} XP • +{m.coins}🪙 • +{m.stars}⭐</div>
                            </div>
                            <span className="text-[10px] font-black text-cyan-200 shrink-0">{curVal}/{m.target}</span>
                          </div>
                          <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                            <div className="h-full rounded-full bg-gradient-to-r from-amber-400 to-pink-500" style={{ width: `${Math.max(4, pct)}%` }} />
                          </div>
                          {claimed ? (
                            <span className="text-center text-[10px] font-black text-emerald-300">✓ Đã nhận thưởng</span>
                          ) : ready ? (
                            <button type="button" onClick={() => handleClaimDailyMission(m.id)} className="arena-tactile-btn w-full py-1 rounded-lg bg-gradient-to-r from-amber-400 to-pink-500 text-slate-950 text-[10.5px] font-black cursor-pointer">
                              🎁 Nhận Quà Ngay
                            </button>
                          ) : (
                            <span className="text-[9.5px] text-slate-400 truncate">{m.desc}</span>
                          )}
                        </div>
                      );
                    })}
                    <div className={`rounded-2xl border p-2.5 flex flex-col justify-between gap-1.5 ${dailyArena.chestClaimed ? 'bg-emerald-500/10 border-emerald-400/35' : chestReady ? 'bg-gradient-to-br from-amber-500/25 to-pink-500/25 border-amber-300' : 'bg-slate-950/70 border-pink-400/25'}`}>
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="text-[11px] font-black text-white">👑 Rương Bí Ẩn</div>
                          <div className="text-[9.5px] text-pink-200 font-bold">+150 XP • +120🪙</div>
                        </div>
                        <span className="text-xl">{dailyArena.chestClaimed ? '✨' : chestReady ? '🎁' : '🔒'}</span>
                      </div>
                      <button
                        type="button"
                        disabled={!chestReady}
                        onClick={handleClaimDailyChest}
                        className={`arena-tactile-btn w-full py-1 rounded-lg text-[10.5px] font-black ${dailyArena.chestClaimed
                          ? 'bg-emerald-500/20 text-emerald-200 cursor-default'
                          : chestReady
                            ? 'bg-gradient-to-r from-amber-300 via-pink-400 to-cyan-300 text-slate-950 cursor-pointer'
                            : 'bg-white/10 text-slate-400 cursor-not-allowed'
                          }`}
                      >
                        {dailyArena.chestClaimed ? '✓ Đã mở' : chestReady ? '🎉 Mở Rương!' : `Đủ ${DAILY_ARENA_MISSIONS.length} nhiệm vụ`}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* SINGLE CLEAN 4-TAB ROW (300 Ải • 6 Bài Tập • 8 Siêu Game 3D • Xếp Hạng) */}
              <div className="pt-2.5 border-t border-pink-200/15">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 w-full">
                  {SUB_TABS.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      aria-current={subTab === t.id && !activeRunner && !activeGame ? 'page' : undefined}
                      onClick={() => {
                        playClickSound();
                        setActiveRunner(null);
                        setActiveGame(null);
                        setShowWrongBook(false);
                        setSubTab(t.id);
                      }}
                      className={`w-full arena-tactile-btn min-h-[40px] px-3 py-2 rounded-2xl text-xs sm:text-[13px] font-black border-2 transition-all cursor-pointer flex items-center justify-center gap-1.5 text-center whitespace-nowrap ${subTab === t.id && !activeRunner && !activeGame
                        ? 'bg-gradient-to-r from-pink-500 via-fuchsia-500 to-indigo-500 text-white border-pink-200 shadow-lg'
                        : 'bg-[#21194d]/85 hover:bg-[#2d2166] text-slate-100 border-pink-200/20'
                        }`}
                    >
                      <span className="shrink-0">{t.icon}</span>
                      <span className="sm:hidden">{t.short}</span>
                      <span className="hidden sm:inline">{t.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {bannerMsg && (
                <div className="arena-pop-once px-3.5 py-2.5 rounded-2xl bg-emerald-500/20 border border-emerald-400/45 text-xs sm:text-sm font-bold text-emerald-100 text-center">
                  {bannerMsg}
                </div>
              )}
            </div>
          </div>
        )}

        {/* UNIVERSAL REAL-TIME ONLINE MULTIPLAYER DOCK (Co-Play, Co-Watch Spectator & Co-Study across ALL 8 Games & ALL Exercises!) */}
        <OnlineCoPlayDock
          contextKind={activeGame ? 'game' : activeRunner ? 'exercise' : 'hub'}
          currentActivity={currentCoPlayActivity}
          onJoinSharedSession={handleJoinSharedSession}
          compact={isFocusSession}
        />

        {/* PRO AI ADAPTIVE TACTICAL COMMAND DECK (Compact 1-Strip + Expandable 6-Skill Cognitive Matrix) */}
        {!isFocusSession && (
          <div data-arena-ai-director="true" className="arena-director-card rounded-[24px] p-3.5 sm:p-4 space-y-3">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              {/* Left: Arena Elo Shield + Primary Adaptive Recommendation */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 min-w-0 flex-1">
                <div className="arena-elo-shield rounded-2xl px-3 py-2 flex items-center gap-2.5 shrink-0 self-start sm:self-auto">
                  <span className="text-xl sm:text-2xl leading-none">{aiMasterPlan.profile.division.emoji}</span>
                  <div className="min-w-0">
                    <div className="text-[9.5px] font-black uppercase tracking-wider text-amber-300">
                      ARENA IQ • ELO
                    </div>
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-base sm:text-lg font-black text-white leading-none">
                        {aiMasterPlan.profile.elo.toLocaleString()}
                      </span>
                      <span className="text-[10px] font-bold text-cyan-200 truncate">
                        {aiMasterPlan.profile.division.name}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-md bg-cyan-400/20 border border-cyan-300/45 text-[9.5px] font-black text-cyan-100 uppercase tracking-wide">
                      {aiMasterPlan.primaryMission.badge}
                    </span>
                    <span className={`px-2 py-0.5 rounded-md border text-[9.5px] font-black ${aiMasterPlan.stageReadiness.badgeCls}`}>
                      Sẵn sàng Ải #{aiMasterPlan.stageReadiness.stageBlueprint.globalNumber}: {aiMasterPlan.stageReadiness.score}%
                    </span>
                    <span className="hidden sm:inline-block text-[10px] font-bold text-slate-400">
                      ⏱️ {aiMasterPlan.primaryMission.estimatedMinutes} • {aiMasterPlan.primaryMission.expectedGain}
                    </span>
                  </div>
                  <div className="text-xs sm:text-sm font-black text-white leading-snug">
                    {aiMasterPlan.primaryMission.title}
                  </div>
                  <div className="hidden sm:block text-[11px] text-slate-300 leading-snug line-clamp-2">
                    {aiMasterPlan.primaryMission.reason}
                  </div>
                </div>
              </div>

              {/* Right: Even Mobile Action Layout (Full-width Primary + 2 Equal Secondary Controls) */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:flex lg:items-center gap-2 shrink-0">
                <button
                  type="button"
                  data-sparkle-click="true"
                  onClick={() => executeAiMission(aiMasterPlan.primaryMission)}
                  className="col-span-2 sm:col-span-1 arena-tactile-btn arena-btn-3d min-h-[42px] px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-400 via-cyan-400 to-indigo-500 text-slate-950 font-black text-xs cursor-pointer whitespace-nowrap"
                >
                  {aiMasterPlan.primaryMission.ctaLabel}
                </button>
                <button
                  type="button"
                  data-sparkle-click="true"
                  onClick={() => launchAdaptiveSmartSession(questionCount)}
                  className="arena-tactile-btn min-h-[42px] px-2.5 sm:px-3.5 py-2 rounded-xl bg-gradient-to-r from-fuchsia-500/30 to-indigo-500/35 hover:from-fuchsia-500/45 hover:to-indigo-500/50 border border-fuchsia-300/50 text-fuchsia-100 font-black text-xs cursor-pointer whitespace-nowrap"
                >
                  🧠 Phiên AI ({questionCount})
                </button>
                <button
                  type="button"
                  aria-expanded={showAiDirectorMatrix}
                  onClick={() => {
                    playClickSound();
                    setShowAiDirectorMatrix((v) => !v);
                  }}
                  className="arena-tactile-btn min-h-[42px] px-2.5 sm:px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-cyan-100 font-black text-xs cursor-pointer whitespace-nowrap"
                >
                  📊 Phân Tích {showAiDirectorMatrix ? '▲' : '▼'}
                </button>
              </div>
            </div>

            {/* Expandable 6-Skill Cognitive Mastery Matrix + EN/ZH Balance + Secondary AI Missions */}
            {showAiDirectorMatrix && (
              <div className="pt-3 border-t border-white/10 space-y-3 animate-fadeIn">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <div className="text-slate-200 font-bold">
                    🧭 <span className="text-cyan-200">{aiMasterPlan.profile.flowZone.flowZoneLabel}</span> •{' '}
                    <span className="text-slate-300">{aiMasterPlan.coachSummary}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-lg bg-slate-950/80 border border-white/10 text-cyan-200 font-bold">
                      🇬🇧 Anh: {aiMasterPlan.profile.langBalance.enSharePct}% ({aiMasterPlan.profile.langBalance.enAccPct}%)
                    </span>
                    <span className="px-2 py-0.5 rounded-lg bg-slate-950/80 border border-white/10 text-pink-200 font-bold">
                      🇨🇳 Trung: {aiMasterPlan.profile.langBalance.zhSharePct}% ({aiMasterPlan.profile.langBalance.zhAccPct}%)
                    </span>
                  </div>
                </div>

                {/* 6-Skill Cognitive Matrix (2x3 mobile/tablet / 6x1 desktop — 100% even!) */}
                <div data-even-grid="true" className="grid grid-cols-2 xl:grid-cols-6 gap-2">
                  {aiMasterPlan.profile.skills.map((sk) => {
                    const isPriority = sk.id === aiMasterPlan.profile.weakestSkill?.id;
                    const modeObj = EXERCISE_MODES.find((m) => m.id === sk.id);
                    return (
                      <button
                        key={sk.id}
                        type="button"
                        onClick={() => modeObj && launchExerciseMode(modeObj)}
                        className={`arena-skill-tile ${isPriority ? 'arena-skill-tile-priority' : ''} rounded-2xl p-2.5 text-left flex flex-col justify-between gap-1.5 cursor-pointer`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-base leading-none">{sk.emoji}</span>
                          <span className={`px-1.5 py-0.5 rounded-md border text-[9.5px] font-black ${sk.badgeCls}`}>
                            {sk.grade} • {sk.mastery}%
                          </span>
                        </div>
                        <div className="min-w-0">
                          <div className="text-[11px] font-black text-white truncate">{sk.shortName}</div>
                          <div className="text-[9.5px] text-slate-300 truncate">
                            {isPriority ? '🎯 Ưu tiên #1' : sk.needsRefresh ? '🔄 Cần ôn nhớ' : sk.statusLabel}
                          </div>
                        </div>
                        <div className="space-y-1">
                          <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                            <div
                              className={`h-full rounded-full bg-gradient-to-r ${sk.gradient}`}
                              style={{ width: `${Math.max(8, sk.mastery)}%` }}
                            />
                          </div>
                          <div className="flex items-center justify-between text-[9px] font-bold text-slate-400">
                            <span>Đúng {sk.bayesianAccPct}%</span>
                            <span>{sk.avgSec > 0 ? `⚡${sk.avgSec}s` : `${sk.correct} câu`}</span>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* 2 Complementary Secondary Missions */}
                {aiMasterPlan.secondaryMissions.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {aiMasterPlan.secondaryMissions.map((ms) => (
                      <div
                        key={ms.id}
                        className="rounded-2xl border border-white/12 bg-slate-950/75 px-3 py-2.5 flex items-center justify-between gap-2.5"
                      >
                        <div className="min-w-0">
                          <div className="text-[9.5px] font-black text-amber-300 uppercase tracking-wide truncate">
                            {ms.badge}
                          </div>
                          <div className="text-xs font-black text-white truncate">{ms.title}</div>
                          <div className="text-[10.5px] text-slate-400 truncate">{ms.reason}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => executeAiMission(ms)}
                          className="arena-tactile-btn shrink-0 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-cyan-500/25 border border-white/15 hover:border-cyan-300/50 text-[11px] font-black text-cyan-100 cursor-pointer whitespace-nowrap"
                        >
                          Chọn ▶
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Super-Detailed Mistake Analysis & Personal Study Notes Notebook Modal */}
        <MistakeNotebookProModal
          isOpen={mistakeNotebookOpen}
          onClose={() => setMistakeNotebookOpen(false)}
          onPracticeMistakes={(batch) => {
            if (!Array.isArray(batch) || !batch.length) return;
            setActiveGame(null);
            setActiveRunner({
              key: `notebook_drill_${Date.now()}`,
              mode: 'mixed',
              gameId: null,
              tier: safeGameTier,
              stage: null,
              maxHearts: 0,
              secondsPerQuestion: 0,
              title: `📓 Ôn Luyện Sổ Tay Lỗi Sai (${batch.length} câu)`,
              subtitle: 'Trả lời đúng để nâng cấp mức thành thạo & xóa lỗi trong Sổ Tay!',
              exercises: batch,
              replayFn: () => setMistakeNotebookOpen(true)
            });
          }}
        />

        {/* Collapsible Wrong Book Panel */}
        {showWrongBook && !activeRunner && !activeGame && (
          <div className="rounded-3xl border border-rose-400/35 bg-slate-900 p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm sm:text-base font-black text-rose-200">
                📓 Sổ Tay Lỗi Sai ({wrongBook.length} mục) — Bấm 🔊 nghe lại hoặc ôn ngay!
              </h3>
              <div className="flex items-center gap-2">
                {wrongBook.length > 0 && (
                  <button
                    type="button"
                    onClick={launchWrongBookPractice}
                    className="arena-tactile-btn px-3 py-1.5 rounded-xl bg-gradient-to-r from-rose-500 to-amber-500 text-white text-xs font-black cursor-pointer"
                  >
                    🎯 Luyện Ngay {Math.min(10, wrongBook.length)} Câu Sai
                  </button>
                )}
                <button type="button" onClick={() => setShowWrongBook(false)} className="px-3 py-1.5 rounded-xl bg-white/10 text-xs font-bold cursor-pointer">
                  ✕ Đóng
                </button>
              </div>
            </div>
            {wrongBook.length === 0 ? (
              <div className="text-xs text-slate-400 py-4 text-center">🎉 Tuyệt vời! Hiện chưa có câu sai nào trong sổ!</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-[280px] overflow-y-auto">
                {wrongBook.map((w) => (
                  <div key={`${w.mode}:${w.uid}`} className="rounded-2xl border border-rose-400/25 bg-slate-950/70 p-3 flex items-start justify-between gap-2 text-xs">
                    <div className="min-w-0 space-y-0.5">
                      <div className="font-black text-white">
                        {w.lang === 'zh' ? '🇨🇳' : '🇬🇧'} {w.term}{' '}
                        {w.phonetic && <span className="text-cyan-300 font-normal">({w.phonetic})</span>}
                      </div>
                      <div className="text-amber-200 font-bold">{w.meaning}</div>
                      <div className="text-[10.5px] text-slate-400 truncate">{w.sentenceVi}</div>
                      <span className="inline-block text-[10px] text-rose-300">Sai {w.count} lần</span>
                    </div>
                    <div className="flex flex-col gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => (w.lang === 'zh' ? speakChineseWord(w.term, '') : speakWord(w.term, { lang: 'en', instant: true }))}
                        className="px-2 py-1 rounded-lg bg-cyan-500/25 text-cyan-100 font-bold cursor-pointer"
                      >
                        🔊
                      </button>
                      <button
                        type="button"
                        onClick={() => setArenaState(removeWrongExercise(`${w.mode}:${w.uid}`))}
                        className="px-2 py-1 rounded-lg bg-emerald-500/25 text-emerald-100 font-bold cursor-pointer"
                        title="Đánh dấu đã thuộc"
                      >
                        ✓
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ACTIVE RUNNER OR ONE OF 6 STANDALONE AAA GAMES */}
        {activeRunner ? (
          <SuperExerciseRunner
            key={activeRunner.key}
            exercises={activeRunner.exercises}
            title={activeRunner.title}
            subtitle={activeRunner.subtitle}
            tier={activeRunner.tier}
            stage={activeRunner.stage}
            stageBlueprint={activeRunner.stageBlueprint || null}
            passPctOverride={activeRunner.passPctOverride || null}
            maxHearts={activeRunner.maxHearts}
            secondsPerQuestion={activeRunner.secondsPerQuestion}
            petStage={petEvo.stage}
            petAccessory={arenaState.pet?.equippedAccessory || 'none'}
            petName={arenaState.pet?.name || 'Bông Sao'}
            onComplete={handleRunnerComplete}
            onCancel={() => setActiveRunner(null)}
            onReplayNew={activeRunner.replayFn}
            onNextStage={activeRunner.nextStageFn || null}
            onReviewMissed={launchMissedSubset}
          />
        ) : activeGame ? (
          <GameFullscreenContext.Provider value={gameFullscreen}>
            <div
              ref={gameStageRef}
              data-arena-game-host="true"
              className={`game-fullscreen-host ${gameFullscreen.isFullscreen ? 'is-fullscreen' : ''}`}
            >
              <Suspense fallback={GameLoadingFallback}>
                {activeGame === 'tower' && (
                  <TowerArenaGame tier={safeGameTier} langFilter={langFilter} arenaState={arenaState} onClose={() => setActiveGame(null)} onStateUpdated={handleGameStateUpdated} />
                )}
                {activeGame === 'maze' && (
                  <MazeArenaGame tier={safeGameTier} langFilter={langFilter} arenaState={arenaState} onClose={() => setActiveGame(null)} onStateUpdated={handleGameStateUpdated} />
                )}
                {activeGame === 'treasure' && (
                  <TreasureArenaGame tier={safeGameTier} langFilter={langFilter} arenaState={arenaState} onClose={() => setActiveGame(null)} onStateUpdated={handleGameStateUpdated} />
                )}
                {activeGame === 'pet' && (
                  <PetSanctuaryGame tier={safeGameTier} langFilter={langFilter} arenaState={arenaState} onClose={() => setActiveGame(null)} onStateUpdated={handleGameStateUpdated} />
                )}
                {activeGame === 'garden' && (
                  <KnowledgeGardenGame
                    tier={safeGameTier}
                    langFilter={langFilter}
                    arenaState={arenaState}
                    onClose={() => setActiveGame(null)}
                    onStateUpdated={handleGameStateUpdated}
                    onLaunchPvz={() => setActiveGame('pvz_defense')}
                  />
                )}
                {activeGame === 'pvz_defense' && (
                  <PlantZombieDefenseGame
                    tier={safeGameTier}
                    langFilter={langFilter}
                    arenaState={arenaState}
                    onClose={() => setActiveGame(null)}
                    onStateUpdated={handleGameStateUpdated}
                  />
                )}
                {activeGame === 'brain_sprint' && (
                  <SuperBrainShowGame tier={safeGameTier} langFilter={langFilter} arenaState={arenaState} onClose={() => setActiveGame(null)} onStateUpdated={handleGameStateUpdated} />
                )}
                {activeGame === 'monopoly' && (
                  <MonopolyArenaGame
                    tier={safeGameTier}
                    langFilter={langFilter}
                    arenaState={arenaState}
                    defaultEdition={arenaPolicy?.monopolyDefaultEdition || 'world4x30'}
                    onClose={() => setActiveGame(null)}
                    onStateUpdated={handleGameStateUpdated}
                  />
                )}
                {activeGame === 'dino_runner' && (
                  <DinoRunnerArenaGame
                    tier={safeGameTier}
                    langFilter={langFilter}
                    arenaState={arenaState}
                    onClose={() => setActiveGame(null)}
                    onStateUpdated={handleGameStateUpdated}
                  />
                )}
                <Game100ActionsStudio
                  gameId={activeGame}
                  tier={safeGameTier}
                  langFilter={langFilter}
                  arenaState={arenaState}
                  onLevelPromoted={(res) => {
                    if (res?.newLevel) handleGameStateUpdated?.();
                  }}
                />
              </Suspense>
            </div>
          </GameFullscreenContext.Provider>
        ) : (
          <>
            {/* TAB 1: 10-REALM × 30-STAGE (300-STAGE) LOCKED CAMPAIGN */}
            {subTab === 'campaign' && (
              <Campaign300MapPanel
                arenaState={arenaState}
                arenaPolicy={arenaPolicy}
                mergedTiers={mergedTiers}
                highestTier={highestTier}
                tierStats={tierStats}
                nextRecommendedStage={nextRecommendedStage}
                cognitiveProfile={aiMasterPlan.profile}
                onLaunchAdaptiveSmart={() => launchAdaptiveSmartSession(questionCount)}
                onLaunchStage={launchStage}
              />
            )}

            {/* TAB 2: 6 DISTINCT SUPER EXERCISE MODES (2 CLEAN FOLDERS ON TOP SO 6 CARDS JUMP STRAIGHT INTO VIEW!) */}
            {subTab === 'exercises' && (
              <div className="space-y-3.5">
                {/* 2 Even Collapsible Folders: Session Configurator + +2,000 Academic Bank */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5">
                  <div className="arena-panel rounded-2xl overflow-hidden">
                    <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setShowExerciseConfigFolder((v) => !v)}
                        className="flex items-center gap-2 min-w-0 text-left cursor-pointer flex-1"
                      >
                        <span className="text-base shrink-0">🎚️</span>
                        <div className="min-w-0">
                          <div className="text-xs font-black text-white truncate">
                            Tùy Chỉnh Phiên Luyện (C{selectedTier} • {questionCount} câu • {paceObj.label})
                          </div>
                          <div className="text-[10.5px] text-slate-300 truncate">Bấm mở chọn Đại Cõi C1–C10, số câu &amp; biểu đồ</div>
                        </div>
                      </button>
                      <button
                        type="button"
                        data-sparkle-click="true"
                        onClick={launchSmartMixed}
                        className="arena-tactile-btn shrink-0 px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-400 via-pink-500 to-cyan-500 text-slate-950 text-[11px] font-black cursor-pointer whitespace-nowrap"
                      >
                        🎲 Đề Trộn
                      </button>
                    </div>

                    {showExerciseConfigFolder && (
                      <div className="px-3.5 pb-3.5 pt-2 border-t border-white/10 space-y-2.5 animate-fadeIn">
                        <div className="grid grid-cols-5 gap-1.5">
                          {ARENA_TIERS.map((t) => {
                            const locked = t.tier > highestTier;
                            return (
                              <button
                                key={t.tier}
                                type="button"
                                disabled={locked}
                                onClick={() => { playClickSound(); setSelectedTier(t.tier); }}
                                className={`w-full min-h-[30px] px-1.5 py-1 rounded-lg text-[11px] font-bold border text-center ${locked
                                  ? 'bg-slate-950/70 border-white/10 text-slate-500 cursor-not-allowed'
                                  : selectedTier === t.tier
                                    ? `bg-gradient-to-r ${t.gradient} text-white border-white/40 cursor-pointer`
                                    : 'bg-white/10 hover:bg-white/20 text-slate-200 border-white/15 cursor-pointer'
                                  }`}
                              >
                                {locked ? `🔒C${t.tier}` : `${t.emoji}C${t.tier}`}
                              </button>
                            );
                          })}
                        </div>

                        <div className="grid grid-cols-4 gap-1.5">
                          {COUNT_OPTIONS.map((n) => (
                            <button
                              key={n}
                              type="button"
                              onClick={() => setQuestionCount(n)}
                              className={`py-1.5 rounded-lg text-xs font-black border cursor-pointer ${questionCount === n ? 'bg-amber-400 text-slate-950 border-amber-200' : 'bg-white/10 text-slate-200 border-white/15'}`}
                            >
                              {n} câu
                            </button>
                          ))}
                        </div>

                        <div className="grid grid-cols-3 gap-1.5">
                          {PACE_OPTIONS.map((p) => (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => setPaceId(p.id)}
                              className={`py-1.5 rounded-lg text-[11px] font-bold border cursor-pointer truncate ${paceId === p.id ? 'bg-pink-500 text-white border-pink-300' : 'bg-white/10 text-slate-200 border-white/15'}`}
                            >
                              {p.label}
                            </button>
                          ))}
                        </div>

                        <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5 items-end h-12 pt-1">
                          {ARENA_TIERS.map((t) => {
                            const cnt = tierStats[t.tier] || 0;
                            const hPct = Math.max(14, Math.round((cnt / maxTierCount) * 100));
                            return (
                              <div key={t.tier} className="flex flex-col items-center gap-0.5 h-full justify-end">
                                <span className="text-[8.5px] font-black text-slate-300">{cnt}</span>
                                <div className={`w-full rounded-t bg-gradient-to-t ${t.gradient} ${t.tier > highestTier ? 'opacity-35' : ''}`} style={{ height: `${hPct}%` }} />
                                <span className="text-[8.5px] font-black text-slate-400">C{t.tier}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  {(arenaPolicy?.enableAcademic2000 !== false || isAdminUser) && (
                    <div className="arena-panel rounded-2xl border border-amber-400/35 overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setShowAcademic2000Folder((v) => !v)}
                        className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left cursor-pointer hover:bg-white/[0.03] transition"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-base shrink-0">🎓</span>
                          <div className="min-w-0">
                            <div className="text-xs font-black text-amber-200 truncate">
                              Kho +2,000 Bài: Mẫu Giáo → Tiến Sĩ ({academicSummary.doneTotal.toLocaleString()}/{ACADEMIC_2000_TOTAL.toLocaleString()})
                            </div>
                            <div className="text-[10.5px] text-slate-300 truncate">8 cấp học thuật × 250 câu tuyển chọn Anh–Trung</div>
                          </div>
                        </div>
                        <span className="text-[11px] font-black text-amber-200 shrink-0">
                          {showAcademic2000Folder ? 'Thu ▲' : 'Mở ▼'}
                        </span>
                      </button>

                      {showAcademic2000Folder && (
                        <div className="px-3.5 pb-3.5 pt-2 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-2 animate-fadeIn">
                          {academicSummary.byTier.map((lvl) => (
                            <button
                              key={lvl.level}
                              type="button"
                              onClick={() => launchAcademicLevel(lvl)}
                              className="group text-left p-2 rounded-xl bg-slate-950/75 hover:bg-slate-900 border border-white/15 hover:border-amber-300/50 transition cursor-pointer flex flex-col justify-between gap-1"
                            >
                              <div className="flex items-center justify-between gap-1">
                                <span className="text-base leading-none">{lvl.emoji}</span>
                                <span className={`px-1.5 py-0.5 rounded bg-gradient-to-r ${lvl.gradient} text-[8.5px] font-black text-slate-950`}>
                                  {lvl.code}
                                </span>
                              </div>
                              <div className="text-[11px] font-black text-white truncate">{lvl.level}. {lvl.name}</div>
                              <div className="text-[9.5px] font-bold text-amber-300">{lvl.doneCount}/250 →</div>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* UNIVERSAL +2,000 EVENLY DISTRIBUTED COMMUNICATION & ACADEMIC BANK (20 BUCKETS × 100 = 2,000) */}
                <div data-universal-2000-panel="true" className="arena-panel rounded-2xl border border-cyan-400/35 overflow-hidden">
                  <div className="px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setShowUniversal2000Folder((v) => !v)}
                      className="flex items-center gap-2 min-w-0 text-left cursor-pointer flex-1"
                    >
                      <span className="text-base shrink-0">🌟</span>
                      <div className="min-w-0">
                        <div className="text-xs font-black text-cyan-200 truncate">
                          Kho +2,000 Bài Tập Giao Tiếp &amp; Học Thuật Siêu Chi Tiết ({universalSummary.doneTotal.toLocaleString()}/{UNIVERSAL_2000_TOTAL.toLocaleString()})
                        </div>
                        <div className="text-[10.5px] text-slate-300 truncate">
                          Chia đều 20 phân hệ × 100 câu • 1,000 Giao tiếp + 1,000 Học thuật • 1,000 Anh + 1,000 Trung
                        </div>
                      </div>
                    </button>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        data-sparkle-click="true"
                        onClick={() => launchUniversal2000Bucket(null, universalRegFilter)}
                        className="arena-tactile-btn px-3 py-1.5 rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 text-slate-950 text-[11px] font-black cursor-pointer whitespace-nowrap"
                      >
                        🚀 Luyện Ngay
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowUniversal2000Folder((v) => !v)}
                        className="px-2.5 py-1.5 rounded-xl bg-white/10 text-[11px] font-black text-cyan-200 cursor-pointer"
                      >
                        {showUniversal2000Folder ? 'Thu ▲' : '20 Phân Hệ ▼'}
                      </button>
                    </div>
                  </div>

                  {showUniversal2000Folder && (
                    <div className="px-3.5 pb-3.5 pt-2.5 border-t border-white/10 space-y-3 animate-fadeIn">
                      <div data-even-mobile="true" className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                        {[
                          { id: 'all', label: '🌐 Tất cả (2,000)', short: '🌐 Tất cả' },
                          { id: 'daily_comm', label: '💬 Giao tiếp hằng ngày (1,000)', short: '💬 Giao tiếp' },
                          { id: 'academic', label: '🎓 Học thuật chuẩn (1,000)', short: '🎓 Học thuật' }
                        ].map((rf) => (
                          <button
                            key={rf.id}
                            type="button"
                            onClick={() => { playClickSound(); setUniversalRegFilter(rf.id); }}
                            className={`py-1.5 px-2 rounded-xl text-[11px] font-black border cursor-pointer truncate ${
                              universalRegFilter === rf.id
                                ? 'bg-cyan-400 text-slate-950 border-cyan-200'
                                : 'bg-slate-950/75 text-slate-300 border-white/10'
                            }`}
                          >
                            <span className="sm:hidden">{rf.short}</span>
                            <span className="hidden sm:inline">{rf.label}</span>
                          </button>
                        ))}
                      </div>

                      {[
                        { title: '📝 6 Dạng Siêu Bài Tập (6 × 100 = 600 câu)', items: universalSummary.byGroup.mode },
                        { title: '🎮 8 Siêu Game 3D (8 × 100 = 800 câu)', items: universalSummary.byGroup.game },
                        { title: '🎓 6 Phân Hệ Chiến Dịch, Lý Thuyết, P2P, Phản Xạ & HSK (6 × 100 = 600 câu)', items: universalSummary.byGroup.hub }
                      ].map((grp) => (
                        <div key={grp.title} className="space-y-1.5">
                          <div className="text-[11px] font-black text-amber-200">{grp.title}</div>
                          <div data-even-grid="true" className="grid grid-cols-2 lg:grid-cols-4 gap-2">
                            {grp.items.map((b) => (
                              <button
                                key={b.id}
                                type="button"
                                onClick={() => launchUniversal2000Bucket(b, universalRegFilter)}
                                className="text-left p-2.5 rounded-xl bg-slate-950/80 hover:bg-slate-900 border border-white/10 hover:border-cyan-400/50 transition cursor-pointer flex flex-col justify-between gap-1"
                              >
                                <div className="flex items-center justify-between gap-1">
                                  <span className="text-base leading-none">{b.emoji}</span>
                                  <span className={`px-1.5 py-0.5 rounded bg-gradient-to-r ${b.gradient} text-[8.5px] font-black text-white`}>
                                    {b.total} câu
                                  </span>
                                </div>
                                <div className="text-[11px] font-black text-white truncate">{b.shortName}</div>
                                <div className="text-[9.5px] font-bold text-slate-300 flex items-center justify-between">
                                  <span>{b.dailyCount} GT • {b.academicCount} HT</span>
                                  <span className="text-cyan-300">{b.doneCount}/{b.total} →</span>
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Smart Weakness Coach Recommendation Strip */}
                {weakestModeObj && (
                  <div className="rounded-2xl border border-cyan-400/35 bg-gradient-to-r from-cyan-950/45 via-slate-900/90 to-fuchsia-950/40 px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="text-xs text-slate-200 min-w-0">
                      <span className="px-2 py-0.5 rounded-md bg-cyan-400/20 border border-cyan-300/40 text-[10px] font-black text-cyan-200 mr-2">
                        GỢI Ý AI COACH
                      </span>
                      Cần luyện thêm:{' '}
                      <strong className="text-white">{weakestModeObj.emoji} {weakestModeObj.name}</strong>{' '}
                      <span className="text-amber-300 font-bold">(đúng {arenaState.modeSolved?.[weakestModeObj.id] || 0} câu)</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => launchExerciseMode(weakestModeObj)}
                      className="arena-tactile-btn shrink-0 px-3 py-1.5 rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 text-slate-950 font-black text-[11px] cursor-pointer"
                    >
                      🎯 Luyện Ngay ({questionCount} câu)
                    </button>
                  </div>
                )}

                <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {EXERCISE_MODES.map((m) => {
                    const seenCount = (arenaState.seenByMode?.[m.id] || []).length;
                    const solvedCount = arenaState.modeSolved?.[m.id] || 0;
                    const pctBank = Math.min(100, Math.round((seenCount / BANK_TARGET_PER_MODE) * 100));
                    const skillMeta = aiMasterPlan.profile.skillsById?.[m.id];
                    const isAiWeakPriority = aiMasterPlan.profile.weakestSkill?.id === m.id;
                    const feats =
                      m.id === 'write_hanzi' && langFilter === 'en'
                        ? ['🔤 Đánh vần chữ cái chuẩn', '🔊 Nghe phát âm IPA', '⌨️ Gõ hoặc ghép chữ']
                        : (MODE_FEATURES[m.id] || []);
                    const modeDisabled = arenaPolicy?.enabledModes && arenaPolicy.enabledModes[m.id] === false;
                    return (
                      <div key={m.id} data-3d-tilt="true" className={`arena-panel arena-cute-card arena-card-3d rounded-3xl overflow-hidden flex flex-col justify-between shadow-xl ${isAiWeakPriority ? 'ring-1 ring-rose-400/60' : ''}`}>
                        <div>
                          <div className="relative h-[82px] w-full overflow-hidden border-b border-white/10">
                            <ExerciseModeBannerArt modeId={m.id} />
                            <div className="absolute inset-0 bg-gradient-to-r from-slate-950/92 via-slate-950/55 to-transparent px-4 py-2.5 flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${m.gradient} flex items-center justify-center text-2xl shadow shrink-0`}>
                                  {m.emoji}
                                </span>
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-1">
                                    <span className="inline-block px-2 py-0.5 rounded-md bg-emerald-500/25 border border-emerald-400/40 text-[9.5px] font-black text-emerald-200">
                                      3,000 BÀI CHUẨN
                                    </span>
                                    {skillMeta && (
                                      <span className={`inline-block px-1.5 py-0.5 rounded-md border text-[9.5px] font-black ${skillMeta.badgeCls}`}>
                                        {skillMeta.grade} • {skillMeta.mastery}%
                                      </span>
                                    )}
                                    {isAiWeakPriority && (
                                      <span className="inline-block px-1.5 py-0.5 rounded-md bg-rose-500/30 border border-rose-300/60 text-[9px] font-black text-rose-100">
                                        🎯 ƯU TIÊN AI
                                      </span>
                                    )}
                                  </div>
                                  <h3 className="text-[15px] sm:text-base font-black text-white leading-tight truncate mt-0.5">{m.name}</h3>
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="p-3 sm:p-4 space-y-2.5 sm:space-y-3">
                            <p className="text-xs text-slate-300 leading-relaxed line-clamp-2 sm:line-clamp-none">{m.desc}</p>

                            <div className="hidden sm:flex flex-wrap gap-1.5">
                              {feats.map((f) => (
                                <span key={f} className="px-2 py-0.5 rounded-lg bg-white/10 border border-white/10 text-[10.5px] font-bold text-cyan-100">
                                  {f}
                                </span>
                              ))}
                            </div>

                            <div className="pt-1 space-y-1.5">
                              <div className="flex justify-between text-[11px] font-bold text-slate-300">
                                <span>Đã mở: {seenCount.toLocaleString()} / 3,000 ({pctBank}%)</span>
                                <span className="text-emerald-300">
                                  Đúng: {solvedCount}{skillMeta?.avgSec > 0 ? ` • ⚡${skillMeta.avgSec}s` : ''}
                                </span>
                              </div>
                              <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                                <div className={`h-full rounded-full bg-gradient-to-r ${m.gradient}`} style={{ width: `${Math.max(2, pctBank)}%` }} />
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="px-4 pb-4">
                          <button
                            type="button"
                            disabled={modeDisabled && !isAdminUser}
                            data-sparkle-click={!(modeDisabled && !isAdminUser) ? 'true' : undefined}
                            onClick={() => launchExerciseMode(m)}
                            className={`arena-tactile-btn w-full min-h-[42px] py-2.5 rounded-2xl font-black text-xs sm:text-sm shadow-lg transition ${modeDisabled && !isAdminUser
                              ? 'bg-slate-800 text-slate-400 cursor-not-allowed'
                              : `arena-btn-3d bg-gradient-to-r ${m.gradient} text-white hover:brightness-110 cursor-pointer`
                              }`}
                          >
                            {modeDisabled ? (isAdminUser ? '👑 Tạm ẩn (Admin vẫn test được)' : '🔒 Tạm khóa bởi Admin') : `🚀 Luyện ${questionCount} Câu Mới (Cấp ${safeGameTier})`}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 3: 8 UNIQUE STANDALONE AAA BRAIN GAMES (1 SLIM 4-FOLDER FILTER SO FLAGSHIPS FILL THE SCREEN!) */}
            {subTab === 'games' && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 w-full">
                  {[
                    { id: 'all', label: `✨ Tất cả (${BRAIN_GAMES.length} Game)` },
                    { id: 'tactics', label: '⚔️ Đấu Trí (4)' },
                    { id: 'action', label: '🎲 Bàn Cờ & Chạy (2)' },
                    { id: 'creative', label: '🌱 Nuôi Dưỡng (2)' }
                  ].map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      aria-pressed={gameCategory === cat.id}
                      onClick={() => { playClickSound(); setGameCategory(cat.id); }}
                      className={`w-full arena-tactile-btn min-h-[36px] px-2.5 py-1.5 rounded-xl text-[11px] font-black border transition cursor-pointer text-center whitespace-nowrap ${
                        gameCategory === cat.id
                          ? 'arena-chip-active'
                          : 'bg-[#1a143f]/85 border-white/15 text-slate-200 hover:border-cyan-400/45 hover:text-white'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                {/* 2 EVEN FLAGSHIP SPOTLIGHT CARDS (Monopoly 3D + Dino Runner 3D -> symmetric 2x1!) */}
                {(gameCategory === 'all' || gameCategory === 'action') && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {['monopoly', 'dino_runner'].map((flagId) => {
                      const g = BRAIN_GAMES.find((x) => x.id === flagId);
                      if (!g) return null;
                      const meta = GAME_META_V3[flagId];
                      const feats = GAME_FEATURES[flagId] || [];
                      const gameDisabled = arenaPolicy?.enabledGames && arenaPolicy.enabledGames[flagId] === false;
                      const isMono = flagId === 'monopoly';
                      const lv100 = games100Map[flagId];
                      const aiMatch = aiMasterPlan.profile.gameMatchById?.[flagId];
                      const statLine = isMono
                        ? `Thắng: ${arenaState.games?.monopolyWins || 0} trận • Đỉnh: $${(arenaState.games?.monopolyBestWealth || 0).toLocaleString()} • ${((arenaState.seenByMode?.monopoly || []).length).toLocaleString()}/3,000 bài`
                        : `Kỷ lục: ${dinoStats.bestDist.toLocaleString()}m • ${dinoStats.bestScore.toLocaleString()}đ • Khủng Long Lv${dinoStats.evoLv} ∞`;
                      return (
                        <div key={g.id} data-3d-tilt="true" className="arena-panel-accent arena-cute-card arena-card-3d rounded-3xl overflow-hidden shadow-2xl border-2 border-amber-300/45 flex flex-col justify-between">
                          <div>
                            <div className="relative h-24 sm:h-36 w-full overflow-hidden border-b border-white/15">
                              <GameBannerArt gameId={g.id} />
                              <div className="absolute inset-0 bg-gradient-to-tr from-slate-950/90 via-slate-950/35 to-transparent p-3 sm:p-4 flex flex-col justify-between">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="px-2 py-0.5 rounded-md bg-gradient-to-r from-amber-400 to-pink-500 text-slate-950 text-[9.5px] font-black tracking-wider uppercase shadow">
                                    FLAGSHIP • 3D
                                  </span>
                                  <span className="hidden sm:inline-block px-2 py-0.5 rounded-md bg-black/60 border border-amber-300/40 text-[9.5px] font-black tracking-wider text-amber-200">
                                    {meta.genre}
                                  </span>
                                  {aiMatch?.isTopMatch && (
                                    <span className="px-2 py-0.5 rounded-md bg-emerald-400/25 border border-emerald-300/60 text-[9.5px] font-black text-emerald-100">
                                      🧠 AI Hợp {aiMatch.matchScore}%
                                    </span>
                                  )}
                                </div>
                                <div className="flex items-end justify-between gap-2">
                                  <h3 className="text-sm sm:text-lg font-black text-white leading-tight drop-shadow">
                                    {g.emoji} {g.name}
                                  </h3>
                                  {isMono && (
                                    <div className="hidden sm:flex items-center gap-1.5 shrink-0" aria-hidden="true">
                                      <DiceCube3D value={6} rollKey={0} size={32} />
                                      <DiceCube3D value={5} rollKey={0} size={32} />
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                            <div className="p-3 sm:p-4 space-y-2.5 sm:space-y-3">
                              <p className="text-xs text-slate-200 leading-relaxed line-clamp-2 sm:line-clamp-none">{g.desc}</p>
                              <div className="hidden sm:flex flex-wrap gap-1.5">
                                {feats.map((f) => (
                                  <span key={f} className="px-2 py-0.5 rounded-lg bg-amber-500/15 border border-amber-300/25 text-[10px] font-bold text-amber-100">
                                    {f}
                                  </span>
                                ))}
                              </div>
                              {/* Live 100-Level Progression Track */}
                              {lv100 && (
                                <div className="arena-level100-bar rounded-xl px-2.5 py-2 space-y-1">
                                  <div className="flex items-center justify-between gap-2 text-[10.5px] font-black">
                                    <span className="text-cyan-200 truncate">
                                      {lv100.realm?.emoji} Cấp {lv100.currentLevel}/100 • {lv100.realm?.name}
                                    </span>
                                    <span className="text-amber-300 shrink-0">
                                      ⭐ {lv100.totalStars} • {lv100.clearedCount} mốc
                                    </span>
                                  </div>
                                  <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                                    <div className={`h-full rounded-full bg-gradient-to-r ${g.gradient}`} style={{ width: `${Math.max(3, lv100.currentLevel)}%` }} />
                                  </div>
                                </div>
                              )}
                              {/* EXACT 4 EVEN SPECS */}
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-0.5">
                                <SegmentedBar label="Độ khó" value={meta.difficulty} max={5} heightCls="h-1.5" activeCls="bg-rose-400 border-rose-200" />
                                <SegmentedBar label="Chiến thuật" value={meta.tactic} max={5} heightCls="h-1.5" activeCls="bg-cyan-400 border-cyan-200" />
                                <SegmentedBar label="Thưởng" value={meta.reward} max={5} heightCls="h-1.5" activeCls="bg-amber-400 border-amber-200" />
                                <SegmentedBar label="Tốc độ" value={meta.pace} max={5} heightCls="h-1.5" activeCls="bg-emerald-400 border-emerald-200" />
                              </div>
                              <div className="px-3 py-1.5 rounded-xl bg-slate-950/80 border border-white/10 text-[11px] font-bold text-amber-200 truncate">
                                📊 {statLine}
                              </div>
                              {aiMatch && (
                                <div className="text-[10.5px] text-cyan-200/90 font-semibold truncate">
                                  🎯 {aiMatch.matchReason}
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="px-4 pb-4">
                            <button
                              type="button"
                              disabled={gameDisabled && !isAdminUser}
                              data-sparkle-click={!(gameDisabled && !isAdminUser) ? 'true' : undefined}
                              onClick={() => launchBrainGame(g.id)}
                              className={`arena-tactile-btn w-full py-2.5 rounded-2xl font-black text-sm ${gameDisabled && !isAdminUser
                                ? 'bg-slate-800 text-slate-400 cursor-not-allowed'
                                : `arena-btn-3d bg-gradient-to-r ${g.gradient} text-white cursor-pointer`
                                }`}
                            >
                              {gameDisabled ? (isAdminUser ? '👑 Tạm ẩn (Admin test)' : '🔒 Tạm khóa bởi Admin') : `${g.emoji} ${meta.cta}`}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* STANDALONE FLAGSHIP: Bảo Vệ Khu Vườn (Plant vs Zombie — 36 Plants × 12 Zombies) */}
                {(gameCategory === 'all' || gameCategory === 'creative' || gameCategory === 'tactics') && (
                  <div
                    data-pvz-flagship-card="true"
                    className="arena-panel-accent rounded-3xl border-2 border-emerald-400/55 bg-gradient-to-r from-emerald-950 via-slate-950 to-rose-950/90 p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-2xl"
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded-md bg-gradient-to-r from-emerald-400 to-amber-300 text-slate-950 text-[9.5px] font-black uppercase">
                          MỚI • FLAGSHIP
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-black/60 border border-emerald-300/40 text-[9.5px] font-black text-emerald-200">
                          36 LOÀI CÂY • 12 ZOMBIE • 5×9 CANVAS 60FPS
                        </span>
                      </div>
                      <h3 className="text-base sm:text-xl font-black text-white leading-tight">
                        🌻🛡️ Bảo Vệ Khu Vườn (Plant vs Zombie)
                      </h3>
                      <p className="text-xs text-emerald-100/90 max-w-2xl">
                        Trả lời câu hỏi Anh/Trung để trồng cây giảm -25 Nắng &amp; cường hóa +35% Máu / +25% Sát thương! Đủ 8 hệ: Hướng Dương, Đậu Băng, Dưa Hấu Băng, Bom Anh Đào, Ớt Hỏa Ngục, Nấm Hạt Nhân &amp; Thần Mộc.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => launchBrainGame('pvz_defense')}
                      className="arena-tactile-btn arena-btn-3d shrink-0 px-5 py-3 rounded-2xl bg-gradient-to-r from-emerald-400 via-lime-400 to-amber-400 text-slate-950 font-black text-sm cursor-pointer whitespace-nowrap"
                    >
                      🛡️ Chơi Ngay (PvZ)
                    </button>
                  </div>
                )}

                {/* REMAINING 6 CLASSIC AAA GAMES (Exact 3×2 desktop / 2×3 tablet = ZERO ORPHANS; 4 tactics = 2×2; 2 creative = 2×1!) */}
                {(() => {
                  const restGames = BRAIN_GAMES.filter(
                    (g) => g.id !== 'monopoly' && g.id !== 'dino_runner' && (gameCategory === 'all' || GAME_CATEGORY_MAP[g.id] === gameCategory)
                  );
                  if (restGames.length === 0) return null;
                  const gridColsCls = 'grid-cols-1 md:grid-cols-2';
                  return (
                    <div data-even-grid="true" className={`grid ${gridColsCls} gap-4`}>
                      {restGames.map((g) => {
                        const feats = GAME_FEATURES[g.id] || [];
                        const meta = GAME_META_V3[g.id] || { genre: 'ARCADE', difficulty: 3, tactic: 3, reward: 3, pace: 3, cta: 'Vào Chơi' };
                        const gameDisabled = arenaPolicy?.enabledGames && arenaPolicy.enabledGames[g.id] === false;
                        const lv100 = games100Map[g.id];
                        const aiMatch = aiMasterPlan.profile.gameMatchById?.[g.id];
                        const statBadge =
                          g.id === 'tower' ? `Kỷ lục: Tầng ${arenaState.games?.towerBestFloor || 0}/10 • ${arenaState.games?.towerClears || 0} lần thắng` :
                            g.id === 'maze' ? `Đã thoát: ${arenaState.games?.mazesEscaped || 0} mê cung` :
                              g.id === 'treasure' ? `Đã săn: ${arenaState.games?.treasuresFound || 0} rương thần` :
                                g.id === 'pet' ? `${petEvo.emoji} ${arenaState.pet?.name} (C${petEvo.stage}/5 • ${arenaState.pet?.intellect || 10} IQ)` :
                                  g.id === 'garden' ? `Thu hoạch: ${arenaState.garden?.harvestedTrees || 0} cây • ✨ ${arenaState.garden?.fertilizers || 0} phân bón` :
                                    `Kỷ lục: ${(arenaState.games?.sprintBestScore || 0).toLocaleString()} điểm`;

                        return (
                          <div key={g.id} data-3d-tilt="true" className={`arena-panel arena-cute-card arena-card-3d rounded-3xl overflow-hidden flex flex-col justify-between shadow-2xl ${aiMatch?.isTopMatch ? 'ring-1 ring-emerald-400/55' : ''}`}>
                            <div>
                              <div className="relative h-24 w-full overflow-hidden border-b border-white/10">
                                <GameBannerArt gameId={g.id} />
                                <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/45 to-transparent p-4 flex flex-col justify-between">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="self-start px-2 py-0.5 rounded-md bg-black/55 border border-white/20 text-[9.5px] font-black tracking-wider text-cyan-200">
                                      {meta.genre}
                                    </span>
                                    {aiMatch?.isTopMatch && (
                                      <span className="px-1.5 py-0.5 rounded-md bg-emerald-400/25 border border-emerald-300/60 text-[9px] font-black text-emerald-100">
                                        🧠 AI Hợp {aiMatch.matchScore}%
                                      </span>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <span className="text-2xl drop-shadow">{g.emoji}</span>
                                    <h3 className="text-base font-black text-white leading-tight drop-shadow">{g.name}</h3>
                                  </div>
                                </div>
                              </div>

                              <div className="p-3 sm:p-4 space-y-2.5 sm:space-y-3">
                                <p className="text-xs text-slate-300 leading-relaxed line-clamp-2 sm:line-clamp-none">{g.desc}</p>

                                <div className="hidden sm:flex flex-wrap gap-1.5">
                                  {feats.map((f) => (
                                    <span key={f} className="px-2 py-0.5 rounded-md bg-white/10 border border-white/10 text-[10px] font-bold text-pink-100">
                                      {f}
                                    </span>
                                  ))}
                                </div>

                                {lv100 && (
                                  <div className="arena-level100-bar rounded-xl px-2.5 py-1.5 space-y-1">
                                    <div className="flex items-center justify-between gap-2 text-[10px] font-black">
                                      <span className="text-cyan-200 truncate">
                                        {lv100.realm?.emoji} Cấp {lv100.currentLevel}/100 • {lv100.realm?.name}
                                      </span>
                                      <span className="text-amber-300 shrink-0">⭐ {lv100.totalStars}</span>
                                    </div>
                                    <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                                      <div className={`h-full rounded-full bg-gradient-to-r ${g.gradient}`} style={{ width: `${Math.max(3, lv100.currentLevel)}%` }} />
                                    </div>
                                  </div>
                                )}

                                {/* EXACT 4 EVEN GAME SPECS */}
                                <div className="grid grid-cols-2 gap-2 pt-1">
                                  <SegmentedBar label="Độ khó" value={meta.difficulty} max={5} heightCls="h-1.5" activeCls="bg-rose-400 border-rose-200" />
                                  <SegmentedBar label="Chiến thuật" value={meta.tactic} max={5} heightCls="h-1.5" activeCls="bg-cyan-400 border-cyan-200" />
                                  <SegmentedBar label="Thưởng" value={meta.reward} max={5} heightCls="h-1.5" activeCls="bg-amber-400 border-amber-200" />
                                  <SegmentedBar label="Tốc độ" value={meta.pace} max={5} heightCls="h-1.5" activeCls="bg-emerald-400 border-emerald-200" />
                                </div>

                                <div className="px-3 py-1.5 rounded-xl bg-slate-950/80 border border-white/10 text-[11px] font-bold text-cyan-200 truncate">
                                  📊 {statBadge}
                                </div>
                                {aiMatch && (
                                  <div className="text-[10px] text-slate-300 font-semibold truncate">
                                    🎯 {aiMatch.matchReason}
                                  </div>
                                )}
                              </div>
                            </div>

                            <div className="px-4 pb-4">
                              <button
                                type="button"
                                disabled={gameDisabled && !isAdminUser}
                                data-sparkle-click={!(gameDisabled && !isAdminUser) ? 'true' : undefined}
                                onClick={() => launchBrainGame(g.id)}
                                className={`arena-tactile-btn w-full py-2.5 rounded-2xl font-black text-sm ${gameDisabled && !isAdminUser
                                  ? 'bg-slate-800 text-slate-400 cursor-not-allowed'
                                  : `arena-btn-3d bg-gradient-to-r ${g.gradient} text-white cursor-pointer`
                                  }`}
                              >
                                {gameDisabled ? (isAdminUser ? '👑 Tạm ẩn (Admin test)' : '🔒 Tạm khóa bởi Admin') : `▶ ${meta.cta}`}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>
            )}

            {/* TAB 4: MULTI-ACCOUNT ACHIEVEMENTS & LEADERBOARD */}
            {subTab === 'leaderboard' && <SuperArenaLeaderboard arenaState={arenaState} />}
          </>
        )}
      </div>
      );
}
