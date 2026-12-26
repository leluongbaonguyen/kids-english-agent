import { useState, useMemo, useEffect, useCallback, useRef, memo } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Volume2,
  XCircle,
  Repeat,
  PenTool,
  Bell,
  ListOrdered
} from 'lucide-react';
import {
  HSK30_STAGES,
  HSK30_LESSONS_DATABASE,
  HSK30_STATS
} from '../constants/hsk30LessonsDatabase.js';
import {
  HSK30_STANDARD_OVERVIEW,
  HSK30_NINE_LEVELS_MATRIX,
  HSK30_EXAM_BLUEPRINTS,
  HSK30_OFFICIAL_TOPICS_SYLLABUS,
  HSK30_GRAMMAR_SYSTEM_572,
  HSK30_HANDWRITING_CORE_TIERS,
  HSK30_OFFICIAL_TEXTBOOKS_CHINA,
  HSK30_VS_HSK20_COMPARISON
} from '../constants/hsk30OfficialMasterData.js';
import {
  openInChineseWritingStudio,
  getVocabHanziStats
} from '../utils/hanziWritingCatalog.js';
import {
  getChineseVocabMasterDirectory,
  getHsk30LessonChapterDirectory
} from '../utils/hsk30MasterTaxonomy.js';
import Hsk30DailyReviewPanel from './Hsk30DailyReviewPanel.jsx';
import { convertPinyinSentenceToVi } from '../utils/pinyinToVi.js';
import {
  speakChineseWord,
  speakChineseDetailed,
  speakChineseShadowing,
  speakChineseDialogue,
  stopSpeaking
} from '../services/nativeSpeechEngine.js';
import { scrollToTop } from '../utils/scrollHelper.js';
import { awardLearningStars } from '../services/learningProgressHub.js';

const STORAGE_PROGRESS_KEY = 'kids_hsk30_progress_v1';
const LESSONS_PER_PAGE = 18;

const LessonCard = memo(function LessonCard({ lesson, progress, onOpenLesson }) {
  const isAdvanced = lesson.band >= 7;
  const isIntermediate = lesson.band >= 4 && lesson.band <= 6;
  const bandStyle = isAdvanced
    ? 'bg-rose-500/20 text-rose-300 border-rose-400/40'
    : isIntermediate
      ? 'bg-amber-500/20 text-amber-300 border-amber-400/40'
      : 'bg-cyan-500/20 text-cyan-300 border-cyan-400/40';

  const done = Boolean(progress?.completed);

  return (
    <div
      onClick={() => onOpenLesson(lesson)}
      className={`studio-surface rounded-3xl p-4 flex flex-col justify-between gap-3 cursor-pointer transition-colors hover:border-amber-400/60 ${
        done ? 'border-emerald-500/45 bg-emerald-950/10' : 'border-white/[0.08]'
      }`}
    >
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className={`px-2.5 py-0.5 rounded-lg text-[10px] font-black border ${bandStyle}`}>
            HSK 3.0 • Bậc {lesson.band}
          </span>
          {done ? (
            <span className="px-2 py-0.5 rounded-lg text-[10px] font-black bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 flex items-center gap-1">
              <CheckCircle2 className="h-3 w-3" />
              <span>{progress.score}/100</span>
            </span>
          ) : (
            <span className="text-[10px] font-bold text-slate-400">{lesson.category}</span>
          )}
        </div>

        <h3 className="text-sm sm:text-base font-black text-white leading-snug line-clamp-2">
          {lesson.title}
        </h3>
        <p className="text-[11px] text-slate-300 line-clamp-2 leading-relaxed">
          {lesson.subtitle}
        </p>

        <div className="p-2 rounded-xl bg-slate-950/80 border border-white/[0.06] text-[10.5px] font-mono-code text-cyan-300 line-clamp-2">
          📐 {lesson.grammarFormula}
        </div>
      </div>

      <div className="pt-2.5 border-t border-white/[0.08] flex items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1 min-w-0">
          {(lesson.focusWords || []).slice(0, 3).map((fw, idx) => (
            <span
              key={idx}
              className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-[10px] text-amber-200 font-bold truncate max-w-[85px]"
            >
              {fw.zh}
            </span>
          ))}
        </div>

        <span className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-[11px] font-black shrink-0 flex items-center gap-1 shadow">
          <Play className="h-3 w-3 fill-current" />
          <span>Học &amp; Tập</span>
        </span>
      </div>
    </div>
  );
});

