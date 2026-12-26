import React, { useState, useMemo, useEffect } from 'react';
import {
  CAMPAIGN_REALMS,
  CAMPAIGN_STAGES_PER_REALM,
  CAMPAIGN_TOTAL_STAGES,
  CAMPAIGN_MAX_STARS,
  getCampaignStageBlueprint,
  getRealmMilestones,
  makeStageKey,
  isStageUnlocked
} from '../services/superArenaEngine.js';
import { computeStageReadiness } from '../services/arenaAdaptiveDirector.js';
import { playClickSound } from '../utils/gameAudio.js';

const CHAPTER_TABS = [
  { id: 0, label: 'Tất cả 30 ải', short: '30 ải' },
  { id: 1, label: 'Chương I (1–10)', short: 'Ch.I' },
  { id: 2, label: 'Chương II (11–20)', short: 'Ch.II' },
  { id: 3, label: 'Chương III (21–30)', short: 'Ch.III' }
];

// Exact 6 EVEN stage filters -> symmetric 2x3 (mobile) / 3x2 (tablet) / 6x1 (desktop)
const STAGE_FILTERS = [
  { id: 'all', label: '✨ Tất cả' },
  { id: 'frontier', label: '🎯 Chưa vượt' },
  { id: 'unlocked', label: '🔓 Đang mở' },
  { id: 'boss', label: '👑 Boss & Thủ Vệ' },
  { id: 'cleared', label: '✅ Đã vượt' },
  { id: 'imperfect', label: '⭐ Thiếu 3 sao' }
];

function getModifierToneCls(tone) {
  if (tone === 'gold') return 'bg-amber-400/20 border-amber-300/60 text-amber-100';
  if (tone === 'fuchsia') return 'bg-fuchsia-500/20 border-fuchsia-300/55 text-fuchsia-100';
  if (tone === 'cyan') return 'bg-cyan-500/20 border-cyan-300/55 text-cyan-100';
  if (tone === 'sky') return 'bg-sky-500/20 border-sky-300/55 text-sky-100';
  if (tone === 'orange') return 'bg-orange-500/20 border-orange-300/55 text-orange-100';
  return 'bg-amber-500/20 border-amber-300/50 text-amber-100';
}

