import { useState, useMemo, memo } from 'react';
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
  Play
} from 'lucide-react';
import { CoVietCornerFrame, CoVietMeanderStrip, CoVietRedSeal, formatExamClock } from './CoVietExamDecor.jsx';
import { getCurrentAccountInfo } from '../services/accountSessionEngine.js';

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
 * ExamDetailedResultStudio — Unified Ultra-Detailed Grading Report, Error Root-Cause Analyzer,
 * Multi-Mode Smart Retry Hub & 3-Mode Authentic Microsoft Word (.docx) Exporter.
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
  onRetrySubset, // (mode, skill) => void
  onRetrySingleQuestion, // (questionIdx) => void
  onPlayAudio,
  onAskAiExplain, // (question, idx) => void
  aiExplainMap = {},
  aiBusyId = null,
  onSecondaryAction, // optional: open vocab or mistake notebook
  secondaryLabel = '',
  addToast
}) {
  const [reviewFilter, setReviewFilter] = useState('all'); // 'all'|'wrong'|'correct'|'empty'|'flagged'|'overtime'
  const [skillFilter, setSkillFilter] = useState('all');
  const [reviewPage, setReviewPage] = useState(1);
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

  const filteredItems = useMemo(() => {
    return (diagnostics?.items || []).filter((it) => {
      if (skillFilter !== 'all' && it.skill !== skillFilter) return false;
      if (reviewFilter === 'wrong') return it.status === 'wrong' || it.status === 'partial';
      if (reviewFilter === 'correct') return it.isCorrect;
      if (reviewFilter === 'empty') return it.isEmpty;
      if (reviewFilter === 'flagged') return it.isFlagged;
      if (reviewFilter === 'overtime') return it.isOverTime;
      return true;
    });
  }, [diagnostics, reviewFilter, skillFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / REVIEW_PAGE_SIZE));
  const safePage = Math.min(reviewPage, totalPages);
  const pageItems = filteredItems.slice((safePage - 1) * REVIEW_PAGE_SIZE, safePage * REVIEW_PAGE_SIZE);

  if (!exam || !summary || !diagnostics) return null;

  const wrongOrEmptyCount = diagnostics.wrongCount + diagnostics.unansweredCount;
  const donutHex =
    diagnostics.normalized100 >= 84
      ? '#10b981'
      : diagnostics.normalized100 >= 60
      ? '#f59e0b'
      : '#f43f5e';

  return (
    <div data-detailed-result-studio="true" className="space-y-4">
      {/* 1. HERO SCOREBOARD & GRADE CERTIFICATE */}
      <CoVietCornerFrame paperMode={false} className="shadow-2xl">
        <CoVietMeanderStrip tone="gold" />
        <div className="p-4 sm:p-6 bg-gradient-to-br from-[#2d0c14] via-[#1b1224] to-[#0f172a] space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <AccuracyDonutSvg pct={diagnostics.normalized100} grade={diagnostics.rank.grade} colorHex={donutHex} />
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <CoVietRedSeal
                    text={summary.passed ? 'ĐẠT CHUẨN · 合格' : 'CẦN RÈN LUYỆN'}
                    sub={summary.cefr || (summary.bandInfo?.label) || `HẠNG ${diagnostics.rank.grade}`}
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

            <div className="p-3.5 rounded-2xl bg-black/40 border-2 border-[#C99B3B]/70 text-center md:text-right shrink-0 min-w-[160px]">
              <div className="text-[10px] font-extrabold uppercase tracking-widest text-[#F5D38A]">
                ĐIỂM TỔNG QUY ĐỔI
              </div>
              <div className="text-2xl sm:text-3xl font-black font-mono text-white mt-0.5">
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
              <div className="text-lg sm:text-xl font-black font-mono text-emerald-300">
                {diagnostics.correctCount}/{diagnostics.totalQuestions}
              </div>
              <div className="text-[10.5px] text-slate-300 font-semibold">Chính xác trên đã làm: {diagnostics.accuracyOnAttempted}%</div>
            </div>
            <div className="p-3 rounded-xl bg-black/35 border border-rose-400/35 text-center space-y-0.5">
              <div className="text-[10px] font-bold uppercase text-rose-200/80">Sai &amp; Bỏ Trống</div>
              <div className="text-lg sm:text-xl font-black font-mono text-rose-300">
                {diagnostics.wrongCount} / {diagnostics.unansweredCount}
              </div>
              <div className="text-[10.5px] text-slate-300 font-semibold">Cần rèn lại: {wrongOrEmptyCount} câu</div>
            </div>
            <div className="p-3 rounded-xl bg-black/35 border border-sky-400/35 text-center space-y-0.5">
              <div className="text-[10px] font-bold uppercase text-sky-200/80">Tổng Thời Gian</div>
              <div className="text-lg sm:text-xl font-black font-mono text-sky-300">
                {formatExamClock(diagnostics.totalElapsedSec)}
              </div>
              <div className="text-[10.5px] text-slate-300 font-semibold">Trung bình {diagnostics.avgSecPerQuestion}s / câu</div>
            </div>
            <div className="p-3 rounded-xl bg-black/35 border border-amber-400/35 text-center space-y-0.5">
              <div className="text-[10px] font-bold uppercase text-amber-200/80">Câu Gắn Cờ &amp; Quá Giờ</div>
              <div className="text-lg sm:text-xl font-black font-mono text-amber-300">
                {diagnostics.flaggedCount} / {diagnostics.overtimeCount}
              </div>
              <div className="text-[10.5px] text-slate-300 font-semibold">Gắn cờ bị sai: {diagnostics.flaggedWrongCount} câu</div>
            </div>
          </div>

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
                <span>Làm Lại Toàn Bộ Đề</span>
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
                <span>Sai + Bỏ Trống ({wrongOrEmptyCount})</span>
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

      {/* 4. SKILL MASTERY & ERROR ROOT-CAUSE BREAKDOWN (Balanced 2-Column Grid) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
        {/* Skill Bars */}
        <div className="rounded-2xl border border-[#594626] bg-[#141022] p-4 sm:p-5 space-y-3">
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

          <div className="space-y-2.5">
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
                    <span className="font-mono">
                      <Clock className="h-3 w-3 inline mr-0.5 text-amber-300" />
                      {formatExamClock(used)}{budget > 0 ? ` / ${Math.round(budget / 60)}p` : ''}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Error Root-Cause Analyzer + Priority Action Plan */}
        <div className="rounded-2xl border border-[#594626] bg-[#141022] p-4 sm:p-5 space-y-3">
          <h3 className="text-sm font-black text-[#FFF8E7] flex items-center gap-1.5">
            <AlertTriangle className="h-4 w-4 text-rose-400" />
            <span>Phân Tích Nguyên Nhân Lỗi Sai &amp; Lộ Trình Khắc Phục</span>
          </h3>

          {diagnostics.errorBreakdown.length === 0 ? (
            <div className="p-4 rounded-xl bg-emerald-950/35 border border-emerald-500/40 text-xs text-emerald-100 font-bold">
              🎉 Tuyệt vời! Không ghi nhận câu sai nào trong lượt làm bài này. Hãy thử thách bậc khó cao hơn!
            </div>
          ) : (
            <div className="space-y-2">
              {diagnostics.errorBreakdown.map((er) => (
                <div key={er.id} className="p-2.5 rounded-xl bg-black/30 border border-white/10 space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs font-extrabold">
                    <span className="text-white truncate">{er.label}</span>
                    <span className="font-mono text-rose-300 shrink-0">{er.count} câu ({er.pctOfErrors}%)</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${Math.max(4, er.pctOfErrors)}%`, backgroundColor: er.color }} />
                  </div>
                  <p className="text-[11px] text-slate-300 leading-snug">{er.tipVi}</p>
                </div>
              ))}
            </div>
          )}

          <div className="pt-2 border-t border-white/10 space-y-2">
            <div className="text-[11px] font-black uppercase tracking-wider text-[#F5D38A]">
              Kế Hoạch Hành Động Ưu Tiên
            </div>
            {diagnostics.recommendations.map((rec, i) => (
              <div key={i} className="p-2.5 rounded-xl bg-[#1E172E] border border-[#C99B3B]/35 text-xs space-y-0.5">
                <div className="font-extrabold text-amber-200">[{rec.priority}] {rec.title}</div>
                <div className="text-[11px] text-slate-300 leading-relaxed">{rec.detail}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 5. FILTERABLE, PAGINATED QUESTION-BY-QUESTION REVIEW */}
      <div className="rounded-2xl border border-[#594626] bg-[#141022] p-4 sm:p-5 space-y-3">
        <div className="flex flex-col gap-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm sm:text-base font-black text-white">
              Chấm Chữa Chi Tiết Từng Câu &amp; Transcript ({filteredItems.length}/{diagnostics.totalQuestions})
            </h3>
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

          <div className="flex items-center gap-1.5 overflow-x-auto mobile-chip-rail pb-0.5">
            {[
              { id: 'all', label: `Tất cả (${diagnostics.totalQuestions})` },
              { id: 'wrong', label: `Sai (${diagnostics.wrongCount})` },
              { id: 'empty', label: `Bỏ trống (${diagnostics.unansweredCount})` },
              { id: 'correct', label: `Đúng (${diagnostics.correctCount})` },
              { id: 'flagged', label: `Gắn cờ (${diagnostics.flaggedCount})` },
              { id: 'overtime', label: `Quá giờ (${diagnostics.overtimeCount})` }
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => { setReviewFilter(f.id); setReviewPage(1); }}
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
              const cardCls = it.isCorrect
                ? 'bg-emerald-950/20 border-emerald-500/40'
                : it.isEmpty
                ? 'bg-slate-900/60 border-slate-600/60'
                : 'bg-rose-950/25 border-rose-500/45';
              const audioText = lang === 'zh'
                ? (q.audioText || q.transcriptZh || '')
                : (q.audioTurns || q.audioText || q.transcript || '');
              return (
                <div key={aiKey} className={`p-3.5 sm:p-4 rounded-xl border space-y-2.5 ${cardCls}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5 text-xs font-extrabold text-white">
                      <span className="px-2 py-0.5 rounded bg-black/40 border border-white/15 font-mono">#{it.number}</span>
                      <span>{q.section || it.skillLabel}</span>
                      {it.isFlagged && <span className="px-1.5 py-0.5 rounded bg-amber-500/25 text-amber-200 text-[10px]">🚩 Gắn cờ</span>}
                      {it.timeSec > 0 && (
                        <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono ${it.isOverTime ? 'bg-rose-500/30 text-rose-200' : 'bg-white/10 text-slate-300'}`}>
                          {it.timeSec}s/{it.expectedSec}s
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
                    <div className="p-2.5 rounded-lg bg-sky-950/30 border border-sky-400/25 text-xs text-sky-100 whitespace-pre-line">
                      <strong>🎧 Audio Script:</strong> {lang === 'zh' ? q.transcriptZh : q.transcript}
                      {q.transcriptVi && <div className="text-sky-200/80 mt-1">{q.transcriptVi}</div>}
                    </div>
                  )}

                  <div className="text-sm font-extrabold text-white whitespace-pre-line leading-snug">
                    {lang === 'zh' ? q.promptZh : q.promptEn}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
                    <div className="p-2 rounded-lg bg-black/30 border border-white/10">
                      <span className="text-slate-400 font-bold">Bạn chọn: </span>
                      <strong className={it.isCorrect ? 'text-emerald-300' : 'text-rose-300'}>{it.userAnswerDisplay}</strong>
                    </div>
                    <div className="p-2 rounded-lg bg-black/30 border border-emerald-500/25">
                      <span className="text-slate-400 font-bold">Đáp án chuẩn: </span>
                      <strong className="text-emerald-300">{it.correctAnswerDisplay || 'Xem giải thích'}</strong>
                    </div>
                  </div>

                  {q.explanation && (
                    <div className="p-2.5 rounded-lg bg-[#1A1628] border border-amber-400/25 text-xs text-amber-100 leading-relaxed">
                      <strong className="text-amber-300">💡 Giải thích:</strong> {q.explanation}
                    </div>
                  )}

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
                      🤖 {aiExplainMap[aiKey]}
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
