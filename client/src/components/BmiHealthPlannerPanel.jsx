import { useState, useEffect, useMemo, useRef } from 'react';
import {
  Scale,
  Flame,
  TrendingDown,
  History,
  Plus,
  Trash2,
  Download,
  RefreshCw,
  Droplets,
  Target,
  Activity,
  Utensils,
  Dumbbell,
  HeartPulse,
  CheckCircle2,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Ruler
} from 'lucide-react';
import {
  ACTIVITY_LEVELS,
  WEIGHT_GOALS,
  MACRO_PRESETS,
  VIET_FOOD_LIBRARY,
  EXERCISE_LIBRARY,
  getBmiState,
  saveBmiProfile,
  addBmiCheckIn,
  deleteBmiCheckIn,
  addMealLog,
  deleteMealLog,
  addExerciseLog,
  deleteExerciseLog,
  subscribeBmiUpdates,
  computeBmiMetrics,
  computeRegionalBodyFat
} from '../services/bmiHealthService.js';
import BodyFatMapSvg from './BodyFatMapSvg.jsx';
import { syncCloudVaultNow, getCloudSyncStatus } from '../services/userStateVault.js';
import { getTodayDateStr } from '../services/learningProgressHub.js';

const MEAL_TYPE_LABELS = {
  breakfast: { label: 'Sáng', icon: '🌅' },
  lunch: { label: 'Trưa', icon: '☀️' },
  dinner: { label: 'Tối', icon: '🌙' },
  snack: { label: 'Phụ', icon: '🍓' }
};

function shortDateLabel(isoDate) {
  if (!isoDate || isoDate.length < 10) return isoDate || '';
  return `${isoDate.slice(8, 10)}/${isoDate.slice(5, 7)}`;
}

// ============================================================================
// SVG CHART 1: BMI ASIA SCALE GAUGE
// ============================================================================
function BmiGaugeBar({ bmi }) {
  const clamped = Math.max(13, Math.min(36, Number(bmi) || 20));
  const pct = ((clamped - 13) / (36 - 13)) * 100;
  return (
    <div className="space-y-1.5">
      <div className="relative h-4 rounded-full overflow-hidden flex border border-white/15 shadow-inner">
        <div className="h-full bg-sky-400" style={{ width: '23.9%' }} title="Thiếu cân (<18.5)" />
        <div className="h-full bg-emerald-400" style={{ width: '19.6%' }} title="Bình thường (18.5–22.9)" />
        <div className="h-full bg-amber-400" style={{ width: '8.7%' }} title="Thừa cân (23–24.9)" />
        <div className="h-full bg-orange-500" style={{ width: '21.7%' }} title="Béo phì độ I (25–29.9)" />
        <div className="h-full bg-rose-500 flex-1" title="Béo phì độ II (≥30)" />
        <div
          className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-6 rounded-full bg-white border-2 border-slate-950 shadow-[0_0_12px_rgba(255,255,255,0.95)] transition-all duration-300"
          style={{ left: `${pct}%` }}
        />
      </div>
      <div className="flex justify-between text-[10px] font-bold text-slate-400 px-0.5">
        <span>13</span>
        <span className="text-sky-300">18.5</span>
        <span className="text-emerald-300">23.0</span>
        <span className="text-amber-300">25.0</span>
        <span className="text-orange-300">30.0</span>
        <span className="text-rose-300">36</span>
      </div>
    </div>
  );
}

// ============================================================================
// SVG CHART 2: MACRO DONUT CHART
// ============================================================================
function MacroDonutChart({ proteinPct, carbPct, fatPct, targetKcal }) {
  const r = 46;
  const c = 2 * Math.PI * r;
  const pLen = (proteinPct / 100) * c;
  const cbLen = (carbPct / 100) * c;
  const fLen = (fatPct / 100) * c;
  return (
    <div className="relative w-32 h-32 mx-auto shrink-0">
      <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
        <circle cx="60" cy="60" r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="14" />
        <circle cx="60" cy="60" r={r} fill="none" stroke="#f472b6" strokeWidth="14" strokeDasharray={`${pLen} ${c}`} strokeDashoffset={0} strokeLinecap="butt" />
        <circle cx="60" cy="60" r={r} fill="none" stroke="#38bdf8" strokeWidth="14" strokeDasharray={`${cbLen} ${c}`} strokeDashoffset={-pLen} strokeLinecap="butt" />
        <circle cx="60" cy="60" r={r} fill="none" stroke="#fbbf24" strokeWidth="14" strokeDasharray={`${fLen} ${c}`} strokeDashoffset={-(pLen + cbLen)} strokeLinecap="butt" />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
        <span className="text-base font-black text-white font-mono-code leading-none">{targetKcal}</span>
        <span className="text-[9px] font-bold text-slate-300 mt-0.5">kcal/ngày</span>
      </div>
    </div>
  );
}

