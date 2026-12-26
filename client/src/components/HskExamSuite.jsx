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
  AlertTriangle
} from 'lucide-react';
import { HSK_EXAMS_DATABASE, HSK_EXAMS_STATS } from '../constants/hskExamsDatabase.js';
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
import { playExamBellCue } from '../services/examAudioStudio.js';
import {
  CoVietMeanderStrip,
  CoVietRedSeal,
  CoVietCornerFrame,
  CoVietLiveTimerStrip,
  CoVietTimeReportTable
} from './CoVietExamDecor.jsx';
import HskCbtQuestionBody, { playQuestionAudio } from './HskCbtQuestionBody.jsx';
import { stopSpeaking, scheduleAfterSpeech } from '../services/nativeSpeechEngine.js';
import { recordDetailedMistake } from '../services/mistakeNotebookService.js';
import { awardLearningStars } from '../services/learningProgressHub.js';
import { scrollToTop, scrollToVocabCards } from '../utils/scrollHelper.js';
import {
  getAutopilotConfig,
  subscribeAutopilot,
  isAutopilotFeatureActive,
  saveAutopilotResume
} from '../services/systemAutopilotEngine.js';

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
  const [hubTab, setHubTab] = useState('cbt'); // 'cbt' | 'legacy100' | 'history' | 'wrong_book'
  const [cbtLevelFilter, setCbtLevelFilter] = useState(initialLevel === 'all' ? 'all' : String(initialLevel));
  const [curatedExams, setCuratedExams] = useState([]);
  const [cbtLoading, setCbtLoading] = useState(true);
  const [cbtLoadErr, setCbtLoadErr] = useState('');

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
  const [paperMode, setPaperMode] = useState(true); // Official CTI White Exam Paper default
  const [showPinyinHint, setShowPinyinHint] = useState(true);
  const [submitted, setSubmitted] = useState(false);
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
    window.addEventListener(HSK_CBT_EVENT, syncState);
    window.addEventListener('kids-vault-restored', syncState);
    return () => {
      window.removeEventListener(HSK_CBT_EVENT, syncState);
      window.removeEventListener('kids-vault-restored', syncState);
      stopSpeaking();
    };
  }, []);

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

  const launchExamNow = useCallback(async (exam, mode = 'practice') => {
    stopSpeaking();
    let readyExam = exam;
    if (!exam.isWrongBookDrill && (exam.questions?.length || 0) < HSK_TARGET_QUESTIONS) {
      setExpandingExam(true);
      try {
        readyExam = await expandHskExamTo100(exam);
      } catch {
        readyExam = exam;
      } finally {
        setExpandingExam(false);
      }
    }
    const bp = getTierBlueprint(readyExam.level);
    const strictLockPinyin = mode === 'exam' && !bp.strictPinyinAllowed && !readyExam.isLegacy;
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
  }, []);

  // Auto-follow current question page in 24-cell Answer Sheet
  useEffect(() => {
    setSheetPage(Math.floor(currentQIdx / 24));
  }, [currentQIdx]);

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
    // Sync every wrong HSK CBT question (with full stem, Pinyin, ALL options & explanation) into Global Mistake Notebook Pro
    try {
      const qs = Array.isArray(activeExam.questions) ? activeExam.questions : [];
      qs.forEach((q, qi) => {
        const evalRes = evaluateCbtQuestion(q, answers[q.id ?? qi]);
        if (!evalRes?.isCorrect) {
          const rawOpts = Array.isArray(q.options) ? q.options : [];
          const correctText =
            typeof q.correctAnswer === 'string'
              ? q.correctAnswer
              : typeof q.answer === 'number' && rawOpts[q.answer]
                ? (typeof rawOpts[q.answer] === 'string' ? rawOpts[q.answer] : (rawOpts[q.answer]?.text || rawOpts[q.answer]?.label || ''))
                : String(q.answer || evalRes?.correctDisplay || '');
          const chosenVal = answers[q.id ?? qi];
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
              prompt: q.question || q.prompt || q.passage || `Câu HSK #${qi + 1}`,
              subPrompt: [q.instruction, q.pinyin, q.passage && q.passage !== q.question ? q.passage : ''].filter(Boolean).join(' • '),
              sentence: q.sentence || q.audioText || '',
              sentenceVi: q.translation || q.explanation || '',
              explanation: q.explanation || q.rationale || '',
              answerDisplay: correctText,
              options: rawOpts.map((o, oi) => ({
                id: `hsk_${oi}`,
                label: typeof o === 'string' ? o : (o?.text || o?.label || String(o)),
                sub: typeof o === 'object' ? (o?.pinyin || '') : '',
                isCorrect: typeof q.answer === 'number' ? oi === q.answer : (typeof o === 'string' ? o : o?.text) === correctText
              }))
            },
            chosenAnswer: chosenText,
            elapsedSec: Math.round((Number(elapsedSec) || 0) / Math.max(1, qs.length)),
            source: 'hsk_exam',
            sourceLabel: `🀄 ${activeExam.title || `Đề Thi HSK ${activeExam.level || 1}`}`
          });
        }
      });
    } catch {}
    setLastAttemptSummary({ ...summary, wrongAdded: recorded.wrongAdded });
    setSubmitted(true);
    setConfirmSubmitWarn(false);
    scrollToTop(true);
  }, [activeExam, submitted, answers, examMode, elapsedSec, saveLegacyExamResult]);

  const handleSubmitExamRef = useRef(handleSubmitExam);
  handleSubmitExamRef.current = handleSubmitExam;
  const examAutoAdvanceTimerRef = useRef(null);
  const [autopilotCfg, setAutopilotCfg] = useState(() => getAutopilotConfig());

  useEffect(() => subscribeAutopilot(setAutopilotCfg), []);

  useEffect(() => {
    return () => {
      if (examAutoAdvanceTimerRef.current) {
        if (typeof examAutoAdvanceTimerRef.current === 'function') examAutoAdvanceTimerRef.current();
        else clearTimeout(examAutoAdvanceTimerRef.current);
        examAutoAdvanceTimerRef.current = null;
      }
    };
  }, []);

  // Full-System Autopilot: auto-play listening question audio & save exam smart-resume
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
    if (
      autopilotCfg.masterEnabled &&
      autopilotCfg.autoSpeak &&
      q.skill === 'listening' &&
      (q.audioText || q.transcriptZh || q.promptZh) &&
      (audioPlays[currentQIdx] || 0) === 0
    ) {
      const targetAudio = q.audioText || q.transcriptZh || q.promptZh;
      const t = setTimeout(() => {
        Promise.resolve(playQuestionAudio(targetAudio, false)).then((ok) => {
          if (ok !== false) {
            setAudioPlays((prev) => ({ ...prev, [currentQIdx]: (prev[currentQIdx] || 0) + 1 }));
          }
        });
      }, 320);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [activeExam, submitted, currentQIdx, examMode, autopilotCfg.masterEnabled, autopilotCfg.autoSpeak]); // eslint-disable-line react-hooks/exhaustive-deps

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
      <CoVietCornerFrame paperMode={true} className="max-w-3xl mx-auto shadow-2xl">
        <CoVietMeanderStrip tone="gold" />
        <div className="px-6 py-4 bg-gradient-to-r from-[#6B141A] via-[#8B1E24] to-[#561116] text-[#FFF8E7] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <CoVietRedSeal text="VĂN MIẾU" sub={bp.code} />
            <div>
              <div className="text-[11px] font-bold uppercase tracking-widest text-[#F5D38A]">
                Phòng Chờ Khảo Thí CTI HSK 3.0 · {bp.cefr}
              </div>
              <div className="text-base sm:text-lg font-serif font-extrabold">{exam.title}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setPreExamPrompt(null)}
            className="px-3 py-1.5 rounded-lg bg-black/25 hover:bg-black/40 border border-[#F5D38A]/40 text-xs font-bold text-[#FFF8E7] cursor-pointer"
          >
            ← Quay lại kho đề
          </button>
        </div>
        <CoVietMeanderStrip tone="gold" />

        <div className="p-5 sm:p-7 space-y-5">
          <div className="space-y-1">
            <p className="text-xs sm:text-sm text-[#7A1C22] font-bold">{exam.subtitle}</p>
            {exam.officialRef && <p className="text-xs text-[#6A5745]">{exam.officialRef}</p>}
          </div>

          <div data-even-grid="true" className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="p-3 rounded-xl bg-[#FAF3E3] border border-[#D8C49B] text-center">
              <div className="text-lg font-black text-[#8B1E24] font-mono">{bp.officialDurationMin} phút</div>
              <div className="text-[10px] text-[#6A5745] font-bold uppercase">Giờ thi thật CTI 3.0</div>
            </div>
            <div className="p-3 rounded-xl bg-[#FAF3E3] border border-[#D8C49B] text-center">
              <div className="text-lg font-black text-[#1E3A5F] font-mono">{HSK_TARGET_QUESTIONS} câu</div>
              <div className="text-[10px] text-[#6A5745] font-bold uppercase">Hội thoại 0 trùng</div>
            </div>
            <div className="p-3 rounded-xl bg-[#FAF3E3] border border-[#D8C49B] text-center">
              <div className="text-lg font-black text-[#166534] font-mono">
                {bp.isIrtBand ? 'IRT 0–100' : `${exam.maxScore}đ`}
              </div>
              <div className="text-[10px] text-[#6A5745] font-bold uppercase">
                Đạt ≥ {exam.passScore}{bp.isIrtBand ? ' (Bậc 7)' : 'đ'}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#FAF3E3] border border-[#D8C49B] text-center">
              <div className="text-lg font-black text-[#9A6B19] font-mono">{bp.strictAudioPlays} lượt</div>
              <div className="text-[10px] text-[#6A5745] font-bold uppercase">Quy chế Nghe Audio</div>
            </div>
          </div>

          {/* Official CTI 3.0 Section-by-Section Real-Time Schedule */}
          <div className="p-4 rounded-xl bg-[#FAF3E3] border border-[#D8C49B] space-y-2.5 text-xs text-[#2B231D]">
            <div className="font-extrabold text-[#8B1E24] flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-[#166534]" />
              <span>Cấu Trúc &amp; Biểu Thời Gian Thật Chuẩn CTI HSK 3.0 Mới Nhất ({bp.code}):</span>
            </div>
            <ul className="space-y-1.5 list-disc list-inside text-[#3A2F25] font-medium">
              {(bp.officialParts || []).map((pt, i) => (
                <li key={i}>{pt}</li>
              ))}
            </ul>
            <div className="pt-2 border-t border-[#E2D0AA] text-[11.5px] text-[#5C4936] leading-relaxed">
              <strong>Đồng hồ thời gian thực:</strong> Phòng thi đếm ngược đồng thời <strong>từng phần thi</strong> + <strong>tổng thời gian toàn bài</strong> + <strong>tốc độ từng câu (giây/câu)</strong>, phát chuông nhắc ở mốc 5 phút và 1 phút cuối cùng, và xuất bảng phân tích thời gian khi nộp bài.
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              disabled={expandingExam}
              onClick={() => launchExamNow(exam, 'practice')}
              className="px-4 py-2.5 rounded-xl bg-[#FAF3E3] hover:bg-[#EFE2C6] border border-[#C99B3B] text-[#5A4532] text-xs font-extrabold cursor-pointer disabled:opacity-50"
            >
              {expandingExam ? '⏳ Đang nạp 100 câu hội thoại...' : '🎓 Chế độ Luyện Tập Tự Do'}
            </button>
            <button
              type="button"
              disabled={expandingExam}
              onClick={() => launchExamNow(exam, 'exam')}
              className="px-6 py-2.5 rounded-xl bg-[#8B1E24] hover:bg-[#6F1319] text-[#FFF8E7] text-sm font-extrabold cursor-pointer shadow-lg flex items-center gap-1.5 disabled:opacity-50"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>{expandingExam ? 'Đang khởi tạo 100 câu hội thoại...' : `Bắt Đầu Thi Thật (${bp.officialDurationMin} Phút)`}</span>
            </button>
          </div>
        </div>
        <CoVietMeanderStrip tone="gold" />
      </CoVietCornerFrame>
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
      <div className="space-y-4">
        {/* Sticky Cổ Việt Heritage × Official CTI HSK CBT Top Exam Bar */}
        <div className="sticky top-2 z-30 rounded-2xl border-2 border-[#C99B3B] bg-gradient-to-r from-[#5D1015] via-[#7E1A20] to-[#3B171D] overflow-hidden shadow-xl text-[#FFF8E7]">
          <CoVietMeanderStrip tone="gold" />
          <div className="p-3 sm:p-3.5 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => {
                  stopSpeaking();
                  setActiveExam(null);
                }}
                className="px-3 py-1.5 rounded-lg bg-black/25 hover:bg-black/45 border border-[#F5D38A]/35 text-[#FFF8E7] text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Kho Đề</span>
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <CoVietRedSeal text={`汉语水平考试 · ${bp.code}`} sub="CỔ VIỆT CBT" />
                  <span className="text-[11px] font-bold text-[#F5D38A]">
                    {examMode === 'exam' ? 'Phòng Thi Thời Gian Thật CTI 3.0' : 'Chế Độ Luyện Tập Hội Thoại'}
                  </span>
                </div>
                <h3 className="text-xs sm:text-sm font-serif font-extrabold text-[#FFFDF7] truncate max-w-[260px] sm:max-w-lg mt-0.5">
                  {activeExam.title}
                </h3>
              </div>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              {/* Cổ Việt Giấy Dó vs Mực Đêm toggle */}
              <button
                type="button"
                onClick={() => setPaperMode((v) => !v)}
                className="px-2.5 py-1.5 rounded-lg bg-black/25 hover:bg-black/45 border border-[#F5D38A]/40 text-[#FFF8E7] text-[11px] font-bold cursor-pointer"
                title="Chuyển giữa Giấy Dó Cổ Việt và Mực Đêm Cổ Điển"
              >
                {paperMode ? 'Giấy Dó Cổ Việt' : 'Mực Đêm Cổ Điển'}
              </button>

              {/* Font size buttons */}
              <div className="flex items-center rounded-lg bg-black/25 border border-[#F5D38A]/35 overflow-hidden text-[11px] font-bold">
                {['sm', 'md', 'lg'].map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setFontScale(sz)}
                    className={`px-2 py-1.5 cursor-pointer ${fontScale === sz ? 'bg-[#F5D38A] text-[#3B171D]' : 'text-[#FFF8E7] hover:bg-white/10'}`}
                  >
                    {sz === 'sm' ? 'A-' : sz === 'md' ? 'A' : 'A+'}
                  </button>
                ))}
              </div>

              {/* Pinyin hint toggle (locked off in strict HSK 3-9 CBT exam mode) */}
              <button
                type="button"
                disabled={strictLockPinyin}
                onClick={() => setShowPinyinHint((v) => !v)}
                title={strictLockPinyin ? 'Chuẩn thi thật HSK 3–9 ẩn Pinyin trong giờ thi' : 'Bật/Tắt gợi ý Pinyin'}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${showPinyinHint && !strictLockPinyin
                  ? 'bg-[#F5D38A]/20 text-[#FFF8E7] border-[#F5D38A]/55'
                  : 'bg-black/25 text-slate-300 border-white/15'
                  }`}
              >
                {strictLockPinyin ? 'Ẩn Pinyin (CBT)' : (showPinyinHint ? 'Hiện Pinyin' : 'Ẩn Pinyin')}
              </button>

              {/* Clock */}
              {!submitted && (
                <div className={`px-3 py-1.5 rounded-lg border font-mono font-black text-xs sm:text-sm flex items-center gap-1.5 ${examMode === 'exam' && secondsLeft <= 60
                  ? 'bg-rose-600 border-white text-white'
                  : 'bg-black/45 border-[#F5D38A]/50 text-[#F5D38A]'
                  }`}>
                  <Clock className="h-3.5 w-3.5" />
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
                  className="px-3.5 py-1.5 rounded-lg bg-[#F5D38A] hover:bg-[#FCE2A6] text-[#5D1015] text-xs font-black cursor-pointer shadow flex items-center gap-1"
                >
                  <Award className="h-3.5 w-3.5" />
                  <span>交卷 · Nộp Bài ({answeredCount}/{questions.length})</span>
                </button>
              )}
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

        {/* RESULT REPORT ("BẢNG VÀNG KHẢO THÍ CỔ VIỆT") & FULL REVIEW VIEW */}
        {submitted && lastAttemptSummary && (
          <div className="space-y-4">
            <CoVietCornerFrame paperMode={true} className="shadow-2xl">
              <CoVietMeanderStrip tone="gold" />
              <div className="px-6 py-4 bg-gradient-to-r from-[#5D1015] via-[#8B1E24] to-[#4A1419] text-[#FFF8E7] flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <CoVietRedSeal
                      text={lastAttemptSummary.passed ? 'ĐẠT CHUẨN · 合格' : 'RÈN LUYỆN THÊM'}
                      sub={bp.code}
                      size="lg"
                    />
                    <span className="text-[11px] font-bold uppercase tracking-widest text-[#F5D38A]">
                      BẢNG VÀNG KHẢO THÍ CTI HSK 3.0
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-serif font-black text-[#FFFDF7]">
                    {activeExam.title}
                  </h2>
                </div>

                <div className="px-4 py-2.5 rounded-xl bg-[#FFFDF7] border-2 border-[#C99B3B] text-[#1F1915] text-right shadow">
                  <div className="text-[10px] font-extrabold uppercase text-[#7A1C22]">ĐIỂM QUY ĐỔI CTI</div>
                  <div className="text-2xl font-black font-mono text-[#8B1E24]">
                    {lastAttemptSummary.totalScore}/{lastAttemptSummary.maxScore}
                    <span className="text-xs font-bold text-[#166534] ml-1.5">({lastAttemptSummary.normalized100}%)</span>
                  </div>
                </div>
              </div>
              <CoVietMeanderStrip tone="gold" />

              <div className="p-5 sm:p-6 space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="space-y-1">
                    {lastAttemptSummary.bandInfo && (
                      <div className="text-sm font-black text-[#8B1E24]">
                        👑 Xếp bậc ước lượng: {lastAttemptSummary.bandInfo.label}
                      </div>
                    )}
                    <p className="text-xs sm:text-sm text-[#4A3B2C]">
                      Đúng <strong className="text-[#166534]">{lastAttemptSummary.totalCorrect}/{lastAttemptSummary.totalQuestions}</strong> câu ·
                      Thời gian làm thực tế: <strong className="text-[#8B1E24] font-mono">{formatTimer(elapsedSec)}</strong>
                      {lastAttemptSummary.wrongAdded > 0 && (
                        <span className="text-[#991B1B] font-bold"> · Đã lưu +{lastAttemptSummary.wrongAdded} câu sai vào Sổ Câu Sai</span>
                      )}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => launchExamNow(activeExam, examMode)}
                      className="px-4 py-2 rounded-xl bg-[#8B1E24] hover:bg-[#6F1319] text-[#FFF8E7] text-xs font-black flex items-center gap-1.5 cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Thi Lại Đề Này</span>
                    </button>
                    {onOpenVocabForLevel && (
                      <button
                        type="button"
                        onClick={() => {
                          stopSpeaking();
                          setActiveExam(null);
                          onOpenVocabForLevel(activeExam.level);
                        }}
                        className="px-4 py-2 rounded-xl bg-[#FAF3E3] hover:bg-[#EFE2C6] text-[#5A4532] border border-[#C99B3B] text-xs font-black cursor-pointer"
                      >
                        📚 Ôn Từ Vựng {bp.code}
                      </button>
                    )}
                  </div>
                </div>

                {/* Per-Skill Score Breakdown */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 pt-3 border-t border-[#E6D6B5]">
                  {lastAttemptSummary.skills.map((s) => {
                    const sm = SKILL_META[s.skill] || SKILL_META.reading;
                    return (
                      <div key={s.skill} className="p-3 rounded-xl bg-[#FAF3E3] border border-[#D8C49B] space-y-1.5">
                        <div className="flex items-center justify-between text-xs font-extrabold text-[#1F1915]">
                          <span>{sm.icon} {sm.label}</span>
                          <span className="text-[#8B1E24] font-mono">{s.earned}/{s.skillMax}</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-[#E8D9B8] overflow-hidden">
                          <div className="h-full rounded-full bg-gradient-to-r from-[#8B1E24] to-[#C99B3B]" style={{ width: `${s.pct}%` }} />
                        </div>
                        <div className="text-[10.5px] text-[#5C4936] font-semibold">
                          {s.correct}/{s.total} câu ({s.pct}%){s.hasSubjective ? ' · Gồm tự luận' : ''}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Real-Time Section Pacing Breakdown Table */}
                <CoVietTimeReportTable
                  sectionBudgetSec={sectionBudgetSec}
                  sectionElapsedSec={sectionElapsedSec}
                  skillMetaMap={SKILL_META}
                  totalElapsedSec={elapsedSec}
                  totalQuestions={questions.length}
                />
              </div>
              <CoVietMeanderStrip tone="gold" />
            </CoVietCornerFrame>

            {/* Filterable Answer Review */}
            <div className="rounded-3xl border border-white/10 bg-[#141022] p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm sm:text-base font-black text-white">
                  📋 Chấm Chữa Chi Tiết Từng Câu &amp; Transcript Audio
                </h3>
                <div className="flex items-center gap-1.5">
                  {[
                    { id: 'all', label: `Tất cả (${questions.length})` },
                    { id: 'wrong', label: `Câu sai (${questions.length - lastAttemptSummary.totalCorrect})` },
                    { id: 'flagged', label: `Đánh dấu 🚩 (${flaggedCount})` }
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setReviewFilter(f.id)}
                      className={`px-2.5 py-1 rounded-xl text-xs font-black border cursor-pointer ${reviewFilter === f.id
                        ? 'bg-pink-500 text-white border-pink-300'
                        : 'bg-slate-900 text-slate-300 border-slate-700'
                        }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                {questions.map((q, idx) => {
                  const ev = evaluateCbtQuestion(q, answers[idx]);
                  const isFlagged = Boolean(flaggedMap[idx]);
                  if (reviewFilter === 'wrong' && ev.correct) return null;
                  if (reviewFilter === 'flagged' && !isFlagged) return null;
                  const aiKey = q.id || `q-${idx}`;
                  const chosen = answers[idx];
                  const userDisplay = (() => {
                    if (q.options && chosen !== undefined && chosen !== null) return q.options[chosen]?.text || 'Chưa chọn';
                    if (Array.isArray(chosen)) return chosen.length ? chosen.join(q.type === 'sentence_order' ? ' → ' : '') : 'Chưa làm';
                    if (typeof chosen === 'object' && chosen !== null) return chosen.text || (chosen.recorded ? `Đã ghi âm (${ev.note})` : 'Chưa làm');
                    return chosen || 'Chưa làm';
                  })();
                  const rightDisplay = q.options
                    ? q.options[q.correctIndex]?.text
                    : q.correctAnswer || q.correctOrder || q.sampleAnswer || '';

                  return (
                    <div
                      key={aiKey}
                      className={`p-4 rounded-2xl border space-y-2 ${ev.correct ? 'bg-emerald-950/20 border-emerald-500/40' : 'bg-rose-950/25 border-rose-500/45'
                        }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-black text-white">
                          Câu {idx + 1} · {q.section} {isFlagged ? '🚩' : ''}
                        </span>
                        <div className="flex items-center gap-2">
                          {(q.audioText || q.transcriptZh) && (
                            <button
                              type="button"
                              onClick={() => playQuestionAudio(q.audioText || q.transcriptZh, false)}
                              className="px-2 py-0.5 rounded-lg bg-sky-500/20 text-sky-200 border border-sky-400/35 text-[11px] font-black cursor-pointer"
                            >
                              <Volume2 className="h-3 w-3 inline mr-1" /> Nghe lại
                            </button>
                          )}
                          <span className={`text-xs font-black ${ev.correct ? 'text-emerald-300' : 'text-rose-300'}`}>
                            {ev.correct ? '✅ Đạt' : `❌ Chưa đạt ${ev.note ? `(${ev.note})` : ''}`}
                          </span>
                        </div>
                      </div>

                      {q.passageZh && (
                        <div className="p-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-xs text-slate-300 whitespace-pre-line">
                          {q.passageZh}
                        </div>
                      )}
                      {q.transcriptZh && (
                        <div className="p-2.5 rounded-xl bg-sky-950/25 border border-sky-400/25 text-xs text-sky-100 whitespace-pre-line">
                          🎧 <strong>Lời thoại audio:</strong> {q.transcriptZh}
                        </div>
                      )}
                      <div className="text-sm font-bold text-white whitespace-pre-line">{q.promptZh}</div>

                      <div className="text-xs text-slate-200 space-y-0.5">
                        <div>
                          Bạn làm: <strong className={ev.correct ? 'text-emerald-300' : 'text-rose-300'}>{userDisplay}</strong>
                        </div>
                        {rightDisplay && (
                          <div>
                            Chuẩn / Mẫu: <strong className="text-emerald-300 whitespace-pre-line">{rightDisplay}</strong>
                          </div>
                        )}
                      </div>

                      <div className="p-2.5 rounded-xl bg-slate-950/90 border border-slate-800 text-xs text-amber-100 leading-relaxed">
                        💡 <strong>Giải thích:</strong> {q.explanation}
                      </div>

                      <div className="flex items-center justify-end">
                        <button
                          type="button"
                          disabled={aiBusyId === aiKey}
                          onClick={() => askAiDeepExplain(q, idx)}
                          className="px-2.5 py-1 rounded-xl bg-fuchsia-500/20 hover:bg-fuchsia-500 text-fuchsia-200 hover:text-white border border-fuchsia-400/35 text-[11px] font-black cursor-pointer"
                        >
                          <Sparkles className="h-3 w-3 inline mr-1" />
                          {aiBusyId === aiKey ? 'Đang hỏi AI...' : 'Hỏi AI Giải Thích Sâu'}
                        </button>
                      </div>

                      {aiExplainMap[aiKey] && (
                        <div className="p-3 rounded-xl bg-fuchsia-950/35 border border-fuchsia-400/40 text-xs text-fuchsia-100 whitespace-pre-line leading-relaxed">
                          🤖 {aiExplainMap[aiKey]}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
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
              examMode={examMode}
              paperMode={paperMode}
              warningText={timeWarningBanner}
            />

            {/* Skill Section Stepper */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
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
                    onClick={() => setCurrentQIdx(grp.firstIdx)}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-extrabold shrink-0 cursor-pointer flex items-center gap-1.5 transition ${active
                      ? 'bg-[#8B1E24] text-[#FFF8E7] border-[#C99B3B] shadow'
                      : paperMode
                      ? 'bg-[#FAF3E3] text-[#4A3B2C] border-[#D8C49B] hover:border-[#8B1E24]'
                      : 'bg-slate-950 text-slate-300 border-slate-700 hover:text-white'
                      }`}
                  >
                    <span>{sm.icon} {sm.label}</span>
                    <span className="font-mono text-[10.5px] opacity-90">
                      {doneInSkill}/{grp.indices.length}{secMin > 0 ? ` · ${secMin}p` : ''}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-[1fr_268px] gap-4 items-start">
              {/* Main Cổ Việt Giấy Dó CTI Exam Paper Sheet */}
              <CoVietCornerFrame
                paperMode={paperMode}
                dataAttr={{ 'data-hsk-question-card': 'true' }}
                className="p-4 sm:p-6 space-y-4 min-w-0"
              >
                <HskCbtQuestionBody
                  question={currentQ}
                  qIdx={currentQIdx}
                  answer={answers[currentQIdx]}
                  onChangeAnswer={(val) => {
                    setAnswers((prev) => ({ ...prev, [currentQIdx]: val }));
                    if (examAutoAdvanceTimerRef.current) {
                      if (typeof examAutoAdvanceTimerRef.current === 'function') examAutoAdvanceTimerRef.current();
                      else clearTimeout(examAutoAdvanceTimerRef.current);
                      examAutoAdvanceTimerRef.current = null;
                    }
                    const isSingleChoice =
                      Array.isArray(currentQ.options) &&
                      currentQ.options.length >= 2 &&
                      (typeof val === 'number' || (typeof val === 'string' && val.length <= 3));
                    if (
                      isSingleChoice &&
                      !submitted &&
                      currentQIdx < questions.length - 1 &&
                      isAutopilotFeatureActive('autoAdvance')
                    ) {
                      // STRICT FINISH-BEFORE-SWITCH: never cut off listening audio mid-sentence!
                      examAutoAdvanceTimerRef.current = scheduleAfterSpeech(
                        () => {
                          examAutoAdvanceTimerRef.current = null;
                          setCurrentQIdx((i) => Math.min(questions.length - 1, i + 1));
                        },
                        { minDelayMs: autopilotCfg.examAdvanceMs || 1050, settleMs: 400 }
                      );
                    }
                  }}
                  submitted={submitted}
                  examMode={examMode}
                  showPinyinHint={showPinyinHint && !strictLockPinyin}
                  fontScale={fontScale}
                  maxAudioPlays={bp.strictAudioPlays}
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
                />

                {/* Question Bottom Controls */}
                <div className={`pt-3.5 border-t flex flex-wrap items-center justify-between gap-2 ${paperMode ? 'border-slate-300' : 'border-slate-700'}`}>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={currentQIdx === 0}
                      onClick={() => { stopSpeaking(); setCurrentQIdx((i) => Math.max(0, i - 1)); }}
                      className={`px-3.5 py-2 rounded-lg border text-xs font-bold disabled:opacity-40 cursor-pointer flex items-center gap-1 ${
                        paperMode ? 'bg-white hover:bg-slate-100 border-slate-300 text-slate-800' : 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-white'
                      }`}
                    >
                      <ChevronLeft className="h-4 w-4" />
                      <span>上一题 · Câu Trước</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setFlaggedMap((prev) => ({ ...prev, [currentQIdx]: !prev[currentQIdx] }))
                      }
                      className={`px-3 py-2 rounded-lg text-xs font-bold border cursor-pointer flex items-center gap-1 ${flaggedMap[currentQIdx]
                        ? 'bg-amber-100 text-amber-900 border-amber-400'
                        : paperMode ? 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100' : 'bg-slate-800 text-slate-300 border-slate-700'
                        }`}
                    >
                      <Flag className="h-3.5 w-3.5" />
                      <span>{flaggedMap[currentQIdx] ? 'Đã đánh dấu' : 'Đánh dấu'}</span>
                    </button>
                  </div>

                  {currentQIdx < questions.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => {
                        stopSpeaking();
                        setCurrentQIdx((i) => Math.min(questions.length - 1, i + 1));
                      }}
                      className="px-4 py-2 rounded-lg bg-[#8B1E24] hover:bg-[#70161b] text-white text-xs font-extrabold cursor-pointer flex items-center gap-1"
                    >
                      <span>下一题 · Câu Tiếp Theo</span>
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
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
                      <span>交卷 · Nộp Bài &amp; Chấm Điểm</span>
                    </button>
                  )}
                </div>
              </CoVietCornerFrame>

              {/* Right Sidebar: Cổ Việt Giấy Dó Official CTI Answer Sheet (答题卡 — 24-cell Paged) */}
              {(() => {
                const SHEET_SIZE = 24;
                const totalSheetPages = Math.max(1, Math.ceil(questions.length / SHEET_SIZE));
                const safeSheetPage = Math.min(sheetPage, totalSheetPages - 1);
                const sliceStart = safeSheetPage * SHEET_SIZE;
                const sliceQs = questions.slice(sliceStart, sliceStart + SHEET_SIZE);
                return (
                  <aside className={`rounded-2xl border-2 p-4 space-y-3 xl:sticky xl:top-20 shadow-sm ${
                    paperMode ? 'bg-[#FFFDF7] border-[#D4BC8B] text-[#1F1915]' : 'bg-[#15121C] border-[#594626] text-[#F7F1E3]'
                  }`}>
                    <div className="flex items-center justify-between text-xs font-extrabold">
                      <span>答题卡 · Phiếu Trả Lời</span>
                      <span className="font-mono text-[#8B1E24]">{answeredCount}/{questions.length}</span>
                    </div>

                    {totalSheetPages > 1 && (
                      <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-2 gap-1">
                        {Array.from({ length: totalSheetPages }).map((_, pIdx) => {
                          const fromN = pIdx * SHEET_SIZE + 1;
                          const toN = Math.min(questions.length, (pIdx + 1) * SHEET_SIZE);
                          const isPg = pIdx === safeSheetPage;
                          return (
                            <button
                              key={pIdx}
                              type="button"
                              onClick={() => setSheetPage(pIdx)}
                              className={`px-2 py-1 rounded-md text-[10.5px] font-extrabold font-mono border cursor-pointer transition ${
                                isPg
                                  ? 'bg-[#8B1E24] text-white border-[#8B1E24]'
                                  : paperMode
                                  ? 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
                                  : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500'
                              }`}
                            >
                              {fromN}–{toN}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    <div data-even-grid="true" className="grid grid-cols-4 sm:grid-cols-6 gap-1.5">
                      {sliceQs.map((q, offset) => {
                        const idx = sliceStart + offset;
                        const r = answers[idx];
                        const isAns = r !== undefined && r !== null && r !== '' && !(Array.isArray(r) && r.length === 0) &&
                          !(typeof r === 'object' && !Array.isArray(r) && !r.text && !r.recorded && !r.pronunciation);
                        const isCur = idx === currentQIdx;
                        const isFlag = Boolean(flaggedMap[idx]);

                        return (
                          <button
                            key={q.id || idx}
                            type="button"
                            onClick={() => { stopSpeaking(); setCurrentQIdx(idx); }}
                            className={`relative h-8 rounded-md text-xs font-bold cursor-pointer transition border ${isCur
                              ? 'bg-[#8B1E24] text-white border-[#8B1E24] ring-2 ring-amber-400'
                              : isAns
                                ? paperMode ? 'bg-emerald-100 text-emerald-900 border-emerald-400' : 'bg-emerald-800 text-white border-emerald-500'
                                : paperMode ? 'bg-slate-50 text-slate-700 border-slate-300 hover:border-slate-500' : 'bg-slate-900 text-slate-400 border-slate-700'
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

                    <div className={`pt-2 border-t grid grid-cols-2 gap-1.5 text-[10.5px] font-semibold ${paperMode ? 'border-slate-200 text-slate-600' : 'border-slate-700 text-slate-400'}`}>
                      <div>Đỏ: Đang làm</div>
                      <div>Xanh: Đã trả lời</div>
                      <div>Chấm vàng: Xem lại ({flaggedCount})</div>
                      <div>Trắng: Chưa làm</div>
                    </div>
                  </aside>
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
    <div className="space-y-5">
      {/* Top Hero Banner */}
      <div className="rounded-[26px] p-4 sm:p-6 border border-purple-400/40 bg-gradient-to-br from-slate-950 via-[#1d1233] to-[#281224] shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 border border-purple-400/40 text-purple-200 text-[11px] font-black uppercase tracking-wider">
                <Target className="h-3.5 w-3.5" />
                <span>Phòng Thi Mô Phỏng CBT Chuẩn Quốc Tế CTI 3.0 · HSK 1–9</span>
              </div>
              {onNavigateTab && (
                <button
                  type="button"
                  onClick={() => onNavigateTab('english_exams')}
                  className="px-3 py-1 rounded-full bg-gradient-to-r from-cyan-400 to-amber-300 hover:brightness-110 text-slate-950 text-[11px] font-black cursor-pointer shadow transition"
                >
                  🇬🇧 1,500 Đề Thi Anh (IELTS · TOEIC · VSTEP) →
                </button>
              )}
            </div>
            <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-white font-heading leading-tight">
              HỆ THỐNG THI MÔ PHỎNG HSK 1–9 CHUẨN CTI 3.0 &amp; 100 ĐỀ HSK 2–3
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Đủ 7 bậc chuẩn mới <strong className="text-cyan-300">HSK 1 → HSK 7–9</strong> kèm <strong className="text-sky-300">Studio Audio đa giọng Nam–Nữ Bắc Kinh có chuông hiệu &amp; tự sửa lỗi phát âm</strong>, <strong className="text-pink-300">hình ảnh minh họa + biểu đồ số liệu HSK 7–9</strong>, <strong className="text-rose-300">AI Whisper 5 trục chấm nói HSKK</strong>, tạo đề thích ứng từ <strong className="text-amber-300">10,896 từ</strong> &amp; trọn bộ <strong className="text-emerald-300">100 Đề HSK 2–3</strong>.
            </p>
          </div>

          <div className="grid grid-cols-4 gap-2 shrink-0">
            <div className="p-2.5 sm:p-3 rounded-2xl bg-slate-900/95 border border-cyan-500/35 text-center">
              <div className="text-lg sm:text-xl font-black text-cyan-300 font-mono-code">1–9</div>
              <div className="text-[9.5px] text-slate-400 font-bold uppercase">Cấp HSK 3.0</div>
            </div>
            <div className="p-2.5 sm:p-3 rounded-2xl bg-slate-900/95 border border-purple-500/35 text-center">
              <div className="text-lg sm:text-xl font-black text-purple-300 font-mono-code">14+100</div>
              <div className="text-[9.5px] text-slate-400 font-bold uppercase">Bộ Đề Sẵn</div>
            </div>
            <div className="p-2.5 sm:p-3 rounded-2xl bg-slate-900/95 border border-emerald-500/35 text-center">
              <div className="text-lg sm:text-xl font-black text-emerald-300 font-mono-code">{cbtHistory.length}</div>
              <div className="text-[9.5px] text-slate-400 font-bold uppercase">Lượt Thi</div>
            </div>
            <div className="p-2.5 sm:p-3 rounded-2xl bg-slate-900/95 border border-rose-500/35 text-center">
              <div className="text-lg sm:text-xl font-black text-rose-300 font-mono-code">{wrongBook.length}</div>
              <div className="text-[9.5px] text-slate-400 font-bold uppercase">Sổ Câu Sai</div>
            </div>
          </div>
        </div>
      </div>

      {/* Sub-Hub Switcher Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {[
          { id: 'cbt', icon: '🏛️', label: 'Thi CBT HSK 1–9 (14 Đề + Tự Tạo)' },
          { id: 'legacy100', icon: '📚', label: `Kho 100 Đề HSK 2–3 (${passedLegacyCount}/100)` },
          { id: 'history', icon: '📊', label: `Lịch Sử Thi (${cbtHistory.length})` },
          { id: 'wrong_book', icon: '📕', label: `Sổ Câu Sai (${wrongBook.length})` }
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setHubTab(t.id)}
            className={`px-3 py-2.5 rounded-2xl text-xs font-black border cursor-pointer transition-colors flex items-center justify-center gap-1.5 text-center ${hubTab === t.id
              ? 'bg-gradient-to-r from-amber-500 to-rose-500 text-slate-950 border-white/60 shadow-lg'
              : 'bg-slate-950 text-slate-300 border-white/10 hover:border-amber-400/50 hover:text-white'
              }`}
          >
            <span>{t.icon}</span>
            <span className="truncate">{t.label}</span>
          </button>
        ))}
      </div>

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

      {/* TAB 3: CBT HISTORY */}
      {hubTab === 'history' && (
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

      {/* TAB 4: WRONG-ANSWER NOTEBOOK (SỔ CÂU SAI) */}
      {hubTab === 'wrong_book' && (() => {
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
  );
}
