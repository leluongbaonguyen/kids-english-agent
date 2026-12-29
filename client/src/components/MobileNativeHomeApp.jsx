import { useState, useMemo, useEffect, useCallback } from 'react';
import {
  Play,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Gift,
  BookOpen,
  Languages,
  Map as MapIcon,
  Trophy,
  Stethoscope,
  Bot,
  Search,
  LayoutGrid,
  ChevronDown,
  ChevronUp,
  Smartphone,
  Calendar,
  Flame,
  Star,
  Droplets,
  ShieldCheck,
  MapPin
} from 'lucide-react';
import { ThemeMascotArt, useActiveLayoutMotif } from './ThemeMascotArt.jsx';
import { DailyHomeworkReminderBanner } from './DailyHomeworkStudioModal.jsx';
import { Mascot50ShowcaseStrip } from './Mascot50GalleryModal.jsx';
import { NewYear2027GreetingCard } from './NewYear2027FestiveLayer.jsx';
import { QuickNoteShortcutButton, openQuickNoteAppShortcut } from './QuickNoteAppShortcut.jsx';
import StageDedicatedHomeWorkspace from './StageDedicatedHomeWorkspace.jsx';
import {
  RESTRUCTURED_COURSE_TRACKS,
  LOGICAL_VOCAB_TOPICS,
  getLogicalTopicForItem
} from '../constants/courseCurriculum.js';
import {
  loadLocalRoadmapState,
  buildIndexedVocabMetrics,
  buildHskMultiMetricRoadmap,
  computeLearnerDiagnosticPlacement,
  buildTodayGuidedStudyLoop,
  jumpToEnglishRoadmapTarget,
  jumpToChineseRoadmapTarget
} from '../services/roadmapService.js';
import {
  getMistakeNotebookActiveTotal,
  openGlobalMistakeNotebook
} from '../services/mistakeNotebookService.js';
import { openAiCopilot } from '../services/aiCoachHub.js';
import {
  getMobileAppRuntimeState,
  subscribeMobileAppRuntime,
  triggerNativePwaInstall
} from '../services/mobileZoomLockEngine.js';
import {
  getLocalSubscriptionState,
  subscribeSubscriptionState,
  openSubscriptionUpgradeModal,
  getTierMeta
} from '../services/subscriptionTierEngine.js';
import { useLearnerStageAccess } from '../services/learnerStageEngine.js';

/**
 * MobileNativeHomeApp — Purpose-Built Standalone Mobile Learning App Home (<768px)
 *
 * Completely distinct from the Desktop Web Hub:
 *  - Modeled on best-in-class mobile language apps (Duolingo + HelloChinese + Speak)
 *  - Minimalist, super-cute pastel-cosmic Kawaii aesthetic synced with active Theme & Ruyi Clouds
 *  - Strictly core learning loop front-and-center:
 *      1. Cute Mascot Greeting + Live CEFR/HSK Placement + Single Juicy "Học Tiếp" Primary CTA
 *      2. Horizontal Swipeable 4-Step Today Guided Study Loop
 *      3. Strictly Even 2x2 Core Pillars Bento Grid (Anh 3D, Trung HSK, Lộ Trình, Đấu Trường)
 *      4. 4-Icon Quick Utility Strip (Đề Thi, Từ Điển, Chữa Lỗi AI, Gia Sư AI)
 *      5. Collapsible Daily Quests + 1-Tap Full App Hub & Native Install Pill
 *  - 100% live-synced with Desktop Web & Cloudflare SQLite Vault.
 */