// ============================================================================
// HELPER: BUILD SMOOTH CUBIC BEZIER WAVE PATH (CATMULL-ROM -> BEZIER)
// ============================================================================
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
// SVG CHART 3: SMOOTH WAVE AREA CHART (WEIGHT / BMI / BODY FAT / WAIST)
// ============================================================================
function SmoothWaveChart({ points, targetValue, valueKey = 'weightKg', unit = 'kg', strokeColor = '#f472b6', showBars = false, barKey = 'deltaAbs', emptyText }) {
  if (!points || points.length === 0) {
    return (
      <div className="h-52 rounded-2xl border border-dashed border-white/15 bg-slate-950/40 flex items-center justify-center text-xs text-slate-400 p-4 text-center">
        {emptyText || 'Chưa có dữ liệu biểu đồ. Hãy bấm "Lưu mốc cân nặng" để bắt đầu vẽ biểu đồ sóng!'}
      </div>
    );
  }

  const width = 600;
  const height = 225;
  const padL = 44;
  const padR = 22;
  const padT = 24;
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
  const gradId = `wave_${valueKey}_${strokeColor.replace('#', '')}_${showBars ? 'cb' : 'st'}`;
  const maxBar = showBars ? Math.max(1, ...points.map((p) => Math.abs(Number(p[barKey]) || 0))) : 1;
  const colW = Math.min(20, (plotW / Math.max(2, points.length)) * 0.45);

  return (
    <div className="w-full overflow-x-auto no-scrollbar">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full min-w-[340px] h-auto select-none">
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={strokeColor} stopOpacity="0.48" />
            <stop offset="65%" stopColor={strokeColor} stopOpacity="0.14" />
            <stop offset="100%" stopColor={strokeColor} stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {yTicks.map((tv, i) => {
          const y = toY(tv);
          return (
            <g key={i}>
              <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="rgba(255,255,255,0.08)" strokeDasharray="3 3" />
              <text x={padL - 6} y={y + 3.5} textAnchor="end" fontSize="10" fill="#94a3b8" fontWeight="700">
                {tv.toFixed(1)}
              </text>
            </g>
          );
        })}

        {/* Optional Background Columns (Combo Wave + Bar Chart) */}
        {showBars && coords.map(({ x, p }, i) => {
          const bv = Math.abs(Number(p[barKey]) || 0);
          const bh = (bv / maxBar) * (plotH * 0.45);
          if (bh <= 0.5) return null;
          return (
            <rect
              key={`bar_${i}`}
              x={x - colW / 2}
              y={padT + plotH - bh}
              width={colW}
              height={bh}
              rx="4"
              fill="rgba(56,189,248,0.28)"
              stroke="rgba(56,189,248,0.55)"
              strokeWidth="1"
            >
              <title>{`${p.label}: thay đổi ${p.deltaLabel || bv}`}</title>
            </rect>
          );
        })}

        {targetValue > 0 && (
          <g>
            <line
              x1={padL}
              y1={toY(targetValue)}
              x2={width - padR}
              y2={toY(targetValue)}
              stroke="#34d399"
              strokeWidth="1.6"
              strokeDasharray="6 4"
            />
            <text x={width - padR - 4} y={toY(targetValue) - 6} textAnchor="end" fontSize="10" fill="#34d399" fontWeight="800">
              Mục tiêu: {targetValue} {unit}
            </text>
          </g>
        )}

        {areaPath && <path d={areaPath} fill={`url(#${gradId})`} />}
        <path
          d={wavePath}
          fill="none"
          stroke={strokeColor}
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ filter: `drop-shadow(0 0 6px ${strokeColor}88)` }}
        />

        {coords.map(({ x, y, p }, i) => {
          const showLabel = i === 0 || i === coords.length - 1 || i % labelStep === 0;
          return (
            <g key={p.id || i}>
              <circle cx={x} cy={y} r="4.8" fill="#0b1022" stroke={strokeColor} strokeWidth="2.6">
                <title>{`${p.label}: ${p[valueKey]} ${unit}`}</title>
              </circle>
              {(coords.length <= 12 || i === coords.length - 1 || i === 0) && (
                <text x={x} y={y - 10} textAnchor="middle" fontSize="9.5" fill="#ffffff" fontWeight="800">
                  {p[valueKey]}
                </text>
              )}
              {showLabel && (
                <text x={x} y={height - 10} textAnchor="middle" fontSize="9.5" fill="#cbd5e1" fontWeight="700">
                  {p.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

// ============================================================================
// SVG CHART 3B: REGIONAL 6-ZONE BODY FAT COLUMN BAR CHART
// ============================================================================
function RegionalFatBarChart({ zones = [] }) {
  const width = 600;
  const height = 215;
  const padL = 40;
  const padR = 16;
  const padT = 22;
  const padB = 42;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const maxPct = Math.max(35, ...zones.map((z) => Math.max(z.fatPct, z.idealMaxPct) * 1.18));
  const toY = (v) => padT + plotH - (v / maxPct) * plotH;
  const groupW = plotW / Math.max(1, zones.length);
  const barW = Math.min(26, groupW * 0.34);

  return (
    <div className="w-full overflow-x-auto no-scrollbar">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full min-w-[360px] h-auto select-none">
        {[0, 0.25, 0.5, 0.75, 1].map((r, i) => {
          const val = Math.round(maxPct * r);
          const y = toY(val);
          return (
            <g key={i}>
              <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="rgba(255,255,255,0.08)" strokeDasharray="3 3" />
              <text x={padL - 6} y={y + 3.5} textAnchor="end" fontSize="9.5" fill="#94a3b8" fontWeight="700">
                {val}%
              </text>
            </g>
          );
        })}

        {zones.map((z, i) => {
          const cx = padL + i * groupW + groupW / 2;
          const actualH = Math.max(2, plotH - (toY(z.fatPct) - padT));
          const idealH = Math.max(2, plotH - (toY(z.idealMaxPct) - padT));
          const shortName = z.name.split('&')[0].trim();
          return (
            <g key={z.id}>
              {/* Actual Fat % Bar */}
              <rect x={cx - barW - 2} y={toY(z.fatPct)} width={barW} height={actualH} rx="6" fill={z.color} style={{ filter: `drop-shadow(0 0 5px ${z.glow})` }}>
                <title>{`${z.name} — Thực tế: ${z.fatPct}% (${z.fatKg}kg)`}</title>
              </rect>
              <text x={cx - barW / 2 - 2} y={toY(z.fatPct) - 5} textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#ffffff">
                {z.fatPct}%
              </text>
              {/* Ideal Max Bar */}
              <rect x={cx + 2} y={toY(z.idealMaxPct)} width={barW} height={idealH} rx="6" fill="rgba(148,163,184,0.28)" stroke="rgba(203,213,225,0.5)" strokeDasharray="3 2">
                <title>{`${z.name} — Ngưỡng chuẩn tối đa: ${z.idealMaxPct}%`}</title>
              </rect>
              <text x={cx + barW / 2 + 2} y={toY(z.idealMaxPct) - 5} textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#94a3b8">
                {z.idealMaxPct}%
              </text>
              <text x={cx} y={height - 20} textAnchor="middle" fontSize="12">{z.icon}</text>
              <text x={cx} y={height - 6} textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#e2e8f0">
                {shortName}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

// ============================================================================
// SVG CHART 4: CALORIE INTAKE VS BURNED BAR CHART (LAST 10 DAYS)
// ============================================================================
function CalorieBarChart({ dailySeries, targetKcal }) {
  const width = 580;
  const height = 200;
  const padL = 44;
  const padR = 16;
  const padT = 18;
  const padB = 34;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const maxKcal = Math.max(
    targetKcal * 1.2,
    ...dailySeries.map((d) => Math.max(d.intake, d.burned)),
    1200
  );
  const toY = (v) => padT + plotH - (v / maxKcal) * plotH;
  const groupW = plotW / dailySeries.length;
  const barW = Math.min(18, groupW * 0.36);

  return (
    <div className="w-full overflow-x-auto no-scrollbar">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full min-w-[340px] h-auto select-none">
        {[0, 0.25, 0.5, 0.75, 1].map((r, i) => {
          const val = Math.round(maxKcal * r);
          const y = toY(val);
          return (
            <g key={i}>
              <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="rgba(255,255,255,0.08)" strokeDasharray="3 3" />
              <text x={padL - 6} y={y + 3.5} textAnchor="end" fontSize="9.5" fill="#94a3b8" fontWeight="700">
                {val}
              </text>
            </g>
          );
        })}

        <line
          x1={padL}
          y1={toY(targetKcal)}
          x2={width - padR}
          y2={toY(targetKcal)}
          stroke="#fbbf24"
          strokeWidth="1.5"
          strokeDasharray="5 4"
        />
        <text x={width - padR - 2} y={toY(targetKcal) - 4} textAnchor="end" fontSize="9.5" fill="#fbbf24" fontWeight="800">
          Mục tiêu: {targetKcal} kcal
        </text>

        {dailySeries.map((d, i) => {
          const cx = padL + i * groupW + groupW / 2;
          const inH = Math.max(0, plotH - (toY(d.intake) - padT));
          const burnH = Math.max(0, plotH - (toY(d.burned) - padT));
          return (
            <g key={d.date}>
              <rect
                x={cx - barW - 1.5}
                y={toY(d.intake)}
                width={barW}
                height={inH}
                rx="4"
                fill={d.intake > targetKcal ? '#fb7185' : '#38bdf8'}
              >
                <title>{`${d.label} — Nạp vào: ${d.intake} kcal`}</title>
              </rect>
              <rect
                x={cx + 1.5}
                y={toY(d.burned)}
                width={barW}
                height={burnH}
                rx="4"
                fill="#34d399"
              >
                <title>{`${d.label} — Đốt cháy: ${d.burned} kcal`}</title>
              </rect>
              <text x={cx} y={height - 10} textAnchor="middle" fontSize="9.5" fill="#cbd5e1" fontWeight="700">
                {d.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

// ============================================================================
// MAIN PANEL COMPONENT
// ============================================================================
export default function BmiHealthPlannerPanel({ addToast }) {
  const [state, setState] = useState(() => getBmiState());
  const [subTab, setSubTab] = useState('overview'); // overview | diary | charts | history
  const [syncStatus, setSyncStatus] = useState(() => getCloudSyncStatus());
  const [isSyncing, setIsSyncing] = useState(false);

  // Check-in note & date
  const [checkInDate, setCheckInDate] = useState(() => getTodayDateStr());
  const [checkInNote, setCheckInNote] = useState('');

  // Diary date & quick add forms
  const [diaryDate, setDiaryDate] = useState(() => getTodayDateStr());
  const [mealType, setMealType] = useState('lunch');
  const [mealName, setMealName] = useState('');
  const [mealKcal, setMealKcal] = useState('');
  const [mealProtein, setMealProtein] = useState('');
  const [mealCarb, setMealCarb] = useState('');
  const [mealFat, setMealFat] = useState('');
  const [foodSearch, setFoodSearch] = useState('');

  const [exName, setExName] = useState('');
  const [exMinutes, setExMinutes] = useState('30');
  const [exKcal, setExKcal] = useState('');

  // Chart filter
  const [chartRange, setChartRange] = useState('30'); // 7 | 30 | all
  const [chartMetric, setChartMetric] = useState('weightKg'); // weightKg | bmi | bodyFatPct | waistCm
  const [showExtraMeasures, setShowExtraMeasures] = useState(false);

  // Free-form numeric string draft state so typing, clearing, and decimals ('.' or ',') never fight 1s sync!
  const NUMERIC_FIELDS = ['heightCm', 'weightKg', 'targetWeightKg', 'age', 'waistCm', 'neckCm', 'chestCm', 'hipCm', 'armCm', 'thighCm'];
  const buildDrafts = (p) => {
    const out = {};
    for (const k of NUMERIC_FIELDS) {
      const v = p?.[k];
      out[k] = v !== undefined && v !== null && Number(v) !== 0 ? String(v) : (['waistCm', 'neckCm', 'chestCm', 'hipCm', 'armCm', 'thighCm'].includes(k) ? '' : String(v ?? ''));
    }
    return out;
  };
  const [draftInputs, setDraftInputs] = useState(() => buildDrafts(state.profile));
  const focusedFieldRef = useRef(null);
  const saveDebounceRef = useRef(null);

  const syncDraftsFromProfile = (p) => {
    setDraftInputs((prev) => {
      const next = { ...prev };
      for (const k of NUMERIC_FIELDS) {
        if (focusedFieldRef.current === k) continue;
        const v = p?.[k];
        next[k] = v !== undefined && v !== null && Number(v) !== 0 ? String(v) : (['waistCm', 'neckCm', 'chestCm', 'hipCm', 'armCm', 'thighCm'].includes(k) ? '' : String(v ?? ''));
      }
      return next;
    });
  };

  useEffect(() => {
    const unsub = subscribeBmiUpdates((next) => {
      setState(next);
      syncDraftsFromProfile(next.profile);
      setSyncStatus(getCloudSyncStatus());
    });
    const timer = setInterval(() => setSyncStatus(getCloudSyncStatus()), 3000);
    return () => {
      unsub();
      clearInterval(timer);
      if (saveDebounceRef.current) clearTimeout(saveDebounceRef.current);
    };
  }, []);

  const profile = state.profile;
  const metrics = useMemo(() => computeBmiMetrics(profile), [profile]);
  const regionalData = useMemo(() => computeRegionalBodyFat(profile, metrics), [profile, metrics]);

  const handleProfileChange = (field, value) => {
    const next = saveBmiProfile({ [field]: value });
    setState(next);
  };

  const commitNumericField = (field, rawStr) => {
    const normalized = String(rawStr ?? '').replace(',', '.').trim();
    if (normalized === '') {
      if (['waistCm', 'neckCm', 'chestCm', 'hipCm', 'armCm', 'thighCm'].includes(field)) {
        handleProfileChange(field, 0);
      }
      return;
    }
    const parsed = parseFloat(normalized);
    if (Number.isFinite(parsed) && parsed >= 0) {
      handleProfileChange(field, parsed);
    }
  };

  const handleNumericDraftChange = (field, rawVal) => {
    // Allow digits, single dot or comma, and empty string freely
    const cleaned = String(rawVal).replace(/[^0-9.,]/g, '');
    setDraftInputs((prev) => ({ ...prev, [field]: cleaned }));
    if (saveDebounceRef.current) clearTimeout(saveDebounceRef.current);
    saveDebounceRef.current = setTimeout(() => {
      commitNumericField(field, cleaned);
    }, 350);
  };

  const handleSaveCheckIn = () => {
    const next = addBmiCheckIn({
      date: checkInDate,
      weightKg: profile.weightKg,
      heightCm: profile.heightCm,
      waistCm: profile.waistCm,
      note: checkInNote
    });
    setState(next);
    setCheckInNote('');
    addToast?.(`⚖️ Đã lưu mốc ${profile.weightKg}kg (BMI ${metrics.bmi}) & đồng bộ toàn thiết bị!`, 'success');
  };

  const handleForceSync = async () => {
    setIsSyncing(true);
    try {
      await syncCloudVaultNow(true);
      setState(getBmiState());
      setSyncStatus(getCloudSyncStatus());
      addToast?.('⚡ Đã đồng bộ toàn bộ dữ liệu BMI, Calo & Lịch sử lên mọi thiết bị!', 'success');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleExportReport = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      metrics,
      regionalData,
      ...state
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bmi-calo-report-${getTodayDateStr()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    addToast?.('📥 Đã xuất toàn bộ báo cáo JSON!', 'success');
  };

  const handleExportWord = () => {
    const today = getTodayDateStr();
    const zoneRows = regionalData.zones.map((z) => `
      <tr>
        <td><b>${z.icon} ${z.name}</b></td>
        <td style="text-align:center;color:${z.color};font-weight:bold">${z.fatPct}%</td>
        <td style="text-align:center">${z.fatKg} kg</td>
        <td style="text-align:center">${z.measuredCm ? `${z.measuredCm} cm` : '—'}</td>
        <td style="text-align:center">${z.idealRange}</td>
        <td>${z.label}</td>
        <td>${z.exercises[0]}</td>
      </tr>`).join('');
    const historyRows = state.checkIns.length > 0
      ? state.checkIns.map((c) => `
        <tr>
          <td style="text-align:center">${c.date}</td>
          <td style="text-align:center"><b>${c.weightKg} kg</b></td>
          <td style="text-align:center">${c.bmi}</td>
          <td style="text-align:center">${c.bodyFatPct}%</td>
          <td style="text-align:center">${c.waistCm ? `${c.waistCm} cm` : '—'}</td>
          <td>${c.note || '—'}</td>
        </tr>`).join('')
      : '<tr><td colspan="6" style="text-align:center;color:#64748b">Chưa có mốc lịch sử nào được lưu.</td></tr>';
    const forecastRows = metrics.weeklyForecast.length > 0
      ? metrics.weeklyForecast.map((w) => `
        <tr>
          <td style="text-align:center"><b>${w.week === 0 ? 'Hiện tại' : `Tuần ${w.week}`}</b></td>
          <td style="text-align:center">${w.dateLabel}</td>
          <td style="text-align:center"><b>${w.weightKg} kg</b></td>
          <td style="text-align:center">${w.bmi}</td>
          <td style="text-align:center">${w.deltaKg > 0 ? `+${w.deltaKg}` : w.deltaKg} kg</td>
        </tr>`).join('')
      : '';

    const html = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" lang="vi">
<head>
<meta charset="utf-8" />
<title>Báo Cáo BMI & Calo Siêu Chi Tiết</title>
<style>
  body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; line-height: 1.5; }
  h1 { color: #831843; text-align: center; border-bottom: 3px solid #db2777; padding-bottom: 8px; }
  h2 { color: #0284c7; border-left: 4px solid #db2777; padding-left: 8px; margin-top: 22px; }
  table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 13px; }
  th { background: #db2777; color: #ffffff; padding: 7px; border: 1px solid #cbd5e1; }
  td { padding: 6px 8px; border: 1px solid #cbd5e1; }
  tr:nth-child(even) td { background: #f8fafc; }
  .note { background: #fdf2f8; border: 1px solid #f9a8d4; padding: 10px; margin-top: 10px; font-size: 13px; }
</style>
</head>
<body>
  <h1>BÁO CÁO BMI, CALO &amp; KẾ HOẠCH CƠ THỂ SIÊU CHI TIẾT</h1>
  <p style="text-align:center;color:#475569">Ngày xuất: ${new Date().toLocaleString('vi-VN')} • Chuẩn WHO Châu Á • Công thức mỡ: ${metrics.bodyFatMethod}</p>

  <h2>1. Tổng Quan Chỉ Số Cá Nhân</h2>
  <table>
    <tr><th>Chỉ Số</th><th>Kết Quả</th><th>Chỉ Số</th><th>Kết Quả</th></tr>
    <tr><td>Giới tính / Tuổi</td><td><b>${profile.gender === 'male' ? 'Nam' : 'Nữ'} • ${profile.age} tuổi</b></td><td>BMI hiện tại</td><td><b>${metrics.bmi}</b> (${metrics.category.label})</td></tr>
    <tr><td>Chiều cao / Cân nặng</td><td><b>${profile.heightCm} cm • ${profile.weightKg} kg</b></td><td>Cân nặng lý tưởng</td><td><b>${metrics.idealMinKg} – ${metrics.idealMaxKg} kg</b></td></tr>
    <tr><td>Mục tiêu cân nặng</td><td><b>${profile.targetWeightKg} kg</b> (${metrics.diffKg > 0 ? `+${metrics.diffKg}` : metrics.diffKg} kg)</td><td>Dự kiến đạt mục tiêu</td><td><b>${metrics.etaDateStr || 'Đang giữ cân'}</b> (${metrics.weeksToGoal} tuần)</td></tr>
    <tr><td>BMR (Trao đổi chất cơ bản)</td><td><b>${metrics.bmr} kcal/ngày</b></td><td>TDEE (Tiêu hao/ngày)</td><td><b>${metrics.tdee} kcal/ngày</b></td></tr>
    <tr><td>Calo mục tiêu / ngày</td><td><b>${metrics.targetKcal} kcal/ngày</b></td><td>Chế độ</td><td><b>${metrics.goal.label}</b> (${metrics.actualRateKgPerWeek} kg/tuần)</td></tr>
    <tr><td>% Mỡ cơ thể</td><td><b>${metrics.bodyFatPct}%</b> (Mỡ ${metrics.fatMassKg}kg • Cơ ${metrics.leanMassKg}kg)</td><td>Nước khuyến nghị</td><td><b>${(metrics.waterGoalMl / 1000).toFixed(2)} L/ngày</b> (${metrics.waterGoalMl} ml)</td></tr>
  </table>
  <div class="note"><b>Nhận xét &amp; Lời khuyên:</b> ${metrics.category.advice}</div>

  <h2>2. Phân Bổ Macro &amp; Thực Đơn 4 Bữa (${metrics.macros.preset.label})</h2>
  <table>
    <tr><th>Dinh Dưỡng</th><th>Tỷ Lệ</th><th>Gram / Ngày</th><th>Kcal / Ngày</th></tr>
    <tr><td>Đạm (Protein)</td><td style="text-align:center">${metrics.macros.preset.proteinPct}%</td><td style="text-align:center"><b>${metrics.macros.proteinG} g</b></td><td style="text-align:center">${metrics.macros.proteinKcal} kcal</td></tr>
    <tr><td>Tinh bột tốt (Carb)</td><td style="text-align:center">${metrics.macros.preset.carbPct}%</td><td style="text-align:center"><b>${metrics.macros.carbG} g</b></td><td style="text-align:center">${metrics.macros.carbKcal} kcal</td></tr>
    <tr><td>Chất béo tốt (Fat)</td><td style="text-align:center">${metrics.macros.preset.fatPct}%</td><td style="text-align:center"><b>${metrics.macros.fatG} g</b></td><td style="text-align:center">${metrics.macros.fatKcal} kcal</td></tr>
  </table>
  <table>
    <tr><th>Bữa Ăn</th><th>Tỷ Lệ</th><th>Kcal</th><th>Gợi Ý Thực Đơn</th></tr>
    ${metrics.mealPlan.map((mp) => `<tr><td><b>${mp.icon} ${mp.title}</b></td><td style="text-align:center">${mp.pct}%</td><td style="text-align:center"><b>${mp.kcal} kcal</b></td><td>${mp.suggestion}</td></tr>`).join('')}
  </table>

  <h2>3. Phân Tích Mỡ 6 Vùng Cơ Thể</h2>
  <table>
    <tr><th>Vùng Cơ Thể</th><th>% Mỡ</th><th>Kg Mỡ</th><th>Số Đo</th><th>Chuẩn</th><th>Đánh Giá</th><th>Bài Tập Chính</th></tr>
    ${zoneRows}
  </table>

  ${forecastRows ? `<h2>4. Lộ Trình Dự Báo Từng Tuần</h2><table><tr><th>Mốc</th><th>Ngày</th><th>Cân Nặng</th><th>BMI</th><th>Thay Đổi</th></tr>${forecastRows}</table>` : ''}

  <h2>5. Toàn Bộ Lịch Sử Cân Nặng &amp; BMI (${state.checkIns.length} mốc)</h2>
  <table>
    <tr><th>Ngày</th><th>Cân Nặng</th><th>BMI</th><th>% Mỡ</th><th>Vòng Eo</th><th>Ghi Chú</th></tr>
    ${historyRows}
  </table>
</body>
</html>`;

    const blob = new Blob(['\ufeff', html], { type: 'application/msword;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Bao_Cao_BMI_Ca_Nhan_${today}.doc`;
    a.click();
    URL.revokeObjectURL(url);
    addToast?.('📄 Đã xuất file Word báo cáo BMI & Calo siêu chi tiết!', 'success');
  };

  // Diary calculations for selected date
  const dayLog = state.dailyLogs[diaryDate] || { meals: [], exercises: [] };
  const diaryTotals = useMemo(() => {
    const meals = dayLog.meals || [];
    const exercises = dayLog.exercises || [];
    const intake = meals.reduce((s, m) => s + (Number(m.kcal) || 0), 0);
    const protein = Number(meals.reduce((s, m) => s + (Number(m.protein) || 0), 0).toFixed(1));
    const carb = Number(meals.reduce((s, m) => s + (Number(m.carb) || 0), 0).toFixed(1));
    const fat = Number(meals.reduce((s, m) => s + (Number(m.fat) || 0), 0).toFixed(1));
    const burned = exercises.reduce((s, e) => s + (Number(e.kcalBurned) || 0), 0);
    const net = intake - burned;
    const remaining = metrics.targetKcal - net;
    return { intake, protein, carb, fat, burned, net, remaining };
  }, [dayLog, metrics.targetKcal]);

  const filteredFoods = useMemo(() => {
    const q = foodSearch.trim().toLowerCase();
    if (!q) return VIET_FOOD_LIBRARY;
    return VIET_FOOD_LIBRARY.filter((f) => f.name.toLowerCase().includes(q));
  }, [foodSearch]);

  const handleAddQuickFood = (food) => {
    const next = addMealLog(diaryDate, {
      mealType,
      name: food.name,
      kcal: food.kcal,
      protein: food.protein,
      carb: food.carb,
      fat: food.fat,
      icon: food.icon
    });
    setState(next);
    addToast?.(`${food.icon} Đã thêm ${food.name} (+${food.kcal} kcal)`, 'success');
  };

  const handleAddCustomMeal = (e) => {
    e.preventDefault();
    if (!mealName.trim() || !mealKcal) return;
    const next = addMealLog(diaryDate, {
      mealType,
      name: mealName,
      kcal: mealKcal,
      protein: mealProtein,
      carb: mealCarb,
      fat: mealFat
    });
    setState(next);
    setMealName('');
    setMealKcal('');
    setMealProtein('');
    setMealCarb('');
    setMealFat('');
    addToast?.('🍽️ Đã lưu bữa ăn & đồng bộ!', 'success');
  };

  const handleAddQuickExercise = (ex) => {
    const mins = Math.max(5, parseInt(exMinutes, 10) || 30);
    const next = addExerciseLog(diaryDate, {
      name: ex.name,
      minutes: mins,
      met: ex.met,
      icon: ex.icon
    });
    setState(next);
    const est = Math.round(ex.met * (Number(profile.weightKg) || 58) * (mins / 60));
    addToast?.(`${ex.icon} ${ex.name} ${mins}p (−${est} kcal)`, 'success');
  };

  const handleAddCustomExercise = (e) => {
    e.preventDefault();
    if (!exName.trim()) return;
    const next = addExerciseLog(diaryDate, {
      name: exName,
      minutes: exMinutes,
      kcalBurned: exKcal
    });
    setState(next);
    setExName('');
    setExKcal('');
    addToast?.('🔥 Đã lưu buổi tập & đồng bộ!', 'success');
  };

  // History chart series (chronological ascending)
  const historyChartPoints = useMemo(() => {
    const sorted = [...state.checkIns].sort((a, b) => (a.date !== b.date ? a.date.localeCompare(b.date) : (a.ts || 0) - (b.ts || 0)));
    let filtered = sorted;
    if (chartRange !== 'all') {
      const days = parseInt(chartRange, 10);
      const cutoff = new Date(Date.now() - days * 86400000).toISOString().slice(0, 10);
      filtered = sorted.filter((c) => c.date >= cutoff);
    }
    const mapped = filtered.map((c) => ({
      id: c.id,
      label: shortDateLabel(c.date),
      weightKg: c.weightKg,
      bmi: c.bmi,
      bodyFatPct: c.bodyFatPct || 0,
      waistCm: c.waistCm || 0
    }));
    // When user has 0 saved milestones, show a single live current point so the wave chart isn't blank
    if (mapped.length === 0) {
      return [{
        id: 'live_now',
        label: 'Hôm nay',
        weightKg: profile.weightKg,
        bmi: metrics.bmi,
        bodyFatPct: metrics.bodyFatPct,
        waistCm: profile.waistCm || 0
      }];
    }
    return mapped;
  }, [state.checkIns, chartRange, profile.weightKg, profile.waistCm, metrics.bmi, metrics.bodyFatPct]);

  // Forecast chart series (for Combo Wave + Bar Chart)
  const forecastChartPoints = useMemo(() => {
    return metrics.weeklyForecast.map((w) => ({
      id: `w_${w.week}`,
      label: w.week === 0 ? 'Nay' : `T${w.week}`,
      weightKg: w.weightKg,
      bmi: w.bmi,
      deltaAbs: Math.abs(w.deltaKg),
      deltaLabel: `${w.deltaKg > 0 ? '+' : ''}${w.deltaKg} kg`
    }));
  }, [metrics.weeklyForecast]);

  // Last 10 days calorie bar chart series
  const calorieSeries10d = useMemo(() => {
    const list = [];
    for (let i = 9; i >= 0; i -= 1) {
      const d = new Date(Date.now() - i * 86400000);
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const log = state.dailyLogs[iso];
      const intake = (log?.meals || []).reduce((s, m) => s + (Number(m.kcal) || 0), 0);
      const burned = (log?.exercises || []).reduce((s, e) => s + (Number(e.kcalBurned) || 0), 0);
      list.push({ date: iso, label: shortDateLabel(iso), intake, burned });
    }
    return list;
  }, [state.dailyLogs]);

  const progressPctToday = Math.min(100, Math.max(0, Math.round((diaryTotals.net / Math.max(1, metrics.targetKcal)) * 100)));

  return (
    <div className="space-y-4 sm:space-y-5 animate-fadeIn">
      {/* Live Sync Status & Sub-Tab Bar */}
      <div className="studio-surface rounded-[26px] p-3 sm:p-4 space-y-3 border border-pink-300/25">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${
              syncStatus.authMode === 'cloud_jwt' ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
            }`} />
            <span className="text-[11px] sm:text-xs font-extrabold text-pink-100 truncate">
              {syncStatus.authMode === 'cloud_jwt'
                ? `⚡ Lưu lịch sử & đồng bộ mỗi 1s toàn thiết bị (${syncStatus.activePeers} máy online)`
                : '💾 Đang lưu cục bộ — Đăng nhập tài khoản máy chủ để đồng bộ 1s mọi thiết bị'}
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleForceSync}
              disabled={isSyncing}
              className="px-2.5 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 text-cyan-200 text-[11px] font-black flex items-center gap-1 cursor-pointer transition active:scale-95"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>Đồng bộ</span>
            </button>
            <button
              type="button"
              onClick={handleExportWord}
              className="px-2.5 py-1.5 rounded-xl bg-pink-500/25 hover:bg-pink-500/40 border border-pink-300/45 text-pink-100 text-[11px] font-black flex items-center gap-1 cursor-pointer transition active:scale-95"
              title="Xuất file Word báo cáo BMI, Calo & Lịch sử cá nhân"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Xuất Word</span>
            </button>
            <button
              type="button"
              onClick={handleExportReport}
              className="px-2.5 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-slate-200 text-[11px] font-black flex items-center gap-1 cursor-pointer transition active:scale-95"
              title="Xuất toàn bộ báo cáo JSON"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">JSON</span>
            </button>
          </div>
        </div>

        {/* 5 Clean Sub-Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 sm:gap-2">
          {[
            { id: 'overview', label: 'Tính BMI & Calo', icon: Scale },
            { id: 'matrix', label: 'Bảng BMI 3D', icon: Target },
            { id: 'diary', label: 'Nhật Ký Ăn & Tập', icon: Utensils },
            { id: 'charts', label: 'Biểu Đồ Sóng/Cột', icon: TrendingDown },
            { id: 'history', label: `Lịch Sử (${state.checkIns.length})`, icon: History }
          ].map((t) => {
            const Icon = t.icon;
            const active = subTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className={`min-h-[42px] px-3 py-2 rounded-2xl text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-95 ${
                  active
                    ? 'bg-gradient-to-r from-pink-500 via-fuchsia-500 to-cyan-500 text-white shadow-[0_6px_16px_rgba(244,114,182,0.32)] border border-white/40'
                    : 'bg-slate-900/75 text-slate-300 hover:text-white border border-white/10 hover:border-pink-300/30'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ================================================================== */}
      {/* TAB 1: OVERVIEW & BMI / CALORIE CALCULATOR                         */}
      {/* ================================================================== */}
      {subTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
          {/* Left: Input Form */}
          <div className="lg:col-span-5 studio-surface rounded-[26px] p-4 sm:p-5 space-y-4 border border-pink-300/20">
            <h2 className="text-sm sm:text-base font-black text-white flex items-center gap-2 font-heading">
              <HeartPulse className="w-5 h-5 text-pink-400" />
              Chỉ Số Cơ Thể &amp; Mục Tiêu
            </h2>

            {/* Gender */}
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'female', label: '👩 Nữ' },
                { id: 'male', label: '👨 Nam' }
              ].map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => handleProfileChange('gender', g.id)}
                  className={`min-h-[42px] rounded-2xl font-black text-xs border transition cursor-pointer ${
                    profile.gender === g.id
                      ? 'bg-pink-500/25 border-pink-300 text-white shadow-sm'
                      : 'bg-slate-950/60 border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>

            {/* Numeric inputs (free-form decimal typing, never overwritten while focused!) */}
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Chiều cao (cm)', field: 'heightCm', placeholder: 'vd: 165' },
                { label: 'Cân nặng (kg)', field: 'weightKg', placeholder: 'vd: 58.5' },
                { label: 'Mục tiêu (kg)', field: 'targetWeightKg', placeholder: 'vd: 52' },
                { label: 'Tuổi', field: 'age', placeholder: 'vd: 20' },
                { label: 'Vòng eo (cm, tùy chọn)', field: 'waistCm', placeholder: 'vd: 72' }
              ].map((inp) => (
                <label key={inp.field} className={`space-y-1 ${inp.field === 'waistCm' ? 'col-span-2' : ''}`}>
                  <span className="text-[11px] font-bold text-slate-300">{inp.label}</span>
                  <input
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    placeholder={inp.placeholder}
                    value={draftInputs[inp.field] ?? ''}
                    onFocus={(e) => {
                      focusedFieldRef.current = inp.field;
                      e.target.select();
                    }}
                    onChange={(e) => handleNumericDraftChange(inp.field, e.target.value)}
                    onBlur={(e) => {
                      focusedFieldRef.current = null;
                      if (saveDebounceRef.current) clearTimeout(saveDebounceRef.current);
                      commitNumericField(inp.field, e.target.value);
                    }}
                    className="w-full px-3 py-2.5 rounded-2xl bg-slate-950/85 border border-white/15 focus:border-pink-400 focus:ring-2 focus:ring-pink-400/25 text-white font-black text-sm outline-none transition"
                  />
                </label>
              ))}
            </div>

            {/* Expandable 5 Detailed Circumference Measurements (unlocks US Navy body fat accuracy) */}
            <div className="rounded-2xl bg-slate-950/50 border border-white/10 overflow-hidden">
              <button
                type="button"
                onClick={() => setShowExtraMeasures((v) => !v)}
                className="w-full px-3 py-2 flex items-center justify-between text-[11px] font-black text-cyan-200 hover:bg-white/[0.04] cursor-pointer transition"
              >
                <span className="flex items-center gap-1.5">
                  <Ruler className="w-3.5 h-3.5 text-cyan-300" />
                  Nhập số đo 5 vùng (Cổ, Ngực, Hông, Tay, Đùi) — chuẩn US Navy
                </span>
                {showExtraMeasures ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
              {showExtraMeasures && (
                <div className="p-3 pt-1 grid grid-cols-2 sm:grid-cols-3 gap-2 border-t border-white/10">
                  {[
                    { label: 'Cổ (cm)', field: 'neckCm', placeholder: 'vd: 34' },
                    { label: 'Ngực/Vai (cm)', field: 'chestCm', placeholder: 'vd: 88' },
                    { label: 'Hông/Mông (cm)', field: 'hipCm', placeholder: 'vd: 92' },
                    { label: 'Bắp tay (cm)', field: 'armCm', placeholder: 'vd: 27' },
                    { label: 'Đùi (cm)', field: 'thighCm', placeholder: 'vd: 51' }
                  ].map((inp) => (
                    <label key={inp.field} className="space-y-0.5">
                      <span className="text-[10px] font-bold text-slate-400">{inp.label}</span>
                      <input
                        type="text"
                        inputMode="decimal"
                        autoComplete="off"
                        placeholder={inp.placeholder}
                        value={draftInputs[inp.field] ?? ''}
                        onFocus={(e) => {
                          focusedFieldRef.current = inp.field;
                          e.target.select();
                        }}
                        onChange={(e) => handleNumericDraftChange(inp.field, e.target.value)}
                        onBlur={(e) => {
                          focusedFieldRef.current = null;
                          if (saveDebounceRef.current) clearTimeout(saveDebounceRef.current);
                          commitNumericField(inp.field, e.target.value);
                        }}
                        className="w-full px-2.5 py-1.5 rounded-xl bg-slate-950 border border-white/15 focus:border-cyan-400 text-white font-black text-xs outline-none"
                      />
                    </label>
                  ))}
                </div>
              )}
            </div>

            {/* Activity level */}
            <label className="block space-y-1">
              <span className="text-[11px] font-bold text-slate-300 flex items-center gap-1">
                <Activity className="w-3.5 h-3.5 text-cyan-300" /> Mức độ vận động
              </span>
              <select
                value={profile.activityId}
                onChange={(e) => handleProfileChange('activityId', e.target.value)}
                className="w-full px-3 py-2.5 rounded-2xl bg-slate-950/85 border border-white/15 focus:border-cyan-400 text-white font-bold text-xs outline-none"
              >
                {ACTIVITY_LEVELS.map((a) => (
                  <option key={a.id} value={a.id} className="bg-slate-900 text-white">
                    {a.icon} {a.label} (×{a.factor}) — {a.desc}
                  </option>
                ))}
              </select>
            </label>

            {/* Weight goal */}
            <label className="block space-y-1">
              <span className="text-[11px] font-bold text-slate-300 flex items-center gap-1">
                <Target className="w-3.5 h-3.5 text-emerald-300" /> Chế độ &amp; Tốc độ thay đổi cân
              </span>
              <select
                value={profile.goalId}
                onChange={(e) => handleProfileChange('goalId', e.target.value)}
                className="w-full px-3 py-2.5 rounded-2xl bg-slate-950/85 border border-white/15 focus:border-emerald-400 text-white font-bold text-xs outline-none"
              >
                {WEIGHT_GOALS.map((g) => (
                  <option key={g.id} value={g.id} className="bg-slate-900 text-white">
                    {g.icon} {g.label} ({g.rateKgPerWeek > 0 ? `+${g.rateKgPerWeek}` : g.rateKgPerWeek} kg/tuần)
                  </option>
                ))}
              </select>
            </label>

            {/* Save Check-In Box */}
            <div className="pt-2 border-t border-white/10 space-y-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="date"
                  value={checkInDate}
                  onChange={(e) => setCheckInDate(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-950/80 border border-white/15 text-white text-xs font-bold outline-none"
                />
                <input
                  type="text"
                  placeholder="Ghi chú (vd: cân sáng đói)"
                  value={checkInNote}
                  onChange={(e) => setCheckInNote(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-950/80 border border-white/15 text-white text-xs outline-none"
                />
              </div>
              <button
                type="button"
                onClick={handleSaveCheckIn}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-400 via-teal-500 to-cyan-500 text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-[0_8px_20px_rgba(52,211,153,0.3)] hover:brightness-110 active:scale-95 transition cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>💾 Lưu Mốc Cân Nặng Vào Lịch Sử &amp; Đồng Bộ</span>
              </button>
            </div>
          </div>

          {/* Right: Detailed Results & Macro Donut */}
          <div className="lg:col-span-7 space-y-4">
            {/* BMI Hero Card */}
            <div className="studio-surface rounded-[26px] p-4 sm:p-5 space-y-4 border border-cyan-300/20">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Chỉ số BMI hiện tại (WHO Châu Á)</div>
                  <div className="flex items-baseline gap-2.5 mt-1">
                    <span className={`text-4xl sm:text-5xl font-black font-mono-code ${metrics.category.color}`}>
                      {metrics.bmi}
                    </span>
                    <span className={`px-3 py-1 rounded-full border text-xs font-black ${metrics.category.badge}`}>
                      {metrics.category.label}
                    </span>
                  </div>
                </div>
                {metrics.weeksToGoal > 0 && (
                  <div className="px-3.5 py-2 rounded-2xl bg-pink-500/15 border border-pink-300/35 text-right">
                    <div className="text-[10px] font-bold text-pink-200">Dự kiến đạt {profile.targetWeightKg} kg</div>
                    <div className="text-sm font-black text-white">{metrics.etaDateStr}</div>
                    <div className="text-[10px] font-bold text-amber-300">≈ {metrics.weeksToGoal} tuần ({metrics.actualRateKgPerWeek} kg/tuần)</div>
                  </div>
                )}
              </div>

              <BmiGaugeBar bmi={metrics.bmi} />
              <p className="text-xs text-slate-200 leading-relaxed bg-white/[0.04] rounded-2xl px-3.5 py-2.5 border border-white/10">
                💡 <strong>Nhận xét:</strong> {metrics.category.advice}
              </p>

              {/* 6 Golden Metrics Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                <div className="rounded-2xl bg-slate-950/70 border border-pink-400/25 p-3">
                  <div className="text-[10px] font-bold text-pink-200 flex items-center gap-1"><Flame className="w-3.5 h-3.5" /> Calo mục tiêu/ngày</div>
                  <div className="text-xl font-black text-white font-mono-code mt-0.5">{metrics.targetKcal}</div>
                  <div className="text-[10px] text-slate-400">
                    {metrics.actualDailyDelta < 0 ? `Thâm hụt ${Math.abs(metrics.actualDailyDelta)} kcal` : metrics.actualDailyDelta > 0 ? `Thặng dư +${metrics.actualDailyDelta} kcal` : 'Giữ nguyên TDEE'}
                  </div>
                </div>
                <div className="rounded-2xl bg-slate-950/70 border border-cyan-400/25 p-3">
                  <div className="text-[10px] font-bold text-cyan-200">TDEE (Tiêu hao/ngày)</div>
                  <div className="text-xl font-black text-white font-mono-code mt-0.5">{metrics.tdee}</div>
                  <div className="text-[10px] text-slate-400">BMR cơ bản: {metrics.bmr} kcal</div>
                </div>
                <div className="rounded-2xl bg-slate-950/70 border border-emerald-400/25 p-3">
                  <div className="text-[10px] font-bold text-emerald-200">Cân nặng lý tưởng</div>
                  <div className="text-lg font-black text-white font-mono-code mt-0.5">{metrics.idealMinKg}–{metrics.idealMaxKg} kg</div>
                  <div className="text-[10px] text-slate-400">
                    {metrics.diffKg < 0 ? `Cần giảm ${Math.abs(metrics.diffKg)} kg` : metrics.diffKg > 0 ? `Cần tăng +${metrics.diffKg} kg` : 'Đã đạt mục tiêu!'}
                  </div>
                </div>
                <div className="rounded-2xl bg-slate-950/70 border border-amber-400/25 p-3">
                  <div className="text-[10px] font-bold text-amber-200">Mỡ cơ thể (ước tính)</div>
                  <div className="text-xl font-black text-white font-mono-code mt-0.5">{metrics.bodyFatPct}%</div>
                  <div className="text-[10px] text-slate-400">Mỡ {metrics.fatMassKg}kg • Cơ nạc {metrics.leanMassKg}kg</div>
                </div>
                <div className="rounded-2xl bg-slate-950/70 border border-violet-400/25 p-3">
                  <div className="text-[10px] font-bold text-violet-200">Tỷ lệ Eo/Chiều cao</div>
                  <div className="text-xl font-black text-white font-mono-code mt-0.5">{metrics.whtr || '—'}</div>
                  <div className="text-[10px] text-slate-400 truncate">{metrics.whtrLabel}</div>
                </div>
                <div className="rounded-2xl bg-slate-950/70 border border-sky-400/25 p-3">
                  <div className="text-[10px] font-bold text-sky-200 flex items-center gap-1"><Droplets className="w-3.5 h-3.5" /> Nước khuyến nghị</div>
                  <div className="text-xl font-black text-white font-mono-code mt-0.5">{(metrics.waterGoalMl / 1000).toFixed(2)} L</div>
                  <div className="text-[10px] text-slate-400">{metrics.waterGoalMl} ml / ngày</div>
                </div>
              </div>

              {metrics.isClampedToSafeMin && (
                <div className="rounded-2xl bg-amber-500/15 border border-amber-400/40 px-3 py-2 text-[11px] font-bold text-amber-200 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>Hệ thống đã tự giữ mức an toàn tối thiểu <strong>{metrics.minSafeKcal} kcal/ngày</strong> để bảo vệ trao đổi chất &amp; sức khỏe!</span>
                </div>
              )}

              {/* Smart direction mismatch hint */}
              {((metrics.diffKg > 0.5 && metrics.goal.rateKgPerWeek <= 0) || (metrics.diffKg < -0.5 && metrics.goal.rateKgPerWeek >= 0)) && (
                <div className="rounded-2xl bg-cyan-500/15 border border-cyan-400/40 px-3 py-2 text-[11px] font-bold text-cyan-100 flex flex-wrap items-center justify-between gap-2">
                  <span>
                    💡 Mục tiêu của bạn là <strong>{metrics.diffKg > 0 ? `tăng +${metrics.diffKg} kg` : `giảm ${Math.abs(metrics.diffKg)} kg`}</strong> nhưng đang chọn chế độ <strong>{metrics.goal.label}</strong>.
                  </span>
                  <button
                    type="button"
                    onClick={() => handleProfileChange('goalId', metrics.diffKg > 0 ? 'gain_standard' : 'lose_standard')}
                    className="px-2.5 py-1 rounded-xl bg-cyan-400 text-slate-950 font-black text-[10.5px] cursor-pointer hover:brightness-110 transition shrink-0"
                  >
                    ⚡ Chuyển sang {metrics.diffKg > 0 ? 'Tăng cân chuẩn' : 'Giảm cân chuẩn'}
                  </button>
                </div>
              )}
            </div>

            {/* Macro Distribution & Donut Chart */}
            <div className="studio-surface rounded-[26px] p-4 sm:p-5 border border-purple-300/20 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-black text-white">🍱 Phân Bổ Dinh Dưỡng Macro/Ngày</h3>
                <div className="flex flex-wrap gap-1">
                  {MACRO_PRESETS.map((mp) => (
                    <button
                      key={mp.id}
                      type="button"
                      onClick={() => handleProfileChange('macroPresetId', mp.id)}
                      className={`px-2.5 py-1 rounded-xl text-[10.5px] font-black border cursor-pointer transition ${
                        profile.macroPresetId === mp.id
                          ? 'bg-pink-500/25 border-pink-300 text-white'
                          : 'bg-slate-950/60 border-white/10 text-slate-400 hover:text-white'
                      }`}
                    >
                      {mp.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                <div className="sm:col-span-4">
                  <MacroDonutChart
                    proteinPct={metrics.macros.preset.proteinPct}
                    carbPct={metrics.macros.preset.carbPct}
                    fatPct={metrics.macros.preset.fatPct}
                    targetKcal={metrics.targetKcal}
                  />
                </div>
                <div className="sm:col-span-8 space-y-2.5">
                  {[
                    { name: 'Đạm (Protein)', g: metrics.macros.proteinG, kcal: metrics.macros.proteinKcal, pct: metrics.macros.preset.proteinPct, bar: 'bg-pink-400', text: 'text-pink-300' },
                    { name: 'Tinh bột tốt (Carb)', g: metrics.macros.carbG, kcal: metrics.macros.carbKcal, pct: metrics.macros.preset.carbPct, bar: 'bg-sky-400', text: 'text-sky-300' },
                    { name: 'Chất béo tốt (Fat)', g: metrics.macros.fatG, kcal: metrics.macros.fatKcal, pct: metrics.macros.preset.fatPct, bar: 'bg-amber-400', text: 'text-amber-300' }
                  ].map((m) => (
                    <div key={m.name} className="space-y-1">
                      <div className="flex justify-between text-xs font-bold">
                        <span className={m.text}>{m.name} ({m.pct}%)</span>
                        <span className="text-white font-mono-code">{m.g}g <span className="text-slate-400 text-[10px]">({m.kcal} kcal)</span></span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-950/80 overflow-hidden">
                        <div className={`h-full rounded-full ${m.bar}`} style={{ width: `${m.pct}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* INTERACTIVE 3D HUMAN BODY FAT SCANNER (VISIBLE RIGHT IN OVERVIEW) */}
      {subTab === 'overview' && (
        <BodyFatMapSvg
          gender={profile.gender}
          bmi={metrics.bmi}
          targetBmi={metrics.targetBmi}
          regionalData={regionalData}
          bodyFatMethod={metrics.bodyFatMethod}
          onQuickLogExercise={(name, icon) => {
            const next = addExerciseLog(getTodayDateStr(), { name, minutes: 15, met: 5.5, icon });
            setState(next);
            const est = Math.round(5.5 * (Number(profile.weightKg) || 58) * 0.25);
            addToast?.(`${icon || '🔥'} Đã ghi 15p "${name}" (−${est} kcal) vào Nhật ký hôm nay!`, 'success');
          }}
        />
      )}

      {/* ================================================================== */}
      {/* TAB 1B: FULL 3D 5-STAGE BMI CHART & INTERACTIVE MATRIX             */}
      {/* ================================================================== */}
      {subTab === 'matrix' && (
        <div className="space-y-4">
          {/* 5-Stage 3D Body Lineup Card */}
          <div className="studio-surface rounded-[28px] p-4 sm:p-5 border border-pink-300/25 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm sm:text-base font-black text-white font-heading">
                  🧍 Bảng 5 Mức Thể Trạng BMI 3D (WHO Châu Á — {profile.gender === 'male' ? 'Dáng Nam' : 'Dáng Nữ'})
                </h2>
                <p className="text-[11px] text-slate-300">
                  BMI hiện tại của bạn: <strong className={metrics.category.color}>{metrics.bmi}</strong> ({metrics.category.label})
                </p>
              </div>
              <a
                href="/Bao_Cao_BMI_Calo_Giam_Can_Sieu_Chi_Tiet.docx"
                download="Bao_Cao_BMI_Calo_Giam_Can_Sieu_Chi_Tiet.docx"
                className="px-3 py-1.5 rounded-2xl bg-gradient-to-r from-pink-500 to-amber-400 text-white text-xs font-black flex items-center gap-1.5 shadow-md hover:brightness-110 transition"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Tải File Word Đầy Đủ Hình 3D (.docx)</span>
              </a>
            </div>

            <div className="rounded-3xl overflow-hidden border border-white/15 bg-[#070b1a]">
              <img
                src={profile.gender === 'male' ? '/body3d/bmi_scale_male.jpg' : '/body3d/bmi_scale_female.jpg'}
                alt="Bảng 5 mức thể trạng BMI 3D chuẩn WHO Châu Á"
                className="w-full h-auto block object-cover"
              />
              <div className="grid grid-cols-5 border-t border-white/10 text-center">
                {[
                  { code: 'underweight', title: 'Thiếu cân', range: '< 18.5', desc: 'Tăng cơ nhẹ', cls: 'text-sky-300', bg: 'bg-sky-500/20 border-sky-400' },
                  { code: 'normal', title: 'Chuẩn đẹp', range: '18.5–22.9', desc: 'Lý tưởng nhất', cls: 'text-emerald-300', bg: 'bg-emerald-500/20 border-emerald-400' },
                  { code: 'overweight', title: 'Thừa cân', range: '23.0–24.9', desc: 'Tích mỡ nhẹ', cls: 'text-amber-300', bg: 'bg-amber-500/20 border-amber-400' },
                  { code: 'obese_1', title: 'Béo phì I', range: '25.0–29.9', desc: 'Giảm 0.5kg/tuần', cls: 'text-orange-300', bg: 'bg-orange-500/20 border-orange-400' },
                  { code: 'obese_2', title: 'Béo phì II', range: '≥ 30.0', desc: 'Ưu tiên giảm', cls: 'text-rose-300', bg: 'bg-rose-500/20 border-rose-400' }
                ].map((col) => {
                  const isMine = metrics.category.code === col.code;
                  return (
                    <div
                      key={col.code}
                      className={`p-2 sm:p-3 transition-all ${
                        isMine ? `${col.bg} border-t-4 shadow-inner` : 'bg-slate-950/80 border-r border-white/5 last:border-r-0'
                      }`}
                    >
                      {isMine && (
                        <div className="text-[9px] font-black uppercase text-white bg-pink-500 rounded-full px-1.5 py-0.5 inline-block mb-1 shadow">
                          ★ Bạn ở đây
                        </div>
                      )}
                      <div className={`text-[10.5px] sm:text-xs font-black ${col.cls}`}>{col.title}</div>
                      <div className="text-[10px] sm:text-xs font-mono-code font-black text-white mt-0.5">{col.range}</div>
                      <div className="hidden sm:block text-[9.5px] text-slate-400 mt-0.5">{col.desc}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Ideal 6-Pack Fitness Goal Showcase Card */}
          <div className="studio-surface rounded-[28px] p-4 sm:p-5 border border-amber-300/30 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm sm:text-base font-black text-white">🏆 Hình Mẫu Body 6 Múi Mục Tiêu Chuẩn Fitness</h3>
                <p className="text-[11px] text-slate-300">
                  Mục tiêu tham khảo: <strong className="text-emerald-300">BMI 21.5 – 22.8</strong> • <strong className="text-amber-300">Mỡ cơ thể 10% – 13%</strong> • <strong className="text-cyan-300">Tỷ lệ Vai/Eo 1.618 (V-Taper)</strong>
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-amber-400/20 border border-amber-300/45 text-amber-200 text-[10.5px] font-black">
                💪 Động Lực Tăng Cơ Đốt Mỡ
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3 max-w-2xl mx-auto">
              <div className="rounded-3xl overflow-hidden border border-white/15 bg-[#070b1a] text-center">
                <img src="/body3d/male_6pack_front.jpg" alt="Mẫu nam 6 múi mặt trước" className="w-full h-auto object-cover block" />
                <div className="py-1.5 text-[11px] font-black text-cyan-300 bg-slate-950/85 border-t border-white/10">Mặt Trước — 6 Múi &amp; Ngực Vai</div>
              </div>
              <div className="rounded-3xl overflow-hidden border border-white/15 bg-[#070b1a] text-center">
                <img src="/body3d/male_6pack_back.jpg" alt="Mẫu nam 6 múi mặt sau" className="w-full h-auto object-cover block" />
                <div className="py-1.5 text-[11px] font-black text-amber-300 bg-slate-950/85 border-t border-white/10">Mặt Sau — Lưng Chữ V (V-Taper)</div>
              </div>
            </div>
          </div>

          {/* Interactive Color-Coded BMI Matrix */}
          <div className="studio-surface rounded-[28px] p-4 sm:p-5 border border-cyan-300/25 space-y-3">
            <div>
              <h3 className="text-sm sm:text-base font-black text-white">📋 Ma Trận Tra Cứu BMI Siêu Chi Tiết (Chiều Cao × Cân Nặng)</h3>
              <p className="text-[11px] text-slate-300">
                Ô có viền trắng phát sáng là vị trí gần nhất với chiều cao <strong>{profile.heightCm} cm</strong> &amp; cân nặng <strong>{profile.weightKg} kg</strong> của bạn.
              </p>
            </div>
            <div className="overflow-x-auto rounded-2xl border border-white/15">
              <table className="w-full text-center text-[10px] sm:text-[11px] border-collapse font-mono-code">
                <thead>
                  <tr className="bg-slate-900 text-slate-200">
                    <th className="py-2 px-2 border border-white/10 font-sans font-black sticky left-0 bg-slate-900 z-10">Cao \ Nặng</th>
                    {Array.from({ length: 15 }, (_, i) => 40 + i * 4).map((w) => (
                      <th key={w} className="py-2 px-1.5 border border-white/10 font-black">{w}kg</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: 9 }, (_, ri) => 145 + ri * 5).map((h) => {
                    const hm = h / 100;
                    const nearestH = Math.abs(h - (Number(profile.heightCm) || 160)) <= 2.5;
                    return (
                      <tr key={h}>
                        <td className="py-2 px-2 border border-white/10 bg-slate-900 text-white font-black sticky left-0 z-10 whitespace-nowrap">{h} cm</td>
                        {Array.from({ length: 15 }, (_, ci) => 40 + ci * 4).map((w) => {
                          const val = Number((w / (hm * hm)).toFixed(1));
                          const nearestW = Math.abs(w - (Number(profile.weightKg) || 58)) <= 2;
                          const isHere = nearestH && nearestW;
                          let cellCls = 'bg-sky-500/20 text-sky-200';
                          if (val >= 30) cellCls = 'bg-rose-500/25 text-rose-200';
                          else if (val >= 25) cellCls = 'bg-orange-500/25 text-orange-200';
                          else if (val >= 23) cellCls = 'bg-amber-500/25 text-amber-200';
                          else if (val >= 18.5) cellCls = 'bg-emerald-500/25 text-emerald-200 font-bold';
                          return (
                            <td
                              key={w}
                              title={`Cao ${h}cm • Nặng ${w}kg → BMI ${val}`}
                              className={`py-1.5 px-1 border border-white/10 ${cellCls} ${
                                isHere ? 'ring-2 ring-inset ring-white bg-pink-500/60 text-white font-black shadow-lg' : ''
                              }`}
                            >
                              {val.toFixed(1)}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Ideal Weight Lookup Table (140 - 190 cm) */}
          <div className="studio-surface rounded-[28px] p-4 sm:p-5 border border-emerald-300/25 space-y-3">
            <h3 className="text-sm sm:text-base font-black text-white">⚖️ Bảng Cân Nặng Lý Tưởng &amp; Ngưỡng Vòng Eo (140 – 190 cm)</h3>
            <div className="overflow-x-auto max-h-80 rounded-2xl border border-white/15">
              <table className="w-full text-center text-[10.5px] sm:text-xs border-collapse font-mono-code">
                <thead className="sticky top-0 bg-slate-900 text-slate-200 font-sans">
                  <tr>
                    <th className="py-2 px-2 border border-white/10">Chiều cao</th>
                    <th className="py-2 px-2 border border-white/10 text-sky-300">Thiếu cân</th>
                    <th className="py-2 px-2 border border-white/10 text-emerald-300">Chuẩn đẹp (18.5–22.9)</th>
                    <th className="py-2 px-2 border border-white/10 text-amber-300">Thừa cân</th>
                    <th className="py-2 px-2 border border-white/10 text-orange-300">Béo phì I</th>
                    <th className="py-2 px-2 border border-white/10 text-rose-300">Béo phì II</th>
                    <th className="py-2 px-2 border border-white/10 text-pink-300">Eo chuẩn</th>
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: 26 }, (_, i) => 140 + i * 2).map((h) => {
                    const h2 = (h / 100) ** 2;
                    const isRow = Math.abs(h - (Number(profile.heightCm) || 160)) <= 1;
                    return (
                      <tr key={h} className={isRow ? 'bg-pink-500/25 font-black text-white' : 'odd:bg-white/[0.02] text-slate-200'}>
                        <td className="py-1.5 px-2 border border-white/10 font-black">{h} cm</td>
                        <td className="py-1.5 px-2 border border-white/10 text-sky-200">&lt; {(18.5 * h2).toFixed(1)}</td>
                        <td className="py-1.5 px-2 border border-white/10 text-emerald-300 font-black">{(18.5 * h2).toFixed(1)} – {(22.9 * h2).toFixed(1)} kg</td>
                        <td className="py-1.5 px-2 border border-white/10 text-amber-200">{(23 * h2).toFixed(1)} – {(24.9 * h2).toFixed(1)}</td>
                        <td className="py-1.5 px-2 border border-white/10 text-orange-200">{(25 * h2).toFixed(1)} – {(29.9 * h2).toFixed(1)}</td>
                        <td className="py-1.5 px-2 border border-white/10 text-rose-200">≥ {(30 * h2).toFixed(1)}</td>
                        <td className="py-1.5 px-2 border border-white/10 text-pink-200">&lt; {Math.round(h * 0.5)} cm</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================== */}
      {/* TAB 2: DAILY CALORIE & EXERCISE DIARY                              */}
      {/* ================================================================== */}
      {subTab === 'diary' && (
        <div className="space-y-4">
          {/* Date picker & Daily Calorie Summary */}
          <div className="studio-surface rounded-[26px] p-4 sm:p-5 border border-cyan-300/20 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm sm:text-base font-black text-white">🍽️ Nhật Ký Calo &amp; Vận Động Theo Ngày</h2>
              <input
                type="date"
                value={diaryDate}
                onChange={(e) => setDiaryDate(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-slate-950/85 border border-cyan-400/40 text-white text-xs font-black outline-none"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
              <div className="rounded-2xl bg-sky-500/10 border border-sky-400/30 p-3">
                <div className="text-[10px] font-bold text-sky-200">Nạp vào</div>
                <div className="text-xl font-black text-white font-mono-code">+{diaryTotals.intake}</div>
              </div>
              <div className="rounded-2xl bg-emerald-500/10 border border-emerald-400/30 p-3">
                <div className="text-[10px] font-bold text-emerald-200">Đốt cháy (Tập)</div>
                <div className="text-xl font-black text-white font-mono-code">−{diaryTotals.burned}</div>
              </div>
              <div className="rounded-2xl bg-pink-500/10 border border-pink-400/30 p-3">
                <div className="text-[10px] font-bold text-pink-200">Calo ròng (Net)</div>
                <div className="text-xl font-black text-white font-mono-code">{diaryTotals.net}</div>
              </div>
              <div className={`rounded-2xl p-3 border ${diaryTotals.remaining >= 0 ? 'bg-amber-500/10 border-amber-400/30' : 'bg-rose-500/15 border-rose-400/40'}`}>
                <div className="text-[10px] font-bold text-slate-200">{diaryTotals.remaining >= 0 ? 'Còn lại được ăn' : 'Vượt mục tiêu'}</div>
                <div className={`text-xl font-black font-mono-code ${diaryTotals.remaining >= 0 ? 'text-amber-300' : 'text-rose-300'}`}>
                  {diaryTotals.remaining >= 0 ? diaryTotals.remaining : `+${Math.abs(diaryTotals.remaining)}`}
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-[11px] font-bold text-slate-300">
                <span>Tiến độ Calo so với mục tiêu ({metrics.targetKcal} kcal)</span>
                <span className="font-mono-code">{progressPctToday}%</span>
              </div>
              <div className="h-3 rounded-full bg-slate-950/90 overflow-hidden border border-white/10">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    diaryTotals.remaining >= 0 ? 'bg-gradient-to-r from-cyan-400 via-emerald-400 to-amber-300' : 'bg-gradient-to-r from-rose-500 to-orange-500'
                  }`}
                  style={{ width: `${progressPctToday}%` }}
                />
              </div>
            </div>

            {/* Real-time Macro progress today */}
            <div className="grid grid-cols-3 gap-2.5 text-[11px]">
              {[
                { label: 'Đạm', cur: diaryTotals.protein, goal: metrics.macros.proteinG, color: 'text-pink-300', bar: 'bg-pink-400' },
                { label: 'Carb', cur: diaryTotals.carb, goal: metrics.macros.carbG, color: 'text-sky-300', bar: 'bg-sky-400' },
                { label: 'Béo', cur: diaryTotals.fat, goal: metrics.macros.fatG, color: 'text-amber-300', bar: 'bg-amber-400' }
              ].map((m) => (
                <div key={m.label} className="space-y-1">
                  <div className="flex justify-between font-bold">
                    <span className={m.color}>{m.label}</span>
                    <span className="text-white font-mono-code">{m.cur}/{m.goal}g</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-950 overflow-hidden">
                    <div className={`h-full rounded-full ${m.bar}`} style={{ width: `${Math.min(100, Math.round((m.cur / Math.max(1, m.goal)) * 100))}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Add Meal */}
            <div className="studio-surface rounded-[26px] p-4 space-y-3 border border-pink-300/20">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-black text-white flex items-center gap-1.5">
                  <Utensils className="w-4 h-4 text-pink-300" /> Ghi Bữa Ăn Nhanh
                </h3>
                <select
                  value={mealType}
                  onChange={(e) => setMealType(e.target.value)}
                  className="px-2.5 py-1 rounded-xl bg-slate-950 border border-white/15 text-xs font-bold text-white outline-none"
                >
                  {Object.entries(MEAL_TYPE_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>{v.icon} Bữa {v.label}</option>
                  ))}
                </select>
              </div>

              <input
                type="text"
                placeholder="🔍 Tìm món ăn Việt / Eat Clean (vd: cơm, phở, ức gà...)"
                value={foodSearch}
                onChange={(e) => setFoodSearch(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950/80 border border-white/15 text-xs text-white outline-none"
              />

              <div className="max-h-48 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-1.5 pr-1">
                {filteredFoods.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => handleAddQuickFood(f)}
                    className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl bg-slate-950/65 hover:bg-pink-500/20 border border-white/10 hover:border-pink-300/40 text-left transition cursor-pointer active:scale-95"
                  >
                    <span className="text-[11px] font-bold text-slate-100 truncate">{f.icon} {f.name}</span>
                    <span className="text-[10px] font-black text-amber-300 font-mono-code shrink-0">+{f.kcal}</span>
                  </button>
                ))}
              </div>

              <form onSubmit={handleAddCustomMeal} className="pt-2 border-t border-white/10 space-y-2">
                <div className="grid grid-cols-3 gap-1.5">
                  <input type="text" placeholder="Tên món tự nhập" value={mealName} onChange={(e) => setMealName(e.target.value)} className="col-span-2 px-2.5 py-1.5 rounded-xl bg-slate-950 border border-white/15 text-xs text-white outline-none" />
                  <input type="number" placeholder="Kcal*" value={mealKcal} onChange={(e) => setMealKcal(e.target.value)} className="px-2.5 py-1.5 rounded-xl bg-slate-950 border border-white/15 text-xs text-white outline-none" />
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  <input type="number" step="0.1" placeholder="Đạm (g)" value={mealProtein} onChange={(e) => setMealProtein(e.target.value)} className="px-2 py-1.5 rounded-xl bg-slate-950 border border-white/15 text-xs text-white outline-none" />
                  <input type="number" step="0.1" placeholder="Carb (g)" value={mealCarb} onChange={(e) => setMealCarb(e.target.value)} className="px-2 py-1.5 rounded-xl bg-slate-950 border border-white/15 text-xs text-white outline-none" />
                  <input type="number" step="0.1" placeholder="Béo (g)" value={mealFat} onChange={(e) => setMealFat(e.target.value)} className="px-2 py-1.5 rounded-xl bg-slate-950 border border-white/15 text-xs text-white outline-none" />
                  <button type="submit" className="rounded-xl bg-pink-500 hover:bg-pink-400 text-white font-black text-xs flex items-center justify-center gap-1 cursor-pointer">
                    <Plus className="w-3.5 h-3.5" /> Thêm
                  </button>
                </div>
              </form>

              {/* Logged Meals List */}
              <div className="space-y-1.5 pt-1">
                {(dayLog.meals || []).map((m) => (
                  <div key={m.id} className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs">
                    <div className="min-w-0">
                      <div className="font-bold text-white truncate">{m.icon} {m.name}</div>
                      <div className="text-[10px] text-slate-400">
                        {MEAL_TYPE_LABELS[m.mealType]?.icon} {MEAL_TYPE_LABELS[m.mealType]?.label} • P {m.protein}g • C {m.carb}g • F {m.fat}g
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono-code font-black text-sky-300">+{m.kcal}</span>
                      <button type="button" onClick={() => setState(deleteMealLog(diaryDate, m.id))} className="text-slate-400 hover:text-rose-400 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Add Exercise */}
            <div className="studio-surface rounded-[26px] p-4 space-y-3 border border-emerald-300/20">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-black text-white flex items-center gap-1.5">
                  <Dumbbell className="w-4 h-4 text-emerald-300" /> Ghi Vận Động &amp; Đốt Calo
                </h3>
                <div className="flex items-center gap-1 text-xs font-bold text-slate-300">
                  <span>Phút:</span>
                  <input
                    type="number"
                    min="5"
                    max="300"
                    value={exMinutes}
                    onChange={(e) => setExMinutes(e.target.value)}
                    className="w-16 px-2 py-1 rounded-xl bg-slate-950 border border-white/15 text-white text-center font-black outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                {EXERCISE_LIBRARY.map((ex) => {
                  const mins = Math.max(5, parseInt(exMinutes, 10) || 30);
                  const est = Math.round(ex.met * (Number(profile.weightKg) || 58) * (mins / 60));
                  return (
                    <button
                      key={ex.id}
                      type="button"
                      onClick={() => handleAddQuickExercise(ex)}
                      className="flex items-center justify-between gap-1.5 px-2.5 py-2 rounded-xl bg-slate-950/65 hover:bg-emerald-500/20 border border-white/10 hover:border-emerald-300/40 text-left transition cursor-pointer active:scale-95"
                    >
                      <span className="text-[11px] font-bold text-slate-100 truncate">{ex.icon} {ex.name}</span>
                      <span className="text-[10px] font-black text-emerald-300 font-mono-code shrink-0">−{est}</span>
                    </button>
                  );
                })}
              </div>

              <form onSubmit={handleAddCustomExercise} className="pt-2 border-t border-white/10 grid grid-cols-4 gap-1.5">
                <input type="text" placeholder="Bài tập khác" value={exName} onChange={(e) => setExName(e.target.value)} className="col-span-2 px-2.5 py-1.5 rounded-xl bg-slate-950 border border-white/15 text-xs text-white outline-none" />
                <input type="number" placeholder="Kcal (tự tính)" value={exKcal} onChange={(e) => setExKcal(e.target.value)} className="px-2 py-1.5 rounded-xl bg-slate-950 border border-white/15 text-xs text-white outline-none" />
                <button type="submit" className="rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center justify-center gap-1 cursor-pointer">
                  <Plus className="w-3.5 h-3.5" /> Thêm
                </button>
              </form>

              <div className="space-y-1.5 pt-1">
                {(dayLog.exercises || []).map((ex) => (
                  <div key={ex.id} className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs">
                    <div className="font-bold text-white truncate">{ex.icon} {ex.name} <span className="text-slate-400 font-normal">({ex.minutes} phút)</span></div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono-code font-black text-emerald-300">−{ex.kcalBurned}</span>
                      <button type="button" onClick={() => setState(deleteExerciseLog(diaryDate, ex.id))} className="text-slate-400 hover:text-rose-400 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================== */}
      {/* TAB 3: WAVE & BAR CHARTS + WEEKLY WEIGHT-LOSS ROADMAP              */}
      {/* ================================================================== */}
      {subTab === 'charts' && (
        <div className="space-y-4">
          {/* Chart 1: Smooth Wave Chart (Weight / BMI / Body Fat / Waist) */}
          <div className="studio-surface rounded-[26px] p-4 sm:p-5 border border-pink-300/20 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-black text-white">🌊 Biểu Đồ Sóng Cân Nặng, BMI, % Mỡ &amp; Vòng Eo</h3>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'weightKg', label: 'Cân nặng (kg)', color: '#f472b6', unit: 'kg', target: profile.targetWeightKg },
                  { id: 'bmi', label: 'BMI', color: '#38bdf8', unit: 'BMI', target: metrics.targetBmi },
                  { id: 'bodyFatPct', label: '% Mỡ', color: '#fbbf24', unit: '%', target: profile.gender === 'male' ? 15 : 22 },
                  { id: 'waistCm', label: 'Vòng eo (cm)', color: '#a78bfa', unit: 'cm', target: Math.round((Number(profile.heightCm) || 160) * 0.45) }
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setChartMetric(m.id)}
                    className={`px-2.5 py-1 rounded-xl text-[10.5px] font-black border cursor-pointer ${
                      chartMetric === m.id ? 'bg-pink-500/25 border-pink-300 text-white' : 'bg-slate-950/60 border-white/10 text-slate-400'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
                {[
                  { id: '7', label: '7 ngày' },
                  { id: '30', label: '30 ngày' },
                  { id: 'all', label: 'Tất cả' }
                ].map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setChartRange(r.id)}
                    className={`px-2.5 py-1 rounded-xl text-[10.5px] font-black border cursor-pointer ${
                      chartRange === r.id ? 'bg-cyan-500/25 border-cyan-300 text-white' : 'bg-slate-950/60 border-white/10 text-slate-400'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>
            <SmoothWaveChart
              points={historyChartPoints}
              targetValue={
                chartMetric === 'weightKg' ? profile.targetWeightKg
                  : chartMetric === 'bmi' ? metrics.targetBmi
                    : chartMetric === 'bodyFatPct' ? (profile.gender === 'male' ? 15 : 22)
                      : Math.round((Number(profile.heightCm) || 160) * 0.45)
              }
              valueKey={chartMetric}
              unit={chartMetric === 'weightKg' ? 'kg' : chartMetric === 'bmi' ? 'BMI' : chartMetric === 'bodyFatPct' ? '%' : 'cm'}
              strokeColor={chartMetric === 'weightKg' ? '#f472b6' : chartMetric === 'bmi' ? '#38bdf8' : chartMetric === 'bodyFatPct' ? '#fbbf24' : '#a78bfa'}
            />
          </div>

          {/* Chart 2: Regional 6-Zone Body Fat Column Bar Chart */}
          <div className="studio-surface rounded-[26px] p-4 sm:p-5 border border-amber-300/20 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-black text-white">📊 Biểu Đồ Cột Phân Bố Mỡ Theo 6 Vùng Cơ Thể</h3>
              <div className="flex items-center gap-2 text-[10px] font-bold">
                <span className="text-pink-300">■ Thực tế của bạn (%)</span>
                <span className="text-slate-400">■ Ngưỡng chuẩn tối đa (%)</span>
              </div>
            </div>
            <RegionalFatBarChart zones={regionalData.zones} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Chart 3: Calorie 10-day Bar Chart */}
            <div className="studio-surface rounded-[26px] p-4 sm:p-5 border border-cyan-300/20 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-black text-white">🔥 Biểu Đồ Cột Calo 10 Ngày Gần Nhất</h3>
                <div className="flex items-center gap-2 text-[10px] font-bold">
                  <span className="text-sky-300">■ Nạp vào</span>
                  <span className="text-emerald-300">■ Đốt cháy</span>
                </div>
              </div>
              <CalorieBarChart dailySeries={calorieSeries10d} targetKcal={metrics.targetKcal} />
            </div>

            {/* Chart 4: Combo Wave + Bar Weekly Forecast */}
            <div className="studio-surface rounded-[26px] p-4 sm:p-5 border border-emerald-300/20 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-black text-white">🎯 Sóng &amp; Cột Dự Báo Đạt {profile.targetWeightKg} kg</h3>
                <span className="text-[10px] font-bold text-cyan-300">Cột = kg tích lũy</span>
              </div>
              <SmoothWaveChart
                points={forecastChartPoints}
                targetValue={profile.targetWeightKg}
                valueKey="weightKg"
                unit="kg"
                strokeColor="#34d399"
                showBars
                barKey="deltaAbs"
                emptyText="Chọn chế độ giảm/tăng cân cùng chiều với cân nặng mục tiêu để xem biểu đồ sóng & cột dự báo."
              />
            </div>
          </div>

          {/* Suggested 4-Meal Plan */}
          <div className="studio-surface rounded-[26px] p-4 sm:p-5 border border-amber-300/20 space-y-3">
            <h3 className="text-sm font-black text-white">🥗 Thực Đơn Gợi Ý 4 Bữa ({metrics.targetKcal} kcal/ngày)</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {metrics.mealPlan.map((mp) => (
                <div key={mp.key} className="rounded-2xl bg-slate-950/70 border border-white/10 p-3 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-white">{mp.icon} {mp.title}</span>
                    <span className="text-[11px] font-mono-code font-black text-amber-300">{mp.kcal} kcal</span>
                  </div>
                  <div className="text-[10px] font-bold text-pink-300">{mp.pct}% tổng ngày</div>
                  <p className="text-[11px] text-slate-300 leading-relaxed pt-1">{mp.suggestion}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ================================================================== */}
      {/* TAB 4: FULL SAVED HISTORY                                          */}
      {/* ================================================================== */}
      {subTab === 'history' && (
        <div className="studio-surface rounded-[26px] p-4 sm:p-5 border border-pink-300/20 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm sm:text-base font-black text-white">📜 Toàn Bộ Lịch Sử Cân Nặng &amp; BMI ({state.checkIns.length} mốc)</h3>
            <span className="text-[11px] font-bold text-emerald-300">Lưu vĩnh viễn &amp; đồng bộ Cloud 100%</span>
          </div>

          {state.checkIns.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400">
              Chưa có mốc lịch sử nào. Quay lại tab <strong>Tính BMI &amp; Calo</strong> và bấm <strong>Lưu Mốc Cân Nặng</strong> nhé!
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-white/15 text-[10.5px] uppercase text-slate-400">
                    <th className="py-2 px-2">Ngày</th>
                    <th className="py-2 px-2">Cân nặng</th>
                    <th className="py-2 px-2">Thay đổi</th>
                    <th className="py-2 px-2">BMI</th>
                    <th className="py-2 px-2">% Mỡ</th>
                    <th className="py-2 px-2">Eo</th>
                    <th className="py-2 px-2">Ghi chú</th>
                    <th className="py-2 px-2 text-right">Xóa</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {state.checkIns.map((row, idx) => {
                    const prev = state.checkIns[idx + 1];
                    const delta = prev ? Number((row.weightKg - prev.weightKg).toFixed(1)) : 0;
                    return (
                      <tr key={row.id} className="hover:bg-white/[0.03]">
                        <td className="py-2.5 px-2 font-mono-code font-bold text-slate-200 whitespace-nowrap">{shortDateLabel(row.date)}/{row.date.slice(0, 4)}</td>
                        <td className="py-2.5 px-2 font-mono-code font-black text-white">{row.weightKg} kg</td>
                        <td className={`py-2.5 px-2 font-mono-code font-black ${delta < 0 ? 'text-emerald-300' : delta > 0 ? 'text-rose-300' : 'text-slate-500'}`}>
                          {prev ? (delta > 0 ? `+${delta}` : delta) : '—'}
                        </td>
                        <td className="py-2.5 px-2 font-mono-code font-bold text-cyan-300">{row.bmi}</td>
                        <td className="py-2.5 px-2 font-mono-code text-amber-200">{row.bodyFatPct}%</td>
                        <td className="py-2.5 px-2 font-mono-code text-slate-300">{row.waistCm ? `${row.waistCm}cm` : '—'}</td>
                        <td className="py-2.5 px-2 text-slate-300 max-w-[180px] truncate">{row.note || '—'}</td>
                        <td className="py-2.5 px-2 text-right">
                          <button
                            type="button"
                            onClick={() => setState(deleteBmiCheckIn(row.id))}
                            className="p-1.5 rounded-lg hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 cursor-pointer"
                            title="Xóa mốc này"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
