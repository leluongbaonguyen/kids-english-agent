import { memo } from 'react';
import { Clock, Hourglass, Volume2, Award, Timer } from 'lucide-react';

/**
 * CoVietExamDecor.jsx — Museum-Grade Classical Vietnamese Heritage ("Cổ Việt")
 * Examination UI Kit (Văn Miếu Quốc Tử Giám · Giấy Dó Kem · Sơn Son Thếp Vàng · Hoa Văn Hồi Văn Đông Sơn).
 *
 * Strictly zero-lag: pure static inline SVGs & O(1) utility classes,
 * ZERO backdrop-filter, ZERO infinite CSS animations.
 */

export function formatExamClock(sec = 0) {
  const safe = Math.max(0, Math.floor(Number(sec) || 0));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/**
 * Subtle Eastern Dong Son / Van Mieu "Hồi Văn" gold meander hairline strip
 */
export const CoVietMeanderStrip = memo(function CoVietMeanderStrip({ tone = 'gold', className = '' }) {
  const stroke = tone === 'vermilion' ? '#8B1E24' : '#C99B3B';
  const bg = tone === 'vermilion' ? 'rgba(139,30,36,0.08)' : 'rgba(201,155,59,0.12)';
  return (
    <div
      data-coviet-meander="true"
      aria-hidden="true"
      className={`w-full h-[7px] overflow-hidden select-none ${className}`}
      style={{ backgroundColor: bg }}
    >
      <svg className="w-full h-full block" preserveAspectRatio="none" viewBox="0 0 480 8">
        <defs>
          <pattern id={`cv-meander-${tone}`} width="24" height="8" patternUnits="userSpaceOnUse">
            <path
              d="M0 7 H6 V1 H18 V5 H12 V3 H15 M18 7 H24"
              fill="none"
              stroke={stroke}
              strokeWidth="1.2"
              strokeLinecap="square"
            />
          </pattern>
        </defs>
        <rect width="480" height="8" fill={`url(#cv-meander-${tone})`} />
      </svg>
    </div>
  );
});

/**
 * Authentic Classical Vietnamese Red Lacquer Seal Stamp ("Ấn Triện Sơn Son")
 */
export const CoVietRedSeal = memo(function CoVietRedSeal({ text = 'KHẢO THÍ', sub = '', size = 'sm' }) {
  const sizing =
    size === 'lg'
      ? 'px-3 py-1.5 text-xs tracking-[0.14em]'
      : 'px-2 py-0.5 text-[10px] tracking-[0.12em]';
  return (
    <span
      data-coviet-seal="true"
      className={`inline-flex items-center gap-1 rounded-[4px] border-2 border-[#A61C22] bg-[#8B1E24] text-[#FFF8E7] font-serif font-black uppercase shadow-sm select-none ${sizing}`}
      style={{ boxShadow: 'inset 0 0 0 1px rgba(245, 211, 138, 0.55)' }}
    >
      <span>{text}</span>
      {sub && <span className="text-[#F5D38A] font-sans font-extrabold tracking-normal">· {sub}</span>}
    </span>
  );
});

/**
 * Classical Vietnamese Parchment ("Giấy Dó") Corner Filigree Wrapper
 */
export const CoVietCornerFrame = memo(function CoVietCornerFrame({
  paperMode = true,
  children,
  className = '',
  dataAttr = {}
}) {
  const cornerColor = paperMode ? '#B8862B' : '#D4A84B';
  return (
    <div
      {...dataAttr}
      data-coviet-paper={paperMode ? 'giay-do' : 'muc-dem'}
      className={`relative rounded-2xl border-2 overflow-hidden transition-colors ${
        paperMode
          ? 'bg-[#FFFDF7] border-[#D4BC8B] text-[#1F1915] shadow-md'
          : 'bg-[#15121C] border-[#594626] text-[#F7F1E3] shadow-xl'
      } ${className}`}
    >
      {/* 4 static miniature Cổ Việt corner filigree brackets */}
      <svg aria-hidden="true" className="pointer-events-none absolute top-1.5 left-1.5 w-4 h-4 opacity-80" viewBox="0 0 16 16">
        <path d="M1 15 V1 H15 M4 12 V4 H12" fill="none" stroke={cornerColor} strokeWidth="1.25" />
      </svg>
      <svg aria-hidden="true" className="pointer-events-none absolute top-1.5 right-1.5 w-4 h-4 opacity-80" viewBox="0 0 16 16">
        <path d="M1 1 H15 V15 M4 4 H12 V12" fill="none" stroke={cornerColor} strokeWidth="1.25" />
      </svg>
      <svg aria-hidden="true" className="pointer-events-none absolute bottom-1.5 left-1.5 w-4 h-4 opacity-80" viewBox="0 0 16 16">
        <path d="M1 1 V15 H15 M4 4 V12 H12" fill="none" stroke={cornerColor} strokeWidth="1.25" />
      </svg>
      <svg aria-hidden="true" className="pointer-events-none absolute bottom-1.5 right-1.5 w-4 h-4 opacity-80" viewBox="0 0 16 16">
        <path d="M1 15 H15 V1 M4 12 H12 V4" fill="none" stroke={cornerColor} strokeWidth="1.25" />
      </svg>
      {children}
    </div>
  );
});

/**
 * Real-Time Dual-Clock Official Exam Chronometer Bar
 * Shows: (1) Current Section Live Countdown vs Official Budget, (2) Total Exam Countdown,
 * (3) Current Question Pace (actual seconds vs official target sec/question).
 */
export const CoVietLiveTimerStrip = memo(function CoVietLiveTimerStrip({
  sectionLabel = 'Phần I · Nghe Hiểu',
  sectionLeftSec = 0,
  sectionBudgetSec = 1200,
  totalLeftSec = 0,
  totalBudgetSec = 3600,
  elapsedSec = 0,
  currentQElapsedSec = 0,
  targetSecPerQuestion = 45,
  examMode = 'exam',
  paperMode = true,
  warningText = ''
}) {
  const isStrict = examMode === 'exam';
  const secRatio = sectionBudgetSec > 0 ? Math.max(0, Math.min(100, Math.round((sectionLeftSec / sectionBudgetSec) * 100))) : 100;
  const isSectionLow = isStrict && sectionLeftSec > 0 && sectionLeftSec <= 300;
  const isSectionCritical = isStrict && sectionLeftSec <= 60;
  const isPaceSlow = currentQElapsedSec > targetSecPerQuestion * 1.35;

  return (
    <div
      data-coviet-live-timer="true"
      className={`rounded-xl border px-3.5 py-2.5 space-y-2 ${
        paperMode
          ? 'bg-[#FAF3E3] border-[#D4BC8B] text-[#2A2018]'
          : 'bg-[#1A1523] border-[#594626] text-[#F5ECD9]'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 min-w-0">
          <Hourglass className={`h-4 w-4 shrink-0 ${isSectionCritical ? 'text-rose-600' : 'text-[#8B1E24]'}`} />
          <span className="font-extrabold truncate">{sectionLabel}</span>
          <span
            className={`px-2 py-0.5 rounded font-mono font-black text-xs border ${
              isSectionCritical
                ? 'bg-rose-600 text-white border-rose-700'
                : isSectionLow
                ? 'bg-amber-200 text-amber-950 border-amber-500'
                : paperMode
                ? 'bg-white text-[#8B1E24] border-[#C99B3B]'
                : 'bg-slate-900 text-amber-300 border-amber-500/40'
            }`}
          >
            {isStrict
              ? `Phần này còn ${formatExamClock(sectionLeftSec)}`
              : `Định mức phần: ${Math.round(sectionBudgetSec / 60)} phút`}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11.5px] font-bold">
          <span className="inline-flex items-center gap-1 font-mono">
            <Clock className="h-3.5 w-3.5 text-[#B8862B]" />
            <span>
              {isStrict
                ? `Toàn bài: ${formatExamClock(totalLeftSec)} / ${Math.round(totalBudgetSec / 60)}p`
                : `Đã làm: ${formatExamClock(elapsedSec)} / chuẩn ${Math.round(totalBudgetSec / 60)}p`}
            </span>
          </span>

          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded font-mono border ${
              isPaceSlow
                ? 'bg-amber-100 text-amber-900 border-amber-400'
                : paperMode
                ? 'bg-white/90 text-[#4A3B2C] border-[#DFC99B]'
                : 'bg-slate-900 text-slate-300 border-slate-700'
            }`}
          >
            <Timer className="h-3 w-3" />
            <span>Câu này: {formatExamClock(currentQElapsedSec)} (chuẩn ~{targetSecPerQuestion}s)</span>
          </span>
        </div>
      </div>

      {/* Live Section Depletion Progress Bar */}
      <div className={`h-1.5 rounded-full overflow-hidden ${paperMode ? 'bg-[#E8D9B8]' : 'bg-slate-800'}`}>
        <div
          className={`h-full rounded-full transition-all duration-500 ${
            isSectionCritical
              ? 'bg-rose-600'
              : isSectionLow
              ? 'bg-amber-500'
              : 'bg-gradient-to-r from-[#8B1E24] via-[#B8862B] to-[#166534]'
          }`}
          style={{ width: `${isStrict ? secRatio : 100}%` }}
        />
      </div>

      {warningText && (
        <div className="text-[11px] font-extrabold text-[#8B1E24] bg-amber-100/90 border border-amber-400 rounded-lg px-2.5 py-1">
          {warningText}
        </div>
      )}
    </div>
  );
});

/**
 * Structured Editorial Multi-Turn Chinese Dialogue Card ("Bản Ghi Hội Thoại Nam – Nữ")
 */
export const CoVietDialogueCard = memo(function CoVietDialogueCard({
  turns = [],
  showPinyin = true,
  paperMode = true,
  onPlayTurn,
  title = '对话实录 · Hội Thoại Thực Tế Nam – Nữ'
}) {
  if (!Array.isArray(turns) || turns.length === 0) return null;

  return (
    <div
      data-coviet-dialogue="true"
      className={`rounded-xl border overflow-hidden ${
        paperMode
          ? 'bg-[#FFFDF8] border-[#D4BC8B] text-[#1F1915]'
          : 'bg-[#12101B] border-[#594626] text-slate-100'
      }`}
    >
      <div
        className={`px-3.5 py-2 border-b flex items-center justify-between gap-2 text-[11px] font-extrabold ${
          paperMode
            ? 'bg-[#F7EFE0] border-[#DEC99E] text-[#7A1C22]'
            : 'bg-[#1F1926] border-[#4B3A20] text-amber-300'
        }`}
      >
        <span className="uppercase tracking-wider">{title}</span>
        <span className="font-mono opacity-80">{turns.length} lượt thoại</span>
      </div>

      <div className="p-3 sm:p-3.5 space-y-2.5">
        {turns.map((turn, idx) => {
          const isMale = turn.speaker === '男' || turn.gender === 'male' || turn.speaker === 'A';
          return (
            <div
              key={idx}
              className={`flex items-start gap-2.5 p-2.5 rounded-xl border ${
                isMale
                  ? paperMode
                    ? 'bg-[#F6F9FC] border-[#CBD8E6]'
                    : 'bg-slate-900/80 border-sky-900/60'
                  : paperMode
                  ? 'bg-[#FDF6F3] border-[#E6C9C0]'
                  : 'bg-[#21151B] border-rose-900/60'
              }`}
            >
              <span
                className={`w-8 h-8 rounded-lg flex items-center justify-center font-serif font-black text-xs shrink-0 border ${
                  isMale
                    ? 'bg-[#1E3A5F] text-white border-[#0F294A]'
                    : 'bg-[#8B1E24] text-[#FFF8E7] border-[#6F1319]'
                }`}
              >
                {turn.speaker || (isMale ? '男' : '女')}
              </span>
              <div className="min-w-0 flex-1 space-y-0.5">
                {turn.roleVi && (
                  <div className={`text-[10px] font-bold uppercase tracking-wide ${paperMode ? 'text-[#6B5A48]' : 'text-slate-400'}`}>
                    {turn.roleVi}
                  </div>
                )}
                <div className="text-sm sm:text-base font-bold leading-relaxed" style={{ fontFamily: 'var(--font-zh)' }}>
                  {turn.zh}
                </div>
                {showPinyin && turn.py && (
                  <div className={`text-[11.5px] font-medium ${paperMode ? 'text-[#6A5745]' : 'text-sky-300'}`}>
                    {turn.py}
                  </div>
                )}
                {turn.vi && (
                  <div className={`text-[11.5px] italic ${paperMode ? 'text-[#5A4C3E]' : 'text-slate-300'}`}>
                    {turn.vi}
                  </div>
                )}
              </div>
              {onPlayTurn && turn.zh && (
                <button
                  type="button"
                  onClick={() => onPlayTurn(turn.zh)}
                  className={`p-1.5 rounded-lg border cursor-pointer shrink-0 ${
                    paperMode
                      ? 'bg-white hover:bg-[#F5EBD6] border-[#D4BC8B] text-[#8B1E24]'
                      : 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-amber-200'
                  }`}
                  title="Nghe câu thoại này"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
});

/**
 * Post-Exam Real-Time Pacing Breakdown Table ("Phân Tích Thời Gian Thực Tế Chuẩn Khảo Thí")
 */
export const CoVietTimeReportTable = memo(function CoVietTimeReportTable({
  sectionBudgetSec = {},
  sectionElapsedSec = {},
  skillMetaMap = {},
  totalElapsedSec = 0,
  totalQuestions = 100
}) {
  const entries = Object.keys(sectionBudgetSec);
  if (entries.length === 0) return null;
  const avgSec = totalQuestions > 0 ? Math.round(totalElapsedSec / totalQuestions) : 0;

  return (
    <div
      data-coviet-time-report="true"
      className="rounded-xl border border-[#D4BC8B] bg-[#FFFDF7] text-[#1F1915] overflow-hidden"
    >
      <div className="px-4 py-2.5 bg-[#F6ECDA] border-b border-[#D4BC8B] flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
        <span className="flex items-center gap-1.5 text-[#8B1E24]">
          <Award className="h-4 w-4" />
          <span>Phân Tích Thời Gian Thực Tế Từng Phần (Chuẩn Phòng Thi Thật)</span>
        </span>
        <span className="font-mono text-[#4A3B2C]">
          Tổng: {formatExamClock(totalElapsedSec)} · Trung bình {avgSec}s / câu
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-[#FAF4E8] text-[#5C4936] border-b border-[#E5D4B3]">
              <th className="px-3.5 py-2 font-extrabold">Phần Thi</th>
              <th className="px-3.5 py-2 font-extrabold">Định Mức Chuẩn</th>
              <th className="px-3.5 py-2 font-extrabold">Thời Gian Thực Làm</th>
              <th className="px-3.5 py-2 font-extrabold">Đánh Giá Nhịp Độ</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((sk) => {
              const budget = sectionBudgetSec[sk] || 0;
              const used = sectionElapsedSec[sk] || 0;
              const pct = budget > 0 ? Math.round((used / budget) * 100) : 0;
              const label = skillMetaMap[sk]?.label || sk;
              const status =
                used === 0
                  ? 'Chưa vào phần này'
                  : pct <= 90
                  ? 'Rất tốt · Dư giờ rà soát'
                  : pct <= 105
                  ? 'Đúng chuẩn nhịp độ thi thật'
                  : 'Quá định mức · Cần tăng tốc';
              return (
                <tr key={sk} className="border-t border-[#EFE3CA]">
                  <td className="px-3.5 py-2 font-bold text-[#1F1915]">{label}</td>
                  <td className="px-3.5 py-2 font-mono text-[#5C4936]">{Math.round(budget / 60)} phút</td>
                  <td className="px-3.5 py-2 font-mono font-bold text-[#8B1E24]">{formatExamClock(used)}</td>
                  <td className="px-3.5 py-2 font-semibold text-[#166534]">{status}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
});
