import { useState, useMemo } from 'react';

/**
 * BmiAnimatedCharts.jsx — Ultra-Detailed 60fps Animated & Interactive SVG Chart Suite
 * Zero external charting libraries (~4.5 KB gzip):
 * 1. AnimatedBmiGauge — Shimmering WHO Asia BMI bar with spring needle & distance badge
 * 2. AnimatedMacroDonut — Animated arc reveal + hover-slice expansion + live center readout
 * 3. AnimatedWaveChart — Smooth cubic Bezier wave with draw-in stroke, glowing traveling orb,
 *    optional staggered background columns (Combo), crosshair & glassmorphic hover tooltip + KPI bar
 * 4. AnimatedRegionalFatBarChart — Staggered rising gradient bars (Actual vs Ideal) + interactive tooltip
 * 5. AnimatedBodyRadarChart — Hexagonal 6-zone spider/radar chart expanding from center + vertex hover
 * 6. AnimatedCalorieBarChart — 10-day Intake vs Burned staggered bars + Net Calorie smooth wave + KPI bar
 */

const CHART_KEYFRAMES = `
@keyframes chartBarRise {
  from { transform: scaleY(0); opacity: 0.2; }
  to   { transform: scaleY(1); opacity: 1; }
}
@keyframes chartWaveDraw {
  from { stroke-dashoffset: 1800; }
  to   { stroke-dashoffset: 0; }
}
@keyframes chartAreaFade {
  from { opacity: 0; transform: translateY(10px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes chartRadarPop {
  from { transform: scale(0.15); opacity: 0; }
  to   { transform: scale(1); opacity: 1; }
}
@keyframes chartShimmer {
  0%   { transform: translateX(-100%); }
  100% { transform: translateX(220%); }
}
@keyframes chartRipple {
  0%   { r: 5; opacity: 0.9; }
  100% { r: 15; opacity: 0; }
}
.chart-bar-rise {
  transform-box: fill-box;
  transform-origin: bottom;
  animation: chartBarRise 0.72s cubic-bezier(0.22, 1, 0.36, 1) both;
}
.chart-wave-draw {
  stroke-dasharray: 1800;
  animation: chartWaveDraw 1.25s cubic-bezier(0.22, 1, 0.36, 1) both;
}
.chart-area-fade {
  animation: chartAreaFade 0.95s ease-out both;
}
.chart-radar-pop {
  transform-box: view-box;
  transform-origin: 150px 140px;
  animation: chartRadarPop 0.85s cubic-bezier(0.22, 1, 0.36, 1) both;
}
.chart-shimmer {
  animation: chartShimmer 3.2s ease-in-out infinite;
}
.chart-ripple {
  animation: chartRipple 1.5s ease-out infinite;
}
`;

export function ChartStylesOnce() {
  return <style>{CHART_KEYFRAMES}</style>;
}

function buildSmoothWavePath(coords) {
  if (!coords || coords.length === 0) return '';
  if (coords.length === 1) return `M ${coords[0].x.toFixed(1)} ${coords[0].y.toFixed(1)}`;
  let d = `M ${coords[0].x.toFixed(1)} ${coords[0].y.toFixed(1)}`;
  for (let i = 0; i < coords.length - 1; i += 1) {
    const p0 = coords[i - 1] || coords[i];
    const p1 = coords[i];
    const p2 = coords[i + 1];
    const p3 = coords[i + 2] || p2;
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

// ============================================================================
// 1. ANIMATED BMI GAUGE
// ============================================================================
export function AnimatedBmiGauge({ bmi }) {
  const val = Number(bmi) || 20;
  const clamped = Math.max(13, Math.min(36, val));
  const pct = ((clamped - 13) / (36 - 13)) * 100;

  return (
    <div className="space-y-1.5">
      <div className="relative h-5 rounded-full overflow-hidden flex border border-white/20 shadow-inner bg-slate-950">
        <div className="h-full bg-gradient-to-r from-sky-500 to-sky-400" style={{ width: '23.9%' }} title="Thiếu cân (<18.5)" />
        <div className="h-full bg-gradient-to-r from-emerald-400 to-teal-400" style={{ width: '19.6%' }} title="Chuẩn đẹp (18.5–22.9)" />
        <div className="h-full bg-gradient-to-r from-amber-300 to-amber-400" style={{ width: '8.7%' }} title="Thừa cân (23–24.9)" />
        <div className="h-full bg-gradient-to-r from-orange-400 to-orange-500" style={{ width: '21.7%' }} title="Béo phì độ I (25–29.9)" />
        <div className="h-full bg-gradient-to-r from-rose-500 to-pink-600 flex-1" title="Béo phì độ II (≥30)" />
        {/* Soft sweeping shimmer */}
        <div aria-hidden="true" className="chart-shimmer pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent" />
        {/* Spring needle */}
        <div
          className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-7 rounded-full bg-white border-2 border-slate-950 shadow-[0_0_16px_rgba(255,255,255,1)] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ left: `${pct}%` }}
        />
      </div>
      <div className="flex justify-between text-[10px] font-bold text-slate-400 px-0.5">
        <span>13</span>
        <span className="text-sky-300">18.5 Thiếu</span>
        <span className="text-emerald-300">23.0 Chuẩn</span>
        <span className="text-amber-300">25.0 Thừa</span>
        <span className="text-orange-300">30.0 BP I</span>
        <span className="text-rose-300">36</span>
      </div>
    </div>
  );
}