export default function Campaign300MapPanel({
  arenaState,
  arenaPolicy,
  mergedTiers,
  highestTier,
  tierStats,
  nextRecommendedStage,
  cognitiveProfile = null,
  onLaunchAdaptiveSmart = null,
  onLaunchStage
}) {
  const frontierTier = nextRecommendedStage?.tierMeta?.tier || Math.max(1, Math.min(10, highestTier || 1));
  const frontierStage = nextRecommendedStage?.stage || 1;
  const frontierGlobal = (frontierTier - 1) * CAMPAIGN_STAGES_PER_REALM + frontierStage;

  const [activeRealmTier, setActiveRealmTier] = useState(frontierTier);
  const [chapterTab, setChapterTab] = useState(0); // 0 = all 30, 1..3 = chapter
  const [stageFilter, setStageFilter] = useState('all');
  const [selectedStageNum, setSelectedStageNum] = useState(frontierStage);
  const [jumpInput, setJumpInput] = useState('');

  const clearedStages = arenaState?.clearedStages || {};

  // Global 300-stage aggregates (O(300) fast loop)
  const campaignSummary = useMemo(() => {
    let cleared = 0;
    let totalStars = 0;
    let grandBosses = 0;
    const perRealm = CAMPAIGN_REALMS.map((r) => {
      const m = getRealmMilestones(r.tier, clearedStages);
      cleared += m.clearedCount;
      totalStars += m.starsCount;
      if (m.bossDefeated) grandBosses += 1;
      return m;
    });
    return {
      cleared,
      totalStars,
      grandBosses,
      pct: Math.round((cleared / CAMPAIGN_TOTAL_STAGES) * 100),
      perRealm
    };
  }, [clearedStages]);

  // Keep focused stage sensible when switching realms
  useEffect(() => {
    if (activeRealmTier === frontierTier) {
      setSelectedStageNum(frontierStage);
      return;
    }
    // Find first uncleared unlocked stage in this realm, else stage 1
    let pick = 1;
    for (let s = 1; s <= CAMPAIGN_STAGES_PER_REALM; s += 1) {
      const rec = clearedStages[makeStageKey(activeRealmTier, s)];
      if (!rec?.passed) {
        pick = s;
        break;
      }
      if (s === CAMPAIGN_STAGES_PER_REALM) pick = CAMPAIGN_STAGES_PER_REALM;
    }
    setSelectedStageNum(pick);
  }, [activeRealmTier, frontierTier, frontierStage, clearedStages]);

  const activeRealm = useMemo(
    () => CAMPAIGN_REALMS.find((r) => r.tier === activeRealmTier) || CAMPAIGN_REALMS[0],
    [activeRealmTier]
  );

  const activeMergedTier = useMemo(
    () => mergedTiers.find((t) => t.tier === activeRealmTier) || activeRealm,
    [mergedTiers, activeRealmTier, activeRealm]
  );

  const activeRealmStats = campaignSummary.perRealm[activeRealmTier - 1] || getRealmMilestones(activeRealmTier, clearedStages);

  // Build ONLY the 30 stage blueprints for the currently viewed Realm (keeps DOM light & 60 FPS!)
  const realmStages = useMemo(() => {
    return Array.from({ length: CAMPAIGN_STAGES_PER_REALM }, (_, idx) => {
      const sNum = idx + 1;
      const bp = getCampaignStageBlueprint(activeRealmTier, sNum);
      const unlocked = isStageUnlocked(arenaState, activeRealmTier, sNum, arenaPolicy);
      const record = clearedStages[bp.key] || null;
      const passed = Boolean(record?.passed);
      const isFrontier = activeRealmTier === frontierTier && sNum === frontierStage;
      return {
        bp,
        unlocked,
        record,
        passed,
        stars: Number(record?.stars) || 0,
        bestPct: Number(record?.bestPct) || 0,
        isFrontier
      };
    });
  }, [activeRealmTier, arenaState, arenaPolicy, clearedStages, frontierTier, frontierStage]);

  const chapterProgress = useMemo(() => {
    return [1, 2, 3].map((ch) => {
      const items = realmStages.filter((x) => x.bp.chapter === ch);
      const clearedCount = items.filter((x) => x.passed).length;
      const starsCount = items.reduce((sum, x) => sum + x.stars, 0);
      return { chapter: ch, clearedCount, total: items.length, starsCount };
    });
  }, [realmStages]);

  const visibleStages = useMemo(() => {
    return realmStages.filter((item) => {
      if (chapterTab > 0 && item.bp.chapter !== chapterTab) return false;
      if (stageFilter === 'frontier') return !item.passed;
      if (stageFilter === 'unlocked') return item.unlocked && !item.passed;
      if (stageFilter === 'boss') return item.bp.isBoss;
      if (stageFilter === 'cleared') return item.passed;
      if (stageFilter === 'imperfect') return item.passed && item.stars < 3;
      return true;
    });
  }, [realmStages, chapterTab, stageFilter]);

  // Group visible stages by chapter for crisp architectural section headers
  const chapterGroups = useMemo(() => {
    const groups = [];
    const chaptersToShow = chapterTab > 0 ? [chapterTab] : [1, 2, 3];
    for (const ch of chaptersToShow) {
      const items = visibleStages.filter((x) => x.bp.chapter === ch);
      if (items.length > 0) {
        groups.push({
          chapter: ch,
          name: activeRealm.chapterNames[ch - 1],
          emblem: activeRealm.chapterEmblems[ch - 1],
          stats: chapterProgress[ch - 1],
          items
        });
      }
    }
    return groups;
  }, [visibleStages, chapterTab, activeRealm, chapterProgress]);

  const focusedItem = useMemo(() => {
    return realmStages.find((x) => x.bp.stage === selectedStageNum) || realmStages[0];
  }, [realmStages, selectedStageNum]);

  const handleJumpToGlobal = (e) => {
    e.preventDefault();
    const num = Math.max(1, Math.min(CAMPAIGN_TOTAL_STAGES, Math.floor(Number(jumpInput) || 0)));
    if (!num) return;
    playClickSound();
    const targetTier = Math.ceil(num / CAMPAIGN_STAGES_PER_REALM);
    const targetStage = ((num - 1) % CAMPAIGN_STAGES_PER_REALM) + 1;
    const targetChapter = Math.ceil(targetStage / 10);
    setActiveRealmTier(targetTier);
    setChapterTab(targetChapter);
    setStageFilter('all');
    setSelectedStageNum(targetStage);
    setJumpInput('');
  };

  const handleSelectRealm = (tierNum) => {
    playClickSound();
    setActiveRealmTier(tierNum);
    setChapterTab(0);
    setStageFilter('all');
  };

  const focusedBp = focusedItem.bp;
  const focusedReadiness = useMemo(
    () => (cognitiveProfile ? computeStageReadiness(cognitiveProfile, focusedBp.tier, focusedBp.stage) : null),
    [cognitiveProfile, focusedBp.tier, focusedBp.stage]
  );
  const effectiveQuestions =
    activeMergedTier?.questionsPerStage && activeMergedTier.questionsPerStage !== activeRealm.questionsPerStage
      ? Math.max(3, activeMergedTier.questionsPerStage + (focusedBp.isRealmBoss ? 3 : focusedBp.isChapterBoss ? 2 : 0))
      : focusedBp.questionCount;
  const effectivePassPct = focusedBp.isRealmBoss
    ? Number(arenaPolicy?.bossPassPct) || focusedBp.passPct
    : Number(arenaPolicy?.stagePassPct) || focusedBp.passPct;

  return (
    <div className="space-y-3 sm:space-y-4">
      {/* 1. EXPEDITION COMMAND HEADER — 300-STAGE GLOBAL TELEMETRY & 1-TAP CONTINUE */}
      <div className="campaign-studio-surface rounded-[20px] sm:rounded-[26px] p-3 sm:p-5 space-y-3 sm:space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="px-2 sm:px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-400 via-pink-500 to-cyan-400 text-slate-950 text-[9.5px] sm:text-[10px] font-black tracking-wider uppercase shadow">
                300 ẢI • 10 ĐẠI CÕI
              </span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-[9.5px] sm:text-[10px] font-black text-emerald-200">
                ✅ {campaignSummary.cleared}/{CAMPAIGN_TOTAL_STAGES} ({campaignSummary.pct}%)
              </span>
              <span className="px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-[9.5px] sm:text-[10px] font-black text-amber-200">
                ⭐ {campaignSummary.totalStars}/{CAMPAIGN_MAX_STARS}
              </span>
              <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full bg-fuchsia-500/20 border border-fuchsia-400/40 text-[10px] font-black text-fuchsia-200">
                👑 {campaignSummary.grandBosses}/10 Boss Cõi
              </span>
            </div>
            <h2 className="text-[15px] sm:text-xl font-black text-white leading-tight">
              Hành Trình 300 Ải Song Ngữ Anh–Trung
            </h2>
            <p className="hidden sm:block text-xs text-slate-300 leading-snug">
              Khóa ải nghiêm ngặt theo từng bước • Mỗi 5 ải gặp <strong className="text-cyan-200">Thủ Vệ Tinh Anh</strong> • Mỗi 10 ải đấu <strong className="text-fuchsia-200">Boss Chương</strong> • Ải 30 mỗi cõi quyết đấu <strong className="text-amber-300">Boss Đại Cõi</strong> để thăng cấp!
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0">
            <button
              type="button"
              data-sparkle-click="true"
              onClick={() => onLaunchStage(frontierTier, frontierStage)}
              className="arena-tactile-btn arena-btn-3d min-h-[44px] px-4 sm:px-5 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-400 via-cyan-400 to-indigo-500 text-slate-950 font-black text-xs sm:text-sm cursor-pointer whitespace-nowrap"
            >
              ▶ Chơi Tiếp: Ải #{frontierGlobal} (C{frontierTier}–{frontierStage})
            </button>

            {activeRealmTier !== frontierTier && (
              <button
                type="button"
                onClick={() => {
                  playClickSound();
                  setActiveRealmTier(frontierTier);
                  setChapterTab(0);
                  setStageFilter('all');
                  setSelectedStageNum(frontierStage);
                }}
                className="arena-tactile-btn min-h-[44px] px-3 py-2 rounded-2xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/45 text-xs font-black text-emerald-200 cursor-pointer whitespace-nowrap"
              >
                🎯 Về Cõi #{frontierTier}
              </button>
            )}

            <form onSubmit={handleJumpToGlobal} className="flex items-center gap-1.5">
              <input
                type="number"
                min={1}
                max={CAMPAIGN_TOTAL_STAGES}
                value={jumpInput}
                onChange={(e) => setJumpInput(e.target.value)}
                placeholder="Ải 1–300..."
                aria-label="Đi tới số ải từ 1 đến 300"
                className="w-24 sm:w-28 min-h-[44px] px-3 py-2 rounded-2xl bg-slate-950/90 border border-white/15 focus:border-cyan-400 text-xs font-bold text-white placeholder-slate-400 outline-none"
              />
              <button
                type="submit"
                className="min-h-[44px] px-3.5 py-2 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-black text-cyan-200 cursor-pointer shrink-0"
              >
                Đi tới
              </button>
            </form>
          </div>
        </div>

        {/* Global 300-Stage Milestone Track Bar */}
        <div className="space-y-1.5">
          <div className="relative h-2.5 rounded-full bg-slate-950/90 border border-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-cyan-400 via-60% to-amber-300 transition-all duration-300"
              style={{ width: `${Math.max(1.5, campaignSummary.pct)}%` }}
            />
          </div>
          <div className="grid grid-cols-5 sm:grid-cols-10 gap-1 text-[9.5px] font-bold text-slate-400 text-center">
            {CAMPAIGN_REALMS.map((r) => {
              const rStats = campaignSummary.perRealm[r.tier - 1];
              return (
                <button
                  key={r.tier}
                  type="button"
                  onClick={() => handleSelectRealm(r.tier)}
                  className={`py-0.5 rounded-md transition-colors cursor-pointer ${
                    r.tier === activeRealmTier
                      ? 'text-cyan-200 bg-cyan-500/15 font-black'
                      : rStats.clearedCount >= CAMPAIGN_STAGES_PER_REALM
                        ? 'text-emerald-300'
                        : 'hover:text-white'
                  }`}
                >
                  {r.tier * 30} {rStats.bossDefeated ? '👑' : ''}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2. 10-REALM ATLAS SELECTOR (EVEN 2-COL MOBILE/TABLET / 4-COL DESKTOP) */}
      <div data-even-grid="true" className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-2.5">
        {CAMPAIGN_REALMS.map((r) => {
          const rStats = campaignSummary.perRealm[r.tier - 1];
          const isSelected = r.tier === activeRealmTier;
          const isRealmUnlocked =
            r.tier <= highestTier ||
            Boolean(arenaPolicy?.unlockAllArenaStages) ||
            isStageUnlocked(arenaState, r.tier, 1, arenaPolicy);
          const isFrontierRealm = r.tier === frontierTier;
          const isComplete = rStats.clearedCount >= CAMPAIGN_STAGES_PER_REALM;
          const startNum = (r.tier - 1) * CAMPAIGN_STAGES_PER_REALM + 1;
          const endNum = r.tier * CAMPAIGN_STAGES_PER_REALM;

          return (
            <button
              key={r.tier}
              type="button"
              onClick={() => handleSelectRealm(r.tier)}
              aria-pressed={isSelected}
              className={`campaign-realm-card text-left rounded-2xl p-2.5 sm:p-3 flex flex-col justify-between gap-2 cursor-pointer ${
                isSelected
                  ? 'campaign-realm-active'
                  : isComplete
                    ? 'border-emerald-400/45 bg-emerald-950/20'
                    : isRealmUnlocked
                      ? 'border-white/15 bg-slate-900/90 hover:border-cyan-400/45'
                      : 'border-white/10 bg-slate-950/80 opacity-80 hover:opacity-100'
              }`}
            >
              <div className="flex items-start justify-between gap-1.5">
                <span className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br ${r.gradient} flex items-center justify-center text-base sm:text-lg shadow shrink-0`}>
                  {isRealmUnlocked ? r.emoji : '🔒'}
                </span>
                <div className="text-right min-w-0">
                  <span className="inline-block px-1.5 py-0.5 rounded-md bg-white/10 text-[9.5px] font-black text-amber-200">
                    C{r.tier} • {startNum}–{endNum}
                  </span>
                  {isFrontierRealm && !isComplete && (
                    <div className="text-[9px] font-black text-emerald-300 mt-0.5">🎯 Đang đi</div>
                  )}
                  {isComplete && (
                    <div className="text-[9px] font-black text-amber-300 mt-0.5">👑 Hoàn tất</div>
                  )}
                </div>
              </div>

              <div className="min-w-0">
                <div className="text-xs sm:text-[13px] font-black text-white truncate">{r.name}</div>
                <div className="text-[10px] text-slate-400 truncate">{r.realmTitle}</div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-[10px] font-bold">
                  <span className={isComplete ? 'text-emerald-300' : 'text-cyan-200'}>
                    {rStats.clearedCount}/30 ải
                  </span>
                  <span className="text-amber-300">⭐ {rStats.starsCount}/90</span>
                </div>
                <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${r.gradient}`}
                    style={{ width: `${Math.max(rStats.clearedCount > 0 ? 6 : 0, rStats.pct)}%` }}
                  />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* 3. ACTIVE REALM SHOWCASE & MILESTONE CHESTS (10 / 20 / 30) */}
      <div className="campaign-studio-surface rounded-[26px] overflow-hidden">
        <div className={`h-1.5 w-full bg-gradient-to-r ${activeRealm.gradient}`} />
        <div className="p-4 sm:p-5 space-y-4">
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5 min-w-0">
              <div className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br ${activeRealm.gradient} flex items-center justify-center text-3xl shadow-xl shrink-0`}>
                {activeRealm.emoji}
              </div>
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-[10px] font-black text-amber-200">
                    ĐẠI CÕI {activeRealm.tier}/10 • ẢI {(activeRealm.tier - 1) * 30 + 1}–{activeRealm.tier * 30}
                  </span>
                  <span className={`px-2 py-0.5 rounded-full border text-[10px] font-black ${activeRealm.badgeCls}`}>
                    {activeRealm.subtitle}
                  </span>
                  <span className="text-[10.5px] font-bold text-slate-400">
                    • ~{tierStats?.[activeRealm.tier] || 0} mục từ vựng/dạng
                  </span>
                </div>
                <h3 className="text-base sm:text-xl font-black text-white leading-tight">
                  {activeMergedTier?.name || activeRealm.name} — {activeRealm.realmTitle}
                </h3>
                <p className="hidden sm:block text-xs text-slate-300 leading-relaxed max-w-2xl">
                  {activeRealm.lore}
                </p>
              </div>
            </div>

            {/* Grand Realm Boss Preview Card */}
            <div className="rounded-2xl border border-amber-300/35 bg-gradient-to-br from-amber-950/40 via-slate-950/90 to-rose-950/35 p-2.5 sm:p-3.5 flex items-center gap-2.5 sm:gap-3 shrink-0 xl:max-w-sm">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-gradient-to-br from-amber-400 to-rose-500 flex items-center justify-center text-xl sm:text-2xl shadow-lg shrink-0">
                {activeRealm.grandBoss.emoji}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[9.5px] sm:text-[10px] font-black text-amber-300 uppercase tracking-wider truncate">
                  {activeRealm.grandBoss.title}
                </div>
                <div className="text-xs sm:text-sm font-black text-white truncate">
                  {activeRealm.grandBoss.name}
                </div>
                <div className="text-[10px] sm:text-[10.5px] text-slate-300 line-clamp-1 sm:line-clamp-2 mt-0.5">
                  {activeRealmStats.bossDefeated
                    ? `✅ Đã chinh phục • ${activeRealm.grandBoss.rewardTitle}`
                    : `🏆 ${activeRealm.grandBoss.rewardTitle}`}
                </div>
              </div>
            </div>
          </div>

          {/* EXACT 4 EVEN Realm Milestones (2×2 Mobile / 4×1 Desktop!) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            {activeRealmStats.milestones.map((ms) => (
              <div
                key={ms.target}
                className={`rounded-2xl border px-3 py-2 flex items-center justify-between gap-2 text-xs ${
                  ms.reached
                    ? 'bg-emerald-500/15 border-emerald-400/45 text-emerald-100'
                    : 'bg-slate-950/70 border-white/10 text-slate-300'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-lg shrink-0">{ms.reached ? '✅' : ms.emoji}</span>
                  <div className="min-w-0">
                    <div className="font-black text-[11.5px] truncate">
                      Mốc {ms.target}/30 • {ms.label}
                    </div>
                    <div className="text-[10px] text-amber-300 font-bold truncate">{ms.reward}</div>
                  </div>
                </div>
                <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black shrink-0 ${
                  ms.reached ? 'bg-emerald-400/25 text-emerald-200' : 'bg-white/10 text-slate-400'
                }`}>
                  {Math.min(ms.target, activeRealmStats.clearedCount)}/{ms.target}
                </span>
              </div>
            ))}
            <div
              className={`rounded-2xl border px-3 py-2 flex items-center justify-between gap-2 text-xs ${
                activeRealmStats.starsCount >= 90
                  ? 'bg-amber-500/15 border-amber-400/50 text-amber-100'
                  : 'bg-slate-950/70 border-white/10 text-slate-300'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-lg shrink-0">{activeRealmStats.starsCount >= 90 ? '🌟' : '⭐'}</span>
                <div className="min-w-0">
                  <div className="font-black text-[11.5px] truncate">
                    Hoàn Mỹ 90/90 Sao
                  </div>
                  <div className="text-[10px] text-cyan-300 font-bold truncate">Đạt 3⭐ toàn cõi</div>
                </div>
              </div>
              <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black shrink-0 ${
                activeRealmStats.starsCount >= 90 ? 'bg-amber-400/25 text-amber-200' : 'bg-white/10 text-slate-400'
              }`}>
                {activeRealmStats.starsCount}/90
              </span>
            </div>
          </div>

          {/* 4. FOCUSED STAGE MISSION BRIEFING CONSOLE (1-TAP LAUNCH) */}
          <div className={`rounded-2xl border-2 p-3.5 sm:p-4 transition-colors ${
            focusedBp.isRealmBoss
              ? 'bg-gradient-to-r from-amber-950/55 via-rose-950/45 to-slate-950 border-amber-300/65'
              : focusedBp.isBoss
                ? 'bg-gradient-to-r from-fuchsia-950/45 via-indigo-950/55 to-slate-950 border-fuchsia-400/55'
                : 'bg-gradient-to-r from-indigo-950/55 via-slate-950/95 to-cyan-950/40 border-cyan-400/45'
          }`}>
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
              <div className="space-y-1.5 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="px-2.5 py-0.5 rounded-lg bg-white/15 text-[10.5px] font-black text-white">
                    ẢI #{focusedBp.globalNumber} / {CAMPAIGN_TOTAL_STAGES}
                  </span>
                  <span className="px-2 py-0.5 rounded-lg bg-cyan-500/20 border border-cyan-400/40 text-[10px] font-black text-cyan-200">
                    {focusedBp.modeEmoji} {focusedBp.modeLabel}
                  </span>
                  <span className="px-2 py-0.5 rounded-lg bg-white/10 text-[10px] font-bold text-slate-200">
                    Chương {focusedBp.chapter}: {focusedBp.chapterName}
                  </span>
                  {focusedBp.modifier && (
                    <span className={`px-2 py-0.5 rounded-lg border text-[10px] font-black ${getModifierToneCls(focusedBp.modifier.tone)}`}>
                      {focusedBp.modifier.label}
                    </span>
                  )}
                  {focusedReadiness && (
                    <span className={`px-2 py-0.5 rounded-lg border text-[10px] font-black ${focusedReadiness.badgeCls}`}>
                      {focusedReadiness.label} • {focusedReadiness.score}%
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xl sm:text-2xl leading-none shrink-0">
                    {focusedBp.bossMeta ? focusedBp.bossMeta.emoji : focusedBp.modeEmoji}
                  </span>
                  <h4 className="text-base sm:text-lg font-black text-white leading-tight truncate">
                    {focusedBp.title}
                  </h4>
                  {focusedItem.stars > 0 && (
                    <span className="text-sm shrink-0">{'⭐'.repeat(focusedItem.stars)}</span>
                  )}
                </div>

                <p className="text-xs text-slate-300 leading-snug">{focusedBp.subtitle}</p>
                {focusedReadiness && (
                  <p className="text-[11px] text-cyan-200/95 font-semibold leading-snug">
                    🤖 Phân tích AI: {focusedReadiness.tip}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[11px] font-bold">
                  <span className="px-2 py-0.5 rounded-lg bg-slate-900/90 border border-white/10 text-cyan-200">
                    📝 {effectiveQuestions} câu hỏi mới
                  </span>
                  <span className="px-2 py-0.5 rounded-lg bg-slate-900/90 border border-white/10 text-emerald-300">
                    🎯 Đạt ≥ {effectivePassPct}%
                  </span>
                  {focusedBp.maxHearts > 0 && (
                    <span className="px-2 py-0.5 rounded-lg bg-slate-900/90 border border-rose-400/35 text-rose-200">
                      ❤️ {focusedBp.maxHearts} tim
                    </span>
                  )}
                  {focusedBp.secondsPerQuestion > 0 && (
                    <span className="px-2 py-0.5 rounded-lg bg-slate-900/90 border border-sky-400/35 text-sky-200">
                      ⏱️ {focusedBp.secondsPerQuestion}s/câu
                    </span>
                  )}
                  <span className="px-2 py-0.5 rounded-lg bg-slate-900/90 border border-amber-400/30 text-amber-200">
                    🎁 +{focusedBp.xpBonus} XP • +{focusedBp.coinsBonus}🪙 • +{focusedBp.starsBonus}⭐
                  </span>
                  {focusedItem.bestPct > 0 && (
                    <span className="px-2 py-0.5 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-200">
                      Kỷ lục: {focusedItem.bestPct}%
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row lg:flex-col items-stretch gap-2 shrink-0 lg:min-w-[220px]">
                <button
                  type="button"
                  disabled={!focusedItem.unlocked}
                  data-sparkle-click={focusedItem.unlocked ? 'true' : undefined}
                  onClick={() => onLaunchStage(focusedBp.tier, focusedBp.stage)}
                  className={`arena-tactile-btn min-h-[46px] px-5 py-2.5 rounded-2xl font-black text-xs sm:text-sm ${
                    focusedItem.unlocked
                      ? focusedBp.isRealmBoss
                        ? 'arena-btn-3d bg-gradient-to-r from-amber-300 via-rose-500 to-fuchsia-500 text-slate-950 cursor-pointer'
                        : 'arena-btn-3d bg-gradient-to-r from-cyan-400 via-indigo-500 to-fuchsia-500 text-white cursor-pointer'
                      : 'bg-slate-800/90 border border-white/10 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  {focusedItem.unlocked
                    ? focusedItem.passed
                      ? `🔄 Đấu Lại Ải #${focusedBp.globalNumber}`
                      : focusedBp.isRealmBoss
                        ? `👑 Quyết Đấu Boss #${focusedBp.globalNumber}`
                        : `⚔️ Chinh Phục Ải #${focusedBp.globalNumber}`
                    : `🔒 Vượt Ải #${Math.max(1, focusedBp.globalNumber - 1)} Để Mở`}
                </button>
                {focusedReadiness?.level === 'warmup' && typeof onLaunchAdaptiveSmart === 'function' && (
                  <button
                    type="button"
                    onClick={onLaunchAdaptiveSmart}
                    className="arena-tactile-btn min-h-[40px] px-4 py-2 rounded-xl bg-fuchsia-500/25 hover:bg-fuchsia-500/35 border border-fuchsia-300/50 text-[11px] font-black text-fuchsia-100 cursor-pointer"
                  >
                    🧠 Khởi Động AI Trước
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* 5. EXACT 4 EVEN CHAPTER TABS & 6 EVEN STAGE FILTERS (SYMMETRIC FULL-WIDTH BARS) */}
          <div className="space-y-2 pt-2 border-t border-white/10">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 w-full">
              {CHAPTER_TABS.map((ct) => {
                const countStr = ct.id === 0
                  ? `${activeRealmStats.clearedCount}/30`
                  : `${chapterProgress[ct.id - 1].clearedCount}/10`;
                return (
                  <button
                    key={ct.id}
                    type="button"
                    aria-pressed={chapterTab === ct.id}
                    onClick={() => { playClickSound(); setChapterTab(ct.id); }}
                    className={`w-full min-h-[38px] px-3 py-1.5 rounded-xl text-[11px] font-black border cursor-pointer transition-colors flex items-center justify-center gap-1 text-center ${
                      chapterTab === ct.id
                        ? 'arena-chip-active'
                        : 'bg-slate-950/75 border-white/10 text-slate-300 hover:border-cyan-400/40 hover:text-white'
                    }`}
                  >
                    <span className="truncate">{ct.label}</span>
                    <span className="opacity-80 shrink-0">({countStr})</span>
                  </button>
                );
              })}
            </div>

            <div data-even-grid="true" className="grid grid-cols-2 lg:grid-cols-6 gap-1.5 w-full">
              {STAGE_FILTERS.map((sf) => (
                <button
                  key={sf.id}
                  type="button"
                  aria-pressed={stageFilter === sf.id}
                  onClick={() => { playClickSound(); setStageFilter(sf.id); }}
                  className={`w-full px-2.5 py-1.5 rounded-xl text-[10.5px] font-black border cursor-pointer transition-colors text-center truncate ${
                    stageFilter === sf.id
                      ? 'bg-pink-500 text-white border-pink-300 shadow'
                      : 'bg-slate-950/75 border-white/10 text-slate-300 hover:text-white'
                  }`}
                >
                  {sf.label}
                </button>
              ))}
            </div>
          </div>

          {/* 6. 30-STAGE TACTICAL STAR-PATH GRID (GROUPED BY CHAPTER) */}
          {chapterGroups.length === 0 ? (
            <div className="rounded-2xl border border-emerald-400/30 bg-emerald-950/20 p-6 text-center text-xs sm:text-sm font-bold text-emerald-200">
              ✨ Không có ải nào khớp bộ lọc hiện tại — thử chuyển sang “Tất cả” để xem đủ 30 ải của cõi này!
            </div>
          ) : (
            <div className="space-y-4">
              {chapterGroups.map((group) => (
                <div key={group.chapter} className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-7 h-7 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-sm shrink-0">
                        {group.emblem}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs sm:text-sm font-black text-white truncate">
                          Chương {group.chapter}: {group.name}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          Ải #{(activeRealm.tier - 1) * 30 + (group.chapter - 1) * 10 + 1} – #{(activeRealm.tier - 1) * 30 + group.chapter * 10}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-[11px] font-black shrink-0">
                      <span className="text-emerald-300">{group.stats.clearedCount}/10 ải</span>
                      <span className="text-amber-300">⭐ {group.stats.starsCount}/30</span>
                    </div>
                  </div>

                  <div data-even-grid="true" className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5">
                    {group.items.map((item) => {
                      const { bp, unlocked, passed, stars, bestPct, isFrontier } = item;
                      const isFocused = bp.stage === selectedStageNum;

                      const nodeStateCls = passed
                        ? 'campaign-stage-cleared'
                        : isFrontier
                          ? 'campaign-stage-frontier'
                          : unlocked
                            ? bp.isRealmBoss
                              ? 'campaign-stage-realm-boss'
                              : bp.isBoss
                                ? 'campaign-stage-boss'
                                : 'campaign-stage-open'
                            : 'campaign-stage-locked';

                      return (
                        <div
                          key={bp.key}
                          role="button"
                          tabIndex={0}
                          onClick={() => {
                            playClickSound();
                            setSelectedStageNum(bp.stage);
                          }}
                          onDoubleClick={() => {
                            if (unlocked) onLaunchStage(bp.tier, bp.stage);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setSelectedStageNum(bp.stage);
                            }
                          }}
                          className={`campaign-stage-node ${nodeStateCls} ${
                            isFocused ? 'ring-2 ring-cyan-300 ring-offset-2 ring-offset-[#0b091a]' : ''
                          } rounded-2xl p-2.5 sm:p-3 flex flex-col justify-between gap-1.5 text-left cursor-pointer select-none`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[10px] font-black tracking-wide text-slate-300">
                              #{bp.globalNumber}
                            </span>
                            <span className="text-sm sm:text-base leading-none">
                              {!unlocked
                                ? '🔒'
                                : passed
                                  ? '✅'
                                  : bp.isRealmBoss
                                    ? '👑'
                                    : bp.isChapterBoss
                                      ? '⚔️'
                                      : bp.isMiniBoss
                                        ? '🛡️'
                                        : isFrontier
                                          ? '🎯'
                                          : '⚡'}
                            </span>
                          </div>

                          <div className="min-w-0 space-y-0.5">
                            <div className="text-[11.5px] sm:text-xs font-black text-white leading-snug line-clamp-1">
                              {bp.title}
                            </div>
                            <div className="flex items-center gap-1 text-[9.5px] font-bold text-slate-300 truncate">
                              <span>{bp.modeEmoji}</span>
                              <span className="truncate">{bp.modeShort}</span>
                              {bp.secondsPerQuestion > 0 && <span className="text-sky-300 shrink-0">⏱️</span>}
                            </div>
                          </div>

                          <div className="flex items-center justify-between gap-1 pt-1 border-t border-white/10">
                            {passed ? (
                              <>
                                <span className="text-[10px] leading-none text-amber-300">
                                  {'⭐'.repeat(stars)}
                                  <span className="opacity-25">{'⭐'.repeat(Math.max(0, 3 - stars))}</span>
                                </span>
                                <span className="text-[9.5px] font-black text-emerald-300">{bestPct}%</span>
                              </>
                            ) : unlocked ? (
                              <>
                                <span className="text-[9.5px] font-black text-cyan-200 truncate">
                                  {bp.isRealmBoss ? 'BOSS CÕI' : bp.isBoss ? 'BOSS' : isFrontier ? 'ĐANG MỞ' : `Ải ${bp.stage}`}
                                </span>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onLaunchStage(bp.tier, bp.stage);
                                  }}
                                  className="px-2 py-0.5 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-[9.5px] font-black cursor-pointer shrink-0"
                                >
                                  Chơi ▶
                                </button>
                              </>
                            ) : (
                              <span className="text-[9.5px] font-bold text-slate-500">
                                {bp.isRealmBoss ? '👑 Boss 30' : bp.isBoss ? '⚔️ Boss' : `Ải ${bp.stage}`}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
