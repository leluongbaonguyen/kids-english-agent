/**
 * arenaAdaptiveDirector.js — Highest-Intelligence Adaptive Cognitive Engine
 * for Đấu Trường 300 Ải • 26,000+ Bài & 8 Siêu Game 3D.
 *
 * Pure, deterministic & zero-overhead cognitive telemetry engine:
 *  1. 6-Skill Bayesian Mastery Vector (accuracy + recent momentum + Ebbinghaus retention
 *     + response fluency + wrong-book penalty)
 *  2. Dynamic Arena Elo / IQ Rating & 7-Division Ladder (1,000 -> 3,000)
 *  3. Real-Time Stage / Boss Readiness Forecast (0-100%)
 *  4. 8 Super 3D Game Cognitive Skill-Match Recommender
 *  5. Priority Master Plan (Top 1 Primary + 2 Complementary Tactical Missions)
 *  6. Confidence-Ramped, Deduplicated Adaptive Smart Batch Composer
 *     (SRS Wrong-Book Rescue + Weakest-2 Skills Targeted Drill + Stretch Mastery)
 *  7. Post-Session Cognitive Diagnostic Report (Fluency, Elo Delta, Grammar/POS Focus)
 */

import {
  EXERCISE_MODES,
  BRAIN_GAMES,
  TOTAL_TIERS,
  TOTAL_STAGES,
  MAX_CAMPAIGN_STARS,
  getCampaignStageBlueprint,
  getNextUniqueExerciseBatch,
  buildWrongBookBatch,
  getUniversal2000Batch
} from './superArenaEngine.js';

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

export const GAME_SKILL_AFFINITY = Object.freeze({
  tower: {
    skills: ['mcq', 'translate', 'vi_to_build'],
    focusLabel: 'Trắc nghiệm tốc độ & Dịch câu hạ Boss',
    intensity: 'high'
  },
  maze: {
    skills: ['scramble', 'vi_to_build', 'mcq'],
    focusLabel: 'Lắp ráp cấu trúc câu & Tư duy đường đi',
    intensity: 'medium'
  },
  treasure: {
    skills: ['image_guess', 'mcq', 'translate'],
    focusLabel: 'Phản xạ hình ảnh 3D & Từ vựng trực giác',
    intensity: 'medium'
  },
  pet: {
    skills: ['write_hanzi', 'image_guess', 'mcq'],
    focusLabel: 'Chính tả, Hán tự & Ôn tập nhẹ nhàng',
    intensity: 'calm'
  },
  garden: {
    skills: ['translate', 'write_hanzi', 'scramble'],
    focusLabel: 'Nuôi dưỡng ngữ nghĩa & Viết chuẩn từng nét',
    intensity: 'calm'
  },
  brain_sprint: {
    skills: ['scramble', 'vi_to_build', 'translate', 'mcq'],
    focusLabel: 'Siêu trí tuệ xoay vòng toàn diện 6 kỹ năng',
    intensity: 'high'
  },
  monopoly: {
    skills: ['mcq', 'write_hanzi', 'scramble', 'translate', 'vi_to_build', 'image_guess'],
    focusLabel: 'Chiến thuật 3D tổng hợp 3,000 bài song ngữ',
    intensity: 'medium'
  },
  dino_runner: {
    skills: ['mcq', 'image_guess', 'scramble'],
    focusLabel: 'Phản xạ siêu tốc & Ghi nhớ từ vựng tức thì',
    intensity: 'high'
  }
});

export const ELO_DIVISIONS = Object.freeze([
  { id: 'bronze', minElo: 0, name: 'Tập Sự Đồng', emoji: '🌱', badgeCls: 'bg-emerald-500/20 border-emerald-400/45 text-emerald-200' },
  { id: 'silver', minElo: 1200, name: 'Tinh Anh Bạc', emoji: '⚡', badgeCls: 'bg-cyan-500/20 border-cyan-400/45 text-cyan-200' },
  { id: 'gold', minElo: 1450, name: 'Học Giả Vàng', emoji: '🌟', badgeCls: 'bg-amber-500/20 border-amber-400/50 text-amber-200' },
  { id: 'platinum', minElo: 1750, name: 'Chiến Thần Bạch Kim', emoji: '💎', badgeCls: 'bg-sky-500/20 border-sky-400/50 text-sky-100' },
  { id: 'diamond', minElo: 2100, name: 'Đại Sư Kim Cương', emoji: '🔮', badgeCls: 'bg-indigo-500/25 border-indigo-400/55 text-indigo-100' },
  { id: 'galaxy', minElo: 2450, name: 'Huyền Thoại Ngân Hà', emoji: '🚀', badgeCls: 'bg-fuchsia-500/25 border-fuchsia-400/55 text-fuchsia-100' },
  { id: 'cosmic', minElo: 2780, name: 'Toàn Tri Vũ Trụ', emoji: '👑', badgeCls: 'bg-gradient-to-r from-amber-400/30 via-pink-500/30 to-cyan-400/30 border-amber-300/75 text-amber-100' }
]);

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

