import React, { useState, useMemo, useEffect, useCallback, memo } from 'react';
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
  Repeat
} from 'lucide-react';
import {
  HSK30_STAGES,
  HSK30_LESSONS_DATABASE,
  HSK30_STATS
} from '../constants/hsk30LessonsDatabase.js';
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
      className={`studio-card rounded-3xl p-4 flex flex-col justify-between gap-3 cursor-pointer transition hover:border-amber-400/60 ${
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

export default function Hsk30CurriculumSuite({ onOpenChineseVoiceStudio }) {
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
      setProgressMap((prev) => {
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
        try {
          localStorage.setItem(STORAGE_PROGRESS_KEY, JSON.stringify(next));
        } catch {}
        if (!wasDone) {
          awardLearningStars(8, 'hsk30_lesson_complete', `${lesson.title} (${score}%)`);
        }
        return next;
      });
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

            {/* Focus Word Pills with Super-Detailed Syllable Voice */}
            <div className="space-y-1.5 pt-1">
              <div className="text-[11px] font-black text-slate-400 uppercase">
                Từ &amp; Cụm Trọng Tâm (Bấm để nghe bóc tách từng chữ):
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {(activeLesson.focusWords || []).map((fw, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => speakChineseDetailed(fw.zh, fw.meaning, { includeMeaning: false })}
                    className="p-2.5 rounded-2xl bg-slate-950/85 hover:bg-slate-900 border border-white/10 hover:border-rose-400/60 text-left transition cursor-pointer group flex items-center justify-between gap-2"
                    title="Bấm để nghe phát âm chi tiết từng chữ Hán"
                  >
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-1.5 flex-wrap">
                        <span className="text-base font-black text-white group-hover:text-amber-300">
                          {fw.zh}
                        </span>
                        {showPinyin && (
                          <span className="text-[11px] font-mono-code text-cyan-300">{fw.pinyin}</span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-300 truncate">{fw.meaning}</div>
                      {showPinyin && fw.viReading && (
                        <div className="text-[10px] font-bold text-pink-300 truncate">
                          🗣️ Đọc: {fw.viReading}
                        </div>
                      )}
                    </div>
                    <Volume2 className="h-4 w-4 text-rose-400 shrink-0" />
                  </button>
                ))}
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
                      {showPinyin && (
                        <div className="mt-1 space-y-0.5">
                          <div className="text-xs font-mono-code text-cyan-300">{dl.pinyin}</div>
                          {dl.viReading && (
                            <div className="text-[11px] font-bold text-pink-300">
                              🗣️ Đọc: {dl.viReading}
                            </div>
                          )}
                        </div>
                      )}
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
  // CATALOG VIEW: 100 HSK 3.0 CURRICULUM LESSONS
  // ─────────────────────────────────────────────────────────────
  return (
    <div className="space-y-5 animate-fadeIn">
      {/* Hero Banner */}
      <div className="studio-surface rounded-3xl p-5 sm:p-6 border-cyan-500/30 relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/40 text-cyan-200 text-[11px] font-black uppercase tracking-wider">
              <GraduationCap className="h-3.5 w-3.5" />
              <span>Chuẩn Giáo Trình Mới Quốc Tế HSK 3.0 (三等九级 • Bậc 1 → Bậc 9)</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white font-heading leading-tight">
              BỘ 100 BÀI TẬP GIÁO TRÌNH HSK 3.0 SIÊU CHI TIẾT
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Thiết kế bám sát hệ thống 9 Bậc mới nhất: <strong className="text-cyan-300">40 bài Sơ cấp (Bậc 1–3)</strong>,{' '}
              <strong className="text-amber-300">35 bài Trung cấp (Bậc 4–6)</strong> và <strong className="text-rose-300">25 bài Cao cấp (Bậc 7–9)</strong>. Mỗi bài gồm Lý thuyết công thức + Từ bóc tách từng chữ + Hội thoại Nam/Nữ + 5 bài tập đa dạng kèm ghép thẻ từ.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 shrink-0">
            <div className="p-3 rounded-2xl bg-slate-900/95 border border-cyan-500/30 text-center">
              <div className="text-xl font-black text-cyan-300 font-mono-code">{HSK30_STATS.totalLessons}</div>
              <div className="text-[10px] text-slate-400 font-bold uppercase">Bài Học 3.0</div>
            </div>
            <div className="p-3 rounded-2xl bg-slate-900/95 border border-amber-500/30 text-center">
              <div className="text-xl font-black text-amber-300 font-mono-code">{HSK30_STATS.totalExercises}</div>
              <div className="text-[10px] text-slate-400 font-bold uppercase">Bài Tập Chi Tiết</div>
            </div>
            <div className="p-3 rounded-2xl bg-slate-900/95 border border-emerald-500/30 text-center">
              <div className="text-xl font-black text-emerald-300 font-mono-code">{completedCount}/100</div>
              <div className="text-[10px] text-slate-400 font-bold uppercase">Đã Hoàn Thành</div>
            </div>
          </div>
        </div>
      </div>

      {/* Filter & Stage Bar */}
      <div className="studio-surface rounded-3xl p-4 space-y-3">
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
      </div>

      {/* Lessons Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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
    </div>
  );
}
