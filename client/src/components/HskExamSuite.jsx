import React, { useState, useMemo, useEffect, useCallback, useRef, memo } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Play,
  RotateCcw,
  Search,
  Volume2,
  XCircle,
  ArrowLeft,
  Target
} from 'lucide-react';
import { HSK_EXAMS_DATABASE, HSK_EXAMS_STATS } from '../constants/hskExamsDatabase.js';
import { speakChineseWord, stopSpeaking } from '../services/nativeSpeechEngine.js';
import { awardLearningStars } from '../services/learningProgressHub.js';
import { scrollToTop } from '../utils/scrollHelper.js';

const STORAGE_RESULTS_KEY = 'kids_hsk_exam_results_v1';
const EXAMS_PER_PAGE = 18;

const ExamCard = memo(function ExamCard({ exam, bestResult, onStartExam }) {
  const isHsk2 = exam.level === 2;
  const passed = bestResult && bestResult.score >= exam.passScore;

  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-900/95 p-4 flex flex-col justify-between gap-3 hover:border-amber-400/70 transition-colors shadow-lg">
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span
            className={`px-2.5 py-0.5 rounded-lg text-[10px] font-black border ${
              isHsk2
                ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400/40'
                : 'bg-purple-500/20 text-purple-300 border-purple-400/40'
            }`}
          >
            {isHsk2 ? '🐣 HSK 2' : '🚀 HSK 3'} • Đề #{String(exam.examNumber).padStart(2, '0')}
          </span>

          {bestResult ? (
            <span
              className={`px-2 py-0.5 rounded-lg text-[10px] font-black border ${
                passed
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

        {/* Vocab Focus Pills */}
        <div className="flex flex-wrap gap-1 pt-1">
          {exam.vocabFocus.slice(0, 5).map((v, i) => (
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
          <span>⏱️ {exam.durationMinutes} phút</span>
          <span>📋 {exam.totalQuestions} câu (5 phần)</span>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => onStartExam(exam, 'exam')}
            className="px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-rose-600 to-amber-600 hover:brightness-110 text-white text-[11px] font-black flex items-center justify-center gap-1 cursor-pointer shadow"
          >
            <Play className="h-3 w-3" />
            <span>Thi Thử</span>
          </button>
          <button
            type="button"
            onClick={() => onStartExam(exam, 'practice')}
            className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-cyan-600 text-cyan-200 hover:text-white border border-cyan-500/30 text-[11px] font-black flex items-center justify-center gap-1 cursor-pointer transition"
          >
            <BookOpen className="h-3 w-3" />
            <span>Luyện Tập</span>
          </button>
        </div>
      </div>
    </div>
  );
});

export default function HskExamSuite() {
  const [levelFilter, setLevelFilter] = useState('all'); // 'all' | '2' | '3'
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'todo' | 'passed'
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

  // Active Exam Runner State
  const [activeExam, setActiveExam] = useState(null);
  const [examMode, setExamMode] = useState('practice'); // 'exam' | 'practice'
  const [currentQIdx, setCurrentQIdx] = useState(0);
  const [answers, setAnswers] = useState({}); // { qIdx: optionIndex }
  const [submitted, setSubmitted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [showPinyinHint, setShowPinyinHint] = useState(true);

  const passedCount = useMemo(() => {
    return Object.values(resultsMap).filter((r) => r && r.score >= 60).length;
  }, [resultsMap]);

  const filteredExams = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return HSK_EXAMS_DATABASE.filter((ex) => {
      if (levelFilter !== 'all' && ex.level !== Number(levelFilter)) return false;
      const res = resultsMap[ex.id];
      if (statusFilter === 'passed' && (!res || res.score < ex.passScore)) return false;
      if (statusFilter === 'todo' && res) return false;
      if (!q) return true;
      const hay = `${ex.examNumber} ${ex.title} ${ex.subtitle} ${ex.vocabFocus.join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
  }, [levelFilter, statusFilter, searchQuery, resultsMap]);

  useEffect(() => {
    setCurrentPage(1);
  }, [levelFilter, statusFilter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredExams.length / EXAMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const visibleExams = useMemo(() => {
    const start = (safePage - 1) * EXAMS_PER_PAGE;
    return filteredExams.slice(start, start + EXAMS_PER_PAGE);
  }, [filteredExams, safePage]);

  const resultsMapRef = useRef(resultsMap);
  resultsMapRef.current = resultsMap;

  const saveExamResult = useCallback((exam, finalScore, correctCount) => {
    const prev = resultsMapRef.current;
    const oldBest = prev[exam.id]?.score ?? -1;
    const wasPassed = oldBest >= exam.passScore;
    const nowPassed = finalScore >= exam.passScore;
    const next = {
      ...prev,
      [exam.id]: {
        score: Math.max(oldBest, finalScore),
        lastScore: finalScore,
        correctCount,
        updatedAt: Date.now()
      }
    };
    resultsMapRef.current = next;
    setResultsMap(next);
    try {
      localStorage.setItem(STORAGE_RESULTS_KEY, JSON.stringify(next));
    } catch {}

    if (oldBest < 0) {
      awardLearningStars(nowPassed ? 10 : 3, 'hsk_mock_exam', `${exam.title} (${finalScore}/100)`);
    } else if (!wasPassed && nowPassed) {
      awardLearningStars(8, 'hsk_mock_exam_pass', `${exam.title} (${finalScore}/100)`);
    }
  }, []);

  const handleStartExam = useCallback((exam, mode = 'practice') => {
    stopSpeaking();
    setActiveExam(exam);
    setExamMode(mode);
    setCurrentQIdx(0);
    setAnswers({});
    setSubmitted(false);
    setSecondsLeft(exam.durationMinutes * 60);
    setShowPinyinHint(mode === 'practice');
    scrollToTop(true);
  }, []);

  const handleSubmitExam = useCallback(() => {
    if (!activeExam || submitted) return;
    stopSpeaking();
    let correct = 0;
    activeExam.questions.forEach((q, idx) => {
      if (answers[idx] === q.correctIndex) correct += 1;
    });
    const score = Math.round((correct / activeExam.questions.length) * 100);
    saveExamResult(activeExam, score, correct);
    setSubmitted(true);
    scrollToTop(true);
  }, [activeExam, submitted, answers, saveExamResult]);

  const handleSubmitExamRef = useRef(handleSubmitExam);
  handleSubmitExamRef.current = handleSubmitExam;

  // Countdown timer for 'exam' mode (stable interval — never resets on answer clicks)
  useEffect(() => {
    if (!activeExam || submitted || examMode !== 'exam') return undefined;
    const timer = setInterval(() => {
      setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [activeExam, submitted, examMode]);

  useEffect(() => {
    if (activeExam && !submitted && examMode === 'exam' && secondsLeft <= 0) {
      handleSubmitExamRef.current?.();
    }
  }, [activeExam, submitted, examMode, secondsLeft]);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const formatTimer = (sec) => {
    const m = Math.floor(Math.max(0, sec) / 60);
    const s = Math.max(0, sec) % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // ─────────────────────────────────────────────────────────────
  // RENDER ACTIVE EXAM OR RESULT VIEW
  // ─────────────────────────────────────────────────────────────
  if (activeExam) {
    const currentQ = activeExam.questions[currentQIdx];
    const userAnswer = answers[currentQIdx];
    const hasAnsweredCurrent = userAnswer !== undefined;
    const showInstantExplain = submitted || (examMode === 'practice' && hasAnsweredCurrent);

    let totalCorrect = 0;
    if (submitted) {
      activeExam.questions.forEach((q, idx) => {
        if (answers[idx] === q.correctIndex) totalCorrect += 1;
      });
    }
    const finalScore = submitted
      ? Math.round((totalCorrect / activeExam.questions.length) * 100)
      : 0;
    const isPassed = finalScore >= activeExam.passScore;

    return (
      <div className="space-y-4 animate-fadeIn">
        {/* Exam Top Control Bar */}
        <div className="rounded-3xl border border-amber-500/40 bg-slate-950/95 p-4 flex flex-wrap items-center justify-between gap-3 shadow-xl">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                stopSpeaking();
                setActiveExam(null);
              }}
              className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-black flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>100 Đề Thi</span>
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-amber-500/20 text-amber-300 border border-amber-400/40">
                  HSK {activeExam.level}
                </span>
                <span className="text-[11px] font-bold text-cyan-300">
                  {examMode === 'exam' ? '⏱️ Thi Thử (Áp lực thời gian)' : '🎓 Luyện Tập (Xem giải thích ngay)'}
                </span>
              </div>
              <h3 className="text-sm sm:text-base font-black text-white mt-0.5">{activeExam.title}</h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowPinyinHint((v) => !v)}
              className={`px-3 py-1.5 rounded-xl text-xs font-black border cursor-pointer ${
                showPinyinHint
                  ? 'bg-pink-500/20 text-pink-200 border-pink-400/50'
                  : 'bg-slate-900 text-slate-400 border-slate-700'
              }`}
            >
              {showPinyinHint ? '👁️ Đang Hiện Pinyin + Đọc Việt' : '🙈 Ẩn Pinyin (Thử Thách)'}
            </button>

            {examMode === 'exam' && !submitted && (
              <div className="px-3 py-1.5 rounded-xl bg-rose-950/70 border border-rose-500/50 text-rose-200 font-mono-code font-black text-sm flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-rose-400" />
                <span>{formatTimer(secondsLeft)}</span>
              </div>
            )}
          </div>
        </div>

        {/* RESULT SUMMARY CARD */}
        {submitted && (
          <div
            className={`rounded-3xl p-5 sm:p-6 border-2 shadow-2xl space-y-4 ${
              isPassed
                ? 'border-emerald-400 bg-gradient-to-br from-emerald-950/70 via-slate-900 to-cyan-950/40'
                : 'border-amber-400 bg-gradient-to-br from-amber-950/60 via-slate-900 to-rose-950/40'
            }`}
          >
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="space-y-1 text-center sm:text-left">
                <div className="text-xs font-black uppercase tracking-wider text-amber-300">
                  {isPassed ? '🎉 CHÚC MỪNG! ĐẠT CHUẨN HSK (合格)' : '💪 CẦN ÔN TẬP THÊM (继续努力)'}
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-white">
                  Điểm số: <span className={isPassed ? 'text-emerald-300' : 'text-amber-300'}>{finalScore} / 100</span>
                </h2>
                <p className="text-xs sm:text-sm text-slate-300">
                  Trả lời đúng <strong className="text-white">{totalCorrect}/{activeExam.questions.length}</strong> câu hỏi • Mức đạt chuẩn: {activeExam.passScore}/100
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleStartExam(activeExam, examMode)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Làm Lại Đề Này</span>
                </button>

                {activeExam.examNumber < 100 && (
                  <button
                    type="button"
                    onClick={() => {
                      const nextEx = HSK_EXAMS_DATABASE.find((e) => e.examNumber === activeExam.examNumber + 1);
                      if (nextEx) handleStartExam(nextEx, examMode);
                    }}
                    className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 text-xs font-black flex items-center gap-1.5 cursor-pointer shadow"
                  >
                    <span>Làm Đề Tiếp Theo (#{activeExam.examNumber + 1})</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Full Review of All 10 Questions */}
            <div className="pt-3 border-t border-white/10 space-y-3">
              <div className="text-xs font-black uppercase text-cyan-300">
                📋 Chi Tiết Đáp Án &amp; Giải Thích Ngữ Pháp Cả 10 Câu:
              </div>
              <div className="space-y-3 max-h-[55vh] overflow-y-auto pr-1 custom-scrollbar">
                {activeExam.questions.map((q, idx) => {
                  const chosen = answers[idx];
                  const ok = chosen === q.correctIndex;
                  return (
                    <div
                      key={q.id}
                      className={`p-4 rounded-2xl border space-y-2 ${
                        ok ? 'bg-emerald-950/30 border-emerald-500/40' : 'bg-rose-950/30 border-rose-500/40'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-black text-white">
                          Câu {idx + 1} • {q.section}
                        </span>
                        <span className={`text-xs font-black ${ok ? 'text-emerald-300' : 'text-rose-300'}`}>
                          {ok ? '✅ Đúng (+10đ)' : '❌ Sai (0đ)'}
                        </span>
                      </div>
                      <div className="text-sm font-bold text-white whitespace-pre-line">{q.promptZh}</div>
                      <div className="text-xs font-mono-code text-cyan-300">{q.promptPinyin}</div>
                      <div className="text-xs text-pink-300 font-bold">🗣️ Đọc: {q.promptViReading}</div>
                      <div className="text-xs text-slate-200">
                        Bạn chọn:{' '}
                        <strong className={ok ? 'text-emerald-300' : 'text-rose-300'}>
                          {chosen !== undefined ? q.options[chosen]?.text : 'Chưa chọn'}
                        </strong>{' '}
                        • Đáp án đúng:{' '}
                        <strong className="text-emerald-300">{q.options[q.correctIndex]?.text}</strong>
                      </div>
                      <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs text-amber-100 leading-relaxed">
                        💡 <strong>Giải thích:</strong> {q.explanation}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* QUESTION RUNNER CARD (When not yet submitted) */}
        {!submitted && currentQ && (
          <div className="rounded-3xl border border-slate-800 bg-slate-900/95 p-4 sm:p-6 space-y-5 shadow-2xl">
            {/* Question Progress Dots */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
              <span className="px-3 py-1 rounded-xl bg-cyan-500/15 border border-cyan-400/40 text-cyan-200 text-xs font-black">
                {currentQ.section}
              </span>
              <div className="flex items-center gap-1 flex-wrap">
                {activeExam.questions.map((q, idx) => {
                  const answered = answers[idx] !== undefined;
                  const active = idx === currentQIdx;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setCurrentQIdx(idx)}
                      className={`w-7 h-7 rounded-lg text-xs font-black cursor-pointer transition ${
                        active
                          ? 'bg-amber-400 text-slate-950 scale-110 shadow'
                          : answered
                          ? 'bg-emerald-500/30 text-emerald-200 border border-emerald-400/40'
                          : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Prompt Area */}
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-950/90 border border-slate-800 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-black text-amber-300">
                  Câu hỏi {currentQIdx + 1} / {activeExam.questions.length}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => speakChineseWord(currentQ.promptZh.replace(/[★______]/g, ' '), '', { zhMode: 'natural' })}
                    className="px-3 py-1 rounded-xl bg-rose-600/30 hover:bg-rose-600 text-rose-200 hover:text-white border border-rose-500/40 text-xs font-black flex items-center gap-1 cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>Nghe Câu Hỏi</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => speakChineseWord(currentQ.promptZh.replace(/[★______]/g, ' '), '', { slow: true })}
                    className="px-2 py-1 rounded-xl bg-amber-600/25 hover:bg-amber-600 text-amber-200 hover:text-white border border-amber-500/40 text-xs font-black cursor-pointer"
                    title="Nghe chậm 0.65x"
                  >
                    🐢
                  </button>
                </div>
              </div>

              <div className="text-lg sm:text-2xl font-black text-white leading-relaxed whitespace-pre-line">
                {currentQ.promptZh}
              </div>

              {showPinyinHint && (
                <div className="space-y-1 pt-1 border-t border-slate-800/80">
                  <div className="text-xs sm:text-sm font-mono-code text-cyan-300">
                    {currentQ.promptPinyin}
                  </div>
                  <div className="text-xs sm:text-sm font-bold text-pink-300">
                    🗣️ Phiên âm đọc: {currentQ.promptViReading}
                  </div>
                </div>
              )}
            </div>

            {/* Options Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {currentQ.options.map((opt, oIdx) => {
                const isSelected = userAnswer === oIdx;
                const isCorrect = oIdx === currentQ.correctIndex;

                let btnClass = 'border-slate-800 bg-slate-950/80 hover:border-amber-400/60 text-white';
                if (showInstantExplain) {
                  if (isCorrect) {
                    btnClass = 'border-emerald-400 bg-emerald-950/60 text-emerald-100';
                  } else if (isSelected && !isCorrect) {
                    btnClass = 'border-rose-500 bg-rose-950/60 text-rose-100';
                  }
                } else if (isSelected) {
                  btnClass = 'border-amber-400 bg-amber-500/20 text-amber-100';
                }

                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      if (examMode === 'practice' && hasAnsweredCurrent) return;
                      setAnswers((prev) => ({ ...prev, [currentQIdx]: oIdx }));
                    }}
                    className={`p-3.5 rounded-2xl border-2 text-left flex items-center gap-3 cursor-pointer transition ${btnClass}`}
                  >
                    <span className="w-8 h-8 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center font-black text-sm shrink-0">
                      {opt.emoji || String.fromCharCode(65 + oIdx)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm sm:text-base font-black leading-snug">{opt.text}</div>
                      {(showPinyinHint || showInstantExplain) && (
                        <div className="text-[11px] text-cyan-300 font-mono-code mt-0.5">
                          {opt.pinyin} {opt.vi ? `• ${opt.vi}` : ''}
                        </div>
                      )}
                    </div>
                    {showInstantExplain && isCorrect && (
                      <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
                    )}
                    {showInstantExplain && isSelected && !isCorrect && (
                      <XCircle className="h-5 w-5 text-rose-400 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Instant Grammar Explanation in Practice Mode */}
            {showInstantExplain && (
              <div className="p-4 rounded-2xl bg-amber-950/40 border border-amber-500/40 text-xs sm:text-sm text-amber-100 leading-relaxed space-y-1">
                <div className="font-black text-amber-300">
                  {userAnswer === currentQ.correctIndex ? '✅ Chính xác! (+10 điểm)' : '❌ Chưa chính xác!'}
                </div>
                <div>💡 <strong>Giải thích siêu chi tiết:</strong> {currentQ.explanation}</div>
              </div>
            )}

            {/* Runner Footer */}
            <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                disabled={currentQIdx === 0}
                onClick={() => setCurrentQIdx((i) => Math.max(0, i - 1))}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-black disabled:opacity-40 cursor-pointer flex items-center gap-1"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Câu Trước</span>
              </button>

              <div className="flex items-center gap-2">
                {currentQIdx < activeExam.questions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setCurrentQIdx((i) => Math.min(activeExam.questions.length - 1, i + 1))}
                    className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-black cursor-pointer flex items-center gap-1"
                  >
                    <span>Câu Tiếp Theo</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSubmitExam}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 text-xs font-black cursor-pointer shadow-lg hover:brightness-110 flex items-center gap-1.5"
                  >
                    <Award className="h-4 w-4" />
                    <span>Nộp Bài &amp; Chấm Điểm</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────
  // RENDER 100 EXAMS CATALOG VIEW
  // ─────────────────────────────────────────────────────────────
  return (
    <div className="space-y-5 animate-fadeIn">
      {/* Exam Suite Hero Banner */}
      <div className="rounded-3xl p-4 sm:p-6 border border-purple-500/40 bg-gradient-to-br from-slate-950 via-purple-950/35 to-rose-950/25 shadow-2xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 border border-purple-400/40 text-purple-200 text-[11px] font-black uppercase tracking-wider">
              <Target className="h-3.5 w-3.5" />
              <span>Hệ Thống Luyện Thi Chuẩn Quốc Tế • 100 Đề HSK 2 &amp; HSK 3</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white font-heading leading-tight">
              BỘ 100 ĐỀ THI HSK 2–3 SIÊU CHI TIẾT
              <span className="block text-sm sm:text-base font-bold text-amber-300 mt-1">
                50 Đề HSK 2 (Sơ Cấp) + 50 Đề HSK 3 (Trung Cấp) • {HSK_EXAMS_STATS.totalQuestions} Câu Hỏi Kèm Audio &amp; Giải Thích
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Mỗi đề gồm đủ 5 phần chuẩn thi thật: <strong className="text-cyan-300">Nhìn tranh chọn đáp án</strong>, <strong className="text-emerald-300">Phán đoán Đúng/Sai</strong>, <strong className="text-pink-300">Điền từ chỗ trống</strong>, <strong className="text-amber-300">Đọc hiểu hội thoại</strong> và <strong className="text-white">Sắp xếp trật tự câu</strong>. Hỗ trợ đọc giọng Bắc Kinh &amp; giải thích ngữ pháp cặn kẽ!
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 shrink-0">
            <div className="p-3 rounded-2xl bg-slate-900/95 border border-purple-500/30 text-center">
              <div className="text-xl font-black text-amber-300 font-mono-code">100</div>
              <div className="text-[10px] text-slate-400 font-bold uppercase">Đề Thi HSK</div>
            </div>
            <div className="p-3 rounded-2xl bg-slate-900/95 border border-cyan-500/30 text-center">
              <div className="text-xl font-black text-cyan-300 font-mono-code">1,000</div>
              <div className="text-[10px] text-slate-400 font-bold uppercase">Câu Hỏi</div>
            </div>
            <div className="p-3 rounded-2xl bg-slate-900/95 border border-emerald-500/30 text-center">
              <div className="text-xl font-black text-emerald-300 font-mono-code">{passedCount}/100</div>
              <div className="text-[10px] text-slate-400 font-bold uppercase">Đã Đạt</div>
            </div>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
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
                className={`px-3 py-2 rounded-2xl text-xs font-black border cursor-pointer transition ${
                  levelFilter === tab.id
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
          Hiển thị <strong className="text-amber-300">{filteredExams.length}</strong> đề thi • Trang{' '}
          <strong className="text-white">{safePage}/{totalPages}</strong>
        </div>
      </div>

      {/* 100 Exams Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {visibleExams.map((exam) => (
          <ExamCard
            key={exam.id}
            exam={exam}
            bestResult={resultsMap[exam.id]}
            onStartExam={handleStartExam}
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
            className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-black text-white disabled:opacity-40 cursor-pointer flex items-center gap-1 hover:border-amber-400"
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
            onClick={() => {
              setCurrentPage((p) => Math.min(totalPages, p + 1));
              scrollToTop(true);
            }}
            className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-black text-white disabled:opacity-40 cursor-pointer flex items-center gap-1 hover:border-amber-400"
          >
            <span>Trang Sau</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