function getMasteryGrade(score) {
  if (score >= 92) return { grade: 'S+', statusLabel: 'Siêu tinh thông', colorCls: 'text-amber-200', badgeCls: 'bg-amber-400/25 border-amber-300/65 text-amber-100' };
  if (score >= 82) return { grade: 'S', statusLabel: 'Tinh thông', colorCls: 'text-emerald-300', badgeCls: 'bg-emerald-500/25 border-emerald-400/55 text-emerald-100' };
  if (score >= 70) return { grade: 'A', statusLabel: 'Vững chắc', colorCls: 'text-cyan-300', badgeCls: 'bg-cyan-500/20 border-cyan-400/45 text-cyan-100' };
  if (score >= 56) return { grade: 'B', statusLabel: 'Đang tiến bộ', colorCls: 'text-indigo-200', badgeCls: 'bg-indigo-500/20 border-indigo-400/45 text-indigo-100' };
  if (score >= 40) return { grade: 'C', statusLabel: 'Cần củng cố', colorCls: 'text-orange-200', badgeCls: 'bg-orange-500/20 border-orange-400/45 text-orange-100' };
  return { grade: 'D', statusLabel: 'Ưu tiên luyện', colorCls: 'text-rose-200', badgeCls: 'bg-rose-500/25 border-rose-400/55 text-rose-100' };
}

export function getEloDivision(elo = 1000) {
  const safe = Math.max(0, Number(elo) || 0);
  let pick = ELO_DIVISIONS[0];
  for (const div of ELO_DIVISIONS) {
    if (safe >= div.minElo) pick = div;
  }
  const idx = ELO_DIVISIONS.findIndex((d) => d.id === pick.id);
  const nextDiv = idx >= 0 && idx < ELO_DIVISIONS.length - 1 ? ELO_DIVISIONS[idx + 1] : null;
  const progressPct = nextDiv
    ? clamp(Math.round(((safe - pick.minElo) / Math.max(1, nextDiv.minElo - pick.minElo)) * 100), 0, 100)
    : 100;
  return { ...pick, elo: safe, nextDiv, progressPct };
}

/**
 * Computes multi-dimensional cognitive mastery across all 6 exercise skills,
 * Elo rating, EN/ZH balance, adaptive Flow-Zone tier/pace, and 8-game match scores.
 */