export default function Hsk30CurriculumSuite({
  onOpenChineseVoiceStudio,
  initialView = 'toc',
  onJumpToVocabTheme,
  addToast
}) {
  const [suiteView, setSuiteView] = useState(initialView || 'toc'); // 'toc' | 'daily_review' | 'lessons' | 'encyclopedia'
  const [lessonsDisplayMode, setLessonsDisplayMode] = useState('chapters'); // 'chapters' | 'grid'
  const [selectedChapterId, setSelectedChapterId] = useState('all');
  const [encycTab, setEncycTab] = useState('matrix'); // 'matrix' | 'exams' | 'topics' | 'grammar' | 'handwriting'
  const [matrixRefMode, setMatrixRefMode] = useState('both'); // 'both' | 'cti' | 'gf2021'
  const [topicStageFilter, setTopicStageFilter] = useState('all'); // 'all' | 'S1' | 'S2' | 'S3'
  const [grammarStageFilter, setGrammarStageFilter] = useState('all'); // 'all' | 'S1' | 'S2' | 'S3'
  const [grammarSearch, setGrammarSearch] = useState('');
  const hanziStats = useMemo(() => getVocabHanziStats(), []);
  const vocabDir = useMemo(() => getChineseVocabMasterDirectory(), []);
  const lessonDir = useMemo(() => getHsk30LessonChapterDirectory(HSK30_LESSONS_DATABASE), []);

  useEffect(() => {
    if (initialView) setSuiteView(initialView);
  }, [initialView]);

  const [stageFilter, setStageFilter] = useState('all'); // 'all' | 'S1' | 'S2' | 'S3'
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'todo' | 'done'
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const [progressMap, setProgressMap] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_PROGRESS_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Active Lesson Runner State
  const [activeLesson, setActiveLesson] = useState(null);
  const [showPinyin, setShowPinyin] = useState(true);
  const [activeExIdx, setActiveExIdx] = useState(0);
  const [answers, setAnswers] = useState({}); // { exIdx: optionIdx }
  const [sentenceSelections, setSentenceSelections] = useState({}); // { exIdx: [chunkObj, ...] }
  const [sentenceChecked, setSentenceChecked] = useState({}); // { exIdx: boolean }
  const [activeDialogueTurn, setActiveDialogueTurn] = useState(-1);

  useEffect(() => {
    const onDialTurn = (e) => {
      if (e.detail && typeof e.detail.turnIndex === 'number') {
        setActiveDialogueTurn(e.detail.turnIndex);
      }
    };
    window.addEventListener('kids-zh-dialogue-turn', onDialTurn);
    return () => {
      window.removeEventListener('kids-zh-dialogue-turn', onDialTurn);
      stopSpeaking();
    };
  }, []);

  const categories = useMemo(() => {
    return Array.from(new Set(HSK30_LESSONS_DATABASE.map((l) => l.category)));
  }, []);

  const progressMapRef = useRef(progressMap);
  progressMapRef.current = progressMap;

  const completedCount = useMemo(() => {
    return Object.values(progressMap).filter((p) => p && p.completed).length;
  }, [progressMap]);

  const filteredLessons = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return HSK30_LESSONS_DATABASE.filter((l) => {
      if (stageFilter === 'S1' && l.band > 3) return false;
      if (stageFilter === 'S2' && (l.band < 4 || l.band > 6)) return false;
      if (stageFilter === 'S3' && l.band < 7) return false;
      if (categoryFilter !== 'all' && l.category !== categoryFilter) return false;
      const done = Boolean(progressMap[l.id]?.completed);
      if (statusFilter === 'done' && !done) return false;
      if (statusFilter === 'todo' && done) return false;
      if (!q) return true;
      const hay = `${l.lessonNumber} ${l.title} ${l.subtitle} ${l.grammarFormula} ${(l.focusWords || []).map((w) => `${w.zh} ${w.pinyin} ${w.meaning}`).join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
  }, [stageFilter, categoryFilter, statusFilter, searchQuery, progressMap]);

  useEffect(() => {
    setCurrentPage(1);
  }, [stageFilter, categoryFilter, statusFilter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredLessons.length / LESSONS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const visibleLessons = useMemo(() => {
    const start = (safePage - 1) * LESSONS_PER_PAGE;
    return filteredLessons.slice(start, start + LESSONS_PER_PAGE);
  }, [filteredLessons, safePage]);

  const openLesson = useCallback((lesson) => {
    stopSpeaking();
    setActiveLesson(lesson);
    setActiveExIdx(0);
    setAnswers({});
    setSentenceSelections({});
    setSentenceChecked({});
    setActiveDialogueTurn(-1);
    scrollToTop(true);
  }, []);

  const computeLessonCompletion = useCallback((lesson, nextAnswers, nextSentenceChecked, nextSentenceSelections) => {
    const exs = lesson.exercises || [];
    let answeredCount = 0;
    let correctCount = 0;

    exs.forEach((ex, i) => {
      if (ex.type === 'sentence_order') {
        if (nextSentenceChecked[i]) {
          answeredCount++;
          const built = (nextSentenceSelections[i] || []).map((c) => c.zh).join('');
          const target = (ex.orderedChunks || []).map((c) => c.zh).join('');
          if (built === target) correctCount++;
        }
      } else if (nextAnswers[i] !== undefined) {
        answeredCount++;
        if (nextAnswers[i] === ex.correctIndex) correctCount++;
      }
    });

    if (answeredCount === exs.length) {
      const score = Math.round((correctCount / exs.length) * 100);
      const prev = progressMapRef.current;
      const wasDone = Boolean(prev[lesson.id]?.completed);
      const oldScore = prev[lesson.id]?.score ?? 0;
      const next = {
        ...prev,
        [lesson.id]: {
          completed: true,
          score: Math.max(oldScore, score),
          correctCount,
          updatedAt: Date.now()
        }
      };
      progressMapRef.current = next;
      setProgressMap(next);
      try {
        localStorage.setItem(STORAGE_PROGRESS_KEY, JSON.stringify(next));
      } catch {}
      if (!wasDone) {
        awardLearningStars(8, 'hsk30_lesson_complete', `${lesson.title} (${score}%)`);
      }
    }
  }, []);

  // ─────────────────────────────────────────────────────────────
  // ACTIVE LESSON STUDIO VIEW
  // ─────────────────────────────────────────────────────────────
  if (activeLesson) {
    const exs = activeLesson.exercises || [];
    const currentEx = exs[activeExIdx];
    const isSentenceOrder = currentEx?.type === 'sentence_order';

    const selectedTiles = sentenceSelections[activeExIdx] || [];
    const isOrderChecked = Boolean(sentenceChecked[activeExIdx]);
    const builtStr = selectedTiles.map((t) => t.zh).join('');
    const targetStr = isSentenceOrder ? (currentEx.orderedChunks || []).map((t) => t.zh).join('') : '';
    const isOrderCorrect = isOrderChecked && builtStr === targetStr;

    const chosenMcq = answers[activeExIdx];
    const hasAnsweredMcq = chosenMcq !== undefined;

    const handlePickMcq = (optIdx) => {
      if (hasAnsweredMcq) return;
      const nextAns = { ...answers, [activeExIdx]: optIdx };
      setAnswers(nextAns);
      computeLessonCompletion(activeLesson, nextAns, sentenceChecked, sentenceSelections);
    };

    const handlePickChunk = (chunkObj) => {
      if (isOrderChecked) return;
      if (selectedTiles.some((t) => t.id === chunkObj.id)) return;
      setSentenceSelections((prev) => ({
        ...prev,
        [activeExIdx]: [...selectedTiles, chunkObj]
      }));
    };

    const handleRemoveChunk = (chunkId) => {
      if (isOrderChecked) return;
      setSentenceSelections((prev) => ({
        ...prev,
        [activeExIdx]: selectedTiles.filter((t) => t.id !== chunkId)
      }));
    };

    const handleCheckSentence = () => {
      if (isOrderChecked || selectedTiles.length === 0) return;
      const nextChecked = { ...sentenceChecked, [activeExIdx]: true };
      setSentenceChecked(nextChecked);
      computeLessonCompletion(activeLesson, answers, nextChecked, sentenceSelections);
      if (builtStr === targetStr && currentEx.audioText) {
        speakChineseWord(currentEx.audioText, '', { zhMode: 'natural' });
      }
    };

    const handleRetrySentence = () => {
      setSentenceSelections((prev) => ({ ...prev, [activeExIdx]: [] }));
      setSentenceChecked((prev) => ({ ...prev, [activeExIdx]: false }));
    };

    return (
      <div className="space-y-5 animate-fadeIn">
        {/* Top Bar */}
        <div className="studio-surface rounded-3xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => {
                stopSpeaking();
                setActiveLesson(null);
              }}
              className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-black flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>100 Bài 3.0</span>
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-cyan-500/20 text-cyan-300 border border-cyan-400/40">
                  {activeLesson.stage} • Bậc {activeLesson.band}
                </span>
                <span className="text-[11px] font-bold text-amber-300">{activeLesson.category}</span>
              </div>
              <h2 className="text-sm sm:text-lg font-black text-white truncate mt-0.5">
                {activeLesson.title}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {onOpenChineseVoiceStudio && (
              <button
                type="button"
                onClick={onOpenChineseVoiceStudio}
                className="px-3 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/35 text-rose-200 border border-rose-400/40 text-xs font-black flex items-center gap-1.5 cursor-pointer"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>Studio Giọng Trung</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowPinyin((v) => !v)}
              className={`px-3 py-1.5 rounded-xl text-xs font-black border cursor-pointer ${
                showPinyin
                  ? 'bg-pink-500/20 text-pink-200 border-pink-400/40'
                  : 'bg-slate-900 text-slate-400 border-slate-700'
              }`}
            >
              {showPinyin ? '👁️ Hiện Pinyin + Đọc Việt' : '🙈 Ẩn Pinyin'}
            </button>
          </div>
        </div>

        {/* SECTION 1: CORE GRAMMAR 3.0 & INTERACTIVE FOCUS WORDS */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-6 studio-card rounded-3xl p-4 sm:p-5 space-y-3 border-cyan-500/30">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-black uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
                <BookOpen className="h-4 w-4" />
                <span>Bước 1 • Công Thức &amp; Mẹo Chuẩn 3.0</span>
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-950/90 border border-cyan-500/30 font-mono-code text-xs sm:text-sm font-bold text-cyan-200 leading-relaxed">
              📐 {activeLesson.grammarFormula}
            </div>

            <div className="p-3.5 rounded-2xl bg-amber-950/35 border border-amber-500/35 text-xs text-amber-100 leading-relaxed">
              💡 <strong>Mẹo nhớ nhanh:</strong> {activeLesson.keyTakeaway}
            </div>

            {/* Focus Word Pills with Super-Detailed Syllable Voice + 1-Click Stroke Writing */}
            <div className="space-y-1.5 pt-1">
              <div className="text-[11px] font-black text-slate-400 uppercase">
                Từ &amp; Cụm Trọng Tâm (Nghe bóc tách từng chữ hoặc Tập Viết từng nét):
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {(activeLesson.focusWords || []).map((fw, idx) => {
                  const fwViReading =
                    (fw.pinyin ? convertPinyinSentenceToVi(fw.pinyin, { hanziContext: fw.zh || '' }) : '') ||
                    fw.viReading ||
                    '';
                  return (
                  <div
                    key={idx}
                    className="p-2.5 rounded-2xl bg-slate-950/85 hover:bg-slate-900 border border-white/10 hover:border-rose-400/60 transition flex items-center justify-between gap-2"
                  >
                    <button
                      type="button"
                      onClick={() => speakChineseDetailed(fw.zh, fw.meaning, { includeMeaning: false })}
                      className="min-w-0 flex-1 text-left cursor-pointer group"
                      title="Bấm để nghe phát âm chi tiết từng chữ Hán"
                    >
                      <div className="flex items-baseline gap-1.5 flex-wrap">
                        <span className="text-base font-black text-white group-hover:text-amber-300">
                          {fw.zh}
                        </span>
                        {showPinyin && (
                          <span className="text-[11px] font-mono-code text-cyan-300">{fw.pinyin}</span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-300 truncate">{fw.meaning}</div>
                      {showPinyin && fwViReading && (
                        <div className="text-[10.5px] font-bold text-pink-300 truncate">
                          🗣️ Đọc Việt: {fwViReading}
                        </div>
                      )}
                    </button>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => speakChineseDetailed(fw.zh, fw.meaning, { includeMeaning: false })}
                        className="p-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500 text-rose-300 hover:text-white cursor-pointer transition"
                        title="Nghe bóc tách từng chữ"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openInChineseWritingStudio(fw.zh)}
                        className="px-2 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 hover:text-slate-950 border border-emerald-400/35 text-[10px] font-black flex items-center gap-1 cursor-pointer transition"
                        title={`Tập viết từng nét Hán tự "${fw.zh}"`}
                      >
                        <PenTool className="h-3 w-3" />
                        <span>Viết</span>
                      </button>
                    </div>
                  </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* SECTION 2: MULTI-VOICE A/B DIALOGUE SHOWCASE */}
          <div className="lg:col-span-6 studio-card rounded-3xl p-4 sm:p-5 space-y-3 border-rose-500/30 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-black uppercase tracking-wider text-rose-300 flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4 text-amber-300" />
                  <span>Bước 2 • Hội Thoại 2 Vai Nam/Nữ</span>
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => speakChineseDialogue(activeLesson.dialogue)}
                    className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-rose-500 to-amber-500 text-white text-xs font-black flex items-center gap-1 cursor-pointer shadow hover:brightness-110"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>Nghe Cả Hội Thoại</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => speakChineseDialogue(activeLesson.dialogue, { slow: true })}
                    className="px-2.5 py-1.5 rounded-xl bg-amber-500/20 text-amber-200 border border-amber-400/40 text-xs font-black cursor-pointer"
                    title="Nghe hội thoại chậm 0.65x"
                  >
                    🐢
                  </button>
                </div>
              </div>

              <div className="space-y-2.5">
                {(activeLesson.dialogue || []).map((dl, idx) => {
                  const isTalking = activeDialogueTurn === idx;
                  const isFemale = dl.gender !== 'male';
                  return (
                    <div
                      key={idx}
                      className={`p-3 rounded-2xl border transition ${
                        isTalking
                          ? 'bg-rose-950/50 border-amber-400 ring-1 ring-amber-400/60'
                          : 'bg-slate-950/85 border-white/[0.07]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span
                          className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                            isFemale
                              ? 'bg-pink-500/20 text-pink-300 border border-pink-400/30'
                              : 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/30'
                          }`}
                        >
                          {isFemale ? '👩‍🏫 Nhân vật A (Nữ)' : '👨‍🏫 Nhân vật B (Nam)'}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              speakChineseWord(dl.zh, dl.vi, {
                                zhMode: 'natural',
                                zhPersona: isFemale ? 'xiaoxiao' : 'yunxi',
                                gender: dl.gender
                              })
                            }
                            className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-rose-600 text-slate-200 hover:text-white text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <Volume2 className="h-3 w-3" />
                            <span>Đọc</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => speakChineseShadowing(dl.zh)}
                            className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-purple-600 text-purple-200 hover:text-white text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                            title="Luyện Shadowing 3 tốc độ (0.6x -> 0.85x -> 1.02x)"
                          >
                            <Repeat className="h-3 w-3" />
                            <span>3x</span>
                          </button>
                        </div>
                      </div>

                      <div className="text-sm sm:text-base font-bold text-white leading-relaxed">
                        {dl.zh}
                      </div>
                      {showPinyin && (() => {
                        const dlViReading =
                          (dl.pinyin ? convertPinyinSentenceToVi(dl.pinyin, { hanziContext: dl.zh || '' }) : '') ||
                          dl.viReading ||
                          '';
                        return (
                          <div className="mt-1 space-y-0.5">
                            <div className="text-xs font-mono-code text-cyan-300">{dl.pinyin}</div>
                            {dlViReading && (
                              <div className="text-[11px] font-bold text-pink-300">
                                🗣️ Đọc Việt: {dlViReading}
                              </div>
                            )}
                          </div>
                        );
                      })()}
                      <div className="text-xs text-amber-200/90 italic mt-1 pt-1 border-t border-white/[0.06]">
                        👉 {dl.vi}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 3: 5 INTERACTIVE EXERCISES RUNNER */}
        {currentEx && (
          <div className="studio-surface rounded-3xl p-4 sm:p-6 space-y-5 border-amber-400/30">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/[0.08]">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-300 text-xs font-black">
                  Bước 3 • Thực Hành ({activeExIdx + 1}/{exs.length})
                </span>
                <span className="px-2.5 py-1 rounded-xl bg-slate-900 border border-white/10 text-cyan-300 text-xs font-bold">
                  {currentEx.typeLabel}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                {exs.map((ex, i) => {
                  const isDone =
                    ex.type === 'sentence_order'
                      ? Boolean(sentenceChecked[i])
                      : answers[i] !== undefined;
                  const isOk =
                    ex.type === 'sentence_order'
                      ? Boolean(sentenceChecked[i]) &&
                        (sentenceSelections[i] || []).map((c) => c.zh).join('') ===
                          (ex.orderedChunks || []).map((c) => c.zh).join('')
                      : answers[i] === ex.correctIndex;
                  return (
                    <button
                      key={ex.id}
                      type="button"
                      onClick={() => setActiveExIdx(i)}
                      className={`w-8 h-8 rounded-xl text-xs font-black cursor-pointer transition ${
                        activeExIdx === i
                          ? 'bg-amber-400 text-slate-950 scale-105 shadow'
                          : isDone
                            ? isOk
                              ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-400/40'
                              : 'bg-rose-500/25 text-rose-300 border border-rose-400/40'
                            : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
                      }`}
                    >
                      {i + 1}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Exercise Prompt */}
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-950/90 border border-white/[0.08] space-y-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="text-xs sm:text-sm font-black text-amber-300">
                  {currentEx.instruction}
                </div>
                {currentEx.audioText && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => speakChineseWord(currentEx.audioText, '', { zhMode: 'natural' })}
                      className="px-3 py-1 rounded-xl bg-rose-500/20 hover:bg-rose-500 text-rose-200 hover:text-white border border-rose-400/40 text-xs font-black flex items-center gap-1 cursor-pointer transition"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      <span>Nghe Phát Âm</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => speakChineseDetailed(currentEx.audioText)}
                      className="px-2.5 py-1 rounded-xl bg-cyan-500/20 hover:bg-cyan-500 text-cyan-200 hover:text-slate-950 border border-cyan-400/40 text-xs font-black cursor-pointer transition"
                      title="Nghe bóc tách từng chữ"
                    >
                      🧩 Tách Chữ
                    </button>
                  </div>
                )}
              </div>

              {isSentenceOrder ? (
                <div className="space-y-1.5">
                  <div className="text-base sm:text-lg font-black text-white">
                    🎯 Mục tiêu: "{currentEx.promptVi}"
                  </div>
                  {showPinyin && isOrderChecked && (
                    <div className="text-xs font-mono-code text-cyan-300">
                      {currentEx.promptPinyin} • 🗣️ {currentEx.promptViReading}
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-1.5">
                  <div className="text-lg sm:text-2xl font-black text-white leading-relaxed">
                    {currentEx.promptZh}
                  </div>
                  {showPinyin && currentEx.promptPinyin && (
                    <div className="space-y-0.5 pt-1 border-t border-white/[0.06]">
                      <div className="text-xs sm:text-sm font-mono-code text-cyan-300">
                        {currentEx.promptPinyin}
                      </div>
                      {currentEx.promptViReading && (
                        <div className="text-xs font-bold text-pink-300">
                          🗣️ Đọc gần âm: {currentEx.promptViReading}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Interactive Interaction Area */}
            {isSentenceOrder ? (
              <div className="space-y-4">
                {/* Drop / Assembly Zone */}
                <div className="p-4 rounded-2xl bg-slate-900/90 border-2 border-dashed border-cyan-500/40 min-h-[76px] flex flex-wrap items-center gap-2">
                  {selectedTiles.length === 0 ? (
                    <span className="text-xs text-slate-400 italic">
                      Bấm lần lượt vào các mảnh thẻ từ bên dưới để ghép thành câu hoàn chỉnh...
                    </span>
                  ) : (
                    selectedTiles.map((tile) => (
                      <button
                        key={tile.id}
                        type="button"
                        disabled={isOrderChecked}
                        onClick={() => handleRemoveChunk(tile.id)}
                        className="px-3 py-2 rounded-xl bg-cyan-500/20 hover:bg-rose-500/30 border border-cyan-400/50 text-left cursor-pointer transition"
                        title="Bấm để bỏ mảnh này"
                      >
                        <div className="text-sm sm:text-base font-black text-white">{tile.zh}</div>
                        {showPinyin && (
                          <div className="text-[10px] font-mono-code text-cyan-300">{tile.pinyin}</div>
                        )}
                      </button>
                    ))
                  )}
                </div>

                {/* Available Shuffled Tiles */}
                <div className="flex flex-wrap gap-2">
                  {(currentEx.shuffledChunks || []).map((chunk) => {
                    const used = selectedTiles.some((t) => t.id === chunk.id);
                    return (
                      <button
                        key={chunk.id}
                        type="button"
                        disabled={used || isOrderChecked}
                        onClick={() => handlePickChunk(chunk)}
                        className={`px-3.5 py-2.5 rounded-2xl border text-left transition ${
                          used
                            ? 'opacity-30 bg-slate-950 border-slate-800 cursor-not-allowed'
                            : 'bg-slate-900 hover:bg-slate-800 border-white/15 hover:border-amber-400 cursor-pointer shadow'
                        }`}
                      >
                        <div className="text-sm sm:text-base font-black text-white">{chunk.zh}</div>
                        {showPinyin && (
                          <div className="text-[10px] font-mono-code text-slate-400">{chunk.pinyin}</div>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Check / Reset Action */}
                <div className="flex flex-wrap items-center gap-2">
                  {!isOrderChecked ? (
                    <>
                      <button
                        type="button"
                        disabled={selectedTiles.length === 0}
                        onClick={handleCheckSentence}
                        className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 font-black text-xs cursor-pointer disabled:opacity-40 shadow"
                      >
                        ✅ Kiểm Tra Câu Ghép
                      </button>
                      <button
                        type="button"
                        onClick={handleRetrySentence}
                        className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs cursor-pointer"
                      >
                        Xếp Lại
                      </button>
                    </>
                  ) : (
                    !isOrderCorrect && (
                      <button
                        type="button"
                        onClick={handleRetrySentence}
                        className="px-4 py-2 rounded-xl bg-amber-500/20 border border-amber-400/50 text-amber-200 font-black text-xs cursor-pointer flex items-center gap-1"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Thử Ghép Lại</span>
                      </button>
                    )
                  )}
                </div>

                {isOrderChecked && (
                  <div
                    className={`p-4 rounded-2xl border text-xs sm:text-sm space-y-1.5 ${
                      isOrderCorrect
                        ? 'bg-emerald-950/35 border-emerald-500/40 text-emerald-100'
                        : 'bg-rose-950/35 border-rose-500/40 text-rose-100'
                    }`}
                  >
                    <div className="font-black">
                      {isOrderCorrect ? '✅ Tuyệt vời! Ghép đúng trật tự 100%!' : `❌ Chưa khớp hoàn toàn! Đáp án chuẩn: ${currentEx.promptZh}`}
                    </div>
                    <div className="text-amber-100 leading-relaxed">
                      💡 <strong>Giải thích 3.0:</strong> {currentEx.explanation}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(currentEx.options || []).map((opt, idx) => {
                    const isPicked = chosenMcq === idx;
                    const isRight = idx === currentEx.correctIndex;
                    let cls = 'border-white/10 bg-slate-900/90 hover:border-amber-400/60 text-white';
                    if (hasAnsweredMcq) {
                      if (isRight) cls = 'border-emerald-400 bg-emerald-950/50 text-emerald-100';
                      else if (isPicked && !isRight) cls = 'border-rose-500 bg-rose-950/50 text-rose-100';
                    }
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handlePickMcq(idx)}
                        className={`p-3.5 rounded-2xl border-2 text-left flex items-center gap-3 cursor-pointer transition ${cls}`}
                      >
                        <span className="w-8 h-8 rounded-xl bg-slate-950 border border-white/10 flex items-center justify-center font-black text-sm shrink-0">
                          {opt.id}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="text-sm sm:text-base font-black leading-snug">{opt.text}</div>
                          {(showPinyin || hasAnsweredMcq) && (
                            <div className="text-[11px] font-mono-code text-cyan-300 mt-0.5">
                              {opt.pinyin} {opt.note ? `• ${opt.note}` : ''}
                            </div>
                          )}
                        </div>
                        {hasAnsweredMcq && isRight && <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />}
                        {hasAnsweredMcq && isPicked && !isRight && <XCircle className="h-5 w-5 text-rose-400 shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                {hasAnsweredMcq && (
                  <div className="p-4 rounded-2xl bg-amber-950/35 border border-amber-500/40 text-xs sm:text-sm text-amber-100 leading-relaxed space-y-1">
                    <div className="font-black text-amber-300">
                      {chosenMcq === currentEx.correctIndex ? '✅ Chính xác tuyệt đối!' : '❌ Chưa chính xác — xem giải thích bên dưới:'}
                    </div>
                    <div>💡 <strong>Giải thích siêu chi tiết:</strong> {currentEx.explanation}</div>
                  </div>
                )}
              </div>
            )}

            {/* Navigation Footer */}
            <div className="pt-3 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                disabled={activeExIdx === 0}
                onClick={() => setActiveExIdx((i) => Math.max(0, i - 1))}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-black disabled:opacity-40 cursor-pointer flex items-center gap-1"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Câu Trước</span>
              </button>

              <div className="flex items-center gap-2">
                {activeExIdx < exs.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setActiveExIdx((i) => Math.min(exs.length - 1, i + 1))}
                    className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-black cursor-pointer flex items-center gap-1"
                  >
                    <span>Bài Tập Tiếp Theo</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                ) : (
                  activeLesson.lessonNumber < 100 && (
                    <button
                      type="button"
                      onClick={() => {
                        const nxt = HSK30_LESSONS_DATABASE.find(
                          (l) => l.lessonNumber === activeLesson.lessonNumber + 1
                        );
                        if (nxt) openLesson(nxt);
                      }}
                      className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 text-xs font-black cursor-pointer shadow-lg flex items-center gap-1.5"
                    >
                      <Award className="h-4 w-4" />
                      <span>Học Bài Tiếp (#{String(activeLesson.lessonNumber + 1).padStart(2, '0')}) →</span>
                    </button>
                  )
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────
  // CATALOG VIEW: OFFICIAL CHINA HSK 3.0 ENCYCLOPEDIA + 100 LESSONS
  // ─────────────────────────────────────────────────────────────
  const filteredOfficialTopics = HSK30_OFFICIAL_TOPICS_SYLLABUS.filter(
    (t) => topicStageFilter === 'all' || t.stage === topicStageFilter
  );

  const filteredGrammarGroups = HSK30_GRAMMAR_SYSTEM_572.filter(
    (g) => grammarStageFilter === 'all' || g.stageId === grammarStageFilter
  )
    .map((g) => {
      const q = grammarSearch.trim().toLowerCase();
      if (!q) return g;
      return {
        ...g,
        items: g.items.filter((it) =>
          `${it.band} ${it.code} ${it.title} ${it.formula} ${it.exampleZh} ${it.examplePy} ${it.exampleVi} ${it.trap}`
            .toLowerCase()
            .includes(q)
        )
      };
    })
    .filter((g) => g.items.length > 0);

  return (
    <div className="space-y-5 animate-fadeIn">
      {/* Hero Banner */}
      <div className="studio-surface rounded-3xl p-5 sm:p-6 border-cyan-500/30 relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/40 text-cyan-200 text-[11px] font-black uppercase tracking-wider">
              <GraduationCap className="h-3.5 w-3.5" />
              <span>Chuẩn Quốc Gia TQ {HSK30_STANDARD_OVERVIEW.nationalCode} &amp; Đề Cương CTI 汉考国际 2025–2026</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white font-heading leading-tight">
              TOÀN TẬP GIÁO TRÌNH &amp; BÁCH KHOA HSK 3.0 (三等九级)
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Tổng hợp trọn vẹn chuẩn <strong className="text-cyan-300">3 Đẳng 9 Bậc (Bậc 1 → Bậc 9)</strong> chính thống Trung Quốc: Bảng định lượng 4 trụ cột (Âm tiết · Chữ Hán · Từ vựng · 572/585 Ngữ pháp), Cấu trúc đề 5 kỹ năng (có Khẩu ngữ từ HSK 3 &amp; Dịch thuật ở HSK 7–9), 16 chủ đề giao tiếp, Bảng chữ viết tay <strong className="text-emerald-300">认写分离</strong> và <strong className="text-amber-300">100 bài giáo trình + 500 bài tập thực chiến</strong>.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4 gap-2 shrink-0">
            <div className="p-2.5 rounded-2xl bg-slate-900/95 border border-cyan-500/30 text-center">
              <div className="text-lg font-black text-cyan-300 font-mono-code">9 Bậc</div>
              <div className="text-[10px] text-slate-400 font-bold uppercase">3 Đẳng HSK 3.0</div>
            </div>
            <div className="p-2.5 rounded-2xl bg-slate-900/95 border border-amber-500/30 text-center">
              <div className="text-lg font-black text-amber-300 font-mono-code">11,092</div>
              <div className="text-[10px] text-slate-400 font-bold uppercase">Từ Chuẩn 3.0</div>
            </div>
            <div className="p-2.5 rounded-2xl bg-slate-900/95 border border-rose-500/30 text-center">
              <div className="text-lg font-black text-rose-300 font-mono-code">{HSK30_STATS.totalLessons}/{HSK30_STATS.totalExercises}</div>
              <div className="text-[10px] text-slate-400 font-bold uppercase">Bài / Bài Tập</div>
            </div>
            <div className="p-2.5 rounded-2xl bg-slate-900/95 border border-emerald-500/30 text-center">
              <div className="text-lg font-black text-emerald-300 font-mono-code">{completedCount}/100</div>
              <div className="text-[10px] text-slate-400 font-bold uppercase">Đã Hoàn Thành</div>
            </div>
          </div>
        </div>

        {/* 4 CLEARLY NUMBERED HẠNG MỤC (TABLE OF CONTENTS SWITCHER) */}
        <div className="mt-4 pt-4 border-t border-white/[0.08] space-y-2.5">
          <div className="text-[11px] font-black uppercase tracking-wider text-slate-400 flex items-center justify-between gap-2 flex-wrap">
            <span>📑 CHỌN HẠNG MỤC HỌC TẬP HSK 3.0 (PHÂN CHIA RÕ RÀNG TỪ CƠ BẢN → NÂNG CAO):</span>
            <button
              type="button"
              onClick={() => openInChineseWritingStudio('')}
              className="px-3 py-1 rounded-xl bg-emerald-500/20 hover:bg-emerald-500 text-emerald-200 hover:text-slate-950 border border-emerald-400/45 text-[11px] font-black flex items-center gap-1.5 cursor-pointer transition"
            >
              <PenTool className="h-3.5 w-3.5 shrink-0" />
              <span>✍️ Tập Viết Toàn Bộ {hanziStats.totalUniqueChars.toLocaleString()} Hán Tự</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2">
            <button
              type="button"
              onClick={() => setSuiteView('toc')}
              className={`px-3.5 py-3 rounded-2xl text-xs font-black border transition cursor-pointer flex items-center justify-center gap-2 text-center ${
                suiteView === 'toc'
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 border-emerald-200 shadow-lg'
                  : 'bg-slate-900/90 text-emerald-200 border-emerald-500/35 hover:border-emerald-400'
              }`}
            >
              <ListOrdered className="h-4 w-4 shrink-0" />
              <span>1. Mục Lục Tổng Thể (Cơ Bản → Nâng Cao)</span>
            </button>

            <button
              type="button"
              onClick={() => setSuiteView('daily_review')}
              className={`px-3.5 py-3 rounded-2xl text-xs font-black border transition cursor-pointer flex items-center justify-center gap-2 text-center ${
                suiteView === 'daily_review'
                  ? 'bg-gradient-to-r from-amber-500 to-rose-500 text-slate-950 border-amber-200 shadow-lg'
                  : 'bg-slate-900/90 text-amber-200 border-amber-500/40 hover:border-amber-400'
              }`}
            >
              <Bell className="h-4 w-4 shrink-0" />
              <span>2. Nhắc Nhở Ôn Tập Mỗi Ngày (4 Ca · SRS)</span>
            </button>

            <button
              type="button"
              onClick={() => setSuiteView('lessons')}
              className={`px-3.5 py-3 rounded-2xl text-xs font-black border transition cursor-pointer flex items-center justify-center gap-2 text-center ${
                suiteView === 'lessons'
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white border-cyan-300 shadow-lg'
                  : 'bg-slate-900/90 text-cyan-200 border-cyan-500/35 hover:border-cyan-400'
              }`}
            >
              <span>📚</span>
              <span>3. 100 Bài Giáo Trình (9 Chương · {completedCount}/100)</span>
            </button>

            <button
              type="button"
              onClick={() => setSuiteView('encyclopedia')}
              className={`px-3.5 py-3 rounded-2xl text-xs font-black border transition cursor-pointer flex items-center justify-center gap-2 text-center ${
                suiteView === 'encyclopedia'
                  ? 'bg-gradient-to-r from-purple-500 to-pink-600 text-white border-pink-300 shadow-lg'
                  : 'bg-slate-900/90 text-pink-200 border-pink-500/35 hover:border-pink-400'
              }`}
            >
              <span>🏛️</span>
              <span>4. Bách Khoa HSK 3.0 TQ (Bậc 1–9)</span>
            </button>
          </div>
        </div>
      </div>

      {/* ================================================================= */}
      {/* VIEW 1: MASTER TABLE OF CONTENTS (BASIC -> INTERMEDIATE -> ADV)   */}
      {/* ================================================================= */}
      {suiteView === 'toc' ? (
        <div className="space-y-5">
          {/* Quick Index Legend */}
          <div className="studio-surface rounded-3xl p-4 sm:p-5 border-emerald-500/30 space-y-2">
            <h3 className="text-base sm:text-lg font-black text-white">
              🗺️ MỤC LỤC TỔNG THỂ HSK 3.0 — CHIA RÕ 3 CẤP ĐỘ TỪ CƠ BẢN ĐẾN NÂNG CAO
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Toàn bộ <strong className="text-cyan-300">100 Bài Giáo Trình (9 Chương)</strong>,{' '}
              <strong className="text-amber-300">2,310 Từ Vựng (18 Chủ Đề chuẩn hóa)</strong> và{' '}
              <strong className="text-emerald-300">{hanziStats.totalUniqueChars.toLocaleString()} Chữ Hán Tập Viết</strong> đều được đánh số thứ tự rõ ràng theo 3 phần từ dễ đến khó. Bấm vào bất kỳ Chương học hay Chủ đề từ vựng nào để vào học ngay!
            </p>
          </div>

          {/* 3-Tier Structured Table of Contents */}
          {lessonDir.tiers.map((tier, tierIdx) => {
            const vocabTier = vocabDir.tiers.find((vt) => vt.id === tier.id);
            const hwTier = HSK30_HANDWRITING_CORE_TIERS[tierIdx];
            const tierDoneLessons = tier.chapters.reduce(
              (sum, ch) => sum + ch.lessons.filter((l) => Boolean(progressMap[l.id]?.completed)).length,
              0
            );
            return (
              <div
                key={tier.id}
                className={`rounded-3xl p-4 sm:p-6 border space-y-5 ${tier.accentBorder} ${tier.accentBg}`}
              >
                {/* Tier Heading */}
                <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-white/10">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`px-3 py-1 rounded-xl text-xs font-black border ${tier.badgeClass}`}>
                        {tier.icon} {tier.roman}
                      </span>
                      <h3 className="text-base sm:text-xl font-black text-white">{tier.title}</h3>
                    </div>
                    <p className="text-xs text-slate-300 max-w-3xl">{tier.subtitle}</p>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap shrink-0">
                    <span className="px-2.5 py-1 rounded-xl bg-slate-950/90 border border-white/10 text-[11px] font-black text-cyan-300">
                      📚 {tierDoneLessons}/{tier.totalLessons} Bài Học
                    </span>
                    <span className="px-2.5 py-1 rounded-xl bg-slate-950/90 border border-white/10 text-[11px] font-black text-amber-300">
                      🀄 {vocabTier?.totalWords || 0} Từ Vựng
                    </span>
                  </div>
                </div>

                {/* Part A: Lesson Chapters in this Tier */}
                <div className="space-y-2.5">
                  <div className="text-xs font-black uppercase tracking-wider text-cyan-300">
                    A. Mục Lục Giáo Trình &amp; Ngữ Pháp ({tier.chapters.length} Chương · {tier.totalLessons} Bài):
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {tier.chapters.map((ch) => {
                      const chDone = ch.lessons.filter((l) => Boolean(progressMap[l.id]?.completed)).length;
                      const firstNum = ch.lessons[0]?.lessonNumber || 1;
                      const lastNum = ch.lessons[ch.lessons.length - 1]?.lessonNumber || firstNum;
                      return (
                        <div
                          key={ch.id}
                          className="p-3.5 rounded-2xl bg-slate-950/90 border border-white/[0.08] hover:border-cyan-400/50 transition flex flex-col justify-between gap-2.5"
                        >
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="px-2 py-0.5 rounded-lg bg-cyan-500/20 text-cyan-200 border border-cyan-400/35 text-[10px] font-black">
                                {ch.icon} {ch.code}
                              </span>
                              <span className="text-[10px] font-mono-code font-bold text-emerald-300">
                                {chDone}/{ch.lessons.length} bài
                              </span>
                            </div>
                            <div className="text-xs sm:text-sm font-black text-white leading-snug">
                              {ch.title}
                            </div>
                            <p className="text-[11px] text-slate-400 leading-relaxed">{ch.desc}</p>
                            <div className="text-[10px] font-bold text-amber-300/90">
                              📌 {ch.bandLabel} • Bài #{String(firstNum).padStart(2, '0')}–#{String(lastNum).padStart(2, '0')}
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 pt-2 border-t border-white/[0.06]">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedChapterId(ch.id);
                                setLessonsDisplayMode('chapters');
                                setSuiteView('lessons');
                                scrollToTop(true);
                              }}
                              className="flex-1 py-1.5 px-2.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500 text-cyan-200 hover:text-slate-950 border border-cyan-400/40 text-[11px] font-black cursor-pointer transition"
                            >
                              Mở {ch.lessons.length} Bài →
                            </button>
                            {ch.lessons[0] && (
                              <button
                                type="button"
                                onClick={() => openLesson(ch.lessons.find((l) => !progressMap[l.id]?.completed) || ch.lessons[0])}
                                className="py-1.5 px-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500 text-emerald-200 hover:text-slate-950 border border-emerald-400/40 text-[11px] font-black cursor-pointer transition"
                                title="Học ngay bài tiếp theo trong chương này"
                              >
                                ▶ Học
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Part B: Vocabulary Themes in this Tier */}
                {vocabTier && (
                  <div className="space-y-2.5">
                    <div className="text-xs font-black uppercase tracking-wider text-amber-300">
                      B. Mục Lục Chủ Đề Từ Vựng ({vocabTier.themes.length} Chủ Đề · {vocabTier.totalWords} Từ):
                    </div>
                    <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                      {vocabTier.themes.map((th) => (
                        <div
                          key={th.id}
                          className="p-3 rounded-2xl bg-slate-950/90 border border-white/[0.08] hover:border-amber-400/50 transition flex flex-col justify-between gap-2"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center justify-between gap-1.5">
                              <span className="px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-200 border border-amber-400/35 text-[10px] font-black">
                                {th.icon} Chủ đề {th.code}
                              </span>
                              <span className="text-[10px] font-mono-code font-black text-cyan-300">
                                {th.count} từ • {th.hskRange}
                              </span>
                            </div>
                            <div className="text-xs sm:text-sm font-black text-white leading-snug">
                              {th.title}
                            </div>
                            <div className="text-[10px] font-bold text-slate-400">{th.zhTitle}</div>
                            <div className="flex flex-wrap gap-1 pt-1">
                              {th.sampleChars.slice(0, 5).map((chStr) => (
                                <span
                                  key={chStr}
                                  className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-[10px] font-bold text-slate-200"
                                >
                                  {chStr}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 pt-1.5 border-t border-white/[0.06]">
                            {onJumpToVocabTheme && (
                              <button
                                type="button"
                                onClick={() => onJumpToVocabTheme(th.id)}
                                className="flex-1 py-1.5 px-2 rounded-xl bg-amber-500/20 hover:bg-amber-500 text-amber-200 hover:text-slate-950 border border-amber-400/40 text-[10.5px] font-black cursor-pointer transition"
                              >
                                📖 Mở {th.count} Từ Vựng →
                              </button>
                            )}
                            {th.sampleChars[0] && (
                              <button
                                type="button"
                                onClick={() => openInChineseWritingStudio(th.sampleChars.slice(0, 4).join(''))}
                                className="py-1.5 px-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500 text-emerald-200 hover:text-slate-950 border border-emerald-400/40 text-[10.5px] font-black flex items-center gap-1 cursor-pointer transition"
                                title={`Tập viết Hán tự tiêu biểu của chủ đề ${th.title}`}
                              >
                                <PenTool className="h-3 w-3" />
                                <span>Viết</span>
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Part C: Quick Writing Strip for this Tier */}
                {hwTier && (
                  <div className="p-3 rounded-2xl bg-slate-950/85 border border-emerald-500/30 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <span className="font-black text-emerald-300">✍️ C. Bảng Chữ Viết Tay {hwTier.stage}:</span>{' '}
                      <span className="text-slate-300">{hwTier.badge}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEncycTab('handwriting');
                        setSuiteView('encyclopedia');
                        scrollToTop(true);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500 text-emerald-200 hover:text-slate-950 border border-emerald-400/40 text-[11px] font-black cursor-pointer transition shrink-0"
                    >
                      Xem Đầy Đủ Bảng Chữ Viết Tay →
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : suiteView === 'daily_review' ? (
        /* ================================================================= */
        /* VIEW 2: ULTRA-DETAILED DAILY REVIEW & ALARM REMINDER CENTER       */
        /* ================================================================= */
        <Hsk30DailyReviewPanel
          lessons={HSK30_LESSONS_DATABASE}
          onOpenLesson={openLesson}
          onJumpToVocabWord={() => onJumpToVocabTheme?.('all')}
          addToast={addToast}
        />
      ) : suiteView === 'encyclopedia' ? (
        <div className="space-y-5">
          {/* 5 Sub-Tabs of the Official China HSK 3.0 Encyclopedia */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 p-2.5 rounded-3xl bg-slate-950/95 border border-white/[0.08]">
            {[
              { id: 'matrix', label: '📊 Bảng 9 Bậc & So Sánh 2.0/3.0' },
              { id: 'exams', label: '📝 Đề Thi 5 Kỹ Năng (1–9)' },
              { id: 'topics', label: '🧭 16 Chủ Đề & Giáo Trình TQ' },
              { id: 'grammar', label: '📐 Hệ Thống 572 Ngữ Pháp' },
              { id: 'handwriting', label: '✍️ Bảng Chữ Viết Tay (认写分离)' }
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setEncycTab(tab.id)}
                className={`px-3 py-2.5 rounded-2xl text-xs font-black border transition cursor-pointer text-center ${
                  encycTab === tab.id
                    ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white border-cyan-300 shadow-lg'
                    : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-cyan-400/50 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* SUB-TAB 1: 9-LEVEL MATRIX & HSK 2.0 VS 3.0 */}
          {encycTab === 'matrix' && (
            <div className="space-y-5">
              {/* Official Architecture Highlights */}
              <div className="studio-surface rounded-3xl p-4 sm:p-5 space-y-4 border-amber-500/25">
                <div className="space-y-1">
                  <div className="text-xs font-black text-amber-300 uppercase tracking-wider">
                    《{HSK30_STANDARD_OVERVIEW.chineseTitle}》 • {HSK30_STANDARD_OVERVIEW.nationalCode}
                  </div>
                  <div className="text-xs sm:text-sm text-slate-200 font-bold">
                    🏛️ Ban hành bởi: {HSK30_STANDARD_OVERVIEW.issuer}
                  </div>
                  <div className="text-xs text-cyan-300 font-mono-code">
                    {HSK30_STANDARD_OVERVIEW.architecture}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {HSK30_STANDARD_OVERVIEW.highlights.map((h) => (
                    <div
                      key={h.id}
                      className="p-3.5 rounded-2xl bg-slate-950/85 border border-white/[0.08] space-y-1.5"
                    >
                      <div className="text-sm font-black text-white flex items-center gap-2">
                        <span className="text-lg">{h.icon}</span>
                        <span>{h.title}</span>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">{h.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Dual Reference Toggle + 9-Level Matrix */}
              <div className="studio-surface rounded-3xl p-4 sm:p-5 space-y-4 border-cyan-500/30">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base sm:text-lg font-black text-white">
                      📊 Bảng Định Lượng Chi Tiết 3 Đẳng 9 Bậc (HSK 1 → HSK 7–9)
                    </h3>
                    <p className="text-xs text-slate-400">
                      Đối chiếu đầy đủ cả 2 hệ quy chiếu chính thống: Chuẩn Quốc gia TQ 2021 (GF0025-2021) &amp; Đề cương thi thực tế CTI 汉考国际 2025–2026.
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-2xl border border-slate-800">
                    {[
                      { id: 'both', label: 'Song song cả 2 chuẩn' },
                      { id: 'cti', label: 'Đề cương thi CTI 2025–26' },
                      { id: 'gf2021', label: 'Chuẩn gốc GF0025-2021' }
                    ].map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setMatrixRefMode(m.id)}
                        className={`px-2.5 py-1.5 rounded-xl text-[11px] font-black cursor-pointer transition ${
                          matrixRefMode === m.id
                            ? 'bg-cyan-500 text-slate-950'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  {HSK30_NINE_LEVELS_MATRIX.map((row) => (
                    <div
                      key={row.code}
                      className="p-4 rounded-2xl bg-slate-950/90 border border-white/[0.08] hover:border-cyan-400/40 transition space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`px-3 py-1 rounded-xl text-xs font-black border ${row.badgeCls}`}>
                            {row.code}
                          </span>
                          <span className="text-xs font-black text-white">{row.stage}</span>
                          <span className="px-2 py-0.5 rounded-lg bg-slate-900 border border-slate-700 text-[11px] font-mono-code text-cyan-300">
                            CEFR {row.cefr}
                          </span>
                        </div>
                        <span className="text-[11px] font-bold text-amber-300">
                          ⏱️ Lộ trình: {row.studyHours}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
                        {(matrixRefMode === 'both' || matrixRefMode === 'cti') && (
                          <div className="p-3 rounded-xl bg-cyan-950/25 border border-cyan-500/30 space-y-1">
                            <div className="text-[10px] font-black uppercase text-cyan-300">
                              🎯 Đề Cương Thi CTI 汉考国际 (2025–2026)
                            </div>
                            <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-slate-200">
                              <span>📖 Từ vựng: <strong className="text-white">{row.ctiExam.words}</strong></span>
                              <span>🀄 Chữ đọc: <strong className="text-white">{row.ctiExam.readChars}</strong></span>
                              <span>✍️ Chữ viết tay: <strong className="text-emerald-300">{row.ctiExam.writeChars}</strong></span>
                              <span>📐 Ngữ pháp: <strong className="text-amber-300">{row.ctiExam.grammar}</strong></span>
                            </div>
                          </div>
                        )}

                        {(matrixRefMode === 'both' || matrixRefMode === 'gf2021') && (
                          <div className="p-3 rounded-xl bg-amber-950/20 border border-amber-500/25 space-y-1">
                            <div className="text-[10px] font-black uppercase text-amber-300">
                              🏛️ Chuẩn Quốc Gia TQ GF0025-2021 (Tích lũy)
                            </div>
                            <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-slate-200">
                              <span>📖 Từ vựng: <strong className="text-white">{row.gf2021.words}</strong></span>
                              <span>🀄 Chữ đọc: <strong className="text-white">{row.gf2021.readChars}</strong></span>
                              <span>✍️ Chữ viết tay: <strong className="text-emerald-300">{row.gf2021.writeChars}</strong></span>
                              <span>🔊 Âm tiết / NP: <strong className="text-cyan-300">{row.gf2021.syllables} / {row.gf2021.grammar}</strong></span>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="text-xs text-slate-300 leading-relaxed">
                        <strong className="text-white">Năng lực đầu ra:</strong> {row.ability}
                      </div>
                      <div className="text-[11px] font-bold text-pink-200 bg-pink-950/30 border border-pink-500/25 px-3 py-1.5 rounded-xl">
                        📝 Hình thức thi: {row.examSummary}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* HSK 2.0 vs HSK 3.0 Comparison Table */}
              <div className="studio-surface rounded-3xl p-4 sm:p-5 space-y-3 border-rose-500/30">
                <h3 className="text-base sm:text-lg font-black text-white">
                  ⚖️ So Sánh Toàn Diện: HSK 2.0 (Cũ) vs HSK 3.0 (Mới)
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-white/10 text-slate-400 uppercase text-[10px]">
                        <th className="py-2.5 px-3">Tiêu Chí</th>
                        <th className="py-2.5 px-3">HSK 2.0 (Cũ 2009)</th>
                        <th className="py-2.5 px-3 text-emerald-300">HSK 3.0 (Mới Chuẩn TQ)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06]">
                      {HSK30_VS_HSK20_COMPARISON.map((item, idx) => (
                        <tr key={idx} className="hover:bg-white/[0.02]">
                          <td className="py-2.5 px-3 font-black text-white">{item.metric}</td>
                          <td className="py-2.5 px-3 text-slate-400">{item.hsk20}</td>
                          <td className="py-2.5 px-3 font-bold text-emerald-200">{item.hsk30}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* SUB-TAB 2: 5-SKILL EXAM BLUEPRINTS */}
          {encycTab === 'exams' && (
            <div className="space-y-4">
              {HSK30_EXAM_BLUEPRINTS.map((bp) => (
                <div
                  key={bp.id}
                  className={`rounded-3xl p-4 sm:p-5 border space-y-3 ${bp.color}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base sm:text-lg font-black text-white">{bp.title}</h3>
                    <span className="px-3 py-1 rounded-xl bg-slate-950/90 border border-white/15 text-[11px] font-black text-amber-300">
                      {bp.badge}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {bp.skills.map((sk, i) => (
                      <div
                        key={i}
                        className="p-3.5 rounded-2xl bg-slate-950/85 border border-white/[0.08] space-y-1"
                      >
                        <div className="text-xs sm:text-sm font-black text-cyan-200">{sk.name}</div>
                        <p className="text-xs text-slate-300 leading-relaxed">{sk.detail}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* SUB-TAB 3: 16 OFFICIAL TOPICS SYLLABUS & CHINA TEXTBOOKS */}
          {encycTab === 'topics' && (
            <div className="space-y-5">
              <div className="studio-surface rounded-3xl p-4 sm:p-5 space-y-4 border-cyan-500/30">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base sm:text-lg font-black text-white">
                      🧭 16 Chủ Đề Giao Tiếp Chính Thống (话题大纲) &amp; Nhiệm Vụ Thực Chiến
                    </h3>
                    <p className="text-xs text-slate-400">
                      Bấm từ mẫu để nghe phát âm Bắc Kinh chuẩn hoặc bấm ✍️ để tập viết từng nét ngay!
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {[
                      { id: 'all', label: 'Tất cả (16)' },
                      { id: 'S1', label: 'Sơ Đẳng 1–3' },
                      { id: 'S2', label: 'Trung Đẳng 4–6' },
                      { id: 'S3', label: 'Cao Đẳng 7–9' }
                    ].map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => setTopicStageFilter(st.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-black border cursor-pointer transition ${
                          topicStageFilter === st.id
                            ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                            : 'bg-slate-900 text-slate-300 border-slate-800 hover:text-white'
                        }`}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {filteredOfficialTopics.map((topic) => {
                    const words = String(topic.sampleWords || '')
                      .split(',')
                      .map((w) => w.trim())
                      .filter(Boolean);
                    const stageBadge =
                      topic.stage === 'S3'
                        ? 'bg-rose-500/20 text-rose-200 border-rose-400/40'
                        : topic.stage === 'S2'
                          ? 'bg-amber-500/20 text-amber-200 border-amber-400/40'
                          : 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40';
                    return (
                      <div
                        key={topic.id}
                        className="p-4 rounded-2xl bg-slate-950/90 border border-white/[0.08] space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-2xl">{topic.icon}</span>
                            <div>
                              <div className="text-sm font-black text-white">{topic.zh}</div>
                              <div className="text-xs font-bold text-cyan-300">{topic.vi}</div>
                            </div>
                          </div>
                          <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black border shrink-0 ${stageBadge}`}>
                            {topic.stage === 'S1' ? 'Sơ Đẳng 1–3' : topic.stage === 'S2' ? 'Trung Đẳng 4–6' : 'Cao Đẳng 7–9'}
                          </span>
                        </div>

                        <p className="text-xs text-slate-300 leading-relaxed">
                          🎯 <strong className="text-slate-100">Nhiệm vụ:</strong> {topic.tasks}
                        </p>

                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {words.map((w) => (
                            <div
                              key={w}
                              className="inline-flex items-center rounded-xl bg-slate-900 border border-slate-700 overflow-hidden"
                            >
                              <button
                                type="button"
                                onClick={() => speakChineseWord(w, '', { zhMode: 'natural' })}
                                className="px-2 py-1 text-xs font-black text-white hover:bg-rose-600/40 cursor-pointer flex items-center gap-1"
                                title={`Nghe phát âm "${w}"`}
                              >
                                <span>{w}</span>
                                <Volume2 className="h-3 w-3 text-rose-300" />
                              </button>
                              <button
                                type="button"
                                onClick={() => openInChineseWritingStudio(w)}
                                className="px-1.5 py-1 bg-emerald-500/15 hover:bg-emerald-500 text-emerald-300 hover:text-slate-950 border-l border-slate-700 cursor-pointer transition"
                                title={`Tập viết từng nét "${w}"`}
                              >
                                <PenTool className="h-3 w-3" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Official Chinese Textbooks */}
              <div className="studio-surface rounded-3xl p-4 sm:p-5 space-y-3 border-amber-500/30">
                <h3 className="text-base sm:text-lg font-black text-white">
                  📚 Bộ Giáo Trình &amp; Văn Bản Chính Thống Tại Trung Quốc
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {HSK30_OFFICIAL_TEXTBOOKS_CHINA.map((tb, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-2xl bg-slate-950/90 border border-amber-500/25 space-y-1.5"
                    >
                      <div className="text-sm font-black text-amber-200">{tb.title}</div>
                      <div className="text-[11px] font-bold text-cyan-300">
                        🏛️ {tb.publisher} • {tb.scope}
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">{tb.note}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SUB-TAB 4: 572/585 GRAMMAR SYSTEM */}
          {encycTab === 'grammar' && (
            <div className="space-y-4">
              <div className="studio-surface rounded-3xl p-4 flex flex-col md:flex-row items-stretch md:items-center gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={grammarSearch}
                    onChange={(e) => setGrammarSearch(e.target.value)}
                    placeholder="Tìm ngữ pháp HSK 3.0 (VD: 把, 被, 的地得, 了着过, 语病, 为…所…, 翻译, Thành ngữ)..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-900 border border-slate-700 focus:border-cyan-400 focus:outline-none text-xs sm:text-sm text-white placeholder-slate-400"
                  />
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {[
                    { id: 'all', label: 'Tất cả Bậc 1–9' },
                    { id: 'S1', label: 'Sơ Đẳng (1–3)' },
                    { id: 'S2', label: 'Trung Đẳng (4–6)' },
                    { id: 'S3', label: 'Cao Đẳng (7–9)' }
                  ].map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setGrammarStageFilter(st.id)}
                      className={`px-3 py-2 rounded-xl text-xs font-black border cursor-pointer transition ${
                        grammarStageFilter === st.id
                          ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                          : 'bg-slate-900 text-slate-300 border-slate-800 hover:text-white'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>

              {filteredGrammarGroups.map((grp) => (
                <div
                  key={grp.group}
                  className={`rounded-3xl p-4 sm:p-5 border space-y-3 ${grp.accent}`}
                >
                  <h3 className="text-base sm:text-lg font-black text-white">{grp.group}</h3>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                    {grp.items.map((item) => (
                      <div
                        key={item.code}
                        className="p-4 rounded-2xl bg-slate-950/90 border border-white/[0.08] space-y-2.5 flex flex-col justify-between"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="px-2 py-0.5 rounded-lg bg-cyan-500/20 text-cyan-300 border border-cyan-400/35 text-[10px] font-black font-mono-code">
                              {item.code} • {item.band}
                            </span>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => speakChineseWord(item.exampleZh, '', { zhMode: 'natural' })}
                                className="px-2 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500 text-rose-200 hover:text-white text-[10px] font-black flex items-center gap-1 cursor-pointer transition"
                                title="Nghe phát âm câu mẫu"
                              >
                                <Volume2 className="h-3 w-3" />
                                <span>Đọc</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => openInChineseWritingStudio(item.exampleZh)}
                                className="px-2 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500 text-emerald-200 hover:text-slate-950 text-[10px] font-black flex items-center gap-1 cursor-pointer transition"
                                title="Tập viết các Hán tự trong câu mẫu này"
                              >
                                <PenTool className="h-3 w-3" />
                                <span>Viết</span>
                              </button>
                            </div>
                          </div>

                          <h4 className="text-sm font-black text-white leading-snug">{item.title}</h4>
                          <div className="p-2.5 rounded-xl bg-slate-900 border border-cyan-500/25 font-mono-code text-[11px] font-bold text-cyan-200 leading-relaxed">
                            📐 {item.formula}
                          </div>

                          <div className="p-2.5 rounded-xl bg-slate-900/70 border border-white/[0.06] space-y-1">
                            <div className="text-sm font-black text-white leading-relaxed">{item.exampleZh}</div>
                            <div className="text-[11px] font-mono-code text-cyan-300">{item.examplePy}</div>
                            <div className="text-xs text-amber-200 italic">👉 {item.exampleVi}</div>
                          </div>
                        </div>

                        <div className="p-2.5 rounded-xl bg-rose-950/35 border border-rose-500/30 text-[11px] text-rose-200 leading-relaxed">
                          ⚠️ <strong>Bẫy thi HSK:</strong> {item.trap}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* SUB-TAB 5: OFFICIAL CORE HANDWRITING CHARACTER TABLE (认写分离) */}
          {encycTab === 'handwriting' && (
            <div className="space-y-4">
              <div className="studio-surface rounded-3xl p-4 sm:p-5 border-emerald-500/35 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <h3 className="text-base sm:text-lg font-black text-white">
                    ✍️ Bảng Hán Tự Viết Tay Cốt Lõi HSK 3.0 (认写分离 · 手写汉字表)
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Bấm vào <strong className="text-emerald-300">BẤT KỲ CHỮ HÁN NÀO</strong> bên dưới để nhảy ngay sang Studio Tập Viết Từng Nét (có hoạt họa bút thuận, ô chữ Mễ/Điền, kiểm tra lỗi sai tự động). Ngoài bảng cốt lõi này, Studio hỗ trợ tập viết trọn bộ <strong className="text-amber-300">{hanziStats.totalUniqueChars.toLocaleString()} chữ Hán độc nhất</strong> từ toàn bộ {hanziStats.totalVocabWords.toLocaleString()} từ vựng!
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openInChineseWritingStudio('')}
                  className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 text-xs font-black flex items-center gap-1.5 cursor-pointer shadow-lg shrink-0"
                >
                  <PenTool className="h-4 w-4" />
                  <span>Mở Kho {hanziStats.totalUniqueChars.toLocaleString()} Chữ Hán</span>
                </button>
              </div>

              {HSK30_HANDWRITING_CORE_TIERS.map((tier) => {
                const uniqueChars = Array.from(new Set(Array.from(tier.chars)));
                return (
                  <div
                    key={tier.id}
                    className={`rounded-3xl p-4 sm:p-5 border space-y-3 ${tier.color}`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h4 className="text-base font-black text-white">{tier.stage}</h4>
                        <p className="text-xs text-slate-300">{tier.desc}</p>
                      </div>
                      <span className="px-3 py-1 rounded-xl bg-slate-950/90 border border-white/15 text-[11px] font-black text-emerald-300">
                        {tier.badge} • {uniqueChars.length} chữ tiêu biểu
                      </span>
                    </div>

                    <div className="grid grid-cols-6 sm:grid-cols-10 md:grid-cols-12 xl:grid-cols-[repeat(16,minmax(0,1fr))] gap-1.5">
                      {uniqueChars.map((ch) => (
                        <button
                          key={ch}
                          type="button"
                          onClick={() => openInChineseWritingStudio(ch, ch)}
                          className="h-11 rounded-xl bg-slate-950/90 hover:bg-emerald-500 border border-white/10 hover:border-emerald-300 text-white hover:text-slate-950 text-xl font-black flex items-center justify-center cursor-pointer transition-colors shadow-sm"
                          title={`Bấm để tập viết từng nét chữ "${ch}"`}
                        >
                          {ch}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Lesson Display Switcher: 9 Structured Chapters (Basic -> Advanced) vs Quick Grid Filter */}
          <div className="studio-surface rounded-3xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/[0.08]">
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => setLessonsDisplayMode('chapters')}
                  className={`px-3.5 py-2 rounded-2xl text-xs font-black border cursor-pointer transition ${
                    lessonsDisplayMode === 'chapters'
                      ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 border-emerald-200 shadow'
                      : 'bg-slate-900 text-slate-300 border-slate-800 hover:text-white'
                  }`}
                >
                  📑 Chia Theo 9 Chương (Cơ Bản → Nâng Cao)
                </button>
                <button
                  type="button"
                  onClick={() => setLessonsDisplayMode('grid')}
                  className={`px-3.5 py-2 rounded-2xl text-xs font-black border cursor-pointer transition ${
                    lessonsDisplayMode === 'grid'
                      ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white border-cyan-300 shadow'
                      : 'bg-slate-900 text-slate-300 border-slate-800 hover:text-white'
                  }`}
                >
                  🔍 Lưới Tìm Kiếm &amp; Lọc Nhanh
                </button>
              </div>
              {lessonsDisplayMode === 'chapters' && selectedChapterId !== 'all' && (
                <button
                  type="button"
                  onClick={() => setSelectedChapterId('all')}
                  className="px-3 py-1.5 rounded-xl bg-amber-500/20 text-amber-200 border border-amber-400/40 text-xs font-black cursor-pointer"
                >
                  ↺ Hiện Đủ Cả 9 Chương (100 Bài)
                </button>
              )}
            </div>

            {lessonsDisplayMode === 'chapters' ? (
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => setSelectedChapterId('all')}
                  className={`px-2.5 py-1.5 rounded-xl text-[11px] font-black border cursor-pointer transition ${
                    selectedChapterId === 'all'
                      ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                      : 'bg-slate-900 text-slate-300 border-slate-800 hover:text-white'
                  }`}
                >
                  🌈 Tất Cả 9 Chương
                </button>
                {lessonDir.chapters.map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setSelectedChapterId(ch.id)}
                    className={`px-2.5 py-1.5 rounded-xl text-[11px] font-black border cursor-pointer transition ${
                      selectedChapterId === ch.id
                        ? 'bg-amber-500 text-slate-950 border-amber-300'
                        : 'bg-slate-900 text-slate-300 border-slate-800 hover:text-white'
                    }`}
                  >
                    {ch.icon} {ch.code} ({ch.lessons.length})
                  </button>
                ))}
              </div>
            ) : (
              <>
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm số bài (01..100), cấu trúc (把, 被, 越来越, 只有…才…), thành ngữ hoặc chủ đề..."
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-900 border border-slate-700 focus:border-cyan-400 focus:outline-none text-xs sm:text-sm text-white placeholder-slate-400"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-2.5 rounded-2xl bg-slate-900 border border-slate-700 text-xs font-bold text-white cursor-pointer"
            >
              <option value="all">📚 Tất Cả Chuyên Mục</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2.5 rounded-2xl bg-slate-900 border border-slate-700 text-xs font-bold text-white cursor-pointer"
            >
              <option value="all">📋 Mọi Trạng Thái</option>
              <option value="todo">🆕 Chưa Học</option>
              <option value="done">✅ Đã Hoàn Thành</option>
            </select>
          </div>
        </div>

        {/* 3 Stage Tabs */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setStageFilter('all')}
            className={`px-3 py-2 rounded-2xl text-xs font-black border cursor-pointer transition ${
              stageFilter === 'all'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white border-cyan-300 shadow'
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:text-white'
            }`}
          >
            🌈 Tất Cả 100 Bài (Bậc 1–9)
          </button>
          {HSK30_STAGES.map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setStageFilter(st.id)}
              className={`px-3 py-2 rounded-2xl text-xs font-black border cursor-pointer transition ${
                stageFilter === st.id
                  ? st.badgeClass + ' shadow'
                  : 'bg-slate-900 text-slate-300 border-slate-800 hover:text-white'
              }`}
              title={st.desc}
            >
              {st.label} ({st.count} Bài)
            </button>
          ))}
        </div>

        <div className="text-xs text-slate-400">
          Hiển thị <strong className="text-cyan-300">{filteredLessons.length}</strong> bài học • Trang{' '}
          <strong className="text-white">{safePage}/{totalPages}</strong>
        </div>
              </>
            )}
      </div>

      {lessonsDisplayMode === 'chapters' ? (
        <div className="space-y-6">
          {lessonDir.tiers.map((tier) => {
            const visibleChapters = tier.chapters.filter(
              (ch) => selectedChapterId === 'all' || ch.id === selectedChapterId
            );
            if (visibleChapters.length === 0) return null;
            return (
              <div key={tier.id} className="space-y-4">
                <div className={`p-4 rounded-3xl border ${tier.accentBorder} ${tier.accentBg}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base sm:text-lg font-black text-white">
                      {tier.icon} {tier.roman} — {tier.title}
                    </h3>
                    <span className={`px-2.5 py-1 rounded-xl text-[11px] font-black border ${tier.badgeClass}`}>
                      {tier.totalLessons} Bài Học
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 mt-1">{tier.subtitle}</p>
                </div>

                {visibleChapters.map((ch) => {
                  const chDone = ch.lessons.filter((l) => Boolean(progressMap[l.id]?.completed)).length;
                  return (
                    <div
                      key={ch.id}
                      className="studio-surface rounded-3xl p-4 sm:p-5 space-y-3 border-white/[0.08]"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/[0.08]">
                        <div>
                          <div className="text-sm sm:text-base font-black text-white">
                            {ch.icon} {ch.code}: {ch.title}
                          </div>
                          <div className="text-xs text-slate-400">{ch.desc}</div>
                        </div>
                        <span className="px-2.5 py-1 rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-xs font-black font-mono-code shrink-0">
                          {chDone}/{ch.lessons.length} Hoàn thành
                        </span>
                      </div>

                      <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
                        {ch.lessons.map((lesson) => (
                          <LessonCard
                            key={lesson.id}
                            lesson={lesson}
                            progress={progressMap[lesson.id]}
                            onOpenLesson={openLesson}
                          />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      ) : (
        <>
          {/* Lessons Grid */}
          <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {visibleLessons.map((lesson) => (
              <LessonCard
                key={lesson.id}
                lesson={lesson}
                progress={progressMap[lesson.id]}
                onOpenLesson={openLesson}
              />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2 pb-6">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => {
                  setCurrentPage((p) => Math.max(1, p - 1));
                  scrollToTop(true);
                }}
                className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-black text-white disabled:opacity-40 cursor-pointer flex items-center gap-1"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Trang Trước</span>
              </button>
              <span className="px-4 py-2 rounded-xl bg-slate-900/90 border border-slate-800 text-xs font-black text-cyan-300 font-mono-code">
                Trang {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => {
                  setCurrentPage((p) => Math.min(totalPages, p + 1));
                  scrollToTop(true);
                }}
                className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-black text-white disabled:opacity-40 cursor-pointer flex items-center gap-1"
              >
                <span>Trang Sau</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </>
      )}
        </>
      )}
    </div>
  );
}