export default function MobileNativeHomeApp({
  vocabDatabase = [],
  masteredCards = new Set(),
  masteredEnCount = 0,
  masteredZhCount = 0,
  enPct = 0,
  zhPct = 0,
  effectiveStars = 0,
  effectiveStreak = 0,
  learnerShortName = 'Bạn nhỏ',
  liveSnap = null,
  attendanceInfo = null,
  dailyQuests = [],
  gardenAlert = null,
  canUseDailyPlanner = false,
  canAccessSystemOps = false,
  onDailyCheckIn,
  onClaimQuest,
  onNavigateTab,
  onOpenLongman,
  addToast
}) {
  const activeMotif = useActiveLayoutMotif();
  const [questsOpen, setQuestsOpen] = useState(false);
  const [examPickerOpen, setExamPickerOpen] = useState(false);
  const [iosGuideOpen, setIosGuideOpen] = useState(false);
  const [installDismissed, setInstallDismissed] = useState(false);
  const [pwaState, setPwaState] = useState(() => getMobileAppRuntimeState());
  const [subState, setSubState] = useState(() => getLocalSubscriptionState());
  const [roadmap] = useState(() => loadLocalRoadmapState());
  const stageAccess = useLearnerStageAccess();

  useEffect(() => subscribeMobileAppRuntime(setPwaState), []);
  useEffect(() => subscribeSubscriptionState(setSubState), []);
  const tierMeta = getTierMeta(subState?.tier || 'basic');
  const activeStageId = stageAccess.stage;
  const isStage1 = activeStageId === 'stage_1_kids';
  const isStage3 = activeStageId === 'stage_3_hs_uni';
  const isStage4 = activeStageId === 'stage_4_pro_abroad';

  const masteredEnSet = useMemo(() => {
    if (masteredCards instanceof Set && masteredCards.size > 0) return masteredCards;
    return new Set(liveSnap?.enMasteredIds || []);
  }, [masteredCards, liveSnap?.enMasteredIds]);

  const completedSet = useMemo(() => new Set(roadmap?.completedUnits || []), [roadmap]);

  const dynamicVocabCategories = useMemo(() => {
    const seen = new globalThis.Map();
    for (const item of vocabDatabase || []) {
      const id = item?.category;
      if (id && !seen.has(id)) {
        seen.set(id, { id, level: item.level || 'L1', name: item.categoryName || id });
      }
    }
    return Array.from(seen.values());
  }, [vocabDatabase]);

  const enEval = useMemo(
    () =>
      buildIndexedVocabMetrics({
        vocabDb: vocabDatabase,
        categories: dynamicVocabCategories,
        tracks: RESTRUCTURED_COURSE_TRACKS,
        topics: LOGICAL_VOCAB_TOPICS,
        getLogicalTopicForItem,
        masteredEnSet,
        completedSet
      }),
    [vocabDatabase, dynamicVocabCategories, masteredEnSet, completedSet]
  );

  const hskEval = useMemo(
    () =>
      buildHskMultiMetricRoadmap({
        zhDictDb: [],
        masteredZhIds: liveSnap?.zhMasteredIds || [],
        completedSet
      }),
    [liveSnap?.zhMasteredIds, completedSet]
  );

  const mistakeCount = useMemo(() => {
    try {
      return Number(getMistakeNotebookActiveTotal()) || 0;
    } catch {
      return 0;
    }
  }, [liveSnap]);

  const placement = useMemo(
    () =>
      computeLearnerDiagnosticPlacement({
        enEval,
        hskEval,
        roadmap,
        enRemaining: Math.max(0, (vocabDatabase.length || 1500) - enEval.totalEnMastered),
        zhRemaining: Math.max(0, 2329 - masteredZhCount)
      }),
    [enEval, hskEval, roadmap, vocabDatabase.length, masteredZhCount]
  );

  const dailyLoop = useMemo(
    () =>
      buildTodayGuidedStudyLoop({
        enEval,
        hskEval,
        roadmap,
        mistakeCount
      }),
    [enEval, hskEval, roadmap, mistakeCount]
  );

  const handleResumePrimary = useCallback(() => {
    const focus = roadmap?.focusLang || 'both';
    if (focus === 'zh') {
      const lv = hskEval.levels?.[hskEval.activeHskId]?.level || 1;
      jumpToChineseRoadmapTarget({ hskLevel: lv, section: 'curriculum_30' }, onNavigateTab);
      return;
    }
    if (enEval.nextRecommendedUnit) {
      jumpToEnglishRoadmapTarget(
        {
          level: enEval.nextRecommendedUnit.track.id,
          unitId: enEval.nextRecommendedUnit.unit.id
        },
        onNavigateTab
      );
      return;
    }
    onNavigateTab?.('flashcards');
  }, [roadmap?.focusLang, hskEval, enEval, onNavigateTab]);

  const handleLoopStep = useCallback(
    (step) => {
      if (!step) return;
      if (step.actionKind === 'mistake_clinic') {
        openGlobalMistakeNotebook({ tab: 'overview', source: 'all' });
        return;
      }
      if (step.actionKind === 'en_unit') {
        jumpToEnglishRoadmapTarget(step.payload || {}, onNavigateTab);
        return;
      }
      if (step.actionKind === 'zh_hsk') {
        jumpToChineseRoadmapTarget(step.payload || {}, onNavigateTab);
        return;
      }
      if (step.payload?.tab) onNavigateTab?.(step.payload.tab);
    },
    [onNavigateTab]
  );

  const handleInstallApp = async () => {
    const res = await triggerNativePwaInstall();
    if (res.ok) {
      addToast?.('📲 Đã cài đặt Kids Academy Pro thành App trên màn hình chính!', 'success');
    } else if (res.reason === 'ios_manual_guide' || pwaState.isIos) {
      setIosGuideOpen((prev) => !prev);
    } else {
      addToast?.('📲 Mở menu trình duyệt (⋮) → chọn "Thêm vào màn hình chính" để dùng như App gốc!', 'info');
    }
  };

  const completedQuestsCount = dailyQuests.filter((q) => q.completed || q.claimed).length;
  const claimableCount = dailyQuests.filter((q) => q.completed && !q.claimed).length;
  const checkedInToday = Boolean(attendanceInfo?.checkedInToday);

  const primaryCtaLabel =
    roadmap?.focusLang === 'zh'
      ? `Học Tiếp ${hskEval.activeHskId || 'HSK 1'}`
      : enEval.nextRecommendedUnit
        ? `Học Tiếp: ${enEval.nextRecommendedUnit.track.id} · ${enEval.nextRecommendedUnit.unit.name}`
        : 'Bắt Đầu Bài Học Hôm Nay';

  const activeHskLevelNum = hskEval.levels?.[hskEval.activeHskId]?.level || 1;

  return (
    <div
      data-mobile-native-home="true"
      className="mob-native-home w-full space-y-2.5 pb-2 select-none"
    >
      {/* 1. KAWAII MASCOT WELCOME & SINGLE PRIMARY "HỌC TIẾP" HERO CARD */}
      <section
        data-mobile-native-hero="true"
        className="mob-app-hero rounded-[22px] p-3.5 relative overflow-hidden space-y-3"
      >
        {/* Top Row: Cute Animated 2D Mascot (Adjustable ONLY by Admin/SystemOps — cleanly read-only for Students!) + Greeting + Check-in */}
        <div className="flex items-center gap-2.5">
          {canAccessSystemOps ? (
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('kids-open-mascot50-gallery'))}
              className="mob-mascot-squircle relative w-12 h-12 rounded-[16px] flex items-center justify-center shrink-0 cursor-pointer active:scale-95 transition-transform"
              title="Bấm chọn trong 50 Linh Vật 2D Động Cổ Tích & Vũ Trụ"
            >
              <ThemeMascotArt motifId={activeMotif.mascot50Id || activeMotif.id} size={42} />
              <span
                aria-hidden="true"
                className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-gradient-to-br from-pink-400 to-amber-300 text-[9px] flex items-center justify-center shadow ring-2 ring-[#120d29]"
              >
                ✨
              </span>
            </button>
          ) : (
            <div
              className="mob-mascot-squircle relative w-12 h-12 rounded-[16px] flex items-center justify-center shrink-0 select-none"
              title={activeMotif.mascotName}
            >
              <ThemeMascotArt motifId={activeMotif.mascot50Id || activeMotif.id} size={42} />
            </div>
          )}

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <h2
                data-preserve-size="true"
                className="text-[15px] font-black font-heading text-white leading-tight truncate"
              >
                Chào <span className="kids-luminous-name">{learnerShortName}</span> 🌸
              </h2>
              <button
                type="button"
                onClick={() => openSubscriptionUpgradeModal({ tier: subState?.tier === 'basic' ? 'advanced' : 'vip_pro' })}
                className="px-2 py-0.5 rounded-full text-[9.5px] font-black border border-pink-300/60 bg-pink-500/20 text-pink-100 cursor-pointer shrink-0"
              >
                {tierMeta.icon} {tierMeta.name}
              </button>
              {canAccessSystemOps && (
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new CustomEvent('kids-open-backdrop-studio'))}
                  className="px-2 py-0.5 rounded-full text-[9.5px] font-black border border-pink-300/45 bg-white/10 text-pink-100 cursor-pointer shrink-0"
                  title="Chọn 20 Bộ Nền & Hiệu Ứng"
                >
                  🎨 20 Nền
                </button>
              )}
            </div>
            <div className="mt-1 flex items-center gap-1.5 flex-wrap">
              <span className="mob-chip-soft inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black text-cyan-200 border border-cyan-300/35 bg-cyan-500/15">
                {placement.currentCefr} · {placement.currentHskLabel}
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] font-black text-amber-200 font-mono-code">
                <Flame className="w-3 h-3 text-orange-400 shrink-0" />
                {effectiveStreak}d
                <Star className="w-3 h-3 text-amber-300 fill-amber-300 ml-1 shrink-0" />
                {effectiveStars.toLocaleString('en-US')}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onDailyCheckIn}
            className={`shrink-0 px-2.5 py-1.5 rounded-2xl text-[10px] font-black border flex items-center gap-1 cursor-pointer active:scale-95 transition ${
              checkedInToday
                ? 'bg-emerald-500/20 border-emerald-400/45 text-emerald-200'
                : 'bg-gradient-to-r from-amber-300 to-pink-300 border-white/80 text-slate-950 shadow-sm'
            }`}
          >
            {checkedInToday ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>Đã điểm danh</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>Điểm danh</span>
              </>
            )}
          </button>
        </div>

        {/* Clean Dual-Language Mastery Capsule Bar */}
        <div className="grid grid-cols-2 gap-2">
          <div className="mob-mini-meter rounded-2xl px-2.5 py-1.5 bg-white/[0.06] border border-cyan-300/25">
            <div className="flex items-center justify-between text-[10px] font-black text-cyan-200 mb-1">
              <span>🇬🇧 Anh Ngữ</span>
              <span className="font-mono-code">{enPct}%</span>
            </div>
            <div className="h-1.5 rounded-full bg-slate-950/60 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-300 to-sky-400"
                style={{ width: `${Math.max(8, enPct)}%` }}
              />
            </div>
          </div>

          <div className="mob-mini-meter rounded-2xl px-2.5 py-1.5 bg-white/[0.06] border border-pink-300/25">
            <div className="flex items-center justify-between text-[10px] font-black text-pink-200 mb-1">
              <span>🇨🇳 Hoa Ngữ</span>
              <span className="font-mono-code">{zhPct}%</span>
            </div>
            <div className="h-1.5 rounded-full bg-slate-950/60 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-pink-400 to-amber-300"
                style={{ width: `${Math.max(8, zhPct)}%` }}
              />
            </div>
          </div>
        </div>

        {/* SINGLE DOMINANT TACTILE "HỌC TIẾP NGAY" PRIMARY CTA */}
        <button
          type="button"
          data-mobile-native-resume-cta="true"
          onClick={handleResumePrimary}
          className="mob-primary-cta w-full min-h-[46px] px-4 py-2.5 rounded-[18px] bg-gradient-to-r from-pink-300 via-fuchsia-300 to-cyan-300 text-slate-950 font-black text-[13px] border border-white/85 flex items-center justify-between gap-2 cursor-pointer active:scale-[0.98] transition shadow-[0_6px_20px_rgba(244,114,182,0.32)]"
        >
          <span className="flex items-center gap-2 min-w-0">
            <span className="w-7 h-7 rounded-full bg-slate-950/15 flex items-center justify-center shrink-0">
              <Play className="w-3.5 h-3.5 fill-slate-950 text-slate-950 ml-0.5" />
            </span>
            <span className="truncate">{primaryCtaLabel}</span>
          </span>
          <ArrowRight className="w-4 h-4 shrink-0" />
        </button>

        {/* Optional Slim 1-Line Garden Watering Alert */}
        {gardenAlert?.isMandatoryAlert && (
          <button
            type="button"
            onClick={() => {
              try { sessionStorage.setItem('kids_arena_auto_game', 'garden'); } catch {}
              onNavigateTab?.('super_arena');
            }}
            className="w-full px-3 py-1.5 rounded-2xl bg-amber-500/20 border border-amber-300/45 text-amber-100 text-[11px] font-black flex items-center justify-between gap-2 cursor-pointer active:scale-[0.98]"
          >
            <span className="flex items-center gap-1.5 truncate">
              <Droplets className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
              <span className="truncate">
                Tưới cây hôm nay ({gardenAlert.needsWaterCount} luống thiếu nước)
              </span>
            </span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0 text-amber-200" />
          </button>
        )}
      </section>

      {/* 1.4 NEW YEAR 2027 COUNTDOWN & LÌ XÌ (+ 50 Mascots Strip ONLY for Admin/SystemOps — hidden from students!) */}
      <NewYear2027GreetingCard compact addToast={addToast} />
      {canAccessSystemOps && <Mascot50ShowcaseStrip compact addToast={addToast} />}

      {/* 1.5 CONTINUOUS DAILY HOMEWORK REMINDER BANNER (SQLite 2,000 Exercises -> Teacher Grading) */}
      <DailyHomeworkReminderBanner compact />

      {/* 1.6 V132 DEDICATED 4-STAGE MOBILE LEARNING / WORKING SPACE */}
      <StageDedicatedHomeWorkspace
        compact
        onNavigateTab={onNavigateTab}
        addToast={addToast}
      />

      {/* 2. TODAY'S 4-STEP GUIDED MICRO-LOOP (HORIZONTAL SWIPEABLE KAWAII RAIL) */}
      <section data-mobile-native-loop="true" className="space-y-1.5">
        <div className="flex items-center justify-between px-1">
          <h3 data-preserve-size="true" className="text-[12px] font-black text-white flex items-center gap-1.5">
            <span>🎯</span>
            <span>Bài Học Hôm Nay</span>
          </h3>
          <button
            type="button"
            onClick={() => onNavigateTab?.('detailed_path')}
            className="text-[10.5px] font-black text-cyan-300 flex items-center gap-0.5 cursor-pointer"
          >
            <span>Lộ trình</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        <div className="mobile-chip-rail flex items-stretch gap-2 overflow-x-auto pb-1 snap-x snap-mandatory">
          {dailyLoop.map((step) => (
            <button
              key={step.id}
              type="button"
              onClick={() => handleLoopStep(step)}
              className="mob-loop-pill snap-start shrink-0 w-[148px] text-left rounded-[18px] p-2.5 border border-white/20 bg-white/[0.06] flex flex-col justify-between gap-1.5 cursor-pointer active:scale-95 transition"
            >
              <div className="flex items-center justify-between">
                <span className="w-7 h-7 rounded-xl bg-gradient-to-br from-pink-400/30 to-cyan-400/30 border border-white/25 text-sm flex items-center justify-center">
                  {step.icon}
                </span>
                <span className="text-[9.5px] font-black px-1.5 py-0.5 rounded-full bg-white/10 text-pink-200">
                  Bước {step.step}
                </span>
              </div>
              <div className="min-w-0">
                <div className="text-[11.5px] font-black text-white leading-snug line-clamp-1">
                  {step.title}
                </div>
                <div className="text-[10px] text-slate-300 line-clamp-1 mt-0.5">
                  {step.subtitle}
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 3. STRICTLY EVEN 2x2 CORE PILLARS BENTO GRID */}
      <section data-mobile-native-core-grid="true" className="space-y-1.5">
        <div className="flex items-center justify-between px-1">
          <h3 data-preserve-size="true" className="text-[12px] font-black text-white flex items-center gap-1.5">
            <span>✨</span>
            <span>Không Gian Học Chính</span>
          </h3>
          <span className="text-[10px] font-bold text-slate-300">
            {roadmap?.dailyWordGoal || 15} từ/ngày
          </span>
        </div>

        <div data-even-mobile="true" className="grid grid-cols-2 gap-2.5">
          {/* Core 1: English 3D */}
          <button
            type="button"
            onClick={() => jumpToEnglishRoadmapTarget({ level: enEval.activeCoreTrackId || 'L1' }, onNavigateTab)}
            className="mob-bento-card mob-bento-en text-left rounded-[20px] p-3 border border-cyan-300/35 flex flex-col justify-between gap-2.5 min-h-[106px] cursor-pointer active:scale-[0.97] transition"
          >
            <div className="flex items-center justify-between">
              <span className="w-10 h-10 rounded-[14px] bg-gradient-to-br from-cyan-400 to-sky-500 text-slate-950 flex items-center justify-center shadow">
                <BookOpen className="w-5 h-5" strokeWidth={2.4} />
              </span>
              <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-cyan-400/20 text-cyan-200 font-mono-code">
                {enPct}%
              </span>
            </div>
            <div>
              <div className="text-[13px] font-black text-white leading-tight">Tiếng Anh 3D</div>
              <div className="text-[10.5px] font-bold text-cyan-200/90 mt-0.5 truncate">
                {masteredEnCount} từ • {enEval.activeCoreTrackId || 'L1'}
              </div>
            </div>
          </button>

          {/* Core 2: Chinese HSK 1–9 */}
          <button
            type="button"
            onClick={() => jumpToChineseRoadmapTarget({ hskLevel: activeHskLevelNum, section: 'dictionary' }, onNavigateTab)}
            className="mob-bento-card mob-bento-zh text-left rounded-[20px] p-3 border border-pink-300/35 flex flex-col justify-between gap-2.5 min-h-[106px] cursor-pointer active:scale-[0.97] transition"
          >
            <div className="flex items-center justify-between">
              <span className="w-10 h-10 rounded-[14px] bg-gradient-to-br from-pink-400 to-rose-500 text-white flex items-center justify-center shadow">
                <Languages className="w-5 h-5" strokeWidth={2.4} />
              </span>
              <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-pink-400/20 text-pink-200 font-mono-code">
                {hskEval.activeHskId || 'HSK1'}
              </span>
            </div>
            <div>
              <div className="text-[13px] font-black text-white leading-tight">Tiếng Trung HSK</div>
              <div className="text-[10.5px] font-bold text-pink-200/90 mt-0.5 truncate">
                {masteredZhCount} từ • 11k HSK 3.0
              </div>
            </div>
          </button>

          {/* Core 3: Stage-Adaptive Pillar (Kids: 18 Poster 3D · THCS/HS-Uni: Full Lý Thuyết · Pro: 1,000 Giao Tiếp) */}
          <button
            type="button"
            onClick={() =>
              onNavigateTab?.(
                isStage1 ? 'poster' : isStage4 ? 'daily_scenarios' : 'english_theory'
              )
            }
            className="mob-bento-card mob-bento-path text-left rounded-[20px] p-3 border border-amber-300/35 flex flex-col justify-between gap-2.5 min-h-[106px] cursor-pointer active:scale-[0.97] transition"
          >
            <div className="flex items-center justify-between">
              <span className="w-10 h-10 rounded-[14px] bg-gradient-to-br from-amber-300 to-orange-400 text-slate-950 flex items-center justify-center shadow">
                <MapIcon className="w-5 h-5" strokeWidth={2.4} />
              </span>
              <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-200">
                {isStage1 ? '18 Tranh' : isStage4 ? '1,000 Mẫu' : 'Full 100%'}
              </span>
            </div>
            <div>
              <div className="text-[13px] font-black text-white leading-tight">
                {isStage1 ? '18 Poster 3D' : isStage4 ? 'Giao Tiếp Thực Chiến' : 'Lý Thuyết Song Ngữ'}
              </div>
              <div className="text-[10.5px] font-bold text-amber-200/90 mt-0.5 truncate">
                {isStage1 ? 'Chạm hình đọc to siêu dễ' : isStage4 ? 'Công sở · Sân bay · Đời sống' : 'Mở Full Anh A0–C2 · HSK'}
              </div>
            </div>
          </button>

          {/* Core 4: Stage-Adaptive Pillar (Kids/THCS: Đấu Trường 3D · HS-Uni/Pro: Phòng Thi Chứng Chỉ) */}
          <button
            type="button"
            onClick={() => onNavigateTab?.(isStage3 || isStage4 ? 'english_exams' : 'super_arena')}
            className="mob-bento-card mob-bento-arena text-left rounded-[20px] p-3 border border-violet-300/35 flex flex-col justify-between gap-2.5 min-h-[106px] cursor-pointer active:scale-[0.97] transition"
          >
            <div className="flex items-center justify-between">
              <span className="w-10 h-10 rounded-[14px] bg-gradient-to-br from-violet-400 to-fuchsia-500 text-white flex items-center justify-center shadow">
                <Trophy className="w-5 h-5" strokeWidth={2.4} />
              </span>
              <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-violet-400/20 text-violet-200">
                {isStage3 || isStage4 ? '2,000+ Đề' : '300 Ải'}
              </span>
            </div>
            <div>
              <div className="text-[13px] font-black text-white leading-tight">
                {isStage3 || isStage4 ? 'Phòng Thi Chứng Chỉ' : 'Đấu Trường 3D'}
              </div>
              <div className="text-[10.5px] font-bold text-violet-200/90 mt-0.5 truncate">
                {isStage3 || isStage4 ? 'IELTS · TOEIC · VSTEP · HSK' : 'Vườn Cây · PvZ · 8 Game'}
              </div>
            </div>
          </button>
        </div>
      </section>

      {/* 3.5 EVEN 2-COLUMN STAGE-ADAPTIVE SPOTLIGHT & 4-STAGE PRICING STRIP */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => {
            if (isStage1) {
              try { sessionStorage.setItem('kids_phonetics_target_tab', 'alphabet'); } catch {}
              onNavigateTab?.('phonetics');
            } else if (isStage3) {
              onNavigateTab?.('exam_guide');
            } else if (isStage4) {
              try { sessionStorage.setItem('kids_phonetics_target_tab', 'connected'); } catch {}
              onNavigateTab?.('phonetics');
            } else {
              onNavigateTab?.('english_exams');
            }
          }}
          className="mob-app-card p-2.5 rounded-[18px] border border-pink-300/45 bg-gradient-to-br from-pink-500/20 to-rose-500/12 text-left flex items-center gap-2 cursor-pointer active:scale-95 transition"
        >
          <span className="w-8 h-8 rounded-xl rose-btn-primary text-sm flex items-center justify-center shrink-0">
            {isStage1 ? '🔤' : isStage3 ? '📘' : isStage4 ? '🎙️' : '🏛️'}
          </span>
          <div className="min-w-0">
            <div className="text-[11px] font-black text-white leading-tight truncate">
              {isStage1 ? 'Chữ Cái & Hát' : isStage3 ? 'Cẩm Nang Đề Thi' : isStage4 ? '97 Nối–Bỏ Từ' : 'Ôn Thi Vào 10'}
            </div>
            <div className="text-[9.5px] text-pink-200/90 truncate">
              {isStage1 ? 'Việt·Anh·Trung Cute' : isStage3 ? 'Luật IELTS · HSK 3.0' : isStage4 ? 'Phản xạ bản xứ' : 'KET · PET · HSK'}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() =>
            openSubscriptionUpgradeModal({
              stageId: activeStageId,
              tier: subState?.tier === 'basic' ? 'advanced' : 'vip_pro'
            })
          }
          className="mob-app-card p-2.5 rounded-[18px] border border-fuchsia-300/45 bg-gradient-to-br from-fuchsia-500/20 to-pink-500/12 text-left flex items-center gap-2 cursor-pointer active:scale-95 transition"
        >
          <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-fuchsia-400 to-pink-500 text-white text-sm flex items-center justify-center shrink-0 shadow">{tierMeta.icon}</span>
          <div className="min-w-0">
            <div className="text-[11px] font-black text-white leading-tight truncate">
              {stageAccess.isVipFullUnlock ? 'VIP Full 4 Cấp' : `Bảng Giá ${stageAccess.meta.shortLabel}`}
            </div>
            <div className="text-[9.5px] text-pink-200/90 truncate">3 Gói · VietQR 247</div>
          </div>
        </button>
      </div>

      {/* 4. FOUR CORE QUICK UTILITY PILLS (1 CLEAN ROW x 4 — STAGE-ADAPTIVE!) */}
      <section data-mobile-native-quickbar="true" className="space-y-2">
        <div className="grid grid-cols-4 gap-2">
          <button
            type="button"
            onClick={() => (isStage1 && !stageAccess.allowExams ? onNavigateTab?.('memory_game') : setExamPickerOpen((p) => !p))}
            className={`mob-quick-pill rounded-[16px] py-2.5 px-1 border flex flex-col items-center justify-center gap-1 cursor-pointer active:scale-95 transition ${
              examPickerOpen
                ? 'border-amber-300/75 bg-amber-500/20 text-amber-100'
                : 'border-white/20 bg-white/[0.06] text-slate-100'
            }`}
          >
            <span className="text-base leading-none">{isStage1 && !stageAccess.allowExams ? '🃏' : '🏛️'}</span>
            <span className="text-[10px] font-black truncate max-w-full">
              {isStage1 && !stageAccess.allowExams ? 'Lật Thẻ' : 'Phòng Thi'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onOpenLongman?.()}
            className="mob-quick-pill rounded-[16px] py-2.5 px-1 border border-white/20 bg-white/[0.06] text-slate-100 flex flex-col items-center justify-center gap-1 cursor-pointer active:scale-95 transition"
          >
            <Search className="w-4 h-4 text-cyan-300" strokeWidth={2.4} />
            <span className="text-[10px] font-black truncate max-w-full">Tra Từ</span>
          </button>

          <button
            type="button"
            onClick={() => openGlobalMistakeNotebook({ tab: 'overview', source: 'all' })}
            className="mob-quick-pill relative rounded-[16px] py-2.5 px-1 border border-white/20 bg-white/[0.06] text-slate-100 flex flex-col items-center justify-center gap-1 cursor-pointer active:scale-95 transition"
          >
            <Stethoscope className="w-4 h-4 text-rose-300" strokeWidth={2.4} />
            <span className="text-[10px] font-black truncate max-w-full">Chữa Lỗi</span>
            {mistakeCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] px-1 py-0.5 rounded-full bg-rose-500 text-white text-[9px] font-black leading-none text-center border border-[#120d29]">
                {mistakeCount > 99 ? '99+' : mistakeCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => openAiCopilot({ view: 'chat' })}
            className="mob-quick-pill rounded-[16px] py-2.5 px-1 border border-fuchsia-300/35 bg-fuchsia-500/15 text-fuchsia-100 flex flex-col items-center justify-center gap-1 cursor-pointer active:scale-95 transition"
          >
            <Bot className="w-4 h-4 text-fuchsia-300" strokeWidth={2.4} />
            <span className="text-[10px] font-black truncate max-w-full">Gia Sư AI</span>
          </button>
        </div>

        {/* Dedicated 2-Column App Quick Note & Planner Shortcut Row (Strictly Even Mobile Grid) */}
        <div data-even-mobile="true" className="grid grid-cols-2 gap-2">
          <QuickNoteShortcutButton variant="mobile_tile" className="!flex-row !py-2 !px-3 !justify-start !gap-2" />
          <button
            type="button"
            onClick={() => (canUseDailyPlanner ? onNavigateTab?.('daily_planner') : openQuickNoteAppShortcut({ source: 'mobile_reminder' }))}
            className="rounded-2xl py-2 px-3 bg-gradient-to-br from-emerald-500/20 via-teal-500/15 to-cyan-500/20 border border-emerald-300/50 hover:border-emerald-200 flex items-center justify-start gap-2 text-emerald-100 active:scale-95 transition cursor-pointer"
          >
            <Calendar className="w-4 h-4 text-emerald-300 shrink-0" />
            <span className="text-[10.5px] font-black truncate">
              {canUseDailyPlanner ? 'Kế Hoạch & Nhắc Ẩn' : 'Hẹn Giờ Nhắc Ẩn'}
            </span>
          </button>
        </div>

        {/* Inline Expandable Exam Suite Chooser (Minimalist 2-Column Sheet) */}
        {examPickerOpen && (
          <div
            data-even-mobile="true"
            className="mob-app-card grid grid-cols-2 gap-2 p-2.5 rounded-[18px] border border-amber-300/40 animate-fadeIn"
          >
            <button
              type="button"
              onClick={() => onNavigateTab?.('english_exams')}
              className="p-2.5 rounded-2xl bg-amber-500/15 border border-amber-300/40 text-left cursor-pointer active:scale-95"
            >
              <div className="text-[12px] font-black text-amber-100">🏛️ 2,000 Đề Anh</div>
              <div className="text-[10px] text-amber-200/80 mt-0.5">IELTS · TOEIC · VSTEP · Cam</div>
            </button>
            <button
              type="button"
              onClick={() => jumpToChineseRoadmapTarget({ hskLevel: activeHskLevelNum, section: 'exams' }, onNavigateTab)}
              className="p-2.5 rounded-2xl bg-rose-500/15 border border-rose-300/40 text-left cursor-pointer active:scale-95"
            >
              <div className="text-[12px] font-black text-rose-100">🀄 Phòng Thi HSK</div>
              <div className="text-[10px] text-rose-200/80 mt-0.5">HSK 1–9 Chuẩn CTI 3.0</div>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab?.('exam_guide')}
              className="p-2.5 rounded-2xl bg-cyan-500/15 border border-cyan-300/40 text-left cursor-pointer active:scale-95"
            >
              <div className="text-[12px] font-black text-cyan-100">📘 Luật &amp; Cấu Trúc</div>
              <div className="text-[10px] text-cyan-200/80 mt-0.5">Hướng dẫn từng phần thi</div>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab?.('phonetics')}
              className="p-2.5 rounded-2xl bg-sky-500/15 border border-sky-300/40 text-left cursor-pointer active:scale-95"
            >
              <div className="text-[12px] font-black text-sky-100">🗣️ IPA &amp; Nối Từ</div>
              <div className="text-[10px] text-sky-200/80 mt-0.5">44 IPA · Pinyin · Giao tiếp</div>
            </button>
          </div>
        )}

        {/* Dedicated Personal Planner & iPhone AdBlock Shield Quick Pills (Minh Anh account only) */}
        {canUseDailyPlanner && (
          <div className="space-y-2">
            <button
              type="button"
              data-mobile-minhanh-adblock-pill="true"
              onClick={() => onNavigateTab?.('iphone_adblock')}
              className="mob-app-card w-full px-3.5 py-2.5 rounded-[18px] border border-emerald-400/55 bg-emerald-950/35 flex items-center justify-between gap-2 cursor-pointer active:scale-[0.98]"
            >
              <span className="flex items-center gap-2 min-w-0">
                <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-400 text-slate-950 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4" strokeWidth={2.5} />
                </span>
                <span className="text-left min-w-0">
                  <span className="block text-[12px] font-black text-emerald-100 truncate">🛡️ Chặn Quảng Cáo iPhone (Mọi App)</span>
                  <span className="block text-[10px] text-emerald-200/85 truncate">Cài hồ sơ .mobileconfig 1 chạm · Chặn QC mở app &amp; game</span>
                </span>
              </span>
              <ArrowRight className="w-4 h-4 text-emerald-300 shrink-0" />
            </button>

            <button
              type="button"
              data-mobile-minhanh-gps-pill="true"
              onClick={() => onNavigateTab?.('iphone_gps')}
              className="mob-app-card w-full px-3.5 py-2.5 rounded-[18px] border border-cyan-400/55 bg-cyan-950/35 flex items-center justify-between gap-2 cursor-pointer active:scale-[0.98]"
            >
              <span className="flex items-center gap-2 min-w-0">
                <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-400 to-indigo-400 text-slate-950 flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4" strokeWidth={2.5} />
                </span>
                <span className="text-left min-w-0">
                  <span className="block text-[12px] font-black text-cyan-100 truncate">📍 Giả Lập Vị Trí GPS iPhone (Bản Đồ)</span>
                  <span className="block text-[10px] text-cyan-200/85 truncate">Locate Here · Joystick 8 hướng · Lộ trình .GPX Apple</span>
                </span>
              </span>
              <ArrowRight className="w-4 h-4 text-cyan-300 shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => onNavigateTab?.('daily_planner')}
              className="mob-app-card w-full px-3.5 py-2.5 rounded-[18px] border border-pink-300/40 flex items-center justify-between gap-2 cursor-pointer active:scale-[0.98]"
            >
              <span className="flex items-center gap-2 min-w-0">
                <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-pink-400 to-amber-300 text-slate-950 flex items-center justify-center shrink-0">
                  <Calendar className="w-4 h-4" strokeWidth={2.4} />
                </span>
                <span className="text-left min-w-0">
                  <span className="block text-[12px] font-black text-white truncate">Kế Hoạch Hằng Ngày</span>
                  <span className="block text-[10px] text-pink-200/85 truncate">Lịch học, dinh dưỡng &amp; chuông nhắc cute</span>
                </span>
              </span>
              <ArrowRight className="w-4 h-4 text-pink-200 shrink-0" />
            </button>
          </div>
        )}
      </section>

      {/* 5. COLLAPSIBLE DAILY QUESTS + FULL APP HUB + NATIVE INSTALL PILL */}
      <section data-mobile-native-quests="true" className="space-y-2">
        {dailyQuests.length > 0 && (
          <div className="mob-app-card rounded-[18px] border border-white/18 overflow-hidden">
            <button
              type="button"
              onClick={() => setQuestsOpen((p) => !p)}
              className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 cursor-pointer"
            >
              <span className="flex items-center gap-2 text-[12px] font-black text-white">
                <Gift className="w-4 h-4 text-amber-300 shrink-0" />
                <span>Nhiệm Vụ Hôm Nay</span>
                <span className="px-1.5 py-0.5 rounded-full bg-amber-400/20 text-amber-200 text-[10px] font-mono-code">
                  {completedQuestsCount}/{dailyQuests.length}
                </span>
                {claimableCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-emerald-400 text-slate-950 text-[9.5px] font-black">
                    +{claimableCount} thưởng
                  </span>
                )}
              </span>
              {questsOpen ? <ChevronUp className="w-4 h-4 text-slate-300" /> : <ChevronDown className="w-4 h-4 text-slate-300" />}
            </button>

            {questsOpen && (
              <div className="px-3 pb-3 space-y-1.5 border-t border-white/10 pt-2">
                {dailyQuests.map((q) => (
                  <div
                    key={q.id}
                    className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-2xl bg-white/[0.05] border border-white/10"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-[11.5px] font-black text-white truncate">
                        {q.icon} {q.title}
                      </div>
                      <div className="text-[10px] text-slate-300 font-mono-code">
                        {q.progress}/{q.target} • +{q.rewardStars} ⭐
                      </div>
                    </div>
                    {q.claimed ? (
                      <span className="text-[10px] font-black text-emerald-300 shrink-0">✓ Đã nhận</span>
                    ) : q.completed ? (
                      <button
                        type="button"
                        onClick={(ev) => onClaimQuest?.(q.id, ev)}
                        className="px-2.5 py-1 rounded-xl bg-gradient-to-r from-amber-300 to-pink-300 text-slate-950 text-[10px] font-black cursor-pointer shrink-0 active:scale-95"
                      >
                        Nhận ⭐
                      </button>
                    ) : (
                      <span className="text-[10px] font-bold text-slate-400 shrink-0">Đang làm</span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 1-Tap Full App Hub Pill (Connects 100% of platform modules cleanly) */}
        <button
          type="button"
          data-mobile-native-all-apps="true"
          onClick={() => window.dispatchEvent(new CustomEvent('kids-open-app-launcher'))}
          className="mob-app-card w-full px-3.5 py-2.5 rounded-[18px] border border-pink-300/30 flex items-center justify-between gap-2 cursor-pointer active:scale-[0.98] transition"
        >
          <span className="flex items-center gap-2 min-w-0">
            <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-pink-400/25 via-fuchsia-400/25 to-cyan-400/25 border border-pink-300/40 flex items-center justify-center shrink-0">
              <LayoutGrid className="w-4 h-4 text-pink-200" />
            </span>
            <span className="text-left min-w-0">
              <span className="block text-[12px] font-black text-white truncate">
                Kho Ứng Dụng Đầy Đủ
              </span>
              <span className="block text-[10px] text-slate-300 truncate">
                Lý thuyết · Tập viết · 1,000 Tình huống · Video · Zoom · Chat
              </span>
            </span>
          </span>
          <ArrowRight className="w-4 h-4 text-pink-200 shrink-0" />
        </button>

        {/* Native Standalone App Install Banner (Hidden once installed or dismissed) */}
        {!pwaState.isStandalonePwa && !installDismissed && (
          <div
            data-mobile-pwa-install-card="true"
            className="mob-app-card rounded-[18px] px-3.5 py-2.5 border border-cyan-300/30 space-y-2"
          >
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleInstallApp}
                className="flex items-center gap-2 min-w-0 flex-1 text-left cursor-pointer"
              >
                <span className="w-8 h-8 rounded-xl bg-cyan-500/20 border border-cyan-300/40 flex items-center justify-center shrink-0">
                  <Smartphone className="w-4 h-4 text-cyan-200" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[11.5px] font-black text-cyan-100 truncate">
                    Cài Thành App Toàn Màn Hình
                  </span>
                  <span className="block text-[9.5px] text-slate-300 truncate">
                    {pwaState.canInstallPwa
                      ? 'Chạm 1 lần để cài ngay vào màn hình chính'
                      : 'Khóa thu phóng · Mượt như app gốc iOS & Android'}
                  </span>
                </span>
              </button>
              <button
                type="button"
                onClick={() => setInstallDismissed(true)}
                className="px-2 py-1 rounded-lg text-[10px] font-bold text-slate-400 hover:text-white cursor-pointer shrink-0"
                aria-label="Ẩn gợi ý cài app"
              >
                Ẩn
              </button>
            </div>
            {iosGuideOpen && (
              <div className="text-[10.5px] text-cyan-100 bg-cyan-950/40 border border-cyan-400/30 rounded-xl p-2 leading-relaxed">
                📱 <strong>Trên iPhone/iPad (Safari):</strong> Bấm biểu tượng <strong>Chia sẻ (⬆️)</strong> ở cạnh dưới → chọn <strong>&ldquo;Thêm vào MH chính&rdquo;</strong> để mở toàn màn hình chuẩn App!
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