export function computeCognitiveSkillProfile(arenaState = {}, arenaPolicy = null, nowMs = Date.now()) {
  const state = arenaState && typeof arenaState === 'object' ? arenaState : {};
  const wrongBook = Array.isArray(state.wrongBook) ? state.wrongBook : [];
  const skillMetrics = state.skillMetrics && typeof state.skillMetrics === 'object' ? state.skillMetrics : {};
  const modeSolved = state.modeSolved && typeof state.modeSolved === 'object' ? state.modeSolved : {};
  const clearedStages = state.clearedStages && typeof state.clearedStages === 'object' ? state.clearedStages : {};
  const recentSessions = Array.isArray(state.recentSessions) ? state.recentSessions : [];

  const totalSolved = Math.max(0, Number(state.totalSolved) || 0);
  const totalCorrect = Math.max(0, Math.min(totalSolved, Number(state.totalCorrect) || 0));
  const globalAccPct = totalSolved > 0 ? Math.round((totalCorrect / totalSolved) * 100) : 0;

  const wrongByMode = new Map();
  let severeWrongCount = 0;
  for (const w of wrongBook) {
    const mId = w?.mode || 'mcq';
    const prev = wrongByMode.get(mId) || { count: 0, totalMistakes: 0 };
    const mistakes = Math.max(1, Number(w?.count) || 1);
    if (mistakes >= 2) severeWrongCount += 1;
    wrongByMode.set(mId, { count: prev.count + 1, totalMistakes: prev.totalMistakes + mistakes });
  }

  const skills = EXERCISE_MODES.map((m) => {
    const sm = skillMetrics[m.id] || {};
    const legacySolved = Math.max(0, Number(modeSolved[m.id]) || 0);
    const wrongInfo = wrongByMode.get(m.id) || { count: 0, totalMistakes: 0 };
    const rawAttempts = Math.max(0, Number(sm.attempts) || 0);
    const rawCorrect = Math.max(0, Number(sm.correct) || 0);

    // Gracefully bridge legacy accounts that only stored modeSolved + wrongBook
    const effectiveCorrect = Math.max(rawCorrect, legacySolved);
    const effectiveAttempts = Math.max(rawAttempts, effectiveCorrect + wrongInfo.totalMistakes);

    // Bayesian smoothed accuracy (prior: 2.4 / 4.0 = 60% so low samples don't explode to 100%)
    const priorCorrect = 2.4;
    const priorTotal = 4.0;
    const bayesianAccPct = Math.round(((effectiveCorrect + priorCorrect) / (effectiveAttempts + priorTotal)) * 100);
    const rawAccPct = effectiveAttempts > 0 ? Math.round((effectiveCorrect / effectiveAttempts) * 100) : 0;

    // Recent momentum from last 12 samples
    const recentArr = Array.isArray(sm.recent) ? sm.recent.slice(-12) : [];
    const recentAccPct = recentArr.length >= 2
      ? Math.round((recentArr.reduce((s, v) => s + (v ? 1 : 0), 0) / recentArr.length) * 100)
      : bayesianAccPct;

    // Practice depth factor (reaches 100 around 35 solved items in this mode)
    const volumeScore = Math.round((1 - Math.exp(-effectiveCorrect / 14)) * 100);

    // Speed fluency factor
    const timedCount = Math.max(0, Number(sm.timedCount) || 0);
    const avgSec = timedCount > 0 ? Math.round(((Number(sm.totalSec) || 0) / timedCount) * 10) / 10 : 0;
    const fluencyBonus =
      avgSec <= 0 ? 0 :
      avgSec <= 5.5 ? 7 :
      avgSec <= 9.5 ? 3 :
      avgSec <= 15 ? 0 : -5;

    // Ebbinghaus retention decay if practiced earlier but neglected for 3+ days
    const lastAt = Number(sm.lastAt) || 0;
    const daysIdle = lastAt > 0 ? Math.max(0, (nowMs - lastAt) / ONE_DAY_MS) : 0;
    const retentionDecay = lastAt > 0 && daysIdle > 3 ? Math.min(12, Math.round((daysIdle - 3) * 1.8)) : 0;
    const needsRefresh = lastAt > 0 && daysIdle >= 4 && effectiveCorrect > 0;

    // Wrong-book error drag
    const errorPenalty = Math.min(20, wrongInfo.count * 3 + Math.max(0, wrongInfo.totalMistakes - wrongInfo.count) * 2);

    const rawMastery =
      bayesianAccPct * 0.44 +
      recentAccPct * 0.28 +
      volumeScore * 0.28 +
      fluencyBonus -
      retentionDecay -
      errorPenalty;

    const mastery = clamp(Math.round(rawMastery), 8, 100);
    const gradeMeta = getMasteryGrade(mastery);
    const enabled = !(arenaPolicy?.enabledModes && arenaPolicy.enabledModes[m.id] === false);

    return {
      id: m.id,
      name: m.name,
      shortName: m.shortName,
      emoji: m.emoji,
      gradient: m.gradient,
      enabled,
      mastery,
      ...gradeMeta,
      bayesianAccPct,
      rawAccPct,
      recentAccPct,
      attempts: effectiveAttempts,
      correct: effectiveCorrect,
      solved: legacySolved,
      avgSec,
      wrongCount: wrongInfo.count,
      wrongMistakes: wrongInfo.totalMistakes,
      daysIdle: Math.round(daysIdle * 10) / 10,
      needsRefresh
    };
  });

  const enabledSkills = skills.filter((s) => s.enabled);
  const rankingPool = enabledSkills.length > 0 ? enabledSkills : skills;
  const sortedAsc = [...rankingPool].sort(
    (a, b) => a.mastery - b.mastery || b.wrongMistakes - a.wrongMistakes || a.attempts - b.attempts
  );
  const sortedDesc = [...rankingPool].sort((a, b) => b.mastery - a.mastery || b.correct - a.correct);

  const weakestSkill = sortedAsc[0];
  const secondWeakestSkill = sortedAsc[1] || sortedAsc[0];
  const strongestSkill = sortedDesc[0];
  const avgMastery = Math.round(rankingPool.reduce((s, k) => s + k.mastery, 0) / Math.max(1, rankingPool.length));

  // Campaign & progression stats
  let stagesCleared = 0;
  let totalCampaignStars = 0;
  for (const rec of Object.values(clearedStages)) {
    if (rec?.passed) {
      stagesCleared += 1;
      totalCampaignStars += clamp(Number(rec.stars) || 0, 0, 3);
    }
  }
  const highestTier = clamp(
    arenaPolicy?.unlockAllArenaStages
      ? TOTAL_TIERS
      : Math.max(Number(state.highestTier) || 1, Number(arenaPolicy?.unlockedMaxTier) || 1),
    1,
    TOTAL_TIERS
  );

  // Arena Elo / IQ Rating (1,000 -> 3,000)
  const masteryContrib = Math.round(avgMastery * 7.2); // up to 720
  const stageContrib = Math.round((stagesCleared / TOTAL_STAGES) * 580); // up to 580
  const starContrib = Math.round((totalCampaignStars / MAX_CAMPAIGN_STARS) * 240); // up to 240
  const volumeContrib = Math.min(240, Math.round(Math.sqrt(totalCorrect) * 7.5)); // up to 240
  const streakContrib = Math.min(140, Math.round((Number(state.bestStreak) || 0) * 4.5)); // up to 140
  const accBonus = totalSolved >= 8 ? Math.round((globalAccPct - 60) * 2) : 0; // -120..+80
  const elo = clamp(1000 + masteryContrib + stageContrib + starContrib + volumeContrib + streakContrib + accBonus, 950, 3000);
  const division = getEloDivision(elo);

  // EN vs ZH Balance Index
  const enAtt = Math.max(0, Number(state.langMetrics?.en?.attempts) || 0);
  const enCor = Math.max(0, Number(state.langMetrics?.en?.correct) || 0);
  const zhAtt = Math.max(0, Number(state.langMetrics?.zh?.attempts) || 0);
  const zhCor = Math.max(0, Number(state.langMetrics?.zh?.correct) || 0);
  const totalLangAtt = enAtt + zhAtt;
  const enSharePct = totalLangAtt > 0 ? Math.round((enAtt / totalLangAtt) * 100) : 50;
  const zhSharePct = totalLangAtt > 0 ? 100 - enSharePct : 50;
  const enAccPct = enAtt > 0 ? Math.round((enCor / enAtt) * 100) : globalAccPct;
  const zhAccPct = zhAtt > 0 ? Math.round((zhCor / zhAtt) * 100) : globalAccPct;
  let balanceLabel = 'Cân bằng Song Ngữ Anh–Trung';
  let recommendedLangFilter = state.langFilter || 'both';
  if (totalLangAtt >= 6) {
    if (enSharePct >= 70 || (zhAccPct + 12 < enAccPct && zhAtt >= 3)) {
      balanceLabel = 'Tiếng Trung đang ít hơn — nên bổ sung HSK';
      recommendedLangFilter = 'zh';
    } else if (zhSharePct >= 70 || (enAccPct + 12 < zhAccPct && enAtt >= 3)) {
      balanceLabel = 'Tiếng Anh đang ít hơn — nên cân bằng lại';
      recommendedLangFilter = 'en';
    }
  }

  // Recent 5 sessions momentum -> Flow Zone Tier & Recommended Pace
  const last5 = recentSessions.slice(-5);
  const recentSessionAcc = last5.length > 0
    ? Math.round(last5.reduce((s, r) => s + (Number(r.pct) || 0), 0) / last5.length)
    : globalAccPct || 75;
  const timedRecent = last5.filter((r) => Number(r.avgSec) > 0);
  const recentAvgSec = timedRecent.length > 0
    ? Math.round((timedRecent.reduce((s, r) => s + Number(r.avgSec), 0) / timedRecent.length) * 10) / 10
    : 0;

  let optimalTier = highestTier;
  let recommendedPaceId = 'normal';
  let flowZoneLabel = '🎯 Vùng Tăng Trưởng Chuẩn (Flow Zone)';

  if (recentSessionAcc >= 90 && (recentAvgSec === 0 || recentAvgSec <= 8.5) && totalSolved >= 10) {
    optimalTier = highestTier;
    recommendedPaceId = 'turbo';
    flowZoneLabel = '🔥 Đỉnh Cao Phản Xạ — Sẵn sàng tốc độ Siêu Tốc!';
  } else if (recentSessionAcc < 68 || severeWrongCount >= 3) {
    optimalTier = Math.max(1, highestTier - 1);
    recommendedPaceId = 'chill';
    flowZoneLabel = '🛡️ Vùng Củng Cố Nền Tảng — Ưu tiên độ chính xác!';
  } else if (totalSolved < 10) {
    optimalTier = Math.min(highestTier, 2);
    recommendedPaceId = 'chill';
    flowZoneLabel = '🌱 Vùng Khởi Động Thông Minh — Xây chuỗi tự tin!';
  }

  // Score all 8 Super 3D Games by cognitive skill match against learner's weakest 2 skills
  const weakIds = [weakestSkill?.id, secondWeakestSkill?.id].filter(Boolean);
  const gameRecommendations = BRAIN_GAMES.map((g) => {
    const aff = GAME_SKILL_AFFINITY[g.id] || { skills: ['mcq'], focusLabel: g.desc, intensity: 'medium' };
    const hitsPrimary = weakestSkill && aff.skills.includes(weakestSkill.id);
    const hitsSecondary = secondWeakestSkill && aff.skills.includes(secondWeakestSkill.id);
    const primaryRank = weakestSkill ? aff.skills.indexOf(weakestSkill.id) : -1;
    let score = 58;
    if (hitsPrimary) score += primaryRank === 0 ? 30 : 20;
    if (hitsSecondary && secondWeakestSkill.id !== weakestSkill.id) score += 12;
    if (recommendedPaceId === 'chill' && aff.intensity === 'calm') score += 6;
    if (recommendedPaceId === 'turbo' && aff.intensity === 'high') score += 6;
    score = clamp(score, 50, 99);

    const matchedSkills = aff.skills
      .map((sid) => skills.find((s) => s.id === sid))
      .filter(Boolean);
    const matchReason = hitsPrimary
      ? `Rèn trực tiếp kỹ năng yếu nhất: ${weakestSkill.emoji} ${weakestSkill.shortName} (${weakestSkill.mastery}%)`
      : aff.focusLabel;

    return {
      gameId: g.id,
      name: g.name,
      shortName: g.shortName,
      emoji: g.emoji,
      matchScore: score,
      hitsPrimary: Boolean(hitsPrimary),
      matchReason,
      focusLabel: aff.focusLabel,
      matchedSkills
    };
  }).sort((a, b) => b.matchScore - a.matchScore);

  const topGame = gameRecommendations[0] || null;
  const gameMatchById = Object.fromEntries(
    gameRecommendations.map((gr, idx) => [gr.gameId, { ...gr, isTopMatch: idx < 2 }])
  );

  return {
    elo,
    division,
    avgMastery,
    globalAccPct,
    totalSolved,
    totalCorrect,
    stagesCleared,
    totalCampaignStars,
    highestTier,
    wrongCount: wrongBook.length,
    severeWrongCount,
    skills,
    skillsById: Object.fromEntries(skills.map((s) => [s.id, s])),
    weakestSkill,
    secondWeakestSkill,
    strongestSkill,
    langBalance: {
      enAttempts: enAtt,
      zhAttempts: zhAtt,
      enSharePct,
      zhSharePct,
      enAccPct,
      zhAccPct,
      balanceLabel,
      recommendedLangFilter
    },
    flowZone: {
      optimalTier,
      recommendedPaceId,
      recentSessionAcc,
      recentAvgSec,
      flowZoneLabel
    },
    gameRecommendations,
    gameMatchById,
    topGame
  };
}

