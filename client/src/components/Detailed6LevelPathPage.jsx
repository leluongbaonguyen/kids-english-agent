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
  Crown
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
import { speakWord, speakChineseWord, speakVietnamese } from '../services/nativeSpeechEngine.js';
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
  computeRoadmapForecast,
  buildSmartNextSteps
} from '../services/roadmapService.js';
import {
  subscribeLiveSystemConfig,
  getLiveSystemSnapshot
} from '../services/liveSystemConfig.js';

const ZH_DICT_TARGET_TOTAL = 2329;

function normalizeText(str = '') {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .trim();
}

export default function Detailed6LevelPathPage({ onNavigateTab, addToast }) {
  const [activeView, setActiveView] = useState('tracks'); // tracks | chinese | topics | live_cms | goals
  const [selectedPhase, setSelectedPhase] = useState('all');
  const [unitSearch, setUnitSearch] = useState('');
  const [expandedTrackId, setExpandedTrackId] = useState('L1');

  const [progressSnap, setProgressSnap] = useState(() => getUnifiedProgressSnapshot());
  const [roadmap, setRoadmap] = useState(() => loadLocalRoadmapState());
  const [liveLessons, setLiveLessons] = useState(() => getLiveSystemSnapshot()?.lessons || []);
  const [ageGroups, setAgeGroups] = useState(() => getLiveSystemSnapshot()?.ageGroups || []);
  const [levelOverrides, setLevelOverrides] = useState(() => getLiveSystemSnapshot()?.levelOverrides || { L1: true, L2: true, L3: true, L4: true, L5: true, L6: true });
  const [unlockedLevels, setUnlockedLevels] = useState(() => getLiveSystemSnapshot()?.levelOverrides || { L1: true, L2: true, L3: true, L4: true, L5: true, L6: true });
  const [cloudSynced, setCloudSynced] = useState(false);
  const [isLoadingCloud, setIsLoadingCloud] = useState(true);
  const [savingGoal, setSavingGoal] = useState(false);

  const [goalForm, setGoalForm] = useState(() => ({
    focusLang: loadLocalRoadmapState().focusLang || 'both',
    dailyWordGoal: loadLocalRoadmapState().dailyWordGoal || 15,
    weeklyDaysGoal: loadLocalRoadmapState().weeklyDaysGoal || 5,
    targetCefr: loadLocalRoadmapState().targetCefr || 'B2',
    targetHsk: loadLocalRoadmapState().targetHsk || 4,
    targetExamDate: loadLocalRoadmapState().targetExamDate || ''
  }));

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
    const unsubLive = subscribeLiveSystemConfig((snap) => {
      if (Array.isArray(snap?.lessons)) setLiveLessons(snap.lessons);
      if (Array.isArray(snap?.ageGroups)) setAgeGroups(snap.ageGroups);
      if (snap?.levelOverrides) setLevelOverrides(snap.levelOverrides);
    });
    return () => {
      unsubProg();
      unsubLive();
    };
  }, [refreshBackendRoadmap]);

  const masteredEnSet = useMemo(() => new Set(progressSnap?.enMasteredIds || []), [progressSnap]);
  const zhMasteredCount = useMemo(() => (progressSnap?.zhMasteredIds || []).length, [progressSnap]);
  const completedSet = useMemo(() => new Set(roadmap?.completedUnits || []), [roadmap]);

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

  const handleSaveGoals = async (e) => {
    e?.preventDefault?.();
    setSavingGoal(true);
    try {
      const res = await saveRoadmapGoalsToBackend(goalForm);
      setRoadmap(res.roadmap);
      setCloudSynced(Boolean(res.synced));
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

  const trackMetrics = useMemo(() => {
    const map = {};
    for (const track of RESTRUCTURED_COURSE_TRACKS) {
      const words = VOCABULARY_DATABASE.filter((w) => w.level === track.id);
      const mastered = words.filter((w) => masteredEnSet.has(w.id) || masteredEnSet.has(w.word)).length;
      const units = VOCAB_CATEGORIES.filter((c) => c.id !== 'all' && c.level === track.id).map((u) => {
        const uWords = words.filter((w) => w.category === u.id);
        const uMastered = uWords.filter((w) => masteredEnSet.has(w.id) || masteredEnSet.has(w.word)).length;
        const unitKey = `en:${u.id}`;
        return {
          ...u,
          unitKey,
          isChecked: completedSet.has(unitKey),
          wordCount: uWords.length,
          masteredCount: uMastered,
          sampleWords: uWords.slice(0, 4).map((w) => w.word)
        };
      });
      const baseLevelKey = /^L[1-6]$/.test(track.id) ? track.id : null;
      const isLevelLocked = baseLevelKey
        ? (unlockedLevels?.[baseLevelKey] === false || levelOverrides?.[baseLevelKey] === false)
        : false;
      map[track.id] = {
        totalWords: words.length,
        masteredCount: mastered,
        percent: words.length > 0 ? Math.round((mastered / words.length) * 100) : 0,
        checkedCount: units.filter((u) => u.isChecked).length,
        isLevelLocked,
        units
      };
    }
    return map;
  }, [masteredEnSet, completedSet, unlockedLevels, levelOverrides]);

  const topicMetrics = useMemo(() => {
    const map = {};
    for (const topic of LOGICAL_VOCAB_TOPICS) {
      const words = VOCABULARY_DATABASE.filter((w) => getLogicalTopicForItem(w) === topic.id);
      const mastered = words.filter((w) => masteredEnSet.has(w.id) || masteredEnSet.has(w.word)).length;
      map[topic.id] = {
        totalWords: words.length,
        masteredCount: mastered,
        percent: words.length > 0 ? Math.round((mastered / words.length) * 100) : 0,
        sampleWords: words.slice(0, 5).map((w) => w.word)
      };
    }
    return map;
  }, [masteredEnSet]);

  const totalEnMastered = useMemo(
    () => VOCABULARY_DATABASE.filter((w) => masteredEnSet.has(w.id) || masteredEnSet.has(w.word)).length,
    [masteredEnSet]
  );
  const enPct = Math.round((totalEnMastered / VOCABULARY_DATABASE.length) * 100);
  const zhPct = Math.min(100, Math.round((zhMasteredCount / ZH_DICT_TARGET_TOTAL) * 100));

  const forecast = useMemo(
    () =>
      computeRoadmapForecast({
        enRemaining: Math.max(0, VOCABULARY_DATABASE.length - totalEnMastered),
        zhRemaining: Math.max(0, ZH_DICT_TARGET_TOTAL - zhMasteredCount),
        roadmap
      }),
    [totalEnMastered, zhMasteredCount, roadmap]
  );

  const smartNextSteps = useMemo(
    () =>
      buildSmartNextSteps({
        enTracks: RESTRUCTURED_COURSE_TRACKS,
        trackMetrics,
        zhMasteredCount,
        liveLessons,
        completedSet,
        focusLang: roadmap.focusLang || 'both'
      }),
    [trackMetrics, zhMasteredCount, liveLessons, completedSet, roadmap.focusLang]
  );

  const normQuery = normalizeText(unitSearch);

  const visibleTracks = useMemo(() => {
    const base = selectedPhase === 'all'
      ? RESTRUCTURED_COURSE_TRACKS
      : RESTRUCTURED_COURSE_TRACKS.filter((t) => t.phaseId === selectedPhase);
    if (!normQuery) return base;
    return base.filter((t) => {
      if (normalizeText(`${t.title} ${t.subtitle} ${t.cefr}`).includes(normQuery)) return true;
      const units = trackMetrics[t.id]?.units || [];
      return units.some((u) => normalizeText(`${u.name} ${u.sampleWords.join(' ')}`).includes(normQuery));
    });
  }, [selectedPhase, normQuery, trackMetrics]);

  const visibleTopics = useMemo(() => {
    if (!normQuery) return LOGICAL_VOCAB_TOPICS;
    return LOGICAL_VOCAB_TOPICS.filter((tp) => {
      const sample = (topicMetrics[tp.id]?.sampleWords || []).join(' ');
      return normalizeText(`${tp.name} ${tp.description} ${sample}`).includes(normQuery);
    });
  }, [normQuery, topicMetrics]);

  const gateways = [
    { title: `Kho Từ Vựng Anh 3D (${VOCABULARY_DATABASE.length.toLocaleString('en-US')})`, desc: 'Lật thẻ 3D, nghe phát âm chuẩn & 20 ví dụ + Học Thuật.', icon: '🇬🇧', targetTab: 'flashcards', border: 'border-cyan-500/40' },
    { title: 'Từ Điển & HSK 3.0 (2,329+ Từ)', desc: 'Chiết tự bộ thủ, 4 thanh điệu, luyện thi HSK 1–9.', icon: '🇨🇳', targetTab: 'chinese_dict', border: 'border-pink-500/40' },
    { title: 'Siêu Trí Tuệ & 8 Siêu Game 3D', desc: '300 ải khóa (10 Đại Cõi), 26,000+ bài tập & Cờ Tỉ Phú 3D.', icon: '⚔️', targetTab: 'super_arena', border: 'border-amber-500/40' },
    { title: 'Tập Viết Hán Tự & 214 Bộ Thủ', desc: 'Phân tích nét, câu chữ Hán & chấm bút thuận trực quan.', icon: '✍️', targetTab: 'chinese_writing', border: 'border-emerald-500/40' }
  ];

  const handleOpenDict = (term = 'love', tab = 'lookup') => {
    window.dispatchEvent(new CustomEvent('kids-open-bilingual-dict', { detail: { term, tab, sl: 'hy', tl: 'vi' } }));
  };

  return (
    <div className="cq-container w-full mx-auto py-3 space-y-5 animate-fadeIn">
      {/* 1. UNIFIED BILINGUAL ROADMAP HERO */}
      <div className="glass-panel rounded-[22px] sm:rounded-3xl p-3.5 sm:p-6 border border-cyan-500/30 bg-gradient-to-br from-slate-950 via-indigo-950/60 to-slate-950 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-amber-400 via-pink-500 to-cyan-400" />

        <div className="flex flex-col items-center text-center gap-3 sm:gap-4">
          <div className="space-y-1.5 sm:space-y-2 max-w-3xl mx-auto">
            <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 text-[10px] sm:text-[11px] font-black uppercase tracking-wider">
                <GraduationCap className="h-3.5 w-3.5 shrink-0" />
                Lộ Trình Song Ngữ SQLite
              </span>
              <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black border ${
                cloudSynced
                  ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
                  : 'bg-amber-500/15 border-amber-400/40 text-amber-200'
              }`}>
                {isLoadingCloud ? <Loader2 className="h-3 w-3 animate-spin" /> : cloudSynced ? <Cloud className="h-3 w-3" /> : <CloudOff className="h-3 w-3" />}
                {isLoadingCloud ? 'Đang đồng bộ...' : cloudSynced ? 'Cloud Đồng Bộ' : 'Offline'}
              </span>
            </div>
            <h2 className="fluid-heading-2 font-black text-white font-heading leading-tight text-balance">
              LỘ TRÌNH ANH (A0–C2) &amp; TRUNG (HSK 1–9)
            </h2>
            <p className="hidden sm:block text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl mx-auto">
              Kết nối trực tiếp <strong className="text-amber-300">140 bài tiếng Anh</strong>, <strong className="text-pink-300">7 cấp HSK 3.0</strong>, <strong className="text-cyan-300">{liveLessons.length} giáo trình Live từ Admin</strong> và mục tiêu cá nhân lưu riêng theo tài khoản trên Cloudflare SQLite.
            </p>
          </div>

          <div
            data-even-mobile="true"
            className="grid grid-cols-2 sm:grid-cols-5 gap-2 sm:gap-2.5 w-full max-w-4xl"
          >
            <div className="p-2.5 sm:p-3 rounded-2xl bg-slate-900/90 border border-slate-800">
              <div className="text-base sm:text-lg font-black text-cyan-300 font-mono-code">{enPct}%</div>
              <div className="text-[10px] text-slate-400 font-bold uppercase truncate">Anh ({totalEnMastered}/{VOCABULARY_DATABASE.length})</div>
            </div>
            <div className="p-2.5 sm:p-3 rounded-2xl bg-slate-900/90 border border-slate-800">
              <div className="text-base sm:text-lg font-black text-pink-300 font-mono-code">{zhPct}%</div>
              <div className="text-[10px] text-slate-400 font-bold uppercase truncate">Trung ({zhMasteredCount}/{ZH_DICT_TARGET_TOTAL})</div>
            </div>
            <div className="p-2.5 sm:p-3 rounded-2xl bg-slate-900/90 border border-slate-800">
              <div className="text-base sm:text-lg font-black text-emerald-300 font-mono-code">{completedSet.size}</div>
              <div className="text-[10px] text-slate-400 font-bold uppercase truncate">Mốc Đã Tích</div>
            </div>
            <div className="p-2.5 sm:p-3 rounded-2xl bg-slate-900/90 border border-slate-800">
              <div className="text-base sm:text-lg font-black text-amber-300 font-mono-code">{liveLessons.length}</div>
              <div className="text-[10px] text-slate-400 font-bold uppercase truncate">Bài Admin Live</div>
            </div>
            <div className="p-2.5 sm:p-3 rounded-2xl bg-slate-900/90 border border-slate-800 col-span-2 sm:col-span-1">
              <div className="text-base sm:text-lg font-black text-purple-300 font-mono-code">{forecast.weeksNeeded}w</div>
              <div className="text-[10px] text-slate-400 font-bold uppercase truncate">Dự kiến ({roadmap.dailyWordGoal} từ/ngày)</div>
            </div>
          </div>
        </div>

        {/* Navigation Bar (5 balanced tabs — zero orphan on mobile) */}
        <div className="mt-4 sm:mt-5 pt-3.5 sm:pt-4 border-t border-white/10 space-y-3">
          <div
            data-even-mobile="true"
            className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 p-1 rounded-2xl bg-slate-900 border border-slate-800"
          >
            {[
              { id: 'tracks', label: '🇬🇧 Anh (140 Bài)', icon: Layers },
              { id: 'chinese', label: '🇨🇳 HSK 1–9', icon: Compass },
              { id: 'topics', label: '🧭 12 Chủ Đề', icon: BookOpen },
              { id: 'live_cms', label: `👑 Live (${liveLessons.length})`, icon: Crown },
              { id: 'goals', label: '🎯 Mục Tiêu', icon: Target }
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
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {(activeView === 'tracks' || activeView === 'topics') && (
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-cyan-400" />
                <input
                  type="text"
                  value={unitSearch}
                  onChange={(e) => setUnitSearch(e.target.value)}
                  placeholder="Tìm bài học, cấp độ hoặc từ mẫu (VD: animals, space, apple)..."
                  className="w-full pl-10 pr-3 py-2 rounded-xl bg-slate-950/90 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                />
              </div>

              {activeView === 'tracks' && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSelectedPhase('all')}
                    className={`px-2.5 py-1.5 rounded-xl text-[11px] font-black cursor-pointer border ${
                      selectedPhase === 'all' ? 'bg-amber-500 text-slate-950 border-amber-300' : 'bg-slate-900 text-slate-300 border-slate-800'
                    }`}
                  >
                    Tất Cả
                  </button>
                  {COURSE_PHASES.map((ph) => (
                    <button
                      key={ph.id}
                      type="button"
                      onClick={() => setSelectedPhase(ph.id)}
                      className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer border ${
                        selectedPhase === ph.id ? `bg-gradient-to-r ${ph.color} text-white border-white/50` : 'bg-slate-900 text-slate-300 border-slate-800'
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
      </div>

      {/* SMART NEXT 3 STEPS BANNER */}
      {smartNextSteps.length > 0 && (
        <div className="rounded-3xl border border-indigo-400/35 bg-gradient-to-r from-indigo-950/60 via-slate-900/90 to-cyan-950/50 p-4 space-y-2.5">
          <div className="text-[11px] font-black uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            3 Bước Tiếp Theo Đề Xuất Theo Dữ Liệu Thật
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            {smartNextSteps.map((s) => (
              <div key={s.id} className="rounded-2xl bg-slate-950/80 border border-white/10 p-3 flex flex-col justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-base">{s.icon}</span>
                    <span className={`px-1.5 py-0.5 rounded text-[9px] font-black text-white bg-gradient-to-r ${s.color}`}>
                      {s.badge}
                    </span>
                  </div>
                  <div className="text-xs font-black text-white line-clamp-1">{s.title}</div>
                  <div className="text-[10.5px] text-slate-400 leading-snug">{s.detail}</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (s.targetTab === '__view_cms__') setActiveView('live_cms');
                    else onNavigateTab?.(s.targetTab);
                  }}
                  className={`w-full py-1.5 rounded-xl text-[11px] font-black text-white bg-gradient-to-r ${s.color} cursor-pointer hover:brightness-110`}
                >
                  {s.cta} →
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* VIEW 1: ENGLISH 10 TRACKS / 140 UNITS WITH CHECKPOINTS & LOCK STATUS */}
      {activeView === 'tracks' && (
        <div className="space-y-4">
          {visibleTracks.length === 0 ? (
            <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 text-center text-sm text-slate-400">
              Không tìm thấy khóa học hoặc bài học khớp từ khóa "{unitSearch}".
            </div>
          ) : visibleTracks.map((track) => {
            const metrics = trackMetrics[track.id] || { totalWords: 0, masteredCount: 0, percent: 0, checkedCount: 0, isLevelLocked: false, units: [] };
            const isExpanded = expandedTrackId === track.id || Boolean(normQuery);
            const phase = COURSE_PHASES.find((p) => p.id === track.phaseId);

            return (
              <div
                key={track.id}
                className={`rounded-3xl border ${metrics.isLevelLocked ? 'border-rose-500/40 opacity-85' : track.border} bg-slate-900/90 p-4 sm:p-5 shadow-xl space-y-4`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className={`h-14 w-14 rounded-2xl bg-gradient-to-br ${track.gradient} flex items-center justify-center text-3xl shadow-lg shrink-0 border border-white/40`}>
                      {metrics.isLevelLocked ? '🔒' : track.icon}
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-black border ${track.badgeClass}`}>{track.cefr}</span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-700">{phase?.shortName} • {track.ageRange}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-black border inline-flex items-center gap-1 ${
                          metrics.isLevelLocked
                            ? 'bg-rose-500/20 border-rose-400/40 text-rose-200'
                            : 'bg-emerald-500/15 border-emerald-400/35 text-emerald-200'
                        }`}>
                          {metrics.isLevelLocked ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}
                          {metrics.isLevelLocked ? 'Admin tạm khóa' : 'Đang mở'}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-mono-code font-bold bg-slate-950 text-cyan-300 border border-slate-800">
                          ✓ {metrics.checkedCount}/{metrics.units.length} bài
                        </span>
                      </div>
                      <h3
                        onClick={() => speakVietnamese(track.title)}
                        className="text-base sm:text-lg font-black text-white font-heading cursor-pointer hover:text-cyan-300 transition flex items-center gap-2"
                        title="Nghe đọc tiếng Việt"
                      >
                        <span>{track.title}</span>
                        <Volume2 className="h-4 w-4 text-cyan-400 shrink-0" />
                      </h3>
                      <p className="text-xs text-slate-300 leading-relaxed">{track.subtitle}</p>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-2 shrink-0">
                    <div className="flex items-center gap-1.5 text-xs font-mono-code text-slate-300">
                      <Clock className="h-3.5 w-3.5 text-amber-300" />
                      <span>{track.estimatedHours} • {track.weeklyCadence}</span>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => setExpandedTrackId(expandedTrackId === track.id ? null : track.id)}
                        className="px-3 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-cyan-200 text-xs font-black flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>{isExpanded ? 'Thu gọn' : `Xem ${metrics.units.length} bài`}</span>
                        {isExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                      </button>
                      <button
                        type="button"
                        disabled={metrics.isLevelLocked}
                        onClick={() => onNavigateTab?.('flashcards')}
                        className={`px-3.5 py-2 rounded-xl bg-gradient-to-r ${track.gradient} text-white text-xs font-black flex items-center gap-1.5 shadow cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed`}
                      >
                        <BookOpen className="h-3.5 w-3.5" />
                        <span>Học Ngay</span>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="space-y-1 pt-2 border-t border-white/10">
                  <div className="flex items-center justify-between text-[11px] font-bold">
                    <span className="text-slate-400">Tiến độ từ vựng khóa</span>
                    <span className="text-emerald-300 font-mono-code">{metrics.masteredCount}/{metrics.totalWords} từ ({metrics.percent}%)</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-950 border border-slate-800 overflow-hidden">
                    <div className={`h-full bg-gradient-to-r ${track.gradient}`} style={{ width: `${metrics.percent}%` }} />
                  </div>
                </div>

                {isExpanded && (
                  <div className="pt-3 border-t border-slate-800 space-y-3">
                    <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                      {metrics.units
                        .filter((u) => !normQuery || normalizeText(`${u.name} ${u.sampleWords.join(' ')}`).includes(normQuery))
                        .map((u) => (
                          <div
                            key={u.id}
                            className={`p-3 rounded-2xl border transition space-y-1.5 ${
                              u.isChecked ? 'bg-emerald-950/35 border-emerald-500/45' : 'bg-slate-950/90 border-slate-800 hover:border-cyan-400/50'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <button
                                type="button"
                                onClick={() => handleToggleUnit(u.unitKey, u.name)}
                                className="flex items-center gap-1.5 text-left text-xs font-black text-white min-w-0 cursor-pointer hover:text-emerald-300"
                                title="Đánh dấu hoàn thành bài học (đồng bộ SQLite)"
                              >
                                <CheckCircle2 className={`h-4 w-4 shrink-0 ${u.isChecked ? 'text-emerald-400' : 'text-slate-600'}`} />
                                <span className="truncate">{u.icon} {u.name}</span>
                              </button>
                              <span className="text-[10px] font-mono-code font-bold text-cyan-300 shrink-0">{u.wordCount} từ</span>
                            </div>
                            <div className="text-[10.5px] text-slate-400 truncate">
                              Mẫu: <span className="text-slate-300">{u.sampleWords.join(', ')}</span>
                            </div>
                            <div className="flex items-center justify-between text-[10px] pt-1 border-t border-slate-900">
                              <span className="text-emerald-300 font-bold">Thuộc: {u.masteredCount}/{u.wordCount}</span>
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
                                  onClick={() => onNavigateTab?.('flashcards')}
                                  className="text-pink-300 hover:underline font-black cursor-pointer"
                                >
                                  Mở →
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* VIEW 2: CHINESE HSK 1–9 ROADMAP */}
      {activeView === 'chinese' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {HSK_ROADMAP_TRACKS.map((h) => {
            const unitKey = `zh:${h.id}`;
            const isChecked = completedSet.has(unitKey);
            const pct = Math.min(100, Math.round((zhMasteredCount / h.targetWords) * 100));
            return (
              <div
                key={h.id}
                className={`rounded-3xl border p-4 sm:p-5 space-y-3 shadow-xl ${
                  isChecked ? 'bg-emerald-950/25 border-emerald-500/45' : 'bg-slate-900/90 border-slate-800'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-black border ${h.badgeCls}`}>{h.cefr}</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-950 text-slate-300 border border-slate-700">
                        Mục tiêu: {h.targetWords.toLocaleString()} từ • {h.estimatedWeeks}
                      </span>
                    </div>
                    <h3 className="text-base font-black text-white">{h.name}</h3>
                    <p className="text-xs text-slate-300">{h.subtitle}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleUnit(unitKey, h.name)}
                    className={`p-2 rounded-xl border cursor-pointer shrink-0 ${
                      isChecked ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300' : 'bg-slate-950 border-slate-700 text-slate-400 hover:text-white'
                    }`}
                    title="Đánh dấu hoàn thành cấp HSK"
                  >
                    <CheckCircle2 className="h-5 w-5" />
                  </button>
                </div>

                <ul className="space-y-1 text-[11px] text-slate-300">
                  {h.milestones.map((m, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span className="text-emerald-400">✓</span>
                      <span>{m}</span>
                    </li>
                  ))}
                </ul>

                <div className="space-y-1.5 pt-2 border-t border-slate-800">
                  <div className="flex justify-between text-[11px] font-bold">
                    <span className="text-slate-400">Từ điển Trung đã thuộc</span>
                    <span className="text-pink-300 font-mono-code">{Math.min(zhMasteredCount, h.targetWords)}/{h.targetWords} ({pct}%)</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-950 overflow-hidden border border-slate-800">
                    <div className={`h-full bg-gradient-to-r ${h.color}`} style={{ width: `${pct}%` }} />
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => onNavigateTab?.('chinese_dict')}
                      className={`px-3 py-1.5 rounded-xl bg-gradient-to-r ${h.color} text-white text-[11px] font-black cursor-pointer`}
                    >
                      🀄 Từ Điển HSK
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigateTab?.('chinese_writing')}
                      className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-200 text-[11px] font-bold cursor-pointer hover:border-amber-400/40"
                    >
                      ✍️ Tập Viết
                    </button>
                    <button
                      type="button"
                      onClick={() => speakChineseWord('你好，加油！', '', { bilingual: false })}
                      className="px-2.5 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-cyan-300 text-[11px] font-bold cursor-pointer"
                    >
                      🔊 Nghe mẫu
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* VIEW 3: 12 LOGICAL TOPICS */}
      {activeView === 'topics' && (
        <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {visibleTopics.map((topic) => {
            const tm = topicMetrics[topic.id] || { totalWords: 0, masteredCount: 0, percent: 0, sampleWords: [] };
            return (
              <div
                key={topic.id}
                className="rounded-3xl border border-slate-800 hover:border-cyan-400/50 bg-slate-900/90 p-4 shadow-xl flex flex-col justify-between gap-3"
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
                  <div className="text-[10.5px] text-cyan-300 bg-slate-950/70 px-2.5 py-1.5 rounded-xl border border-slate-800 truncate">
                    Mẫu: {tm.sampleWords.join(', ')}
                  </div>
                </div>
                <div className="space-y-2 pt-2 border-t border-slate-800">
                  <div className="h-1.5 rounded-full bg-slate-950 overflow-hidden">
                    <div className={`h-full bg-gradient-to-r ${topic.color}`} style={{ width: `${tm.percent}%` }} />
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigateTab?.('flashcards')}
                    className={`w-full py-2 rounded-xl bg-gradient-to-r ${topic.color} text-white font-black text-xs flex items-center justify-center gap-1 cursor-pointer`}
                  >
                    <span>Học Chủ Đề ({tm.percent}%)</span>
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
          <div className="rounded-3xl border border-amber-500/35 bg-slate-900/90 p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm sm:text-base font-black text-amber-200 flex items-center gap-2">
                <Crown className="h-4 w-4" />
                Giáo Trình Live Từ Admin (Cloudflare SQLite — {liveLessons.length} Unit)
              </h3>
              <button
                type="button"
                onClick={refreshBackendRoadmap}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] font-bold text-cyan-200 cursor-pointer"
              >
                ↺ Tải lại từ Server
              </button>
            </div>
            {liveLessons.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400">
                Chưa có giáo trình live nào được Admin xuất bản (hoặc đang offline).
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {liveLessons.map((les) => {
                  const key = `cms:${les.id}`;
                  const checked = completedSet.has(key);
                  return (
                    <div key={les.id} className={`p-3.5 rounded-2xl border space-y-1.5 ${checked ? 'bg-emerald-950/30 border-emerald-500/45' : 'bg-slate-950/80 border-slate-800'}`}>
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-0.5">
                          <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-black">
                            <span className="px-2 py-0.5 rounded bg-cyan-500/20 border border-cyan-400/35 text-cyan-200">{les.level}</span>
                            <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300">{les.unitId} • {les.version}</span>
                            <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-200">Đạt ≥ {les.passingScore}%</span>
                          </div>
                          <h4 className="text-sm font-black text-white">{les.title}</h4>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleToggleUnit(key, les.title)}
                          className={`p-1.5 rounded-lg border cursor-pointer shrink-0 ${checked ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300' : 'bg-slate-900 border-slate-700 text-slate-500'}`}
                        >
                          <CheckCircle2 className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="text-xs text-slate-300">{les.description}</p>
                      <div className="text-[10.5px] text-slate-400">
                        Độ tuổi: <strong className="text-white">{les.ageGroup}</strong> • Số từ: <strong className="text-cyan-300">{les.wordCount}</strong>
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
                <div key={ag.id || ag.code} className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-1.5">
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

      {/* VIEW 5: PERSONALIZED STUDY GOALS & FORECAST (SQLITE SYNCED) */}
      {activeView === 'goals' && (
        <div className="rounded-3xl border border-cyan-500/35 bg-slate-900/90 p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
                <Target className="h-5 w-5 text-cyan-400" />
                Mục Tiêu Cá Nhân &amp; Dự Báo Hoàn Thành (Lưu Riêng Từng Tài Khoản)
              </h3>
              <p className="text-xs text-slate-400">
                Mọi chỉnh sửa được lưu trực tiếp lên bảng <code>user_roadmap_state</code> trong Cloudflare SQLite và tự đồng bộ theo thiết bị đăng nhập.
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveGoals} data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <label className="space-y-1.5">
              <span className="font-bold text-slate-300">Ngôn ngữ trọng tâm</span>
              <select
                value={goalForm.focusLang}
                onChange={(e) => setGoalForm((p) => ({ ...p, focusLang: e.target.value }))}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white font-bold"
              >
                <option value="both">🌍 Song ngữ Anh &amp; Trung</option>
                <option value="en">🇬🇧 Tập trung Tiếng Anh</option>
                <option value="zh">🇨🇳 Tập trung Tiếng Trung</option>
              </select>
            </label>

            <label className="space-y-1.5">
              <span className="font-bold text-slate-300">Số từ mục tiêu mỗi ngày (5–100)</span>
              <input
                type="number"
                min="5"
                max="100"
                value={goalForm.dailyWordGoal}
                onChange={(e) => setGoalForm((p) => ({ ...p, dailyWordGoal: Number(e.target.value) || 15 }))}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono-code font-bold"
              />
            </label>

            <label className="space-y-1.5">
              <span className="font-bold text-slate-300">Số ngày học mỗi tuần (1–7)</span>
              <input
                type="number"
                min="1"
                max="7"
                value={goalForm.weeklyDaysGoal}
                onChange={(e) => setGoalForm((p) => ({ ...p, weeklyDaysGoal: Number(e.target.value) || 5 }))}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono-code font-bold"
              />
            </label>

            <label className="space-y-1.5">
              <span className="font-bold text-slate-300">Chuẩn Tiếng Anh hướng tới (CEFR)</span>
              <select
                value={goalForm.targetCefr}
                onChange={(e) => setGoalForm((p) => ({ ...p, targetCefr: e.target.value }))}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white font-bold"
              >
                {['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map((lv) => (
                  <option key={lv} value={lv}>CEFR {lv}</option>
                ))}
              </select>
            </label>

            <label className="space-y-1.5">
              <span className="font-bold text-slate-300">Chuẩn Tiếng Trung hướng tới (HSK)</span>
              <select
                value={goalForm.targetHsk}
                onChange={(e) => setGoalForm((p) => ({ ...p, targetHsk: Number(e.target.value) || 4 }))}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white font-bold"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((lv) => (
                  <option key={lv} value={lv}>HSK {lv}{lv >= 7 ? ' (HSK 3.0)' : ''}</option>
                ))}
              </select>
            </label>

            <label className="space-y-1.5">
              <span className="font-bold text-slate-300 flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-amber-300" />
                Ngày thi / cột mốc mục tiêu
              </span>
              <input
                type="date"
                value={goalForm.targetExamDate}
                onChange={(e) => setGoalForm((p) => ({ ...p, targetExamDate: e.target.value }))}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white font-bold"
              />
            </label>

            <div className="sm:col-span-2 lg:col-span-3 rounded-2xl bg-slate-950/80 border border-emerald-500/35 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs text-slate-200 space-y-0.5">
                <div>
                  📊 Từ còn lại theo trọng tâm: <strong className="text-amber-300">{forecast.targetRemaining.toLocaleString()} từ</strong> • Tốc độ mục tiêu: <strong className="text-cyan-300">{forecast.effectivePerWeek} từ/tuần</strong>
                </div>
                <div>
                  ⏳ Dự kiến hoàn thành sau: <strong className="text-emerald-300">{forecast.studyDaysNeeded} ngày học (~{forecast.weeksNeeded} tuần)</strong>
                </div>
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
          <span>4 CỔNG LUYỆN TẬP TÍCH HỢP</span>
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {gateways.map((g) => (
            <button
              key={g.targetTab}
              type="button"
              onClick={() => onNavigateTab?.(g.targetTab)}
              className={`p-4 rounded-2xl border ${g.border} bg-slate-900/90 hover:bg-slate-800/90 text-left space-y-1.5 transition cursor-pointer group`}
            >
              <div className="text-2xl">{g.icon}</div>
              <div className="text-xs sm:text-sm font-black text-white group-hover:text-cyan-300 transition">{g.title}</div>
              <p className="text-[11px] text-slate-400 leading-snug">{g.desc}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
