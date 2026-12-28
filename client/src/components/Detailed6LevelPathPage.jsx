import { useState, useMemo, useEffect, useCallback } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  BookOpen,
  Layers,
  ArrowRight,
  Trophy,
  Clock,
  Target,
  GraduationCap,
  Compass,
  Volume2,
  Search,
  Lock,
  Unlock,
  Cloud,
  CloudOff,
  Save,
  Sparkles,
  Calendar,
  Loader2,
  Crown,
  Play,
  AlertTriangle,
  Zap,
  Award
} from 'lucide-react';
import {
  VOCABULARY_DATABASE,
  VOCAB_CATEGORIES
} from '../constants/kidsVocabularyDatabase.js';
import {
  COURSE_PHASES,
  RESTRUCTURED_COURSE_TRACKS,
  LOGICAL_VOCAB_TOPICS,
  getLogicalTopicForItem
} from '../constants/courseCurriculum.js';
import { speakChineseWord, speakVietnamese } from '../services/nativeSpeechEngine.js';
import {
  getUnifiedProgressSnapshot,
  subscribeLearningProgress
} from '../services/learningProgressHub.js';
import {
  HSK_ROADMAP_TRACKS,
  loadLocalRoadmapState,
  fetchRoadmapFromBackend,
  saveRoadmapGoalsToBackend,
  toggleRoadmapUnitToBackend,
  buildIndexedVocabMetrics,
  buildHskMultiMetricRoadmap,
  computeLearnerDiagnosticPlacement,
  buildTodayGuidedStudyLoop,
  jumpToEnglishRoadmapTarget,
  jumpToChineseRoadmapTarget
} from '../services/roadmapService.js';
import {
  subscribeLiveSystemConfig,
  getLiveSystemSnapshot
} from '../services/liveSystemConfig.js';
import { openGlobalMistakeNotebook, getMistakeNotebookActiveTotal } from '../services/mistakeNotebookService.js';
import { normalizeViText } from '../utils/commonHelpers.js';
import {
  getLocalSubscriptionState,
  subscribeSubscriptionState,
  getEffectiveUserTier,
  evaluateEnglishCourseAccess,
  evaluateHskLevelAccess,
  openSubscriptionUpgradeModal,
  notifyServerAutoUnlockLevel,
  setAdminPreviewTier,
  getTierMeta
} from '../services/subscriptionTierEngine.js';
import ExclusiveTierCoursesSection from './ExclusiveTierCoursesSection.jsx';

const ZH_DICT_TARGET_TOTAL = 2329;

const TRACK_STATUS_META = {
  current: {
    label: '🎯 Đang học đúng lộ trình',
    cls: 'bg-gradient-to-r from-cyan-500/25 to-indigo-500/25 border-cyan-300/60 text-cyan-100'
  },
  completed: {
    label: '✅ Đã hoàn thành chuẩn',
    cls: 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
  },
  available: {
    label: '✨ Sẵn sàng học',
    cls: 'bg-white/10 border-white/20 text-slate-200'
  },
  prereq_advisory: {
    label: '⏳ Sau cấp trước',
    cls: 'bg-amber-500/15 border-amber-400/40 text-amber-200'
  },
  admin_locked: {
    label: '🔒 Admin tạm khóa',
    cls: 'bg-rose-500/20 border-rose-400/45 text-rose-200'
  }
};

