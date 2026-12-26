import { memo } from 'react';
import { Clock, Hourglass, Volume2, Award, Timer, Play, Trash2, Keyboard, Printer, Flame } from 'lucide-react';
import { EXAM_DIFFICULTY_TIERS, getExamDifficultyMeta } from '../services/examDifficultyLadder.js';

/**
 * CoVietExamDecor.jsx — Museum-Grade Classical Vietnamese Heritage ("Cổ Việt")
 * Viewport-Fitted Examination Cockpit Kit
 * (Văn Miếu Quốc Tử Giám · Giấy Dó Kem · Sơn Son Thếp Vàng · Hoa Văn Hồi Văn Đông Sơn).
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

export const CoVietMeanderStrip = memo(function CoVietMeanderStrip({ tone = 'gold', className = '' }) {
  const stroke = tone === 'vermilion' ? '#8B1E24' : '#C99B3B';
  const bg = tone === 'vermilion' ? 'rgba(139,30,36,0.08)' : 'rgba(201,155,59,0.12)';
  return (
    <div
      data-coviet-meander="true"
      aria-hidden="true"
      className={`w-full h-[5px] overflow-hidden select-none ${className}`}
      style={{ backgroundColor: bg }}
    >
      <svg className="w-full h-full block" preserveAspectRatio="none" viewBox="0 0 480 8">
        <defs>
          <pattern id={`cv-meander-${tone}`} width="24" height="8" patternUnits="userSpaceOnUse">
            <path
              d="M0 7 H6 V1 H18 V5 H12 V3 H15 M18 7 H24"
              fill="none"
              stroke={stroke}
              strokeWidth="1.25"
              strokeLinecap="square"
            />
          </pattern>
        </defs>
        <rect width="480" height="8" fill={`url(#cv-meander-${tone})`} />
      </svg>
    </div>
  );
});

export const CoVietRedSeal = memo(function CoVietRedSeal({ text = 'KHẢO THÍ', sub = '', size = 'sm' }) {
  const sizing =
    size === 'lg'
      ? 'px-3 py-1 text-xs tracking-[0.12em]'
      : 'px-2 py-0.5 text-[10.5px] tracking-[0.1em]';
  return (
    <span
      data-coviet-seal="true"
      className={`inline-flex items-center gap-1 rounded-[4px] border-2 border-[#A61C22] bg-[#8B1E24] text-[#FFF8E7] font-black uppercase shadow-sm select-none ${sizing}`}
      style={{
        fontFamily: 'var(--font-coviet-serif)',
        boxShadow: 'inset 0 0 0 1px rgba(245, 211, 138, 0.55)'
      }}
    >
      <span>{text}</span>
      {sub && <span className="text-[#F5D38A] font-sans font-extrabold tracking-normal">· {sub}</span>}
    </span>
  );
});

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
      className={`relative box-border rounded-2xl border-2 p-[1px] overflow-x-clip transition-colors ${
        paperMode
          ? 'bg-[#FFFDF7] border-[#C9A45A] text-[#1A120B] shadow-sm'
          : 'bg-[#14111B] border-[#8A6D35] text-[#FAF3E3] shadow-md'
      } ${className}`}
    >
      <svg aria-hidden="true" className="pointer-events-none z-10 absolute top-2 left-2 w-3.5 h-3.5 opacity-80" viewBox="0 0 16 16">
        <path d="M1 15 V1 H15 M4 12 V4 H12" fill="none" stroke={cornerColor} strokeWidth="1.25" />
      </svg>
      <svg aria-hidden="true" className="pointer-events-none z-10 absolute top-2 right-2 w-3.5 h-3.5 opacity-80" viewBox="0 0 16 16">
        <path d="M1 1 H15 V15 M4 4 H12 V12" fill="none" stroke={cornerColor} strokeWidth="1.25" />
      </svg>
      <svg aria-hidden="true" className="pointer-events-none z-10 absolute bottom-2 left-2 w-3.5 h-3.5 opacity-80" viewBox="0 0 16 16">
        <path d="M1 1 V15 H15 M4 4 V12 H12" fill="none" stroke={cornerColor} strokeWidth="1.25" />
      </svg>
      <svg aria-hidden="true" className="pointer-events-none z-10 absolute bottom-2 right-2 w-3.5 h-3.5 opacity-80" viewBox="0 0 16 16">
        <path d="M1 15 H15 V1 M4 12 H12 V4" fill="none" stroke={cornerColor} strokeWidth="1.25" />
      </svg>
      <div className="relative rounded-[14px] overflow-x-clip">
        {children}
      </div>
    </div>
  );
});

/**
 * Compact Viewport-Fitted Real-Time Dual-Clock Chronometer Bar (~44px tall)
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
  answeredPct = 0,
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
      className={`rounded-xl border px-3 py-2 space-y-1.5 ${
        paperMode
          ? 'bg-[#FAF3E3] border-[#D4BC8B] text-[#1A120B]'
          : 'bg-[#1A1523] border-[#594626] text-[#F5ECD9]'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 min-w-0">
          <Hourglass className={`h-3.5 w-3.5 shrink-0 ${isSectionCritical ? 'text-rose-600' : 'text-[#8B1E24]'}`} />
          <span className="font-extrabold truncate">{sectionLabel}</span>
          <span
            className={`px-2 py-0.5 rounded font-mono tabular-nums font-black text-[11.5px] border ${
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
              ? `Phần còn ${formatExamClock(sectionLeftSec)}`
              : `Chuẩn phần: ${Math.round(sectionBudgetSec / 60)}p`}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
          <span className="inline-flex items-center gap-1 font-mono tabular-nums">
            <Clock className="h-3.5 w-3.5 text-[#B8862B]" />
            <span>
              {isStrict
                ? `Toàn bài: ${formatExamClock(totalLeftSec)}/${Math.round(totalBudgetSec / 60)}p`
                : `Đã làm: ${formatExamClock(elapsedSec)}/${Math.round(totalBudgetSec / 60)}p`}
            </span>
          </span>

          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded font-mono tabular-nums border ${
              isPaceSlow
                ? 'bg-amber-100 text-amber-950 border-amber-400'
                : paperMode
                ? 'bg-white text-[#3B2B1E] border-[#DFC99B]'
                : 'bg-slate-900 text-slate-200 border-slate-700'
            }`}
          >
            <Timer className="h-3 w-3" />
            <span>Câu này {formatExamClock(currentQElapsedSec)} (~{targetSecPerQuestion}s)</span>
          </span>

          <span className={`hidden sm:inline-flex px-2 py-0.5 rounded font-mono font-extrabold ${paperMode ? 'bg-[#166534]/12 text-[#166534]' : 'bg-emerald-950 text-emerald-300'}`}>
            Tiến độ {answeredPct}%
          </span>
        </div>
      </div>

      <div className={`h-1 rounded-full overflow-hidden ${paperMode ? 'bg-[#E8D9B8]' : 'bg-slate-800'}`}>
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            isSectionCritical
              ? 'bg-rose-600'
              : isSectionLow
              ? 'bg-amber-500'
              : 'bg-gradient-to-r from-[#8B1E24] via-[#B8862B] to-[#166534]'
          }`}
          style={{ width: `${isStrict ? secRatio : Math.max(4, answeredPct)}%` }}
        />
      </div>

      {warningText && (
        <div className="text-[11px] font-extrabold text-[#8B1E24] bg-amber-100 border border-amber-400 rounded-lg px-2.5 py-1">
          {warningText}
        </div>
      )}
    </div>
  );
});

/**
 * Prominent High-Contrast Multi-Turn Chinese Dialogue Card
 */
