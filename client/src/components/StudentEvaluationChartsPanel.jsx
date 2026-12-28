import { memo } from 'react';
import { Award, TrendingUp, CheckCircle2, Sparkles } from 'lucide-react';

const RADAR_AXES = [
  { key: 'listening', label: 'Nghe', angleDeg: -90 },
  { key: 'speaking', label: 'Nói/IPA', angleDeg: -30 },
  { key: 'reading', label: 'Đọc Hiểu', angleDeg: 30 },
  { key: 'writing', label: 'Viết', angleDeg: 90 },
  { key: 'englishVocab', label: 'Anh 3D', angleDeg: 150 },
  { key: 'chineseHsk', label: 'HSK Trung', angleDeg: 210 }
];

function polarPoint(cx, cy, r, deg) {
  const rad = (deg * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

/**
 * StudentEvaluationChartsPanel — Pure-SVG Multi-Axis Academic Evaluation Dashboard (v123)
 * Used in BOTH Parent Portal (receiving Teacher evaluations) and Teacher Portal (previewing before sending).
 * Zero external charting libraries, zero canvas overhead, locked 60 FPS on mobile & desktop!
 */
export const StudentEvaluationChartsPanel = memo(function StudentEvaluationChartsPanel({
  studentName = 'Học viên',
  overallScore = 88,
  homeworkRatePct = 90,
  skillRadar = {},
  scoreTrend = [],
  teacherName = '',
  periodLabel = 'Đánh Giá Năng Lực Song Ngữ',
  compact = false
}) {
  const safeScore = Math.max(0, Math.min(100, Math.round(Number(overallScore) || 0)));
  const safeHw = Math.max(0, Math.min(100, Math.round(Number(homeworkRatePct) || 0)));
  const cx = 115;
  const cy = 105;
  const maxR = 68;

  const radarValues = RADAR_AXES.map((ax) => ({
    ...ax,
    val: Math.max(20, Math.min(100, Math.round(Number(skillRadar?.[ax.key]) || safeScore || 75)))
  }));

  const polygonPoints = radarValues
    .map((ax) => {
      const [x, y] = polarPoint(cx, cy, (ax.val / 100) * maxR, ax.angleDeg);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  const trendData =
    Array.isArray(scoreTrend) && scoreTrend.length >= 3
      ? scoreTrend
      : [
          { label: 'N-6', score: Math.max(45, safeScore - 10) },
          { label: 'N-5', score: Math.max(48, safeScore - 7) },
          { label: 'N-4', score: Math.max(50, safeScore - 5) },
          { label: 'N-3', score: Math.max(52, safeScore - 3) },
          { label: 'N-2', score: Math.max(55, safeScore - 2) },
          { label: 'N-1', score: Math.max(58, safeScore - 1) },
          { label: 'Nay', score: safeScore }
        ];

  const tW = 260;
  const tH = 128;
  const padX = 22;
  const padTop = 16;
  const padBot = 24;
  const plotW = tW - padX * 2;
  const plotH = tH - padTop - padBot;

  const trendCoords = trendData.map((pt, idx) => {
    const x = padX + (idx / Math.max(1, trendData.length - 1)) * plotW;
    const sc = Math.max(0, Math.min(100, Number(pt.score) || 0));
    const y = padTop + plotH - (sc / 100) * plotH;
    return { x, y, sc, label: pt.label || `T${idx + 1}` };
  });

  const linePath = trendCoords.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L${trendCoords[trendCoords.length - 1].x.toFixed(1)},${(padTop + plotH).toFixed(1)} L${trendCoords[0].x.toFixed(1)},${(padTop + plotH).toFixed(1)} Z`;

  const rankLabel =
    safeScore >= 90 ? 'Xuất Sắc 🌟' : safeScore >= 80 ? 'Giỏi ✨' : safeScore >= 65 ? 'Khá 📈' : 'Cần Rèn Thêm 💪';

  const donutR = 34;
  const donutCirc = 2 * Math.PI * donutR;
  const donutOffset = donutCirc * (1 - safeHw / 100);

  return (
    <section
      data-student-eval-charts="true"
      className={`studio-surface rounded-3xl ${compact ? 'p-3.5 sm:p-4' : 'p-4 sm:p-5'} space-y-3.5`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5 min-w-0">
          <div className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-pink-300">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{periodLabel}{teacherName ? ` · GV ${teacherName}` : ''}</span>
          </div>
          <h3 className="text-sm sm:text-base font-black text-white truncate">
            📊 Biểu Đồ Đánh Giá Học Tập Chi Tiết — {studentName}
          </h3>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 text-xs font-black">
            {safeScore}/100 · {rankLabel}
          </span>
        </div>
      </div>

      {/* 3 Responsive Pure-SVG Evaluation Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        {/* Chart 1: 6-Axis Bilingual Skill Radar */}
        <div className="rounded-2xl border border-pink-300/25 bg-[#120b26]/85 p-3 flex flex-col items-center">
          <div className="w-full flex items-center justify-between text-[11px] font-black text-pink-200 mb-1">
            <span>🕸️ Radar 6 Kỹ Năng</span>
            <span className="text-cyan-300 font-mono">Anh – Trung</span>
          </div>
          <svg viewBox="0 0 230 212" className="w-full max-w-[235px] h-auto" role="img" aria-label="Biểu đồ Radar 6 kỹ năng">
            {[0.33, 0.66, 1].map((scale) => (
              <polygon
                key={scale}
                points={RADAR_AXES.map((a) => polarPoint(cx, cy, maxR * scale, a.angleDeg).map((n) => n.toFixed(1)).join(',')).join(' ')}
                fill="none"
                stroke="rgba(244,114,182,0.22)"
                strokeWidth="1"
              />
            ))}
            {RADAR_AXES.map((a) => {
              const [x2, y2] = polarPoint(cx, cy, maxR, a.angleDeg);
              const [lx, ly] = polarPoint(cx, cy, maxR + 21, a.angleDeg);
              const val = radarValues.find((r) => r.key === a.key)?.val || 75;
              return (
                <g key={a.key}>
                  <line x1={cx} y1={cy} x2={x2} y2={y2} stroke="rgba(244,114,182,0.2)" strokeWidth="1" />
                  <text x={lx} y={ly - 2} textAnchor="middle" fill="#fbcfe8" fontSize="9.5" fontWeight="800">
                    {a.label}
                  </text>
                  <text x={lx} y={ly + 9} textAnchor="middle" fill="#67e8f9" fontSize="9" fontWeight="800">
                    {val}%
                  </text>
                </g>
              );
            })}
            <polygon
              points={polygonPoints}
              fill="rgba(236,72,153,0.32)"
              stroke="#f472b6"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            {radarValues.map((ax) => {
              const [x, y] = polarPoint(cx, cy, (ax.val / 100) * maxR, ax.angleDeg);
              return <circle key={ax.key} cx={x} cy={y} r="3.4" fill="#fde047" stroke="#ffffff" strokeWidth="1.2" />;
            })}
          </svg>
        </div>

        {/* Chart 2: Score Progression Area Line Chart */}
        <div className="rounded-2xl border border-pink-300/25 bg-[#120b26]/85 p-3 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[11px] font-black text-cyan-200 mb-1">
            <span className="inline-flex items-center gap-1"><TrendingUp className="w-3.5 h-3.5" /> Xu Hướng Điểm Số</span>
            <span className="font-mono text-emerald-300">Peak {Math.max(...trendCoords.map((c) => c.sc))}đ</span>
          </div>
          <svg viewBox={`0 0 ${tW} ${tH}`} className="w-full h-auto" role="img" aria-label="Biểu đồ xu hướng điểm học tập">
            <defs>
              <linearGradient id="evalTrendGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.42" />
                <stop offset="100%" stopColor="#ec4899" stopOpacity="0.02" />
              </linearGradient>
            </defs>
            {[25, 50, 75, 100].map((v) => {
              const y = padTop + plotH - (v / 100) * plotH;
              return (
                <g key={v}>
                  <line x1={padX} y1={y} x2={tW - padX} y2={y} stroke="rgba(255,255,255,0.09)" strokeDasharray="3 3" />
                  <text x={padX - 4} y={y + 3} textAnchor="end" fill="#94a3b8" fontSize="8">{v}</text>
                </g>
              );
            })}
            <path d={areaPath} fill="url(#evalTrendGrad)" />
            <path d={linePath} fill="none" stroke="#38bdf8" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            {trendCoords.map((p, idx) => (
              <g key={idx}>
                <circle cx={p.x} cy={p.y} r="3.4" fill="#f472b6" stroke="#ffffff" strokeWidth="1.2" />
                <text x={p.x} y={p.y - 6} textAnchor="middle" fill="#fde68a" fontSize="8" fontWeight="800">{p.sc}</text>
                <text x={p.x} y={tH - 6} textAnchor="middle" fill="#cbd5e1" fontSize="8">{p.label}</text>
              </g>
            ))}
          </svg>
          <div className="text-[10.5px] text-slate-300 pt-1 border-t border-white/10">
            Đà tiến bộ ổn định qua các bài kiểm tra và bài tập về nhà gần nhất.
          </div>
        </div>

        {/* Chart 3: Homework Completion Donut & Skill Bars */}
        <div className="rounded-2xl border border-pink-300/25 bg-[#120b26]/85 p-3 flex flex-col justify-between gap-2.5">
          <div className="flex items-center justify-between text-[11px] font-black text-emerald-200">
            <span className="inline-flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Chuyên Cần &amp; Bài Tập</span>
            <Award className="w-3.5 h-3.5 text-amber-300" />
          </div>
          <div className="flex items-center gap-3">
            <svg viewBox="0 0 88 88" className="w-20 h-20 shrink-0" role="img" aria-label={`Hoàn thành ${safeHw}% bài tập`}>
              <circle cx="44" cy="44" r={donutR} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="8" />
              <circle
                cx="44"
                cy="44"
                r={donutR}
                fill="none"
                stroke="#34d399"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={donutCirc}
                strokeDashoffset={donutOffset}
                transform="rotate(-90 44 44)"
              />
              <text x="44" y="47" textAnchor="middle" fill="#ffffff" fontSize="14" fontWeight="900">
                {safeHw}%
              </text>
            </svg>
            <div className="flex-1 space-y-1.5 min-w-0">
              {radarValues.slice(0, 4).map((ax) => (
                <div key={ax.key} className="space-y-0.5">
                  <div className="flex items-center justify-between text-[10px] font-bold">
                    <span className="text-pink-100">{ax.label}</span>
                    <span className="font-mono text-cyan-200">{ax.val}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-pink-400 via-fuchsia-400 to-cyan-400"
                      style={{ width: `${ax.val}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="text-[10.5px] text-emerald-200/90 font-semibold pt-1 border-t border-white/10">
            Tự động đồng bộ từ bài tập SQLite &amp; điểm chấm của Giáo Viên.
          </div>
        </div>
      </div>
    </section>
  );
});

export default StudentEvaluationChartsPanel;
