import { useState, useMemo, useEffect, useCallback, useRef, memo } from 'react';
import {
  Award,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Clock,
  Play,
  RotateCcw,
  Search,
  Volume2,
  ArrowLeft,
  Target,
  Flag,
  Sparkles,
  Trash2,
  BarChart3,
  Shuffle,
  ShieldCheck,
  AlertTriangle,
  FileDown,
  KeyRound,
  LayoutGrid,
  X,
  BellOff,
  Bell,
  SlidersHorizontal
} from 'lucide-react';
import { HSK_EXAMS_DATABASE, HSK_EXAMS_STATS } from '../constants/hskExamsDatabase.js';
import {
  getLocalSubscriptionState,
  subscribeSubscriptionState,
  getEffectiveUserTier,
  isAdminUnrestricted,
  evaluateExamSuiteAccess,
  openSubscriptionUpgradeModal
} from '../services/subscriptionTierEngine.js';
import {
  HSK_CBT_TIER_BLUEPRINTS,
  HSK_CBT_EVENT,
  SKILL_META,
  getTierBlueprint,
  buildOfficialHskSectionTimers,
  computeCbtExamScore,
  evaluateCbtQuestion
} from '../constants/hskCbtBlueprints.js';
import {
  loadHskCbtExams,
  loadCbtHistory,
  getBestScoreByExamId,
  recordCbtAttempt,
  deleteCbtAttempt,
  loadWrongBook,
  removeWrongBookItem,
  clearWrongBook,
  buildWrongBookDrillExam,
  generateAdaptiveHskExam
} from '../services/hskCbtStorageService.js';
import { HSK30_TOTAL_WORDS } from '../services/hsk30VocabService.js';
import { expandHskExamTo100, HSK_TARGET_QUESTIONS } from '../services/hsk100QuestionComposer.js';
import {
  HSK_SUPER_SECTIONS,
  getHskLevelSuperCatalog,
  getHskSectionSuperCatalog,
  getHskSuperCatalogTotals,
  buildHskSuperExam
} from '../services/hskSuperExamsCatalog.js';
import { saveExamDraft, loadExamDraft, clearExamDraft } from '../services/examDraftRecovery.js';
import PhotoAnchoredExamBuilderPanel from './PhotoAnchoredExamBuilderPanel.jsx';
import {
  DEFAULT_EXAM_DIFFICULTY,
  getExamDifficultyMeta,
  applyDifficultyToExam
} from '../services/examDifficultyLadder.js';
import { playExamBellCue } from '../services/examAudioStudio.js';
import {
  CoVietMeanderStrip,
  CoVietRedSeal,
  CoVietCornerFrame,
  CoVietLiveTimerStrip,
  CoVietTimeReportTable,
  CoVietExamDraftBanner,
  CoVietQuickShortcutBar,
  CoVietPrintCertButton,
  CoVietDifficultyLadderBar
} from './CoVietExamDecor.jsx';
import HskCbtQuestionBody, { playQuestionAudio } from './HskCbtQuestionBody.jsx';
import { ExamAutoFlowBar, ExamAutoAdvanceBanner } from './ExamAutoFlowBar.jsx';
import { ExamDetailedResultStudio } from './ExamDetailedResultStudio.jsx';
import { analyzeExamAttempt, buildRetrySubsetExam } from '../services/examResultAnalytics.js';
import { stopSpeaking, scheduleAfterSpeech } from '../services/nativeSpeechEngine.js';
import { recordDetailedMistake, beginMistakeBatch, endMistakeBatch } from '../services/mistakeNotebookService.js';
import { awardLearningStars } from '../services/learningProgressHub.js';
import { scrollToTop, scrollToVocabCards } from '../utils/scrollHelper.js';
import {
  getAutopilotConfig,
  updateAutopilotConfig,
  subscribeAutopilot,
  isAutopilotFeatureActive,
  saveAutopilotResume
} from '../services/systemAutopilotEngine.js';
import {
  enterExamSession,
  exitExamSession,
  toggleExamDndMode,
  getExamDndState,
  subscribeExamDnd
} from '../services/examFocusDndEngine.js';

const STORAGE_RESULTS_KEY = 'kids_hsk_exam_results_v1';
const LEGACY_EXAMS_PER_PAGE = 16;

function inferLegacySkill(q) {
  const sec = String(q?.section || '').toLowerCase();
  if (sec.includes('nghe') || sec.includes('nhìn tranh')) return 'listening';
  if (sec.includes('sắp xếp') || sec.includes('viết')) return 'reading';
  return 'reading';
}

function normalizeLegacyExam(exam) {
  return {
    ...exam,
    isLegacy: true,
    maxScore: 100,
    passScore: exam.passScore || 60,
    questions: (exam.questions || []).map((q) => {
      const skill = q.skill || inferLegacySkill(q);
      const rawPrompt = String(q.promptZh || '');
      const cleanAudio = rawPrompt
        .replace(/[_＿]{2,}/g, '，')
        .replace(/\s*★\s*/g, '\n问：请判断，')
        .trim();
      return {
        ...q,
        skill,
        audioText: cleanAudio,
        transcriptZh: rawPrompt
      };
    })
  };
}

const LegacyExamCard = memo(function LegacyExamCard({ exam, bestResult, onStartExam }) {
  const isHsk2 = exam.level === 2;
  const passed = bestResult && bestResult.score >= exam.passScore;

  return (
    <div
      data-exam-card="true"
      className="rounded-3xl border border-slate-800 bg-slate-900/95 p-4 flex flex-col justify-between gap-3 hover:border-amber-400/70 transition-colors shadow-lg"
    >
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span
            className={`px-2.5 py-0.5 rounded-lg text-[10px] font-black border ${isHsk2
              ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400/40'
              : 'bg-purple-500/20 text-purple-300 border-purple-400/40'
              }`}
          >
            {isHsk2 ? '🐣 HSK 2' : '🚀 HSK 3'} • Đề #{String(exam.examNumber).padStart(2, '0')}
          </span>

          {bestResult ? (
            <span
              className={`px-2 py-0.5 rounded-lg text-[10px] font-black border ${passed
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
                : 'bg-amber-500/20 text-amber-300 border-amber-400/40'
                }`}
            >
              {passed ? '🏆 Đạt' : '📝 Đã làm'}: {bestResult.score}/100
            </span>
          ) : (
            <span className="text-[10px] font-bold text-slate-500">Chưa làm</span>
          )}
        </div>

        <h3 className="text-sm sm:text-base font-black text-white leading-snug line-clamp-2">
          {exam.title}
        </h3>
        <p className="text-[11px] text-amber-300/90 font-semibold line-clamp-2">
          {exam.subtitle}
        </p>

        <div className="flex flex-wrap gap-1 pt-1">
          {(exam.vocabFocus || []).slice(0, 5).map((v, i) => (
            <span
              key={i}
              className="px-1.5 py-0.5 rounded bg-slate-950 border border-slate-800 text-[10px] text-cyan-300 font-bold"
            >
              {v}
            </span>
          ))}
        </div>
      </div>

      <div className="pt-2.5 border-t border-slate-800/80 space-y-2">
        <div className="flex items-center justify-between text-[10px] text-slate-400 font-bold">
          <span>⏱️ {Math.max(55, exam.durationMinutes || 55)} phút</span>
          <span>📋 {HSK_TARGET_QUESTIONS} câu (0 trùng)</span>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => onStartExam(normalizeLegacyExam(exam), 'exam')}
            className="px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-rose-600 to-amber-600 hover:brightness-110 text-white text-[11px] font-black flex items-center justify-center gap-1 cursor-pointer shadow"
          >
            <Play className="h-3 w-3" />
            <span>Thi Thử</span>
          </button>
          <button
            type="button"
            onClick={() => onStartExam(normalizeLegacyExam(exam), 'practice')}
            className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-cyan-600 text-cyan-200 hover:text-white border border-cyan-500/30 text-[11px] font-black flex items-center justify-center gap-1 cursor-pointer transition-colors"
          >
            <BookOpen className="h-3 w-3" />
            <span>Luyện Tập</span>
          </button>
        </div>
      </div>
    </div>
  );
});