export const CoVietDialogueCard = memo(function CoVietDialogueCard({
  turns = [],
  showPinyin = true,
  paperMode = true,
  onPlayTurn,
  title = '对话实录 · Hội Thoại Nam – Nữ'
}) {
  if (!Array.isArray(turns) || turns.length === 0) return null;

  return (
    <div
      data-coviet-dialogue="true"
      className={`rounded-xl border overflow-hidden ${
        paperMode
          ? 'bg-[#FFFDF8] border-[#D4BC8B] text-[#1A120B]'
          : 'bg-[#12101B] border-[#594626] text-slate-100'
      }`}
    >
      <div
        className={`px-3 py-1.5 border-b flex items-center justify-between gap-2 text-[11px] font-extrabold ${
          paperMode
            ? 'bg-[#F7EFE0] border-[#DEC99E] text-[#7A1C22]'
            : 'bg-[#1F1926] border-[#4B3A20] text-amber-300'
        }`}
      >
        <span className="uppercase tracking-wider">{title}</span>
        <span className="font-mono opacity-85">{turns.length} lượt thoại</span>
      </div>

      <div className="p-2.5 sm:p-3 space-y-2">
        {turns.map((turn, idx) => {
          const isMale = turn.speaker === '男' || turn.gender === 'male' || turn.speaker === 'A';
          return (
            <div
              key={idx}
              className={`flex items-start gap-2.5 p-2.5 rounded-xl border ${
                isMale
                  ? paperMode
                    ? 'bg-[#F4F8FC] border-[#C2D4E8]'
                    : 'bg-slate-900/90 border-sky-900/60'
                  : paperMode
                  ? 'bg-[#FDF5F2] border-[#E4C2B7]'
                  : 'bg-[#21151B] border-rose-900/60'
              }`}
            >
              <span
                className={`w-8 h-8 rounded-lg flex items-center justify-center font-black text-xs shrink-0 border ${
                  isMale
                    ? 'bg-[#1E3A5F] text-white border-[#0F294A]'
                    : 'bg-[#8B1E24] text-[#FFF8E7] border-[#6F1319]'
                }`}
                style={{ fontFamily: 'var(--font-coviet-serif)' }}
              >
                {turn.speaker || (isMale ? '男' : '女')}
              </span>
              <div className="min-w-0 flex-1 space-y-0.5">
                {turn.roleVi && (
                  <div className={`text-[10.5px] font-extrabold uppercase tracking-wide ${paperMode ? 'text-[#6A533E]' : 'text-amber-200/80'}`}>
                    {turn.roleVi}
                  </div>
                )}
                <div
                  className="text-[16.5px] sm:text-[18.5px] font-bold leading-snug tracking-[0.015em]"
                  style={{ fontFamily: 'var(--font-zh)' }}
                >
                  {turn.zh}
                </div>
                {showPinyin && turn.py && (
                  <div className={`text-xs font-semibold leading-snug ${paperMode ? 'text-[#8B1E24]' : 'text-amber-300'}`}>
                    {turn.py}
                  </div>
                )}
                {turn.vi && (
                  <div className={`text-xs font-medium italic ${paperMode ? 'text-[#4A3B2C]' : 'text-slate-300'}`}>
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
 * Auto-Saved Exam Draft Recovery Banner
 */
export const CoVietExamDraftBanner = memo(function CoVietExamDraftBanner({ draft, onResume, onDiscard }) {
  if (!draft) return null;
  return (
    <div
      data-exam-draft-banner="true"
      className="rounded-2xl border-2 border-[#C99B3B] bg-[#FFFDF7] text-[#1A120B] p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3 shadow-lg"
    >
      <div className="space-y-0.5 min-w-0 flex-1">
        <div className="flex items-center gap-2 flex-wrap">
          <CoVietRedSeal text="LƯU TỰ ĐỘNG" sub="CHƯA NỘP" />
          <span className="text-xs font-extrabold text-[#8B1E24]">
            Phát hiện bài thi đang làm dở ({draft.answeredCount}/{draft.totalQuestions} câu · Còn {formatExamClock(draft.secondsLeft)})
          </span>
        </div>
        <div className="text-sm font-extrabold text-[#1A120B] truncate">{draft.examTitle}</div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onResume}
          className="px-3.5 py-2 rounded-xl bg-[#8B1E24] hover:bg-[#6F1319] text-[#FFF8E7] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer shadow"
        >
          <Play className="h-3.5 w-3.5 fill-current" />
          <span>Tiếp Tục Câu #{(draft.currentQIdx || 0) + 1}</span>
        </button>
        <button
          type="button"
          onClick={onDiscard}
          className="px-3 py-2 rounded-xl bg-[#FAF3E3] hover:bg-[#EFE2C6] border border-[#D4BC8B] text-[#5A4532] text-xs font-bold flex items-center gap-1 cursor-pointer"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span>Hủy nháp</span>
        </button>
      </div>
    </div>
  );
});

/**
 * Compact Pro Keyboard Shortcut Bar
 */
export const CoVietQuickShortcutBar = memo(function CoVietQuickShortcutBar({ paperMode = true, hasAudio = false }) {
  return (
    <div
      className={`hidden sm:flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 rounded-lg border text-[11px] font-bold ${
        paperMode
          ? 'bg-[#FAF3E3] border-[#E5D4B3] text-[#5C4936]'
          : 'bg-[#1A1523] border-[#3F311B] text-slate-300'
      }`}
    >
      <span className="inline-flex items-center gap-1.5">
        <Keyboard className="h-3.5 w-3.5 text-[#8B1E24]" />
        <span>Phím tắt phòng thi:</span>
      </span>
      <div className="flex flex-wrap items-center gap-3 font-mono text-[10.5px]">
        <span><kbd className="px-1.5 py-0.5 rounded bg-black/10">1–4</kbd> Chọn A–D</span>
        <span><kbd className="px-1.5 py-0.5 rounded bg-black/10">←</kbd>/<kbd className="px-1.5 py-0.5 rounded bg-black/10">→</kbd> Chuyển câu</span>
        <span><kbd className="px-1.5 py-0.5 rounded bg-black/10">F</kbd> Gắn cờ</span>
        {hasAudio && <span><kbd className="px-1.5 py-0.5 rounded bg-black/10">R</kbd> Nghe lại</span>}
      </div>
    </div>
  );
});

export const CoVietPrintCertButton = memo(function CoVietPrintCertButton({ label = 'In / Lưu Bảng Vàng PDF' }) {
  return (
    <button
      type="button"
      onClick={() => {
        try { window.print(); } catch {}
      }}
      className="px-3.5 py-2 rounded-xl bg-[#FAF3E3] hover:bg-[#EFE2C6] text-[#5A4532] border border-[#C99B3B] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
    >
      <Printer className="h-3.5 w-3.5" />
      <span>{label}</span>
    </button>
  );
});

/**
 * 8-Tier Progressive Difficulty Ladder Selector ("Cơ Bản → Địa Ngục → Thiên Ngân Hà → Siêu Cấp Vũ Trụ")
 * Strictly EVEN 2×4 / 4×2 grid (`data-even-grid="true"`).
 */
export const CoVietDifficultyLadderBar = memo(function CoVietDifficultyLadderBar({
  selectedId = 'standard',
  onSelect
}) {
  const activeMeta = getExamDifficultyMeta(selectedId);
  return (
    <div
      data-difficulty-ladder="true"
      className="rounded-2xl border border-[#C99B3B]/45 bg-[#120D1D] p-3.5 sm:p-4 space-y-3 shadow-lg"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Flame className="h-4 w-4 text-[#F5D38A]" />
          <span className="text-xs sm:text-sm font-black text-[#FFF8E7] uppercase tracking-wide">
            Thang Độ Khó 8 Cấp (Từ Cơ Bản → Địa Ngục → Thiên Ngân Hà → Siêu Cấp Vũ Trụ)
          </span>
        </div>
        <span className={`px-2.5 py-0.5 rounded-md border text-[11px] font-black ${activeMeta.badgeCls}`}>
          {activeMeta.emoji} Đang chọn: {activeMeta.nameVi} ({Math.round(activeMeta.timeMultiplier * 100)}% giờ · {activeMeta.audioRate}x)
        </span>
      </div>

      <div data-even-grid="true" className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {EXAM_DIFFICULTY_TIERS.map((tier) => {
          const isCur = tier.id === activeMeta.id;
          return (
            <button
              key={tier.id}
              type="button"
              onClick={() => onSelect?.(tier.id)}
              className={`p-2.5 rounded-xl border text-left cursor-pointer transition-colors ${
                isCur
                  ? `${tier.activeCls} shadow-lg`
                  : 'bg-[#191328] text-slate-200 border-white/10 hover:border-[#C99B3B]/70'
              }`}
            >
              <div className="flex items-center justify-between gap-1 text-xs font-black">
                <span className="truncate">{tier.emoji} {tier.shortLabel}</span>
                <span className="font-mono text-[10px] opacity-85">LV{tier.rank}</span>
              </div>
              <div className={`text-[10px] font-bold mt-0.5 truncate ${isCur ? 'text-white/90' : 'text-slate-400'}`}>
                {tier.cefrLabel}
              </div>
            </button>
          );
        })}
      </div>

      <div className="px-3 py-2 rounded-xl bg-black/35 border border-[#C99B3B]/30 text-[11.5px] text-amber-100/95 font-semibold leading-relaxed">
        <strong className="text-[#F5D38A]">{activeMeta.emoji} {activeMeta.code}:</strong> {activeMeta.summaryVi}
      </div>
    </div>
  );
});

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
      className="rounded-xl border border-[#D4BC8B] bg-[#FFFDF7] text-[#1A120B] overflow-hidden"
    >
      <div className="px-4 py-2 bg-[#F6ECDA] border-b border-[#D4BC8B] flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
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
                  <td className="px-3.5 py-2 font-bold text-[#1A120B]">{label}</td>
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