/**
 * Computes readiness score (0-100%) for any specific Campaign 300 stage blueprint.
 */
export function computeStageReadiness(profile, tier, stage) {
  const bp = getCampaignStageBlueprint(tier, stage);
  const skill = profile?.skillsById?.[bp.modeId] || profile?.weakestSkill;
  const modeMastery = skill?.mastery ?? 55;
  const modeWrong = skill?.wrongCount ?? 0;
  const accBase = profile?.totalSolved > 0 ? profile.globalAccPct : 72;

  const bossDifficultyPenalty = bp.isRealmBoss ? 14 : bp.isChapterBoss ? 8 : bp.isMiniBoss ? 4 : 0;
  const tierPressure = Math.max(0, (tier - (profile?.flowZone?.optimalTier || 1)) * 7);
  const wrongDrag = Math.min(15, modeWrong * 3);

  const score = clamp(
    Math.round(modeMastery * 0.56 + accBase * 0.44 - bossDifficultyPenalty - tierPressure - wrongDrag + 6),
    18,
    99
  );

  let level = 'ready';
  let label = '🟢 Sẵn sàng chinh phục';
  let badgeCls = 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200';
  let tip = `Kỹ năng ${bp.modeEmoji} ${bp.modeLabel} đang ở mức ${modeMastery}% — tự tin vào ải ngay!`;

  if (score < 58) {
    level = 'warmup';
    label = '🟠 Nên khởi động trước';
    badgeCls = 'bg-orange-500/20 border-orange-400/50 text-orange-200';
    tip = `Ải này kiểm tra ${bp.modeEmoji} ${bp.modeLabel} (${modeMastery}%). Nên làm 1 phiên AI Thích Ứng trước khi đánh Boss!`;
  } else if (score < 76) {
    level = 'caution';
    label = '🟡 Đủ lực — tập trung cao';
    badgeCls = 'bg-amber-500/20 border-amber-400/50 text-amber-200';
    tip = `Cần đạt ≥ ${bp.passPct}% với ${bp.questionCount} câu ${bp.modeLabel}. Giữ chuỗi đúng để bứt tốc!`;
  }

  return {
    stageBlueprint: bp,
    score,
    level,
    label,
    badgeCls,
    tip,
    skillMastery: modeMastery
  };
}

