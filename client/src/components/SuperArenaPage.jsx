import React, { useState, useEffect, useMemo, useCallback, Suspense } from 'react';
import {
  BANK_TARGET_PER_MODE,
  STAGES_PER_TIER,
  TOTAL_STAGES,
  ARENA_TIERS,
  EXERCISE_MODES,
  BRAIN_GAMES,
  getPetEvolution,
  getRankTitleForTier,
  getNextUniqueExerciseBatch,
  getExerciseTierStats,
  getMergedArenaTiers,
  makeStageKey,
  isStageUnlocked,
  computeUnlockedAchievements
} from '../services/superArenaEngine.js';
import {
  getSuperArenaState,
  subscribeSuperArenaUpdates,
  updateArenaPreferences,
  recordArenaSessionResult,
  reportArenaStatsToServer,
  removeWrongExercise,
  fetchMyArenaPolicy
} from '../services/superArenaStorage.js';
import { getCloudSyncStatus, syncCloudVaultNow } from '../services/userStateVault.js';
import { getLiveSystemSnapshot, subscribeLiveSystemConfig, refreshLiveSystemSnapshot } from '../services/liveSystemConfig.js';
import { adminApi } from '../services/adminApi.js';
import { speakWord, speakChineseWord } from '../services/nativeSpeechEngine.js';
import { lazyWithRetry } from '../utils/lazyWithRetry.js';
import SuperExerciseRunner from './SuperExerciseRunner.jsx';
import SuperArenaLeaderboard from './SuperArenaLeaderboard.jsx';
import { GameBannerArt, RadialGauge, SegmentedBar } from './games/GameStudioHud.jsx';
import { playClickSound } from '../utils/gameAudio.js';
import '../styles/superArenaHud.css';

// Lazy-load each of the 6 rich standalone games so initial tab load stays ultra-fast
const TowerArenaGame = lazyWithRetry(() => import('./games/TowerArenaGame.jsx'));
const MazeArenaGame = lazyWithRetry(() => import('./games/MazeArenaGame.jsx'));
const TreasureArenaGame = lazyWithRetry(() => import('./games/TreasureArenaGame.jsx'));
const PetSanctuaryGame = lazyWithRetry(() => import('./games/PetSanctuaryGame.jsx'));
const KnowledgeGardenGame = lazyWithRetry(() => import('./games/KnowledgeGardenGame.jsx'));
const SuperBrainShowGame = lazyWithRetry(() => import('./games/SuperBrainShowGame.jsx'));

const LANG_OPTIONS = [
  { id: 'both', label: '🌍 Song Ngữ Anh–Trung', desc: '1,500 Anh + 1,500 Trung đa sắc thái' },
  { id: 'en', label: '🇬🇧 Chỉ Tiếng Anh', desc: '3,000 bài chuyên sâu' },
  { id: 'zh', label: '🇨🇳 Chỉ Tiếng Trung', desc: '3,000 bài HSK & Hán tự' }
];

const SUB_TABS = [
  { id: 'campaign', icon: '🗺️', label: 'Vượt Ải & Thăng Cấp (40 Ải)' },
  { id: 'exercises', icon: '📝', label: '6 Siêu Bài Tập (3,000/Dạng)' },
  { id: 'games', icon: '🎮', label: '6 Siêu Game Vũ Trụ' },
  { id: 'leaderboard', icon: '🏆', label: 'Thành Tích & Xếp Hạng' }
];

const MODE_FEATURES = {
  mcq: ['⚡ Trợ giúp 50:50', '⌨️ Phím tắt 1–4', '🎯 Điền khuyết & Ngược'],
  scramble: ['🔢 Đánh số vị trí', '🎯 Đặt sẵn 1 mảnh', '🧠 Gợi ý cấu trúc câu'],
  translate: ['📜 Khung trích dẫn', '🏷️ Tách từ khóa', '🔄 Dịch xuôi & ngược'],
  write_hanzi: ['🖌️ Bảng viết tay 米字格', '🏮 Bộ thủ & số nét', '⌨️ Gõ hoặc ghép chữ'],
  vi_to_build: ['⚠️ Thẻ bẫy gây nhiễu', '🎯 Đặt sẵn 1 mảnh', '🚫 Đánh dấu bẫy sau chấm'],
  image_guess: ['🖼️ Khung trưng bày 3D', '💡 3 cấp gợi ý dần', '🐢 Nghe chậm 0.7x']
};

