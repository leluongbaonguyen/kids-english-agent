import { useState, useEffect, useMemo } from 'react';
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
  AlertTriangle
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
  computeBmiMetrics
} from '../services/bmiHealthService.js';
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
// SVG CHART 3: LINE CHART (WEIGHT / BMI HISTORY OR FORECAST)
// ============================================================================
function TrendLineChart({ points, targetValue, valueKey = 'weightKg', unit = 'kg', strokeColor = '#f472b6', emptyText }) {
  if (!points || points.length === 0) {
    return (
      <div className="h-52 rounded-2xl border border-dashed border-white/15 bg-slate-950/40 flex items-center justify-center text-xs text-slate-400 p-4 text-center">
        {emptyText || 'Chưa có dữ liệu biểu đồ. Hãy bấm "Lưu mốc cân nặng" để bắt đầu vẽ biểu đồ!'}
      </div>
    );
  }

  const width = 580;
  const height = 210;
  const padL = 42;
  const padR = 20;
  const padT = 20;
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

  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(i).toFixed(1)} ${toY(p[valueKey]).toFixed(1)}`)
    .join(' ');
  const areaPath = points.length > 1
    ? `${linePath} L ${toX(points.length - 1).toFixed(1)} ${(padT + plotH).toFixed(1)} L ${toX(0).toFixed(1)} ${(padT + plotH).toFixed(1)} Z`
    : '';

  const yTicks = [minVal, minVal + span * 0.33, minVal + span * 0.66, maxVal];
  const labelStep = Math.max(1, Math.ceil(points.length / 7));
  const gradId = `grad_${valueKey}_${strokeColor.replace('#', '')}`;

  return (
    <div className="w-full overflow-x-auto no-scrollbar">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full min-w-[340px] h-auto select-none">
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={strokeColor} stopOpacity="0.38" />
            <stop offset="100%" stopColor={strokeColor} stopOpacity="0.02" />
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

        {targetValue > 0 && (
          <g>
            <line
              x1={padL}
              y1={toY(targetValue)}
              x2={width - padR}
              y2={toY(targetValue)}
              stroke="#34d399"
              strokeWidth="1.5"
              strokeDasharray="6 4"
            />
            <text x={width - padR - 4} y={toY(targetValue) - 5} textAnchor="end" fontSize="10" fill="#34d399" fontWeight="800">
              Mục tiêu: {targetValue} {unit}
            </text>
          </g>
        )}

        {areaPath && <path d={areaPath} fill={`url(#${gradId})`} />}
        <path d={linePath} fill="none" stroke={strokeColor} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

        {points.map((p, i) => {
          const cx = toX(i);
          const cy = toY(p[valueKey]);
          const showLabel = i === 0 || i === points.length - 1 || i % labelStep === 0;
          return (
            <g key={p.id || i}>
              <circle cx={cx} cy={cy} r="4.5" fill="#0f172a" stroke={strokeColor} strokeWidth="2.5">
                <title>{`${p.label}: ${p[valueKey]} ${unit}`}</title>
              </circle>
              {(points.length <= 10 || i === points.length - 1 || i === 0) && (
                <text x={cx} y={cy - 9} textAnchor="middle" fontSize="9.5" fill="#ffffff" fontWeight="800">
                  {p[valueKey]}
                </text>
              )}
              {showLabel && (
                <text x={cx} y={height - 10} textAnchor="middle" fontSize="9.5" fill="#cbd5e1" fontWeight="700">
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
  const [chartMetric, setChartMetric] = useState('weightKg'); // weightKg | bmi

  useEffect(() => {
    const unsub = subscribeBmiUpdates((next) => {
      setState(next);
      setSyncStatus(getCloudSyncStatus());
    });
    const timer = setInterval(() => setSyncStatus(getCloudSyncStatus()), 3000);
    return () => {
      unsub();
      clearInterval(timer);
    };
  }, []);

  const profile = state.profile;
  const metrics = useMemo(() => computeBmiMetrics(profile), [profile]);

  const handleProfileChange = (field, value) => {
    const next = saveBmiProfile({ [field]: value });
    setState(next);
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
      ...state
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bmi-calo-report-${getTodayDateStr()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    addToast?.('📥 Đã xuất toàn bộ báo cáo BMI, Calo & Lịch sử!', 'success');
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
    return filtered.map((c) => ({
      id: c.id,
      label: shortDateLabel(c.date),
      weightKg: c.weightKg,
      bmi: c.bmi
    }));
  }, [state.checkIns, chartRange]);

  // Forecast chart series
  const forecastChartPoints = useMemo(() => {
    return metrics.weeklyForecast.map((w) => ({
      id: `w_${w.week}`,
      label: w.week === 0 ? 'Nay' : `T${w.week}`,
      weightKg: w.weightKg,
      bmi: w.bmi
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
              onClick={handleExportReport}
              className="px-2.5 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-slate-200 text-[11px] font-black flex items-center gap-1 cursor-pointer transition active:scale-95"
              title="Xuất toàn bộ báo cáo JSON"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Xuất JSON</span>
            </button>
          </div>
        </div>

        {/* 4 Clean Sub-Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 sm:gap-2">
          {[
            { id: 'overview', label: 'Tính BMI & Calo', icon: Scale },
            { id: 'diary', label: 'Nhật Ký Ăn & Tập', icon: Utensils },
            { id: 'charts', label: 'Biểu Đồ & Lộ Trình', icon: TrendingDown },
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

            {/* Numeric inputs */}
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Chiều cao (cm)', field: 'heightCm', step: '0.5', min: 100, max: 230 },
                { label: 'Cân nặng (kg)', field: 'weightKg', step: '0.1', min: 25, max: 250 },
                { label: 'Mục tiêu (kg)', field: 'targetWeightKg', step: '0.1', min: 25, max: 250 },
                { label: 'Tuổi', field: 'age', step: '1', min: 8, max: 100 },
                { label: 'Vòng eo (cm, tùy chọn)', field: 'waistCm', step: '0.5', min: 0, max: 180 }
              ].map((inp) => (
                <label key={inp.field} className={`space-y-1 ${inp.field === 'waistCm' ? 'col-span-2' : ''}`}>
                  <span className="text-[11px] font-bold text-slate-300">{inp.label}</span>
                  <input
                    type="number"
                    step={inp.step}
                    min={inp.min}
                    max={inp.max}
                    value={profile[inp.field]}
                    onChange={(e) => handleProfileChange(inp.field, parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-2xl bg-slate-950/80 border border-white/15 focus:border-pink-400 text-white font-black text-sm outline-none"
                  />
                </label>
              ))}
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
      {/* TAB 3: CHARTS & WEEKLY WEIGHT-LOSS ROADMAP                         */}
      {/* ================================================================== */}
      {subTab === 'charts' && (
        <div className="space-y-4">
          {/* Chart 1: Weight / BMI History */}
          <div className="studio-surface rounded-[26px] p-4 sm:p-5 border border-pink-300/20 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-black text-white">📈 Biểu Đồ Cân Nặng &amp; BMI Thực Tế</h3>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'weightKg', label: 'Cân nặng (kg)' },
                  { id: 'bmi', label: 'BMI' }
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
            <TrendLineChart
              points={historyChartPoints}
              targetValue={chartMetric === 'weightKg' ? profile.targetWeightKg : metrics.targetBmi}
              valueKey={chartMetric}
              unit={chartMetric === 'weightKg' ? 'kg' : 'BMI'}
              strokeColor={chartMetric === 'weightKg' ? '#f472b6' : '#38bdf8'}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Chart 2: Calorie 10-day Bar Chart */}
            <div className="studio-surface rounded-[26px] p-4 sm:p-5 border border-cyan-300/20 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-black text-white">🔥 Biểu Đồ Calo 10 Ngày Gần Nhất</h3>
                <div className="flex items-center gap-2 text-[10px] font-bold">
                  <span className="text-sky-300">■ Nạp vào</span>
                  <span className="text-emerald-300">■ Đốt cháy</span>
                </div>
              </div>
              <CalorieBarChart dailySeries={calorieSeries10d} targetKcal={metrics.targetKcal} />
            </div>

            {/* Chart 3: Weekly Forecast */}
            <div className="studio-surface rounded-[26px] p-4 sm:p-5 border border-emerald-300/20 space-y-3">
              <h3 className="text-sm font-black text-white">🎯 Dự Báo Lộ Trình Đạt {profile.targetWeightKg} kg</h3>
              <TrendLineChart
                points={forecastChartPoints}
                targetValue={profile.targetWeightKg}
                valueKey="weightKg"
                unit="kg"
                strokeColor="#34d399"
                emptyText="Chọn mục tiêu giảm/tăng cân phù hợp với cân nặng mục tiêu để xem đường dự báo từng tuần."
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