export default function Detailed6LevelPathPage({ onNavigateTab, addToast }) {
  const [activeView, setActiveView] = useState('tracks'); // tracks | chinese | topics | live_cms | goals
  const [selectedPhase, setSelectedPhase] = useState('all');
  const [unitSearch, setUnitSearch] = useState('');
  const [expandedTrackId, setExpandedTrackId] = useState(null);
  const [zhDictDb, setZhDictDb] = useState([]);

  const [progressSnap, setProgressSnap] = useState(() => getUnifiedProgressSnapshot());
  const [roadmap, setRoadmap] = useState(() => loadLocalRoadmapState());
  const [liveLessons, setLiveLessons] = useState(() => getLiveSystemSnapshot()?.lessons || []);
  const [ageGroups, setAgeGroups] = useState(() => getLiveSystemSnapshot()?.ageGroups || []);
  const [levelOverrides, setLevelOverrides] = useState(
    () => getLiveSystemSnapshot()?.levelOverrides || { L1: true, L2: false, L3: false, L4: false, L5: false, L6: false }
  );
  const [unlockedLevels, setUnlockedLevels] = useState(
    () => getLiveSystemSnapshot()?.levelOverrides || { L1: true, L2: false, L3: false, L4: false, L5: false, L6: false }
  );
  const [subState, setSubState] = useState(() => getLocalSubscriptionState());
  const currentUserObj = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('v5_user_info') || 'null');
    } catch {
      return null;
    }
  }, []);
  const isAdminUser = currentUserObj?.role === 'admin' && !subState?.previewTierOverride;
  const effectiveTier = getEffectiveUserTier(currentUserObj);
  const effectiveTierMeta = getTierMeta(effectiveTier);
  const strictLockEnabled = subState?.billingConfig?.strictSequentialLock !== false;
  const enUnlockThreshold = Number(subState?.billingConfig?.enAutoUnlockThresholdPct) || 80;
  const hskUnlockThreshold = Number(subState?.billingConfig?.hskAutoUnlockThresholdPct) || 75;
  const [cloudSynced, setCloudSynced] = useState(false);
  const [isLoadingCloud, setIsLoadingCloud] = useState(true);
  const [savingGoal, setSavingGoal] = useState(false);

  const [goalForm, setGoalForm] = useState(() => {
    const init = loadLocalRoadmapState();
    return {
      focusLang: init.focusLang || 'both',
      dailyWordGoal: init.dailyWordGoal || 15,
      weeklyDaysGoal: init.weeklyDaysGoal || 5,
      targetCefr: init.targetCefr || 'B2',
      targetHsk: init.targetHsk || 4,
      targetExamDate: init.targetExamDate || ''
    };
  });

  // Lazy-load Chinese dictionary index (keeps route bundle ultra-light!)
  useEffect(() => {
    let alive = true;
    import('../constants/chineseDictionaryDatabase.js')
      .then((m) => {
        if (alive && Array.isArray(m?.CHINESE_DICTIONARY_DATABASE)) {
          setZhDictDb(m.CHINESE_DICTIONARY_DATABASE);
        }
      })
      .catch(() => {});
    return () => { alive = false; };
  }, []);

  const refreshBackendRoadmap = useCallback(async () => {
    setIsLoadingCloud(true);
    const res = await fetchRoadmapFromBackend();
    setCloudSynced(Boolean(res.synced));
    setRoadmap(res.roadmap);
    setGoalForm({
      focusLang: res.roadmap.focusLang || 'both',
      dailyWordGoal: res.roadmap.dailyWordGoal || 15,
      weeklyDaysGoal: res.roadmap.weeklyDaysGoal || 5,
      targetCefr: res.roadmap.targetCefr || 'B2',
      targetHsk: res.roadmap.targetHsk || 4,
      targetExamDate: res.roadmap.targetExamDate || ''
    });
    if (res.liveLessons) setLiveLessons(res.liveLessons);
    if (res.ageGroups) setAgeGroups(res.ageGroups);
    if (res.levelOverrides) setLevelOverrides(res.levelOverrides);
    if (res.unlockedLevels) setUnlockedLevels(res.unlockedLevels);
    setIsLoadingCloud(false);
  }, []);

  useEffect(() => {
    refreshBackendRoadmap();
    const unsubProg = subscribeLearningProgress((snap) => setProgressSnap(snap));
    const unsubSub = subscribeSubscriptionState((s) => setSubState(s));
    const unsubLive = subscribeLiveSystemConfig((snap) => {
      if (Array.isArray(snap?.lessons)) setLiveLessons(snap.lessons);
      if (Array.isArray(snap?.ageGroups)) setAgeGroups(snap.ageGroups);
      if (snap?.levelOverrides) setLevelOverrides(snap.levelOverrides);
    });
    return () => {
      unsubProg();
      unsubSub();
      unsubLive();
    };
  }, [refreshBackendRoadmap]);

  const masteredEnSet = useMemo(() => new Set(progressSnap?.enMasteredIds || []), [progressSnap]);
  const zhMasteredIds = useMemo(() => progressSnap?.zhMasteredIds || [], [progressSnap]);
  const completedSet = useMemo(() => new Set(roadmap?.completedUnits || []), [roadmap]);

  // Single O(N) pass for all 10 tracks, 140 units & 12 logical topics (160x faster than nested filters!)
  const enEval = useMemo(
    () =>
      buildIndexedVocabMetrics({
        vocabDb: VOCABULARY_DATABASE,
        categories: VOCAB_CATEGORIES,
        tracks: RESTRUCTURED_COURSE_TRACKS,
        topics: LOGICAL_VOCAB_TOPICS,
        getLogicalTopicForItem,
        masteredEnSet,
        completedSet,
        unlockedLevels,
        levelOverrides
      }),
    [masteredEnSet, completedSet, unlockedLevels, levelOverrides]
  );

  // Auto-expand the learner's TRUE active core track on first render
  const effectiveExpandedId = expandedTrackId === null ? (enEval.activeCoreTrackId || 'L1') : expandedTrackId;

  // Multi-source real HSK 1–9 CTI 3.0 evaluation (Dict + 11,000 HSK 3.0 + 100 Lessons + Writing + CBT Exams)
  const hskEval = useMemo(
    () =>
      buildHskMultiMetricRoadmap({
        zhDictDb,
        masteredZhIds: zhMasteredIds,
        completedSet
      }),
    [zhDictDb, zhMasteredIds, completedSet]
  );

  const unresolvedMistakeCount = useMemo(() => {
    try {
      return Number(getMistakeNotebookActiveTotal()) || 0;
    } catch {
      return 0;
    }
  }, [progressSnap]);

  const placement = useMemo(
    () =>
      computeLearnerDiagnosticPlacement({
        enEval,
        hskEval,
        roadmap,
        enRemaining: Math.max(0, VOCABULARY_DATABASE.length - enEval.totalEnMastered),
        zhRemaining: Math.max(0, ZH_DICT_TARGET_TOTAL - hskEval.totalDictMastered)
      }),
    [enEval, hskEval, roadmap]
  );

  const guidedDailyLoop = useMemo(
    () =>
      buildTodayGuidedStudyLoop({
        enEval,
        hskEval,
        roadmap,
        mistakeCount: unresolvedMistakeCount
      }),
    [enEval, hskEval, roadmap, unresolvedMistakeCount]
  );

  const { trackMetrics, topicMetrics, totalEnMastered, enPct } = enEval;
  const zhPct = Math.min(100, Math.round((hskEval.totalDictMastered / ZH_DICT_TARGET_TOTAL) * 100));
  const forecast = placement.forecast;

  // Automatic progression unlock when learner completes prior English level >= thresholdPct (default 80%)
  useEffect(() => {
    if (isAdminUser || !strictLockEnabled) return;
    const normalizedMap = {};
    for (const [k, v] of Object.entries(trackMetrics || {})) {
      normalizedMap[k] = { pct: v.percent, isCompleted: v.status === 'completed' || v.percent >= enUnlockThreshold };
    }
    for (const lv of ['L2', 'L3', 'L4', 'L5', 'L6']) {
      if (unlockedLevels?.[lv]) continue;
      const ev = evaluateEnglishCourseAccess({
        trackId: lv,
        userTier: effectiveTier,
        isAdmin: false,
        strictSequentialLock: true,
        thresholdPct: enUnlockThreshold,
        unlockedLevels,
        trackMetrics: normalizedMap
      });
      if (ev.allowed && ev.autoUnlockedNow) {
        setUnlockedLevels((prev) => ({ ...prev, [lv]: true }));
        notifyServerAutoUnlockLevel(lv, ev.prevProgressPct);
        addToast?.(`🎉 Xuất sắc! Hoàn thành ${ev.prevProgressPct}% cấp ${ev.prevLevelId} — Tự động mở khóa cấp ${lv}!`, 'success');
        break;
      }
    }
  }, [trackMetrics, unlockedLevels, effectiveTier, isAdminUser, strictLockEnabled, enUnlockThreshold, addToast]);

  const handleToggleUnit = useCallback(async (unitKey, label = '') => {
    const nextCompleted = !completedSet.has(unitKey);
    const res = await toggleRoadmapUnitToBackend(unitKey, nextCompleted);
    setRoadmap(res.roadmap);
    setCloudSynced(Boolean(res.synced));
    addToast?.(
      nextCompleted
        ? `✅ Đã đánh dấu hoàn thành${label ? `: "${label}"` : ''}${res.synced ? ' (đã lưu SQLite)' : ' (offline)'}`
        : `↺ Đã bỏ đánh dấu${label ? `: "${label}"` : ''}`,
      nextCompleted ? 'success' : 'info'
    );
  }, [completedSet, addToast]);

  const handleSaveGoals = async (e, overrideForm = null) => {
    e?.preventDefault?.();
    const toSave = overrideForm || goalForm;
    setSavingGoal(true);
    try {
      const res = await saveRoadmapGoalsToBackend(toSave);
      setRoadmap(res.roadmap);
      setCloudSynced(Boolean(res.synced));
      if (overrideForm) setGoalForm(toSave);
      addToast?.(
        res.synced
          ? '🎯 Đã lưu mục tiêu lộ trình lên Cloudflare SQLite!'
          : '💾 Đã lưu mục tiêu cục bộ (sẽ đồng bộ khi có mạng).',
        res.synced ? 'success' : 'info'
      );
    } finally {
      setSavingGoal(false);
    }
  };

  const executeLoopStep = useCallback((step) => {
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
    if (step.payload?.tab) {
      onNavigateTab?.(step.payload.tab);
    }
  }, [onNavigateTab]);

  const handleContinueActiveLesson = useCallback(() => {
    const focus = roadmap.focusLang || 'both';
    if (focus === 'zh') {
      const activeHsk = hskEval.levels?.[hskEval.activeHskId];
      jumpToChineseRoadmapTarget({ hskLevel: activeHsk?.level || 1, section: 'curriculum_30' }, onNavigateTab);
      return;
    }
    if (enEval.nextRecommendedUnit) {
      jumpToEnglishRoadmapTarget(
        { level: enEval.nextRecommendedUnit.track.id, unitId: enEval.nextRecommendedUnit.unit.id },
        onNavigateTab
      );
      return;
    }
    onNavigateTab?.('flashcards');
  }, [roadmap.focusLang, hskEval, enEval, onNavigateTab]);

  const normQuery = normalizeViText(unitSearch);

  const visibleTracks = useMemo(() => {
    const base = selectedPhase === 'all'
      ? RESTRUCTURED_COURSE_TRACKS
      : RESTRUCTURED_COURSE_TRACKS.filter((t) => t.phaseId === selectedPhase);
    if (!normQuery) return base;
    return base.filter((t) => {
      if (normalizeViText(`${t.title} ${t.subtitle} ${t.cefr}`).includes(normQuery)) return true;
      const units = trackMetrics[t.id]?.units || [];
      return units.some((u) => normalizeViText(`${u.name} ${u.sampleWords.join(' ')}`).includes(normQuery));
    });
  }, [selectedPhase, normQuery, trackMetrics]);

  const visibleTopics = useMemo(() => {
    if (!normQuery) return LOGICAL_VOCAB_TOPICS;
    return LOGICAL_VOCAB_TOPICS.filter((tp) => {
      const sample = (topicMetrics[tp.id]?.sampleWords || []).join(' ');
      return normalizeViText(`${tp.name} ${tp.description} ${sample}`).includes(normQuery);
    });
  }, [normQuery, topicMetrics]);

  const gateways = [
    {
      title: `Kho Từ Vựng Anh 3D (${VOCABULARY_DATABASE.length.toLocaleString('en-US')})`,
      desc: 'Lật thẻ 3D, phát âm chuẩn IPA & 20 ví dụ + Học Thuật.',
      icon: '🇬🇧',
      onClick: () => jumpToEnglishRoadmapTarget({ level: enEval.activeCoreTrackId || 'L1' }, onNavigateTab),
      border: 'border-cyan-500/40'
    },
    {
      title: 'Từ Điển & Kho 11,000 HSK 3.0',
      desc: 'Chiết tự 214 bộ thủ, 100 giáo trình 3.0 & phòng thi CBT HSK 1–9.',
      icon: '🇨🇳',
      onClick: () => jumpToChineseRoadmapTarget({ hskLevel: hskEval.levels?.[hskEval.activeHskId]?.level || 1, section: 'dictionary' }, onNavigateTab),
      border: 'border-pink-500/40'
    },
    {
      title: '2,500 Đề IELTS · TOEIC · VSTEP',
      desc: 'Phòng thi chuẩn quốc tế 100 câu, chấm điểm sâu & xuất Word.',
      icon: '🏛️',
      onClick: () => onNavigateTab?.('english_exams'),
      border: 'border-amber-500/40'
    },
    {
      title: 'Đấu Trường 300 Ải & 1,000 Tình Huống',
      desc: 'Biến lộ trình thành phản xạ thực chiến qua 8 game 3D & AI.',
      icon: '⚔️',
      onClick: () => onNavigateTab?.('super_arena'),
      border: 'border-emerald-500/40'
    }
  ];

  const handleOpenDict = (term = 'love', tab = 'lookup') => {
    window.dispatchEvent(new CustomEvent('kids-open-bilingual-dict', { detail: { term, tab, sl: 'hy', tl: 'vi' } }));
  };

  return (
    <div className="cq-container w-full mx-auto py-2.5 sm:py-3 space-y-4 sm:space-y-5 animate-fadeIn">
      {/* 1. DIAGNOSTIC PLACEMENT & UNIFIED ROADMAP COMMAND HEADER */}
      <section
        data-roadmap-diagnostic-header="true"
        className="glass-panel rounded-[22px] sm:rounded-3xl p-3.5 sm:p-5 border border-cyan-500/35 shadow-2xl relative overflow-hidden space-y-3.5"
      >
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-amber-400 via-pink-500 to-cyan-400" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/40 text-cyan-200 text-[10px] font-black uppercase tracking-wider">
                <GraduationCap className="h-3.5 w-3.5 shrink-0" />
                Lộ Trình Học Chuẩn Học Thuật
              </span>
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black border ${
                cloudSynced
                  ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
                  : 'bg-amber-500/15 border-amber-400/40 text-amber-200'
              }`}>
                {isLoadingCloud ? <Loader2 className="h-3 w-3 animate-spin" /> : cloudSynced ? <Cloud className="h-3 w-3" /> : <CloudOff className="h-3 w-3" />}
                {isLoadingCloud ? 'Đồng bộ...' : cloudSynced ? 'SQLite Live' : 'Offline'}
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-fuchsia-500/15 border border-fuchsia-400/40 text-fuchsia-200 text-[10px] font-black">
                <Award className="h-3 w-3 shrink-0" />
                Hiện tại: {placement.currentCefr} · {placement.currentHskLabel}
              </span>
              <button
                type="button"
                data-roadmap-tier-pill="true"
                onClick={() => openSubscriptionUpgradeModal({ tier: effectiveTier === 'basic' ? 'advanced' : 'vip_pro' })}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-pink-500/20 border border-pink-300/60 text-pink-100 text-[10px] font-black cursor-pointer hover:bg-pink-500/35 transition"
              >
                <span>{effectiveTierMeta.icon} Gói {effectiveTierMeta.name}</span>
                {effectiveTier !== 'vip_pro' && <span className="text-rose-200 underline ml-0.5">Nâng cấp</span>}
              </button>
            </div>

            <h2 className="fluid-heading-2 font-black text-white font-heading leading-tight">
              LỘ TRÌNH ANH ({placement.currentCefr} → {placement.targetCefr}) &amp; TRUNG ({placement.currentHskLabel} → HSK {placement.targetHsk})
            </h2>
            <p className="hidden sm:block text-xs text-slate-300 leading-relaxed max-w-3xl">
              Tự động đo năng lực thật từ <strong className="text-cyan-300">140 Unit Tiếng Anh</strong>, <strong className="text-pink-300">Kho 11,000 từ &amp; 100 bài HSK 3.0</strong>, <strong className="text-emerald-300">Viết Hán tự</strong> &amp; <strong className="text-amber-300">Điểm thi CBT</strong> — bấm bất kỳ bài nào là nhảy thẳng vào đúng bài đó.
            </p>
          </div>

          {/* Primary 1-Click Resume Exact Active Lesson CTA */}
          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            {currentUserObj?.role === 'admin' && (
              <button
                type="button"
                data-admin-preview-lock-toggle="true"
                onClick={() => {
                  const next = subState?.previewTierOverride ? '' : 'basic';
                  setAdminPreviewTier(next);
                  addToast?.(
                    next
                      ? '👁️ Đang xem thử giao diện khóa L2–L6 của Học Viên gói Cơ Bản!'
                      : '👑 Đã quay lại quyền Siêu Admin (Mở toàn bộ).',
                    'info'
                  );
                }}
                className="px-3 py-2 rounded-2xl rose-btn-soft text-[11px] font-black cursor-pointer whitespace-nowrap"
              >
                {subState?.previewTierOverride ? '👑 Thoát Xem Thử' : '👁️ Xem Thử Khóa Cơ Bản'}
              </button>
            )}
            <button
              type="button"
              onClick={() => openSubscriptionUpgradeModal({ tier: effectiveTier === 'basic' ? 'advanced' : 'vip_pro' })}
              className="px-3 py-2 rounded-2xl bg-pink-500/20 hover:bg-pink-500/35 border border-pink-300/55 text-pink-100 text-[11px] font-black cursor-pointer whitespace-nowrap"
            >
              {effectiveTierMeta.icon} Gói {effectiveTierMeta.name} · Nâng cấp
            </button>
            <button
              type="button"
              data-roadmap-resume-cta="true"
              onClick={handleContinueActiveLesson}
              className="rose-btn-primary flex-1 sm:flex-initial px-4 py-2.5 rounded-2xl font-black text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap hover:brightness-110 transition"
            >
              <Play className="h-3.5 w-3.5 fill-white shrink-0" />
              <span>
                {enEval.nextRecommendedUnit && roadmap.focusLang !== 'zh'
                  ? `Học Tiếp: ${enEval.nextRecommendedUnit.track.id} · ${enEval.nextRecommendedUnit.unit.name.slice(0, 18)}`
                  : `Học Tiếp ${hskEval.activeHskId}`}
              </span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" />
            </button>
          </div>
        </div>

        {/* Strict Level-1 Sequential Lock & 3-Tier Plan Notice */}
        <div className="rounded-2xl px-3.5 py-2 bg-pink-500/12 border border-pink-300/35 flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <span className="font-bold text-pink-100">
            🔒 <strong>Quy tắc mở khóa chuẩn:</strong> Bắt đầu từ <strong>Cấp 1 (L1 &amp; HSK 1)</strong> — hoàn thành ≥ <strong>{enUnlockThreshold}%</strong> tự động mở cấp tiếp theo · Phân chia 3 gói <strong>🌸 Cơ Bản · 💎 Nâng Cao · 👑 VIP Pro</strong>.
          </span>
          <span className="font-black text-pink-200 whitespace-nowrap">
            {isAdminUser ? '👑 Quyền Siêu Admin' : `${effectiveTierMeta.icon} Đang dùng: ${effectiveTierMeta.name}`}
          </span>
        </div>

        {/* Even 4-Card Live Diagnostic KPI Strip */}
        <div
          data-even-mobile="true"
          className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-2.5 w-full"
        >
          <div className="studio-card p-2.5 sm:p-3 rounded-2xl">
            <div className="flex items-center justify-between text-[10px] font-bold text-slate-400">
              <span>🇬🇧 TIẾNG ANH CEFR</span>
              <span className="text-cyan-300 font-black">{placement.currentCefr} → {placement.targetCefr}</span>
            </div>
            <div className="text-base sm:text-lg font-black text-cyan-300 font-mono-code mt-0.5">{enPct}%</div>
            <div className="text-[10px] text-slate-300 truncate">{totalEnMastered}/{VOCABULARY_DATABASE.length} từ • Đang ở {enEval.activeCoreTrackId || 'L1'}</div>
          </div>

          <div className="studio-card p-2.5 sm:p-3 rounded-2xl">
            <div className="flex items-center justify-between text-[10px] font-bold text-slate-400">
              <span>🇨🇳 TIẾNG TRUNG HSK 3.0</span>
              <span className="text-pink-300 font-black">→ HSK {placement.targetHsk}</span>
            </div>
            <div className="text-base sm:text-lg font-black text-pink-300 font-mono-code mt-0.5">
              {hskEval.totalDictMastered + hskEval.totalHsk30Mastered} từ
            </div>
            <div className="text-[10px] text-slate-300 truncate">
              Dict {zhPct}% · 3.0: {hskEval.totalHsk30Mastered} · {hskEval.totalLessonsDone} bài · {hskEval.writingCount} chữ
            </div>
          </div>

          <div className="studio-card p-2.5 sm:p-3 rounded-2xl">
            <div className="flex items-center justify-between text-[10px] font-bold text-slate-400">
              <span>✅ MỐC ĐẠT CHUẨN</span>
              <span className="text-emerald-300 font-black">Tự động ≥80%</span>
            </div>
            <div className="text-base sm:text-lg font-black text-emerald-300 font-mono-code mt-0.5">
              {Object.values(trackMetrics).reduce((acc, m) => acc + (m.checkedCount || 0), 0)}/140 bài
            </div>
            <div className="text-[10px] text-slate-300 truncate">
              {liveLessons.length} bài Admin Live • {unresolvedMistakeCount} lỗi cần chữa
            </div>
          </div>

          <div className="studio-card p-2.5 sm:p-3 rounded-2xl">
            <div className="flex items-center justify-between text-[10px] font-bold text-slate-400">
              <span>⏳ DỰ BÁO ĐÍCH</span>
              <span className={`font-black ${
                placement.deadlineStatus === 'tight' || placement.deadlineStatus === 'overdue'
                  ? 'text-amber-300'
                  : 'text-emerald-300'
              }`}>
                {placement.daysUntilExam !== null ? `Còn ${Math.max(0, placement.daysUntilExam)} ngày` : `${roadmap.dailyWordGoal} từ/ngày`}
              </span>
            </div>
            <div className="text-base sm:text-lg font-black text-purple-300 font-mono-code mt-0.5">{forecast.weeksNeeded} tuần</div>
            <div className="text-[10px] text-slate-300 truncate">
              {placement.deadlineStatus === 'tight'
                ? `Cần tăng lên ${placement.requiredDailyForDeadline} từ/ngày`
                : `~${forecast.studyDaysNeeded} ngày học (${roadmap.weeklyDaysGoal} buổi/tuần)`}
            </div>
          </div>
        </div>

        {/* Navigation Bar (5 Tabs + Smart Search + Phase Filter) */}
        <div className="pt-3 border-t border-white/10 space-y-2.5">
          <div
            data-even-mobile="true"
            className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 p-1 rounded-2xl bg-slate-950/60 border border-white/10"
          >
            {[
              { id: 'tracks', label: '🇬🇧 Lộ Trình Anh (140)', icon: Layers },
              { id: 'chinese', label: '🇨🇳 Lộ Trình HSK 1–9', icon: Compass },
              { id: 'topics', label: '🧭 12 Chủ Đề', icon: BookOpen },
              { id: 'live_cms', label: `👑 Admin Live (${liveLessons.length})`, icon: Crown },
              { id: 'goals', label: '🎯 Mục Tiêu & Đích', icon: Target }
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-current={activeView === tab.id ? 'page' : undefined}
                  onClick={() => setActiveView(tab.id)}
                  className={`px-2.5 py-2 rounded-xl text-[11px] sm:text-xs font-black transition cursor-pointer flex items-center justify-center gap-1.5 ${
                    activeView === tab.id
                      ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white shadow'
                      : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {(activeView === 'tracks' || activeView === 'topics') && (
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-cyan-400" />
                <input
                  type="text"
                  value={unitSearch}
                  onChange={(e) => setUnitSearch(e.target.value)}
                  placeholder="Tìm bài học, cấp độ hoặc từ mẫu (VD: animals, space, apple)..."
                  className="w-full pl-10 pr-3 py-2 rounded-xl bg-slate-950/75 border border-white/15 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400"
                />
              </div>

              {activeView === 'tracks' && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSelectedPhase('all')}
                    className={`px-2.5 py-1.5 rounded-xl text-[11px] font-black cursor-pointer border ${
                      selectedPhase === 'all' ? 'bg-amber-400 text-slate-950 border-amber-200' : 'bg-slate-950/60 text-slate-300 border-white/10'
                    }`}
                  >
                    Tất Cả (4 GĐ)
                  </button>
                  {COURSE_PHASES.map((ph) => (
                    <button
                      key={ph.id}
                      type="button"
                      onClick={() => setSelectedPhase(ph.id)}
                      className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer border ${
                        selectedPhase === ph.id ? `bg-gradient-to-r ${ph.color} text-white border-white/50` : 'bg-slate-950/60 text-slate-300 border-white/10'
                      }`}
                    >
                      {ph.icon} {ph.shortName}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* 2. TODAY'S 4-STEP GUIDED PEDAGOGICAL STUDY LOOP */}
      <section
        data-roadmap-daily-loop="true"
        className="studio-surface rounded-3xl border border-indigo-400/35 p-3.5 sm:p-4 space-y-2.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-[11px] font-black uppercase tracking-wider text-cyan-200 flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            Quy Trình Học Chuẩn 4 Bước Hôm Nay (Đúng Thứ Tự Sư Phạm)
          </div>
          <span className="text-[10px] font-bold text-slate-300">
            Khởi động → Bài chính → Song song → Kiểm chứng
          </span>
        </div>

        <div data-even-mobile="true" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {guidedDailyLoop.map((s) => (
            <div key={s.step} className="studio-card rounded-2xl p-3 flex flex-col justify-between gap-2">
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-1.5">
                  <span className={`px-2 py-0.5 rounded-full text-[9.5px] font-black text-white bg-gradient-to-r ${s.color}`}>
                    BƯỚC {s.step} · {s.phase}
                  </span>
                  <span className="text-base">{s.icon}</span>
                </div>
                <div className="text-xs font-black text-white leading-snug">{s.title}</div>
                <div className="text-[10.5px] text-slate-300 leading-snug">{s.detail}</div>
              </div>
              <button
                type="button"
                onClick={() => executeLoopStep(s)}
                className={`w-full py-1.5 rounded-xl text-[11px] font-black text-white bg-gradient-to-r ${s.color} cursor-pointer hover:brightness-110 transition`}
              >
                {s.cta} →
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* VIEW 1: ENGLISH 10 TRACKS / 140 UNITS WITH PREREQUISITES, COMPANION SKILLS & EXACT DEEP-LINKS */}
      {activeView === 'tracks' && (
        <div className="space-y-3.5">
          <ExclusiveTierCoursesSection
            userTier={effectiveTier}
            isAdmin={isAdminUser}
            billingConfig={subState?.billingConfig}
            onNavigateTab={onNavigateTab}
            addToast={addToast}
          />

          {visibleTracks.length === 0 ? (
            <div className="p-8 rounded-3xl studio-surface text-center text-sm text-slate-300">
              Không tìm thấy khóa học hoặc bài học khớp từ khóa "{unitSearch}".
            </div>
          ) : visibleTracks.map((track) => {
            const metrics = trackMetrics[track.id] || {
              totalWords: 0,
              masteredCount: 0,
              percent: 0,
              checkedCount: 0,
              isLevelLocked: false,
              prereqMet: true,
              prereqNames: [],
              status: 'available',
              nextUnit: null,
              units: []
            };
            const isExpanded = effectiveExpandedId === track.id || Boolean(normQuery);
            const phase = COURSE_PHASES.find((p) => p.id === track.phaseId);
            const statusMeta = TRACK_STATUS_META[metrics.status] || TRACK_STATUS_META.available;
            const normalizedTrackMap = Object.fromEntries(
              Object.entries(trackMetrics || {}).map(([k, v]) => [
                k,
                { pct: v.percent, isCompleted: v.status === 'completed' || v.percent >= enUnlockThreshold }
              ])
            );
            const courseAccess = evaluateEnglishCourseAccess({
              trackId: track.id,
              userTier: effectiveTier,
              isAdmin: isAdminUser,
              strictSequentialLock: strictLockEnabled,
              thresholdPct: enUnlockThreshold,
              unlockedLevels,
              trackMetrics: normalizedTrackMap
            });
            const effectiveLocked = metrics.isLevelLocked || !courseAccess.allowed;

            return (
              <div
                key={track.id}
                data-roadmap-track={track.id}
                data-roadmap-track-status={effectiveLocked ? 'locked' : metrics.status}
                data-roadmap-required-tier={courseAccess.requiredTier}
                className={`studio-surface rounded-3xl border p-4 sm:p-5 shadow-xl space-y-3.5 ${
                  effectiveLocked
                    ? 'border-pink-400/35 opacity-92'
                    : metrics.status === 'current'
                      ? 'border-pink-300/80 ring-1 ring-pink-400/35'
                      : track.border
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className={`h-13 w-13 sm:h-14 sm:w-14 rounded-2xl bg-gradient-to-br ${track.gradient} flex items-center justify-center text-2xl sm:text-3xl shadow-lg shrink-0 border border-white/40`}>
                      {effectiveLocked ? '🔒' : track.icon}
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-black border ${track.badgeClass}`}>{track.cefr}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-black border ${courseAccess.tierMeta.pillCls}`}>
                          {courseAccess.tierMeta.icon} Gói {courseAccess.tierMeta.name}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/10 text-slate-200 border border-white/15">
                          {track.trackType === 'enrichment' ? '🌟 Bổ trợ chuyên đề' : `${phase?.shortName} • Cốt lõi`}
                        </span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-black border inline-flex items-center gap-1 ${effectiveLocked ? 'bg-rose-500/20 border-rose-400/50 text-rose-200' : statusMeta.cls}`}>
                          {effectiveLocked ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}
                          {effectiveLocked ? (courseAccess.reason === 'need_tier' ? `Cần ${courseAccess.tierMeta.name}` : 'Chưa mở khóa') : statusMeta.label}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-mono-code font-bold bg-slate-950/70 text-cyan-300 border border-white/10">
                          ✓ {metrics.checkedCount}/{metrics.units.length} bài
                        </span>
                      </div>

                      <h3
                        onClick={() => speakVietnamese(track.title)}
                        className="text-sm sm:text-lg font-black text-white font-heading cursor-pointer hover:text-pink-300 transition flex items-center gap-2"
                        title="Nghe đọc tiếng Việt"
                      >
                        <span>{track.title}</span>
                        <Volume2 className="h-4 w-4 text-pink-300 shrink-0" />
                      </h3>
                      <p className="text-xs text-slate-300 leading-relaxed">{track.subtitle}</p>
                      {effectiveLocked && (
                        <div className="mt-1.5 px-3 py-2 rounded-xl bg-pink-500/12 border border-pink-400/40 text-[11px] font-bold text-pink-100 flex flex-wrap items-center justify-between gap-2">
                          <span>🔒 {courseAccess.summaryText}</span>
                          {courseAccess.reason === 'need_tier' ? (
                            <button
                              type="button"
                              onClick={() => openSubscriptionUpgradeModal({ tier: courseAccess.requiredTier, reason: courseAccess.summaryText })}
                              className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-pink-400 to-rose-400 text-slate-950 text-[10.5px] font-black cursor-pointer shrink-0"
                            >
                              {courseAccess.tierMeta.icon} Mở khóa Gói {courseAccess.tierMeta.name} →
                            </button>
                          ) : courseAccess.prevLevelId ? (
                            <button
                              type="button"
                              onClick={() => jumpToEnglishRoadmapTarget({ level: courseAccess.prevLevelId }, onNavigateTab)}
                              className="px-2.5 py-1 rounded-lg bg-pink-500/25 border border-pink-300/50 text-white text-[10.5px] font-black cursor-pointer shrink-0"
                            >
                              Học tiếp {courseAccess.prevLevelId} ({courseAccess.prevProgressPct}%/{enUnlockThreshold}%) →
                            </button>
                          ) : null}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-2 shrink-0">
                    <div className="flex items-center gap-1.5 text-[11px] font-mono-code text-slate-300">
                      <Clock className="h-3.5 w-3.5 text-pink-300" />
                      <span>{track.estimatedHours} • {track.weeklyCadence}</span>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => setExpandedTrackId(isExpanded ? '' : track.id)}
                        className="px-3 py-2 rounded-xl bg-slate-950/75 hover:bg-slate-800 border border-white/15 text-pink-200 text-xs font-black flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>{isExpanded ? 'Thu gọn' : `Xem ${metrics.units.length} bài`}</span>
                        {isExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (effectiveLocked) {
                            if (courseAccess.reason === 'need_tier') {
                              openSubscriptionUpgradeModal({ tier: courseAccess.requiredTier, reason: courseAccess.summaryText });
                            } else {
                              addToast?.(`🔒 ${courseAccess.summaryText}`, 'info');
                            }
                            return;
                          }
                          jumpToEnglishRoadmapTarget(
                            { level: track.id, unitId: metrics.nextUnit?.id || 'all' },
                            onNavigateTab
                          );
                        }}
                        className={`px-3.5 py-2 rounded-xl text-white text-xs font-black flex items-center gap-1.5 shadow cursor-pointer ${
                          effectiveLocked
                            ? 'bg-pink-500/25 border border-pink-300/50 text-pink-100'
                            : `bg-gradient-to-r ${track.gradient}`
                        }`}
                      >
                        {effectiveLocked ? <Lock className="h-3.5 w-3.5" /> : <BookOpen className="h-3.5 w-3.5" />}
                        <span>
                          {effectiveLocked
                            ? (courseAccess.reason === 'need_tier' ? `Nâng Cấp ${courseAccess.tierMeta.name}` : 'Chưa Mở Khóa')
                            : (metrics.nextUnit ? 'Học Bài Kế Tiếp' : 'Ôn Khóa Này')}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Companion Multi-Skill Links Strip (Pronunciation + Theory + Exam/Practice) */}
                {track.companionLinks && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-white/10 text-[10.5px]">
                    <span className="text-slate-400 font-bold">Kỹ năng đi kèm:</span>
                    <button
                      type="button"
                      onClick={() => onNavigateTab?.(track.companionLinks.phonetics.tab)}
                      className="px-2.5 py-1 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/35 text-cyan-200 font-bold cursor-pointer"
                    >
                      🗣️ {track.companionLinks.phonetics.label}
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigateTab?.(track.companionLinks.theory.tab)}
                      className="px-2.5 py-1 rounded-lg bg-violet-500/15 hover:bg-violet-500/25 border border-violet-400/35 text-violet-200 font-bold cursor-pointer"
                    >
                      📖 {track.companionLinks.theory.label}
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigateTab?.(track.companionLinks.practice.tab)}
                      className="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/35 text-amber-200 font-bold cursor-pointer"
                    >
                      🏆 {track.companionLinks.practice.label}
                    </button>
                  </div>
                )}

                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-bold">
                    <span className="text-slate-300">Tiến độ từ vựng khóa ({track.cefrCode || track.cefr})</span>
                    <span className="text-emerald-300 font-mono-code">
                      {metrics.masteredCount}/{metrics.totalWords} từ ({metrics.percent}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-950/80 border border-white/10 overflow-hidden">
                    <div className={`h-full bg-gradient-to-r ${track.gradient}`} style={{ width: `${metrics.percent}%` }} />
                  </div>
                </div>

                {isExpanded && (
                  <div className="pt-3 border-t border-white/10 space-y-3">
                    <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                      {metrics.units
                        .filter((u) => !normQuery || normalizeViText(`${u.name} ${u.sampleWords.join(' ')}`).includes(normQuery))
                        .map((u) => {
                          const isNextTarget = metrics.nextUnit?.id === u.id && !metrics.isLevelLocked;
                          return (
                            <div
                              key={u.id}
                              className={`p-3 rounded-2xl border transition space-y-1.5 ${
                                u.isCompleted
                                  ? 'bg-emerald-950/35 border-emerald-400/50'
                                  : isNextTarget
                                    ? 'bg-cyan-950/35 border-cyan-300/70'
                                    : 'bg-slate-950/60 border-white/10 hover:border-cyan-400/50'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleToggleUnit(u.unitKey, u.name)}
                                  className="flex items-center gap-1.5 text-left text-xs font-black text-white min-w-0 cursor-pointer hover:text-emerald-300"
                                  title={u.autoCompleted ? 'Đã tự động đạt chuẩn ≥80% từ vựng!' : 'Đánh dấu hoàn thành bài học (đồng bộ SQLite)'}
                                >
                                  <CheckCircle2 className={`h-4 w-4 shrink-0 ${u.isCompleted ? 'text-emerald-400' : 'text-slate-500'}`} />
                                  <span className="truncate">{u.icon} {u.name}</span>
                                </button>
                                <span className="text-[10px] font-mono-code font-bold text-cyan-300 shrink-0">{u.wordCount} từ</span>
                              </div>

                              <div className="flex items-center justify-between gap-1 text-[10px]">
                                <span className="text-slate-300 truncate">Mẫu: {u.sampleWords.join(', ')}</span>
                                {u.autoCompleted ? (
                                  <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 font-black shrink-0">⚡ Tự đạt</span>
                                ) : isNextTarget ? (
                                  <span className="px-1.5 py-0.2 rounded bg-cyan-500/25 text-cyan-200 font-black shrink-0">▶ Kế tiếp</span>
                                ) : null}
                              </div>

                              <div className="h-1 rounded-full bg-slate-900 overflow-hidden">
                                <div
                                  className={`h-full ${u.isCompleted ? 'bg-emerald-400' : 'bg-cyan-400'}`}
                                  style={{ width: `${u.percent}%` }}
                                />
                              </div>

                              <div className="flex items-center justify-between text-[10px] pt-1 border-t border-white/10">
                                <span className="text-emerald-300 font-bold">Thuộc: {u.masteredCount}/{u.wordCount} ({u.percent}%)</span>
                                <div className="flex items-center gap-2">
                                  {u.sampleWords[0] && (
                                    <button
                                      type="button"
                                      onClick={() => handleOpenDict(u.sampleWords[0])}
                                      className="text-cyan-300 hover:underline font-bold cursor-pointer"
                                    >
                                      📖 Tra từ
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    disabled={metrics.isLevelLocked}
                                    onClick={() => jumpToEnglishRoadmapTarget({ level: track.id, unitId: u.id }, onNavigateTab)}
                                    className="text-pink-300 hover:underline font-black cursor-pointer disabled:opacity-40"
                                  >
                                    Vào bài →
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* VIEW 2: CHINESE HSK 1–9 CTI 3.0 MULTI-METRIC ROADMAP */}
      {activeView === 'chinese' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {HSK_ROADMAP_TRACKS.map((h) => {
            const hm = hskEval.levels[h.id] || {};
            const stMeta = TRACK_STATUS_META[hm.status] || TRACK_STATUS_META.available;
            const hskAccess = evaluateHskLevelAccess({
              hskLevel: h.level,
              userTier: effectiveTier,
              isAdmin: isAdminUser,
              strictSequentialLock: strictLockEnabled,
              thresholdPct: hskUnlockThreshold,
              hskLevelsMap: hskEval.levels
            });
            const hskLocked = !hskAccess.allowed;
            return (
              <div
                key={h.id}
                data-roadmap-hsk={h.id}
                data-roadmap-hsk-locked={hskLocked ? 'true' : 'false'}
                className={`studio-surface rounded-3xl border p-4 sm:p-5 space-y-3 shadow-xl ${
                  hskLocked
                    ? 'border-pink-400/35 opacity-92'
                    : hm.status === 'current'
                      ? 'border-pink-300/75 ring-1 ring-pink-400/35'
                      : hm.isCompleted
                        ? 'border-emerald-400/55'
                        : 'border-white/15'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-black border ${h.badgeCls}`}>{h.tierLabel} • {h.cefr}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-black border ${hskAccess.tierMeta.pillCls}`}>
                        {hskAccess.tierMeta.icon} Gói {hskAccess.tierMeta.name}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-black border ${hskLocked ? 'bg-rose-500/20 border-rose-400/50 text-rose-200' : stMeta.cls}`}>
                        {hskLocked ? (hskAccess.reason === 'need_tier' ? `🔒 Cần ${hskAccess.tierMeta.name}` : '🔒 Hoàn thành cấp trước') : stMeta.label}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-950/70 text-slate-300 border border-white/10">
                        {h.estimatedWeeks}
                      </span>
                    </div>
                    <h3 className="text-base font-black text-white">{hskLocked ? '🔒 ' : ''}{h.name}</h3>
                    <p className="text-xs text-slate-300">{h.subtitle}</p>
                    {hskLocked && (
                      <div className="mt-1 px-2.5 py-1.5 rounded-xl bg-pink-500/12 border border-pink-400/40 text-[10.5px] font-bold text-pink-100 flex items-center justify-between gap-2 flex-wrap">
                        <span>🔒 {hskAccess.summaryText}</span>
                        {hskAccess.reason === 'need_tier' && (
                          <button
                            type="button"
                            onClick={() => openSubscriptionUpgradeModal({ tier: hskAccess.requiredTier, reason: hskAccess.summaryText })}
                            className="px-2 py-0.5 rounded-lg bg-pink-400 text-slate-950 text-[10px] font-black cursor-pointer"
                          >
                            Mở khóa ngay →
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleUnit(hm.unitKey || `zh:${h.id}`, h.name)}
                    className={`p-2 rounded-xl border cursor-pointer shrink-0 ${
                      hm.isCompleted ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300' : 'bg-slate-950/70 border-white/15 text-slate-400 hover:text-white'
                    }`}
                    title="Đánh dấu hoàn thành cấp HSK"
                  >
                    <CheckCircle2 className="h-5 w-5" />
                  </button>
                </div>

                {/* 4 Real Live Sub-Meters per HSK Level */}
                <div data-even-mobile="true" className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-[10px]">
                  <div className="p-2 rounded-xl bg-slate-950/60 border border-white/10">
                    <div className="text-slate-400 font-bold">Từ điển 3D</div>
                    <div className="font-mono-code font-black text-pink-200">{hm.dictMastered || 0}/{hm.dictTotal || h.targetWords}</div>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-950/60 border border-white/10">
                    <div className="text-slate-400 font-bold">HSK 3.0 (11k)</div>
                    <div className="font-mono-code font-black text-cyan-200">{hm.hsk30Mastered || 0}/{hm.hsk30Total || h.hsk30BandWords}</div>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-950/60 border border-white/10">
                    <div className="text-slate-400 font-bold">Giáo trình 3.0</div>
                    <div className="font-mono-code font-black text-amber-200">{hm.lessonBandDone || 0}/{hm.lessonBandTotal || 12} bài</div>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-950/60 border border-white/10">
                    <div className="text-slate-400 font-bold">Viết · CBT</div>
                    <div className="font-mono-code font-black text-emerald-200">
                      {hm.writingCount || 0} chữ · {hm.examStat?.passed || 0} đỗ
                    </div>
                  </div>
                </div>

                <ul className="space-y-1 text-[11px] text-slate-300">
                  {h.milestones.map((m, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span className="text-emerald-400">✓</span>
                      <span>{m}</span>
                    </li>
                  ))}
                </ul>

                <div className="space-y-2 pt-2 border-t border-white/10">
                  <div className="flex justify-between text-[11px] font-bold">
                    <span className="text-slate-300">Độ sẵn sàng tổng hợp {h.id.replace('_', '–')}</span>
                    <span className="text-pink-300 font-mono-code">{hm.readinessPct || 0}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-950/80 overflow-hidden border border-white/10">
                    <div className={`h-full bg-gradient-to-r ${h.color}`} style={{ width: `${hm.readinessPct || 0}%` }} />
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => jumpToChineseRoadmapTarget({ hskLevel: h.level, section: 'dictionary' }, onNavigateTab)}
                      className={`px-2.5 py-1.5 rounded-xl bg-gradient-to-r ${h.color} text-white text-[10.5px] font-black cursor-pointer`}
                    >
                      🀄 Từ Điển HSK {h.level === 7 ? '7–9' : h.level}
                    </button>
                    <button
                      type="button"
                      onClick={() => jumpToChineseRoadmapTarget({ hskLevel: h.level, section: 'hsk30_11k' }, onNavigateTab)}
                      className="px-2.5 py-1.5 rounded-xl bg-cyan-500/15 border border-cyan-400/35 text-cyan-200 text-[10.5px] font-bold cursor-pointer hover:bg-cyan-500/25"
                    >
                      📦 Kho 11k
                    </button>
                    <button
                      type="button"
                      onClick={() => jumpToChineseRoadmapTarget({ hskLevel: h.level, section: 'curriculum_30' }, onNavigateTab)}
                      className="px-2.5 py-1.5 rounded-xl bg-amber-500/15 border border-amber-400/35 text-amber-200 text-[10.5px] font-bold cursor-pointer hover:bg-amber-500/25"
                    >
                      📚 Giáo Trình
                    </button>
                    <button
                      type="button"
                      onClick={() => jumpToChineseRoadmapTarget({ hskLevel: h.level, section: 'exams' }, onNavigateTab)}
                      className="px-2.5 py-1.5 rounded-xl bg-rose-500/15 border border-rose-400/35 text-rose-200 text-[10.5px] font-bold cursor-pointer hover:bg-rose-500/25"
                    >
                      📝 Thi CBT
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigateTab?.('chinese_writing')}
                      className="px-2.5 py-1.5 rounded-xl bg-white/10 border border-white/15 text-slate-200 text-[10.5px] font-bold cursor-pointer"
                    >
                      ✍️ Tập Viết
                    </button>
                    <button
                      type="button"
                      onClick={() => speakChineseWord('你好，加油！', '', { bilingual: false })}
                      className="px-2.5 py-1.5 rounded-xl bg-white/10 border border-white/15 text-cyan-300 text-[10.5px] font-bold cursor-pointer"
                    >
                      🔊 Nghe
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* VIEW 3: 12 LOGICAL TOPICS (DEEP-LINKED TO EXACT TOPIC!) */}
      {activeView === 'topics' && (
        <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {visibleTopics.map((topic) => {
            const tm = topicMetrics[topic.id] || { totalWords: 0, masteredCount: 0, percent: 0, sampleWords: [] };
            return (
              <div
                key={topic.id}
                className="studio-card rounded-3xl p-4 shadow-xl flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className={`h-11 w-11 rounded-2xl bg-gradient-to-br ${topic.color} flex items-center justify-center text-2xl shadow-md`}>
                      {topic.icon}
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-black border ${topic.badgeClass}`}>
                      {topic.categories.length} Bài • {tm.totalWords} Từ
                    </span>
                  </div>
                  <h3 className="text-sm font-black text-white">{topic.name}</h3>
                  <p className="text-[11px] text-slate-300 leading-relaxed">{topic.description}</p>
                  <div className="text-[10.5px] text-cyan-300 bg-slate-950/60 px-2.5 py-1.5 rounded-xl border border-white/10 truncate">
                    Mẫu: {tm.sampleWords.join(', ')}
                  </div>
                </div>
                <div className="space-y-2 pt-2 border-t border-white/10">
                  <div className="h-1.5 rounded-full bg-slate-950 overflow-hidden">
                    <div className={`h-full bg-gradient-to-r ${topic.color}`} style={{ width: `${tm.percent}%` }} />
                  </div>
                  <button
                    type="button"
                    onClick={() => jumpToEnglishRoadmapTarget({ topicId: topic.id }, onNavigateTab)}
                    className={`w-full py-2 rounded-xl bg-gradient-to-r ${topic.color} text-white font-black text-xs flex items-center justify-center gap-1 cursor-pointer`}
                  >
                    <span>Học Đúng Chủ Đề ({tm.percent}%)</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* VIEW 4: ADMIN LIVE PUBLISHED LESSONS & AGE GROUPS */}
      {activeView === 'live_cms' && (
        <div className="space-y-4">
          <div className="studio-surface rounded-3xl border border-amber-500/35 p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm sm:text-base font-black text-amber-200 flex items-center gap-2">
                <Crown className="h-4 w-4" />
                Giáo Trình Live Từ Admin (Cloudflare SQLite — {liveLessons.length} Unit)
              </h3>
              <button
                type="button"
                onClick={refreshBackendRoadmap}
                className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-[11px] font-bold text-cyan-200 cursor-pointer"
              >
                ↺ Tải lại từ Server
              </button>
            </div>
            {liveLessons.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-300">
                Chưa có giáo trình live nào được Admin xuất bản (hoặc đang offline).
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {liveLessons.map((les) => {
                  const key = `cms:${les.id}`;
                  const checked = completedSet.has(key);
                  return (
                    <div key={les.id} className={`p-3.5 rounded-2xl border space-y-1.5 ${checked ? 'bg-emerald-950/30 border-emerald-500/45' : 'bg-slate-950/60 border-white/10'}`}>
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-0.5">
                          <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-black">
                            <span className="px-2 py-0.5 rounded bg-cyan-500/20 border border-cyan-400/35 text-cyan-200">{les.level}</span>
                            <span className="px-2 py-0.5 rounded bg-white/10 text-slate-200">{les.unitId}</span>
                            <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-200">Đạt ≥ {les.passingScore}%</span>
                          </div>
                          <h4 className="text-sm font-black text-white">{les.title}</h4>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleToggleUnit(key, les.title)}
                          className={`p-1.5 rounded-lg border cursor-pointer shrink-0 ${checked ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300' : 'bg-slate-900 border-white/15 text-slate-400'}`}
                        >
                          <CheckCircle2 className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="text-xs text-slate-300">{les.description}</p>
                      <div className="flex items-center justify-between text-[10.5px] text-slate-400 pt-1 border-t border-white/10">
                        <span>Độ tuổi: <strong className="text-white">{les.ageGroup}</strong> • Số từ: <strong className="text-cyan-300">{les.wordCount}</strong></span>
                        <button
                          type="button"
                          onClick={() => jumpToEnglishRoadmapTarget({ level: les.level || 'L1' }, onNavigateTab)}
                          className="text-pink-300 font-black hover:underline cursor-pointer"
                        >
                          Vào cấp {les.level} →
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {ageGroups.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {ageGroups.map((ag) => (
                <div key={ag.id || ag.code} className="studio-card p-4 rounded-2xl space-y-1.5">
                  <div className="text-2xl">{ag.icon || '👶'}</div>
                  <div className="text-xs font-black text-white">{ag.label}</div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">{ag.focus}</p>
                  <div className="text-[10.5px] font-bold text-amber-300">Mục tiêu: {ag.wordTarget || ag.word_target || 200} từ</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* VIEW 5: PERSONALIZED STUDY GOALS & DEADLINE FEASIBILITY (SQLITE SYNCED) */}
      {activeView === 'goals' && (
        <div className="studio-surface rounded-3xl border border-cyan-500/35 p-5 sm:p-6 space-y-5">
          <div>
            <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
              <Target className="h-5 w-5 text-cyan-400" />
              Mục Tiêu Cá Nhân &amp; Dự Báo Kịp Hạn Thi (Lưu Riêng Từng Tài Khoản)
            </h3>
            <p className="text-xs text-slate-300 mt-0.5">
              Hệ thống tự động tính tốc độ học tối ưu để kịp ngày thi của bạn và đồng bộ trực tiếp lên Cloudflare SQLite.
            </p>
          </div>

          <form onSubmit={handleSaveGoals} data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <label className="space-y-1.5">
              <span className="font-bold text-slate-200">Ngôn ngữ trọng tâm</span>
              <select
                value={goalForm.focusLang}
                onChange={(e) => setGoalForm((p) => ({ ...p, focusLang: e.target.value }))}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-950/80 border border-white/15 text-white font-bold"
              >
                <option value="both">🌍 Song ngữ Anh &amp; Trung</option>
                <option value="en">🇬🇧 Tập trung Tiếng Anh</option>
                <option value="zh">🇨🇳 Tập trung Tiếng Trung</option>
              </select>
            </label>

            <label className="space-y-1.5">
              <span className="font-bold text-slate-200">Số từ mục tiêu mỗi ngày (5–100)</span>
              <input
                type="number"
                min="5"
                max="100"
                value={goalForm.dailyWordGoal}
                onChange={(e) => setGoalForm((p) => ({ ...p, dailyWordGoal: Number(e.target.value) || 15 }))}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-950/80 border border-white/15 text-white font-mono-code font-bold"
              />
            </label>

            <label className="space-y-1.5">
              <span className="font-bold text-slate-200">Số ngày học mỗi tuần (1–7)</span>
              <input
                type="number"
                min="1"
                max="7"
                value={goalForm.weeklyDaysGoal}
                onChange={(e) => setGoalForm((p) => ({ ...p, weeklyDaysGoal: Number(e.target.value) || 5 }))}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-950/80 border border-white/15 text-white font-mono-code font-bold"
              />
            </label>

            <label className="space-y-1.5">
              <span className="font-bold text-slate-200">Chuẩn Tiếng Anh hướng tới (CEFR)</span>
              <select
                value={goalForm.targetCefr}
                onChange={(e) => setGoalForm((p) => ({ ...p, targetCefr: e.target.value }))}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-950/80 border border-white/15 text-white font-bold"
              >
                {['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map((lv) => (
                  <option key={lv} value={lv}>CEFR {lv}</option>
                ))}
              </select>
            </label>

            <label className="space-y-1.5">
              <span className="font-bold text-slate-200">Chuẩn Tiếng Trung hướng tới (HSK)</span>
              <select
                value={goalForm.targetHsk}
                onChange={(e) => setGoalForm((p) => ({ ...p, targetHsk: Number(e.target.value) || 4 }))}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-950/80 border border-white/15 text-white font-bold"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((lv) => (
                  <option key={lv} value={lv}>HSK {lv}{lv >= 7 ? ' (HSK 3.0)' : ''}</option>
                ))}
              </select>
            </label>

            <label className="space-y-1.5">
              <span className="font-bold text-slate-200 flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-amber-300" />
                Ngày thi / cột mốc mục tiêu
              </span>
              <input
                type="date"
                value={goalForm.targetExamDate}
                onChange={(e) => setGoalForm((p) => ({ ...p, targetExamDate: e.target.value }))}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-950/80 border border-white/15 text-white font-bold"
              />
            </label>

            <div className="sm:col-span-2 rounded-2xl bg-slate-950/75 border border-emerald-500/35 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs text-slate-200 space-y-1">
                <div>
                  📊 Từ còn lại: <strong className="text-amber-300">{forecast.targetRemaining.toLocaleString()} từ</strong> • Tốc độ hiện tại: <strong className="text-cyan-300">{forecast.effectivePerWeek} từ/tuần</strong>
                </div>
                <div>
                  ⏳ Dự kiến hoàn thành sau: <strong className="text-emerald-300">{forecast.studyDaysNeeded} ngày học (~{forecast.weeksNeeded} tuần)</strong>
                </div>
                {placement.deadlineStatus === 'tight' && (
                  <div className="text-amber-300 font-bold flex items-center gap-1.5">
                    <Zap className="h-3.5 w-3.5 shrink-0" />
                    <span>Để kịp ngày thi ({placement.daysUntilExam} ngày nữa), cần tăng lên {Math.min(100, placement.requiredDailyForDeadline)} từ/ngày!</span>
                    <button
                      type="button"
                      onClick={() => handleSaveGoals(null, { ...goalForm, dailyWordGoal: Math.min(100, placement.requiredDailyForDeadline) })}
                      className="underline text-cyan-300 font-black cursor-pointer ml-1"
                    >
                      Áp dụng ngay
                    </button>
                  </div>
                )}
              </div>
              <button
                type="submit"
                disabled={savingGoal}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 font-black text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 shrink-0"
              >
                {savingGoal ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Lưu Mục Tiêu Lên Cloud
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 4. QUICK LEARNING GATEWAYS */}
      <div className="pt-1 space-y-3">
        <h3 className="text-sm sm:text-base font-black text-white font-heading flex items-center gap-2">
          <Trophy className="h-4 w-4 text-amber-400" />
          <span>4 CỔNG LUYỆN TẬP LIÊN KẾT LỘ TRÌNH</span>
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {gateways.map((g) => (
            <button
              key={g.title}
              type="button"
              onClick={g.onClick}
              className={`studio-card p-4 rounded-2xl border ${g.border} text-left space-y-1.5 transition cursor-pointer group`}
            >
              <div className="text-2xl">{g.icon}</div>
              <div className="text-xs sm:text-sm font-black text-white group-hover:text-cyan-300 transition">{g.title}</div>
              <p className="text-[11px] text-slate-300 leading-snug">{g.desc}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