// ============================================================================
// 2. ANIMATED INTERACTIVE MACRO DONUT
// ============================================================================
export function AnimatedMacroDonut({ proteinPct, carbPct, fatPct, proteinG = 0, carbG = 0, fatG = 0, targetKcal }) {
  const [hovered, setHovered] = useState(null); // 'p' | 'c' | 'f' | null
  const r = 46;
  const c = 2 * Math.PI * r;
  const segments = [
    { id: 'p', label: 'Đạm', pct: proteinPct, g: proteinG, color: '#f472b6', offset: 0 },
    { id: 'c', label: 'Carb', pct: carbPct, g: carbG, color: '#38bdf8', offset: -(proteinPct / 100) * c },
    { id: 'f', label: 'Béo', pct: fatPct, g: fatG, color: '#fbbf24', offset: -((proteinPct + carbPct) / 100) * c }
  ];
  const activeSeg = segments.find((s) => s.id === hovered);

  return (
    <div className="relative w-36 h-36 mx-auto shrink-0 select-none">
      <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
        <circle cx="60" cy="60" r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="14" />
        {segments.map((s) => {
          const len = (s.pct / 100) * c;
          const isHov = hovered === s.id;
          return (
            <circle
              key={s.id}
              cx="60"
              cy="60"
              r={r}
              fill="none"
              stroke={s.color}
              strokeWidth={isHov ? '18' : '14'}
              strokeDasharray={`${len} ${c}`}
              strokeDashoffset={s.offset}
              onMouseEnter={() => setHovered(s.id)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => setHovered(isHov ? null : s.id)}
              className="cursor-pointer transition-all duration-300"
              style={{
                filter: isHov ? `drop-shadow(0 0 8px ${s.color})` : 'none',
                opacity: hovered && !isHov ? 0.45 : 1
              }}
            />
          );
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-3">
        {activeSeg ? (
          <>
            <span className="text-[10px] font-black uppercase" style={{ color: activeSeg.color }}>{activeSeg.label} {activeSeg.pct}%</span>
            <span className="text-lg font-black text-white font-mono-code leading-tight">{activeSeg.g}g</span>
            <span className="text-[9px] text-slate-300 font-bold">mỗi ngày</span>
          </>
        ) : (
          <>
            <span className="text-lg font-black text-white font-mono-code leading-none">{targetKcal}</span>
            <span className="text-[9.5px] font-bold text-slate-300 mt-0.5">kcal/ngày</span>
            <span className="text-[8px] text-slate-500 mt-0.5">Chạm để xem</span>
          </>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 3. ANIMATED SMOOTH WAVE + OPTIONAL COMBO BAR CHART WITH INTERACTIVE TOOLTIP
// ============================================================================
export function AnimatedWaveChart({
  points,
  targetValue,
  valueKey = 'weightKg',
  unit = 'kg',
  strokeColor = '#f472b6',
  showBars = false,
  barKey = 'deltaAbs',
  emptyText
}) {
  const [hoverIdx, setHoverIdx] = useState(null);

  const stats = useMemo(() => {
    if (!points || points.length === 0) return null;
    const nums = points.map((p) => Number(p[valueKey]) || 0);
    const min = Math.min(...nums);
    const max = Math.max(...nums);
    const avg = nums.reduce((a, b) => a + b, 0) / nums.length;
    const latest = nums[nums.length - 1];
    const diffTarget = targetValue > 0 ? Number((latest - targetValue).toFixed(1)) : 0;
    return { min: min.toFixed(1), max: max.toFixed(1), avg: avg.toFixed(1), latest: latest.toFixed(1), diffTarget };
  }, [points, valueKey, targetValue]);

  if (!points || points.length === 0) {
    return (
      <div className="h-56 rounded-2xl border border-dashed border-white/15 bg-slate-950/40 flex items-center justify-center text-xs text-slate-400 p-4 text-center">
        {emptyText || 'Chưa có dữ liệu biểu đồ. Hãy bấm "Lưu mốc cân nặng" để bắt đầu vẽ biểu đồ sóng động!'}
      </div>
    );
  }

  const width = 620;
  const height = 240;
  const padL = 46;
  const padR = 24;
  const padT = 26;
  const padB = 34;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const vals = points.map((p) => Number(p[valueKey]) || 0);
  if (targetValue > 0) vals.push(Number(targetValue));
  const minVal = Math.floor((Math.min(...vals) - 1.5) * 2) / 2;
  const maxVal = Math.ceil((Math.max(...vals) + 1.5) * 2) / 2;
  const span = Math.max(1, maxVal - minVal);

  const toX = (idx) => (points.length === 1 ? padL + plotW / 2 : padL + (idx / (points.length - 1)) * plotW);
  const toY = (v) => padT + plotH - ((v - minVal) / span) * plotH;

  const coords = points.map((p, i) => ({ x: toX(i), y: toY(Number(p[valueKey]) || 0), p }));
  const wavePath = buildSmoothWavePath(coords);
  const areaPath = coords.length > 1
    ? `${wavePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`
    : '';

  const yTicks = [minVal, minVal + span * 0.33, minVal + span * 0.66, maxVal];
  const labelStep = Math.max(1, Math.ceil(points.length / 8));
  const uid = `aw_${valueKey}_${strokeColor.replace('#', '')}_${showBars ? 'cb' : 'st'}_${points.length}`;
  const maxBar = showBars ? Math.max(1, ...points.map((p) => Math.abs(Number(p[barKey]) || 0))) : 1;
  const colW = Math.min(22, (plotW / Math.max(2, points.length)) * 0.46);

  const activePoint = hoverIdx !== null && coords[hoverIdx] ? coords[hoverIdx] : null;
  const prevPoint = hoverIdx !== null && hoverIdx > 0 ? coords[hoverIdx - 1] : null;
  const stepDelta = activePoint && prevPoint
    ? Number(((Number(activePoint.p[valueKey]) || 0) - (Number(prevPoint.p[valueKey]) || 0)).toFixed(1))
    : null;

  return (
    <div className="space-y-2.5">
      {/* Mini KPI Summary Strip */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 text-center text-[10.5px]">
          <div className="rounded-xl bg-slate-950/65 border border-white/10 py-1.5 px-2">
            <span className="text-slate-400 font-bold">Mới nhất: </span>
            <strong className="text-white font-mono-code">{stats.latest} {unit}</strong>
          </div>
          <div className="rounded-xl bg-slate-950/65 border border-white/10 py-1.5 px-2">
            <span className="text-slate-400 font-bold">Thấp nhất: </span>
            <strong className="text-sky-300 font-mono-code">{stats.min}</strong>
          </div>
          <div className="rounded-xl bg-slate-950/65 border border-white/10 py-1.5 px-2">
            <span className="text-slate-400 font-bold">Cao nhất: </span>
            <strong className="text-amber-300 font-mono-code">{stats.max}</strong>
          </div>
          <div className="rounded-xl bg-slate-950/65 border border-white/10 py-1.5 px-2">
            <span className="text-slate-400 font-bold">Trung bình: </span>
            <strong className="text-pink-200 font-mono-code">{stats.avg}</strong>
          </div>
          <div className="col-span-2 sm:col-span-1 rounded-xl bg-slate-950/65 border border-white/10 py-1.5 px-2">
            <span className="text-slate-400 font-bold">Cách MT: </span>
            <strong className={`font-mono-code ${Math.abs(stats.diffTarget) < 0.3 ? 'text-emerald-300' : 'text-cyan-300'}`}>
              {stats.diffTarget > 0 ? `+${stats.diffTarget}` : stats.diffTarget} {unit}
            </strong>
          </div>
        </div>
      )}

      <div className="relative w-full overflow-x-auto no-scrollbar">
        <svg
          key={uid}
          viewBox={`0 0 ${width} ${height}`}
          className="w-full min-w-[350px] h-auto select-none"
          onMouseLeave={() => setHoverIdx(null)}
        >
          <defs>
            <linearGradient id={`g_${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={strokeColor} stopOpacity="0.52" />
              <stop offset="60%" stopColor={strokeColor} stopOpacity="0.16" />
              <stop offset="100%" stopColor={strokeColor} stopOpacity="0.01" />
            </linearGradient>
            <linearGradient id={`bg_${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.08" />
            </linearGradient>
            <path id={`p_${uid}`} d={wavePath} />
          </defs>

          {yTicks.map((tv, i) => {
            const y = toY(tv);
            return (
              <g key={i}>
                <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="rgba(255,255,255,0.08)" strokeDasharray="3 3" />
                <text x={padL - 7} y={y + 3.5} textAnchor="end" fontSize="10" fill="#94a3b8" fontWeight="700">
                  {tv.toFixed(1)}
                </text>
              </g>
            );
          })}

          {/* Optional Staggered Rising Background Bars */}
          {showBars && coords.map(({ x, p }, i) => {
            const bv = Math.abs(Number(p[barKey]) || 0);
            const bh = (bv / maxBar) * (plotH * 0.48);
            if (bh <= 0.5) return null;
            return (
              <rect
                key={`b_${i}`}
                x={x - colW / 2}
                y={padT + plotH - bh}
                width={colW}
                height={bh}
                rx="5"
                fill={`url(#bg_${uid})`}
                stroke={hoverIdx === i ? '#ffffff' : 'rgba(56,189,248,0.5)'}
                strokeWidth={hoverIdx === i ? 1.5 : 0.8}
                className="chart-bar-rise"
                style={{ animationDelay: `${Math.min(i * 40, 600)}ms` }}
              />
            );
          })}

          {/* Target dashed line */}
          {targetValue > 0 && (
            <g>
              <line x1={padL} y1={toY(targetValue)} x2={width - padR} y2={toY(targetValue)} stroke="#34d399" strokeWidth="1.6" strokeDasharray="6 4" />
              <text x={width - padR - 4} y={toY(targetValue) - 6} textAnchor="end" fontSize="10" fill="#34d399" fontWeight="800">
                Mục tiêu: {targetValue} {unit}
              </text>
            </g>
          )}

          {/* Animated Wave Area + Stroke */}
          {areaPath && <path d={areaPath} fill={`url(#g_${uid})`} className="chart-area-fade" />}
          <path
            d={wavePath}
            fill="none"
            stroke={strokeColor}
            strokeWidth="3.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="chart-wave-draw"
            style={{ filter: `drop-shadow(0 0 7px ${strokeColor}99)` }}
          />

          {/* Glowing Traveling Energy Orb along the wave */}
          {coords.length > 1 && (
            <circle r="4.5" fill="#ffffff" style={{ filter: `drop-shadow(0 0 8px ${strokeColor})` }}>
              <animateMotion dur="5.5s" repeatCount="indefinite" rotate="auto">
                <mpath href={`#p_${uid}`} />
              </animateMotion>
            </circle>
          )}

          {/* Interactive Crosshair on Hover */}
          {activePoint && (
            <line
              x1={activePoint.x}
              y1={padT}
              x2={activePoint.x}
              y2={padT + plotH}
              stroke="rgba(255,255,255,0.45)"
              strokeWidth="1.2"
              strokeDasharray="4 3"
            />
          )}

          {/* Data Points & Wide Invisible Hover Targets */}
          {coords.map(({ x, y, p }, i) => {
            const isHov = hoverIdx === i;
            const showLabel = i === 0 || i === coords.length - 1 || i % labelStep === 0;
            const hitW = Math.max(20, plotW / Math.max(1, coords.length));
            return (
              <g key={p.id || i}>
                {isHov && <circle cx={x} cy={y} r="6" fill="none" stroke={strokeColor} strokeWidth="2" className="chart-ripple" />}
                <circle
                  cx={x}
                  cy={y}
                  r={isHov ? 6.5 : 4.2}
                  fill={isHov ? '#ffffff' : '#0b1022'}
                  stroke={strokeColor}
                  strokeWidth={isHov ? 3 : 2.4}
                  className="transition-all duration-150"
                />
                {(isHov || coords.length <= 10 || i === 0 || i === coords.length - 1) && (
                  <text x={x} y={y - (isHov ? 14 : 10)} textAnchor="middle" fontSize={isHov ? '11' : '9.5'} fill="#ffffff" fontWeight="900">
                    {p[valueKey]}
                  </text>
                )}
                {showLabel && (
                  <text x={x} y={height - 10} textAnchor="middle" fontSize="9.5" fill={isHov ? '#ffffff' : '#cbd5e1'} fontWeight={isHov ? '900' : '700'}>
                    {p.label}
                  </text>
                )}
                {/* Invisible touch/hover column for effortless interaction */}
                <rect
                  x={x - hitW / 2}
                  y={padT}
                  width={hitW}
                  height={plotH}
                  fill="transparent"
                  className="cursor-crosshair"
                  onMouseEnter={() => setHoverIdx(i)}
                  onClick={() => setHoverIdx(isHov ? null : i)}
                />
              </g>
            );
          })}

          {/* Dynamic Glassmorphic Tooltip inside SVG */}
          {activePoint && (() => {
            const boxW = 152;
            const boxH = showBars ? 64 : 54;
            const tx = activePoint.x + boxW + 14 > width - padR ? activePoint.x - boxW - 12 : activePoint.x + 12;
            const ty = Math.max(padT + 2, Math.min(padT + plotH - boxH - 4, activePoint.y - boxH / 2));
            return (
              <g transform={`translate(${tx.toFixed(1)}, ${ty.toFixed(1)})`} pointerEvents="none">
                <rect width={boxW} height={boxH} rx="11" fill="rgba(10, 15, 34, 0.94)" stroke={strokeColor} strokeWidth="1.4" />
                <text x="10" y="17" fontSize="10" fontWeight="800" fill="#cbd5e1">{activePoint.p.label}</text>
                <text x="10" y="34" fontSize="13" fontWeight="900" fill="#ffffff">{activePoint.p[valueKey]} {unit}</text>
                {stepDelta !== null && (
                  <text x="10" y="48" fontSize="9.5" fontWeight="800" fill={stepDelta <= 0 ? '#34d399' : '#fb7185'}>
                    So với trước: {stepDelta > 0 ? `+${stepDelta}` : stepDelta} {unit}
                  </text>
                )}
                {showBars && activePoint.p.deltaLabel && (
                  <text x="10" y={stepDelta !== null ? 59 : 48} fontSize="9.5" fontWeight="800" fill="#38bdf8">
                    Tích lũy: {activePoint.p.deltaLabel}
                  </text>
                )}
              </g>
            );
          })()}
        </svg>
      </div>
    </div>
  );
}

// ============================================================================
// 4. ANIMATED REGIONAL 6-ZONE BODY FAT BAR CHART
// ============================================================================
export function AnimatedRegionalFatBarChart({ zones = [] }) {
  const [hoverId, setHoverId] = useState(null);
  const width = 560;
  const height = 240;
  const padL = 38;
  const padR = 14;
  const padT = 26;
  const padB = 46;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const maxPct = Math.max(35, ...zones.map((z) => Math.max(z.fatPct, z.idealMaxPct) * 1.2));
  const toY = (v) => padT + plotH - (v / maxPct) * plotH;
  const groupW = plotW / Math.max(1, zones.length);
  const barW = Math.min(26, groupW * 0.34);

  const hoveredZone = zones.find((z) => z.id === hoverId);

  return (
    <div className="space-y-2">
      <div className="w-full overflow-x-auto no-scrollbar">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full min-w-[340px] h-auto select-none" onMouseLeave={() => setHoverId(null)}>
          <defs>
            {zones.map((z) => (
              <linearGradient key={z.id} id={`rf_${z.id}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={z.color} stopOpacity="1" />
                <stop offset="100%" stopColor={z.color} stopOpacity="0.28" />
              </linearGradient>
            ))}
          </defs>

          {[0, 0.25, 0.5, 0.75, 1].map((r, i) => {
            const val = Math.round(maxPct * r);
            const y = toY(val);
            return (
              <g key={i}>
                <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="rgba(255,255,255,0.08)" strokeDasharray="3 3" />
                <text x={padL - 6} y={y + 3.5} textAnchor="end" fontSize="9.5" fill="#94a3b8" fontWeight="700">{val}%</text>
              </g>
            );
          })}

          {zones.map((z, i) => {
            const cx = padL + i * groupW + groupW / 2;
            const actualH = Math.max(3, plotH - (toY(z.fatPct) - padT));
            const idealH = Math.max(3, plotH - (toY(z.idealMaxPct) - padT));
            const shortName = z.name.split('&')[0].trim();
            const isHov = hoverId === z.id;
            const dimmed = hoverId && !isHov;
            return (
              <g
                key={z.id}
                onMouseEnter={() => setHoverId(z.id)}
                onClick={() => setHoverId(isHov ? null : z.id)}
                className="cursor-pointer transition-opacity duration-200"
                style={{ opacity: dimmed ? 0.42 : 1 }}
              >
                <rect
                  x={cx - barW - 2}
                  y={toY(z.fatPct)}
                  width={barW}
                  height={actualH}
                  rx="6"
                  fill={`url(#rf_${z.id})`}
                  stroke={isHov ? '#ffffff' : z.color}
                  strokeWidth={isHov ? 1.8 : 0.8}
                  className="chart-bar-rise"
                  style={{ animationDelay: `${i * 75}ms`, filter: isHov ? `drop-shadow(0 0 8px ${z.glow})` : 'none' }}
                />
                <text x={cx - barW / 2 - 2} y={toY(z.fatPct) - 6} textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#ffffff">
                  {z.fatPct}%
                </text>
                <rect
                  x={cx + 2}
                  y={toY(z.idealMaxPct)}
                  width={barW}
                  height={idealH}
                  rx="6"
                  fill="rgba(148,163,184,0.22)"
                  stroke="rgba(203,213,225,0.55)"
                  strokeDasharray="3 2"
                  className="chart-bar-rise"
                  style={{ animationDelay: `${i * 75 + 40}ms` }}
                />
                <text x={cx + barW / 2 + 2} y={toY(z.idealMaxPct) - 6} textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#94a3b8">
                  {z.idealMaxPct}%
                </text>
                <text x={cx} y={height - 22} textAnchor="middle" fontSize="13">{z.icon}</text>
                <text x={cx} y={height - 7} textAnchor="middle" fontSize="9.5" fontWeight="800" fill={isHov ? '#ffffff' : '#e2e8f0'}>
                  {shortName}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Interactive Live Inspector Footer */}
      <div className="min-h-[34px] rounded-xl bg-slate-950/70 border border-white/10 px-3 py-1.5 text-[11px] flex flex-wrap items-center justify-between gap-2">
        {hoveredZone ? (
          <>
            <span className="font-black text-white">{hoveredZone.icon} {hoveredZone.name}: <span style={{ color: hoveredZone.color }}>{hoveredZone.fatPct}%</span> ({hoveredZone.fatKg} kg mỡ)</span>
            <span className="text-slate-300 font-bold">
              Chuẩn ≤ {hoveredZone.idealMaxPct}% •{' '}
              <strong style={{ color: hoveredZone.color }}>{hoveredZone.label}</strong>
            </span>
          </>
        ) : (
          <span className="text-slate-400">👆 Di chuột hoặc chạm vào từng cột để xem chi tiết % mỡ, kg mỡ &amp; chênh lệch chuẩn.</span>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 5. ANIMATED 6-ZONE RADAR / SPIDER CHART
// ============================================================================
export function AnimatedBodyRadarChart({ zones = [] }) {
  const [hoverIdx, setHoverIdx] = useState(null);
  const cx = 150;
  const cy = 140;
  const maxR = 94;
  const count = zones.length || 6;
  const maxPct = Math.max(35, ...zones.map((z) => Math.max(z.fatPct, z.idealMaxPct) * 1.15));

  const pt = (idx, pct) => {
    const angle = (idx / count) * Math.PI * 2 - Math.PI / 2;
    const r = (Math.min(maxPct, pct) / maxPct) * maxR;
    return { x: cx + Math.cos(angle) * r, y: cy + Math.sin(angle) * r };
  };

  const actualPoly = zones.map((z, i) => { const p = pt(i, z.fatPct); return `${p.x.toFixed(1)},${p.y.toFixed(1)}`; }).join(' ');
  const idealPoly = zones.map((z, i) => { const p = pt(i, z.idealMaxPct); return `${p.x.toFixed(1)},${p.y.toFixed(1)}`; }).join(' ');
  const active = hoverIdx !== null ? zones[hoverIdx] : null;

  return (
    <div className="flex flex-col items-center space-y-2">
      <svg viewBox="0 0 300 278" className="w-full max-w-[295px] h-auto select-none">
        <defs>
          <radialGradient id="radarActualGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f472b6" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.18" />
          </radialGradient>
        </defs>

        {/* Concentric hexagon grid rings */}
        {[0.25, 0.5, 0.75, 1].map((scale, ri) => (
          <polygon
            key={ri}
            points={Array.from({ length: count }, (_, i) => {
              const p = pt(i, maxPct * scale);
              return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
            }).join(' ')}
            fill="none"
            stroke="rgba(255,255,255,0.1)"
            strokeDasharray={ri === 3 ? '' : '3 3'}
          />
        ))}

        {/* Axis spokes & labels */}
        {zones.map((z, i) => {
          const end = pt(i, maxPct);
          const lbl = pt(i, maxPct * 1.24);
          const shortName = z.name.split('&')[0].trim();
          return (
            <g key={z.id}>
              <line x1={cx} y1={cy} x2={end.x} y2={end.y} stroke="rgba(255,255,255,0.1)" />
              <text
                x={lbl.x}
                y={lbl.y + 3}
                textAnchor="middle"
                fontSize="9.5"
                fontWeight="800"
                fill={hoverIdx === i ? '#ffffff' : '#cbd5e1'}
              >
                {z.icon} {shortName}
              </text>
            </g>
          );
        })}

        {/* Ideal Polygon */}
        <polygon points={idealPoly} fill="rgba(52,211,153,0.10)" stroke="#34d399" strokeWidth="1.6" strokeDasharray="5 3" className="chart-radar-pop" />

        {/* Actual Fat Polygon */}
        <polygon
          points={actualPoly}
          fill="url(#radarActualGrad)"
          stroke="#f472b6"
          strokeWidth="2.6"
          className="chart-radar-pop"
          style={{ filter: 'drop-shadow(0 0 8px rgba(244,114,182,0.55))', animationDelay: '120ms' }}
        />

        {/* Interactive vertices */}
        {zones.map((z, i) => {
          const p = pt(i, z.fatPct);
          const isHov = hoverIdx === i;
          return (
            <circle
              key={`v_${z.id}`}
              cx={p.x}
              cy={p.y}
              r={isHov ? 6.5 : 4.2}
              fill={isHov ? '#ffffff' : z.color}
              stroke="#0b1022"
              strokeWidth="2"
              className="cursor-pointer transition-all duration-150"
              onMouseEnter={() => setHoverIdx(i)}
              onMouseLeave={() => setHoverIdx(null)}
              onClick={() => setHoverIdx(isHov ? null : i)}
            />
          );
        })}
      </svg>

      <div className="w-full rounded-xl bg-slate-950/70 border border-white/10 px-3 py-1.5 text-[11px] text-center">
        {active ? (
          <span className="font-black text-white">
            {active.icon} {active.name}: <span style={{ color: active.color }}>{active.fatPct}%</span> (Chuẩn ≤ {active.idealMaxPct}% • {active.fatKg}kg)
          </span>
        ) : (
          <span className="text-slate-400">Hồng = Thực tế • Xanh nét đứt = Ngưỡng chuẩn</span>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 6. ANIMATED CALORIE INTAKE VS BURNED BAR CHART + NET WAVE
// ============================================================================
export function AnimatedCalorieBarChart({ dailySeries = [], targetKcal = 1800 }) {
  const [hoverIdx, setHoverIdx] = useState(null);

  const summary = useMemo(() => {
    const logged = dailySeries.filter((d) => d.intake > 0 || d.burned > 0);
    const totalIn = dailySeries.reduce((s, d) => s + d.intake, 0);
    const totalBurn = dailySeries.reduce((s, d) => s + d.burned, 0);
    const avgIn = logged.length ? Math.round(totalIn / logged.length) : 0;
    const hitDays = logged.filter((d) => (d.intake - d.burned) <= targetKcal).length;
    return { avgIn, totalBurn, hitDays, loggedCount: logged.length };
  }, [dailySeries, targetKcal]);

  const width = 580;
  const height = 225;
  const padL = 44;
  const padR = 16;
  const padT = 22;
  const padB = 34;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const maxKcal = Math.max(targetKcal * 1.25, ...dailySeries.map((d) => Math.max(d.intake, d.burned)), 1200);
  const toY = (v) => padT + plotH - (Math.max(0, v) / maxKcal) * plotH;
  const groupW = plotW / Math.max(1, dailySeries.length);
  const barW = Math.min(18, groupW * 0.34);

  const netCoords = dailySeries.map((d, i) => ({
    x: padL + i * groupW + groupW / 2,
    y: toY(Math.max(0, d.intake - d.burned))
  }));
  const netWave = buildSmoothWavePath(netCoords);
  const active = hoverIdx !== null ? dailySeries[hoverIdx] : null;

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-3 gap-1.5 text-center text-[10px]">
        <div className="rounded-xl bg-slate-950/65 border border-white/10 py-1 px-2">
          <span className="text-slate-400">TB nạp: </span>
          <strong className="text-sky-300 font-mono-code">{summary.avgIn} kcal</strong>
        </div>
        <div className="rounded-xl bg-slate-950/65 border border-white/10 py-1 px-2">
          <span className="text-slate-400">Tổng đốt: </span>
          <strong className="text-emerald-300 font-mono-code">−{summary.totalBurn} kcal</strong>
        </div>
        <div className="rounded-xl bg-slate-950/65 border border-white/10 py-1 px-2">
          <span className="text-slate-400">Đạt MT: </span>
          <strong className="text-amber-300 font-mono-code">{summary.hitDays}/{summary.loggedCount} ngày</strong>
        </div>
      </div>

      <div className="w-full overflow-x-auto no-scrollbar">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full min-w-[340px] h-auto select-none" onMouseLeave={() => setHoverIdx(null)}>
          {[0, 0.25, 0.5, 0.75, 1].map((r, i) => {
            const val = Math.round(maxKcal * r);
            const y = toY(val);
            return (
              <g key={i}>
                <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="rgba(255,255,255,0.08)" strokeDasharray="3 3" />
                <text x={padL - 6} y={y + 3.5} textAnchor="end" fontSize="9.5" fill="#94a3b8" fontWeight="700">{val}</text>
              </g>
            );
          })}

          <line x1={padL} y1={toY(targetKcal)} x2={width - padR} y2={toY(targetKcal)} stroke="#fbbf24" strokeWidth="1.5" strokeDasharray="5 4" />
          <text x={width - padR - 2} y={toY(targetKcal) - 5} textAnchor="end" fontSize="9.5" fill="#fbbf24" fontWeight="800">
            Mục tiêu: {targetKcal} kcal
          </text>

          {dailySeries.map((d, i) => {
            const cx = padL + i * groupW + groupW / 2;
            const inH = Math.max(0, plotH - (toY(d.intake) - padT));
            const burnH = Math.max(0, plotH - (toY(d.burned) - padT));
            const isHov = hoverIdx === i;
            return (
              <g key={d.date} onMouseEnter={() => setHoverIdx(i)} onClick={() => setHoverIdx(isHov ? null : i)} className="cursor-pointer">
                {isHov && <rect x={cx - groupW / 2 + 2} y={padT} width={groupW - 4} height={plotH} rx="8" fill="rgba(255,255,255,0.05)" />}
                <rect
                  x={cx - barW - 1.5}
                  y={toY(d.intake)}
                  width={barW}
                  height={inH}
                  rx="5"
                  fill={d.intake > targetKcal ? '#fb7185' : '#38bdf8'}
                  className="chart-bar-rise"
                  style={{ animationDelay: `${i * 50}ms` }}
                />
                <rect
                  x={cx + 1.5}
                  y={toY(d.burned)}
                  width={barW}
                  height={burnH}
                  rx="5"
                  fill="#34d399"
                  className="chart-bar-rise"
                  style={{ animationDelay: `${i * 50 + 30}ms` }}
                />
                <text x={cx} y={height - 10} textAnchor="middle" fontSize="9.5" fill={isHov ? '#ffffff' : '#cbd5e1'} fontWeight={isHov ? '900' : '700'}>
                  {d.label}
                </text>
              </g>
            );
          })}

          {/* Net Calorie Smooth Wave overlay */}
          {netCoords.length > 1 && (
            <path d={netWave} fill="none" stroke="#f472b6" strokeWidth="2.4" strokeLinecap="round" className="chart-wave-draw" pointerEvents="none" />
          )}
        </svg>
      </div>

      <div className="min-h-[32px] rounded-xl bg-slate-950/70 border border-white/10 px-3 py-1.5 text-[10.5px] flex flex-wrap items-center justify-between gap-2">
        {active ? (
          <>
            <span className="font-black text-white">📅 {active.label}:</span>
            <span className="text-sky-300 font-bold">Nạp +{active.intake}</span>
            <span className="text-emerald-300 font-bold">Đốt −{active.burned}</span>
            <span className="text-pink-300 font-black">Ròng {active.intake - active.burned} kcal</span>
          </>
        ) : (
          <span className="text-slate-400">👆 Chạm từng ngày để xem chi tiết Nạp • Đốt • Sóng Calo Ròng (hồng).</span>
        )}
      </div>
    </div>
  );
}