const GAME_META_V3 = {
  tower: { genre: 'RPG CHIẾN THUẬT', difficulty: 4, tactic: 5, reward: 5, cta: 'Chinh Phục Tháp' },
  maze: { genre: 'PHIÊU LƯU BFS', difficulty: 3, tactic: 5, reward: 4, cta: 'Vào Mê Cung' },
  treasure: { genre: 'SUY LUẬN RADAR', difficulty: 4, tactic: 5, reward: 5, cta: 'Mở Hải Đồ 6×5' },
  pet: { genre: 'MÔ PHỎNG NUÔI DƯỠNG', difficulty: 2, tactic: 3, reward: 4, cta: 'Vào Đền Thú Cưng' },
  garden: { genre: 'QUẢN LÝ NÔNG TRẠI', difficulty: 2, tactic: 4, reward: 5, cta: 'Vào Nông Trại' },
  brain_sprint: { genre: 'GAMESHOW IQ 5 VÒNG', difficulty: 5, tactic: 5, reward: 5, cta: 'Bắt Đầu Show' }
};

const GAME_FEATURES = {
  tower: ['⚔️ 10 Vệ Thần + Boss', '💥 Combo chí mạng ×2', '🧪🛡️⚡ 3 kỹ năng RPG'],
  maze: ['🌫️ Sương mù Fog of War', '🧭 La bàn gợi ý BFS', '🔦🗝️ 3 vật phẩm thám hiểm'],
  treasure: ['🏝️ Đảo 6×5 (5 địa hình)', '📡 Radar Hot/Cold & 3×3', '🕸️ Bẫy cát lún & 3 🔑'],
  pet: ['🐣 5 cấp tiến hóa', '🍱 6 món ăn đặc sản', '👑 6 phụ kiện đeo trực tiếp'],
  garden: ['🌻 6 loài cây hiếm', '🌈 Thời tiết động +XP', '🐛 Bắt sâu & ✨ Phân bón'],
  brain_sprint: ['🎬 Gameshow 5 vòng', '👁️ Vòng 2 Flash Memory', '📊 Biểu đồ 5 năng lực IQ']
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
  const [questionCount, setQuestionCount] = useState(10);
  const [paceId, setPaceId] = useState('chill');
  const [showWrongBook, setShowWrongBook] = useState(false);
  const [activeRunner, setActiveRunner] = useState(null);
  const [activeGame, setActiveGame] = useState(null);
  const [syncBadge, setSyncBadge] = useState(() => getCloudSyncStatus());
  const [bannerMsg, setBannerMsg] = useState('');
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
    const timer = setInterval(() => setSyncBadge(getCloudSyncStatus()), 3000);
    loadPolicy();
    reportArenaStatsToServer(getSuperArenaState()).catch(() => {});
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
    } catch {}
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

  const launchBrainGame = (gameId) => {
    if (arenaPolicy?.enabledGames && arenaPolicy.enabledGames[gameId] === false && !isAdminUser) return;
    playClickSound();
    setActiveRunner(null);
    setActiveGame(gameId);
  };

  const handleRunnerComplete = useCallback(
    (res) => {
      if (!activeRunner) return;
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
        setBannerMsg(
          `🚀 THĂNG CẤP THÀNH CÔNG! Mở khóa ${promoMeta?.emoji || '🌟'} Cấp ${saved.tierPromotedTo}: ${promoMeta?.name || ''}! (+250 XP & +50 ⭐)`
        );
      } else if (saved.stagePassed) {
        setBannerMsg(`🔓 Đã mở khóa ải tiếp theo! (+${saved.xpGain} XP • +${saved.starsGain} ⭐ • +${saved.coinsGain || 0} 🪙)`);
      }
    },
    [activeRunner]
  );

  const handleGameStateUpdated = useCallback((res) => {
    setArenaState(res?.state || getSuperArenaState());
  }, []);

  const safeGameTier = Math.min(highestTier, Math.max(1, selectedTier));
  const totalUniqueBankCount = EXERCISE_MODES.length * BANK_TARGET_PER_MODE;
  const globalAccPct = arenaState.totalSolved > 0 ? Math.round((arenaState.totalCorrect / arenaState.totalSolved) * 100) : 0;
  const campaignPct = Math.round((stagesClearedCount / TOTAL_STAGES) * 100);
  const maxTierCount = Math.max(1, ...Object.values(tierStats));

  return (
    <div className="arena-shell w-full mx-auto space-y-5 pb-12 text-white">
      {/* Studio Tactical Command Deck Header */}
      <div className="arena-panel-accent arena-grid-bg arena-reticle rounded-3xl p-5 sm:p-6">
        <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-md bg-gradient-to-r from-pink-500 to-amber-500 text-[10.5px] font-black tracking-wider uppercase text-white shadow">
                COMMAND DECK V3.0 • ANH – TRUNG
              </span>
              <span className="px-2.5 py-1 rounded-md bg-emerald-500/20 border border-emerald-400/35 text-[10.5px] font-black text-emerald-200">
                ⚡ {totalUniqueBankCount.toLocaleString()} bài không trùng lặp
              </span>
              <span className="px-2.5 py-1 rounded-md bg-cyan-500/20 border border-cyan-400/35 text-[10.5px] font-black text-cyan-200">
                {syncBadge?.connected ? '☁️ Sync <1s Online' : '💾 Auto-Sync'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black bg-gradient-to-r from-amber-200 via-pink-200 to-cyan-200 bg-clip-text text-transparent">
              6 Siêu Bài Tập (3,000 Bài/Dạng) & 6 Siêu Game Vũ Trụ
            </h1>
            <p className="text-xs sm:text-sm text-slate-300">
              Danh hiệu: <strong className="text-amber-300">{rankTitle}</strong> • Thú cưng:{' '}
              <strong className="text-pink-200">{petEvo.emoji} {arenaState.pet?.name} (Cấp {petEvo.stage}/5)</strong> • Đã giải: <strong className="text-cyan-200">{(arenaState.totalSolved || 0).toLocaleString()} câu</strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="hidden sm:flex items-center gap-3 px-3.5 py-2 rounded-2xl bg-slate-950/75 border border-white/10">
              <RadialGauge value={campaignPct} max={100} size={50} stroke={4.5} color="#34d399" centerText={`${campaignPct}%`} subText="40 Ải" />
              <RadialGauge value={globalAccPct} max={100} size={50} stroke={4.5} color="#22d3ee" centerText={`${globalAccPct}%`} subText="Chính xác" />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {isAdminUser && (
                <button
                  type="button"
                  onClick={handleAdminQuickToggleUnlockAll}
                  className={`arena-tactile-btn px-3.5 py-2 rounded-xl border text-xs font-black cursor-pointer ${
                    arenaPolicy?.unlockAllArenaStages
                      ? 'bg-emerald-500/30 border-emerald-300 text-emerald-100'
                      : 'bg-amber-500/25 border-amber-300 text-amber-100'
                  }`}
                >
                  {arenaPolicy?.unlockAllArenaStages ? '👑 Admin: Đang Mở Full 40 Ải (Tắt)' : '👑 Admin: Mở Full Tất Cả Cấp'}
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowWrongBook((s) => !s)}
                className="arena-tactile-btn px-3.5 py-2 rounded-xl bg-rose-500/20 border border-rose-400/40 text-xs font-black text-rose-100 cursor-pointer"
              >
                📓 Sổ Lỗi Sai ({wrongBook.length})
              </button>
              <button
                type="button"
                onClick={handleManualSync}
                className="arena-tactile-btn px-3.5 py-2 rounded-xl bg-cyan-500/25 border border-cyan-400/40 text-xs font-black text-cyan-100 cursor-pointer"
              >
                ☁️ Đồng Bộ Ngay
              </button>
            </div>
          </div>
        </div>

        {/* 7-Stat Live KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 mt-4">
          {[
            { label: '⚡ Điểm XP', val: (arenaState.xp || 0).toLocaleString(), cls: 'text-amber-300' },
            { label: '⭐ Sao', val: (arenaState.starsEarned || 0).toLocaleString(), cls: 'text-yellow-300' },
            { label: '🪙 Xu Đấu Trường', val: (arenaState.coins || 0).toLocaleString(), cls: 'text-amber-200' },
            { label: '🗺️ Tiến Độ Ải', val: `${stagesClearedCount}/${TOTAL_STAGES}`, cls: 'text-emerald-300' },
            { label: '🚀 Cấp Mở', val: `Cấp ${highestTier}/8`, cls: 'text-pink-300' },
            { label: '🔥 Chuỗi Max', val: String(arenaState.bestStreak || 0), cls: 'text-orange-300' },
            { label: '🏅 Huy Hiệu', val: `${unlockedAchCount}/16`, cls: 'text-cyan-300' }
          ].map((k) => (
            <div key={k.label} className="rounded-2xl bg-white/10 border border-white/10 px-3 py-2">
              <div className="text-[10.5px] text-slate-300">{k.label}</div>
              <div className={`text-base sm:text-lg font-black ${k.cls}`}>{k.val}</div>
            </div>
          ))}
        </div>

        {/* Main Sub-Tabs & Language Switcher */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mt-4 pt-4 border-t border-white/10">
          <div className="flex flex-wrap gap-2">
            {SUB_TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  playClickSound();
                  setActiveRunner(null);
                  setActiveGame(null);
                  setShowWrongBook(false);
                  setSubTab(t.id);
                }}
                className={`px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-black border transition-all cursor-pointer ${
                  subTab === t.id && !activeRunner && !activeGame
                    ? 'bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-600 text-white border-pink-300 shadow-lg'
                    : 'bg-white/10 hover:bg-white/15 text-slate-200 border-white/15'
                }`}
              >
                {t.icon} {t.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {LANG_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleLangChange(opt.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                  langFilter === opt.id
                    ? 'bg-cyan-500 text-slate-950 border-cyan-300 font-black'
                    : 'bg-slate-900/70 text-slate-200 border-white/15 hover:bg-white/15'
                }`}
                title={opt.desc}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {bannerMsg && (
          <div className="mt-3 px-4 py-2.5 rounded-2xl bg-emerald-500/20 border border-emerald-400/45 text-xs sm:text-sm font-bold text-emerald-100">
            {bannerMsg}
          </div>
        )}
      </div>

      {/* Collapsible Wrong Book Panel */}
      {showWrongBook && !activeRunner && !activeGame && (
        <div className="rounded-3xl border border-rose-400/35 bg-slate-900 p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-black text-rose-200">
              📓 Sổ Tay Lỗi Sai Của Bạn ({wrongBook.length} mục) — Bấm 🔊 nghe lại & ôn chắc!
            </h3>
            <button type="button" onClick={() => setShowWrongBook(false)} className="px-3 py-1 rounded-xl bg-white/10 text-xs font-bold cursor-pointer">
              ✕ Đóng
            </button>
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
          onComplete={handleRunnerComplete}
          onCancel={() => setActiveRunner(null)}
          onReplayNew={activeRunner.replayFn}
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
        </Suspense>
      ) : (
        <>
          {/* TAB 1: 8-TIER × 5-STAGE LOCKED CAMPAIGN */}
          {subTab === 'campaign' && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-indigo-400/25 bg-slate-900 px-4 py-3 text-xs sm:text-sm text-indigo-100 flex flex-wrap items-center justify-between gap-2">
                <span>
                  🔒 <strong>Cơ chế khóa ải nghiêm ngặt:</strong> Vượt ải trước (≥ 75%, Boss Ải 5 ≥ 80%) mới mở khóa ải & thăng cấp kế tiếp! Hoàn thành nhận <strong>XP + ⭐ Sao + 🪙 Xu Đấu Trường</strong>!
                </span>
                <span className="font-black text-amber-300">Tiến độ: {stagesClearedCount}/{TOTAL_STAGES} ải</span>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                {mergedTiers.map((t) => {
                  const tierUnlocked = t.tier <= highestTier;
                  const clearedInTier = Array.from({ length: STAGES_PER_TIER }, (_, i) =>
                    arenaState.clearedStages?.[makeStageKey(t.tier, i + 1)]?.passed
                  ).filter(Boolean).length;

                  return (
                    <div
                      key={t.tier}
                      className={`rounded-3xl border p-4 sm:p-5 transition-all ${
                        tierUnlocked ? 'bg-slate-900 border-white/20 shadow-xl' : 'bg-slate-950/85 border-white/10 opacity-75'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <div className="flex items-center gap-3">
                          <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${t.gradient} flex items-center justify-center text-2xl shadow shrink-0`}>
                            {tierUnlocked ? t.emoji : '🔒'}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-black px-2 py-0.5 rounded-full bg-white/15 text-amber-200">CẤP {t.tier}/8</span>
                              <span className="text-[11px] font-bold text-cyan-300">{t.rankTitle}</span>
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

                      <div className="relative grid grid-cols-5 gap-2 mt-3">
                        <div className="pointer-events-none absolute top-1/2 left-6 right-6 h-[2px] -translate-y-1/2 bg-white/10" />
                        {Array.from({ length: STAGES_PER_TIER }, (_, sIdx) => {
                          const stageNum = sIdx + 1;
                          const unlocked = isStageUnlocked(arenaState, t.tier, stageNum, arenaPolicy);
                          const record = arenaState.clearedStages?.[makeStageKey(t.tier, stageNum)];
                          const isBoss = stageNum === STAGES_PER_TIER;
                          const modeHint = ['Trắc Nghiệm', 'Sắp Xếp', 'Dịch Câu', 'Viết 米字格', '👑 BOSS'][sIdx];

                          return (
                            <button
                              key={stageNum}
                              type="button"
                              disabled={!unlocked}
                              onClick={() => launchStage(t.tier, stageNum)}
                              className={`relative z-10 arena-tactile-btn rounded-2xl border-2 p-2.5 flex flex-col items-center justify-center gap-1 text-center ${
                                record?.passed
                                  ? 'bg-[#0b2922] border-emerald-400/75 text-white cursor-pointer'
                                  : unlocked
                                  ? isBoss
                                    ? 'bg-gradient-to-b from-amber-900/90 to-rose-950/95 border-amber-300 text-white cursor-pointer shadow'
                                    : 'bg-[#171d4d] border-cyan-400/80 text-white cursor-pointer'
                                  : 'bg-[#090817] border-dashed border-white/15 text-slate-500 cursor-not-allowed'
                              }`}
                            >
                              <span className="text-lg">{!unlocked ? '🔒' : record?.passed ? '✅' : isBoss ? '👑' : '⚔️'}</span>
                              <span className="text-xs font-black">Ải {stageNum}</span>
                              <span className="text-[10px] opacity-85 leading-tight hidden sm:block">{modeHint}</span>
                              {record?.stars > 0 && <span className="text-[10px] text-amber-300">{'⭐'.repeat(record.stars)}</span>}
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
              <div className="arena-panel rounded-3xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-black text-cyan-300 mr-1">🎚️ Độ khó đã mở:</span>
                    {ARENA_TIERS.map((t) => {
                      const locked = t.tier > highestTier;
                      return (
                        <button
                          key={t.tier}
                          type="button"
                          disabled={locked}
                          onClick={() => { playClickSound(); setSelectedTier(t.tier); }}
                          className={`px-2.5 py-1 rounded-xl text-xs font-bold border ${
                            locked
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

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-1">
                      <span className="text-xs font-bold text-slate-300">Số câu:</span>
                      {COUNT_OPTIONS.map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setQuestionCount(n)}
                          className={`px-2 py-1 rounded-lg text-xs font-black border cursor-pointer ${
                            questionCount === n ? 'bg-amber-400 text-slate-950 border-amber-200' : 'bg-white/10 text-slate-200 border-white/15'
                          }`}
                        >
                          {n}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-1">
                      {PACE_OPTIONS.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setPaceId(p.id)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                            paceId === p.id ? 'bg-pink-500 text-white border-pink-300' : 'bg-white/10 text-slate-200 border-white/15'
                          }`}
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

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

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {EXERCISE_MODES.map((m) => {
                  const seenCount = (arenaState.seenByMode?.[m.id] || []).length;
                  const solvedCount = arenaState.modeSolved?.[m.id] || 0;
                  const pctBank = Math.min(100, Math.round((seenCount / BANK_TARGET_PER_MODE) * 100));
                  const feats = MODE_FEATURES[m.id] || [];
                  const modeDisabled = arenaPolicy?.enabledModes && arenaPolicy.enabledModes[m.id] === false;
                  return (
                    <div key={m.id} className="rounded-3xl border border-white/15 bg-slate-900 p-5 flex flex-col justify-between gap-4 shadow-xl">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div className={`w-13 h-13 p-2.5 rounded-2xl bg-gradient-to-br ${m.gradient} flex items-center justify-center text-3xl shadow`}>
                            {m.emoji}
                          </div>
                          <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/35 text-[11px] font-black text-emerald-200">
                            3,000 bài chuẩn
                          </span>
                        </div>
                        <h3 className="text-lg font-black text-white mt-3">{m.name}</h3>
                        <p className="text-xs text-slate-300 mt-1 leading-relaxed">{m.desc}</p>

                        <div className="flex flex-wrap gap-1.5 mt-3">
                          {feats.map((f) => (
                            <span key={f} className="px-2 py-0.5 rounded-lg bg-white/10 border border-white/10 text-[10.5px] font-bold text-cyan-100">
                              {f}
                            </span>
                          ))}
                        </div>

                        <div className="mt-4">
                          <div className="flex justify-between text-[11px] font-bold text-slate-300 mb-1">
                            <span>Đã mở: {seenCount.toLocaleString()} / 3,000 ({pctBank}%)</span>
                            <span className="text-emerald-300">Đúng: {solvedCount}</span>
                          </div>
                          <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                            <div className={`h-full rounded-full bg-gradient-to-r ${m.gradient}`} style={{ width: `${Math.max(2, pctBank)}%` }} />
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={modeDisabled && !isAdminUser}
                        onClick={() => launchExerciseMode(m)}
                        className={`w-full py-2.5 rounded-2xl font-black text-sm shadow-lg transition ${
                          modeDisabled && !isAdminUser
                            ? 'bg-slate-800 text-slate-400 cursor-not-allowed'
                            : `bg-gradient-to-r ${m.gradient} text-white hover:brightness-110 cursor-pointer`
                        }`}
                      >
                        {modeDisabled ? (isAdminUser ? '👑 Tạm ẩn (Admin vẫn test được)' : '🔒 Tạm khóa bởi Admin') : `🚀 Luyện ${questionCount} Câu Mới (Cấp ${safeGameTier})`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: 6 UNIQUE STANDALONE AAA BRAIN GAMES */}
          {subTab === 'games' && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-white/15 bg-slate-900 p-3.5 flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs sm:text-sm font-bold text-slate-200">
                  🎮 Độ khó câu đố trong 6 Siêu Game (đã mở Cấp 1 → Cấp {highestTier}):
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {ARENA_TIERS.map((t) => {
                    const locked = t.tier > highestTier;
                    return (
                      <button
                        key={t.tier}
                        type="button"
                        disabled={locked}
                        onClick={() => { playClickSound(); setSelectedTier(t.tier); }}
                        className={`px-2.5 py-1 rounded-xl text-xs font-bold border ${
                          locked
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

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {BRAIN_GAMES.map((g) => {
                  const feats = GAME_FEATURES[g.id] || [];
                  const meta = GAME_META_V3[g.id] || { genre: 'ARCADE', difficulty: 3, tactic: 3, reward: 3, cta: 'Vào Chơi' };
                  const gameDisabled = arenaPolicy?.enabledGames && arenaPolicy.enabledGames[g.id] === false;
                  const statBadge =
                    g.id === 'tower' ? `Kỷ lục: Tầng ${arenaState.games?.towerBestFloor || 0}/10 • ${arenaState.games?.towerClears || 0} lần thắng` :
                    g.id === 'maze' ? `Đã thoát: ${arenaState.games?.mazesEscaped || 0} mê cung` :
                    g.id === 'treasure' ? `Đã săn: ${arenaState.games?.treasuresFound || 0} rương thần` :
                    g.id === 'pet' ? `${petEvo.emoji} ${arenaState.pet?.name} (C${petEvo.stage}/5 • ${arenaState.pet?.intellect || 10} IQ)` :
                    g.id === 'garden' ? `Thu hoạch: ${arenaState.garden?.harvestedTrees || 0} cây • ✨ ${arenaState.garden?.fertilizers || 0} phân bón` :
                    `Kỷ lục: ${(arenaState.games?.sprintBestScore || 0).toLocaleString()} điểm`;

                  return (
                    <div key={g.id} className="arena-panel rounded-3xl overflow-hidden flex flex-col justify-between shadow-2xl">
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
                          onClick={() => launchBrainGame(g.id)}
                          className={`arena-tactile-btn w-full py-2.5 rounded-2xl font-black text-sm ${
                            gameDisabled && !isAdminUser
                              ? 'bg-slate-800 text-slate-400 cursor-not-allowed'
                              : `bg-gradient-to-r ${g.gradient} text-white cursor-pointer`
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
