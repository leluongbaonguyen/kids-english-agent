import { memo } from 'react';
import { Volume2, SkipForward, PauseCircle, FastForward, CheckCircle2, XCircle, Radio } from 'lucide-react';

const DELAY_OPTIONS = [
  { ms: 900, label: '0.9s' },
  { ms: 1600, label: '1.6s' },
  { ms: 2600, label: '2.6s' },
  { ms: 3800, label: '3.8s' }
];

/**
 * ExamAutoFlowBar — Sleek Mobile-First Auto-Play & Auto-Advance Controller
 * shared across BOTH HSK 1–9 CBT and English IELTS/TOEIC/VSTEP Exam Suites.
 */
export const ExamAutoFlowBar = memo(function ExamAutoFlowBar({
  autoSpeak = true,
  autoAdvance = true,
  autoReadFeedback = true,
  delayMs = 1600,
  onToggleAutoSpeak,
  onToggleAutoAdvance,
  onToggleAutoReadFeedback,
  onChangeDelayMs,
  paperMode = false
}) {
  const wrapCls = paperMode
    ? 'bg-[#fdf4fa] border-pink-200 text-[#1f122b]'
    : 'bg-[#17102c]/70 border-pink-300/30 text-pink-50';

  const pillOff = paperMode
    ? 'bg-white text-slate-600 border-pink-200 hover:border-pink-400'
    : 'bg-white/5 text-slate-200 border-white/15 hover:border-pink-300/60';

  const pillOn = 'exam-hall-pill-active text-white border-pink-200/60 shadow-sm';

  return (
    <div
      data-exam-autoflow-bar="true"
      className={`rounded-xl border px-2.5 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px] font-extrabold ${wrapCls}`}
    >
      <div className="flex items-center gap-1.5 overflow-x-auto mobile-chip-rail max-w-full">
        <button
          type="button"
          onClick={onToggleAutoSpeak}
          data-exam-touch-btn="true"
          className={`px-2.5 py-1.5 rounded-lg border inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors ${
            autoSpeak ? pillOn : pillOff
          }`}
          title="Tự động phát Audio câu hỏi khi chuyển sang câu mới"
        >
          <Volume2 className="h-3.5 w-3.5" />
          <span>Tự phát âm</span>
        </button>

        <button
          type="button"
          onClick={onToggleAutoAdvance}
          data-exam-touch-btn="true"
          className={`px-2.5 py-1.5 rounded-lg border inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors ${
            autoAdvance ? pillOn : pillOff
          }`}
          title="Tự động chuyển sang câu tiếp theo sau khi chọn đáp án"
        >
          <SkipForward className="h-3.5 w-3.5" />
          <span>Tự chuyển câu</span>
        </button>

        <button
          type="button"
          onClick={onToggleAutoReadFeedback}
          data-exam-touch-btn="true"
          className={`px-2.5 py-1.5 rounded-lg border inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors ${
            autoReadFeedback ? pillOn : pillOff
          }`}
          title="Ở chế độ luyện tập, tự đọc đáp án chuẩn khi chọn sai rồi mới chuyển câu"
        >
          <Radio className="h-3.5 w-3.5" />
          <span>Đọc đáp án</span>
        </button>
      </div>

      {autoAdvance && (
        <div className="flex items-center gap-1 shrink-0">
          <span className={`hidden sm:inline text-[10.5px] font-bold mr-1 ${paperMode ? 'text-pink-700' : 'text-pink-200/85'}`}>
            Nhịp chuyển:
          </span>
          {DELAY_OPTIONS.map((opt) => {
            const active = Math.abs(Number(delayMs) - opt.ms) <= 350;
            return (
              <button
                key={opt.ms}
                type="button"
                onClick={() => onChangeDelayMs?.(opt.ms)}
                className={`px-2 py-1 rounded-md border font-mono text-[10.5px] cursor-pointer transition-colors ${
                  active
                    ? 'exam-hall-pill-active text-white border-pink-200/60'
                    : pillOff
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
});

/**
 * ExamAutoAdvanceBanner — Live shrinking countdown bar shown right after selecting an answer
 * so users always see what's happening, can skip immediately ("Chuyển ngay"), or pause ("Dừng").
 */
export const ExamAutoAdvanceBanner = memo(function ExamAutoAdvanceBanner({
  state, // { active, remainingMs, totalMs, waitingSpeech, verdict: 'correct'|'wrong'|'selected', nextNumber }
  onSkipNow,
  onCancel,
  paperMode = false
}) {
  if (!state?.active) return null;
  const pct = state.totalMs > 0
    ? Math.max(0, Math.min(100, Math.round((state.remainingMs / state.totalMs) * 100)))
    : 0;
  const secStr = (Math.max(0, state.remainingMs) / 1000).toFixed(1);

  const isCorrect = state.verdict === 'correct';
  const isWrong = state.verdict === 'wrong';

  const toneCls = isCorrect
    ? paperMode
      ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
      : 'bg-emerald-950/75 border-emerald-400/70 text-emerald-100'
    : isWrong
    ? paperMode
      ? 'bg-rose-50 border-rose-500 text-rose-950'
      : 'bg-rose-950/75 border-rose-400/70 text-rose-100'
    : paperMode
    ? 'bg-[#FAF3E3] border-[#C99B3B] text-[#1A120B]'
    : 'bg-[#211A30] border-[#C99B3B]/80 text-[#FFF8E7]';

  const barCls = isCorrect ? 'bg-emerald-500' : isWrong ? 'bg-rose-500' : 'bg-amber-400';

  return (
    <div
      data-auto-advance-banner="true"
      className={`rounded-xl border-2 p-2.5 sm:p-3 space-y-2 ${toneCls}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
        <div className="flex items-center gap-2 min-w-0">
          {isCorrect ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
          ) : isWrong ? (
            <XCircle className="h-4 w-4 text-rose-500 shrink-0" />
          ) : (
            <FastForward className="h-4 w-4 text-amber-400 shrink-0" />
          )}
          <span className="truncate">
            {isCorrect
              ? 'Chính xác!'
              : isWrong
              ? 'Chưa đúng — xem nhanh đáp án!'
              : 'Đã ghi nhận đáp án!'}
            {' '}
            {state.waitingSpeech
              ? 'Đang chờ phát xong audio rồi chuyển...'
              : `Tự chuyển sang câu #${state.nextNumber} sau ${secStr}s`}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onCancel}
            data-exam-touch-btn="true"
            className="px-2.5 py-1 rounded-lg bg-black/25 hover:bg-black/40 border border-white/25 text-current text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer"
          >
            <PauseCircle className="h-3.5 w-3.5" />
            <span>Dừng</span>
          </button>
          <button
            type="button"
            onClick={onSkipNow}
            data-exam-touch-btn="true"
            className="px-3 py-1 rounded-lg bg-[#8B1E24] hover:bg-[#A61C22] border border-[#F5D38A]/60 text-[#FFF8E7] text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer"
          >
            <SkipForward className="h-3.5 w-3.5" />
            <span>Chuyển ngay</span>
          </button>
        </div>
      </div>

      <div className="h-1.5 rounded-full bg-black/20 overflow-hidden">
        <div
          className={`h-full rounded-full transition-[width] duration-100 ease-linear ${barCls}`}
          style={{ width: `${state.waitingSpeech ? 100 : pct}%` }}
        />
      </div>
    </div>
  );
});
