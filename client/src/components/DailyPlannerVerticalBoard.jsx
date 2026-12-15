import React, { useMemo, useState } from 'react';
import {
  Bell,
  BellOff,
  CheckCircle2,
  Circle,
  Columns3,
  Droplets,
  Edit3,
  Flame,
  LayoutGrid,
  Moon,
  Plus,
  CalendarDays
} from 'lucide-react';
import {
  PLANNER_CATEGORIES,
  computeVerticalColumnGroups,
  isItemCompletedOnDate
} from '../services/dailyPlannerService.js';
import { playClickSound } from '../utils/gameAudio.js';

const AXIS_OPTIONS = [
  { id: 'session', label: '3 Cột Buổi', short: 'Sáng · Chiều · Tối', icon: Columns3 },
  { id: 'category', label: '5 Cột Nhóm', short: 'Việc · Học · Ăn · Khỏe · Cá nhân', icon: LayoutGrid },
  { id: 'week', label: '7 Cột Tuần', short: 'T2 → CN', icon: CalendarDays }
];

export default function DailyPlannerVerticalBoard({
  items,
  selectedDay,
  todayStr,
  nextUpcomingId,
  compact = false,
  onToggleDone,
  onEditItem,
  onQuickAddInColumn,
  onOpenFullColumns,
  onOpenSummary
}) {
  const [axisMode, setAxisMode] = useState('session'); // 'session' | 'category' | 'week'
  const [expandedId, setExpandedId] = useState(null);

  const columns = useMemo(
    () =>
      computeVerticalColumnGroups(items, {
        mode: axisMode,
        selectedDay,
        dateStr: todayStr
      }),
    [items, axisMode, selectedDay, todayStr]
  );

  const totals = useMemo(() => {
    return columns.reduce(
      (acc, col) => ({
        total: acc.total + col.total,
        done: acc.done + col.done,
        remaining: acc.remaining + col.remaining,
        highTotal: acc.highTotal + col.highTotal,
        highDone: acc.highDone + col.highDone,
        caloriesPlanned: acc.caloriesPlanned + col.caloriesPlanned,
        caloriesDone: acc.caloriesDone + col.caloriesDone,
        waterPlanned: acc.waterPlanned + col.waterPlanned,
        bellEnabledCount: acc.bellEnabledCount + col.bellEnabledCount
      }),
      {
        total: 0,
        done: 0,
        remaining: 0,
        highTotal: 0,
        highDone: 0,
        caloriesPlanned: 0,
        caloriesDone: 0,
        waterPlanned: 0,
        bellEnabledCount: 0
      }
    );
  }, [columns]);

  const totalPct = totals.total > 0 ? Math.round((totals.done / totals.total) * 100) : 0;

  const gridClass =
    axisMode === 'session'
      ? 'grid-cols-1 lg:grid-cols-3'
      : axisMode === 'category'
        ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5'
        : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7';

  return (
    <section className="studio-surface rounded-2xl border border-white/12 p-3 sm:p-4 space-y-3">
      {/* Header & Column Axis Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-sm sm:text-base font-black text-white font-heading flex items-center gap-1.5">
              <Columns3 className="w-4 h-4 text-cyan-400 shrink-0" />
              <span>Bảng Siêu Tóm Tắt Chia Dọc Từng Cột</span>
            </h2>
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-[10px] font-black text-emerald-300">
              {totals.done}/{totals.total} ({totalPct}%)
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Quét nhanh toàn bộ mốc theo từng cột dọc song song • Tích hoàn thành 1 chạm • Đồng bộ tức thì
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <div className="inline-flex rounded-xl bg-slate-950/90 border border-white/12 p-0.5 gap-0.5">
            {AXIS_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const active = axisMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    playClickSound();
                    setAxisMode(opt.id);
                  }}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-black flex items-center gap-1 cursor-pointer transition ${
                    active
                      ? 'bg-gradient-to-r from-cyan-500 to-indigo-500 text-white shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                  title={opt.short}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>

          {compact && onOpenFullColumns && (
            <button
              type="button"
              onClick={() => {
                playClickSound();
                onOpenFullColumns();
              }}
              className="px-2.5 py-1.5 rounded-xl bg-fuchsia-500/20 hover:bg-fuchsia-500/30 border border-fuchsia-400/40 text-fuchsia-200 text-[11px] font-black cursor-pointer"
            >
              Mở toàn màn hình →
            </button>
          )}
        </div>
      </div>

      {/* VERTICAL COLUMNS BOARD */}
      <div className={`grid ${gridClass} gap-2.5 items-start`}>
        {columns.map((col) => (
          <div
            key={col.id}
            className={`rounded-2xl border bg-slate-950/85 overflow-hidden flex flex-col ${
              col.isToday ? 'border-cyan-400/60 shadow-[0_0_18px_rgba(34,211,238,0.16)]' : 'border-white/12'
            }`}
          >
            {/* Top color bar */}
            <div className={`h-1 w-full bg-gradient-to-r ${col.accent}`} />

            {/* Column Header */}
            <div className="px-3 py-2.5 border-b border-white/10 bg-white/[0.03] space-y-1.5">
              <div className="flex items-center justify-between gap-1.5">
                <div className="min-w-0">
                  <div className="text-xs sm:text-[13px] font-black text-white flex items-center gap-1 truncate">
                    <span>{col.emoji}</span>
                    <span className="truncate">{col.title}</span>
                  </div>
                  <div className="text-[10px] text-slate-400 font-semibold truncate">{col.subtitle}</div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-black shrink-0 ${
                    col.total > 0 && col.done === col.total
                      ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-400/40'
                      : 'bg-slate-900 text-cyan-200 border border-white/10'
                  }`}
                >
                  {col.done}/{col.total} · {col.pct}%
                </span>
              </div>

              {/* Column progress bar */}
              <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className={`h-full rounded-full bg-gradient-to-r ${col.accent} transition-all duration-300`}
                  style={{ width: `${col.pct}%` }}
                />
              </div>

              {/* Column micro KPIs */}
              <div className="flex items-center justify-between gap-1 text-[10px] font-bold text-slate-400 flex-wrap">
                <span>
                  {col.remaining > 0 ? `⏳ Còn ${col.remaining}` : col.total > 0 ? '✅ Hoàn tất' : 'Trống'}
                </span>
                <div className="flex items-center gap-2">
                  {col.caloriesPlanned > 0 && (
                    <span className="text-orange-300">
                      🔥 {col.caloriesDone}/{col.caloriesPlanned}
                    </span>
                  )}
                  {col.waterPlanned > 0 && <span className="text-cyan-300">💧 {col.waterPlanned}ml</span>}
                  {col.highTotal > 0 && (
                    <span className="text-rose-300">
                      ⚡ {col.highDone}/{col.highTotal}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Column Vertical Items List */}
            {col.items.length === 0 ? (
              <div className="px-3 py-5 text-center text-[11px] text-slate-500">
                Chưa có mục nào trong cột này
              </div>
            ) : (
              <div className="divide-y divide-white/[0.06]">
                {col.items.map((item) => {
                  const isDone = isItemCompletedOnDate(item, todayStr);
                  const isNext = nextUpcomingId === item.id;
                  const isExp = expandedId === `${col.id}:${item.id}`;
                  const catMeta = PLANNER_CATEGORIES.find((c) => c.id === item.category) || PLANNER_CATEGORIES[0];

                  return (
                    <div
                      key={`${col.id}_${item.id}`}
                      className={`px-2.5 py-2 transition ${
                        isDone
                          ? 'bg-emerald-950/25'
                          : isNext
                            ? 'bg-amber-500/12'
                            : 'hover:bg-white/[0.03]'
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        {/* 1-tap Check */}
                        <button
                          type="button"
                          onClick={() => onToggleDone?.(item)}
                          className={`mt-0.5 shrink-0 cursor-pointer transition ${
                            isDone ? 'text-emerald-400' : 'text-slate-400 hover:text-pink-300'
                          }`}
                          title={isDone ? 'Bỏ hoàn thành' : 'Đánh dấu hoàn thành (+10 ⭐)'}
                          aria-label={isDone ? `Bỏ hoàn thành ${item.title}` : `Hoàn thành ${item.title}`}
                        >
                          {isDone ? <CheckCircle2 className="w-4 h-4" /> : <Circle className="w-4 h-4" />}
                        </button>

                        {/* Item Compact Detail */}
                        <div
                          className="min-w-0 flex-1 cursor-pointer"
                          onClick={() =>
                            item.detail && setExpandedId((prev) => (prev === `${col.id}:${item.id}` ? null : `${col.id}:${item.id}`))
                          }
                        >
                          <div className="flex items-center justify-between gap-1">
                            <div className="flex items-center gap-1 flex-wrap min-w-0">
                              <span className="font-mono-code text-[10px] font-black text-cyan-300 shrink-0">
                                {item.startTime}
                                {item.endTime ? `–${item.endTime}` : ''}
                              </span>
                              {axisMode !== 'category' && (
                                <span className="text-[10px]" title={catMeta.shortLabel}>
                                  {catMeta.emoji}
                                </span>
                              )}
                              {isNext && (
                                <span className="px-1 py-0.2 rounded bg-amber-400 text-slate-950 text-[8px] font-black">
                                  SẮP TỚI
                                </span>
                              )}
                              {item.priority === 'high' && !isDone && (
                                <span className="text-[9px] font-black text-rose-300" title="Ưu tiên cao">
                                  ●
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              {item.enabled !== false ? (
                                <Bell className="w-3 h-3 text-amber-300/80" />
                              ) : (
                                <BellOff className="w-3 h-3 text-slate-600" />
                              )}
                              {onEditItem && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onEditItem(item);
                                  }}
                                  className="p-0.5 rounded text-slate-400 hover:text-white cursor-pointer"
                                  title="Chỉnh sửa mục"
                                >
                                  <Edit3 className="w-3 h-3" />
                                </button>
                              )}
                            </div>
                          </div>

                          <div
                            className={`text-[11px] sm:text-xs font-bold leading-snug mt-0.5 ${
                              isDone ? 'line-through text-emerald-200/70' : 'text-slate-100'
                            }`}
                          >
                            {item.title}
                          </div>

                          {item.detail && !compact && (
                            <p
                              className={`text-[10px] text-slate-400 mt-0.5 leading-relaxed ${
                                isExp ? 'whitespace-pre-line text-slate-300' : 'line-clamp-1'
                              }`}
                            >
                              {item.detail}
                            </p>
                          )}

                          {(item.calories > 0 || item.waterMl > 0 || item.remindBefore > 0) && (
                            <div className="flex items-center gap-1.5 mt-1 text-[9px] font-bold text-slate-400 flex-wrap">
                              {item.calories > 0 && <span className="text-orange-300">🔥{item.calories}</span>}
                              {item.waterMl > 0 && <span className="text-cyan-300">💧{item.waterMl}ml</span>}
                              {item.remindBefore > 0 && <span className="text-amber-300">⏰-{item.remindBefore}p</span>}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Column Footer Action */}
            {onQuickAddInColumn && (
              <div className="px-2.5 py-2 border-t border-white/[0.07] bg-white/[0.02] mt-auto">
                <button
                  type="button"
                  onClick={() =>
                    onQuickAddInColumn({
                      startTime: col.defaultTime,
                      category: col.defaultCategory,
                      day: col.defaultDay || null
                    })
                  }
                  className="w-full py-1 rounded-lg bg-slate-900 hover:bg-white/10 border border-white/10 text-[10px] font-black text-slate-300 hover:text-white flex items-center justify-center gap-1 cursor-pointer transition"
                >
                  <Plus className="w-3 h-3" /> Thêm vào {col.title}
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* CROSS-COLUMN COMPARISON MATRIX TABLE (shown in full vertical board mode) */}
      {!compact && (
        <div className="rounded-xl border border-white/10 bg-slate-950/85 overflow-hidden">
          <div className="px-3 py-2 border-b border-white/10 bg-white/[0.03] flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-black text-cyan-200">
              📐 Bảng Đối Chiếu Chỉ Số Theo Từng Cột Dọc
            </span>
            {onOpenSummary && (
              <button
                type="button"
                onClick={() => {
                  playClickSound();
                  onOpenSummary();
                }}
                className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-fuchsia-500 to-indigo-600 text-white text-[10px] font-black flex items-center gap-1 cursor-pointer"
              >
                <Moon className="w-3 h-3" /> Chốt Tổng Kết Cuối Ngày →
              </button>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-white/10 text-[10px] uppercase tracking-wider text-slate-400">
                  <th className="py-2 px-3 font-black">Cột Dọc</th>
                  <th className="py-2 px-2 font-black text-center">Tổng</th>
                  <th className="py-2 px-2 font-black text-center">Đã Xong</th>
                  <th className="py-2 px-2 font-black text-center">Còn Lại</th>
                  <th className="py-2 px-2 font-black text-center">Tỷ Lệ</th>
                  <th className="py-2 px-2 font-black text-center hidden sm:table-cell">Ưu Tiên Cao</th>
                  <th className="py-2 px-2 font-black text-right hidden md:table-cell">Calo (đạt/kh)</th>
                  <th className="py-2 px-2 font-black text-right hidden md:table-cell">Nước</th>
                  <th className="py-2 px-3 font-black text-center hidden sm:table-cell">Chuông</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {columns.map((col) => (
                  <tr key={`sum_${col.id}`} className="hover:bg-white/[0.03]">
                    <td className="py-2 px-3 font-bold text-white whitespace-nowrap">
                      {col.emoji} {col.title}{' '}
                      <span className="text-[10px] text-slate-400 font-normal">({col.subtitle})</span>
                    </td>
                    <td className="py-2 px-2 text-center font-mono-code font-bold text-slate-200">{col.total}</td>
                    <td className="py-2 px-2 text-center font-mono-code font-black text-emerald-300">{col.done}</td>
                    <td className="py-2 px-2 text-center font-mono-code text-amber-200">{col.remaining}</td>
                    <td className="py-2 px-2 text-center">
                      <span className="px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-200 font-black text-[10px]">
                        {col.pct}%
                      </span>
                    </td>
                    <td className="py-2 px-2 text-center font-mono-code text-rose-200 hidden sm:table-cell">
                      {col.highDone}/{col.highTotal}
                    </td>
                    <td className="py-2 px-2 text-right font-mono-code text-orange-200 hidden md:table-cell">
                      {col.caloriesPlanned > 0 ? (
                        <span className="inline-flex items-center gap-0.5">
                          <Flame className="w-3 h-3 text-orange-400" />
                          {col.caloriesDone}/{col.caloriesPlanned}
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="py-2 px-2 text-right font-mono-code text-cyan-200 hidden md:table-cell">
                      {col.waterPlanned > 0 ? (
                        <span className="inline-flex items-center gap-0.5">
                          <Droplets className="w-3 h-3 text-cyan-400" />
                          {col.waterPlanned}ml
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="py-2 px-3 text-center font-mono-code text-amber-200 hidden sm:table-cell">
                      {col.bellEnabledCount}/{col.total}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-white/15 bg-white/[0.04] font-black text-white">
                  <td className="py-2 px-3">TỔNG CỘNG TOÀN BẢNG</td>
                  <td className="py-2 px-2 text-center font-mono-code">{totals.total}</td>
                  <td className="py-2 px-2 text-center font-mono-code text-emerald-300">{totals.done}</td>
                  <td className="py-2 px-2 text-center font-mono-code text-amber-200">{totals.remaining}</td>
                  <td className="py-2 px-2 text-center text-cyan-300">{totalPct}%</td>
                  <td className="py-2 px-2 text-center font-mono-code text-rose-200 hidden sm:table-cell">
                    {totals.highDone}/{totals.highTotal}
                  </td>
                  <td className="py-2 px-2 text-right font-mono-code text-orange-300 hidden md:table-cell">
                    {totals.caloriesDone}/{totals.caloriesPlanned}
                  </td>
                  <td className="py-2 px-2 text-right font-mono-code text-cyan-300 hidden md:table-cell">
                    {totals.waterPlanned}ml
                  </td>
                  <td className="py-2 px-3 text-center font-mono-code text-amber-200 hidden sm:table-cell">
                    {totals.bellEnabledCount}/{totals.total}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