/**
 * Produces the complete AI Master Plan: 1 Primary Highest-Leverage Mission + 2 Tactical Alternatives.
 */
export function computeArenaMasterPlan(arenaState = {}, arenaPolicy = null, nextRecommendedStage = null, nowMs = Date.now()) {
  const profile = computeCognitiveSkillProfile(arenaState, arenaPolicy, nowMs);
  const fTier = nextRecommendedStage?.tierMeta?.tier || profile.highestTier || 1;
  const fStage = nextRecommendedStage?.stage || 1;
  const stageReadiness = computeStageReadiness(profile, fTier, fStage);
  const frontierBp = stageReadiness.stageBlueprint;

  const candidates = [];

  // 1. Overdue / Severe Wrong-Book Rescue (SRS highest retention ROI)
  if (profile.wrongCount >= 3) {
    const urgency = profile.wrongCount >= 6 || profile.severeWrongCount >= 2 ? 96 : 82;
    candidates.push({
      id: 'wrong_book_rescue',
      priority: urgency,
      actionType: 'wrong_book',
      badge: '🧠 ƯU TIÊN SRS • GỠ LỖI NGAY',
      title: `Diệt gọn ${Math.min(10, profile.wrongCount)} câu sai trong Sổ Tay`,
      reason:
        profile.severeWrongCount > 0
          ? `Có ${profile.severeWrongCount} câu từng sai lặp lại — ôn ngay bây giờ giúp nhớ dài hạn gấp 3×!`
          : `Đang có ${profile.wrongCount} câu lỗi cũ — trả lời đúng sẽ tự động xóa khỏi Sổ Sai & tăng Elo!`,
      ctaLabel: `📓 Ôn Ngay ${Math.min(10, profile.wrongCount)} Câu Sai`,
      estimatedMinutes: '2–3 phút',
      expectedGain: '+15–28 Elo • Xóa lỗi cũ',
      payload: { count: Math.min(10, profile.wrongCount) }
    });
  }

  // 2. Frontier Campaign 300 Push
  candidates.push({
    id: 'campaign_frontier',
    priority: stageReadiness.score >= 72 ? 91 : 74,
    actionType: 'campaign_stage',
    badge: frontierBp.isRealmBoss
      ? `👑 BOSS ĐẠI CÕI #${frontierBp.globalNumber}/300`
      : frontierBp.isBoss
        ? `⚔️ BOSS #${frontierBp.globalNumber}/300`
        : `🗺️ ẢI TIẾN ĐỘ #${frontierBp.globalNumber}/300`,
    title: `Chinh phục Ải #${frontierBp.globalNumber}: ${frontierBp.title}`,
    reason: `Độ sẵn sàng AI: ${stageReadiness.score}% • Dạng ${frontierBp.modeEmoji} ${frontierBp.modeLabel} • Thưởng +${frontierBp.xpBonus} XP & +${frontierBp.coinsBonus}🪙.`,
    ctaLabel: `⚔️ Vào Ải #${frontierBp.globalNumber} Ngay`,
    estimatedMinutes: '3–4 phút',
    expectedGain: `+${frontierBp.xpBonus} XP • Mở Ải #${Math.min(300, frontierBp.globalNumber + 1)}`,
    payload: { tier: fTier, stage: fStage }
  });

  // 3. Adaptive Smart AI Session (always top quality blended drill)
  const weak = profile.weakestSkill;
  candidates.push({
    id: 'adaptive_smart',
    priority: weak && weak.mastery < 60 ? 89 : 84,
    actionType: 'adaptive_smart',
    badge: '🤖 PHIÊN AI THÍCH ỨNG THÔNG MINH',
    title: weak
      ? `Bứt phá ${weak.emoji} ${weak.shortName} (${weak.mastery}%) + Trộn Thông Minh`
      : 'Phiên Luyện Thích Ứng 6 Kỹ Năng Cân Bằng',
    reason: `AI tự pha trộn Lỗi Cũ (SRS) + 2 Kỹ năng yếu nhất ở Cấp ${profile.flowZone.optimalTier} theo đường cong tăng dần độ khó!`,
    ctaLabel: '🧠 Khởi Động Phiên AI (10 Câu)',
    estimatedMinutes: '3 phút',
    expectedGain: '+18–35 Elo • Cân bằng 6 kỹ năng',
    payload: { tier: profile.flowZone.optimalTier, count: 10, paceId: profile.flowZone.recommendedPaceId }
  });

  // 4. Top-Matched Super 3D Game aligned to learner's weakest skill
  if (profile.topGame) {
    candidates.push({
      id: `game_${profile.topGame.gameId}`,
      priority: 76,
      actionType: 'game_3d',
      badge: `🎮 SIÊU GAME 3D HỢP NHẤT (${profile.topGame.matchScore}%)`,
      title: `Chơi ${profile.topGame.emoji} ${profile.topGame.name}`,
      reason: profile.topGame.matchReason,
      ctaLabel: `▶ Vào ${profile.topGame.shortName}`,
      estimatedMinutes: '4–5 phút',
      expectedGain: 'Tăng XP + Leo 100 Cấp Game',
      payload: { gameId: profile.topGame.gameId }
    });
  }

  candidates.sort((a, b) => b.priority - a.priority);
  const primaryMission = candidates[0];
  const secondaryMissions = candidates.slice(1, 3);

  const coachSummary =
    profile.totalSolved === 0
      ? `Chào mừng tân binh! Bắt đầu từ Ải #${frontierBp.globalNumber} hoặc Phiên AI Thích Ứng để AI đo chỉ số 6 kỹ năng Song Ngữ của bạn.`
      : `${profile.division.emoji} ${profile.division.name} (Elo ${profile.elo}) • Điểm mạnh: ${profile.strongestSkill.emoji} ${profile.strongestSkill.shortName} (${profile.strongestSkill.mastery}%) • Nên đẩy mạnh: ${profile.weakestSkill.emoji} ${profile.weakestSkill.shortName} (${profile.weakestSkill.mastery}%).`;

  return {
    profile,
    stageReadiness,
    primaryMission,
    secondaryMissions,
    coachSummary
  };
}

