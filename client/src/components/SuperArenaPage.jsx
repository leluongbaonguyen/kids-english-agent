import React, { useState, useEffect, useMemo, useCallback, Suspense } from 'react';
import {
  BANK_TARGET_PER_MODE,
  STAGES_PER_TIER,
  TOTAL_STAGES,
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
  makeStageKey,
  isStageUnlocked,
  computeUnlockedAchievements,
  ACADEMIC_2000_TOTAL,
  getAcademic2000Summary,
  getNextAcademic2000Batch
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
import { getCloudSyncStatus, syncCloudVaultNow } from '../services/userStateVault.js';
import { getLiveSystemSnapshot, subscribeLiveSystemConfig, refreshLiveSystemSnapshot } from '../services/liveSystemConfig.js';
import { adminApi } from '../services/adminApi.js';
import { speakWord, speakChineseWord } from '../services/nativeSpeechEngine.js';
import { lazyWithRetry } from '../utils/lazyWithRetry.js';
import SuperExerciseRunner from './SuperExerciseRunner.jsx';
import SuperArenaLeaderboard from './SuperArenaLeaderboard.jsx';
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

const LANG_OPTIONS = [
  { id: 'both', label: '🌍 Song Ngữ Anh–Trung', short: '🌍 Song Ngữ', desc: '1,500 Anh + 1,500 Trung đa sắc thái' },
  { id: 'en', label: '🇬🇧 Chỉ Tiếng Anh', short: '🇬🇧 Anh', desc: '3,000 bài chuyên sâu' },
  { id: 'zh', label: '🇨🇳 Chỉ Tiếng Trung', short: '🇨🇳 Trung', desc: '3,000 bài HSK & Hán tự' }
];

const SUB_TABS = [
  { id: 'campaign', icon: '🗺️', label: 'Vượt Ải & Thăng Cấp (40 Ải)', short: 'Vượt Ải (40)' },
  { id: 'exercises', icon: '📝', label: '6 Siêu Bài Tập (3,000/Dạng)', short: '6 Bài Tập' },
  { id: 'games', icon: '🎮', label: '8 Siêu Game Vũ Trụ', short: '8 Siêu Game' },
  { id: 'leaderboard', icon: '🏆', label: 'Thành Tích & Xếp Hạng', short: 'Xếp Hạng' }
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
  tower: { genre: 'RPG CHIẾN THUẬT', difficulty: 4, tactic: 5, reward: 5, cta: 'Chinh Phục Tháp' },
  maze: { genre: 'PHIÊU LƯU BFS', difficulty: 3, tactic: 5, reward: 4, cta: 'Vào Mê Cung' },
  treasure: { genre: 'SUY LUẬN RADAR', difficulty: 4, tactic: 5, reward: 5, cta: 'Mở Hải Đồ 6×5' },
  pet: { genre: 'MÔ PHỎNG NUÔI DƯỠNG', difficulty: 2, tactic: 3, reward: 4, cta: 'Vào Đền Thú Cưng' },
  garden: { genre: 'QUẢN LÝ NÔNG TRẠI', difficulty: 2, tactic: 4, reward: 5, cta: 'Vào Nông Trại' },
  brain_sprint: { genre: 'GAMESHOW IQ 5 VÒNG', difficulty: 5, tactic: 5, reward: 5, cta: 'Bắt Đầu Show' },
  monopoly: { genre: 'BOARDGAME TỈ PHÚ 3D', difficulty: 4, tactic: 5, reward: 5, cta: 'Tung Xúc Xắc 3D' },
  dino_runner: { genre: 'CHẠY VƯỢT ẢI & NÂNG CẤP', difficulty: 3, tactic: 4, reward: 5, cta: 'Chạy Cùng Khủng Long' }
};

const GAME_FEATURES = {
  tower: ['⚔️ 10 Vệ Thần + Boss', '💥 Combo chí mạng ×2', '🧪🛡️⚡ 3 kỹ năng RPG'],
  maze: ['🌫️ Sương mù Fog of War', '🧭 La bàn gợi ý BFS', '🔦🗝️ 3 vật phẩm thám hiểm'],
  treasure: ['🏝️ Đảo 6×5 (5 địa hình)', '📡 Radar Hot/Cold & 3×3', '🕸️ Bẫy cát lún & 3 🔑'],
  pet: ['🐣 5 cấp tiến hóa', '🍱 6 món ăn đặc sản', '👑 6 phụ kiện đeo trực tiếp'],
  garden: ['🌻 6 loài cây hiếm', '🌈 Thời tiết động +XP', '🐛 Bắt sâu & ✨ Phân bón'],
  brain_sprint: ['🎬 Gameshow 5 vòng', '👁️ Vòng 2 Flash Memory', '📊 Biểu đồ 5 năng lực IQ'],
  monopoly: ['🌍 4×30 (120 QG) + 300 Ô + 28 Ô 3D', '📚 3,000 bài tập riêng', '🐉 40 chướng ngại & 3 AI', '🏰 160 kỳ quan song ngữ'],
  dino_runner: ['🦖 Tiến hóa 4 cấp Khủng Long', '⚡ Cổng Tri Thức mỗi 200m', '🔧 Nâng Nhảy Đôi, Khiên & Nam Châm']
};

const STAGE_MODE_ROTATION = ['mcq', 'scramble', 'translate', 'write_hanzi', 'mixed'];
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
  const [tierFilter, setTierFilter] = useState('all'); // 'all' | 'basic' | 'mid' | 'adv' | 'cosmic' | 'pending'
  const [gameCategory, setGameCategory] = useState('all'); // 'all' | 'tactics' | 'action' | 'creative'
  const [questionCount, setQuestionCount] = useState(10);
  const [paceId, setPaceId] = useState('chill');
  const [showWrongBook, setShowWrongBook] = useState(false);
  const [activeRunner, setActiveRunner] = useState(null);
  const [activeGame, setActiveGame] = useState(null);
  const [syncBadge, setSyncBadge] = useState(() => getCloudSyncStatus());
  const [bannerMsg, setBannerMsg] = useState('');
  const [arenaBurstKey, setArenaBurstKey] = useState(0);
  const [showDailyBar, setShowDailyBar] = useState(true);
  const [arenaPolicy, setArenaPolicy] = useState(() => getLiveSystemSnapshot()?.arenaConfig || null);
  const [isAdminUser, setIsAdminUser] = useState(false);

  const loadPolicy = useCallback(async () => {
    const res = await fetchMyArenaPolicy();
    if (res?.policy) setArenaPolicy(res.policy);
    setIsAdminUser(Boolean(res?.isAdmin));
  }, []);

  useEffect(() => {
    const unsub = subscribeSuperArenaUpdates((next) => setArenaState(next));
    const unsubLive = subscribeLiveSystemConfig((snap) => {
      if (snap?.arenaConfig) setArenaPolicy((prev) => ({ ...(prev || {}), ...snap.arenaConfig }));
    });
    const timer = setInterval(() => {
      const next = getCloudSyncStatus();
      setSyncBadge((prev) => (prev?.connected === next?.connected ? prev : next));
    }, 3000);
    loadPolicy();
    reportArenaStatsToServer(getSuperArenaState()).catch(() => { });
    return () => {
      unsub();
      unsubLive();
      clearInterval(timer);
    };
  }, [loadPolicy]);

  const langFilter = arenaState.langFilter || 'both';
  const mergedTiers = useMemo(() => getMergedArenaTiers(arenaPolicy), [arenaPolicy]);
  const highestTier = useMemo(() => {
    const base = arenaState.highestTier || 1;
    if (arenaPolicy?.unlockAllArenaStages) return 8;
    return Math.max(base, Number(arenaPolicy?.unlockedMaxTier) || 1);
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
  const unlockedAchCount = useMemo(
    () => computeUnlockedAchievements(arenaState).filter((a) => a.unlocked).length,
    [arenaState]
  );
  const academicSummary = useMemo(
    () => getAcademic2000Summary(arenaState.seenByMode?.academic_2000 || []),
    [arenaState.seenByMode?.academic_2000]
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
        includeArena40: true,
        includeMemory10: true
      });
      await refreshLiveSystemSnapshot(true);
      await loadPolicy();
      if (nextUnlock) setSelectedTier(8);
      setBannerMsg(
        nextUnlock
          ? '👑 Admin: Đã MỞ KHÓA TẤT CẢ (L1–L6 + 40/40 ải Arena + 10 cấp Lật Thẻ)!'
          : '👑 Admin: Đã KHÓA LẠI toàn bộ theo lộ trình mặc định!'
      );
      setTimeout(() => setBannerMsg(''), 4500);
    } catch (err) {
      setBannerMsg(`❌ ${err?.message || 'Không thể cập nhật quyền mở khóa'}`);
    }
  };

  const launchStage = (tier, stage) => {
    if (!isStageUnlocked(arenaState, tier, stage, arenaPolicy)) return;
    playClickSound();
    const tierMeta = mergedTiers.find((t) => t.tier === tier) || mergedTiers[0];
    const modeId = STAGE_MODE_ROTATION[(stage - 1) % STAGE_MODE_ROTATION.length];
    const isBoss = stage === STAGES_PER_TIER;
    const count = isBoss ? tierMeta.questionsPerStage + 2 : tierMeta.questionsPerStage;
    const exercises = getNextUniqueExerciseBatch({
      mode: modeId,
      langFilter,
      tier,
      count,
      seenIds: arenaState.seenByMode?.[modeId] || [],
      sessionSalt: Date.now()
    });
    setActiveGame(null);
    setActiveRunner({
      key: `stage_${tier}_${stage}_${Date.now()}`,
      mode: modeId,
      gameId: null,
      tier,
      stage,
      maxHearts: isBoss ? 3 : 0,
      secondsPerQuestion: isBoss ? 25 : 0,
      title: isBoss
        ? `👑 BOSS THĂNG CẤP • ${tierMeta.emoji} Cấp ${tier} – Ải ${stage}`
        : `${tierMeta.emoji} ${tierMeta.name} • Ải ${stage}/${STAGES_PER_TIER}`,
      subtitle: isBoss
        ? 'Vượt ≥ 80% để mở khóa Cấp độ tiếp theo (3 tim sinh mệnh • 25s/câu)!'
        : 'Đạt ≥ 75% đúng để mở khóa ải tiếp theo • 100% câu hỏi mới không trùng lặp!',
      exercises,
      replayFn: () => launchStage(tier, stage)
    });
  };

  const launchExerciseMode = (modeObj) => {
    if (arenaPolicy?.enabledModes && arenaPolicy.enabledModes[modeObj.id] === false && !isAdminUser) return;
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
      sessionSalt: Date.now()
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

  const launchBrainGame = (gameId) => {
    if (arenaPolicy?.enabledGames && arenaPolicy.enabledGames[gameId] === false && !isAdminUser) return;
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

  const launchSmartMixed = () => {
    playClickSound();
    const freshState = getSuperArenaState();
    const tierToUse = Math.min(Math.max(highestTier, freshState.highestTier || 1), Math.max(1, selectedTier));
    const exercises = getNextUniqueExerciseBatch({
      mode: 'mixed',
      langFilter: freshState.langFilter || langFilter,
      tier: tierToUse,
      count: questionCount,
      seenIds: freshState.seenByMode?.mixed || [],
      sessionSalt: Date.now()
    });
    setActiveGame(null);
    setActiveRunner({
      key: `mixed_${Date.now()}`,
      mode: 'mixed',
      gameId: null,
      tier: tierToUse,
      stage: null,
      maxHearts: 0,
      secondsPerQuestion: paceObj.secs,
      title: '🎲 Đề Ngẫu Nhiên Thông Minh (6 Dạng Trộn)',
      subtitle: `Trộn đều 6 kỹ năng Anh–Trung • Cấp ${tierToUse} • ${paceObj.label}`,
      exercises,
      replayFn: () => launchSmartMixed()
    });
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
        exerciseIds: res.exerciseIds
      });
      setArenaState(saved.state);
      if (saved.tierPromotedTo) {
        const promoMeta = ARENA_TIERS.find((t) => t.tier === saved.tierPromotedTo);
        setSelectedTier(saved.tierPromotedTo);
        setArenaBurstKey((k) => k + 1);
        setBannerMsg(
          `🚀 THĂNG CẤP THÀNH CÔNG! Mở khóa ${promoMeta?.emoji || '🌟'} Cấp ${saved.tierPromotedTo}: ${promoMeta?.name || ''}! (+250 XP & +50 ⭐)`
        );
      } else if (saved.stagePassed) {
        setArenaBurstKey((k) => k + 1);
        setBannerMsg(`🔓 Đã mở khóa ải tiếp theo! (+${saved.xpGain} XP • +${saved.starsGain} ⭐ • +${saved.coinsGain || 0} 🪙)`);
      } else if (Array.isArray(res.wrongBookClearedKeys) && res.wrongBookClearedKeys.length > 0) {
        setBannerMsg(`✅ Đã thuộc & gạch ${res.wrongBookClearedKeys.length} câu khỏi Sổ Lỗi Sai! (+${saved.xpGain} XP • +${saved.coinsGain || 0} 🪙)`);
      }
    },
    [activeRunner]
  );

  const handleGameStateUpdated = useCallback((res) => {
    setArenaState(res?.state || getSuperArenaState());
  }, []);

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

  const filteredTiers = useMemo(() => {
    return mergedTiers.filter((t) => {
      if (tierFilter === 'basic') return t.tier <= 2;
      if (tierFilter === 'mid') return t.tier >= 3 && t.tier <= 4;
      if (tierFilter === 'adv') return t.tier >= 5 && t.tier <= 6;
      if (tierFilter === 'cosmic') return t.tier >= 7;
      if (tierFilter === 'pending') {
        const cleared = Array.from({ length: STAGES_PER_TIER }, (_, i) =>
          arenaState.clearedStages?.[makeStageKey(t.tier, i + 1)]?.passed
        ).filter(Boolean).length;
        return cleared < STAGES_PER_TIER;
      }
      return true;
    });
  }, [mergedTiers, tierFilter, arenaState.clearedStages]);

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
    return { tierMeta: mergedTiers[Math.min(7, highestTier - 1)] || mergedTiers[0], stage: 1 };
  }, [mergedTiers, arenaState, arenaPolicy, highestTier]);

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

  const activeGameMeta = activeGame ? BRAIN_GAMES.find((g) => g.id === activeGame) : null;

  return (
    <div className={`arena-shell w-full mx-auto ${activeGame ? 'space-y-2.5 pb-6 sm:pb-8' : 'space-y-4 sm:space-y-5 pb-10 sm:pb-12'} text-white`}>
      {/* Studio Tactical Command Deck Header — slim 1-row bar while inside a game so boards fit 1 viewport */}
        {activeGame ? (
          <div className="arena-panel rounded-2xl overflow-hidden border border-pink-300/30">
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
                <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-pink-500/20 border border-pink-300/35 text-[10.5px] font-black text-pink-100 truncate">
                  {activeGameMeta?.emoji || '🎮'} {activeGameMeta?.name || 'Siêu Game 3D'}
                </span>
                <div className="flex items-center gap-2 text-[11px] font-black">
                  <span className="text-amber-300">⚡ {(arenaState.xp || 0).toLocaleString()}</span>
                  <span className="text-yellow-300">⭐ {(arenaState.starsEarned || 0).toLocaleString()}</span>
                  <span className="text-amber-200 hidden sm:inline">🪙 {(arenaState.coins || 0).toLocaleString()}</span>
                  <span className="hidden md:inline text-[10px] text-cyan-300">
                    {syncBadge?.connected ? '☁️ Sync' : '💾 Local'}
                  </span>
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
                <button
                  type="button"
                  onClick={handleManualSync}
                  className="px-2.5 py-1 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/35 text-[10.5px] font-black text-cyan-100 cursor-pointer"
                >
                  ☁️ Sync
                </button>
              </div>
            </div>
            {bannerMsg && (
              <div className="px-3 py-1.5 bg-emerald-500/20 border-t border-emerald-400/35 text-[11px] font-bold text-emerald-100">
                {bannerMsg}
              </div>
            )}
          </div>
        ) : (
          <div className="relative arena-panel-accent arena-grid-bg arena-reticle rounded-3xl overflow-hidden">
            <div className="arena-kawaii-topstripe" aria-hidden="true" />
            <CelebrationBurst burstKey={arenaBurstKey} />
            <div className="p-4 sm:p-6">
              <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
                <div className="flex items-start sm:items-center gap-3 sm:gap-4 min-w-0">
                  <button
                    type="button"
                    onClick={() => launchBrainGame('pet')}
                    title={`Thăm ${arenaState.pet?.name || 'Bông Sao'} trong Đền Thú Cưng`}
                    className={`shrink-0 w-16 h-16 sm:w-[76px] sm:h-[76px] rounded-2xl bg-gradient-to-br ${petEvo.aura} p-[2px] shadow-xl cursor-pointer active:scale-95 transition-transform`}
                  >
                    <div className="w-full h-full rounded-[14px] bg-[#130e2b] flex items-center justify-center">
                      <KawaiiPetAvatar
                        stage={petEvo.stage}
                        accessory={arenaState.pet?.equippedAccessory || 'none'}
                        mood={arenaBurstKey > 0 ? 'excited' : 'happy'}
                        size={60}
                        reactKey={arenaBurstKey}
                      />
                    </div>
                  </button>

                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="px-2.5 py-0.5 rounded-md bg-gradient-to-r from-pink-500 to-amber-500 text-[9.5px] sm:text-[10.5px] font-black tracking-wider uppercase text-white shadow">
                        ARENA V5.0 • 3D ANH–TRUNG
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-400/35 text-[9.5px] sm:text-[10.5px] font-black text-emerald-200">
                        ⚡ {grandTotalBankCount.toLocaleString()}+ Bài • {BRAIN_GAMES.length} Siêu Game
                      </span>
                      <span className="hidden sm:inline-flex px-2 py-0.5 rounded-md bg-cyan-500/20 border border-cyan-400/35 text-[10.5px] font-black text-cyan-200">
                        {syncBadge?.connected ? '☁️ Sync <1s Online' : '💾 Auto-Sync'}
                      </span>
                    </div>
                    <h1 className="text-lg sm:text-2xl xl:text-3xl font-black leading-tight bg-gradient-to-r from-amber-200 via-pink-200 to-cyan-200 bg-clip-text text-transparent">
                      Siêu Bài Tập 26,000+ &amp; {BRAIN_GAMES.length} Siêu Game Vũ Trụ 3D
                    </h1>
                    <p className="text-[11px] sm:text-sm text-slate-300 leading-snug">
                      <strong className="text-amber-300">{rankTitle}</strong> •{' '}
                      <strong className="text-pink-200">{arenaState.pet?.name} (C{petEvo.stage}/5)</strong> •{' '}
                      <strong className="text-cyan-200">{(arenaState.totalSolved || 0).toLocaleString()} câu</strong>
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2.5 sm:gap-4">
                  <div className="hidden sm:flex items-center gap-3 px-3.5 py-2 rounded-2xl bg-slate-950/75 border border-white/10">
                    <RadialGauge value={campaignPct} max={100} size={48} stroke={4.5} color="#34d399" centerText={`${campaignPct}%`} subText="40 Ải" />
                    <RadialGauge value={globalAccPct} max={100} size={48} stroke={4.5} color="#22d3ee" centerText={`${globalAccPct}%`} subText="Chính xác" />
                  </div>
                  <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
                    {isAdminUser && (
                      <button
                        type="button"
                        onClick={handleAdminQuickToggleUnlockAll}
                        className={`col-span-2 sm:col-span-1 arena-tactile-btn min-h-[38px] px-3 py-2 rounded-xl border text-[11px] sm:text-xs font-black cursor-pointer ${arenaPolicy?.unlockAllArenaStages
                          ? 'bg-emerald-500/30 border-emerald-300 text-emerald-100'
                          : 'bg-amber-500/25 border-amber-300 text-amber-100'
                          }`}
                      >
                        {arenaPolicy?.unlockAllArenaStages ? '👑 Admin: Đang Mở Full 40 Ải (Tắt)' : '👑 Admin: Mở Full Tất Cả Cấp'}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => window.dispatchEvent(new CustomEvent('kids-open-bilingual-dict', { detail: { term: 'love', tab: 'lookup' } }))}
                      className="arena-tactile-btn min-h-[38px] px-3 py-2 rounded-xl bg-indigo-500/20 border border-indigo-400/40 text-[11px] sm:text-xs font-black text-indigo-100 cursor-pointer"
                    >
                      📖 Từ Điển AI
                    </button>
                    <button
                      type="button"
                      onClick={() => window.dispatchEvent(new CustomEvent('kids-open-bilingual-dict', { detail: { term: '', tab: 'translate', sl: 'hy', tl: 'vi' } }))}
                      className="arena-tactile-btn min-h-[38px] px-3 py-2 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-[11px] sm:text-xs font-black text-emerald-100 cursor-pointer"
                    >
                      🇦🇲 Dịch hy↔vi
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowWrongBook((s) => !s)}
                      className="arena-tactile-btn min-h-[38px] px-3 py-2 rounded-xl bg-rose-500/20 border border-rose-400/40 text-[11px] sm:text-xs font-black text-rose-100 cursor-pointer"
                    >
                      📓 Sổ Sai ({wrongBook.length})
                    </button>
                    <button
                      type="button"
                      onClick={handleManualSync}
                      className="arena-tactile-btn min-h-[38px] px-3 py-2 rounded-xl bg-cyan-500/25 border border-cyan-400/40 text-[11px] sm:text-xs font-black text-cyan-100 cursor-pointer"
                    >
                      ☁️ Đồng Bộ
                    </button>
                  </div>
                </div>
              </div>

              {/* 8-Stat Perfectly Symmetric Live KPI Strip (2×4 mobile / 4×2 tablet / 8×1 desktop) */}
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 mt-4">
                {[
                  { label: '⚡ Điểm XP', val: (arenaState.xp || 0).toLocaleString(), cls: 'text-amber-300' },
                  { label: '⭐ Sao', val: (arenaState.starsEarned || 0).toLocaleString(), cls: 'text-yellow-300' },
                  { label: '🪙 Xu Đấu Trường', val: (arenaState.coins || 0).toLocaleString(), cls: 'text-amber-200' },
                  { label: '🎯 Chính Xác', val: `${globalAccPct}%`, cls: 'text-sky-300' },
                  { label: '🗺️ Tiến Độ Ải', val: `${stagesClearedCount}/${TOTAL_STAGES}`, cls: 'text-emerald-300' },
                  { label: '🚀 Cấp Mở', val: `Cấp ${highestTier}/8`, cls: 'text-pink-300' },
                  { label: '🔥 Chuỗi Max', val: String(arenaState.bestStreak || 0), cls: 'text-orange-300' },
                  { label: '🏅 Huy Hiệu', val: `${unlockedAchCount}/${ARENA_ACHIEVEMENTS.length}`, cls: 'text-cyan-300' }
                ].map((k) => (
                  <div key={k.label} className="rounded-2xl bg-slate-950/60 border border-white/10 px-3 py-2 flex flex-col justify-center">
                    <div className="text-[10px] text-slate-300 truncate">{k.label}</div>
                    <div className={`text-[15px] sm:text-base font-black leading-tight mt-0.5 truncate ${k.cls}`}>{k.val}</div>
                  </div>
                ))}
              </div>

              {/* Main Sub-Tabs (2×2 symmetric on mobile) & Language Switcher (3-col symmetric on mobile) */}
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5 sm:gap-3 mt-4 pt-3.5 border-t border-white/10">
                <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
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
                      className={`arena-tactile-btn min-h-[42px] px-3 sm:px-3.5 py-2 rounded-2xl text-xs sm:text-[13px] font-black border transition-all cursor-pointer flex items-center justify-center gap-1.5 ${subTab === t.id && !activeRunner && !activeGame
                        ? 'bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-600 text-white border-pink-300 shadow-lg'
                        : 'bg-white/10 hover:bg-white/15 text-slate-200 border-white/15'
                        }`}
                    >
                      <span className="shrink-0">{t.icon}</span>
                      <span className="sm:hidden truncate">{t.short}</span>
                      <span className="hidden sm:inline whitespace-nowrap">{t.label}</span>
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-3 sm:flex sm:flex-wrap items-center gap-1.5">
                  {LANG_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleLangChange(opt.id)}
                      className={`min-h-[36px] px-2 sm:px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-bold border transition-all cursor-pointer flex items-center justify-center ${langFilter === opt.id
                        ? 'bg-cyan-400 text-slate-950 border-cyan-200 font-black'
                        : 'bg-slate-900/75 text-slate-200 border-white/15 hover:bg-white/15'
                        }`}
                      title={opt.desc}
                    >
                      <span className="sm:hidden truncate">{opt.short}</span>
                      <span className="hidden sm:inline whitespace-nowrap">{opt.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {bannerMsg && (
                <div className="arena-pop-once mt-3 px-3.5 py-2.5 rounded-2xl bg-emerald-500/20 border border-emerald-400/45 text-xs sm:text-sm font-bold text-emerald-100">
                  {bannerMsg}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Daily Arena Missions & Mystery Chest Strip (4-card symmetric grid, synced <1s) */}
        {!activeRunner && !activeGame && (
          <div className="arena-panel rounded-3xl p-3.5 sm:p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-base shrink-0">🎁</span>
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-black text-amber-200 truncate">
                    Nhiệm Vụ Đấu Trường Hôm Nay ({dailyArena.claimedMissions.length}/{DAILY_ARENA_MISSIONS.length})
                    {(readyMissionCount > 0 || chestReady) && (
                      <span className="ml-2 px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black">
                        Có quà!
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowDailyBar((v) => !v)}
                className="px-2.5 py-1 rounded-xl bg-white/10 border border-white/15 text-[10.5px] font-bold text-slate-200 cursor-pointer shrink-0"
              >
                {showDailyBar ? 'Thu gọn ▲' : 'Mở ▼'}
              </button>
            </div>
            {showDailyBar && (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5">
                {DAILY_ARENA_MISSIONS.map((m) => {
                  const curVal = Math.min(m.target, Number(dailyArena[m.metric]) || 0);
                  const pct = Math.round((curVal / m.target) * 100);
                  const claimed = dailyArena.claimedMissions.includes(m.id);
                  const ready = !claimed && curVal >= m.target;
                  return (
                    <div key={m.id} className={`rounded-2xl border p-3 flex flex-col justify-between gap-2 ${claimed ? 'bg-emerald-500/10 border-emerald-400/35' : ready ? 'bg-amber-500/15 border-amber-300/60' : 'bg-slate-950/70 border-white/10'}`}>
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-xs font-black text-white truncate">{m.emoji} {m.title}</div>
                          <div className="text-[10px] text-amber-200 font-bold mt-0.5">+{m.xp} XP • +{m.coins}🪙 • +{m.stars}⭐</div>
                        </div>
                        <span className="text-[10.5px] font-black text-cyan-200 shrink-0">{curVal}/{m.target}</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                        <div className="h-full rounded-full bg-gradient-to-r from-amber-400 to-pink-500 transition-all" style={{ width: `${Math.max(4, pct)}%` }} />
                      </div>
                      {claimed ? (
                        <span className="text-center text-[10.5px] font-black text-emerald-300 py-0.5">✓ Đã nhận thưởng</span>
                      ) : ready ? (
                        <button type="button" onClick={() => handleClaimDailyMission(m.id)} className="arena-tactile-btn w-full py-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-pink-500 text-slate-950 text-[11px] font-black cursor-pointer">
                          🎁 Nhận Quà Ngay
                        </button>
                      ) : (
                        <span className="text-[10px] text-slate-400 truncate">{m.desc}</span>
                      )}
                    </div>
                  );
                })}

                <div className={`rounded-2xl border p-3 flex flex-col justify-between gap-2 ${dailyArena.chestClaimed ? 'bg-emerald-500/10 border-emerald-400/35' : chestReady ? 'bg-gradient-to-br from-amber-500/25 to-pink-500/25 border-amber-300' : 'bg-slate-950/70 border-pink-400/25'}`}>
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-black text-white">👑 Rương Bí Ẩn Ngày</div>
                      <div className="text-[10px] text-pink-200 font-bold">+150 XP • +120🪙 • +1✨ • +3💧</div>
                    </div>
                    <span className="text-2xl">{dailyArena.chestClaimed ? '✨' : chestReady ? '🎁' : '🔒'}</span>
                  </div>
                  <button
                    type="button"
                    disabled={!chestReady}
                    onClick={handleClaimDailyChest}
                    className={`arena-tactile-btn w-full py-1.5 rounded-xl text-[11px] font-black ${dailyArena.chestClaimed
                      ? 'bg-emerald-500/20 text-emerald-200 cursor-default'
                      : chestReady
                        ? 'bg-gradient-to-r from-amber-300 via-pink-400 to-cyan-300 text-slate-950 cursor-pointer'
                        : 'bg-white/10 text-slate-400 cursor-not-allowed'
                      }`}
                  >
                    {dailyArena.chestClaimed ? '✓ Đã mở hôm nay' : chestReady ? '🎉 Mở Rương Kho Báu!' : `Nhận đủ ${DAILY_ARENA_MISSIONS.length} nhiệm vụ`}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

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
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-[280px] overflow-y-auto">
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
                        onClick={() => (w.lang === 'zh' ? speakChineseWord(w.term, '', { rate: 0.9 }) : speakWord(w.term, { rate: 0.9 }))}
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
            maxHearts={activeRunner.maxHearts}
            secondsPerQuestion={activeRunner.secondsPerQuestion}
            petStage={petEvo.stage}
            petAccessory={arenaState.pet?.equippedAccessory || 'none'}
            petName={arenaState.pet?.name || 'Bông Sao'}
            onComplete={handleRunnerComplete}
            onCancel={() => setActiveRunner(null)}
            onReplayNew={activeRunner.replayFn}
            onReviewMissed={launchMissedSubset}
          />
        ) : activeGame ? (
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
              <KnowledgeGardenGame tier={safeGameTier} langFilter={langFilter} arenaState={arenaState} onClose={() => setActiveGame(null)} onStateUpdated={handleGameStateUpdated} />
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
          </Suspense>
        ) : (
          <>
            {/* TAB 1: 8-TIER × 5-STAGE LOCKED CAMPAIGN */}
            {subTab === 'campaign' && (
              <div className="space-y-4">
                <div className="arena-panel rounded-2xl border border-indigo-400/30 p-3.5 sm:px-4 sm:py-3 text-xs sm:text-sm text-indigo-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
                  <div className="space-y-0.5 min-w-0">
                    <div>
                      🔒 <strong>Khóa ải nghiêm ngặt:</strong> Đạt ≥ 75% (Boss Ải 5 ≥ 80%) để mở ải &amp; thăng cấp!
                    </div>
                    <div className="text-[11px] text-amber-300 font-bold">
                      Tiến độ tổng: {stagesClearedCount}/{TOTAL_STAGES} ải ({campaignPct}%) • Cấp đang chinh phục: Cấp {nextRecommendedStage.tierMeta.tier} – {nextRecommendedStage.tierMeta.name}
                    </div>
                  </div>
                  <button
                    type="button"
                    data-sparkle-click="true"
                    onClick={() => launchStage(nextRecommendedStage.tierMeta.tier, nextRecommendedStage.stage)}
                    className="arena-tactile-btn arena-btn-3d shrink-0 min-h-[40px] px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-400 via-cyan-500 to-indigo-500 text-slate-950 font-black text-xs cursor-pointer"
                  >
                    ▶ Chơi Tiếp: C{nextRecommendedStage.tierMeta.tier} – Ải {nextRecommendedStage.stage}
                  </button>
                </div>

                {/* Smart Tier Filter Pills */}
                <div className="arena-filter-strip flex items-center gap-1.5 overflow-x-auto pb-0.5">
                  {[
                    { id: 'all', label: `Tất cả (${mergedTiers.length})` },
                    { id: 'basic', label: '🌱 Cơ bản (C1–C2)' },
                    { id: 'mid', label: '🔥 Trung cấp (C3–C4)' },
                    { id: 'adv', label: '👑 Cao cấp (C5–C6)' },
                    { id: 'cosmic', label: '🌌 Huyền thoại (C7–C8)' },
                    { id: 'pending', label: '⏳ Chưa hoàn tất' }
                  ].map((fp) => (
                    <button
                      key={fp.id}
                      type="button"
                      aria-pressed={tierFilter === fp.id}
                      onClick={() => { playClickSound(); setTierFilter(fp.id); }}
                      className={`shrink-0 px-3 py-1.5 rounded-full text-[11px] font-black border transition cursor-pointer ${
                        tierFilter === fp.id
                          ? 'arena-chip-active'
                          : 'bg-slate-900/80 border-white/15 text-slate-300 hover:border-cyan-400/40 hover:text-white'
                      }`}
                    >
                      {fp.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                  {filteredTiers.length === 0 ? (
                    <div className="xl:col-span-2 rounded-3xl border border-emerald-400/35 bg-emerald-950/25 p-6 text-center text-sm font-bold text-emerald-200">
                      🎉 Bạn đã hoàn tất toàn bộ ải trong nhóm lọc này!
                    </div>
                  ) : filteredTiers.map((t) => {
                    const tierUnlocked = t.tier <= highestTier;
                    const isFrontier = t.tier === nextRecommendedStage.tierMeta.tier;
                    const clearedInTier = Array.from({ length: STAGES_PER_TIER }, (_, i) =>
                      arenaState.clearedStages?.[makeStageKey(t.tier, i + 1)]?.passed
                    ).filter(Boolean).length;

                    return (
                      <div
                        key={t.tier}
                        className={`rounded-3xl border p-4 sm:p-5 transition-all ${
                          isFrontier
                            ? 'bg-slate-900 arena-frontier-card'
                            : tierUnlocked
                              ? 'bg-slate-900 border-white/20 shadow-xl'
                              : 'bg-slate-950/85 border-white/10 opacity-75'
                          }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                          <div className="flex items-center gap-3">
                            <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${t.gradient} flex items-center justify-center text-2xl shadow shrink-0`}>
                              {tierUnlocked ? t.emoji : '🔒'}
                            </div>
                            <div>
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-xs font-black px-2 py-0.5 rounded-full bg-white/15 text-amber-200">CẤP {t.tier}/8</span>
                                <span className="text-[11px] font-bold text-cyan-300">{t.rankTitle}</span>
                                {isFrontier && (
                                  <span className="px-2 py-0.5 rounded-full bg-emerald-400 text-slate-950 text-[9.5px] font-black uppercase">
                                    🎯 Đang chinh phục
                                  </span>
                                )}
                              </div>
                              <h3 className="text-base sm:text-lg font-black text-white mt-0.5">{t.name}</h3>
                              <p className="text-xs text-slate-400">{t.subtitle} • Kho cấp này: ~{tierStats[t.tier] || 0} bài/dạng</p>
                            </div>
                          </div>

                          <div className="text-right">
                            <div className="text-xs font-black text-emerald-300">{clearedInTier}/{STAGES_PER_TIER} ải</div>
                            <div className="text-[11px] text-amber-300">+{t.stageBonusXp} XP/ải</div>
                          </div>
                        </div>

                        <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden mt-2">
                          <div
                            className={`h-full rounded-full bg-gradient-to-r ${t.gradient} transition-all`}
                            style={{ width: `${Math.round((clearedInTier / STAGES_PER_TIER) * 100)}%` }}
                          />
                        </div>

                        <div className="relative grid grid-cols-5 gap-1.5 sm:gap-2 mt-3">
                          <div className="pointer-events-none absolute top-1/2 left-5 right-5 h-[2px] -translate-y-1/2 bg-white/10" />
                          {Array.from({ length: STAGES_PER_TIER }, (_, sIdx) => {
                            const stageNum = sIdx + 1;
                            const unlocked = isStageUnlocked(arenaState, t.tier, stageNum, arenaPolicy);
                            const record = arenaState.clearedStages?.[makeStageKey(t.tier, stageNum)];
                            const isBoss = stageNum === STAGES_PER_TIER;
                            const modeHint = [
                              'Trắc Nghiệm',
                              'Sắp Xếp',
                              'Dịch Câu',
                              arenaState.langFilter === 'en' ? 'Đánh Vần' : arenaState.langFilter === 'zh' ? 'Viết 米字格' : 'Viết / Đánh Vần',
                              '👑 BOSS'
                            ][sIdx];
                            const modeShort = ['TN', 'Xếp', 'Dịch', 'Viết', 'BOSS'][sIdx];

                            return (
                              <button
                                key={stageNum}
                                type="button"
                                disabled={!unlocked}
                                onClick={() => launchStage(t.tier, stageNum)}
                                className={`relative z-10 arena-tactile-btn ${unlocked ? 'arena-tile-3d' : ''} min-h-[70px] sm:min-h-[82px] rounded-2xl border-2 px-1 py-2 sm:p-2.5 flex flex-col items-center justify-center gap-0.5 text-center ${record?.passed
                                  ? 'bg-[#0b2922] border-emerald-400/75 text-white cursor-pointer'
                                  : unlocked
                                    ? isBoss
                                      ? 'bg-gradient-to-b from-amber-900/90 to-rose-950/95 border-amber-300 text-white cursor-pointer shadow'
                                      : 'bg-[#171d4d] border-cyan-400/80 text-white cursor-pointer'
                                    : 'bg-[#090817] border-dashed border-white/15 text-slate-500 cursor-not-allowed'
                                  }`}
                              >
                                <span className="text-base sm:text-lg leading-none">{!unlocked ? '🔒' : record?.passed ? '✅' : isBoss ? '👑' : '⚔️'}</span>
                                <span className="text-[11px] sm:text-xs font-black mt-0.5">Ải {stageNum}</span>
                                <span className="text-[9px] opacity-85 leading-none sm:hidden">{modeShort}</span>
                                <span className="text-[10px] opacity-85 leading-tight hidden sm:block">{modeHint}</span>
                                {record?.stars > 0 && <span className="text-[9px] sm:text-[10px] text-amber-300 leading-none mt-0.5">{'⭐'.repeat(record.stars)}</span>}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 2: 6 DISTINCT SUPER EXERCISE MODES (3,000 UNIQUE EACH + FINE-GRAINED CONFIG) */}
            {subTab === 'exercises' && (
              <div className="space-y-4">
                {/* Practice Session Configurator */}
                <div className="arena-panel rounded-3xl p-3.5 sm:p-4 space-y-3">
                  <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3">
                    <div className="space-y-1.5">
                      <span className="text-[11px] font-black text-cyan-300 block">🎚️ Độ khó đã mở (Cấp 1 → Cấp {highestTier}):</span>
                      <div className="grid grid-cols-4 sm:flex sm:flex-wrap gap-1.5">
                        {ARENA_TIERS.map((t) => {
                          const locked = t.tier > highestTier;
                          return (
                            <button
                              key={t.tier}
                              type="button"
                              disabled={locked}
                              onClick={() => { playClickSound(); setSelectedTier(t.tier); }}
                              className={`min-h-[34px] px-2.5 py-1 rounded-xl text-xs font-bold border ${locked
                                ? 'bg-slate-950/70 border-white/10 text-slate-500 cursor-not-allowed'
                                : selectedTier === t.tier
                                  ? `bg-gradient-to-r ${t.gradient} text-white border-white/40 cursor-pointer`
                                  : 'bg-white/10 hover:bg-white/20 text-slate-200 border-white/15 cursor-pointer'
                                }`}
                            >
                              {locked ? `🔒 C${t.tier}` : `${t.emoji} C${t.tier}`}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2.5">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-slate-300 shrink-0">Số câu:</span>
                        <div className="grid grid-cols-4 sm:flex gap-1 flex-1">
                          {COUNT_OPTIONS.map((n) => (
                            <button
                              key={n}
                              type="button"
                              onClick={() => setQuestionCount(n)}
                              className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-black border cursor-pointer ${questionCount === n ? 'bg-amber-400 text-slate-950 border-amber-200' : 'bg-white/10 text-slate-200 border-white/15'
                                }`}
                            >
                              {n}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-3 sm:flex gap-1">
                        {PACE_OPTIONS.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => setPaceId(p.id)}
                            className={`min-h-[34px] px-2 py-1 rounded-lg text-[10.5px] sm:text-xs font-bold border cursor-pointer truncate ${paceId === p.id ? 'bg-pink-500 text-white border-pink-300' : 'bg-white/10 text-slate-200 border-white/15'
                              }`}
                          >
                            {p.label}
                          </button>
                        ))}
                      </div>

                      <button
                        type="button"
                        data-sparkle-click="true"
                        onClick={launchSmartMixed}
                        className="arena-tactile-btn arena-btn-3d min-h-[38px] px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-400 via-pink-500 to-cyan-500 text-slate-950 text-xs font-black cursor-pointer"
                      >
                        🎲 Đề Trộn 6 Dạng
                      </button>
                    </div>
                  </div>
                </div>

                {/* Smart Weakness Coach Recommendation Strip */}
                {weakestModeObj && (
                  <div className="rounded-2xl border border-cyan-400/35 bg-gradient-to-r from-cyan-950/45 via-slate-900/90 to-fuchsia-950/40 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div className="text-xs sm:text-sm text-slate-200 min-w-0">
                      <span className="px-2 py-0.5 rounded-md bg-cyan-400/20 border border-cyan-300/40 text-[10px] font-black text-cyan-200 mr-2">
                        GỢI Ý AI COACH
                      </span>
                      Dạng cần luyện thêm nhất:{' '}
                      <strong className="text-white">{weakestModeObj.emoji} {weakestModeObj.name}</strong>{' '}
                      <span className="text-amber-300 font-bold">(đã đúng {arenaState.modeSolved?.[weakestModeObj.id] || 0} câu)</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => launchExerciseMode(weakestModeObj)}
                      className="arena-tactile-btn shrink-0 px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 text-slate-950 font-black text-xs cursor-pointer"
                    >
                      🎯 Luyện Ngay ({questionCount} câu)
                    </button>
                  </div>
                )}

                {/* 8-Tier Bank Distribution Telemetry Chart */}
                <div className="arena-panel rounded-2xl p-3.5">
                  <div className="flex items-center justify-between text-[10.5px] font-black text-slate-300 mb-2">
                    <span className="text-cyan-300 uppercase tracking-wider">Phân Bổ Kho 3,000 Bài Theo 8 Cấp Độ ({langFilter === 'both' ? 'Song Ngữ' : langFilter === 'en' ? 'Tiếng Anh' : 'Tiếng Trung'})</span>
                    <span className="text-amber-300">Tổng: 3,000 bài/dạng</span>
                  </div>
                  <div className="grid grid-cols-8 gap-2 items-end h-14">
                    {ARENA_TIERS.map((t) => {
                      const cnt = tierStats[t.tier] || 0;
                      const hPct = Math.max(14, Math.round((cnt / maxTierCount) * 100));
                      return (
                        <div key={t.tier} className="flex flex-col items-center gap-0.5 h-full justify-end">
                          <span className="text-[9px] font-black text-slate-300">{cnt}</span>
                          <div className={`w-full rounded-t-md bg-gradient-to-t ${t.gradient} ${t.tier > highestTier ? 'opacity-35' : ''}`} style={{ height: `${hPct}%` }} />
                          <span className="text-[9px] font-black text-slate-400">C{t.tier}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* +2,000 BILINGUAL ACADEMIC BANK (MẪU GIÁO -> TIẾN SĨ) */}
                {(arenaPolicy?.enableAcademic2000 !== false || isAdminUser) && (
                  <div className="arena-panel rounded-3xl p-3.5 sm:p-4 border border-amber-400/35 bg-gradient-to-br from-amber-950/25 via-slate-900/80 to-fuchsia-950/25 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/40 text-[10px] font-black text-amber-200 mb-1">
                          🎓 BỔ SUNG +2,000 BÀI TẬP CAO CẤP (250 × 8 CẤP)
                        </div>
                        <h3 className="text-sm sm:text-base font-black text-white">
                          Lộ Trình Song Ngữ Anh–Trung: Mẫu Giáo → Tiến Sĩ
                        </h3>
                      </div>
                      <div className="text-left sm:text-right">
                        <div className="text-xs font-black text-emerald-300">
                          Đã luyện: {academicSummary.doneTotal.toLocaleString()} / {ACADEMIC_2000_TOTAL.toLocaleString()} bài
                        </div>
                        <div className="text-[10px] text-slate-400">
                          125 Anh + 125 Trung mỗi cấp • Trộn 6 dạng tương tác
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {academicSummary.byTier.map((lvl) => (
                        <button
                          key={lvl.level}
                          type="button"
                          onClick={() => launchAcademicLevel(lvl)}
                          className="group text-left p-2.5 rounded-2xl bg-slate-950/75 hover:bg-slate-900 border border-white/15 hover:border-amber-300/50 transition cursor-pointer flex flex-col justify-between gap-1.5"
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-lg leading-none">{lvl.emoji}</span>
                            <span className={`px-1.5 py-0.5 rounded-md bg-gradient-to-r ${lvl.gradient} text-[9px] font-black text-slate-950`}>
                              {lvl.code} • 250
                            </span>
                          </div>
                          <div>
                            <div className="text-xs font-black text-white truncate group-hover:text-amber-200">
                              {lvl.level}. {lvl.name}
                            </div>
                            <div className="text-[10px] text-slate-400 truncate">{lvl.badge}</div>
                          </div>
                          <div className="space-y-1">
                            <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                              <div
                                className={`h-full rounded-full bg-gradient-to-r ${lvl.gradient}`}
                                style={{ width: `${Math.max(4, lvl.pct)}%` }}
                              />
                            </div>
                            <div className="flex items-center justify-between text-[9.5px] font-bold text-slate-300">
                              <span>{lvl.doneCount}/250</span>
                              <span className="text-amber-300">Học ngay →</span>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {EXERCISE_MODES.map((m) => {
                    const seenCount = (arenaState.seenByMode?.[m.id] || []).length;
                    const solvedCount = arenaState.modeSolved?.[m.id] || 0;
                    const pctBank = Math.min(100, Math.round((seenCount / BANK_TARGET_PER_MODE) * 100));
                    const feats = MODE_FEATURES[m.id] || [];
                    const modeDisabled = arenaPolicy?.enabledModes && arenaPolicy.enabledModes[m.id] === false;
                    return (
                      <div key={m.id} data-3d-tilt="true" className="arena-panel arena-cute-card arena-card-3d rounded-3xl overflow-hidden flex flex-col justify-between shadow-xl">
                        <div>
                          <div className="relative h-[76px] w-full overflow-hidden border-b border-white/10">
                            <ExerciseModeBannerArt modeId={m.id} />
                            <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/50 to-transparent px-4 py-2.5 flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${m.gradient} flex items-center justify-center text-2xl shadow shrink-0`}>
                                  {m.emoji}
                                </span>
                                <div className="min-w-0">
                                  <span className="inline-block px-2 py-0.5 rounded-md bg-emerald-500/25 border border-emerald-400/40 text-[9.5px] font-black text-emerald-200">
                                    3,000 BÀI CHUẨN
                                  </span>
                                  <h3 className="text-[15px] sm:text-base font-black text-white leading-tight truncate mt-0.5">{m.name}</h3>
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="p-4 space-y-3">
                            <p className="text-xs text-slate-300 leading-relaxed">{m.desc}</p>

                            <div className="flex flex-wrap gap-1.5">
                              {feats.map((f) => (
                                <span key={f} className="px-2 py-0.5 rounded-lg bg-white/10 border border-white/10 text-[10.5px] font-bold text-cyan-100">
                                  {f}
                                </span>
                              ))}
                            </div>

                            <div className="pt-1">
                              <div className="flex justify-between text-[11px] font-bold text-slate-300 mb-1">
                                <span>Đã mở: {seenCount.toLocaleString()} / 3,000 ({pctBank}%)</span>
                                <span className="text-emerald-300">Đúng: {solvedCount}</span>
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

            {/* TAB 3: 8 UNIQUE STANDALONE AAA BRAIN GAMES (1 FLAGSHIP SPOTLIGHT + 7 SYMMETRIC) */}
            {subTab === 'games' && (
              <div className="space-y-4">
                <div className="arena-panel rounded-2xl p-3.5 flex flex-col gap-3">
                  <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2.5">
                    <div className="text-xs sm:text-sm font-bold text-slate-200">
                      🎮 Độ khó câu đố trong {BRAIN_GAMES.length} Siêu Game 3D (Cấp 1 → Cấp {highestTier}):
                    </div>
                    <div className="grid grid-cols-4 sm:flex sm:flex-wrap gap-1.5">
                      {ARENA_TIERS.map((t) => {
                        const locked = t.tier > highestTier;
                        return (
                          <button
                            key={t.tier}
                            type="button"
                            disabled={locked}
                            onClick={() => { playClickSound(); setSelectedTier(t.tier); }}
                            className={`px-2.5 py-1 rounded-xl text-xs font-bold border ${locked
                              ? 'bg-slate-950/70 border-white/10 text-slate-500 cursor-not-allowed'
                              : selectedTier === t.tier
                                ? `bg-gradient-to-r ${t.gradient} text-white border-white/40 cursor-pointer`
                                : 'bg-white/10 hover:bg-white/20 text-slate-200 border-white/15 cursor-pointer'
                              }`}
                          >
                            {locked ? `🔒 C${t.tier}` : `${t.emoji} C${t.tier}`}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div className="arena-filter-strip flex items-center gap-1.5 overflow-x-auto pt-2 border-t border-white/10">
                    {[
                      { id: 'all', label: `Tất cả (${BRAIN_GAMES.length})` },
                      { id: 'tactics', label: '⚔️ Đấu Trí & Chiến Thuật (4)' },
                      { id: 'action', label: '🎲 Bàn Cờ & Hành Động (2)' },
                      { id: 'creative', label: '🌱 Nuôi Dưỡng & Sáng Tạo (2)' }
                    ].map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        aria-pressed={gameCategory === cat.id}
                        onClick={() => { playClickSound(); setGameCategory(cat.id); }}
                        className={`shrink-0 px-3 py-1 rounded-full text-[11px] font-black border transition cursor-pointer ${
                          gameCategory === cat.id
                            ? 'arena-chip-active'
                            : 'bg-slate-900/80 border-white/15 text-slate-300 hover:border-cyan-400/40 hover:text-white'
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {(() => {
                    if (gameCategory !== 'all' && gameCategory !== 'action') return null;
                    const monopolyGame = BRAIN_GAMES.find((g) => g.id === 'monopoly');
                    if (!monopolyGame) return null;
                    const meta = GAME_META_V3.monopoly;
                    const feats = GAME_FEATURES.monopoly || [];
                    const gameDisabled = arenaPolicy?.enabledGames && arenaPolicy.enabledGames.monopoly === false;
                    const wins = arenaState.games?.monopolyWins || 0;
                    const bestWealth = arenaState.games?.monopolyBestWealth || 0;
                    const seenCount = (arenaState.seenByMode?.monopoly || []).length;
                    return (
                      <div className="md:col-span-2 xl:col-span-3 arena-panel-accent arena-cute-card arena-card-3d rounded-3xl overflow-hidden shadow-2xl border-2 border-amber-300/45 flex flex-col lg:flex-row">
                        <div className="relative h-36 sm:h-44 lg:h-auto lg:w-[340px] xl:w-[390px] shrink-0 overflow-hidden border-b lg:border-b-0 lg:border-r border-white/15">
                          <GameBannerArt gameId="monopoly" />
                          <div className="absolute inset-0 bg-gradient-to-tr from-slate-950/90 via-slate-950/35 to-transparent p-4 flex flex-col justify-between">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="px-2 py-0.5 rounded-md bg-gradient-to-r from-amber-400 to-pink-500 text-slate-950 text-[9.5px] font-black tracking-wider uppercase shadow">
                                NEW • 3D
                              </span>
                              <span className="px-2 py-0.5 rounded-md bg-black/60 border border-amber-300/40 text-[9.5px] font-black tracking-wider text-amber-200">
                                {meta.genre}
                              </span>
                            </div>
                            <div className="flex items-end justify-between gap-3">
                              <div>
                                <span className="inline-block px-2 py-0.5 rounded-md bg-emerald-500/25 border border-emerald-300/40 text-[9.5px] font-black text-emerald-200 mb-1">
                                  3,000 BÀI & CHƯỚNG NGẠI
                                </span>
                                <h3 className="text-lg sm:text-xl font-black text-white leading-tight drop-shadow">
                                  {monopolyGame.emoji} {monopolyGame.name}
                                </h3>
                              </div>
                              <div className="flex items-center gap-2 pr-1 pb-0.5 shrink-0" aria-hidden="true">
                                <DiceCube3D value={6} rollKey={0} size={38} />
                                <DiceCube3D value={5} rollKey={0} size={38} />
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="flex-1 p-4 sm:p-5 flex flex-col justify-between gap-3.5 min-w-0">
                          <div className="space-y-3">
                            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">{monopolyGame.desc}</p>
                            <div className="flex flex-wrap gap-1.5">
                              {feats.map((f) => (
                                <span key={f} className="px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-300/25 text-[10.5px] font-bold text-amber-100">
                                  {f}
                                </span>
                              ))}
                            </div>
                            <div className="grid grid-cols-3 gap-3 max-w-md pt-0.5">
                              <SegmentedBar label="Độ khó" value={meta.difficulty} max={5} heightCls="h-1.5" activeCls="bg-rose-400 border-rose-200" />
                              <SegmentedBar label="Chiến thuật" value={meta.tactic} max={5} heightCls="h-1.5" activeCls="bg-cyan-400 border-cyan-200" />
                              <SegmentedBar label="Thưởng" value={meta.reward} max={5} heightCls="h-1.5" activeCls="bg-amber-400 border-amber-200" />
                            </div>
                          </div>
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-white/10">
                            <div className="px-3 py-2 rounded-xl bg-slate-950/80 border border-white/10 text-[11px] font-bold text-amber-200">
                              📊 Thắng: {wins} trận • Đỉnh tài sản: ${bestWealth.toLocaleString()} • {seenCount.toLocaleString()}/3,000 bài
                            </div>
                            <button
                              type="button"
                              disabled={gameDisabled && !isAdminUser}
                              data-sparkle-click={!(gameDisabled && !isAdminUser) ? 'true' : undefined}
                              onClick={() => launchBrainGame('monopoly')}
                              className={`arena-tactile-btn sm:min-w-[220px] px-5 py-2.5 rounded-2xl font-black text-sm ${gameDisabled && !isAdminUser
                                ? 'bg-slate-800 text-slate-400 cursor-not-allowed'
                                : `arena-btn-3d bg-gradient-to-r ${monopolyGame.gradient} text-white cursor-pointer`
                                }`}
                            >
                              {gameDisabled ? (isAdminUser ? '👑 Tạm ẩn (Admin test)' : '🔒 Tạm khóa bởi Admin') : `🎲 ${meta.cta}`}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                  {BRAIN_GAMES.filter((g) => g.id !== 'monopoly' && (gameCategory === 'all' || GAME_CATEGORY_MAP[g.id] === gameCategory)).map((g) => {
                    const feats = GAME_FEATURES[g.id] || [];
                    const meta = GAME_META_V3[g.id] || { genre: 'ARCADE', difficulty: 3, tactic: 3, reward: 3, cta: 'Vào Chơi' };
                    const gameDisabled = arenaPolicy?.enabledGames && arenaPolicy.enabledGames[g.id] === false;
                    const statBadge =
                      g.id === 'tower' ? `Kỷ lục: Tầng ${arenaState.games?.towerBestFloor || 0}/10 • ${arenaState.games?.towerClears || 0} lần thắng` :
                        g.id === 'maze' ? `Đã thoát: ${arenaState.games?.mazesEscaped || 0} mê cung` :
                          g.id === 'treasure' ? `Đã săn: ${arenaState.games?.treasuresFound || 0} rương thần` :
                            g.id === 'pet' ? `${petEvo.emoji} ${arenaState.pet?.name} (C${petEvo.stage}/5 • ${arenaState.pet?.intellect || 10} IQ)` :
                              g.id === 'garden' ? `Thu hoạch: ${arenaState.garden?.harvestedTrees || 0} cây • ✨ ${arenaState.garden?.fertilizers || 0} phân bón` :
                                g.id === 'dino_runner'
                                  ? `Kỷ lục: ${dinoStats.bestDist}m • ${dinoStats.bestScore.toLocaleString()}đ • Lv${dinoStats.evoLv}/4`
                                  : `Kỷ lục: ${(arenaState.games?.sprintBestScore || 0).toLocaleString()} điểm`;

                    return (
                      <div key={g.id} data-3d-tilt="true" className="arena-panel arena-cute-card arena-card-3d rounded-3xl overflow-hidden flex flex-col justify-between shadow-2xl">
                        <div>
                          {/* Custom SVG Studio Artwork Banner */}
                          <div className="relative h-24 w-full overflow-hidden border-b border-white/10">
                            <GameBannerArt gameId={g.id} />
                            <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/45 to-transparent p-4 flex flex-col justify-between">
                              <span className="self-start px-2 py-0.5 rounded-md bg-black/55 border border-white/20 text-[9.5px] font-black tracking-wider text-cyan-200">
                                {meta.genre}
                              </span>
                              <div className="flex items-center gap-2">
                                <span className="text-2xl drop-shadow">{g.emoji}</span>
                                <h3 className="text-base font-black text-white leading-tight drop-shadow">{g.name}</h3>
                              </div>
                            </div>
                          </div>

                          <div className="p-4 space-y-3">
                            <p className="text-xs text-slate-300 leading-relaxed">{g.desc}</p>

                            <div className="flex flex-wrap gap-1.5">
                              {feats.map((f) => (
                                <span key={f} className="px-2 py-0.5 rounded-md bg-white/10 border border-white/10 text-[10px] font-bold text-pink-100">
                                  {f}
                                </span>
                              ))}
                            </div>

                            {/* 3 Segmented Game Logic Specs */}
                            <div className="grid grid-cols-3 gap-2 pt-1">
                              <SegmentedBar label="Độ khó" value={meta.difficulty} max={5} heightCls="h-1.5" activeCls="bg-rose-400 border-rose-200" />
                              <SegmentedBar label="Chiến thuật" value={meta.tactic} max={5} heightCls="h-1.5" activeCls="bg-cyan-400 border-cyan-200" />
                              <SegmentedBar label="Thưởng" value={meta.reward} max={5} heightCls="h-1.5" activeCls="bg-amber-400 border-amber-200" />
                            </div>

                            <div className="px-3 py-1.5 rounded-xl bg-slate-950/80 border border-white/10 text-[11px] font-bold text-cyan-200">
                              📊 {statBadge}
                            </div>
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
              </div>
            )}

            {/* TAB 4: MULTI-ACCOUNT ACHIEVEMENTS & LEADERBOARD */}
            {subTab === 'leaderboard' && <SuperArenaLeaderboard arenaState={arenaState} />}
          </>
        )}
      </div>
      );
}
