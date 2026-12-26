import { useState, useMemo, useRef, memo } from 'react';
import {
  RotateCcw,
  FileDown,
  FileText,
  KeyRound,
  Printer,
  Volume2,
  Sparkles,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  Target,
  TrendingUp,
  ChevronLeft,
  ChevronRight,
  Flag,
  BookOpen,
  Play,
  Zap,
  ShieldAlert,
  Wrench,
  Filter,
  Brain,
  Grid
} from 'lucide-react';
import { CoVietCornerFrame, CoVietMeanderStrip, CoVietRedSeal, formatExamClock } from './CoVietExamDecor.jsx';
import ExamExplanationCard from './ExamExplanationCard.jsx';
import { getCurrentAccountInfo } from '../services/accountSessionEngine.js';
import { speakChineseWord, speakEnglishInstant } from '../services/nativeSpeechEngine.js';

const REVIEW_PAGE_SIZE = 20;

function AccuracyDonutSvg({ pct = 0, grade = 'A', colorHex = '#10b981' }) {
  const safe = Math.max(0, Math.min(100, Number(pct) || 0));
  const r = 46;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - safe / 100);
  return (
    <div className="relative w-28 h-28 sm:w-32 sm:h-32 shrink-0 flex items-center justify-center">
      <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90" role="img" aria-label={`Độ chính xác ${safe}%`}>
        <circle cx="60" cy="60" r={r} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="11" />
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke={colorHex}
          strokeWidth="11"
          strokeLinecap="round"
          strokeDasharray={c.toFixed(2)}
          strokeDashoffset={offset.toFixed(2)}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center leading-tight">
        <span className="text-2xl font-black font-mono text-white">{safe}%</span>
        <span className="text-[10.5px] font-black text-amber-300 uppercase tracking-wider">Hạng {grade}</span>
      </div>
    </div>
  );
}

/**
 * ExamDetailedResultStudio (v79) — Ultra-Detailed Grading Report, Error Trap & Speed Quadrant,
 * Score Recovery Planner, Grammar/Vocab Remediation Deck, Interactive 1–100 Status Matrix,
 * Formatted ExamExplanationCard Breakdown, Multi-Mode Smart Retry & 3-Mode Word (.docx) Exporter.
 */