/**
 * Composes an intelligent, zero-duplicate, confidence-ramped exercise batch:
 *  - Up to 25% SRS Wrong-Book rescue items
 *  - ~45% Weakest-2 skills targeted unseen drills at Flow-Zone optimalTier
 *  - ~30% Stretch Universal +2,000 / upper-tier challenge items
 * Ordered along a pedagogical Confidence Ramp: Warm-up -> Core Target/SRS -> Stretch Finisher!
 */
export function buildAdaptiveSmartBatch({
  arenaState = {},
  arenaPolicy = null,
  langFilter = 'both',
  count = 10,
  targetTier = null,
  sessionSalt = Date.now()
} = {}) {
  const safeCount = clamp(Math.floor(Number(count) || 10), 4, 25);
  const profile = computeCognitiveSkillProfile(arenaState, arenaPolicy);
  const optimalTier = clamp(Number(targetTier) || profile.flowZone.optimalTier || 1, 1, profile.highestTier);
  const stretchTier = clamp(optimalTier + 1, 1, profile.highestTier);
  const effectiveLang = ['both', 'en', 'zh'].includes(langFilter) ? langFilter : (arenaState?.langFilter || 'both');

  const usedTerms = new Set();
  const usedIds = new Set();

  const tryPush = (arr, item, tag, bucketWeight) => {
    if (!item || !item.prompt || !item.answerDisplay) return false;
    const termKey = `${item.lang || 'en'}:${String(item.term || item.prompt || '').trim().toLowerCase()}`;
    const idKey = String(item.exerciseId || termKey);
    if (usedIds.has(idKey) || usedTerms.has(termKey)) return false;
    usedIds.add(idKey);
    usedTerms.add(termKey);
    arr.push({
      ...item,
      _adaptiveTag: tag,
      _adaptiveWeight: bucketWeight
    });
    return true;
  };

  // 1. Spaced-Repetition Wrong-Book Slice (up to 25%, max 3)
  const wrongTarget = Math.min(3, Math.floor(safeCount * 0.25));
  const wrongSlice = [];
  const rawWrong = Array.isArray(arenaState?.wrongBook) ? arenaState.wrongBook : [];
  if (wrongTarget > 0 && rawWrong.length > 0) {
    const langMatchedWrong =
      effectiveLang === 'both'
        ? rawWrong
        : rawWrong.filter((w) => !w.lang || w.lang === effectiveLang);
    const builtWrong = buildWrongBookBatch(langMatchedWrong.length ? langMatchedWrong : rawWrong, wrongTarget * 2, sessionSalt + 17);
    for (const ex of builtWrong) {
      if (wrongSlice.length >= wrongTarget) break;
      tryPush(wrongSlice, ex, '🧠 Ôn Lỗi Cũ (SRS)', 2);
    }
  }

  // 2. Weakest-2 Skills Targeted Slice (~45% of remaining)
  const remainingAfterWrong = safeCount - wrongSlice.length;
  const weakTarget = Math.max(2, Math.round(remainingAfterWrong * 0.6));
  const weakModes = [profile.weakestSkill?.id, profile.secondWeakestSkill?.id].filter(Boolean);
  const fallbackModes = EXERCISE_MODES.map((m) => m.id);
  const weakSlice = [];

  for (let i = 0; i < weakModes.length && weakSlice.length < weakTarget; i += 1) {
    const mId = weakModes[i];
    const wantForThis = i === 0 ? Math.ceil(weakTarget * 0.6) : weakTarget - weakSlice.length;
    const seenIds = arenaState?.seenByMode?.[mId] || [];
    const batch = getNextUniqueExerciseBatch({
      mode: mId,
      langFilter: effectiveLang,
      tier: optimalTier,
      count: wantForThis + 3,
      seenIds: [...seenIds, ...usedIds],
      sessionSalt: sessionSalt + (i + 1) * 211,
      sourceBucket: `mode_${mId}`
    });
    for (const ex of batch) {
      if (weakSlice.length >= weakTarget) break;
      tryPush(weakSlice, ex, `🎯 Luyện ${profile.skillsById[mId]?.shortName || 'Kỹ Năng Yếu'}`, 1);
    }
  }

  // 3. Stretch / Real-World Communication & Academic Slice (remainder)
  const stretchNeeded = Math.max(0, safeCount - wrongSlice.length - weakSlice.length);
  const stretchSlice = [];
  if (stretchNeeded > 0) {
    const allSeenU = [];
    Object.values(arenaState?.seenByMode || {}).forEach((list) => {
      if (Array.isArray(list)) {
        for (const id of list) {
          if (String(id).startsWith('u2000:')) allSeenU.push(id);
        }
      }
    });
    const univBatch = getUniversal2000Batch({
      bucketId: 'all',
      mode: 'mixed',
      langFilter: effectiveLang,
      tier: stretchTier,
      count: stretchNeeded + 4,
      seenIds: [...allSeenU, ...usedIds],
      sessionSalt: sessionSalt + 733
    });
    for (const ex of univBatch) {
      if (stretchSlice.length >= stretchNeeded) break;
      tryPush(stretchSlice, ex, '🚀 Bứt Phá Thực Chiến', 3);
    }
  }

  // Safety fill if any pool had duplicates
  let fillAttempt = 0;
  while (wrongSlice.length + weakSlice.length + stretchSlice.length < safeCount && fillAttempt < 6) {
    const mId = fallbackModes[(fillAttempt + Math.floor(sessionSalt % 6)) % fallbackModes.length];
    const extra = getNextUniqueExerciseBatch({
      mode: mId,
      langFilter: effectiveLang,
      tier: optimalTier,
      count: 4,
      seenIds: [...usedIds],
      sessionSalt: sessionSalt + 991 + fillAttempt * 53
    });
    for (const ex of extra) {
      if (wrongSlice.length + weakSlice.length + stretchSlice.length >= safeCount) break;
      tryPush(weakSlice, ex, '✨ Cân Bằng Đa Kỹ Năng', 1);
    }
    fillAttempt += 1;
  }

  // Confidence-Ramp Ordering:
  // [Warm-up from weak/core (first 2)] -> [Interleaved SRS Wrong + Core Target] -> [Stretch Finishers (last 2)]
  const warmups = weakSlice.splice(0, Math.min(2, weakSlice.length));
  const finishers = stretchSlice.splice(0, Math.min(2, stretchSlice.length));
  const middle = [];
  const maxMid = Math.max(wrongSlice.length, weakSlice.length, stretchSlice.length);
  for (let i = 0; i < maxMid; i += 1) {
    if (wrongSlice[i]) middle.push(wrongSlice[i]);
    if (weakSlice[i]) middle.push(weakSlice[i]);
    if (stretchSlice[i]) middle.push(stretchSlice[i]);
  }
  const exercises = [...warmups, ...middle, ...finishers].slice(0, safeCount);

  return {
    exercises,
    planSummary: {
      optimalTier,
      stretchTier,
      paceId: profile.flowZone.recommendedPaceId,
      targetModes: weakModes,
      wrongCount: wrongSlice.length,
      weakCount: warmups.length + weakSlice.length,
      stretchCount: finishers.length + stretchSlice.length,
      flowZoneLabel: profile.flowZone.flowZoneLabel,
      elo: profile.elo
    }
  };
}