export default function HskExamSuite({
  initialLevel = 'all',
  onOpenVocabForLevel,
  onNavigateTab,
  addToast
}) {
  const [hubTab, setHubTab] = useState(() => {
    try {
      const target = sessionStorage.getItem('kids_hsk_target_hub');
      if (target && ['cbt', 'super1200', 'legacy100', 'records'].includes(target)) {
        sessionStorage.removeItem('kids_hsk_target_hub');
        return target;
      }
    } catch {}
    return 'cbt';
  }); // 'cbt' | 'super1200' | 'legacy100' | 'records'
  const [recordsSubTab, setRecordsSubTab] = useState('history'); // 'history' | 'wrong_book'
  const [cbtLevelFilter, setCbtLevelFilter] = useState(initialLevel === 'all' ? 'all' : String(initialLevel));
  const [curatedExams, setCuratedExams] = useState([]);
  const [cbtLoading, setCbtLoading] = useState(true);
  const [cbtLoadErr, setCbtLoadErr] = useState('');

  // +1,200 Super HSK Exams Catalog state (100/Level + 100/Section)
  const [superScope, setSuperScope] = useState('section'); // 'section' | 'level'
  const [superLevel, setSuperLevel] = useState(initialLevel === 'all' ? 2 : Math.min(7, Math.max(1, Number(initialLevel) || 2)));
  const [superSection, setSuperSection] = useState('listening');
  const [superSearch, setSuperSearch] = useState('');
  const [superPage, setSuperPage] = useState(1);
  const superTotals = useMemo(() => getHskSuperCatalogTotals(), []);
  const [photoBuilderMode, setPhotoBuilderMode] = useState(() => {
    try {
      const pm = sessionStorage.getItem('kids_hsk_open_photo_mode');
      if (pm === 'exam' || pm === 'drill') {
        sessionStorage.removeItem('kids_hsk_open_photo_mode');
        return pm;
      }
    } catch {}
    return null;
  }); // null | 'exam' | 'drill'
  const [savedDraft, setSavedDraft] = useState(() => loadExamDraft('hsk'));
  const [sheetFilter, setSheetFilter] = useState('all'); // 'all' | 'unanswered' | 'flagged'
  const [mobilePaletteOpen, setMobilePaletteOpen] = useState(false);
  const [mobileDisplayToolsOpen, setMobileDisplayToolsOpen] = useState(false);
  const [examDndActive, setExamDndActive] = useState(() => getExamDndState().active);
  const [selectedDifficulty, setSelectedDifficulty] = useState(DEFAULT_EXAM_DIFFICULTY);
  const [autoReadFeedback, setAutoReadFeedback] = useState(true);
  const [autoAdvanceState, setAutoAdvanceState] = useState(null);
  const [lobbyExportBusy, setLobbyExportBusy] = useState('');
  const [sourceExamBeforeRetry, setSourceExamBeforeRetry] = useState(null);

  // Adaptive generator controls
  const [genLevel, setGenLevel] = useState(initialLevel === 'all' ? 1 : Number(initialLevel) || 1);
  const [genCount, setGenCount] = useState(20);
  const [genSkill, setGenSkill] = useState('all');
  const [genBusy, setGenBusy] = useState(false);

  // History & Wrong book
  const [cbtHistory, setCbtHistory] = useState(() => loadCbtHistory());
  const [wrongBook, setWrongBook] = useState(() => loadWrongBook());
  const [wrongFilterLv, setWrongFilterLv] = useState('all');

  // Legacy 100-exam filters & saved map
  const [levelFilter, setLevelFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [resultsMap, setResultsMap] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_RESULTS_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Pre-exam instruction prompt for strict 'exam' CBT launches
  const [preExamPrompt, setPreExamPrompt] = useState(null); // { exam, mode }
  const [expandingExam, setExpandingExam] = useState(false);

  // Active CBT Runner state
  const [activeExam, setActiveExam] = useState(null);
  const [examMode, setExamMode] = useState('practice'); // 'exam' | 'practice'
  const [currentQIdx, setCurrentQIdx] = useState(0);
  const [sheetPage, setSheetPage] = useState(0);
  const [answers, setAnswers] = useState({});
  const [flaggedMap, setFlaggedMap] = useState({}); // { qIdx: true }
  const [audioPlays, setAudioPlays] = useState({}); // { qIdx: number }
  const [fontScale, setFontScale] = useState('md'); // 'sm' | 'md' | 'lg'
  const [paperMode, setPaperMode] = useState(false); // Cosmic Dark Cổ Việt Mực Đêm default!
  const [showPinyinHint, setShowPinyinHint] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [subState, setSubState] = useState(() => getLocalSubscriptionState());
  useEffect(() => subscribeSubscriptionState(setSubState), []);
  const currentUserObj = useMemo(() => {
    try { return JSON.parse(localStorage.getItem('v5_user_info') || 'null'); } catch { return null; }
  }, []);
  const effectiveUserTier = getEffectiveUserTier(currentUserObj);
  const adminUnrestrictedTier = isAdminUnrestricted(currentUserObj);
  const [lastAttemptSummary, setLastAttemptSummary] = useState(null);
  const [reviewFilter, setReviewFilter] = useState('all'); // 'all' | 'wrong' | 'flagged'
  const [confirmSubmitWarn, setConfirmSubmitWarn] = useState(false);

  // Timers (real-time official CTI total + per-section + per-question pace + HSK 6 memory countdown)
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [totalBudgetSec, setTotalBudgetSec] = useState(2400);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [sectionBudgetSec, setSectionBudgetSec] = useState({});
  const [sectionLeftSec, setSectionLeftSec] = useState({});
  const [sectionElapsedSec, setSectionElapsedSec] = useState({});
  const [questionTimeMap, setQuestionTimeMap] = useState({});
  const [timeWarningBanner, setTimeWarningBanner] = useState('');
  const [memoryTimers, setMemoryTimers] = useState({}); // { qIdx: { left, hidden } }
  const warnedMilestonesRef = useRef(new Set());

  // Lazy AI explain inside post-exam review
  const [aiExplainMap, setAiExplainMap] = useState({});
  const [aiBusyId, setAiBusyId] = useState(null);

  useEffect(() => {
    if (initialLevel !== 'all') {
      const lv = Math.min(7, Math.max(1, Number(initialLevel) || 1));
      setCbtLevelFilter(String(lv));
      setGenLevel(lv);
      setHubTab('cbt');
    }
  }, [initialLevel]);

  // Load 14 curated flagship CBT exams (lazy JSON)
  useEffect(() => {
    let alive = true;
    setCbtLoading(true);
    loadHskCbtExams()
      .then((list) => {
        if (alive) setCuratedExams(list);
      })
      .catch((err) => {
        if (alive) setCbtLoadErr(err?.message || 'Không thể tải danh sách đề thi CBT HSK 1–9.');
      })
      .finally(() => {
        if (alive) setCbtLoading(false);
      });
    return () => { alive = false; };
  }, []);

  // Listen to vault/CBT updates across tabs & cloud sync
  useEffect(() => {
    const syncState = () => {
      setCbtHistory(loadCbtHistory());
      setWrongBook(loadWrongBook());
      try {
        const saved = localStorage.getItem(STORAGE_RESULTS_KEY);
        if (saved) setResultsMap(JSON.parse(saved));
      } catch { }
    };
    const unsubDnd = subscribeExamDnd((st) => setExamDndActive(Boolean(st?.active)));
    window.addEventListener(HSK_CBT_EVENT, syncState);
    window.addEventListener('kids-vault-restored', syncState);
    return () => {
      unsubDnd();
      exitExamSession();
      window.removeEventListener(HSK_CBT_EVENT, syncState);
      window.removeEventListener('kids-vault-restored', syncState);
      stopSpeaking();
    };
  }, []);

  // Automatically engage Exam Do-Not-Disturb Focus Mode while actively taking an HSK exam
  useEffect(() => {
    if (activeExam && !submitted) {
      enterExamSession({
        examTitle: activeExam.title || `HSK ${activeExam.level}`,
        examLang: 'zh',
        examMode
      });
    } else {
      exitExamSession();
    }
  }, [activeExam, submitted, examMode]);

  const bestCbtById = useMemo(() => getBestScoreByExamId(cbtHistory), [cbtHistory]);
  const passedLegacyCount = useMemo(
    () => Object.values(resultsMap).filter((r) => r && r.score >= 60).length,
    [resultsMap]
  );

  // Filtered curated CBT exams
  const visibleCbtExams = useMemo(() => {
    if (cbtLevelFilter === 'all') return curatedExams;
    return curatedExams.filter((ex) => ex.level === Number(cbtLevelFilter));
  }, [curatedExams, cbtLevelFilter]);

  // Filtered legacy 100 exams
  const filteredLegacyExams = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return HSK_EXAMS_DATABASE.filter((ex) => {
      if (levelFilter !== 'all' && ex.level !== Number(levelFilter)) return false;
      const res = resultsMap[ex.id];
      if (statusFilter === 'passed' && (!res || res.score < ex.passScore)) return false;
      if (statusFilter === 'todo' && res) return false;
      if (!q) return true;
      return `${ex.examNumber} ${ex.title} ${ex.subtitle} ${(ex.vocabFocus || []).join(' ')}`.toLowerCase().includes(q);
    });
  }, [levelFilter, statusFilter, searchQuery, resultsMap]);

  useEffect(() => {
    setCurrentPage(1);
  }, [levelFilter, statusFilter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredLegacyExams.length / LEGACY_EXAMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const visibleLegacyExams = useMemo(() => {
    const start = (safePage - 1) * LEGACY_EXAMS_PER_PAGE;
    return filteredLegacyExams.slice(start, start + LEGACY_EXAMS_PER_PAGE);
  }, [filteredLegacyExams, safePage]);

  const resultsMapRef = useRef(resultsMap);
  resultsMapRef.current = resultsMap;

  const saveLegacyExamResult = useCallback((exam, summary) => {
    const prev = resultsMapRef.current;
    const oldBest = prev[exam.id]?.score ?? -1;
    const wasPassed = oldBest >= (exam.passScore || 60);
    const nowPassed = summary.totalScore >= (exam.passScore || 60);
    const next = {
      ...prev,
      [exam.id]: {
        score: Math.max(oldBest, summary.totalScore),
        lastScore: summary.totalScore,
        correctCount: summary.totalCorrect,
        updatedAt: Date.now()
      }
    };
    resultsMapRef.current = next;
    setResultsMap(next);
    try {
      localStorage.setItem(STORAGE_RESULTS_KEY, JSON.stringify(next));
    } catch { }
    if (oldBest < 0) {
      awardLearningStars(nowPassed ? 10 : 3, 'hsk_mock_exam', `${exam.title} (${summary.totalScore}/100)`);
    } else if (!wasPassed && nowPassed) {
      awardLearningStars(8, 'hsk_mock_exam_pass', `${exam.title} (${summary.totalScore}/100)`);
    }
  }, []);

  const launchExamNow = useCallback(async (exam, mode = 'practice', diffOverride = null) => {
    const diffId = diffOverride || selectedDifficulty || DEFAULT_EXAM_DIFFICULTY;
    if (!exam?.isWrongBookDrill) {
      const hskGate = evaluateExamSuiteAccess({
        suite: 'hsk',
        hskLevel: Number(exam?.level) || 1,
        difficulty: diffId,
        userTier: effectiveUserTier,
        isAdmin: adminUnrestrictedTier
      });
      if (!hskGate.allowed) {
        addToast?.(hskGate.summaryText, 'warning');
        openSubscriptionUpgradeModal({ tier: hskGate.requiredTier, reason: hskGate.summaryText });
        return;
      }
    }
    stopSpeaking();
    cancelAutoAdvanceRef.current?.();
    let readyExam = exam;
    if (!exam.isWrongBookDrill && !exam.isPhotoAnchored && (exam.questions?.length || 0) < HSK_TARGET_QUESTIONS) {
      setExpandingExam(true);
      try {
        readyExam = await expandHskExamTo100(exam);
      } catch {
        readyExam = exam;
      } finally {
        setExpandingExam(false);
      }
    }
    if (!readyExam.isWrongBookDrill && !readyExam.isPhotoAnchored) {
      readyExam = applyDifficultyToExam(readyExam, diffId, 'zh');
      setSourceExamBeforeRetry(readyExam);
    } else if (!readyExam.isWrongBookDrill) {
      setSourceExamBeforeRetry(readyExam);
    }
    const bp = getTierBlueprint(readyExam.level);
    const strictLockPinyin = mode === 'exam' && ((!bp.strictPinyinAllowed && !readyExam.isLegacy) || Boolean(readyExam.forceHidePinyin));
    const initMem = {};
    (readyExam.questions || []).forEach((q, idx) => {
      if (q.memoryReadSec) {
        initMem[idx] = { left: q.memoryReadSec, hidden: false };
      }
    });
    const timers = readyExam.sectionTimers || buildOfficialHskSectionTimers(readyExam.level, readyExam.questions || []);
    const initElapsed = {};
    Object.keys(timers.budgetSec).forEach((sk) => { initElapsed[sk] = 0; });
    warnedMilestonesRef.current = new Set();

    setPreExamPrompt(null);
    setActiveExam(readyExam);
    setExamMode(mode);
    setCurrentQIdx(0);
    setSheetPage(0);
    setAnswers({});
    setFlaggedMap({});
    setAudioPlays({});
    setMemoryTimers(initMem);
    setSubmitted(false);
    setLastAttemptSummary(null);
    setReviewFilter('all');
    setConfirmSubmitWarn(false);
    setAiExplainMap({});
    setSectionBudgetSec(timers.budgetSec);
    setSectionLeftSec({ ...timers.budgetSec });
    setSectionElapsedSec(initElapsed);
    setQuestionTimeMap({});
    setTimeWarningBanner('');
    setTotalBudgetSec(timers.totalSec);
    setSecondsLeft(timers.totalSec);
    setElapsedSec(0);
    setShowPinyinHint(!strictLockPinyin && (mode === 'practice' || bp.strictPinyinAllowed));
    scrollToTop(true);
  }, [selectedDifficulty]);

  // Auto-follow current question page in 24-cell Answer Sheet
  useEffect(() => {
    setSheetPage(Math.floor(currentQIdx / 24));
  }, [currentQIdx]);

  // Filtered Super 1,200 HSK Catalog
  const rawSuperCatalog = useMemo(() => {
    return superScope === 'section'
      ? getHskSectionSuperCatalog(superSection)
      : getHskLevelSuperCatalog(superLevel);
  }, [superScope, superSection, superLevel]);

  const filteredSuperCatalog = useMemo(() => {
    const q = superSearch.trim().toLowerCase();
    if (!q) return rawSuperCatalog;
    return rawSuperCatalog.filter((ex) =>
      `${ex.examNumber} ${ex.codeLabel} ${ex.title} ${ex.subtitle} ${ex.themeVi} ${ex.themeZh}`.toLowerCase().includes(q)
    );
  }, [rawSuperCatalog, superSearch]);

  useEffect(() => {
    setSuperPage(1);
  }, [superScope, superSection, superLevel, superSearch]);

  const superTotalPages = Math.max(1, Math.ceil(filteredSuperCatalog.length / LEGACY_EXAMS_PER_PAGE));
  const safeSuperPage = Math.min(superPage, superTotalPages);
  const visibleSuperExams = useMemo(() => {
    const start = (safeSuperPage - 1) * LEGACY_EXAMS_PER_PAGE;
    return filteredSuperCatalog.slice(start, start + LEGACY_EXAMS_PER_PAGE);
  }, [filteredSuperCatalog, safeSuperPage]);

  const handleLaunchSuperExam = useCallback(async (meta, mode = 'practice') => {
    if (expandingExam) return;
    setExpandingExam(true);
    try {
      const built = await buildHskSuperExam(meta);
      built._superMeta = meta;
      if (mode === 'exam') {
        setPreExamPrompt({ exam: built, mode: 'exam' });
        scrollToTop(true);
      } else {
        await launchExamNow(built, 'practice');
      }
    } catch (err) {
      addToast?.(err?.message || 'Không thể khởi tạo siêu đề lúc này.', 'error');
    } finally {
      setExpandingExam(false);
    }
  }, [expandingExam, launchExamNow, addToast]);

  const handleResumeDraft = useCallback(async () => {
    if (!savedDraft) return;
    let base = null;
    if (savedDraft.examKind === 'super' && savedDraft.examMeta) {
      base = await buildHskSuperExam(savedDraft.examMeta);
      base._superMeta = savedDraft.examMeta;
    } else if (savedDraft.examKind === 'legacy') {
      const rawLeg = HSK_EXAMS_DATABASE.find((e) => e.id === savedDraft.examId);
      if (rawLeg) base = normalizeLegacyExam(rawLeg);
    } else {
      base = curatedExams.find((e) => e.id === savedDraft.examId) || null;
    }
    if (!base) {
      clearExamDraft('hsk');
      setSavedDraft(null);
      return;
    }
    await launchExamNow(base, savedDraft.examMode || 'practice');
    setAnswers(savedDraft.answers || {});
    setFlaggedMap(savedDraft.flaggedMap || {});
    setCurrentQIdx(Math.min((base.questions?.length || 100) - 1, savedDraft.currentQIdx || 0));
    if (savedDraft.secondsLeft > 0) setSecondsLeft(savedDraft.secondsLeft);
    if (savedDraft.elapsedSec > 0) setElapsedSec(savedDraft.elapsedSec);
    if (savedDraft.sectionLeftSec && Object.keys(savedDraft.sectionLeftSec).length > 0) setSectionLeftSec(savedDraft.sectionLeftSec);
    if (savedDraft.sectionElapsedSec && Object.keys(savedDraft.sectionElapsedSec).length > 0) setSectionElapsedSec(savedDraft.sectionElapsedSec);
    addToast?.(`Đã khôi phục bài thi tại câu #${(savedDraft.currentQIdx || 0) + 1}`, 'success');
  }, [savedDraft, curatedExams, launchExamNow, addToast]);

  // Pro Auto-Save Draft whenever answers / currentQIdx / flags change during an active exam
  useEffect(() => {
    if (!activeExam || submitted || activeExam.isWrongBookDrill) return;
    const qs = activeExam.questions || [];
    const ansCnt = qs.filter((_, idx) => {
      const r = answers[idx];
      if (r === undefined || r === null || r === '') return false;
      if (Array.isArray(r) && r.length === 0) return false;
      if (typeof r === 'object' && !Array.isArray(r) && !r.text && !r.recorded && !r.pronunciation) return false;
      return true;
    }).length;
    if (ansCnt === 0 && currentQIdx === 0) return;
    const examKind = activeExam._superMeta ? 'super' : activeExam.isLegacy ? 'legacy' : 'cbt';
    saveExamDraft('hsk', {
      examId: activeExam.id,
      examTitle: activeExam.title,
      examKind,
      examMeta: activeExam._superMeta || null,
      examMode,
      currentQIdx,
      totalQuestions: qs.length,
      answeredCount: ansCnt,
      answers,
      flaggedMap,
      secondsLeft,
      totalBudgetSec,
      elapsedSec,
      sectionBudgetSec,
      sectionLeftSec,
      sectionElapsedSec
    });
    setSavedDraft(loadExamDraft('hsk'));
  }, [activeExam, submitted, answers, flaggedMap, currentQIdx, examMode]); // eslint-disable-line react-hooks/exhaustive-deps

  // Pro Keyboard Navigation (1-4 / A-D select option, Left/Right nav, F flag, R replay audio)
  useEffect(() => {
    if (!activeExam || submitted) return undefined;
    const onKeyDown = (e) => {
      const tag = String(e.target?.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target?.isContentEditable) return;
      const qs = activeExam.questions || [];
      const q = qs[currentQIdx];
      if (!q) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        stopSpeaking();
        cancelAutoAdvanceRef.current?.();
        setCurrentQIdx((i) => Math.min(qs.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stopSpeaking();
        cancelAutoAdvanceRef.current?.();
        setCurrentQIdx((i) => Math.max(0, i - 1));
      } else if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        setFlaggedMap((p) => ({ ...p, [currentQIdx]: !p[currentQIdx] }));
      } else if (e.key.toLowerCase() === 'r' && (q.audioText || q.transcriptZh)) {
        e.preventDefault();
        playQuestionAudio(q.audioText || q.transcriptZh, false);
      } else if (Array.isArray(q.options) && q.options.length > 0) {
        const keyMap = { '1': 0, '2': 1, '3': 2, '4': 3, a: 0, b: 1, c: 2, d: 3 };
        const picked = keyMap[e.key.toLowerCase()];
        if (picked !== undefined && picked < q.options.length) {
          const isPracticeLocked = examMode === 'practice' && answers[currentQIdx] !== undefined && answers[currentQIdx] !== null;
          if (!isPracticeLocked) {
            e.preventDefault();
            handleAnswerSelectRef.current?.(picked, currentQIdx);
          }
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeExam, submitted, currentQIdx, examMode, answers]);

  const handleRequestStartExam = useCallback((exam, mode = 'practice') => {
    if (mode === 'exam' && !exam.isLegacy && !exam.isWrongBookDrill) {
      setPreExamPrompt({ exam, mode });
      scrollToTop(true);
      return;
    }
    launchExamNow(exam, mode);
  }, [launchExamNow]);

  const handleGenerateAdaptive = useCallback(async (presetCount = genCount, presetSkill = genSkill) => {
    if (genBusy) return;
    setGenBusy(true);
    try {
      const bp = getTierBlueprint(genLevel);
      const count = presetCount === 'official' ? Math.min(80, bp.officialQuestions) : Number(presetCount) || 20;
      const skillLabel = presetSkill === 'all' ? 'Đủ Kỹ Năng' : (SKILL_META[presetSkill]?.label || presetSkill);
      const exam = await generateAdaptiveHskExam({
        level: genLevel,
        targetCount: count,
        skillFilter: presetSkill,
        presetLabel: `Tự Tạo ${skillLabel}`
      });
      launchExamNow(exam, 'practice');
    } catch (err) {
      addToast?.(err?.message || 'Không thể tạo đề thích ứng lúc này.', 'error');
    } finally {
      setGenBusy(false);
    }
  }, [genBusy, genLevel, genCount, genSkill, launchExamNow, addToast]);

  const handleSubmitExam = useCallback(() => {
    if (!activeExam || submitted) return;
    stopSpeaking();
    cancelAutoAdvanceRef.current?.();
    const summary = computeCbtExamScore(activeExam, answers);

    if (activeExam.isLegacy) {
      saveLegacyExamResult(activeExam, summary);
    }
    const recorded = recordCbtAttempt({
      exam: activeExam,
      answers,
      mode: examMode,
      elapsedSec,
      scoreSummary: summary
    });
    setCbtHistory(recorded.history);
    setWrongBook(loadWrongBook());
    // Sync every wrong HSK CBT question cleanly using index-keyed answers & `evalRes.correct` (batched: 1 single write!)
    beginMistakeBatch();
    try {
      const qs = Array.isArray(activeExam.questions) ? activeExam.questions : [];
      qs.forEach((q, qi) => {
        const chosenVal = answers[qi];
        const evalRes = evaluateCbtQuestion(q, chosenVal);
        if (!evalRes?.correct) {
          const rawOpts = Array.isArray(q.options) ? q.options : [];
          const keyIdx = Number(q.correctIndex ?? q.answer);
          const correctText =
            typeof q.correctAnswer === 'string' && q.correctAnswer.trim()
              ? q.correctAnswer
              : Number.isFinite(keyIdx) && rawOpts[keyIdx]
                ? (typeof rawOpts[keyIdx] === 'string' ? rawOpts[keyIdx] : (rawOpts[keyIdx]?.text || rawOpts[keyIdx]?.label || ''))
                : String(q.sampleAnswer || evalRes?.note || '');
          const chosenText =
            typeof chosenVal === 'number' && rawOpts[chosenVal]
              ? (typeof rawOpts[chosenVal] === 'string' ? rawOpts[chosenVal] : (rawOpts[chosenVal]?.text || rawOpts[chosenVal]?.label || ''))
              : String(chosenVal ?? '(Bỏ trống)');
          recordDetailedMistake({
            exercise: {
              uid: `hsk_cbt:${activeExam.id}:${q.id ?? qi}`,
              mode: 'grammar_theory',
              lang: 'zh',
              level: `HSK ${activeExam.level || 1}`,
              tier: Math.min(10, Number(activeExam.level) || 1),
              term: q.targetWord || q.hanzi || correctText,
              phonetic: q.pinyin || '',
              meaning: q.meaningVi || q.translation || '',
              prompt: q.promptZh || q.question || q.prompt || q.passageZh || `Câu HSK #${qi + 1}`,
              subPrompt: [q.section, q.promptPinyin, q.passageZh && q.passageZh !== q.promptZh ? q.passageZh : ''].filter(Boolean).join(' • '),
              sentence: q.audioText || q.transcriptZh || '',
              sentenceVi: q.explanation || '',
              explanation: q.explanation || q.rationale || '',
              answerDisplay: correctText,
              options: rawOpts.map((o, oi) => ({
                id: `hsk_${oi}`,
                label: typeof o === 'string' ? o : (o?.text || o?.label || String(o)),
                sub: typeof o === 'object' ? (o?.pinyin || '') : '',
                isCorrect: Number.isFinite(keyIdx) ? oi === keyIdx : (typeof o === 'string' ? o : o?.text) === correctText
              }))
            },
            chosenAnswer: chosenText,
            elapsedSec: Math.max(1, Math.round((Number(questionTimeMap[qi]) || (Number(elapsedSec) / Math.max(1, qs.length))))),
            source: 'hsk_exam',
            sourceLabel: `🀄 ${activeExam.title || `Đề Thi HSK ${activeExam.level || 1}`}`
          });
        }
      });
    } catch {} finally {
      endMistakeBatch();
    }
    clearExamDraft('hsk');
    setSavedDraft(null);
    setLastAttemptSummary({ ...summary, wrongAdded: recorded.wrongAdded });
    setSubmitted(true);
    setConfirmSubmitWarn(false);
    setMobilePaletteOpen(false);
    scrollToTop(true);
  }, [activeExam, submitted, answers, examMode, elapsedSec, questionTimeMap, saveLegacyExamResult]);

  const handleSubmitExamRef = useRef(handleSubmitExam);
  handleSubmitExamRef.current = handleSubmitExam;
  const examAutoAdvanceTimerRef = useRef(null);
  const autoAdvanceIntervalRef = useRef(null);
  const [autopilotCfg, setAutopilotCfg] = useState(() => getAutopilotConfig());

  const cancelAutoAdvance = useCallback(() => {
    if (examAutoAdvanceTimerRef.current) {
      if (typeof examAutoAdvanceTimerRef.current === 'function') examAutoAdvanceTimerRef.current();
      else clearTimeout(examAutoAdvanceTimerRef.current);
      examAutoAdvanceTimerRef.current = null;
    }
    if (autoAdvanceIntervalRef.current) {
      clearInterval(autoAdvanceIntervalRef.current);
      autoAdvanceIntervalRef.current = null;
    }
    setAutoAdvanceState(null);
  }, []);

  const cancelAutoAdvanceRef = useRef(cancelAutoAdvance);
  cancelAutoAdvanceRef.current = cancelAutoAdvance;

  const handleJumpNextNow = useCallback(() => {
    const qsLen = activeExam?.questions?.length || 0;
    cancelAutoAdvance();
    stopSpeaking();
    setCurrentQIdx((i) => Math.min(Math.max(0, qsLen - 1), i + 1));
  }, [activeExam, cancelAutoAdvance]);

  const handleAnswerSelect = useCallback((val, qIdxOverride = null) => {
    if (!activeExam || submitted) return;
    const targetIdx = qIdxOverride !== null ? qIdxOverride : currentQIdx;
    const qs = activeExam.questions || [];
    const q = qs[targetIdx];
    if (!q) return;

    setAnswers((prev) => ({ ...prev, [targetIdx]: val }));
    cancelAutoAdvance();

    const isSingleChoice =
      Array.isArray(q.options) &&
      q.options.length >= 2 &&
      (typeof val === 'number' || (typeof val === 'string' && val.length <= 3));

    if (
      !isSingleChoice ||
      targetIdx >= qs.length - 1 ||
      !isAutopilotFeatureActive('autoAdvance')
    ) {
      return;
    }

    const ev = examMode === 'practice' ? evaluateCbtQuestion(q, val) : null;
    const verdict = ev ? (ev.correct ? 'correct' : 'wrong') : 'selected';
    const baseMs = Math.max(850, Number(autopilotCfg.examAdvanceMs) || 1600);
    const totalMs = verdict === 'wrong' ? Math.max(baseMs + 900, 2400) : baseMs;

    // Optional practice auto-read of the correct Chinese answer before switching
    if (examMode === 'practice' && autoReadFeedback && ev && !ev.correct && q.options?.[Number(q.correctIndex)]?.text) {
      try {
        playQuestionAudio(q.options[Number(q.correctIndex)].text, false);
      } catch {}
    }

    const startTs = Date.now();
    setAutoAdvanceState({
      active: true,
      remainingMs: totalMs,
      totalMs,
      waitingSpeech: false,
      verdict,
      nextNumber: targetIdx + 2
    });

    autoAdvanceIntervalRef.current = setInterval(() => {
      const rem = Math.max(0, totalMs - (Date.now() - startTs));
      setAutoAdvanceState((prev) => (prev?.active ? { ...prev, remainingMs: rem } : null));
    }, 100);

    examAutoAdvanceTimerRef.current = scheduleAfterSpeech(
      () => {
        cancelAutoAdvance();
        setCurrentQIdx((i) => Math.min(qs.length - 1, i + 1));
      },
      {
        minDelayMs: totalMs,
        settleMs: 360,
        onWaitingStateChange: (waiting) => {
          setAutoAdvanceState((prev) => (prev?.active ? { ...prev, waitingSpeech: waiting } : null));
        }
      }
    );
  }, [activeExam, submitted, currentQIdx, examMode, autopilotCfg.examAdvanceMs, autoReadFeedback, cancelAutoAdvance]);

  const handleAnswerSelectRef = useRef(handleAnswerSelect);
  handleAnswerSelectRef.current = handleAnswerSelect;

  useEffect(() => subscribeAutopilot(setAutopilotCfg), []);

  useEffect(() => () => cancelAutoAdvance(), [cancelAutoAdvance]);

  // Save smart-resume metadata (audio auto-play is handled cleanly by ExamAudioPlayerBar to prevent double-play!)
  useEffect(() => {
    if (!activeExam || submitted) return undefined;
    const q = activeExam.questions?.[currentQIdx];
    if (!q) return undefined;
    saveAutopilotResume('hsk_exam', {
      tab: 'chinese_dict',
      title: `${activeExam.title} (Câu ${currentQIdx + 1}/${activeExam.questions.length})`,
      subtitle: `HSK ${activeExam.level} • ${examMode === 'exam' ? 'Thi CBT' : 'Luyện tập'}`,
      icon: '📝'
    });
    return undefined;
  }, [activeExam, submitted, currentQIdx, examMode]);

  const handleLobbyExportDocx = useCallback(async (examObj, mode) => {
    if (!examObj || lobbyExportBusy) return;
    setLobbyExportBusy(mode);
    try {
      const ready = (examObj.questions?.length || 0) < HSK_TARGET_QUESTIONS
        ? await expandHskExamTo100(examObj)
        : examObj;
      const timers = buildOfficialHskSectionTimers(ready.level || 1, ready.questions || []);
      const { exportExamToWordDocx } = await import('../services/examWordExporter.js');
      const res = exportExamToWordDocx({
        exam: ready,
        mode,
        lang: 'zh',
        sectionBudgetSec: timers.budgetSec,
        skillMetaMap: SKILL_META
      });
      if (res?.ok) addToast?.(`Đã xuất file Word: ${res.fileName}`, 'success');
    } catch (err) {
      addToast?.(err?.message || 'Chưa thể xuất file Word lúc này.', 'error');
    } finally {
      setLobbyExportBusy('');
    }
  }, [lobbyExportBusy, addToast]);

  const lastDiagnostics = useMemo(() => {
    if (!submitted || !activeExam || !lastAttemptSummary) return null;
    const bp = getTierBlueprint(activeExam.level);
    return analyzeExamAttempt({
      exam: activeExam,
      answers,
      flaggedMap,
      questionTimeMap,
      sectionBudgetSec,
      sectionElapsedSec,
      summary: lastAttemptSummary,
      evaluateFn: evaluateCbtQuestion,
      skillMetaMap: SKILL_META,
      lang: 'zh',
      totalElapsedSec: elapsedSec,
      targetSecPerQuestion: bp.secPerQuestionTarget || 45
    });
  }, [submitted, activeExam, lastAttemptSummary, answers, flaggedMap, questionTimeMap, sectionBudgetSec, sectionElapsedSec, elapsedSec]);

  // Main real-time official countdown + per-section timer + per-question pace + HSK 6 memory timer
  useEffect(() => {
    if (!activeExam || submitted) return undefined;
    const curSkill = activeExam.questions?.[currentQIdx]?.skill || 'reading';
    const timer = setInterval(() => {
      setElapsedSec((e) => e + 1);
      setSectionElapsedSec((prev) => ({ ...prev, [curSkill]: (prev[curSkill] || 0) + 1 }));
      setQuestionTimeMap((prev) => ({ ...prev, [currentQIdx]: (prev[currentQIdx] || 0) + 1 }));

      if (examMode === 'exam') {
        setSecondsLeft((s) => {
          const next = Math.max(0, s - 1);
          if (next === 300 && !warnedMilestonesRef.current.has('total_5m')) {
            warnedMilestonesRef.current.add('total_5m');
            setTimeWarningBanner('Thông báo phòng thi CTI: Còn đúng 5 phút toàn bài — hãy kiểm tra phiếu trả lời!');
            playExamBellCue('exam_bell');
          } else if (next === 60 && !warnedMilestonesRef.current.has('total_1m')) {
            warnedMilestonesRef.current.add('total_1m');
            setTimeWarningBanner('Cảnh báo 1 phút cuối cùng — hệ thống sẽ tự động thu bài khi hết giờ!');
            playExamBellCue('exam_bell');
          }
          return next;
        });

        setSectionLeftSec((prev) => {
          const curVal = prev[curSkill];
          if (typeof curVal !== 'number') return prev;
          const nextVal = Math.max(0, curVal - 1);
          if (nextVal === 60 && !warnedMilestonesRef.current.has(`sec_${curSkill}_1m`)) {
            warnedMilestonesRef.current.add(`sec_${curSkill}_1m`);
            const sm = SKILL_META[curSkill]?.label || curSkill;
            setTimeWarningBanner(`Định mức phần ${sm} chỉ còn 1 phút — nên hoàn tất nhanh để chuyển sang phần tiếp theo.`);
            playExamBellCue('exam_bell');
          }
          return { ...prev, [curSkill]: nextVal };
        });
      }

      // Tick active HSK 6 memory reading countdown if current question has one
      setMemoryTimers((prev) => {
        const cur = prev[currentQIdx];
        if (!cur || cur.hidden || cur.left <= 0) return prev;
        const nextLeft = cur.left - 1;
        return {
          ...prev,
          [currentQIdx]: { left: nextLeft, hidden: nextLeft <= 0 }
        };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [activeExam, submitted, examMode, currentQIdx]);

  useEffect(() => {
    if (activeExam && !submitted && examMode === 'exam' && secondsLeft <= 0) {
      handleSubmitExamRef.current?.();
    }
  }, [activeExam, submitted, examMode, secondsLeft]);

  const formatTimer = (sec) => {
    const h = Math.floor(Math.max(0, sec) / 3600);
    const m = Math.floor((Math.max(0, sec) % 3600) / 60);
    const s = Math.max(0, sec) % 60;
    if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const askAiDeepExplain = async (q, idx) => {
    const key = q.id || `q-${idx}`;
    if (aiBusyId) return;
    setAiBusyId(key);
    try {
      const { askGlobalAiTutor } = await import('../services/globalAiEngine.js');
      const prompt = [
        `Giải thích chuyên sâu câu HSK ${activeExam.level === 7 ? '7–9' : activeExam.level} (${q.section}):`,
        q.passageZh ? `Đoạn đọc: ${q.passageZh.slice(0, 500)}` : '',
        `Câu hỏi: ${q.promptZh}`,
        q.options ? `Phương án: ${q.options.map((op, i) => `${String.fromCharCode(65 + i)}. ${op.text}`).join(' | ')}` : '',
        `Giải thích gốc: ${q.explanation}`,
        'Hãy phân tích thêm bẫy từ vựng / cấu trúc ngữ pháp cần nhớ để tránh lặp lại lỗi sai.'
      ].filter(Boolean).join('\n');
      const res = await askGlobalAiTutor({ query: prompt, mode: 'tutor', activeTab: 'chinese_dict' });
      setAiExplainMap((p) => ({ ...p, [key]: res?.reply || q.explanation }));
    } catch {
      setAiExplainMap((p) => ({ ...p, [key]: 'AI trực tuyến hiện chưa sẵn sàng — hãy xem kỹ giải thích chuẩn ngay phía trên.' }));
    } finally {
      setAiBusyId(null);
    }
  };

  // =========================================================================
  // PRE-EXAM INSTRUCTION LOBBY (Cổ Việt Heritage × Official CTI HSK 3.0 Briefing)
  // =========================================================================
  if (preExamPrompt && !activeExam) {
    const { exam } = preExamPrompt;
    const bp = getTierBlueprint(exam.level);

    return (
      <div data-exam-hall-root="true">
      <CoVietCornerFrame paperMode={paperMode} dataAttr={{ 'data-exam-lobby-card': 'true' }} className="max-w-4xl mx-auto shadow-2xl">
        <CoVietMeanderStrip tone="gold" />
        <div className="px-4 sm:px-6 py-3.5 border-b border-pink-300/30 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-2xl bg-gradient-to-br from-pink-500 to-fuchsia-600 text-white flex items-center justify-center text-lg shadow shrink-0">🐼</span>
            <div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <CoVietRedSeal text="PHÒNG THI HSK" sub={bp.code} />
                <span className="text-[10.5px] font-bold uppercase tracking-wider text-pink-300">
                  CTI 3.0 · {bp.cefr}
                </span>
              </div>
              <div className="text-sm sm:text-base font-extrabold mt-0.5">{exam.title}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setPreExamPrompt(null)}
            className="h-8 px-3 rounded-xl bg-white/10 hover:bg-white/20 border border-pink-300/35 text-xs font-extrabold cursor-pointer"
          >
            ← Quay lại kho đề
          </button>
        </div>
        <CoVietMeanderStrip tone="gold" />

        <div className="p-4 sm:p-5 space-y-4">
          <div className="space-y-1">
            <p className={`text-xs sm:text-sm font-bold ${paperMode ? 'text-[#7A1C22]' : 'text-[#F5D38A]'}`}>{exam.subtitle}</p>
            {exam.officialRef && <p className={`text-xs ${paperMode ? 'text-[#6A5745]' : 'text-slate-300'}`}>{exam.officialRef}</p>}
          </div>

          <div data-even-grid="true" className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className={`p-3 rounded-xl border text-center ${paperMode ? 'bg-[#FAF3E3] border-[#D8C49B]' : 'bg-[#1D172E] border-[#594626]'}`}>
              <div className={`text-base sm:text-lg font-black font-mono whitespace-nowrap ${paperMode ? 'text-[#8B1E24]' : 'text-rose-300'}`}>{bp.officialDurationMin} phút</div>
              <div className={`text-[10px] font-bold uppercase mt-0.5 ${paperMode ? 'text-[#6A5745]' : 'text-amber-200/85'}`}>Giờ thi thật CTI 3.0</div>
            </div>
            <div className={`p-3 rounded-xl border text-center ${paperMode ? 'bg-[#FAF3E3] border-[#D8C49B]' : 'bg-[#1D172E] border-[#594626]'}`}>
              <div className={`text-base sm:text-lg font-black font-mono whitespace-nowrap ${paperMode ? 'text-[#1E3A5F]' : 'text-sky-300'}`}>{HSK_TARGET_QUESTIONS} câu</div>
              <div className={`text-[10px] font-bold uppercase mt-0.5 ${paperMode ? 'text-[#6A5745]' : 'text-amber-200/85'}`}>Hội thoại 0 trùng</div>
            </div>
            <div className={`p-3 rounded-xl border text-center ${paperMode ? 'bg-[#FAF3E3] border-[#D8C49B]' : 'bg-[#1D172E] border-[#594626]'}`}>
              <div className={`text-base sm:text-lg font-black font-mono whitespace-nowrap ${paperMode ? 'text-[#166534]' : 'text-emerald-300'}`}>
                {bp.isIrtBand ? 'IRT 0–100' : `${exam.maxScore}đ`}
              </div>
              <div className={`text-[10px] font-bold uppercase mt-0.5 ${paperMode ? 'text-[#6A5745]' : 'text-amber-200/85'}`}>
                Đạt ≥ {exam.passScore}{bp.isIrtBand ? ' (Bậc 7)' : 'đ'}
              </div>
            </div>
            <div className={`p-3 rounded-xl border text-center ${paperMode ? 'bg-[#FAF3E3] border-[#D8C49B]' : 'bg-[#1D172E] border-[#594626]'}`}>
              <div className={`text-base sm:text-lg font-black font-mono whitespace-nowrap ${paperMode ? 'text-[#9A6B19]' : 'text-amber-300'}`}>{bp.strictAudioPlays} lượt</div>
              <div className={`text-[10px] font-bold uppercase mt-0.5 ${paperMode ? 'text-[#6A5745]' : 'text-amber-200/85'}`}>Quy chế Nghe Audio</div>
            </div>
          </div>

          {/* Official CTI 3.0 Section-by-Section Real-Time Schedule */}
          <div className={`p-4 rounded-xl border space-y-2.5 text-xs ${paperMode ? 'bg-[#FAF3E3] border-[#D8C49B] text-[#2B231D]' : 'bg-[#1A1528] border-[#4B3A20] text-slate-200'}`}>
            <div className={`font-black flex items-center gap-1.5 ${paperMode ? 'text-[#8B1E24]' : 'text-[#F5D38A]'}`}>
              <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
              <span>Cấu Trúc &amp; Biểu Thời Gian Thật Chuẩn CTI HSK 3.0 Mới Nhất ({bp.code}):</span>
            </div>
            <ul className={`space-y-1.5 list-disc list-inside font-medium ${paperMode ? 'text-[#3A2F25]' : 'text-slate-200'}`}>
              {(bp.officialParts || []).map((pt, i) => (
                <li key={i}>{pt}</li>
              ))}
            </ul>
            <div className={`pt-2 border-t text-[11.5px] leading-relaxed ${paperMode ? 'border-[#E2D0AA] text-[#5C4936]' : 'border-white/10 text-slate-300'}`}>
              <strong className={paperMode ? 'text-[#1A120B]' : 'text-[#F5D38A]'}>Đồng hồ thời gian thực:</strong> Phòng thi đếm ngược đồng thời <strong>từng phần thi</strong> + <strong>tổng thời gian toàn bài</strong> + <strong>tốc độ từng câu (giây/câu)</strong>, phát chuông nhắc ở mốc 5 phút và 1 phút cuối cùng.
            </div>
          </div>

          {/* Ultra-Detailed 2×2 Luxury Action Deck (Primary Launch + Word Export) */}
          <div className={`space-y-3 pt-4 border-t ${paperMode ? 'border-[#E2D0AA]' : 'border-[#4B3A20]'}`}>
            {/* Row 1: 2 Large Primary Exam Launch Cards */}
            <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                data-exam-touch-btn="true"
                disabled={expandingExam}
                onClick={() => launchExamNow(exam, 'practice')}
                style={{ minHeight: '72px' }}
                className="p-3.5 sm:p-4 rounded-2xl bg-[#1F1830] hover:bg-[#2B2142] border-2 border-[#C99B3B]/65 text-left flex items-center gap-3.5 cursor-pointer transition-colors shadow-lg disabled:opacity-50"
              >
                <span className="w-11 h-11 rounded-xl bg-[#34264E] border border-[#F5D38A]/45 text-[#F5D38A] flex items-center justify-center shrink-0">
                  <BookOpen className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1 space-y-0.5">
                  <span className="block text-sm sm:text-[15px] font-black text-[#F5D38A] leading-tight">
                    {expandingExam ? 'Đang nạp 100 câu hội thoại...' : 'Chế Độ Luyện Tập Tự Do'}
                  </span>
                  <span className="block text-[11.5px] text-slate-300 leading-snug">
                    Không áp lực giờ · Xem Pinyin, đáp án &amp; giải thích ngay
                  </span>
                </span>
              </button>

              <button
                type="button"
                data-exam-touch-btn="true"
                disabled={expandingExam}
                onClick={() => launchExamNow(exam, 'exam')}
                style={{ minHeight: '72px' }}
                className="p-3.5 sm:p-4 rounded-2xl bg-gradient-to-r from-[#8B1E24] via-[#A61C22] to-[#701318] hover:from-[#A6262E] hover:to-[#8B1E24] border-2 border-[#F5D38A]/70 text-left flex items-center gap-3.5 cursor-pointer shadow-xl transition-colors disabled:opacity-50"
              >
                <span className="w-11 h-11 rounded-xl bg-white/20 border border-white/35 text-[#FFF8E7] flex items-center justify-center shrink-0">
                  <Play className="h-5 w-5 fill-current" />
                </span>
                <span className="min-w-0 flex-1 space-y-0.5">
                  <span className="block text-sm sm:text-[15.5px] font-black text-[#FFF8E7] leading-tight">
                    {expandingExam ? 'Đang khởi tạo...' : `Bắt Đầu Thi Thật (${bp.officialDurationMin} Phút)`}
                  </span>
                  <span className="block text-[11.5px] text-[#FFE8B6] leading-snug">
                    Đếm ngược thật từng phần CTI 3.0 · Chấm điểm chuẩn {bp.code}
                  </span>
                </span>
              </button>
            </div>

            {/* Row 2: 2 Detailed Word (.docx) Export Cards */}
            <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                data-exam-touch-btn="true"
                disabled={Boolean(lobbyExportBusy)}
                onClick={() => handleLobbyExportDocx(exam, 'exam_paper')}
                style={{ minHeight: '62px' }}
                className="p-3 sm:p-3.5 rounded-2xl bg-[#131F38] hover:bg-[#1C2D50] border border-sky-400/45 text-left flex items-center gap-3 cursor-pointer transition-colors disabled:opacity-55"
              >
                <span className="w-10 h-10 rounded-xl bg-sky-500/20 border border-sky-400/40 text-sky-300 flex items-center justify-center shrink-0">
                  <FileDown className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1 space-y-0.5">
                  <span className="block text-xs sm:text-[13.5px] font-extrabold text-sky-100 leading-tight">
                    {lobbyExportBusy === 'exam_paper' ? 'Đang xuất file Word...' : 'Xuất Đề Thi Word (.docx)'}
                  </span>
                  <span className="block text-[11px] text-slate-300 leading-snug">
                    Bản in sạch chuẩn A4 · Đầy đủ 100 câu chữ Hán
                  </span>
                </span>
              </button>

              <button
                type="button"
                data-exam-touch-btn="true"
                disabled={Boolean(lobbyExportBusy)}
                onClick={() => handleLobbyExportDocx(exam, 'answer_key')}
                style={{ minHeight: '62px' }}
                className="p-3 sm:p-3.5 rounded-2xl bg-[#281E12] hover:bg-[#382917] border border-amber-400/50 text-left flex items-center gap-3 cursor-pointer transition-colors disabled:opacity-55"
              >
                <span className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-300 flex items-center justify-center shrink-0">
                  <KeyRound className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1 space-y-0.5">
                  <span className="block text-xs sm:text-[13.5px] font-extrabold text-amber-200 leading-tight">
                    {lobbyExportBusy === 'answer_key' ? 'Đang xuất đáp án...' : 'Xuất Đáp Án & Lời Giải (.docx)'}
                  </span>
                  <span className="block text-[11px] text-slate-300 leading-snug">
                    Bảng key, Tape Script &amp; giải thích chi tiết
                  </span>
                </span>
              </button>
            </div>
          </div>
        </div>
        <CoVietMeanderStrip tone="gold" />
      </CoVietCornerFrame>
      </div>
    );
  }

  // =========================================================================
  // ACTIVE EXAM RUNNER & SCORE REPORT VIEW
  // =========================================================================
  if (activeExam) {
    const bp = getTierBlueprint(activeExam.level);
    const questions = activeExam.questions || [];
    const currentQ = questions[currentQIdx];
    const strictLockPinyin = examMode === 'exam' && !submitted && !bp.strictPinyinAllowed && !activeExam.isLegacy;

    const answeredCount = questions.filter((_, idx) => {
      const r = answers[idx];
      if (r === undefined || r === null || r === '') return false;
      if (Array.isArray(r) && r.length === 0) return false;
      if (typeof r === 'object' && !Array.isArray(r) && !r.text && !r.recorded && !r.pronunciation && !r.fluency && !r.content) return false;
      return true;
    }).length;
    const flaggedCount = Object.values(flaggedMap).filter(Boolean).length;

    // Group questions by skill for section stepper
    const skillGroups = [];
    const seenSkills = new Map();
    questions.forEach((q, idx) => {
      const sk = q.skill || 'reading';
      if (!seenSkills.has(sk)) {
        const grp = { skill: sk, firstIdx: idx, indices: [] };
        seenSkills.set(sk, grp);
        skillGroups.push(grp);
      }
      seenSkills.get(sk).indices.push(idx);
    });

    return (
      <div data-exam-hall-root="true" className="space-y-2.5 sm:space-y-3">
        {/* Compact Cute Theme-Synced Sticky HSK Exam Top Bar + 1-Tap Do-Not-Disturb Toggle */}
        <div
          data-exam-sticky-bar="true"
          className="sticky top-[var(--mob-exam-sticky-top)] md:top-2 z-30 rounded-2xl overflow-hidden shadow-xl"
        >
          <CoVietMeanderStrip tone="gold" />
          <div className="px-2.5 py-2 sm:px-3.5 sm:py-2.5 space-y-1.5">
            {/* Row 1: Back · Cute Panda Emblem + Compact Title · Clock · Submit */}
            <div className="flex items-center justify-between gap-1.5 min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 flex-1">
                <button
                  type="button"
                  onClick={() => {
                    stopSpeaking();
                    exitExamSession();
                    setActiveExam(null);
                  }}
                  className="exam-header-btn h-8 px-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-pink-300/35 text-xs font-extrabold flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Kho Đề</span>
                </button>
                <span className="w-7 h-7 rounded-xl bg-gradient-to-br from-pink-500 to-fuchsia-600 text-white flex items-center justify-center text-sm shrink-0 shadow-sm" aria-hidden="true">
                  🐼
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <CoVietRedSeal text={`汉语水平考试 · ${bp.code}`} sub="CBT" />
                    {activeExam.difficultyMeta && (
                      <span className={`hidden sm:inline-flex px-2 py-0.5 rounded-full border text-[10px] font-black ${activeExam.difficultyMeta.badgeCls}`}>
                        {activeExam.difficultyMeta.emoji} {activeExam.difficultyMeta.shortLabel}
                      </span>
                    )}
                  </div>
                  <h3 className="exam-header-title text-[11.5px] sm:text-xs font-extrabold truncate mt-0.5">
                    {activeExam.title}
                  </h3>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {!submitted && (
                  <div className={`h-8 px-2.5 rounded-xl border font-mono font-black text-xs flex items-center gap-1 ${
                    examMode === 'exam' && secondsLeft <= 60
                      ? 'bg-rose-600 border-white text-white'
                      : 'bg-black/30 border-pink-300/40 text-pink-200'
                  }`}>
                    <Clock className="h-3.5 w-3.5 shrink-0" />
                    <span>{examMode === 'exam' ? formatTimer(secondsLeft) : formatTimer(elapsedSec)}</span>
                  </div>
                )}

                {!submitted && (
                  <button
                    type="button"
                    onClick={() => {
                      if (answeredCount < questions.length && !confirmSubmitWarn) {
                        setConfirmSubmitWarn(true);
                        return;
                      }
                      handleSubmitExam();
                    }}
                    className="exam-hall-play-btn h-8 px-2.5 sm:px-3.5 rounded-xl text-white text-[11.5px] font-black cursor-pointer shadow flex items-center gap-1"
                  >
                    <Award className="h-3.5 w-3.5 shrink-0" />
                    <span className="hidden sm:inline">交卷 · Nộp Bài</span>
                    <span className="sm:hidden">Nộp</span>
                    <span className="font-mono">({answeredCount}/{questions.length})</span>
                  </button>
                )}
              </div>
            </div>

            {/* Row 2: Compact Cute Focus DND Pill + Display Controls */}
            <div className="flex items-center justify-between gap-1.5 flex-wrap">
              <div className="flex items-center gap-1.5 flex-wrap">
                {!submitted && (
                  <button
                    type="button"
                    data-exam-dnd-toggle="true"
                    data-dnd-active={examDndActive ? 'true' : 'false'}
                    onClick={() => {
                      const next = toggleExamDndMode();
                      addToast?.(
                        next.active
                          ? '🔕 Đã BẬT chế độ Không Làm Phiền khi thi (ẩn thanh điều hướng, AI nổi & tạm dừng nhạc nền).'
                          : '🔔 Đã TẮT chế độ Không Làm Phiền — hiện lại thanh hệ thống.',
                        'info'
                      );
                    }}
                    className={`h-7 px-2.5 rounded-full border text-[10.5px] font-black inline-flex items-center gap-1 cursor-pointer transition-colors ${
                      examDndActive ? 'exam-dnd-pill-on' : 'exam-dnd-pill-off'
                    }`}
                    title="Bật/Tắt chế độ Không Làm Phiền khi thi"
                  >
                    {examDndActive ? <BellOff className="h-3 w-3 shrink-0" /> : <Bell className="h-3 w-3 shrink-0" />}
                    <span>{examDndActive ? 'Không Làm Phiền: BẬT' : 'Không Làm Phiền: TẮT'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setMobileDisplayToolsOpen((v) => !v)}
                  className="sm:hidden exam-header-btn h-7 px-2 rounded-full border border-pink-300/35 bg-white/10 text-[10.5px] font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <SlidersHorizontal className="h-3 w-3" />
                  <span>Cỡ chữ &amp; Pinyin</span>
                </button>
              </div>

              <div className={`${mobileDisplayToolsOpen ? 'flex' : 'hidden sm:flex'} items-center gap-1.5 flex-wrap`}>
                <button
                  type="button"
                  onClick={() => setPaperMode((v) => !v)}
                  className="exam-header-btn h-7 px-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-pink-300/35 text-[10.5px] font-bold cursor-pointer"
                  title="Chuyển giữa nền Đồng Bộ Hệ Thống và Giấy Đọc Sáng"
                >
                  {paperMode ? '🌸 Giấy Sáng' : '✨ Đồng Bộ Hệ Thống'}
                </button>

                <div className="flex items-center h-7 rounded-full bg-black/25 border border-pink-300/30 overflow-hidden text-[10.5px] font-bold">
                  {['sm', 'md', 'lg'].map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setFontScale(sz)}
                      className={`h-full px-2 cursor-pointer ${fontScale === sz ? 'exam-hall-pill-active text-white' : 'text-pink-100 hover:bg-white/10'}`}
                    >
                      {sz === 'sm' ? 'A-' : sz === 'md' ? 'A' : 'A+'}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  disabled={strictLockPinyin}
                  onClick={() => setShowPinyinHint((v) => !v)}
                  title={strictLockPinyin ? 'Chuẩn thi thật HSK 3–9 ẩn Pinyin trong giờ thi' : 'Bật/Tắt gợi ý Pinyin'}
                  className={`h-7 px-2.5 rounded-full text-[10.5px] font-bold border cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                    showPinyinHint && !strictLockPinyin
                      ? 'bg-pink-500/25 text-pink-100 border-pink-300/55'
                      : 'bg-white/10 text-slate-300 border-white/15'
                  }`}
                >
                  {strictLockPinyin ? 'Ẩn Pinyin (CBT)' : (showPinyinHint ? 'Hiện Pinyin' : 'Ẩn Pinyin')}
                </button>
              </div>
            </div>
          </div>
          <CoVietMeanderStrip tone="gold" />
        </div>

        {/* Incomplete Submit Inline Confirmation Banner */}
        {!submitted && confirmSubmitWarn && (
          <div className="rounded-2xl border border-amber-400/60 bg-amber-950/50 p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-amber-100 font-bold">
              <AlertTriangle className="h-4 w-4 text-amber-300 shrink-0" />
              <span>
                Bạn mới làm <strong>{answeredCount}/{questions.length}</strong> câu
                {flaggedCount > 0 ? ` (còn ${flaggedCount} câu đánh dấu xem lại)` : ''}. Xác nhận nộp bài luôn?
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmSubmitWarn(false)}
                className="px-3 py-1.5 rounded-xl bg-slate-800 text-white font-black cursor-pointer"
              >
                Làm tiếp
              </button>
              <button
                type="button"
                onClick={handleSubmitExam}
                className="px-3.5 py-1.5 rounded-xl bg-emerald-400 text-slate-950 font-black cursor-pointer"
              >
                Chấm điểm ngay
              </button>
            </div>
          </div>
        )}

        {/* ULTRA-DETAILED RESULT REPORT, ERROR ANALYSIS, RETRY HUB & 3-MODE WORD (.DOCX) EXPORTER */}
        {submitted && lastAttemptSummary && lastDiagnostics && (
          <ExamDetailedResultStudio
            exam={activeExam}
            summary={{
              ...lastAttemptSummary,
              headlineScore: bp.isIrtBand
                ? `${lastAttemptSummary.totalScore}/100 IRT`
                : `${lastAttemptSummary.totalScore}/${lastAttemptSummary.maxScore}`,
              cefr: lastAttemptSummary.bandInfo?.label || bp.cefr,
              verdictLabel: lastAttemptSummary.passed
                ? `Đạt chuẩn ${bp.code} (${lastAttemptSummary.totalCorrect}/${lastAttemptSummary.totalQuestions} câu đúng)`
                : `Cần rèn thêm để đạt mốc ${activeExam.passScore}${bp.isIrtBand ? ' IRT' : 'đ'}`
            }}
            diagnostics={lastDiagnostics}
            lang="zh"
            skillMetaMap={SKILL_META}
            sectionBudgetSec={sectionBudgetSec}
            sectionElapsedSec={sectionElapsedSec}
            onRetryFull={() => launchExamNow(sourceExamBeforeRetry || activeExam, examMode)}
            onRetrySubset={(mode, skill, category) => {
              const subset = buildRetrySubsetExam({
                sourceExam: activeExam,
                diagnostics: lastDiagnostics,
                mode,
                skill,
                category
              });
              if (!subset) {
                addToast?.('Không còn câu hỏi phù hợp để làm lại ở chế độ này!', 'info');
                return;
              }
              launchExamNow(subset, 'practice');
            }}
            onRetrySingleQuestion={(idx) => {
              const it = lastDiagnostics.items[idx];
              if (!it) return;
              const oneQExam = buildRetrySubsetExam({
                sourceExam: activeExam,
                diagnostics: { ...lastDiagnostics, items: [it] },
                mode: 'wrong_and_empty',
                customTitle: `[Ôn lại câu #${it.number}] ${activeExam.title}`
              });
              if (oneQExam) launchExamNow(oneQExam, 'practice');
            }}
            onPlayAudio={(q) => playQuestionAudio(q.audioText || q.transcriptZh || q.promptZh, false)}
            onAskAiExplain={askAiDeepExplain}
            aiExplainMap={aiExplainMap}
            aiBusyId={aiBusyId}
            onSecondaryAction={onOpenVocabForLevel ? () => {
              stopSpeaking();
              setActiveExam(null);
              onOpenVocabForLevel(activeExam.level);
            } : undefined}
            secondaryLabel={`Ôn Từ Vựng ${bp.code}`}
            addToast={addToast}
          />
        )}

        {/* IN-PROGRESS CBT SPLIT-WORKSPACE */}
        {!submitted && currentQ && (
          <div className="space-y-3">
            {/* Real-Time Dual-Clock Official CTI Chronometer */}
            <CoVietLiveTimerStrip
              sectionLabel={`${SKILL_META[currentQ.skill || 'reading']?.zh || '阅读'} · ${SKILL_META[currentQ.skill || 'reading']?.label || 'Đọc Hiểu'}`}
              sectionLeftSec={sectionLeftSec[currentQ.skill || 'reading'] ?? secondsLeft}
              sectionBudgetSec={sectionBudgetSec[currentQ.skill || 'reading'] ?? totalBudgetSec}
              totalLeftSec={secondsLeft}
              totalBudgetSec={totalBudgetSec}
              elapsedSec={elapsedSec}
              currentQElapsedSec={questionTimeMap[currentQIdx] || 0}
              targetSecPerQuestion={bp.secPerQuestionTarget || 45}
              answeredPct={Math.round((answeredCount / Math.max(1, questions.length)) * 100)}
              examMode={examMode}
              paperMode={paperMode}
              warningText={timeWarningBanner}
            />

            {/* Skill Section Stepper (Momentum touch scroll on mobile) */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 mobile-chip-rail">
              {skillGroups.map((grp) => {
                const sm = SKILL_META[grp.skill] || SKILL_META.reading;
                const active = (currentQ.skill || 'reading') === grp.skill;
                const doneInSkill = grp.indices.filter((i) => {
                  const r = answers[i];
                  return r !== undefined && r !== null && r !== '' && !(Array.isArray(r) && r.length === 0);
                }).length;
                const secMin = Math.round((sectionBudgetSec[grp.skill] || 0) / 60);
                return (
                  <button
                    key={grp.skill}
                    type="button"
                    data-exam-touch-btn="true"
                    onClick={() => {
                      cancelAutoAdvance();
                      stopSpeaking();
                      setCurrentQIdx(grp.firstIdx);
                    }}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-extrabold shrink-0 cursor-pointer flex items-center gap-1.5 transition ${active
                      ? 'exam-hall-pill-active text-white border-pink-200/70 shadow'
                      : paperMode
                      ? 'bg-pink-50 text-pink-900 border-pink-200 hover:border-pink-400'
                      : 'bg-white/8 text-pink-100 border-pink-300/25 hover:border-pink-300/60'
                      }`}
                  >
                    <span>{sm.icon} {sm.label}</span>
                    <span className="font-mono text-[10.5px] opacity-90">
                      {doneInSkill}/{grp.indices.length}{secMin > 0 ? ` · ${secMin}p` : ''}
                    </span>
                  </button>
                );
              })}
              <button
                type="button"
                data-exam-touch-btn="true"
                onClick={() => setMobilePaletteOpen(true)}
                className="xl:hidden px-3 py-1.5 rounded-xl border border-[#F5D38A]/70 bg-[#2A1922] text-[#F5D38A] text-xs font-black shrink-0 cursor-pointer inline-flex items-center gap-1.5 ml-auto"
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span>Phiếu {answeredCount}/{questions.length}</span>
              </button>
            </div>

            {/* Auto-Play & Auto-Advance Controller */}
            <ExamAutoFlowBar
              autoSpeak={Boolean(autopilotCfg.masterEnabled && autopilotCfg.autoSpeak)}
              autoAdvance={Boolean(autopilotCfg.masterEnabled && autopilotCfg.autoAdvance)}
              autoReadFeedback={autoReadFeedback}
              delayMs={autopilotCfg.examAdvanceMs || 1600}
              onToggleAutoSpeak={() => updateAutopilotConfig({ masterEnabled: true, autoSpeak: !autopilotCfg.autoSpeak })}
              onToggleAutoAdvance={() => {
                if (autopilotCfg.autoAdvance) cancelAutoAdvance();
                updateAutopilotConfig({ masterEnabled: true, autoAdvance: !autopilotCfg.autoAdvance });
              }}
              onToggleAutoReadFeedback={() => setAutoReadFeedback((v) => !v)}
              onChangeDelayMs={(ms) => updateAutopilotConfig({ examAdvanceMs: ms })}
              paperMode={paperMode}
            />

            <div className="grid grid-cols-1 xl:grid-cols-[1fr_268px] gap-4 items-start">
              {/* Main Cổ Việt Giấy Dó CTI Exam Paper Sheet */}
              <CoVietCornerFrame
                paperMode={paperMode}
                className="p-3 sm:p-4 space-y-3 min-w-0"
              >
                <div data-hsk-question-card="true">
                <HskCbtQuestionBody
                  question={currentQ}
                  qIdx={currentQIdx}
                  answer={answers[currentQIdx]}
                  onChangeAnswer={(val) => handleAnswerSelect(val, currentQIdx)}
                  submitted={submitted}
                  examMode={examMode}
                  showPinyinHint={showPinyinHint && !strictLockPinyin}
                  fontScale={fontScale}
                  maxAudioPlays={activeExam.strictAudioPlays || bp.strictAudioPlays}
                  audioPlayCount={audioPlays[currentQIdx] || 0}
                  onRecordAudioPlay={() =>
                    setAudioPlays((prev) => ({ ...prev, [currentQIdx]: (prev[currentQIdx] || 0) + 1 }))
                  }
                  level={activeExam.level}
                  memorySecondsLeft={memoryTimers[currentQIdx]?.left ?? currentQ.memoryReadSec ?? null}
                  memoryHidden={Boolean(memoryTimers[currentQIdx]?.hidden)}
                  onHidePassageNow={() =>
                    setMemoryTimers((prev) => ({ ...prev, [currentQIdx]: { left: 0, hidden: true } }))
                  }
                  paperMode={paperMode}
                  autoPlayAudio={Boolean(autopilotCfg.masterEnabled && autopilotCfg.autoSpeak)}
                />
                </div>

                {/* Live Auto-Advance Countdown Banner */}
                <ExamAutoAdvanceBanner
                  state={autoAdvanceState}
                  onSkipNow={handleJumpNextNow}
                  onCancel={cancelAutoAdvance}
                  paperMode={paperMode}
                />

                {/* Question Bottom Controls (44px touch targets on phones) */}
                <div className={`pt-2.5 border-t flex flex-wrap items-center justify-between gap-2 ${paperMode ? 'border-slate-300' : 'border-slate-700'}`}>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      data-exam-touch-btn="true"
                      disabled={currentQIdx === 0}
                      onClick={() => { cancelAutoAdvance(); stopSpeaking(); setCurrentQIdx((i) => Math.max(0, i - 1)); }}
                      className={`px-3 sm:px-3.5 py-2 rounded-lg border text-xs font-bold disabled:opacity-40 cursor-pointer flex items-center gap-1 ${
                        paperMode ? 'bg-white hover:bg-slate-100 border-slate-300 text-slate-800' : 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-white'
                      }`}
                    >
                      <ChevronLeft className="h-4 w-4" />
                      <span className="hidden sm:inline">上一题 · Câu Trước</span>
                      <span className="sm:hidden">Trước</span>
                    </button>

                    <button
                      type="button"
                      data-exam-touch-btn="true"
                      onClick={() =>
                        setFlaggedMap((prev) => ({ ...prev, [currentQIdx]: !prev[currentQIdx] }))
                      }
                      className={`px-3 py-2 rounded-lg text-xs font-bold border cursor-pointer flex items-center gap-1 ${flaggedMap[currentQIdx]
                        ? 'bg-amber-100 text-amber-900 border-amber-400'
                        : paperMode ? 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100' : 'bg-slate-800 text-slate-300 border-slate-700'
                        }`}
                    >
                      <Flag className="h-3.5 w-3.5" />
                      <span>{flaggedMap[currentQIdx] ? 'Đã gắn cờ' : 'Đánh dấu'}</span>
                    </button>

                    <button
                      type="button"
                      data-exam-touch-btn="true"
                      onClick={() => setMobilePaletteOpen(true)}
                      className="xl:hidden px-2.5 py-2 rounded-lg border border-[#C99B3B]/70 bg-[#2A1922] text-[#F5D38A] text-xs font-extrabold cursor-pointer inline-flex items-center gap-1"
                      aria-label="Mở phiếu câu hỏi"
                    >
                      <LayoutGrid className="h-3.5 w-3.5" />
                      <span className="font-mono">{currentQIdx + 1}/{questions.length}</span>
                    </button>
                  </div>

                  {currentQIdx < questions.length - 1 ? (
                    <button
                      type="button"
                      data-exam-touch-btn="true"
                      onClick={() => {
                        cancelAutoAdvance();
                        stopSpeaking();
                        setCurrentQIdx((i) => Math.min(questions.length - 1, i + 1));
                      }}
                      className="exam-hall-play-btn px-4 py-2 rounded-xl text-white text-xs font-extrabold cursor-pointer flex items-center gap-1"
                    >
                      <span className="hidden sm:inline">下一题 · Câu Tiếp Theo</span>
                      <span className="sm:hidden">Câu Tiếp</span>
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      data-exam-touch-btn="true"
                      onClick={() => {
                        if (answeredCount < questions.length && !confirmSubmitWarn) {
                          setConfirmSubmitWarn(true);
                          return;
                        }
                        handleSubmitExam();
                      }}
                      className="px-5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-extrabold cursor-pointer shadow flex items-center gap-1.5"
                    >
                      <Award className="h-4 w-4" />
                      <span>交卷 · Nộp Bài</span>
                    </button>
                  )}
                </div>

                <CoVietQuickShortcutBar paperMode={paperMode} hasAudio={Boolean(currentQ.audioText || currentQ.skill === 'listening')} />
              </CoVietCornerFrame>

              {/* Right Sidebar: Cổ Việt Giấy Dó Official CTI Answer Sheet (答题卡 — Smart Filter + 24-cell Even 4×6 Paged) */}
              {(() => {
                const SHEET_SIZE = 24;
                const isItemAnswered = (idx) => {
                  const r = answers[idx];
                  return r !== undefined && r !== null && r !== '' && !(Array.isArray(r) && r.length === 0) &&
                    !(typeof r === 'object' && !Array.isArray(r) && !r.text && !r.recorded && !r.pronunciation);
                };
                const filteredIndices = questions
                  .map((_, idx) => idx)
                  .filter((idx) => {
                    if (sheetFilter === 'unanswered') return !isItemAnswered(idx);
                    if (sheetFilter === 'flagged') return Boolean(flaggedMap[idx]);
                    return true;
                  });
                const totalSheetPages = Math.max(1, Math.ceil(filteredIndices.length / SHEET_SIZE));
                const safeSheetPage = Math.min(sheetPage, totalSheetPages - 1);
                const sliceIndices = filteredIndices.slice(safeSheetPage * SHEET_SIZE, (safeSheetPage + 1) * SHEET_SIZE);
                const nextUnansweredIdx = questions.findIndex((_, idx) => idx > currentQIdx && !isItemAnswered(idx));
                const firstUnansweredIdx = nextUnansweredIdx >= 0 ? nextUnansweredIdx : questions.findIndex((_, idx) => !isItemAnswered(idx));

                const paletteInner = (
                  <>
                    <div className="flex items-center justify-between text-xs font-extrabold">
                      <span>答题卡 · Phiếu Trả Lời</span>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[#F5D38A]">{answeredCount}/{questions.length}</span>
                        {mobilePaletteOpen && (
                          <button
                            type="button"
                            onClick={() => setMobilePaletteOpen(false)}
                            className="xl:hidden p-1 rounded-lg bg-white/10 text-white cursor-pointer"
                            aria-label="Đóng phiếu trả lời"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Smart Quick-Jump & Filter Bar */}
                    <div className="grid grid-cols-2 gap-1.5">
                      {[
                        { id: 'all', label: `Tất cả (${questions.length})` },
                        { id: 'unanswered', label: `Chưa làm (${questions.length - answeredCount})` },
                        { id: 'flagged', label: `Gắn cờ (${flaggedCount})` }
                      ].map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => { setSheetFilter(f.id); setSheetPage(0); }}
                          className={`px-2 py-1.5 rounded-md text-[10.5px] font-extrabold border cursor-pointer ${
                            sheetFilter === f.id
                              ? 'bg-[#8B1E24] text-[#FFF8E7] border-[#8B1E24]'
                              : paperMode
                              ? 'bg-[#FAF3E3] text-[#4A3B2C] border-[#D8C49B]'
                              : 'bg-slate-900 text-slate-300 border-slate-700'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                      <button
                        type="button"
                        disabled={firstUnansweredIdx < 0}
                        onClick={() => {
                          if (firstUnansweredIdx >= 0) {
                            cancelAutoAdvance();
                            stopSpeaking();
                            setCurrentQIdx(firstUnansweredIdx);
                            setMobilePaletteOpen(false);
                          }
                        }}
                        className={`px-2 py-1.5 rounded-md text-[10.5px] font-extrabold border disabled:opacity-40 cursor-pointer ${
                          paperMode
                            ? 'border-[#C99B3B] bg-[#F5D38A]/45 text-[#7A1C22] hover:bg-[#F5D38A]/70'
                            : 'border-[#C99B3B] bg-[#3A2C16] text-[#F5D38A] hover:bg-[#4D3B1D]'
                        }`}
                      >
                        → Câu trống
                      </button>
                    </div>

                    {totalSheetPages > 1 && (
                      <div
                        className="grid gap-1"
                        style={{ gridTemplateColumns: `repeat(${Math.min(5, totalSheetPages)}, minmax(0, 1fr))` }}
                      >
                        {Array.from({ length: totalSheetPages }).map((_, pIdx) => {
                          const fromN = pIdx * SHEET_SIZE + 1;
                          const toN = Math.min(filteredIndices.length, (pIdx + 1) * SHEET_SIZE);
                          const isPg = pIdx === safeSheetPage;
                          return (
                            <button
                              key={pIdx}
                              type="button"
                              onClick={() => setSheetPage(pIdx)}
                              className={`px-0.5 py-1 rounded-md text-[9.5px] font-extrabold font-mono border cursor-pointer transition whitespace-nowrap ${
                                isPg
                                  ? 'bg-[#8B1E24] text-white border-[#8B1E24]'
                                  : paperMode
                                  ? 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
                                  : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500'
                              }`}
                            >
                              {sheetFilter === 'all' ? `${fromN}–${toN}` : `Trang ${pIdx + 1}`}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    <div data-even-grid="true" className="grid grid-cols-4 sm:grid-cols-6 gap-1.5">
                      {sliceIndices.map((idx) => {
                        const q = questions[idx];
                        const isAns = isItemAnswered(idx);
                        const isCur = idx === currentQIdx;
                        const isFlag = Boolean(flaggedMap[idx]);

                        return (
                          <button
                            key={q?.id || idx}
                            type="button"
                            onClick={() => {
                              cancelAutoAdvance();
                              stopSpeaking();
                              setCurrentQIdx(idx);
                              setMobilePaletteOpen(false);
                            }}
                            className={`relative h-9 xl:h-8 rounded-md text-xs font-extrabold font-mono cursor-pointer transition border ${isCur
                              ? 'bg-[#8B1E24] text-white border-[#8B1E24] ring-2 ring-amber-400'
                              : isAns
                                ? paperMode ? 'bg-emerald-100 text-emerald-950 border-emerald-500' : 'bg-emerald-800 text-white border-emerald-500'
                                : paperMode ? 'bg-white text-[#3B2B1E] border-[#D4BC8B] hover:border-[#8B1E24]' : 'bg-slate-900 text-slate-300 border-slate-700'
                              }`}
                          >
                            {idx + 1}
                            {isFlag && (
                              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-500 border border-white" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    <div className={`pt-2 border-t grid grid-cols-2 gap-1 text-[10px] font-bold ${paperMode ? 'border-[#E6D6B5] text-[#5C4936]' : 'border-slate-700 text-slate-300'}`}>
                      <div>Đỏ: Đang làm</div>
                      <div>Xanh: Đã trả lời</div>
                      <div>Chấm vàng: Xem lại ({flaggedCount})</div>
                      <div>{paperMode ? 'Trắng: Chưa làm' : 'Xám: Chưa làm'}</div>
                    </div>
                  </>
                );

                return (
                  <>
                    <aside className={`hidden xl:block rounded-2xl border p-3.5 space-y-2.5 xl:sticky xl:top-20 shadow-sm ${
                      paperMode ? 'bg-[#FFFBFD] border-pink-200 text-[#1f122b]' : 'exam-q-surface-dark border-pink-300/35 text-pink-50'
                    }`}>
                      {paletteInner}
                    </aside>

                    {mobilePaletteOpen && (
                      <div
                        className="xl:hidden fixed inset-0 z-[110] bg-black/75 flex items-end justify-center"
                        onClick={() => setMobilePaletteOpen(false)}
                      >
                        <div
                          data-mobile-exam-palette="true"
                          className={`w-full max-h-[82dvh] overflow-y-auto rounded-t-3xl border-t-2 border-pink-400/60 p-4 pb-[calc(env(safe-area-inset-bottom,0px)+20px)] space-y-3 shadow-2xl ${
                            paperMode ? 'bg-[#FFFBFD] text-[#1f122b]' : 'bg-[#170f2e] text-pink-50'
                          }`}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="mx-auto w-12 h-1 rounded-full bg-pink-400/60" />
                          {paletteInner}
                        </div>
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // MAIN HSK 1–9 CBT HUB & CATALOG
  // =========================================================================
  const activeTierBp = cbtLevelFilter === 'all' ? null : getTierBlueprint(Number(cbtLevelFilter));

  return (
    <div data-exam-hall-root="true" className="space-y-4">
      {/* Auto-Saved Unfinished Exam Recovery Banner */}
      <CoVietExamDraftBanner
        draft={savedDraft}
        onResume={handleResumeDraft}
        onDiscard={() => {
          clearExamDraft('hsk');
          setSavedDraft(null);
        }}
      />

      {/* Top Theme-Synced Cute Pro HSK 1–9 Hero Banner */}
      <div data-exam-hero-banner="true" className="uni-ornate-frame rounded-[24px] overflow-hidden shadow-xl">
        <CoVietMeanderStrip tone="gold" />
        <div className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <CoVietRedSeal text="VĂN MIẾU · CTI 3.0" sub="HSK 1–9" />
              {onNavigateTab && (
                <button
                  type="button"
                  onClick={() => onNavigateTab('english_exams')}
                  className="px-3 py-1 rounded-full bg-gradient-to-r from-[#F5D38A] to-amber-400 hover:brightness-110 text-[#3B171D] text-[11px] font-black cursor-pointer shadow transition"
                >
                  🇬🇧 2,500 Siêu Đề Anh (IELTS · TOEIC · VSTEP) →
                </button>
              )}
              {onNavigateTab && (
                <button
                  type="button"
                  onClick={() => {
                    try { sessionStorage.setItem('kids_exam_guide_initial_tab', 'hsk'); } catch {}
                    onNavigateTab('exam_guide');
                  }}
                  className="px-3 py-1 rounded-full bg-black/40 hover:bg-black/60 border border-[#F5D38A]/55 text-[#F5D38A] text-[11px] font-black cursor-pointer transition"
                >
                  📘 Quy Tắc &amp; Cấu Trúc HSK 1–9
                </button>
              )}
            </div>
            <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-[#FFFDF7] leading-tight" style={{ fontFamily: 'var(--font-coviet-serif)' }}>
              HỆ THỐNG KHẢO THÍ CỔ VIỆT — 1,314 SIÊU ĐỀ HSK 1–9 (100 CÂU HỘI THOẠI/ĐỀ)
            </h2>
            <p className="text-xs sm:text-sm text-amber-100/90 leading-relaxed">
              Chuẩn <strong className="text-[#F5D38A]">CTI HSK 3.0 mới nhất (1–9)</strong> gồm <strong className="text-white">14 Đề Chuẩn Flagship</strong> + <strong className="text-[#F5D38A]">700 Siêu Đề Theo Cấp (100 đề/bậc)</strong> + <strong className="text-emerald-300">500 Siêu Đề Chuyên Từng Phần (100 đề/phần Nghe·Đọc·Viết·Dịch·Nói)</strong> + <strong className="text-cyan-300">100 Đề HSK 2–3</strong> — đồng hồ thời gian thật từng phần, lưu nháp tự động &amp; ảnh DSLR sắc nét.
            </p>
          </div>

          <div data-even-grid="true" className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2 shrink-0 w-full lg:w-auto lg:min-w-[240px]">
            <div className="p-2.5 sm:p-3 rounded-xl bg-black/35 border border-[#C99B3B]/45 text-center">
              <div className="text-lg sm:text-xl font-black text-[#F5D38A] font-mono">{(14 + 100 + superTotals.grandTotalSuper).toLocaleString('en-US')}</div>
              <div className="text-[9.5px] text-amber-100/80 font-bold uppercase">Tổng Bộ Đề HSK</div>
            </div>
            <div className="p-2.5 sm:p-3 rounded-xl bg-black/35 border border-[#C99B3B]/45 text-center">
              <div className="text-lg sm:text-xl font-black text-cyan-300 font-mono">100 / Phần</div>
              <div className="text-[9.5px] text-amber-100/80 font-bold uppercase">Siêu Đề Chuyên Sâu</div>
            </div>
            <div className="p-2.5 sm:p-3 rounded-xl bg-black/35 border border-[#C99B3B]/45 text-center">
              <div className="text-lg sm:text-xl font-black text-emerald-300 font-mono">{cbtHistory.length}</div>
              <div className="text-[9.5px] text-amber-100/80 font-bold uppercase">Lượt Đã Thi</div>
            </div>
            <div className="p-2.5 sm:p-3 rounded-xl bg-black/35 border border-[#C99B3B]/45 text-center">
              <div className="text-lg sm:text-xl font-black text-rose-300 font-mono">{wrongBook.length}</div>
              <div className="text-[9.5px] text-amber-100/80 font-bold uppercase">Sổ Câu Sai</div>
            </div>
          </div>
        </div>
        <CoVietMeanderStrip tone="gold" />
      </div>

      {/* 8-Tier Progressive Difficulty Ladder ("Cơ Bản -> Địa Ngục -> Thiên Ngân Hà -> Siêu Cấp Vũ Trụ") */}
      <CoVietDifficultyLadderBar selectedId={selectedDifficulty} onSelect={setSelectedDifficulty} />

      {/* 1,031-Photo Anchored Exam & Exercise Studio Launcher (Strictly 2 EVEN Columns) */}
      <div data-even-grid="true" className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        <button
          type="button"
          data-open-photo-exam="hsk"
          onClick={() => setPhotoBuilderMode((m) => (m === 'exam' ? null : 'exam'))}
          className={`p-3.5 rounded-xl border-2 text-left cursor-pointer transition-colors ${
            photoBuilderMode === 'exam'
              ? 'bg-[#8B1E24] border-[#F5D38A] text-[#FFF8E7] shadow-lg'
              : 'bg-[#1a1326] border-[#C99B3B]/60 text-[#FAF3E3] hover:border-[#F5D38A]'
          }`}
        >
          <div className="text-xs sm:text-sm font-black">📸 Xưởng Bộ Đề Thi Ảnh Thực Tế HSK (1.031 Ảnh)</div>
          <div className="text-[11px] opacity-85 mt-0.5">Tạo đề 20 / 40 / 60 / 100 câu 1-đối-1 sát nghĩa · 32 chủ đề · 0 lặp ảnh</div>
        </button>
        <button
          type="button"
          data-open-photo-drill="hsk"
          onClick={() => setPhotoBuilderMode((m) => (m === 'drill' ? null : 'drill'))}
          className={`p-3.5 rounded-xl border-2 text-left cursor-pointer transition-colors ${
            photoBuilderMode === 'drill'
              ? 'bg-emerald-800 border-emerald-300 text-white shadow-lg'
              : 'bg-[#11201d] border-emerald-500/45 text-emerald-100 hover:border-emerald-300'
          }`}
        >
          <div className="text-xs sm:text-sm font-black">🎯 Bài Tập Nhanh Gắn Ảnh Thực Tế (Tự Chấm Ngay)</div>
          <div className="text-[11px] opacity-85 mt-0.5">Luyện 12 / 20 / 32 / 48 câu theo ảnh · Nghe đa vai, Pinyin, Ngữ pháp & Từ vựng</div>
        </button>
      </div>

      {photoBuilderMode && (
        <PhotoAnchoredExamBuilderPanel
          key={`hsk_${photoBuilderMode}`}
          lang="zh"
          defaultMode={photoBuilderMode}
          defaultLevel={superLevel}
          onLaunchExam={(built, mode) => {
            setPhotoBuilderMode(null);
            launchExamNow(built, mode);
          }}
          onClose={() => setPhotoBuilderMode(null)}
          addToast={addToast}
        />
      )}

      {/* 4 Strictly EVEN Sub-Hub Switcher Tabs */}
      <div data-even-grid="true" className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        {[
          { id: 'cbt', icon: '🐼', label: 'Đề Chuẩn CTI 1–9 (14 Đề)' },
          { id: 'super1200', icon: '👑', label: `Siêu Kho 1,200 Đề (100/Phần)` },
          { id: 'legacy100', icon: '📚', label: `Kho 100 Đề HSK 2–3 (${passedLegacyCount}/100)` },
          { id: 'records', icon: '📊', label: `Lịch Sử & Sổ Sai (${cbtHistory.length}/${wrongBook.length})` }
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setHubTab(t.id)}
            className={`px-3 py-2.5 rounded-2xl text-xs font-extrabold border cursor-pointer transition-colors flex items-center justify-center gap-1.5 text-center ${hubTab === t.id
              ? 'exam-hall-pill-active text-white border-pink-200/70 shadow-lg'
              : 'bg-white/8 text-pink-50 border-pink-300/25 hover:border-pink-300/65 hover:text-white'
              }`}
          >
            <span>{t.icon}</span>
            <span className="truncate">{t.label}</span>
          </button>
        ))}
      </div>

      {/* TAB 2 (NEW): +1,200 SUPER HSK EXAMS (100 PER SECTION + 100 PER LEVEL) */}
      {hubTab === 'super1200' && (
        <div className="space-y-4">
          <div data-even-grid="true" className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setSuperScope('section')}
              className={`p-3.5 rounded-xl border-2 text-left cursor-pointer transition-colors ${
                superScope === 'section'
                  ? 'bg-[#8B1E24] text-[#FFF8E7] border-[#F5D38A] shadow-lg'
                  : 'bg-[#161224] text-slate-200 border-white/15 hover:border-[#C99B3B]'
              }`}
            >
              <div className="text-xs sm:text-sm font-black">🎯 500 Siêu Đề Chuyên Từng Phần Thi (100 Đề / Phần)</div>
              <div className="text-[11px] opacity-85 mt-0.5">100 Nghe · 100 Đọc · 100 Viết · 100 Dịch · 100 Nói HSKK (100 câu/đề)</div>
            </button>
            <button
              type="button"
              onClick={() => setSuperScope('level')}
              className={`p-3.5 rounded-xl border-2 text-left cursor-pointer transition-colors ${
                superScope === 'level'
                  ? 'bg-[#8B1E24] text-[#FFF8E7] border-[#F5D38A] shadow-lg'
                  : 'bg-[#161224] text-slate-200 border-white/15 hover:border-[#C99B3B]'
              }`}
            >
              <div className="text-xs sm:text-sm font-black">👑 700 Siêu Đề Tổng Hợp HSK 1 → 9 (100 Đề / Bậc)</div>
              <div className="text-[11px] opacity-85 mt-0.5">Đủ 7 bậc HSK 1, 2, 3, 4, 5, 6 &amp; 7–9 · 100 câu hội thoại chuẩn CTI 3.0</div>
            </button>
          </div>

          {superScope === 'section' ? (
            <div data-even-grid="true" className="grid grid-cols-2 lg:grid-cols-6 gap-2">
              {HSK_SUPER_SECTIONS.map((sec) => {
                const active = superSection === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => setSuperSection(sec.id)}
                    className={`p-2.5 rounded-xl border text-left cursor-pointer transition ${
                      active
                        ? 'bg-[#F5D38A] text-[#3B171D] border-white font-black shadow'
                        : 'bg-[#161224] text-slate-200 border-white/15 hover:border-[#C99B3B]'
                    }`}
                  >
                    <div className="text-[11px] font-extrabold truncate">{sec.code}</div>
                    <div className="text-xs font-black mt-0.5 truncate">{sec.shortLabel}</div>
                    <div className={`text-[10px] mt-0.5 ${active ? 'text-[#5D1015]' : 'text-slate-400'}`}>100 câu · {sec.durationMin}p</div>
                  </button>
                );
              })}
              <button
                type="button"
                disabled={expandingExam}
                onClick={() => {
                  const pickEx = rawSuperCatalog[Math.floor(Math.random() * rawSuperCatalog.length)];
                  handleLaunchSuperExam(pickEx, 'exam');
                }}
                className="p-2.5 rounded-xl border border-amber-400/60 bg-gradient-to-br from-amber-500 to-rose-600 text-slate-950 text-left cursor-pointer shadow hover:brightness-110"
              >
                <div className="text-[11px] font-black">🎲 BỐC NGẪU NHIÊN</div>
                <div className="text-xs font-black mt-0.5">Vào Phòng Thi Ngay</div>
                <div className="text-[10px] font-bold mt-0.5">100 câu · Thời gian thật</div>
              </button>
            </div>
          ) : (
            <div data-even-grid="true" className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {HSK_CBT_TIER_BLUEPRINTS.map((bp) => {
                const active = superLevel === bp.level;
                return (
                  <button
                    key={bp.level}
                    type="button"
                    onClick={() => setSuperLevel(bp.level)}
                    className={`p-2.5 rounded-xl border text-left cursor-pointer transition ${
                      active
                        ? 'bg-[#F5D38A] text-[#3B171D] border-white font-black shadow'
                        : 'bg-[#161224] text-slate-200 border-white/15 hover:border-[#C99B3B]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-black">
                      <span>{bp.emoji} {bp.code}</span>
                      <span className="font-mono text-[10px]">100 Đề</span>
                    </div>
                    <div className={`text-[10.5px] mt-0.5 ${active ? 'text-[#5D1015] font-bold' : 'text-slate-400'}`}>
                      {bp.officialDurationMin}p chuẩn · {bp.cefr}
                    </div>
                  </button>
                );
              })}
              <button
                type="button"
                disabled={expandingExam}
                onClick={() => {
                  const pickEx = rawSuperCatalog[Math.floor(Math.random() * rawSuperCatalog.length)];
                  handleLaunchSuperExam(pickEx, 'exam');
                }}
                className="p-2.5 rounded-xl border border-amber-400/60 bg-gradient-to-br from-amber-500 to-rose-600 text-slate-950 text-left cursor-pointer shadow hover:brightness-110"
              >
                <div className="text-xs font-black">🎲 Bốc 1 Siêu Đề</div>
                <div className="text-[10.5px] font-bold mt-0.5">Vào phòng thi ngay →</div>
              </button>
            </div>
          )}

          <div className="rounded-2xl border border-white/15 bg-[#161224] p-3.5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={superSearch}
                onChange={(e) => setSuperSearch(e.target.value)}
                placeholder="Tìm số siêu đề (001..100) hoặc chủ đề (Tàu cao tốc, Công sở, Cổ Việt, Bệnh viện, Du học)..."
                className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-950 border border-slate-700 focus:border-[#F5D38A] focus:outline-none text-xs sm:text-sm text-white placeholder-slate-400"
              />
            </div>
            <div className="text-xs text-amber-200 font-bold shrink-0">
              Hiển thị <strong className="text-white">{filteredSuperCatalog.length}</strong> / 100 siêu đề · Trang {safeSuperPage}/{superTotalPages}
            </div>
          </div>

          <div id="hsk-super-cards-top" data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {visibleSuperExams.map((meta) => {
              const best = bestCbtById[meta.id];
              return (
                <div
                  key={meta.id}
                  data-exam-card="true"
                  className="rounded-2xl border border-[#C99B3B]/35 hover:border-[#F5D38A] bg-[#171226] p-4 flex flex-col justify-between gap-3 transition-colors shadow-lg"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <CoVietRedSeal text={meta.codeLabel} />
                      {best ? (
                        <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/50 text-[10px] font-black font-mono">
                          {best.totalScore}/{best.maxScore}
                        </span>
                      ) : (
                        <span className="text-[10.5px] font-bold text-[#F5D38A] font-mono">100 Câu</span>
                      )}
                    </div>
                    <h4 className="text-sm font-extrabold text-white leading-snug line-clamp-2">{meta.title}</h4>
                    <p className="text-[11px] text-amber-100/80 leading-snug line-clamp-2">{meta.subtitle}</p>
                  </div>

                  <div className="pt-2.5 border-t border-white/10 space-y-2">
                    <div className="flex items-center justify-between text-[10.5px] text-slate-300 font-bold">
                      <span>⏱️ {meta.durationMinutes}p thật</span>
                      <span>📋 100 câu (0 trùng)</span>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        disabled={expandingExam}
                        onClick={() => handleLaunchSuperExam(meta, 'exam')}
                        className="px-2.5 py-2 rounded-lg bg-[#8B1E24] hover:bg-[#a6232b] text-[#FFF8E7] border border-[#F5D38A]/45 text-xs font-extrabold flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
                      >
                        <Play className="h-3.5 w-3.5 fill-current" />
                        <span>Thi Thật</span>
                      </button>
                      <button
                        type="button"
                        disabled={expandingExam}
                        onClick={() => handleLaunchSuperExam(meta, 'practice')}
                        className="px-2.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-100 border border-slate-600 text-xs font-bold flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
                      >
                        <BookOpen className="h-3.5 w-3.5" />
                        <span>Luyện Tập</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {superTotalPages > 1 && (
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1 pb-2">
              <button
                type="button"
                disabled={safeSuperPage <= 1}
                onClick={() => { setSuperPage((p) => Math.max(1, p - 1)); scrollToVocabCards('hsk-super-cards-top', 88); }}
                className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-black text-white disabled:opacity-40 cursor-pointer flex items-center gap-1"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Trang Trước</span>
              </button>
              <span className="px-4 py-2 rounded-xl bg-slate-900 border border-[#C99B3B]/40 text-xs font-black text-[#F5D38A] font-mono">
                Trang {safeSuperPage} / {superTotalPages}
              </span>
              <button
                type="button"
                disabled={safeSuperPage >= superTotalPages}
                onClick={() => { setSuperPage((p) => Math.min(superTotalPages, p + 1)); scrollToVocabCards('hsk-super-cards-top', 88); }}
                className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-black text-white disabled:opacity-40 cursor-pointer flex items-center gap-1"
              >
                <span>Trang Sau</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 1: CBT HSK 1-9 */}
      {hubTab === 'cbt' && (
        <div className="space-y-5">
          {/* 7-Tier Filter Ladder */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
            <button
              type="button"
              onClick={() => setCbtLevelFilter('all')}
              className={`p-2.5 rounded-2xl border text-left cursor-pointer transition-colors ${cbtLevelFilter === 'all'
                ? 'bg-gradient-to-br from-amber-400 to-rose-500 text-slate-950 border-white/70 shadow'
                : 'bg-[#141022] text-slate-200 border-white/10 hover:border-amber-400/50'
                }`}
            >
              <div className="text-xs font-black">🌈 Tất Cả</div>
              <div className="text-[11px] font-bold mt-0.5">HSK 1–9</div>
              <div className={`text-[9.5px] mt-1 ${cbtLevelFilter === 'all' ? 'text-slate-900' : 'text-slate-400'}`}>
                {curatedExams.length} đề chuẩn
              </div>
            </button>

            {HSK_CBT_TIER_BLUEPRINTS.map((bp) => {
              const active = cbtLevelFilter === String(bp.level);
              return (
                <button
                  key={bp.level}
                  type="button"
                  onClick={() => {
                    setCbtLevelFilter(String(bp.level));
                    setGenLevel(bp.level);
                  }}
                  className={`p-2.5 rounded-2xl border text-left cursor-pointer transition-colors ${active
                    ? `bg-gradient-to-br ${bp.accent} text-slate-950 border-white/70 shadow`
                    : 'bg-[#141022] text-slate-200 border-white/10 hover:border-cyan-400/50'
                    }`}
                >
                  <div className="flex items-center justify-between text-xs font-black">
                    <span>{bp.emoji} {bp.code}</span>
                    <span className="text-[9.5px] font-mono-code opacity-80">{bp.cefr}</span>
                  </div>
                  <div className="text-[10.5px] font-bold mt-0.5 truncate">{bp.vocabTarget}</div>
                  <div className={`text-[9.5px] mt-1 ${active ? 'text-slate-900 font-bold' : 'text-slate-400'}`}>
                    {bp.officialDurationMin}p · {bp.isIrtBand ? 'IRT 0–100' : `${bp.maxScore}đ`}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Tier Specification Strip */}
          {activeTierBp && (
            <div className="p-4 rounded-2xl border border-cyan-400/35 bg-slate-950/90 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="text-sm font-black text-white">
                  {activeTierBp.emoji} Chuẩn đề {activeTierBp.code} · {activeTierBp.stage} ({activeTierBp.officialQuestions} câu · {activeTierBp.officialDurationMin} phút · Nghe {activeTierBp.strictAudioPlays} lần)
                </div>
                <p className="text-xs text-slate-300">{activeTierBp.summary}</p>
              </div>
              {onOpenVocabForLevel && (
                <button
                  type="button"
                  onClick={() => onOpenVocabForLevel(activeTierBp.level)}
                  className="px-3.5 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500 text-cyan-200 hover:text-slate-950 border border-cyan-400/45 text-xs font-black shrink-0 cursor-pointer transition-colors"
                >
                  📚 Ôn Kho Từ {activeTierBp.code} →
                </button>
              )}
            </div>
          )}

          {/* Curated Flagship 14 CBT Mock Exams */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm sm:text-base font-black text-white">
                🏆 Bộ Đề Mô Phỏng CBT Biên Soạn Chi Tiết ({visibleCbtExams.length} Đề)
              </h3>
            </div>

            {cbtLoadErr && (
              <div className="p-4 rounded-2xl border border-rose-500/40 bg-rose-950/35 text-xs text-rose-200 font-bold">
                ⚠️ {cbtLoadErr}
              </div>
            )}

            {cbtLoading ? (
              <div className="p-8 rounded-3xl border border-white/10 bg-[#141022] text-center text-cyan-300 font-black">
                ⏳ Đang nạp bộ đề CBT HSK 1–9...
              </div>
            ) : (
              <div id="hsk-exams-cards-top" data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {visibleCbtExams.map((exam) => {
                  const bp = getTierBlueprint(exam.level);
                  const best = bestCbtById[exam.id];
                  const skillsInExam = [...new Set((exam.questions || []).map((q) => q.skill || 'reading'))];

                  return (
                    <div
                      key={exam.id}
                      className="rounded-3xl border border-white/10 hover:border-amber-400/60 bg-[#161226] p-4 flex flex-col justify-between gap-3 transition-colors shadow-lg"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className={`px-2.5 py-0.5 rounded-lg text-[10px] font-black border ${bp.badge}`}>
                            {bp.emoji} {bp.code} · Đề #{exam.examNumber}
                          </span>
                          {best ? (
                            <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black border ${best.passed
                              ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/45'
                              : 'bg-amber-500/20 text-amber-200 border-amber-400/45'
                              }`}>
                              {best.band ? `Bậc ${best.band} · ` : ''}{best.totalScore}/{best.maxScore}
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold text-slate-500">Mới · Chuẩn 3.0</span>
                          )}
                        </div>

                        <h4 className="text-sm sm:text-base font-black text-white leading-snug">{exam.title}</h4>
                        <p className="text-[11px] text-amber-200/90 font-semibold leading-snug">{exam.subtitle}</p>

                        <div className="flex flex-wrap gap-1 pt-0.5">
                          {skillsInExam.map((sk) => {
                            const sm = SKILL_META[sk];
                            if (!sm) return null;
                            return (
                              <span key={sk} className={`px-1.5 py-0.5 rounded text-[9.5px] font-black border ${sm.bg} ${sm.color}`}>
                                {sm.icon} {sm.label}
                              </span>
                            );
                          })}
                        </div>
                      </div>

                      <div className="pt-2.5 border-t border-white/10 space-y-2">
                        <div className="flex items-center justify-between text-[10.5px] text-slate-400 font-bold">
                          <span>⏱️ {Math.max(exam.durationMinutes || 40, exam.level >= 5 ? 110 : exam.level >= 3 ? 85 : 55)} phút</span>
                          <span>📋 {HSK_TARGET_QUESTIONS} câu (0 trùng) · Đạt ≥ {exam.passScore}</span>
                        </div>
                        <div className="grid grid-cols-2 gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleRequestStartExam(exam, 'exam')}
                            className="px-2.5 py-2 rounded-xl bg-gradient-to-r from-rose-500 to-amber-500 hover:brightness-110 text-slate-950 text-xs font-black flex items-center justify-center gap-1 cursor-pointer shadow"
                          >
                            <Play className="h-3.5 w-3.5 fill-current" />
                            <span>Thi Thử CBT</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRequestStartExam(exam, 'practice')}
                            className="px-2.5 py-2 rounded-xl bg-slate-800 hover:bg-cyan-600 text-cyan-200 hover:text-white border border-cyan-500/35 text-xs font-black flex items-center justify-center gap-1 cursor-pointer transition-colors"
                          >
                            <BookOpen className="h-3.5 w-3.5" />
                            <span>Luyện Tập</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Unlimited Adaptive Exam & Skill Drill Generator (11,000 Words) */}
          <div className="rounded-3xl border border-cyan-400/35 bg-gradient-to-r from-[#111c2d] to-[#1a132b] p-4 sm:p-5 space-y-3 shadow-lg">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
              <div>
                <h3 className="text-sm sm:text-base font-black text-white flex items-center gap-1.5">
                  <Shuffle className="h-4 w-4 text-cyan-300" />
                  <span>🎲 Tạo Đề Thi Thích Ứng Không Giới Hạn (Từ Kho {HSK30_TOTAL_WORDS.toLocaleString('en-US')} Từ CTI 1–9)</span>
                </h3>
                <p className="text-xs text-slate-300 mt-0.5">
                  Tự động trộn câu hỏi chuẩn đề thi + trắc nghiệm Nghe, Điền chỗ trống ngữ cảnh &amp; Gõ Pinyin→Hán tự theo cấp bạn chọn.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 items-end">
              <div>
                <label className="block text-[10.5px] font-bold text-slate-400 mb-1">Chọn cấp HSK 3.0</label>
                <select
                  value={genLevel}
                  onChange={(e) => setGenLevel(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs font-black text-white cursor-pointer"
                >
                  {HSK_CBT_TIER_BLUEPRINTS.map((b) => (
                    <option key={b.level} value={b.level}>
                      {b.emoji} {b.code} ({b.vocabTarget})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10.5px] font-bold text-slate-400 mb-1">Số lượng câu</label>
                <select
                  value={genCount}
                  onChange={(e) => setGenCount(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs font-black text-white cursor-pointer"
                >
                  <option value={15}>15 câu (Luyện nhanh ~15p)</option>
                  <option value={25}>25 câu (Đề vừa ~25p)</option>
                  <option value={40}>40 câu (Đề tiêu chuẩn)</option>
                  <option value="official">Full chuẩn đề thi CTI (tới 80 câu)</option>
                </select>
              </div>

              <div>
                <label className="block text-[10.5px] font-bold text-slate-400 mb-1">Kỹ năng trọng tâm</label>
                <select
                  value={genSkill}
                  onChange={(e) => setGenSkill(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs font-black text-white cursor-pointer"
                >
                  <option value="all">🌈 Tổ hợp nhiều kỹ năng</option>
                  <option value="listening">🎧 Chuyên Nghe Hiểu</option>
                  <option value="reading">📖 Chuyên Đọc Hiểu &amp; Cloze</option>
                  <option value="writing">✍️ Chuyên Viết &amp; Xếp từ</option>
                </select>
              </div>

              <button
                type="button"
                disabled={genBusy}
                onClick={() => handleGenerateAdaptive(genCount, genSkill)}
                className="w-full px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 hover:brightness-110 text-slate-950 text-xs font-black cursor-pointer shadow disabled:opacity-50"
              >
                {genBusy ? '⏳ Đang tổng hợp đề...' : '🚀 Tạo Đề & Làm Bài Ngay'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: LEGACY 100 HSK 2-3 EXAMS */}
      {hubTab === 'legacy100' && (
        <div className="space-y-4">
          <div className="rounded-3xl border border-slate-800 bg-slate-950/95 p-4 space-y-3 shadow-xl">
            <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm số đề (01..100), chủ đề (Mua sắm, Bắc Kinh, Du lịch) hoặc ngữ pháp (把, 比, 过)..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-900 border border-slate-700 focus:border-amber-400 focus:outline-none text-xs sm:text-sm text-white placeholder-slate-400"
                />
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                {[
                  { id: 'all', label: '🌈 Tất Cả (100)' },
                  { id: '2', label: '🐣 HSK 2 (50 Đề)' },
                  { id: '3', label: '🚀 HSK 3 (50 Đề)' }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setLevelFilter(tab.id)}
                    className={`px-3 py-2 rounded-2xl text-xs font-black border cursor-pointer transition-colors ${levelFilter === tab.id
                      ? 'bg-gradient-to-r from-purple-600 to-rose-600 text-white border-amber-300 shadow'
                      : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500'
                      }`}
                  >
                    {tab.label}
                  </button>
                ))}

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3 py-2 rounded-2xl bg-slate-900 border border-slate-700 text-xs font-bold text-white cursor-pointer"
                >
                  <option value="all">📋 Mọi Trạng Thái</option>
                  <option value="todo">🆕 Chưa Làm</option>
                  <option value="passed">🏆 Đã Đạt (≥60đ)</option>
                </select>
              </div>
            </div>

            <div className="text-xs text-slate-400">
              Bộ 100 Đề ({HSK_EXAMS_STATS.totalQuestions} câu) · Đang hiển thị{' '}
              <strong className="text-amber-300">{filteredLegacyExams.length}</strong> đề · Trang{' '}
              <strong className="text-white">{safePage}/{totalPages}</strong>
            </div>
          </div>

          <div id="hsk-exams-cards-top" data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {visibleLegacyExams.map((exam) => (
              <LegacyExamCard
                key={exam.id}
                exam={exam}
                bestResult={resultsMap[exam.id]}
                onStartExam={launchExamNow}
              />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2 pb-4">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => { setCurrentPage((p) => Math.max(1, p - 1)); scrollToVocabCards('hsk-exams-cards-top', 88); }}
                className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-black text-white disabled:opacity-40 cursor-pointer flex items-center gap-1"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Trang Trước</span>
              </button>
              <span className="px-4 py-2 rounded-xl bg-slate-900/90 border border-slate-800 text-xs font-black text-amber-300 font-mono-code">
                Trang {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => { setCurrentPage((p) => Math.min(totalPages, p + 1)); scrollToVocabCards('hsk-exams-cards-top', 88); }}
                className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-black text-white disabled:opacity-40 cursor-pointer flex items-center gap-1"
              >
                <span>Trang Sau</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: RECORDS (HISTORY + WRONG BOOK COMBINED IN 2 EVEN SUB-TABS) */}
      {hubTab === 'records' && (
        <div className="space-y-4">
          <div data-even-grid="true" className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setRecordsSubTab('history')}
              className={`px-4 py-2.5 rounded-xl text-xs font-extrabold border cursor-pointer ${
                recordsSubTab === 'history'
                  ? 'bg-[#8B1E24] text-[#FFF8E7] border-[#F5D38A]'
                  : 'bg-[#161224] text-slate-300 border-white/15'
              }`}
            >
              📊 Lịch Sử Thi CBT ({cbtHistory.length})
            </button>
            <button
              type="button"
              onClick={() => setRecordsSubTab('wrong_book')}
              className={`px-4 py-2.5 rounded-xl text-xs font-extrabold border cursor-pointer ${
                recordsSubTab === 'wrong_book'
                  ? 'bg-[#8B1E24] text-[#FFF8E7] border-[#F5D38A]'
                  : 'bg-[#161224] text-slate-300 border-white/15'
              }`}
            >
              📕 Sổ Câu Sai Tự Động ({wrongBook.length})
            </button>
          </div>

          {recordsSubTab === 'history' && (
            <div className="rounded-3xl border border-white/10 bg-[#141022] p-4 sm:p-5 space-y-3">
          <h3 className="text-base font-black text-white flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-emerald-300" />
            <span>Lịch Sử Bài Thi CBT (Lưu &amp; Đồng Bộ Toàn Thiết Bị)</span>
          </h3>

          {cbtHistory.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400">
              Bạn chưa hoàn thành bài thi CBT nào. Hãy chọn một đề HSK 1–9 ở tab đầu tiên để bắt đầu!
            </div>
          ) : (
            <div className="space-y-2.5">
              {cbtHistory.map((h) => (
                <div
                  key={h.attemptId}
                  className="p-3.5 rounded-2xl bg-slate-950/90 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-black border ${getTierBlueprint(h.level).badge}`}>
                        {getTierBlueprint(h.level).code}
                      </span>
                      <span className="text-xs sm:text-sm font-black text-white">{h.title}</span>
                      <span className={`text-xs font-black ${h.passed ? 'text-emerald-300' : 'text-amber-300'}`}>
                        {h.passed ? '🏆 Đạt' : '📝 Ôn lại'}: {h.totalScore}/{h.maxScore}
                        {h.band ? ` (Bậc ${h.band})` : ''}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2 text-[11px] text-slate-400">
                      <span>🕒 {new Date(h.at).toLocaleString('vi-VN')}</span>
                      <span>⏱️ {formatTimer(h.elapsedSec)}</span>
                      <span>✅ {h.totalCorrect}/{h.totalQuestions} câu</span>
                      {(h.skills || []).map((s) => (
                        <span key={s.skill} className="text-cyan-300">
                          {SKILL_META[s.skill]?.icon} {s.earned}/{s.skillMax}
                        </span>
                      ))}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCbtHistory(deleteCbtAttempt(h.attemptId))}
                    className="p-2 rounded-xl bg-slate-900 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 border border-slate-800 cursor-pointer self-end sm:self-center"
                    title="Xóa bản ghi này"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
          )}

          {recordsSubTab === 'wrong_book' && (() => {
        const filteredWrong = wrongFilterLv === 'all'
          ? wrongBook
          : wrongBook.filter((w) => w.level === Number(wrongFilterLv));
        return (
          <div className="rounded-3xl border border-rose-400/30 bg-[#141022] p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-black text-white">📕 Sổ Câu Sai Tự Động (错题本)</h3>
                <p className="text-xs text-slate-300">
                  Mọi câu làm sai khi thi được lưu tại đây. Bấm <strong>Luyện Lại Ngay</strong> — trả lời đúng câu nào sẽ tự xóa khỏi sổ!
                </p>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <select
                  value={wrongFilterLv}
                  onChange={(e) => setWrongFilterLv(e.target.value)}
                  className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-xs font-bold text-white cursor-pointer"
                >
                  <option value="all">Mọi cấp ({wrongBook.length})</option>
                  {HSK_CBT_TIER_BLUEPRINTS.map((b) => (
                    <option key={b.level} value={b.level}>{b.code}</option>
                  ))}
                </select>
                {filteredWrong.length > 0 && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        const drill = buildWrongBookDrillExam(
                          filteredWrong,
                          wrongFilterLv === 'all' ? 'HSK 1–9' : getTierBlueprint(wrongFilterLv).code
                        );
                        launchExamNow(drill, 'practice');
                      }}
                      className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-rose-500 to-amber-500 text-slate-950 text-xs font-black cursor-pointer shadow"
                    >
                      🔥 Luyện Lại Ngay ({Math.min(40, filteredWrong.length)} câu)
                    </button>
                    <button
                      type="button"
                      onClick={() => setWrongBook(clearWrongBook(wrongFilterLv))}
                      className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-rose-950/60 text-rose-300 border border-rose-500/35 text-xs font-black cursor-pointer"
                    >
                      Xóa sổ
                    </button>
                  </>
                )}
              </div>
            </div>

            {filteredWrong.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-400">
                Tuyệt vời! Sổ câu sai đang trống — chưa có câu sai nào chưa khắc phục.
              </div>
            ) : (
              <div className="space-y-2.5">
                {filteredWrong.map((w) => (
                  <div key={w.key} className="p-3.5 rounded-2xl bg-slate-950/90 border border-white/10 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-black border ${getTierBlueprint(w.level).badge}`}>
                          {getTierBlueprint(w.level).code}
                        </span>
                        <span className="text-xs font-bold text-cyan-300">{w.section}</span>
                        <span className="text-[10.5px] font-bold text-rose-300">Sai {w.wrongCount} lần</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setWrongBook(removeWrongBookItem(w.key))}
                        className="text-xs text-emerald-300 hover:text-emerald-200 font-black cursor-pointer"
                      >
                        ✓ Đã nhớ · Xóa
                      </button>
                    </div>
                    <div className="text-sm font-bold text-white whitespace-pre-line">{w.question?.promptZh}</div>
                    <div className="text-xs text-amber-100/90">💡 {w.question?.explanation}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })()}
        </div>
      )}
    </div>
  );
}