export const ExamDetailedResultStudio = memo(function ExamDetailedResultStudio({
  exam,
  summary,
  diagnostics,
  lang = 'en',
  skillMetaMap = {},
  sectionBudgetSec = {},
  sectionElapsedSec = {},
  onRetryFull,
  onRetrySubset, // (mode, skill, category) => void
  onRetrySingleQuestion, // (questionIdx) => void
  onPlayAudio,
  onAskAiExplain, // (question, idx) => void
  aiExplainMap = {},
  aiBusyId = null,
  onSecondaryAction, // optional: open vocab or mistake notebook
  secondaryLabel = '',
  addToast
}) {
  const [reviewFilter, setReviewFilter] = useState('all'); // 'all'|'wrong'|'correct'|'empty'|'flagged'|'overtime'|'rushed'|'hesitation'|'concept'
  const [errorCatFilter, setErrorCatFilter] = useState('all');
  const [skillFilter, setSkillFilter] = useState('all');
  const [reviewPage, setReviewPage] = useState(1);
  const [highlightedNumber, setHighlightedNumber] = useState(null);
  const [exportBusy, setExportBusy] = useState('');
  const [studentName, setStudentName] = useState(() => {
    try {
      const info = getCurrentAccountInfo();
      return info?.displayName || info?.name || 'Học viên Kids Academy';
    } catch {
      return 'Học viên Kids Academy';
    }
  });
  const [className, setClassName] = useState(() => (lang === 'zh' ? 'Lớp HSK 3.0' : 'Lớp Quốc Tế'));
  const reviewSectionRef = useRef(null);

  const handleExportDocx = async (mode) => {
    if (exportBusy) return;
    setExportBusy(mode);
    try {
      const { exportExamToWordDocx } = await import('../services/examWordExporter.js');
      const res = exportExamToWordDocx({
        exam,
        mode,
        lang,
        studentName: studentName.trim(),
        className: className.trim(),
        summary,
        diagnostics,
        sectionBudgetSec,
        sectionElapsedSec,
        skillMetaMap
      });
      if (res?.ok) {
        addToast?.(`Đã xuất file Word: ${res.fileName}`, 'success');
      }
    } catch (err) {
      addToast?.(err?.message || 'Không thể xuất file Word lúc này.', 'error');
    } finally {
      setExportBusy('');
    }
  };

  const applyFilterAndScroll = (nextReview = 'all', nextCat = 'all', nextSkill = 'all') => {
    setReviewFilter(nextReview);
    setErrorCatFilter(nextCat);
    setSkillFilter(nextSkill);
    setReviewPage(1);
    setHighlightedNumber(null);
    if (reviewSectionRef.current) {
      reviewSectionRef.current.scrollIntoView({ behavior: 'auto', block: 'start' });
    }
  };

  const jumpToQuestionNumber = (num) => {
    setReviewFilter('all');
    setErrorCatFilter('all');
    setSkillFilter('all');
    const targetPage = Math.max(1, Math.ceil(num / REVIEW_PAGE_SIZE));
    setReviewPage(targetPage);
    setHighlightedNumber(num);
    setTimeout(() => {
      const el = document.getElementById(`result-fix-card-${num}`);
      if (el) {
        el.scrollIntoView({ behavior: 'auto', block: 'center' });
      } else if (reviewSectionRef.current) {
        reviewSectionRef.current.scrollIntoView({ behavior: 'auto', block: 'start' });
      }
    }, 30);
  };

  const handleSpeakVocab = (entry) => {
    try {
      if (entry.lang === 'zh') {
        speakChineseWord(entry.term, entry.vi || '');
      } else {
        speakEnglishInstant(entry.term, { accent: 'UK' });
      }
    } catch {
      addToast?.('Không thể phát âm từ vựng lúc này.', 'error');
    }
  };

  const filteredItems = useMemo(() => {
    return (diagnostics?.items || []).filter((it) => {
      if (skillFilter !== 'all' && it.skill !== skillFilter) return false;
      if (errorCatFilter !== 'all' && it.errorCategory !== errorCatFilter) return false;
      if (reviewFilter === 'wrong') return it.status === 'wrong' || it.status === 'partial';
      if (reviewFilter === 'correct') return it.isCorrect;
      if (reviewFilter === 'empty') return it.isEmpty;
      if (reviewFilter === 'flagged') return it.isFlagged;
      if (reviewFilter === 'overtime') return it.isOverTime;
      if (reviewFilter === 'rushed') return it.isRushedWrong;
      if (reviewFilter === 'hesitation') return it.isHesitationWrong;
      if (reviewFilter === 'concept') return it.trapType === 'concept';
      return true;
    });
  }, [diagnostics, reviewFilter, errorCatFilter, skillFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / REVIEW_PAGE_SIZE));
  const safePage = Math.min(reviewPage, totalPages);
  const pageItems = filteredItems.slice((safePage - 1) * REVIEW_PAGE_SIZE, safePage * REVIEW_PAGE_SIZE);

  if (!exam || !summary || !diagnostics) return null;

  const wrongOrEmptyCount = diagnostics.wrongCount + diagnostics.unansweredCount;
  const trapStats = diagnostics.trapStats || {
    rushedWrongCount: 0,
    overtimeWrongCount: 0,
    hesitationWrongCount: 0,
    unansweredCount: diagnostics.unansweredCount,
    conceptWrongCount: 0
  };
  const recovery = diagnostics.recoveryProjection || null;
  const partBreakdown = diagnostics.partBreakdown || [];
  const grammarWeaknesses = diagnostics.grammarWeaknesses || [];
  const vocabToReview = diagnostics.vocabToReview || [];
  const distractorBias = diagnostics.distractorBias || null;
  const checklist = diagnostics.remediationChecklist || [];
  const hasActiveFilter = reviewFilter !== 'all' || errorCatFilter !== 'all' || skillFilter !== 'all';

  const donutHex =
    diagnostics.normalized100 >= 84
      ? '#10b981'
      : diagnostics.normalized100 >= 60
      ? '#f59e0b'
      : '#f43f5e';

  const trapTiles = [
    {
      id: 'rushed',
      title: 'Sai Vội / Ẩu',
      count: trapStats.rushedWrongCount,
      sub: 'Dưới 45% giờ chuẩn',
      borderCls: 'border-orange-400/50',
      activeCls: 'ring-2 ring-orange-300 bg-orange-950/55',
      textCls: 'text-orange-300',
      Icon: Zap
    },
    {
      id: 'hesitation',
      title: 'Do Dự / Gắn Cờ',
      count: trapStats.hesitationWrongCount,
      sub: 'Nghi ngờ nhưng chọn nhầm',
      borderCls: 'border-amber-400/50',
      activeCls: 'ring-2 ring-amber-300 bg-amber-950/55',
      textCls: 'text-amber-300',
      Icon: Flag
    },
    {
      id: 'overtime',
      title: 'Sa Lầy Quá Giờ',
      count: trapStats.overtimeWrongCount,
      sub: 'Vượt 140% giờ chuẩn',
      borderCls: 'border-red-400/50',
      activeCls: 'ring-2 ring-red-300 bg-red-950/55',
      textCls: 'text-red-300',
      Icon: Clock
    },
    {
      id: 'concept',
      title: 'Kiến Thức Gốc',
      count: trapStats.conceptWrongCount,
      sub: 'Đủ giờ nhưng hổng lý thuyết',
      borderCls: 'border-violet-400/50',
      activeCls: 'ring-2 ring-violet-300 bg-violet-950/55',
      textCls: 'text-violet-300',
      Icon: Brain
    }
  ];

  return (
    <div data-detailed-result-studio="true" className="space-y-4">
      {/* 1. HERO SCOREBOARD & GRADE CERTIFICATE */}
      <CoVietCornerFrame paperMode={false} className="border-amber-400/35">
        <CoVietMeanderStrip tone="gold" />
        <div className="p-4 sm:p-6 bg-gradient-to-br from-[#2d0c14] via-[#1b1224] to-[#0f172a] space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <AccuracyDonutSvg pct={diagnostics.normalized100} grade={diagnostics.rank.grade} colorHex={donutHex} />
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <CoVietRedSeal
                    text={summary.passed ? 'ĐẠT CHUẨN · 合格' : 'CẦN RÈN LUYỆN'}
                    sub={summary.cefr || summary.bandInfo?.label || `HẠNG ${diagnostics.rank.grade}`}
                  />
                  <span className={`px-2 py-0.5 rounded border text-[10.5px] font-black ${diagnostics.rank.colorCls}`}>
                    {diagnostics.rank.label}
                  </span>
                  {exam.isRetryDrill && (
                    <span className="px-2 py-0.5 rounded bg-cyan-500/20 border border-cyan-400/50 text-cyan-200 text-[10.5px] font-black">
                      ĐỀ LUYỆN LẠI
                    </span>
                  )}
                </div>
                <h2 className="text-lg sm:text-2xl font-black text-white leading-snug" style={{ fontFamily: 'var(--font-coviet-serif)' }}>
                  {exam.title}
                </h2>
                <p className="text-xs sm:text-sm text-amber-100/90 font-semibold">
                  {summary.verdictLabel || `Điểm quy đổi: ${summary.headlineScore || `${summary.totalScore}/${summary.maxScore}`}`}
                  {summary.wrongAdded > 0 && (
                    <span className="text-rose-300 font-extrabold"> · Đã lưu +{summary.wrongAdded} câu sai vào Sổ Câu Sai</span>
                  )}
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-black/40 border-2 border-[#C99B3B]/70 text-center md:text-right shrink-0 min-w-[168px]">
              <div className="text-[10px] font-extrabold uppercase tracking-widest text-[#F5D38A]">
                ĐIỂM TỔNG QUY ĐỔI
              </div>
              <div className="text-2xl sm:text-3xl font-black font-mono text-white mt-0.5 whitespace-nowrap">
                {summary.headlineScore || `${summary.totalScore}/${summary.maxScore}`}
              </div>
              <div className="text-[11px] font-bold text-emerald-300 mt-0.5">
                {diagnostics.paceVerdict}
              </div>
            </div>
          </div>

          {/* 4 Even KPI Cards */}
          <div data-even-grid="true" className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
            <div className="p-3 rounded-xl bg-black/35 border border-emerald-400/35 text-center space-y-0.5">
              <div className="text-[10px] font-bold uppercase text-emerald-200/80">Đúng / Tổng Câu</div>
              <div className="text-lg sm:text-xl font-black font-mono text-emerald-300 whitespace-nowrap">
                {diagnostics.correctCount}/{diagnostics.totalQuestions}
              </div>
              <div className="text-[10.5px] text-slate-300 font-semibold">Trên đã làm: {diagnostics.accuracyOnAttempted}%</div>
            </div>
            <div className="p-3 rounded-xl bg-black/35 border border-rose-400/35 text-center space-y-0.5">
              <div className="text-[10px] font-bold uppercase text-rose-200/80">Sai &amp; Bỏ Trống</div>
              <div className="text-lg sm:text-xl font-black font-mono text-rose-300 whitespace-nowrap">
                {diagnostics.wrongCount} / {diagnostics.unansweredCount}
              </div>
              <div className="text-[10.5px] text-slate-300 font-semibold">Cần rèn lại: {wrongOrEmptyCount} câu</div>
            </div>
            <div className="p-3 rounded-xl bg-black/35 border border-sky-400/35 text-center space-y-0.5">
              <div className="text-[10px] font-bold uppercase text-sky-200/80">Tổng Thời Gian</div>
              <div className="text-lg sm:text-xl font-black font-mono text-sky-300 whitespace-nowrap">
                {formatExamClock(diagnostics.totalElapsedSec)}
              </div>
              <div className="text-[10.5px] text-slate-300 font-semibold">TB {diagnostics.avgSecPerQuestion}s / câu</div>
            </div>
            <div className="p-3 rounded-xl bg-black/35 border border-amber-400/35 text-center space-y-0.5">
              <div className="text-[10px] font-bold uppercase text-amber-200/80">Gắn Cờ &amp; Quá Giờ</div>
              <div className="text-lg sm:text-xl font-black font-mono text-amber-300 whitespace-nowrap">
                {diagnostics.flaggedCount} / {diagnostics.overtimeCount}
              </div>
              <div className="text-[10.5px] text-slate-300 font-semibold">Gắn cờ bị sai: {diagnostics.flaggedWrongCount} câu</div>
            </div>
          </div>

          {/* Score Recovery Potential Banner */}
          {recovery && recovery.totalMissed > 0 && (
            <div
              data-recovery-banner="true"
              className="rounded-xl bg-[#0F2420] border border-emerald-400/45 p-3 sm:p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-0.5 min-w-0">
                <div className="text-xs font-black text-emerald-300 flex items-center gap-1.5">
                  <TrendingUp className="h-4 w-4 shrink-0" />
                  <span>
                    Tiềm Năng Gỡ Điểm Nhanh: +{recovery.projectedGainPct}% → Dự kiến đạt ~{recovery.projectedPct}%
                  </span>
                </div>
                <p className="text-[11px] text-emerald-100/85 leading-snug">
                  {recovery.quickWinsCount > 0 && (
                    <>Có <strong>{recovery.quickWinsCount} câu dễ gỡ lại</strong> (bỏ trống / do dự / sai vội). </>
                  )}
                  {recovery.topErrorLabel && (
                    <>Sửa nhóm lỗi #1 <strong>{recovery.topErrorLabel}</strong> giúp cộng thêm <strong>+{recovery.topErrorGainPct}%</strong>. </>
                  )}
                  {recovery.pointsNeededForNextRank > 0 && (
                    <>Cần đúng thêm <strong>{recovery.pointsNeededForNextRank} câu</strong> để lên <strong>Hạng {recovery.nextRankGrade}</strong>.</>
                  )}
                </p>
              </div>
              {recovery.quickWinsCount > 0 && (
                <button
                  type="button"
                  data-exam-touch-btn="true"
                  onClick={() => onRetrySubset?.('quick_wins')}
                  className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black cursor-pointer shrink-0 inline-flex items-center justify-center gap-1.5 shadow"
                >
                  <Zap className="h-3.5 w-3.5 shrink-0" />
                  <span>Chữa Nhanh ({recovery.quickWinsCount})</span>
                </button>
              )}
            </div>
          )}

          {/* 2. SMART RETRY HUB (4 Strictly Even Tactile Actions) */}
          <div className="pt-3 border-t border-white/10 space-y-2.5">
            <div className="text-xs font-black uppercase tracking-wider text-[#F5D38A] flex items-center gap-1.5">
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Trung Tâm Làm Lại &amp; Luyện Tập Chuyên Sâu</span>
            </div>
            <div data-even-grid="true" className="grid grid-cols-2 lg:grid-cols-4 gap-2">
              <button
                type="button"
                data-exam-touch-btn="true"
                onClick={onRetryFull}
                className="p-2.5 rounded-xl bg-[#8B1E24] hover:bg-[#A61C22] border border-[#F5D38A]/70 text-[#FFF8E7] text-xs font-extrabold cursor-pointer flex items-center justify-center gap-1.5 shadow"
              >
                <RotateCcw className="h-3.5 w-3.5 shrink-0" />
                <span>Làm Lại Toàn Bộ</span>
              </button>
              <button
                type="button"
                data-exam-touch-btn="true"
                disabled={diagnostics.wrongCount === 0}
                onClick={() => onRetrySubset?.('wrong')}
                className="p-2.5 rounded-xl bg-rose-600/90 hover:bg-rose-500 disabled:opacity-40 border border-rose-300/60 text-white text-xs font-extrabold cursor-pointer flex items-center justify-center gap-1.5 shadow"
              >
                <XCircle className="h-3.5 w-3.5 shrink-0" />
                <span>Chỉ Câu Sai ({diagnostics.wrongCount})</span>
              </button>
              <button
                type="button"
                data-exam-touch-btn="true"
                disabled={wrongOrEmptyCount === 0}
                onClick={() => onRetrySubset?.('wrong_and_empty')}
                className="p-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-40 border border-amber-200 text-slate-950 text-xs font-extrabold cursor-pointer flex items-center justify-center gap-1.5 shadow"
              >
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                <span>Sai + Trống ({wrongOrEmptyCount})</span>
              </button>
              <button
                type="button"
                data-exam-touch-btn="true"
                disabled={!diagnostics.weakestSkill}
                onClick={() => onRetrySubset?.('skill', diagnostics.weakestSkill?.skill)}
                className="p-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-40 border border-sky-300/60 text-white text-xs font-extrabold cursor-pointer flex items-center justify-center gap-1.5 shadow"
              >
                <Target className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">
                  Rèn {diagnostics.weakestSkill?.label?.split(' ')[0] || 'Kỹ Năng'} ({diagnostics.weakestSkill?.pct ?? 0}%)
                </span>
              </button>
            </div>
          </div>

          {/* 3. AUTHENTIC MICROSOFT WORD (.DOCX) EXPORT CENTER */}
          <div className="pt-3 border-t border-white/10 space-y-2.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="text-xs font-black uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                <FileDown className="h-4 w-4" />
                <span>Xuất File Microsoft Word (.docx) Siêu Chi Tiết &amp; Bản In</span>
              </div>
              <div className="grid grid-cols-2 gap-2 w-full sm:w-auto">
                <input
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Tên thí sinh..."
                  aria-label="Tên thí sinh trên file Word"
                  className="px-2.5 py-1.5 rounded-lg bg-black/45 border border-white/20 text-xs text-white placeholder-slate-400 focus:border-[#F5D38A] focus:outline-none"
                />
                <input
                  type="text"
                  value={className}
                  onChange={(e) => setClassName(e.target.value)}
                  placeholder="Lớp / Nhóm..."
                  aria-label="Lớp trên file Word"
                  className="px-2.5 py-1.5 rounded-lg bg-black/45 border border-white/20 text-xs text-white placeholder-slate-400 focus:border-[#F5D38A] focus:outline-none"
                />
              </div>
            </div>

            <div data-even-grid="true" className="grid grid-cols-2 lg:grid-cols-4 gap-2">
              <button
                type="button"
                data-exam-touch-btn="true"
                data-export-docx="report"
                disabled={Boolean(exportBusy)}
                onClick={() => handleExportDocx('report')}
                className="p-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 border border-emerald-300/60 text-white text-xs font-extrabold cursor-pointer flex items-center justify-center gap-1.5 shadow"
              >
                <FileDown className="h-3.5 w-3.5 shrink-0" />
                <span>{exportBusy === 'report' ? 'Đang tạo...' : 'Báo Cáo Kết Quả .docx'}</span>
              </button>
              <button
                type="button"
                data-exam-touch-btn="true"
                data-export-docx="exam_paper"
                disabled={Boolean(exportBusy)}
                onClick={() => handleExportDocx('exam_paper')}
                className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 border border-indigo-300/60 text-white text-xs font-extrabold cursor-pointer flex items-center justify-center gap-1.5 shadow"
              >
                <FileText className="h-3.5 w-3.5 shrink-0" />
                <span>{exportBusy === 'exam_paper' ? 'Đang tạo...' : 'Đề Thi Sạch .docx'}</span>
              </button>
              <button
                type="button"
                data-exam-touch-btn="true"
                data-export-docx="answer_key"
                disabled={Boolean(exportBusy)}
                onClick={() => handleExportDocx('answer_key')}
                className="p-2.5 rounded-xl bg-[#F5D38A] hover:bg-[#FCE2A6] disabled:opacity-50 border border-amber-200 text-[#3B171D] text-xs font-extrabold cursor-pointer flex items-center justify-center gap-1.5 shadow"
              >
                <KeyRound className="h-3.5 w-3.5 shrink-0" />
                <span>{exportBusy === 'answer_key' ? 'Đang tạo...' : 'Đáp Án & Giải Thích .docx'}</span>
              </button>
              <button
                type="button"
                data-exam-touch-btn="true"
                onClick={() => { try { window.print(); } catch {} }}
                className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/25 text-white text-xs font-extrabold cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Printer className="h-3.5 w-3.5 shrink-0" />
                <span>In / Lưu PDF</span>
              </button>
            </div>
          </div>
        </div>
        <CoVietMeanderStrip tone="gold" />
      </CoVietCornerFrame>

      {/* 4. ERROR TRAP & SPEED QUADRANT (4 Strictly Even Clickable Cards) */}
      <div
        data-error-trap-quadrant="true"
        className="rounded-2xl border border-[#594626] bg-[#141022] p-4 sm:p-5 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-black text-[#FFF8E7] flex items-center gap-1.5">
            <ShieldAlert className="h-4 w-4 text-orange-400" />
            <span>Ma Trận Chẩn Đoán Tốc Độ &amp; Bẫy Tâm Lý (Chạm để lọc câu sai)</span>
          </h3>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={() => applyFilterAndScroll('all', 'all', 'all')}
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-white/20 text-[11px] font-bold text-amber-200 cursor-pointer"
            >
              Xóa bộ lọc
            </button>
          )}
        </div>

        <div data-even-grid="true" className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          {trapTiles.map((tile) => {
            const Icon = tile.Icon;
            const isActive = reviewFilter === tile.id;
            return (
              <button
                key={tile.id}
                type="button"
                data-trap-tile={tile.id}
                onClick={() => applyFilterAndScroll(isActive ? 'all' : tile.id, 'all', 'all')}
                className={`p-3 rounded-xl border text-left transition-colors cursor-pointer space-y-1 bg-black/35 hover:bg-black/55 ${tile.borderCls} ${isActive ? tile.activeCls : ''}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <Icon className={`h-4 w-4 shrink-0 ${tile.textCls}`} />
                  <span className={`text-xl font-black font-mono ${tile.textCls}`}>{tile.count}</span>
                </div>
                <div className="text-xs font-black text-white leading-tight">{tile.title}</div>
                <div className="text-[10.5px] text-slate-300 leading-snug">{tile.sub}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 5. SKILL MASTERY & ROOT-CAUSE ERROR BREAKDOWN (Balanced 2-Column Grid) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
        {/* Skill Bars + Distractor Guessing Bias Alert */}
        <div className="rounded-2xl border border-[#594626] bg-[#141022] p-4 sm:p-5 space-y-3 flex flex-col">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-black text-[#FFF8E7] flex items-center gap-1.5">
              <TrendingUp className="h-4 w-4 text-emerald-400" />
              <span>Biểu Đồ Năng Lực &amp; Nhịp Độ Từng Kỹ Năng</span>
            </h3>
            {secondaryLabel && onSecondaryAction && (
              <button
                type="button"
                onClick={onSecondaryAction}
                className="text-[11px] font-extrabold text-amber-300 hover:text-amber-200 cursor-pointer flex items-center gap-1"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>{secondaryLabel}</span>
              </button>
            )}
          </div>

          <div className="space-y-2.5 flex-1">
            {diagnostics.skillStats.map((s) => {
              const barColor = s.pct >= 80 ? 'bg-emerald-500' : s.pct >= 60 ? 'bg-amber-400' : 'bg-rose-500';
              const used = sectionElapsedSec[s.skill] || s.elapsedSec || s.timeSec || 0;
              const budget = sectionBudgetSec[s.skill] || s.budgetSec || 0;
              return (
                <div key={s.skill} className="p-3 rounded-xl bg-black/30 border border-white/10 space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs font-extrabold">
                    <span className="text-white truncate">{s.icon} {s.label}</span>
                    <span className="font-mono text-[#F5D38A] shrink-0">{s.scoreDisplay} ({s.pct}%)</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div className={`h-full rounded-full ${barColor}`} style={{ width: `${Math.max(3, s.pct)}%` }} />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-slate-300 font-semibold">
                    <span>Đúng {s.correct}/{s.total} · Sai {s.wrong} · Trống {s.unanswered}</span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono">
                        <Clock className="h-3 w-3 inline mr-0.5 text-amber-300" />
                        {formatExamClock(used)}{budget > 0 ? ` / ${Math.round(budget / 60)}p` : ''}
                      </span>
                      {(s.wrong + s.unanswered > 0) && (
                        <button
                          type="button"
                          onClick={() => onRetrySubset?.('skill', s.skill)}
                          className="px-1.5 py-0.5 rounded bg-sky-500/20 hover:bg-sky-500/35 border border-sky-400/40 text-sky-200 text-[10px] font-black cursor-pointer"
                        >
                          Rèn lại
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {distractorBias && distractorBias.hasBias && (
            <div className="p-3 rounded-xl bg-amber-950/35 border border-amber-400/45 text-xs space-y-1.5">
              <div className="font-black text-amber-300 flex items-center gap-1.5">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                <span>Cảnh Báo Lệch Thói Quen Chọn Đáp Án ({distractorBias.dominantLetter})</span>
              </div>
              <p className="text-[11px] text-amber-100/90 leading-snug">{distractorBias.insightVi}</p>
              <div data-even-grid="true" className="grid grid-cols-4 gap-1.5 pt-0.5 text-center font-mono text-[10.5px]">
                {['A', 'B', 'C', 'D'].map((ltr) => (
                  <div
                    key={ltr}
                    className={`rounded-md py-1 border ${
                      ltr === distractorBias.dominantLetter
                        ? 'bg-rose-500/30 border-rose-400 text-rose-200 font-black'
                        : 'bg-black/35 border-white/10 text-slate-300'
                    }`}
                  >
                    {ltr}: {distractorBias.counts?.[ltr] ?? 0} sai
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Error Root-Cause Analyzer + Interactive Remediation Checklist */}
        <div className="rounded-2xl border border-[#594626] bg-[#141022] p-4 sm:p-5 space-y-3 flex flex-col">
          <h3 className="text-sm font-black text-[#FFF8E7] flex items-center gap-1.5">
            <Wrench className="h-4 w-4 text-rose-400" />
            <span>Phân Tích Gốc Rễ Lỗi Sai &amp; Lộ Trình Khắc Phục</span>
          </h3>

          {diagnostics.errorBreakdown.length === 0 ? (
            <div className="p-4 rounded-xl bg-emerald-950/35 border border-emerald-500/40 text-xs text-emerald-100 font-bold">
              Tuyệt vời! Không ghi nhận câu sai nào trong lượt làm bài này. Hãy thử thách bậc khó cao hơn!
            </div>
          ) : (
            <div className="space-y-2">
              {diagnostics.errorBreakdown.map((er) => (
                <div key={er.id} className="p-2.5 rounded-xl bg-black/30 border border-white/10 space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs font-extrabold">
                    <span className="text-white truncate">{er.label}</span>
                    <span className="font-mono text-rose-300 shrink-0">{er.count} câu ({er.pctOfErrors}%)</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${Math.max(4, er.pctOfErrors)}%`, backgroundColor: er.color }} />
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                    <p className="text-[11px] text-slate-300 leading-snug">{er.tipVi}</p>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => applyFilterAndScroll('all', er.id, 'all')}
                        className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 border border-white/15 text-[10px] font-bold text-slate-200 cursor-pointer"
                      >
                        Lọc xem
                      </button>
                      <button
                        type="button"
                        onClick={() => onRetrySubset?.('category', '', er.id)}
                        className="px-2 py-0.5 rounded bg-rose-600/30 hover:bg-rose-600 border border-rose-400/50 text-[10px] font-black text-rose-100 cursor-pointer"
                      >
                        Chữa nhóm này
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Actionable Step-by-Step Checklist */}
          <div className="pt-2 border-t border-white/10 space-y-2 mt-auto">
            <div className="text-[11px] font-black uppercase tracking-wider text-[#F5D38A]">
              Checklist Chữa Lỗi Theo Thứ Tự Ưu Tiên
            </div>
            {(checklist.length > 0 ? checklist : diagnostics.recommendations.map((r, i) => ({
              id: `rec_${i}`,
              step: i + 1,
              priority: r.priority,
              title: r.title,
              detail: r.detail,
              impactPct: 0,
              targetMode: null
            }))).map((stepItem) => (
              <div key={stepItem.id} className="p-2.5 rounded-xl bg-[#1E172E] border border-[#C99B3B]/35 text-xs flex items-start justify-between gap-2.5">
                <div className="space-y-0.5 min-w-0">
                  <div className="font-extrabold text-amber-200 flex flex-wrap items-center gap-1.5">
                    <span className="px-1.5 py-0.5 rounded bg-[#8B1E24] text-[#FFF8E7] text-[9.5px] font-mono">
                      Bước {stepItem.step}
                    </span>
                    <span>{stepItem.title}</span>
                    {stepItem.impactPct > 0 && (
                      <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[9.5px] font-mono">
                        +{stepItem.impactPct}%
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-300 leading-snug">{stepItem.detail}</div>
                </div>
                {stepItem.targetMode && (
                  <button
                    type="button"
                    onClick={() => onRetrySubset?.(stepItem.targetMode, stepItem.targetSkill || '', stepItem.targetCategory || '')}
                    className="px-2.5 py-1.5 rounded-lg bg-[#F5D38A] hover:bg-[#FCE2A6] text-[#3B171D] text-[10.5px] font-black cursor-pointer shrink-0"
                  >
                    Chữa ngay
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 6. DEEP REMEDIATION DECK: Weak Sections/Grammar + Click-to-Pronounce Vocab Notebook */}
      {(partBreakdown.length > 0 || grammarWeaknesses.length > 0 || vocabToReview.length > 0) && (
        <div data-deep-remediation-deck="true" className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
          {/* Left: Worst Sections & Weak Grammar Points */}
          <div className="rounded-2xl border border-[#594626] bg-[#141022] p-4 sm:p-5 space-y-3.5">
            <h3 className="text-sm font-black text-[#FFF8E7] flex items-center gap-1.5">
              <Target className="h-4 w-4 text-sky-400" />
              <span>Phần Thi &amp; Chủ Điểm Ngữ Pháp Yếu Nhất</span>
            </h3>

            {partBreakdown.length > 0 && (
              <div className="space-y-2">
                {partBreakdown.slice(0, 5).map((pb) => {
                  const barCls = pb.pct >= 80 ? 'bg-emerald-500' : pb.pct >= 60 ? 'bg-amber-400' : 'bg-rose-500';
                  return (
                    <div key={pb.section} className="p-2.5 rounded-xl bg-black/30 border border-white/10 space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs font-extrabold">
                        <span className="text-white truncate">{pb.section}</span>
                        <span className="font-mono text-[#F5D38A] shrink-0">
                          {pb.correct}/{pb.total} ({pb.pct}%)
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                        <div className={`h-full rounded-full ${barCls}`} style={{ width: `${Math.max(3, pb.pct)}%` }} />
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-1.5 text-[10.5px]">
                        <div className="flex flex-wrap items-center gap-1">
                          {pb.wrongQuestionNumbers.slice(0, 6).map((qn) => (
                            <button
                              key={qn}
                              type="button"
                              onClick={() => jumpToQuestionNumber(qn)}
                              className="px-1.5 py-0.5 rounded bg-rose-500/20 hover:bg-rose-500/40 border border-rose-400/40 text-rose-200 font-mono text-[10px] font-bold cursor-pointer"
                            >
                              #{qn}
                            </button>
                          ))}
                          {pb.wrongQuestionNumbers.length > 6 && (
                            <span className="text-slate-400 font-mono">+{pb.wrongQuestionNumbers.length - 6}</span>
                          )}
                          {pb.wrongQuestionNumbers.length === 0 && (
                            <span className="text-emerald-300 font-bold">Đúng trọn phần!</span>
                          )}
                        </div>
                        {pb.wrongQuestionNumbers.length > 0 && (
                          <button
                            type="button"
                            onClick={() => onRetrySubset?.('section', '', pb.section)}
                            className="text-[10px] font-black text-sky-300 hover:text-sky-200 cursor-pointer"
                          >
                            Rèn phần này →
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {grammarWeaknesses.length > 0 && (
              <div className="pt-2 border-t border-white/10 space-y-2">
                <div className="text-[11px] font-black uppercase tracking-wider text-rose-300">
                  Ngữ Pháp &amp; Bẫy Cần Ôn Lại ({grammarWeaknesses.length})
                </div>
                <div className="space-y-1.5">
                  {grammarWeaknesses.map((gw) => (
                    <div key={gw.grammarPoint} className="p-2.5 rounded-xl bg-[#1D1324] border border-rose-400/30 flex items-start justify-between gap-2 text-xs">
                      <div className="min-w-0 space-y-0.5">
                        <div className="font-extrabold text-white leading-snug">
                          {gw.grammarPoint} <span className="text-rose-300 font-mono">({gw.count} câu)</span>
                        </div>
                        <div className="text-[10.5px] text-slate-300 leading-snug">{gw.tipVi}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRetrySubset?.('grammar', '', gw.grammarPoint)}
                        className="px-2 py-1 rounded-lg bg-rose-600/30 hover:bg-rose-600 border border-rose-400/50 text-rose-100 text-[10px] font-black cursor-pointer shrink-0"
                      >
                        Luyện
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right: Vocab-to-Review Notebook (Click to Pronounce) */}
          <div className="rounded-2xl border border-[#594626] bg-[#141022] p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-black text-[#FFF8E7] flex items-center gap-1.5">
                <BookOpen className="h-4 w-4 text-amber-300" />
                <span>Sổ Từ Vựng Rút Ra Từ Câu Sai ({vocabToReview.length})</span>
              </h3>
              <span className="text-[10.5px] text-slate-400 font-semibold">Chạm thẻ để nghe phát âm</span>
            </div>

            {vocabToReview.length === 0 ? (
              <div className="p-4 rounded-xl bg-black/30 border border-white/10 text-xs text-slate-300 leading-relaxed">
                {wrongOrEmptyCount === 0
                  ? 'Không có từ vựng cần ôn bổ sung vì bạn đã trả lời chính xác toàn bộ!'
                  : 'Các câu sai trong đề này không gắn thẻ từ vựng rời — hãy xem trực tiếp phần giải thích ngữ pháp & Tape Script từng câu bên dưới.'}
              </div>
            ) : (
              <div data-even-grid="true" className="grid grid-cols-2 gap-2">
                {vocabToReview.map((v) => (
                  <button
                    key={v.key}
                    type="button"
                    onClick={() => handleSpeakVocab(v)}
                    className="p-2.5 rounded-xl bg-black/35 hover:bg-[#241B35] border border-amber-400/25 hover:border-amber-300/60 text-left transition-colors cursor-pointer space-y-0.5"
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-sm font-black text-[#FFF8E7] truncate">{v.term}</span>
                      <Volume2 className="h-3.5 w-3.5 text-amber-300 shrink-0" />
                    </div>
                    {v.reading && (
                      <div className="text-[10.5px] font-mono text-sky-300 truncate">{v.reading}</div>
                    )}
                    {v.vi && (
                      <div className="text-[11px] text-slate-300 line-clamp-1">{v.vi}</div>
                    )}
                    <div className="text-[9.5px] text-rose-300 font-mono">
                      Câu: {v.questionNumbers.slice(0, 3).map((n) => `#${n}`).join(', ')}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 7. INTERACTIVE QUESTION STATUS MATRIX (1–100 clickable map) */}
      <div
        data-result-status-matrix="true"
        className="rounded-2xl border border-[#594626] bg-[#141022] p-4 sm:p-5 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-black text-[#FFF8E7] flex items-center gap-1.5">
            <Grid className="h-4 w-4 text-[#F5D38A]" />
            <span>Bản Đồ Trạng Thái {diagnostics.totalQuestions} Câu (Chạm số để nhảy tới lời giải)</span>
          </h3>
          <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold text-slate-300">
            <span className="inline-flex items-center gap-1"><i className="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block" /> Đúng</span>
            <span className="inline-flex items-center gap-1"><i className="w-2.5 h-2.5 rounded-sm bg-rose-500 inline-block" /> Sai</span>
            <span className="inline-flex items-center gap-1"><i className="w-2.5 h-2.5 rounded-sm bg-amber-400 inline-block" /> Do dự</span>
            <span className="inline-flex items-center gap-1"><i className="w-2.5 h-2.5 rounded-sm bg-orange-500 inline-block" /> Sai vội</span>
            <span className="inline-flex items-center gap-1"><i className="w-2.5 h-2.5 rounded-sm bg-slate-600 inline-block" /> Trống</span>
          </div>
        </div>

        <div className="grid grid-cols-5 sm:grid-cols-10 lg:grid-cols-[repeat(20,minmax(0,1fr))] gap-1.5">
          {diagnostics.items.map((it) => {
            let cellCls = 'bg-slate-700/70 border-slate-500/60 text-slate-200 hover:bg-slate-600';
            if (it.isCorrect) {
              cellCls = 'bg-emerald-600/80 border-emerald-400/70 text-white hover:bg-emerald-500';
            } else if (it.isHesitationWrong) {
              cellCls = 'bg-amber-500/85 border-amber-200 text-slate-950 hover:bg-amber-400';
            } else if (it.isRushedWrong) {
              cellCls = 'bg-orange-500/85 border-orange-200 text-slate-950 hover:bg-orange-400';
            } else if (!it.isEmpty) {
              cellCls = 'bg-rose-600/85 border-rose-400/70 text-white hover:bg-rose-500';
            }
            const isSel = highlightedNumber === it.number;
            return (
              <button
                key={it.id}
                type="button"
                onClick={() => jumpToQuestionNumber(it.number)}
                title={`Câu #${it.number} · ${it.trapMeta?.label || (it.isCorrect ? 'Đúng' : '')}`}
                className={`h-7 rounded-md border text-[10.5px] font-mono font-black cursor-pointer flex items-center justify-center transition-transform ${cellCls} ${isSel ? 'ring-2 ring-[#F5D38A] scale-105' : ''}`}
              >
                {it.number}
              </button>
            );
          })}
        </div>
      </div>

      {/* 8. FILTERABLE, PAGINATED QUESTION-BY-QUESTION REVIEW & FIX STUDIO */}
      <div
        ref={reviewSectionRef}
        className="rounded-2xl border border-[#594626] bg-[#141022] p-4 sm:p-5 space-y-3"
      >
        <div className="flex flex-col gap-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm sm:text-base font-black text-white flex items-center gap-1.5">
              <Filter className="h-4 w-4 text-[#F5D38A]" />
              <span>Chấm Chữa Chi Tiết Từng Câu &amp; Transcript ({filteredItems.length}/{diagnostics.totalQuestions})</span>
            </h3>
            <div className="flex flex-wrap items-center gap-1.5">
              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={() => applyFilterAndScroll('all', 'all', 'all')}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-white/20 text-slate-200 text-[11px] font-bold cursor-pointer"
                >
                  Hiện tất cả
                </button>
              )}
              {diagnostics.flaggedCount > 0 && (
                <button
                  type="button"
                  onClick={() => onRetrySubset?.('flagged')}
                  className="px-3 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/50 text-amber-200 text-[11px] font-extrabold cursor-pointer flex items-center gap-1"
                >
                  <Flag className="h-3 w-3" />
                  <span>Làm lại câu gắn cờ ({diagnostics.flaggedCount})</span>
                </button>
              )}
            </div>
          </div>

          {/* Primary Status & Trap Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto mobile-chip-rail pb-0.5">
            {[
              { id: 'all', label: `Tất cả (${diagnostics.totalQuestions})` },
              { id: 'wrong', label: `Sai (${diagnostics.wrongCount})` },
              { id: 'empty', label: `Bỏ trống (${diagnostics.unansweredCount})` },
              { id: 'correct', label: `Đúng (${diagnostics.correctCount})` },
              { id: 'rushed', label: `Sai vội (${trapStats.rushedWrongCount})` },
              { id: 'hesitation', label: `Do dự (${trapStats.hesitationWrongCount})` },
              { id: 'overtime', label: `Quá giờ (${diagnostics.overtimeCount})` },
              { id: 'concept', label: `Kiến thức (${trapStats.conceptWrongCount})` }
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => { setReviewFilter(f.id); setReviewPage(1); setHighlightedNumber(null); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold border shrink-0 cursor-pointer transition-colors ${
                  reviewFilter === f.id
                    ? 'bg-[#8B1E24] text-[#FFF8E7] border-[#F5D38A]'
                    : 'bg-slate-950 text-slate-300 border-slate-700 hover:border-amber-400/60'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Error Category Filter Chips */}
          {diagnostics.errorBreakdown.length > 1 && (
            <div className="flex items-center gap-1.5 overflow-x-auto mobile-chip-rail">
              <button
                type="button"
                onClick={() => { setErrorCatFilter('all'); setReviewPage(1); }}
                className={`px-2.5 py-1 rounded-md text-[11px] font-bold border shrink-0 cursor-pointer ${
                  errorCatFilter === 'all' ? 'bg-rose-500/85 text-white border-rose-200' : 'bg-black/30 text-slate-300 border-white/15'
                }`}
              >
                Mọi nhóm lỗi
              </button>
              {diagnostics.errorBreakdown.map((er) => (
                <button
                  key={er.id}
                  type="button"
                  onClick={() => { setErrorCatFilter(er.id); setReviewPage(1); }}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold border shrink-0 cursor-pointer ${
                    errorCatFilter === er.id ? 'bg-rose-500/85 text-white border-rose-200' : 'bg-black/30 text-slate-300 border-white/15'
                  }`}
                >
                  {er.shortLabel} ({er.count})
                </button>
              ))}
            </div>
          )}

          {/* Skill Chips */}
          {diagnostics.skillStats.length > 1 && (
            <div className="flex items-center gap-1.5 overflow-x-auto mobile-chip-rail">
              <button
                type="button"
                onClick={() => { setSkillFilter('all'); setReviewPage(1); }}
                className={`px-2.5 py-1 rounded-md text-[11px] font-bold border shrink-0 cursor-pointer ${
                  skillFilter === 'all' ? 'bg-[#F5D38A] text-[#3B171D] border-white' : 'bg-black/30 text-slate-300 border-white/15'
                }`}
              >
                Mọi kỹ năng
              </button>
              {diagnostics.skillStats.map((s) => (
                <button
                  key={s.skill}
                  type="button"
                  onClick={() => { setSkillFilter(s.skill); setReviewPage(1); }}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold border shrink-0 cursor-pointer ${
                    skillFilter === s.skill ? 'bg-[#F5D38A] text-[#3B171D] border-white' : 'bg-black/30 text-slate-300 border-white/15'
                  }`}
                >
                  {s.icon} {s.label} ({s.correct}/{s.total})
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Review Items */}
        {pageItems.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400 font-bold">
            Không có câu hỏi nào thuộc bộ lọc hiện tại.
          </div>
        ) : (
          <div className="space-y-3">
            {pageItems.map((it) => {
              const q = it.question;
              const aiKey = q.id || `q-${it.idx}`;
              const isHighlighted = highlightedNumber === it.number;
              const cardCls = it.isCorrect
                ? 'bg-emerald-950/20 border-emerald-500/40'
                : it.isEmpty
                ? 'bg-slate-900/60 border-slate-600/60'
                : 'bg-rose-950/25 border-rose-500/45';
              const audioText = lang === 'zh'
                ? (q.audioText || q.transcriptZh || '')
                : (q.audioTurns || q.audioText || q.transcript || '');
              const deltaTxt = it.timeSec > 0
                ? (it.timeDeltaSec > 0 ? ` +${it.timeDeltaSec}s` : ` ${it.timeDeltaSec}s`)
                : '';

              return (
                <div
                  key={aiKey}
                  id={`result-fix-card-${it.number}`}
                  style={{ contentVisibility: 'auto', containIntrinsicSize: '0 280px' }}
                  className={`p-3.5 sm:p-4 rounded-xl border space-y-2.5 ${cardCls} ${isHighlighted ? 'ring-2 ring-[#F5D38A]' : ''}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5 text-xs font-extrabold text-white">
                      <span className="px-2 py-0.5 rounded bg-black/45 border border-white/20 font-mono">#{it.number}</span>
                      <span>{q.section || it.skillLabel}</span>
                      {it.trapMeta && !it.isCorrect && (
                        <span className={`px-1.5 py-0.5 rounded border text-[10px] font-black ${it.trapMeta.badgeCls}`}>
                          {it.trapMeta.shortLabel}
                        </span>
                      )}
                      {it.isFlagged && (
                        <span className="px-1.5 py-0.5 rounded bg-amber-500/25 text-amber-200 text-[10px]">
                          Gắn cờ
                        </span>
                      )}
                      {it.timeSec > 0 && (
                        <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono ${it.isOverTime ? 'bg-rose-500/30 text-rose-200' : 'bg-white/10 text-slate-300'}`}>
                          {it.timeSec}s/{it.expectedSec}s{deltaTxt}
                        </span>
                      )}
                      {it.errorCategoryMeta && (
                        <span className="px-1.5 py-0.5 rounded bg-black/35 border border-white/15 text-[10px] text-amber-200">
                          {it.errorCategoryMeta.shortLabel}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      {audioText && onPlayAudio && (
                        <button
                          type="button"
                          onClick={() => onPlayAudio(q)}
                          className="px-2 py-1 rounded-lg bg-sky-500/20 hover:bg-sky-500/35 text-sky-200 border border-sky-400/35 text-[11px] font-bold cursor-pointer inline-flex items-center gap-1"
                        >
                          <Volume2 className="h-3 w-3" /> Nghe lại
                        </button>
                      )}
                      {it.isCorrect ? (
                        <span className="text-xs font-black text-emerald-300 inline-flex items-center gap-1">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Đúng
                        </span>
                      ) : it.isEmpty ? (
                        <span className="text-xs font-black text-slate-300">Bỏ trống</span>
                      ) : (
                        <span className="text-xs font-black text-rose-300 inline-flex items-center gap-1">
                          <XCircle className="h-3.5 w-3.5" /> Sai
                        </span>
                      )}
                    </div>
                  </div>

                  {(q.passageZh || q.passageEn) && (
                    <div className="p-2.5 rounded-lg bg-black/35 border border-white/10 text-xs text-slate-200 whitespace-pre-line leading-relaxed">
                      {lang === 'zh' ? q.passageZh : q.passageEn}
                    </div>
                  )}

                  {(q.transcriptZh || q.transcript) && (
                    <div className="p-2.5 rounded-lg bg-sky-950/30 border border-sky-400/25 text-xs text-sky-100 whitespace-pre-line leading-relaxed">
                      <strong className="text-sky-300">Audio Script:</strong> {lang === 'zh' ? q.transcriptZh : q.transcript}
                      {q.transcriptVi && <div className="text-sky-200/80 mt-1">{q.transcriptVi}</div>}
                    </div>
                  )}

                  <div className="text-sm font-extrabold text-white whitespace-pre-line leading-snug">
                    {lang === 'zh' ? q.promptZh : q.promptEn}
                  </div>

                  {/* Side-by-Side Comparison */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <div className={`p-2.5 rounded-lg border ${it.isCorrect ? 'bg-emerald-950/40 border-emerald-500/35' : 'bg-rose-950/40 border-rose-500/35'}`}>
                      <div className="text-[10px] font-black uppercase tracking-wider text-slate-300 mb-0.5">
                        Lựa chọn của bạn
                      </div>
                      <strong className={it.isCorrect ? 'text-emerald-300' : 'text-rose-200'}>{it.userAnswerDisplay}</strong>
                    </div>
                    <div className="p-2.5 rounded-lg bg-emerald-950/30 border border-emerald-500/35">
                      <div className="text-[10px] font-black uppercase tracking-wider text-emerald-300/80 mb-0.5">
                        Đáp án chuẩn
                      </div>
                      <strong className="text-emerald-200">{it.correctAnswerDisplay || 'Xem giải thích'}</strong>
                    </div>
                  </div>

                  {/* Root-Cause Trap Diagnostic Hint */}
                  {!it.isCorrect && it.wrongOptionTrapHint && (
                    <div className="p-2.5 rounded-lg bg-black/35 border border-amber-400/30 text-[11.5px] text-amber-100/95 leading-snug">
                      <strong className="text-amber-300">Chẩn đoán lỗi: </strong>
                      {it.wrongOptionTrapHint}
                    </div>
                  )}

                  {/* Formatted Zero-Raw-Markdown Breakdown Card */}
                  <ExamExplanationCard
                    question={q}
                    isCorrect={it.isEmpty ? null : it.isCorrect}
                    correctLabel={it.correctAnswerDisplay}
                    paperMode={false}
                    lang={lang}
                  />

                  <div className="flex flex-wrap items-center justify-end gap-2">
                    {!it.isCorrect && onRetrySingleQuestion && (
                      <button
                        type="button"
                        onClick={() => onRetrySingleQuestion(it.idx)}
                        className="px-2.5 py-1 rounded-lg bg-emerald-600/25 hover:bg-emerald-600 text-emerald-200 hover:text-white border border-emerald-400/40 text-[11px] font-extrabold cursor-pointer inline-flex items-center gap-1"
                      >
                        <Play className="h-3 w-3" /> Làm lại câu này
                      </button>
                    )}
                    {onAskAiExplain && (
                      <button
                        type="button"
                        disabled={aiBusyId === aiKey}
                        onClick={() => onAskAiExplain(q, it.idx)}
                        className="px-2.5 py-1 rounded-lg bg-fuchsia-500/20 hover:bg-fuchsia-500 text-fuchsia-200 hover:text-white border border-fuchsia-400/35 text-[11px] font-extrabold cursor-pointer inline-flex items-center gap-1"
                      >
                        <Sparkles className="h-3 w-3" />
                        <span>{aiBusyId === aiKey ? 'Đang hỏi AI...' : 'Hỏi AI Giải Thích Sâu'}</span>
                      </button>
                    )}
                  </div>

                  {aiExplainMap[aiKey] && (
                    <div className="p-3 rounded-lg bg-fuchsia-950/35 border border-fuchsia-400/40 text-xs text-fuchsia-100 whitespace-pre-line leading-relaxed">
                      AI: {aiExplainMap[aiKey]}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination for 100-question review smoothness on old devices */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10 text-xs font-extrabold">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setReviewPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1.5 rounded-lg bg-slate-900 border border-white/15 text-white disabled:opacity-35 cursor-pointer inline-flex items-center gap-1"
            >
              <ChevronLeft className="h-3.5 w-3.5" /> Trước
            </button>
            <span className="font-mono text-amber-200">Trang {safePage} / {totalPages}</span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setReviewPage((p) => Math.min(totalPages, p + 1))}
              className="px-3 py-1.5 rounded-lg bg-slate-900 border border-white/15 text-white disabled:opacity-35 cursor-pointer inline-flex items-center gap-1"
            >
              Sau <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
});

export default ExamDetailedResultStudio;