/**
 * Analyzes a completed exercise session to render a pro-grade Cognitive Diagnostic Report.
 */
export function analyzeSessionCognitiveReport({
  history = [],
  correctCount = 0,
  solvedCount = 0,
  bestStreak = 0,
  avgElapsedSec = 0,
  tier = 1,
  stagePassed = false
} = {}) {
  const safeSolved = Math.max(0, Number(solvedCount) || history.length || 0);
  const safeCorrect = Math.max(0, Math.min(safeSolved, Number(correctCount) || 0));
  const pct = safeSolved > 0 ? Math.round((safeCorrect / safeSolved) * 100) : 0;
  const avgSec = Number(avgElapsedSec) > 0
    ? Math.round(Number(avgElapsedSec) * 10) / 10
    : history.length > 0
      ? Math.round((history.reduce((s, h) => s + (Number(h?.elapsedSec) || 0), 0) / history.length) * 10) / 10
      : 0;

  // Speed Fluency Score (0-100)
  const speedPart = avgSec <= 0 ? 75 : clamp(Math.round(112 - avgSec * 5.2), 25, 100);
  const fluencyScore = clamp(Math.round(pct * 0.65 + speedPart * 0.35), 10, 100);
  const fluencyLabel =
    fluencyScore >= 88
      ? '⚡ Phản xạ thần tốc'
      : fluencyScore >= 74
        ? '✨ Nhịp độ chuẩn xác'
        : fluencyScore >= 58
          ? '🧠 Tư duy chắc chắn'
          : '🐢 Nên luyện thêm phản xạ';

  // Per-Language, Per-Mode & Weakest POS/Grammar Pattern in this session
  const enStats = { solved: 0, correct: 0 };
  const zhStats = { solved: 0, correct: 0 };
  const modeMap = new Map();
  const missedPosMap = new Map();

  for (const h of history) {
    const ex = h?.exercise || {};
    const ok = Boolean(h?.isCorrect);
    if (ex.lang === 'zh') {
      zhStats.solved += 1;
      if (ok) zhStats.correct += 1;
    } else {
      enStats.solved += 1;
      if (ok) enStats.correct += 1;
    }
    const mId = ex.mode || 'mcq';
    const curM = modeMap.get(mId) || { modeId: mId, solved: 0, correct: 0 };
    curM.solved += 1;
    if (ok) curM.correct += 1;
    modeMap.set(mId, curM);

    if (!ok) {
      const posLabel = String(ex.pos || ex.grammarPatternName || 'Từ vựng cốt lõi').trim();
      missedPosMap.set(posLabel, (missedPosMap.get(posLabel) || 0) + 1);
    }
  }

  let weakestModeInSession = null;
  for (const entry of modeMap.values()) {
    const mPct = Math.round((entry.correct / Math.max(1, entry.solved)) * 100);
    const enriched = { ...entry, pct: mPct, meta: EXERCISE_MODES.find((m) => m.id === entry.modeId) || null };
    if (!weakestModeInSession || enriched.pct < weakestModeInSession.pct) {
      weakestModeInSession = enriched;
    }
  }

  let weakestPattern = '';
  let maxPatternMiss = 0;
  for (const [pat, cnt] of missedPosMap.entries()) {
    if (cnt > maxPatternMiss) {
      maxPatternMiss = cnt;
      weakestPattern = pat;
    }
  }

  // Estimated Elo delta for motivational feedback
  const rawDelta = Math.round((pct - 62) * 0.6 + bestStreak * 1.4 + (stagePassed ? 8 : 0) + (tier >= 5 ? 4 : 0));
  const eloDelta = safeSolved < 2 ? 0 : clamp(rawDelta, -12, 48);

  let nextAdvice = 'Phong độ cực đỉnh! Tăng độ khó thêm 1 cấp hoặc bật tốc độ Phản Xạ 20s để bứt phá Elo!';
  if (pct < 65) {
    nextAdvice = weakestPattern
      ? `Tập trung ôn lại nhóm "${weakestPattern}" và bấm "Ôn Ngay Câu Sai" để khóa chặt trí nhớ!`
      : 'Bấm "Ôn Ngay Câu Sai" ở chế độ Thư Giãn để nắm chắc cấu trúc trước khi tiến cấp!';
  } else if (pct < 85) {
    nextAdvice = weakestModeInSession?.meta
      ? `Độ chính xác khá tốt! Luyện thêm 1 lượt ${weakestModeInSession.meta.emoji} ${weakestModeInSession.meta.shortName} để đạt chuẩn S+!`
      : 'Rất chắc tay! Thêm một chuỗi đúng liên tiếp nữa là đạt chuẩn S!';
  } else if (avgSec > 11) {
    nextAdvice = 'Độ chính xác rất cao! Thử chế độ Phản Xạ (20s) để rút tốc độ xuống dưới 7s/câu!';
  }

  return {
    pct,
    avgSec,
    fluencyScore,
    fluencyLabel,
    eloDelta,
    enStats: { ...enStats, pct: enStats.solved > 0 ? Math.round((enStats.correct / enStats.solved) * 100) : null },
    zhStats: { ...zhStats, pct: zhStats.solved > 0 ? Math.round((zhStats.correct / zhStats.solved) * 100) : null },
    weakestModeInSession,
    weakestPattern,
    nextAdvice
  };
}
