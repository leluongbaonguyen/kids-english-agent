import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  Calendar,
  CheckCircle2,
  Circle,
  Cloud,
  Droplets,
  Flame,
  History,
  Save,
  Sparkles,
  Trash2
} from 'lucide-react';
import {
  PLANNER_CATEGORIES,
  PLANNER_MOODS,
  computeDailySummaryMetrics,
  deleteDailySummary,
  getTodayDateStr,
  saveDailySummary
} from '../services/dailyPlannerService.js';
import { syncCloudVaultNow } from '../services/userStateVault.js';
import { awardLearningStars } from '../services/learningProgressHub.js';
import { playClickSound, playMatchSound } from '../utils/gameAudio.js';

const GRADE_STYLES = {
  S: 'from-amber-400 via-pink-500 to-fuchsia-500 text-white border-amber-300/70',
  A: 'from-emerald-400 via-teal-500 to-cyan-500 text-white border-emerald-300/70',
  B: 'from-sky-500 to-indigo-500 text-white border-sky-300/60',
  C: 'from-slate-600 to-slate-700 text-slate-100 border-white/20'
};

function formatDateVi(dateStr) {
  const parts = String(dateStr || '').split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return dateStr;
  const dt = new Date(parts[0], parts[1] - 1, parts[2]);
  if (Number.isNaN(dt.getTime())) return dateStr;
  return dt.toLocaleDateString('vi-VN', {
    weekday: 'short',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
}

export default function DailyPlannerSummaryPanel({
  items,
  waterMl,
  settings,
  summaries,
  onToggleItemDone,
  onDrinkWater,
  onSummariesChanged,
  addToast
}) {
  const todayStr = getTodayDateStr();
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [mood, setMood] = useState('good');
  const [highlight, setHighlight] = useState('');
  const [tomorrowFocus, setTomorrowFocus] = useState('');
  const [note, setNote] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const savedRecord = summaries?.[selectedDate] || null;
  const isToday = selectedDate === todayStr;

  const liveMetrics = useMemo(() => {
    const effectiveWater = isToday ? waterMl : Number(savedRecord?.waterMl) || 0;
    return computeDailySummaryMetrics(items, selectedDate, effectiveWater, settings);
  }, [items, selectedDate, isToday, waterMl, savedRecord?.waterMl, settings]);

  // Display live metrics for today; for past days prefer saved snapshot metrics if tasks changed later
  const metrics = useMemo(() => {
    if (isToday || !savedRecord?.metricsSnapshot) return liveMetrics;
    return {
      ...liveMetrics,
      ...savedRecord.metricsSnapshot,
      unfinishedItems: liveMetrics.unfinishedItems
    };
  }, [isToday, savedRecord, liveMetrics]);

  useEffect(() => {
    const rec = summaries?.[selectedDate];
    if (rec) {
      setMood(rec.mood || 'good');
      setHighlight(rec.highlight || '');
      setTomorrowFocus(rec.tomorrowFocus || '');
      setNote(rec.note || '');
    } else {
      setMood(metrics.disciplineScore >= 85 ? 'great' : metrics.disciplineScore >= 60 ? 'good' : 'ok');
      setHighlight('');
      setTomorrowFocus('');
      setNote('');
    }
  }, [selectedDate, savedRecord?.updatedAt]);

  const historyList = useMemo(() => {
    return Object.values(summaries || {})
      .filter((row) => row && typeof row === 'object' && typeof row.date === 'string')
      .sort((a, b) => String(b.date).localeCompare(String(a.date)));
  }, [summaries]);

  const recentAvg = useMemo(() => {
    const recent = historyList.slice(0, 7);
    if (recent.length === 0) return null;
    const avgPct = Math.round(recent.reduce((s, r) => s + (Number(r.pct) || 0), 0) / recent.length);
    const avgScore = Math.round(recent.reduce((s, r) => s + (Number(r.disciplineScore) || 0), 0) / recent.length);
    return { days: recent.length, avgPct, avgScore };
  }, [historyList]);

  const handleSaveSummary = async (e) => {
    e?.preventDefault?.();
    setIsSaving(true);
    try {
      const alreadyRewarded = Boolean(savedRecord?.rewarded);
      const payload = {
        mood,
        highlight,
        tomorrowFocus,
        note,
        total: liveMetrics.total,
        done: liveMetrics.done,
        pct: liveMetrics.pct,
        caloriesPlanned: liveMetrics.caloriesPlanned,
        caloriesDone: liveMetrics.caloriesDone,
        waterMl: liveMetrics.waterMl,
        waterGoalMl: liveMetrics.waterGoalMl,
        disciplineScore: liveMetrics.disciplineScore,
        grade: liveMetrics.grade,
        gradeLabel: liveMetrics.gradeLabel,
        rewarded: true,
        metricsSnapshot: {
          total: liveMetrics.total,
          done: liveMetrics.done,
          remaining: liveMetrics.remaining,
          pct: liveMetrics.pct,
          highTotal: liveMetrics.highTotal,
          highDone: liveMetrics.highDone,
          caloriesPlanned: liveMetrics.caloriesPlanned,
          caloriesDone: liveMetrics.caloriesDone,
          waterMl: liveMetrics.waterMl,
          waterGoalMl: liveMetrics.waterGoalMl,
          waterPct: liveMetrics.waterPct,
          disciplineScore: liveMetrics.disciplineScore,
          grade: liveMetrics.grade,
          gradeLabel: liveMetrics.gradeLabel,
          byCategory: liveMetrics.byCategory
        }
      };

      const { summaries: nextMap } = saveDailySummary(selectedDate, payload);
      onSummariesChanged?.(nextMap);

      if (!alreadyRewarded && isToday) {
        try {
          awardLearningStars(25, 'daily_summary', `Tổng kết ngày ${selectedDate}`);
        } catch {}
      }
      playMatchSound();

      await syncCloudVaultNow(true).catch(() => {});
      addToast?.(
        !alreadyRewarded && isToday
          ? `🌙 Đã lưu Tổng Kết Ngày ${selectedDate} (+25 ⭐) & đồng bộ toàn thiết bị!`
          : `✅ Đã cập nhật Tổng Kết Ngày ${selectedDate} & đồng bộ toàn thiết bị!`,
        'success'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteRecord = async (dateKey) => {
    playClickSound();
    const nextMap = deleteDailySummary(dateKey);
    onSummariesChanged?.(nextMap);
    await syncCloudVaultNow(true).catch(() => {});
    addToast?.(`🗑️ Đã xóa bản tổng kết ngày ${dateKey}.`, 'info');
  };

  const gradeClass = GRADE_STYLES[metrics.grade] || GRADE_STYLES.C;

  return (
    <div className="space-y-4">
      {/* 1. HEADER & LIVE SCORE SNAPSHOT */}
      <section className="studio-surface rounded-2xl p-4 border border-white/12 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${gradeClass} border flex flex-col items-center justify-center shadow-lg shrink-0`}
            >
              <span className="text-[9px] font-black uppercase leading-none opacity-90">Hạng</span>
              <span className="text-xl font-black leading-none mt-0.5">{metrics.grade}</span>
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base sm:text-lg font-black text-white font-heading">
                  🌙 Tổng Kết Cuối Ngày
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-white/10 border border-white/15 text-[10px] font-black text-amber-200">
                  {metrics.disciplineScore}/100 điểm • {metrics.gradeLabel}
                </span>
                {savedRecord && (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-[10px] font-black text-emerald-300">
                    ✅ Đã chốt &amp; đồng bộ
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                {formatDateVi(selectedDate)} {isToday ? '• Hôm nay' : '• Xem lại ngày cũ'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <label className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-950 border border-white/15 text-xs text-slate-200">
              <Calendar className="w-3.5 h-3.5 text-cyan-400" />
              <input
                type="date"
                value={selectedDate}
                max={todayStr}
                onChange={(e) => {
                  if (e.target.value) setSelectedDate(e.target.value);
                }}
                className="bg-transparent text-xs font-bold text-white focus:outline-none cursor-pointer"
              />
            </label>
            {!isToday && (
              <button
                type="button"
                onClick={() => setSelectedDate(todayStr)}
                className="px-2.5 py-1.5 rounded-xl bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 text-xs font-black cursor-pointer"
              >
                Hôm nay
              </button>
            )}
          </div>
        </div>

        {/* 4 Compact Summary KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          <div className="rounded-xl bg-slate-950/80 border border-white/10 p-3 space-y-1">
            <div className="text-[11px] font-bold text-slate-400">Hoàn thành công việc</div>
            <div className="flex items-baseline justify-between">
              <span className="text-lg font-black text-white">
                {metrics.done}/{metrics.total}
              </span>
              <span className="text-xs font-black text-emerald-300">{metrics.pct}%</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400 transition-all duration-300"
                style={{ width: `${metrics.pct}%` }}
              />
            </div>
          </div>

          <div className="rounded-xl bg-slate-950/80 border border-white/10 p-3 space-y-1">
            <div className="text-[11px] font-bold text-slate-400">Việc ưu tiên cao</div>
            <div className="flex items-baseline justify-between">
              <span className="text-lg font-black text-white">
                {metrics.highDone}/{metrics.highTotal}
              </span>
              <span className="text-[11px] font-bold text-rose-300">
                {metrics.highTotal > 0 ? `${Math.round((metrics.highDone / metrics.highTotal) * 100)}%` : '—'}
              </span>
            </div>
            <div className="text-[10px] text-slate-400">
              Còn lại: {metrics.remaining} mục chưa tích
            </div>
          </div>

          <div className="rounded-xl bg-slate-950/80 border border-white/10 p-3 space-y-1">
            <div className="text-[11px] font-bold text-slate-400 flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-orange-400" /> Dinh dưỡng / Calo
            </div>
            <div className="text-lg font-black text-white">
              {metrics.caloriesDone.toLocaleString()}
              <span className="text-xs font-bold text-slate-400">
                {' '}
                / {metrics.caloriesPlanned.toLocaleString()} kcal
              </span>
            </div>
            <div className="text-[10px] text-slate-400">Mục tiêu ngày: {metrics.calorieGoal.toLocaleString()} kcal</div>
          </div>

          <div className="rounded-xl bg-slate-950/80 border border-cyan-400/20 p-3 space-y-1">
            <div className="flex items-center justify-between text-[11px] font-bold text-cyan-200">
              <span className="flex items-center gap-1">
                <Droplets className="w-3.5 h-3.5 text-cyan-400" /> Nước uống
              </span>
              {isToday && onDrinkWater && (
                <button
                  type="button"
                  onClick={onDrinkWater}
                  className="px-1.5 py-0.5 rounded bg-cyan-500/25 hover:bg-cyan-500/40 text-[10px] font-black text-cyan-100 cursor-pointer"
                >
                  +250ml
                </button>
              )}
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-lg font-black text-white">
                {metrics.waterMl}
                <span className="text-xs font-bold text-slate-400">/{metrics.waterGoalMl}ml</span>
              </span>
              <span className="text-xs font-black text-cyan-300">{metrics.waterPct}%</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-400 to-cyan-300 transition-all duration-300"
                style={{ width: `${metrics.waterPct}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. CATEGORY BREAKDOWN + REFLECTION SAVE FORM */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Category Breakdown & Quick Complete Remaining */}
        <div className="lg:col-span-5 space-y-3">
          <div className="studio-surface rounded-2xl p-4 border border-white/10 space-y-2.5">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-300">
              📊 Hoàn thành theo nhóm
            </h3>
            <div className="space-y-2">
              {(metrics.byCategory || []).map((cat) => (
                <div key={cat.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-200">
                      {cat.emoji} {cat.shortLabel}
                    </span>
                    <span className="font-mono-code text-[11px] font-black text-slate-300">
                      {cat.done}/{cat.total} ({cat.pct}%)
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-fuchsia-400 to-cyan-400 transition-all duration-300"
                      style={{ width: `${cat.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="studio-surface rounded-2xl p-4 border border-white/10 space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-black uppercase tracking-wider text-amber-200">
                ⏳ Chưa hoàn thành ({metrics.unfinishedItems?.length || 0})
              </h3>
              {isToday && metrics.unfinishedItems?.length > 0 && (
                <span className="text-[10px] text-slate-400">Bấm tích trực tiếp tại đây</span>
              )}
            </div>

            {!metrics.unfinishedItems || metrics.unfinishedItems.length === 0 ? (
              <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-xs font-bold text-emerald-200 flex items-center gap-2">
                <Award className="w-4 h-4 shrink-0" />
                Tuyệt vời! Bạn đã hoàn thành 100% kế hoạch trong ngày.
              </div>
            ) : (
              <div className="max-h-56 overflow-y-auto custom-scrollbar divide-y divide-white/[0.06] rounded-xl border border-white/10 bg-slate-950/75">
                {metrics.unfinishedItems.map((u) => {
                  const fullItem = items.find((x) => x.id === u.id);
                  const cat = PLANNER_CATEGORIES.find((c) => c.id === u.category);
                  return (
                    <div key={u.id} className="px-3 py-2 flex items-center justify-between gap-2 text-xs">
                      <button
                        type="button"
                        disabled={!fullItem}
                        onClick={() => fullItem && onToggleItemDone?.(fullItem, selectedDate)}
                        className="flex items-center gap-2 min-w-0 text-left cursor-pointer group"
                      >
                        <Circle className="w-4 h-4 text-slate-400 group-hover:text-emerald-400 shrink-0" />
                        <span className="font-mono-code text-[11px] text-cyan-300 shrink-0">{u.startTime}</span>
                        <span className="text-slate-200 group-hover:text-white truncate">
                          {cat?.emoji} {u.title}
                        </span>
                      </button>
                      {u.priority === 'high' && (
                        <span className="text-[10px] font-black text-rose-300 shrink-0">🔥</span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right: Reflection Form & Save/Sync */}
        <form
          onSubmit={handleSaveSummary}
          className="lg:col-span-7 studio-surface rounded-2xl p-4 border border-pink-400/25 space-y-3.5"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-black text-white flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-300" />
              Nhật Ký Chốt Ngày &amp; Lưu Đám Mây
            </h3>
            <span className="text-[10px] font-bold text-cyan-300 flex items-center gap-1">
              <Cloud className="w-3.5 h-3.5" /> Tự động đồng bộ mọi thiết bị
            </span>
          </div>

          {/* Mood selector */}
          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold text-slate-300">Cảm nhận cuối ngày</label>
            <div className="grid grid-cols-5 gap-1.5">
              {PLANNER_MOODS.map((m) => {
                const active = mood === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      playClickSound();
                      setMood(m.id);
                    }}
                    className={`py-2 px-1 rounded-xl border text-center cursor-pointer transition ${
                      active
                        ? 'bg-gradient-to-b from-pink-500/35 to-purple-600/35 border-pink-300 text-white shadow'
                        : 'bg-slate-950/75 border-white/10 text-slate-300 hover:border-white/25'
                    }`}
                  >
                    <div className="text-lg leading-none">{m.emoji}</div>
                    <div className="text-[10px] font-black mt-1 truncate">{m.label}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-[11px] font-bold text-slate-300">
              ✨ Điểm sáng / Việc làm tốt nhất hôm nay
            </label>
            <textarea
              rows={2}
              value={highlight}
              onChange={(e) => setHighlight(e.target.value)}
              placeholder="VD: Hoàn thành trọn vẹn 3 phiên học HSK + uống đủ 2L nước đúng giờ..."
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/15 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:border-pink-400 focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-[11px] font-bold text-slate-300">
              🎯 Ưu tiên số 1 cho ngày mai
            </label>
            <textarea
              rows={2}
              value={tomorrowFocus}
              onChange={(e) => setTomorrowFocus(e.target.value)}
              placeholder="VD: Hoàn thành báo cáo trước 10h sáng và ôn 20 từ vựng mới..."
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/15 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-[11px] font-bold text-slate-300">📝 Ghi chú ngắn (tùy chọn)</label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Cân nặng, giấc ngủ, rút kinh nghiệm nhanh..."
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/15 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:border-indigo-400 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <span className="text-[11px] text-slate-400">
              {savedRecord?.updatedAt
                ? `Lưu lần cuối: ${new Date(savedRecord.updatedAt).toLocaleTimeString('vi-VN', {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}`
                : isToday
                  ? 'Chốt tổng kết hôm nay nhận +25 ⭐'
                  : 'Chưa có bản tổng kết cho ngày này'}
            </span>
            <button
              type="submit"
              disabled={isSaving}
              className="btn-3d-kawaii px-4 py-2.5 rounded-xl bg-gradient-to-r from-pink-500 via-fuchsia-600 to-indigo-600 text-white font-black text-xs sm:text-sm flex items-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              <span>{isSaving ? 'Đang lưu & đồng bộ...' : 'Lưu Tổng Kết & Đồng Bộ'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* 3. PAST SUMMARIES HISTORY TABLE */}
      <section className="studio-surface rounded-2xl p-4 border border-white/10 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-black text-white">
              Lịch Sử Tổng Kết ({historyList.length} ngày)
            </h3>
          </div>
          {recentAvg && (
            <div className="text-[11px] font-bold text-slate-300 bg-slate-950/80 border border-white/10 px-2.5 py-1 rounded-lg">
              TB {recentAvg.days} ngày gần nhất:{' '}
              <strong className="text-emerald-300">{recentAvg.avgPct}%</strong> •{' '}
              <strong className="text-amber-300">{recentAvg.avgScore} điểm</strong>
            </div>
          )}
        </div>

        {historyList.length === 0 ? (
          <div className="p-5 rounded-xl bg-slate-950/60 border border-white/10 text-center text-xs text-slate-400">
            Chưa có lịch sử tổng kết nào. Hãy bấm <strong className="text-white">Lưu Tổng Kết &amp; Đồng Bộ</strong> ở trên để bắt đầu lưu chuỗi kỷ luật mỗi ngày!
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-white/10 bg-slate-950/80">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-white/10 bg-white/[0.04] text-[10px] uppercase tracking-wider text-slate-400">
                  <th className="py-2.5 px-3 font-black">Ngày</th>
                  <th className="py-2.5 px-2 font-black text-center">Hạng</th>
                  <th className="py-2.5 px-2 font-black">Hoàn thành</th>
                  <th className="py-2.5 px-2 font-black hidden sm:table-cell">Nước / Calo</th>
                  <th className="py-2.5 px-2 font-black">Cảm xúc</th>
                  <th className="py-2.5 px-3 font-black">Điểm sáng &amp; Mục tiêu mai</th>
                  <th className="py-2.5 px-2 font-black text-right">Xóa</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {historyList.map((row) => {
                  const moodObj = PLANNER_MOODS.find((m) => m.id === row.mood) || PLANNER_MOODS[1];
                  const active = row.date === selectedDate;
                  return (
                    <tr
                      key={row.date}
                      onClick={() => setSelectedDate(row.date)}
                      className={`cursor-pointer transition ${
                        active ? 'bg-fuchsia-500/15' : 'hover:bg-white/[0.04]'
                      }`}
                    >
                      <td className="py-2.5 px-3 font-mono-code font-bold text-white whitespace-nowrap">
                        {row.date}
                        {row.date === todayStr && (
                          <span className="ml-1.5 px-1.5 py-0.5 rounded bg-cyan-500/25 text-cyan-200 text-[9px] font-sans font-black">
                            Hôm nay
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-2 text-center whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gradient-to-r ${
                            GRADE_STYLES[row.grade] || GRADE_STYLES.C
                          } text-[10px] font-black`}
                        >
                          {row.grade || 'B'} • {Number(row.disciplineScore) || 0}
                        </span>
                      </td>
                      <td className="py-2.5 px-2 whitespace-nowrap">
                        <span className="font-black text-emerald-300">
                          {Number(row.done) || 0}/{Number(row.total) || 0}
                        </span>
                        <span className="text-slate-400 ml-1">({Number(row.pct) || 0}%)</span>
                      </td>
                      <td className="py-2.5 px-2 hidden sm:table-cell whitespace-nowrap text-slate-300">
                        💧 {Number(row.waterMl) || 0}ml
                        {Number(row.caloriesDone) > 0 ? ` • 🔥 ${row.caloriesDone}` : ''}
                      </td>
                      <td className="py-2.5 px-2 whitespace-nowrap text-slate-200">
                        {moodObj.emoji} <span className="hidden md:inline">{moodObj.label}</span>
                      </td>
                      <td className="py-2.5 px-3 max-w-[260px]">
                        <div className="truncate text-slate-200 font-medium">
                          {row.highlight || row.note || '—'}
                        </div>
                        {row.tomorrowFocus && (
                          <div className="truncate text-[10px] text-cyan-300">🎯 {row.tomorrowFocus}</div>
                        )}
                      </td>
                      <td className="py-2.5 px-2 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteRecord(row.date);
                          }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-300 hover:bg-rose-500/15 cursor-pointer"
                          title="Xóa bản tổng kết này"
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
      </section>
    </div>
  );
}
