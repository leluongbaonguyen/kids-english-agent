import { memo } from 'react';
import { CheckCircle2, XCircle, Lightbulb, BookOpen } from 'lucide-react';

/**
 * Render inline `**bold**` and `` `code` `` markdown safely into crisp React nodes
 * without ever leaking raw `**` asterisks or injecting raw HTML!
 */
function renderFormattedLine(text = '', boldCls = 'font-black') {
  const parts = String(text || '').split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((seg, i) => {
    if (seg.startsWith('**') && seg.endsWith('**') && seg.length > 4) {
      return (
        <strong key={i} className={boldCls}>
          {seg.slice(2, -2)}
        </strong>
      );
    }
    if (seg.startsWith('`') && seg.endsWith('`') && seg.length > 2) {
      return (
        <span key={i} className="px-1.5 py-0.5 rounded bg-black/25 font-mono text-[0.92em] font-bold">
          {seg.slice(1, -1)}
        </span>
      );
    }
    return seg;
  });
}

/**
 * ExamExplanationCard — Ultra-Crisp Dual-Theme Post-Answer Breakdown Card (v74)
 * Replaces raw plain-text `bg-amber-50` boxes (which showed literal `**` markdown
 * and glared in Cosmic Dark mode) across HSK CBT, English CBT & Photo Drill rooms!
 */
const ExamExplanationCard = memo(function ExamExplanationCard({
  question,
  isCorrect = null,
  correctLabel = '',
  paperMode = false,
  lang = 'en',
  showTip = true
}) {
  const rawExp = String(question?.explanation || question?.explanationVi || '').trim();
  if (!rawExp) return null;

  const lines = rawExp
    .split('\n')
    .map((l) => l.replace(/^[📌💡✅❌\s]+/, '').trim())
    .filter(Boolean);

  const grammarLine = question?.grammarPoint || '';
  const tipLine = showTip ? (question?.trapNoteVi || question?.examTipVi || '') : '';

  const containerCls = paperMode
    ? isCorrect === false
      ? 'bg-rose-50/90 border-rose-300 text-[#2A1114]'
      : 'bg-[#FAF3E3] border-[#C99B3B] text-[#1A120B]'
    : isCorrect === false
    ? 'bg-[#22121A] border-rose-500/50 text-slate-100'
    : 'bg-[#11201C] border-emerald-500/45 text-slate-100';

  const boldCls = paperMode ? 'font-black text-[#7A1C22]' : 'font-black text-[#F5D38A]';
  const mutedCls = paperMode ? 'text-[#5C4936]' : 'text-slate-300';
  const chipCls = paperMode
    ? 'bg-white border-[#D4BC8B] text-[#5C3D1E]'
    : 'bg-black/30 border-amber-400/35 text-amber-200';

  return (
    <div
      data-exam-explanation-card="true"
      className={`rounded-xl border p-3.5 space-y-2.5 text-xs sm:text-[13px] leading-relaxed ${containerCls}`}
    >
      {/* Header Status Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-current/15">
        <div className="flex items-center gap-1.5 font-black">
          {isCorrect === true && <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />}
          {isCorrect === false && <XCircle className="h-4 w-4 text-rose-400 shrink-0" />}
          {isCorrect === null && <BookOpen className="h-4 w-4 text-amber-400 shrink-0" />}
          <span>
            {isCorrect === true
              ? 'Chính Xác · Phân Tích Chi Tiết'
              : isCorrect === false
              ? 'Chưa Đúng · Phân Tích & Sửa Bẫy'
              : 'Giải Thích Chi Tiết'}
          </span>
        </div>
        {correctLabel && (
          <span className={`px-2 py-0.5 rounded-md border text-[11px] font-extrabold ${chipCls}`}>
            Đáp án: {correctLabel}
          </span>
        )}
      </div>

      {/* Main Formatted Explanation Lines (Zero Raw Markdown Asterisks!) */}
      <div className="space-y-1.5">
        {lines.map((line, i) => (
          <p key={i} className="leading-relaxed">
            {renderFormattedLine(line, boldCls)}
          </p>
        ))}
      </div>

      {/* Structured Grammar & Trap Footer */}
      {(grammarLine || tipLine) && (
        <div className={`pt-2 border-t border-current/15 space-y-1.5 text-[11.5px] ${mutedCls}`}>
          {grammarLine && (
            <div className="flex items-start gap-1.5">
              <BookOpen className="h-3.5 w-3.5 text-sky-400 shrink-0 mt-0.5" />
              <span>
                <strong className={paperMode ? 'text-[#1A120B]' : 'text-sky-200'}>
                  {lang === 'zh' ? 'Ngữ pháp trọng tâm: ' : 'Structure / Grammar: '}
                </strong>
                {grammarLine}
              </span>
            </div>
          )}
          {tipLine && (
            <div className="flex items-start gap-1.5">
              <Lightbulb className="h-3.5 w-3.5 text-amber-400 shrink-0 mt-0.5" />
              <span>
                <strong className={paperMode ? 'text-[#1A120B]' : 'text-amber-200'}>
                  Bẫy cần tránh: {' '}
                </strong>
                {tipLine}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
});

export default ExamExplanationCard;
