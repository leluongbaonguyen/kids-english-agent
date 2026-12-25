import { useState, useEffect, useMemo } from 'react';
import {
  Bell,
  Calendar,
  CheckCircle2,
  Clock,
  Flame,
  PenTool,
  Play,
  RotateCcw,
  Sparkles,
  Volume2
} from 'lucide-react';
import {
  loadHskDailyReviewState,
  updateHskDailyConfig,
  updateHskReminderSlot,
  toggleHskDailySlotDone,
  recordHskWordReviewed,
  buildTodayHsk30ReviewPlan,
  syncHskReviewToDailyPlanner,
  exportHskReviewIphoneIcs,
  testHskReminderBell,
  HSK30_DAILY_REVIEW_EVENT
} from '../services/hsk30DailyReviewService.js';
import {
  getZhMasteredIds,
  subscribeLearningProgress
} from '../services/learningProgressHub.js';
import { speakChineseWord, speakChineseDetailed, scheduleAfterSpeech } from '../services/nativeSpeechEngine.js';
import { openInChineseWritingStudio } from '../utils/hanziWritingCatalog.js';
import { isCurrentUserMinhAnhPlanner } from '../services/accountSessionEngine.js';
import { getUniversalHskAcademicExercises } from '../constants/universal2000ExerciseBank.js';
import { getAutopilotConfig, subscribeAutopilot, isAutopilotFeatureActive } from '../services/systemAutopilotEngine.js';

const STORAGE_LESSON_PROGRESS_KEY = 'kids_hsk30_progress_v1';

function formatCountdown(mins) {
  if (!Number.isFinite(mins)) return '';
  if (mins <= 1) return 'ngay bây giờ';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h <= 0) return `còn ${m} phút`;
  return `còn ${h} giờ ${m} phút`;
}

export default function Hsk30DailyReviewPanel({
  lessons = [],
  onOpenLesson,
  onJumpToVocabWord,
  addToast
}) {
  const [reviewState, setReviewState] = useState(() => loadHskDailyReviewState());
  const canSyncPlannerAlarm = isCurrentUserMinhAnhPlanner();
  const [masteredIds, setMasteredIds] = useState(() => new Set(getZhMasteredIds()));
  const [syncing, setSyncing] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [hskDrillFilter, setHskDrillFilter] = useState('all'); // 'all' | 'daily_comm' | 'academic'
  const [hskDrillIdx, setHskDrillIdx] = useState(0);
  const [hskDrillPicked, setHskDrillPicked] = useState(null);
  const [hskDrillScore, setHskDrillScore] = useState({ correct: 0, total: 0 });
  const [autopilotCfg, setAutopilotCfg] = useState(() => getAutopilotConfig());
  const hskAcademicPool = useMemo(
    () => getUniversalHskAcademicExercises(hskDrillFilter, 100, 2026),
    [hskDrillFilter]
  );
  const activeHskDrill = hskAcademicPool[hskDrillIdx % Math.max(1, hskAcademicPool.length)] || null;

  useEffect(() => subscribeAutopilot(setAutopilotCfg), []);

  // Full-System Autopilot: STRICT FINISH-BEFORE-SWITCH auto-advance after answering
  useEffect(() => {
    if (hskDrillPicked === null || !isAutopilotFeatureActive('autoAdvance')) return undefined;
    return scheduleAfterSpeech(
      () => {
        setHskDrillPicked(null);
        setHskDrillIdx((i) => i + 1);
      },
      { minDelayMs: autopilotCfg.exerciseAdvanceCorrectMs || 1800, settleMs: 400 }
    );
  }, [hskDrillPicked, autopilotCfg.exerciseAdvanceCorrectMs]);

  useEffect(() => {
    if (hskDrillIdx > 0 && activeHskDrill?.prompt && isAutopilotFeatureActive('autoSpeak')) {
      speakChineseWord(activeHskDrill.prompt, '', { bilingual: false, preserveIfSameSpeaking: true });
    }
  }, [hskDrillIdx, activeHskDrill?.prompt]);

  const lessonProgressMap = useMemo(() => {
    try {
      const saved = localStorage.getItem(STORAGE_LESSON_PROGRESS_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  }, [reviewState]);

  useEffect(() => {
    const onUpdated = () => setReviewState(loadHskDailyReviewState());
    window.addEventListener(HSK30_DAILY_REVIEW_EVENT, onUpdated);
    const unsubProg = subscribeLearningProgress(() => {
      setMasteredIds(new Set(getZhMasteredIds()));
    });
    return () => {
      window.removeEventListener(HSK30_DAILY_REVIEW_EVENT, onUpdated);
      unsubProg();
    };
  }, []);

  const plan = useMemo(
    () =>
      buildTodayHsk30ReviewPlan({
        state: reviewState,
        masteredIds,
        lessonProgressMap,
        lessons
      }),
    [reviewState, masteredIds, lessonProgressMap, lessons]
  );

  const handleSyncAlarm = async () => {
    if (!canSyncPlannerAlarm) return;
    setSyncing(true);
    setStatusMsg('');
    try {
      const res = await syncHskReviewToDailyPlanner(reviewState, { requestPush: true });
      setReviewState(res.state);
      const msg =
        res.pushResult?.message ||
        `✅ Đã đồng bộ ${res.syncedCount} ca nhắc ôn HSK 3.0 vào Bộ Chuông Báo Thức & Kế Hoạch Hằng Ngày!`;
      setStatusMsg(msg);
      addToast?.(msg, 'success');
    } catch {
      const errMsg = '⚠️ Đã lưu lịch trên máy; hãy mở Kế Hoạch Ngày để kiểm tra quyền thông báo.';
      setStatusMsg(errMsg);
      addToast?.(errMsg, 'warning');
    } finally {
      setSyncing(false);
    }
  };

  const handleExportIcs = () => {
    if (!canSyncPlannerAlarm) return;
    const count = exportHskReviewIphoneIcs(reviewState);
    const msg = `📅 Đã xuất file lịch iPhone (.ics) gồm ${count} ca nhắc ôn HSK 3.0 lặp lại mỗi ngày! Mở file để thêm vào Lịch iPhone.`;
    setStatusMsg(msg);
    addToast?.(msg, 'success');
  };

  const handleTestBell = async (slot) => {
    if (!canSyncPlannerAlarm) return;
    await testHskReminderBell(slot);
    addToast?.(`🔔 Đang đổ chuông thử: ${slot.shortTitle} (${slot.time})`, 'info');
  };

  const handleMarkWord = (entry, remembered = true) => {
    const res = recordHskWordReviewed(entry.id, remembered);
    setReviewState(res.state);
    addToast?.(
      remembered
        ? `✅ Đã ôn "${entry.hanzi}" → Lịch nhắc kế tiếp: ${res.stageMeta.code} (${res.nextReviewDate})`
        : `🔄 Đã đặt lịch ôn lại "${entry.hanzi}" vào ngày mai (D1)!`,
      remembered ? 'success' : 'info'
    );
  };

  const completionPct =
    plan.enabledSlotCount > 0
      ? Math.round((plan.todayCompletedSlots.length / plan.enabledSlotCount) * 100)
      : 0;

  return (
    <div className="space-y-5 animate-fadeIn">
      {/* 1. HERO DASHBOARD: STREAK + NEXT REMINDER COUNTDOWN + 7-DAY HEATMAP */}
      <div className="studio-surface rounded-3xl p-4 sm:p-6 border-amber-400/40 bg-gradient-to-br from-slate-950 via-amber-950/20 to-rose-950/20 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/45 text-amber-200 text-[11px] font-black uppercase tracking-wider">
              <Bell className="h-3.5 w-3.5" />
              <span>Hệ Thống Nhắc Nhở Ôn Tập HSK 3.0 Mỗi Ngày • Chu Kỳ SRS D1–D30</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-white font-heading">
              LỊCH ÔN TẬP TIẾNG TRUNG HÔM NAY ({plan.today})
            </h3>
            {plan.nextUpcomingSlot && (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-cyan-950/60 border border-cyan-400/40 text-xs font-bold text-cyan-200">
                <Clock className="h-3.5 w-3.5 text-amber-300 shrink-0" />
                <span>
                  Ca nhắc kế tiếp: <strong className="text-white">{plan.nextUpcomingSlot.time}</strong>{' '}
                  {plan.nextUpcomingSlot.icon} {plan.nextUpcomingSlot.shortTitle}{' '}
                  <span className="text-amber-300">
                    ({plan.nextUpcomingSlot.isTomorrow ? 'Ngày mai • ' : ''}
                    {formatCountdown(plan.nextUpcomingSlot.minutesAway)})
                  </span>
                </span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 shrink-0">
            <div className="p-2.5 rounded-2xl bg-slate-900/95 border border-orange-500/35 text-center">
              <div className="text-lg font-black text-orange-300 font-mono-code flex items-center justify-center gap-1">
                <Flame className="h-4 w-4 text-orange-400" />
                <span>{plan.streakDays}</span>
              </div>
              <div className="text-[10px] text-slate-400 font-bold uppercase">Chuỗi Ngày</div>
            </div>
            <div className="p-2.5 rounded-2xl bg-slate-900/95 border border-emerald-500/35 text-center">
              <div className="text-lg font-black text-emerald-300 font-mono-code">
                {plan.todayCompletedSlots.length}/{plan.enabledSlotCount}
              </div>
              <div className="text-[10px] text-slate-400 font-bold uppercase">Ca Xong ({completionPct}%)</div>
            </div>
            <div className="p-2.5 rounded-2xl bg-slate-900/95 border border-rose-500/35 text-center">
              <div className="text-lg font-black text-rose-300 font-mono-code">
                {plan.dueSrsWords.length}
              </div>
              <div className="text-[10px] text-slate-400 font-bold uppercase">Từ Đến Hạn SRS</div>
            </div>
            <div className="p-2.5 rounded-2xl bg-slate-900/95 border border-cyan-500/35 text-center">
              <div className="text-lg font-black text-cyan-300 font-mono-code">
                {plan.reviewedTodayCount}
              </div>
              <div className="text-[10px] text-slate-400 font-bold uppercase">Đã Ôn Hôm Nay</div>
            </div>
          </div>
        </div>

        {/* 7-Day Review Consistency Bar */}
        <div className="p-3 rounded-2xl bg-slate-950/85 border border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs font-black text-slate-200 flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            <span>Nhịp Độ Ôn Tập 7 Ngày Gần Nhất:</span>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            {plan.heatmap7d.map((d) => {
              const cls =
                d.doneCount >= 4
                  ? 'bg-emerald-500 text-slate-950 border-emerald-300'
                  : d.doneCount >= 2
                    ? 'bg-emerald-500/40 text-emerald-100 border-emerald-400/60'
                    : d.doneCount >= 1
                      ? 'bg-amber-500/30 text-amber-100 border-amber-400/50'
                      : 'bg-slate-900 text-slate-500 border-slate-800';
              return (
                <div
                  key={d.dateStr}
                  className={`px-2.5 py-1.5 rounded-xl border text-center min-w-[46px] ${cls} ${
                    d.isToday ? 'ring-2 ring-cyan-400' : ''
                  }`}
                  title={`${d.dateStr}: ${d.doneCount}/4 ca hoàn thành`}
                >
                  <div className="text-[9px] font-black uppercase">{d.dayLabel}</div>
                  <div className="text-xs font-black font-mono-code">{d.doneCount}/4</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Personalization Controls & 3-Layer Alarm Sync */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 pt-1">
          <div className="lg:col-span-7 p-3.5 rounded-2xl bg-slate-950/90 border border-white/[0.08] space-y-2.5">
            <div className="text-[11px] font-black uppercase text-cyan-300">
              ⚙️ Thiết Lập Mục Tiêu &amp; Cấp Độ Ôn Mỗi Ngày
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <label className="space-y-1 text-[11px]">
                <span className="text-slate-400 font-bold block">Cấp độ ưu tiên:</span>
                <select
                  value={reviewState.levelTrack}
                  onChange={(e) => setReviewState(updateHskDailyConfig({ levelTrack: e.target.value }))}
                  className="w-full px-2.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-black text-white cursor-pointer"
                >
                  <option value="basic">🌱 Cơ Bản (HSK 1–3)</option>
                  <option value="intermediate">🔥 Trung Cấp (HSK 4–6)</option>
                  <option value="advanced">👑 Nâng Cao (HSK 7–9)</option>
                  <option value="all">🌈 Toàn Diện (HSK 1–9)</option>
                </select>
              </label>

              <label className="space-y-1 text-[11px]">
                <span className="text-slate-400 font-bold block">Số từ mới / ngày:</span>
                <select
                  value={reviewState.dailyWordGoal}
                  onChange={(e) =>
                    setReviewState(updateHskDailyConfig({ dailyWordGoal: Number(e.target.value) }))
                  }
                  className="w-full px-2.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-black text-white cursor-pointer"
                >
                  {[5, 10, 15, 20, 30].map((n) => (
                    <option key={n} value={n}>
                      {n} từ vựng / ngày
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1 text-[11px]">
                <span className="text-slate-400 font-bold block">Chữ Hán viết tay / ngày:</span>
                <select
                  value={reviewState.dailyWriteGoal}
                  onChange={(e) =>
                    setReviewState(updateHskDailyConfig({ dailyWriteGoal: Number(e.target.value) }))
                  }
                  className="w-full px-2.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-black text-white cursor-pointer"
                >
                  {[3, 5, 8, 12].map((n) => (
                    <option key={n} value={n}>
                      {n} chữ Hán / ngày
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          {canSyncPlannerAlarm && (
            <div className="lg:col-span-5 p-3.5 rounded-2xl bg-slate-950/90 border border-amber-500/35 flex flex-col justify-between gap-2">
              <div className="text-[11px] font-black uppercase text-amber-300">
                📲 Đồng Bộ Chuông Nhắc Hằng Ngày (Web · iPhone · Apple Watch)
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={syncing}
                  onClick={handleSyncAlarm}
                  className="flex-1 min-w-[160px] px-3 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 hover:brightness-110 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow disabled:opacity-50"
                >
                  <Bell className="h-4 w-4 shrink-0" />
                  <span>{syncing ? 'Đang đồng bộ...' : 'Bật Chuông & APNs iPhone'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportIcs}
                  className="px-3 py-2.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500 text-cyan-200 hover:text-slate-950 border border-cyan-400/50 font-black text-xs flex items-center gap-1.5 cursor-pointer transition"
                  title="Xuất file Lịch iPhone (.ics) nhắc lặp lại hằng ngày kể cả khi tắt mạng"
                >
                  <Calendar className="h-4 w-4 shrink-0" />
                  <span>Lịch iPhone (.ics)</span>
                </button>
              </div>
              {reviewState.syncedToSystemAlarm && (
                <div className="text-[10px] font-bold text-emerald-300">
                  ✅ Đã kết nối với Bộ Báo Thức Chuông Hệ Thống (tự động đổ chuông &amp; gửi Push đúng giờ mỗi ngày)
                </div>
              )}
            </div>
          )}
        </div>

        {statusMsg && (
          <div className="p-3 rounded-2xl bg-emerald-950/40 border border-emerald-400/40 text-xs font-bold text-emerald-200">
            {statusMsg}
          </div>
        )}
      </div>

      {/* 2. 4-SLOT DAILY REMINDER SCHEDULE (CUSTOMIZABLE TIME + BELL + CHECKLIST) */}
      <div className="studio-surface rounded-3xl p-4 sm:p-5 space-y-3 border-cyan-500/30">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-base font-black text-white">
              ⏰ Khung Giờ Nhắc Nhở 4 Ca Mỗi Ngày (Tùy Chỉnh Giờ &amp; Tick Hoàn Thành)
            </h4>
            <p className="text-xs text-slate-400">
              {canSyncPlannerAlarm
                ? 'Chỉnh giờ phù hợp với lịch sinh hoạt của bạn rồi bấm "Bật Chuông & APNs iPhone" ở trên để lưu báo thức tự động.'
                : 'Theo dõi và đánh dấu hoàn thành 4 ca ôn tập HSK 3.0 mỗi ngày ngay tại đây.'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {(reviewState.slots || []).map((slot) => {
            const isDone = plan.todayCompletedSlots.includes(slot.id);
            return (
              <div
                key={slot.id}
                className={`p-3.5 rounded-2xl border transition space-y-2.5 ${
                  isDone
                    ? 'bg-emerald-950/25 border-emerald-400/50'
                    : slot.enabled === false
                      ? 'bg-slate-950/50 border-slate-800 opacity-60'
                      : 'bg-slate-950/90 border-white/10 hover:border-amber-400/45'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span className="text-2xl shrink-0">{slot.icon}</span>
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-black text-white leading-snug">
                        {slot.title}
                      </div>
                      <p className="text-[11px] text-slate-300 leading-relaxed mt-0.5">{slot.desc}</p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/[0.06]">
                  <div className="flex items-center gap-2">
                    <input
                      type="time"
                      value={slot.time}
                      onChange={(e) =>
                        setReviewState(updateHskReminderSlot(slot.id, { time: e.target.value }))
                      }
                      className="px-2 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono-code font-black text-amber-300"
                    />
                    <label className="flex items-center gap-1 text-[11px] text-slate-300 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={slot.enabled !== false}
                        onChange={(e) =>
                          setReviewState(updateHskReminderSlot(slot.id, { enabled: e.target.checked }))
                        }
                        className="accent-emerald-400"
                      />
                      <span>Bật nhắc</span>
                    </label>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {canSyncPlannerAlarm && (
                      <button
                        type="button"
                        onClick={() => handleTestBell(slot)}
                        className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-amber-500 text-amber-300 hover:text-slate-950 text-[10px] font-black cursor-pointer transition"
                        title="Nghe thử chuông nhắc ca này"
                      >
                        🔔 Thử
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        const res = toggleHskDailySlotDone(slot.id);
                        setReviewState(res.state);
                        if (res.isNowDone) {
                          addToast?.(`🌟 Tuyệt vời! Hoàn thành ${slot.shortTitle} (+4 sao)!`, 'success');
                        }
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-black flex items-center gap-1 cursor-pointer transition ${
                        isDone
                          ? 'bg-emerald-500 text-slate-950'
                          : 'bg-emerald-500/15 hover:bg-emerald-500 text-emerald-200 hover:text-slate-950 border border-emerald-400/40'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>{isDone ? 'Đã Xong' : 'Hoàn Thành'}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. TODAY'S ACTIONABLE STUDY QUEUES */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* LEFT COLUMN: SRS DUE REVIEW + NEW WORDS TODAY */}
        <div className="lg:col-span-7 space-y-4">
          {/* SRS DUE QUEUE */}
          <div className="studio-surface rounded-3xl p-4 sm:p-5 space-y-3 border-rose-500/35">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h4 className="text-sm sm:text-base font-black text-white">
                🔁 Mục A • Từ Đến Hạn Ôn Tập SRS Hôm Nay ({plan.dueSrsWords.length} từ)
              </h4>
              <span className="text-[10px] font-black px-2 py-0.5 rounded-lg bg-rose-500/20 text-rose-200 border border-rose-400/40">
                Chu kỳ D1 → D3 → D7 → D14 → D30
              </span>
            </div>

            {plan.dueSrsWords.length === 0 ? (
              <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-white/[0.06] text-xs text-slate-300 leading-relaxed">
                ✨ Hiện chưa có từ quá hạn SRS! Hãy bấm <strong className="text-emerald-300">✅ Đã Ôn</strong> ở danh sách <strong>Mục B (Từ Mới Hôm Nay)</strong> bên dưới để hệ thống tự động lên lịch nhắc lại sau 1 ngày (D1), 3 ngày (D3), 7 ngày (D7), 14 ngày (D14) và 30 ngày (D30).
              </div>
            ) : (
              <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
                {plan.dueSrsWords.map(({ entry, srs }) => {
                  const cleanHanzi = String(entry.hanzi || '').split('/')[0].trim();
                  return (
                    <div
                      key={entry.id}
                      className="p-3 rounded-2xl bg-slate-950/90 border border-rose-500/30 flex flex-wrap items-center justify-between gap-2"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline gap-2 flex-wrap">
                          <span className="text-lg font-black text-white">{entry.hanzi}</span>
                          <span className="text-xs font-mono-code text-cyan-300">{entry.pinyin}</span>
                          <span className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-200 text-[10px] font-black">
                            {srs.code || 'D1'} • Hạn {srs.nextReviewDate}
                          </span>
                        </div>
                        <div className="text-xs text-amber-200">{entry.meaning}</div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => speakChineseWord(cleanHanzi, '', { zhMode: 'natural' })}
                          className="p-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500 text-rose-200 hover:text-white cursor-pointer"
                          title="Nghe phát âm"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openInChineseWritingStudio(cleanHanzi)}
                          className="p-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500 text-emerald-200 hover:text-slate-950 cursor-pointer"
                          title="Tập viết chữ này"
                        >
                          <PenTool className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMarkWord(entry, false)}
                          className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-amber-600 text-amber-200 hover:text-white text-[10px] font-black cursor-pointer"
                          title="Chưa thuộc -> hẹn ôn lại ngày mai (D1)"
                        >
                          <RotateCcw className="h-3 w-3 inline mr-0.5" />
                          Quên
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMarkWord(entry, true)}
                          className="px-2.5 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-[10px] font-black cursor-pointer"
                        >
                          ✅ Nhớ
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* TODAY'S NEW WORDS */}
          <div className="studio-surface rounded-3xl p-4 sm:p-5 space-y-3 border-emerald-500/35">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h4 className="text-sm sm:text-base font-black text-white">
                🌱 Mục B • {plan.todayNewWords.length} Từ Vựng Cần Học Hôm Nay (Cơ Bản → Nâng Cao)
              </h4>
              {onJumpToVocabWord && (
                <button
                  type="button"
                  onClick={() => onJumpToVocabWord(null)}
                  className="text-[11px] font-black text-cyan-300 hover:text-cyan-200 cursor-pointer"
                >
                  Mở Kho Từ Điển →
                </button>
              )}
            </div>

            <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
              {plan.todayNewWords.map((entry) => {
                const cleanHanzi = String(entry.hanzi || '').split('/')[0].trim();
                const srsInfo = reviewState.srsRecords?.[entry.id];
                return (
                  <div
                    key={entry.id}
                    className="p-3 rounded-2xl bg-slate-950/90 border border-white/[0.08] hover:border-emerald-400/45 flex flex-wrap items-center justify-between gap-2 transition"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline gap-1.5 flex-wrap">
                        <span className="text-base sm:text-lg font-black text-white">{entry.hanzi}</span>
                        <span className="text-xs font-mono-code text-cyan-300">{entry.pinyin}</span>
                        <span className="px-1.5 py-0.5 rounded bg-slate-800 text-amber-300 text-[9px] font-black">
                          HSK {entry.hsk} • Bậc {entry.hsk30Band || entry.hsk}
                        </span>
                        {srsInfo && (
                          <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-black">
                            SRS {srsInfo.code}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-pink-200 font-bold truncate">{entry.meaning}</div>
                      {entry.viPhonetic && (
                        <div className="text-[10px] text-slate-400 truncate">🗣️ Đọc: {entry.viPhonetic}</div>
                      )}
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => speakChineseDetailed(cleanHanzi, entry.meaning, { includeMeaning: false })}
                        className="px-2 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500 text-rose-200 hover:text-white text-[10px] font-black flex items-center gap-1 cursor-pointer"
                        title="Nghe bóc tách từng chữ"
                      >
                        <Volume2 className="h-3 w-3" />
                        <span>Đọc</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => openInChineseWritingStudio(cleanHanzi)}
                        className="px-2 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500 text-emerald-200 hover:text-slate-950 text-[10px] font-black flex items-center gap-1 cursor-pointer"
                        title={`Tập viết từng nét "${cleanHanzi}"`}
                      >
                        <PenTool className="h-3 w-3" />
                        <span>Viết</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMarkWord(entry, true)}
                        className="px-2.5 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500 text-cyan-200 hover:text-slate-950 border border-cyan-400/40 text-[10px] font-black cursor-pointer"
                        title="Đánh dấu đã học hôm nay & đưa vào lịch nhắc SRS D1"
                      >
                        ✅ Đã Ôn
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: TODAY'S WRITING CHARS + TODAY'S HSK 3.0 LESSON */}
        <div className="lg:col-span-5 space-y-4">
          {/* TODAY'S HANDWRITING MISSION */}
          <div className="studio-surface rounded-3xl p-4 sm:p-5 space-y-3 border-teal-500/35">
            <h4 className="text-sm sm:text-base font-black text-white">
              ✍️ Mục C • {plan.todayWriteChars.length} Chữ Hán Tập Viết Hôm Nay
            </h4>
            <p className="text-xs text-slate-300">
              Bấm từng ô chữ để viết lẻ hoặc bấm nút xanh bên dưới để tập viết liên hoàn cả chuỗi theo chuẩn bút thuận!
            </p>
            <div className="flex flex-wrap gap-2">
              {plan.todayWriteChars.map((ch) => (
                <button
                  key={ch}
                  type="button"
                  onClick={() => openInChineseWritingStudio(plan.todayWriteChars.join(''), ch)}
                  className="w-12 h-12 rounded-2xl bg-slate-950 hover:bg-emerald-500 border border-emerald-400/45 text-white hover:text-slate-950 text-2xl font-black flex items-center justify-center cursor-pointer transition hover:scale-105 shadow"
                  title={`Tập viết từng nét chữ "${ch}"`}
                >
                  {ch}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => openInChineseWritingStudio(plan.todayWriteChars.join(''))}
              className="w-full py-2.5 px-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 text-slate-950 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer shadow-lg"
            >
              <PenTool className="h-4 w-4" />
              <span>Tập Viết Liên Hoàn Cả {plan.todayWriteChars.length} Chữ Hôm Nay</span>
            </button>
          </div>

          {/* TODAY'S HSK 3.0 LESSON MISSION */}
          {plan.nextLesson && (
            <div className="studio-surface rounded-3xl p-4 sm:p-5 space-y-3 border-cyan-500/35">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm sm:text-base font-black text-white">
                  📚 Mục D • Bài Giáo Trình HSK 3.0 Hôm Nay
                </h4>
                <span className="px-2 py-0.5 rounded-lg bg-cyan-500/20 text-cyan-200 border border-cyan-400/40 text-[10px] font-black">
                  Bậc {plan.nextLesson.band}
                </span>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-950/90 border border-white/[0.08] space-y-2">
                <div className="text-xs font-bold text-amber-300">{plan.nextLesson.category}</div>
                <div className="text-sm sm:text-base font-black text-white leading-snug">
                  {plan.nextLesson.title}
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{plan.nextLesson.subtitle}</p>
                <div className="p-2.5 rounded-xl bg-slate-900 border border-cyan-500/25 font-mono-code text-[11px] text-cyan-200">
                  📐 {plan.nextLesson.grammarFormula}
                </div>
              </div>

              {onOpenLesson && (
                <button
                  type="button"
                  onClick={() => onOpenLesson(plan.nextLesson)}
                  className="w-full py-2.5 px-4 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:brightness-110 text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer shadow-lg"
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>Vào Học &amp; Làm 5 Bài Tập Bài #{String(plan.nextLesson.lessonNumber).padStart(2, '0')} Ngay</span>
                </button>
              )}
            </div>
          )}

          {/* UNIVERSAL +100 HSK 3.0 DAILY COMMUNICATION & ACADEMIC DRILL */}
          {activeHskDrill && (
            <div className="studio-surface rounded-3xl p-4 sm:p-5 space-y-3 border-amber-400/35">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm sm:text-base font-black text-white">
                  🏮 Mục E • +100 Câu Giao Tiếp &amp; Học Thuật HSK 3.0
                </h4>
                <span className="px-2 py-0.5 rounded-lg bg-amber-500/20 text-amber-200 border border-amber-400/40 text-[10px] font-black">
                  Đúng {hskDrillScore.correct}/{hskDrillScore.total}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: 'all', label: '🌐 Tất cả (100)' },
                  { id: 'daily_comm', label: '💬 Giao tiếp (50)' },
                  { id: 'academic', label: '🎓 Học thuật (50)' }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setHskDrillFilter(tab.id);
                      setHskDrillIdx(0);
                      setHskDrillPicked(null);
                    }}
                    className={`py-1.5 px-2 rounded-xl text-[10.5px] font-black border cursor-pointer ${
                      hskDrillFilter === tab.id
                        ? 'bg-amber-400 text-slate-950 border-amber-200'
                        : 'bg-slate-950 text-slate-300 border-white/10'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-950/90 border border-white/10 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-1.5 text-[10.5px]">
                  <span className="px-2 py-0.5 rounded-md bg-indigo-500/20 border border-indigo-400/35 text-indigo-200 font-black">
                    {activeHskDrill.registerLabel} • HSK {activeHskDrill.hsk}
                  </span>
                  <button
                    type="button"
                    onClick={() => speakChineseWord(activeHskDrill.sentence, activeHskDrill.sentencePhonetic || '')}
                    className="px-2 py-0.5 rounded-lg bg-cyan-500/20 text-cyan-200 font-black inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Volume2 className="h-3 w-3" />
                    <span>Nghe</span>
                  </button>
                </div>
                <div className="text-sm sm:text-base font-black text-white leading-snug">
                  {activeHskDrill.prompt}
                </div>
                <div className="text-[11px] text-amber-200/90">{activeHskDrill.sentenceVi}</div>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {(activeHskDrill.options || []).map((opt) => {
                  const chosen = hskDrillPicked === opt.id;
                  let cls = 'bg-slate-900 hover:bg-slate-800 border-white/15 text-white';
                  if (hskDrillPicked !== null) {
                    if (opt.isCorrect) cls = 'bg-emerald-500/25 border-emerald-400 text-emerald-200';
                    else if (chosen) cls = 'bg-rose-500/25 border-rose-400 text-rose-200';
                    else cls = 'bg-slate-950/60 border-white/5 text-slate-500';
                  }
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={hskDrillPicked !== null}
                      onClick={() => {
                        setHskDrillPicked(opt.id);
                        setHskDrillScore((s) => ({
                          correct: s.correct + (opt.isCorrect ? 1 : 0),
                          total: s.total + 1
                        }));
                      }}
                      className={`px-3 py-2 rounded-xl border text-xs font-black text-left transition cursor-pointer ${cls}`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
              {hskDrillPicked !== null && (
                <div className="rounded-2xl bg-indigo-950/60 border border-indigo-400/35 p-3 space-y-1.5 text-[11px]">
                  <div className="font-mono-code text-cyan-200 font-bold">
                    {activeHskDrill.sentencePhonetic}
                    {activeHskDrill.sentenceViPhonetic ? ` • 🗣️ ${activeHskDrill.sentenceViPhonetic}` : ''}
                  </div>
                  <div className="text-amber-200 font-bold">
                    📐 {activeHskDrill.grammarPatternName} ({activeHskDrill.grammarFormula})
                  </div>
                  <div className="text-slate-200 leading-relaxed">💡 {activeHskDrill.microNote}</div>
                  <div className="text-emerald-200 leading-relaxed">🔎 {activeHskDrill.semanticNuance}</div>
                  <button
                    type="button"
                    onClick={() => {
                      setHskDrillPicked(null);
                      setHskDrillIdx((i) => i + 1);
                    }}
                    className="mt-1 w-full py-2 rounded-xl bg-gradient-to-r from-amber-400 to-rose-500 text-slate-950 font-black text-xs cursor-pointer"
                  >
                    Câu HSK Tiếp Theo ({((hskDrillIdx + 1) % Math.max(1, hskAcademicPool.length)) + 1}/{hskAcademicPool.length}) →
                  </button>
                </div>
              )}
            </div>
          )}

          {/* SRS SPACED REPETITION GUIDE */}
          <div className="p-4 rounded-3xl bg-slate-950/90 border border-purple-500/30 space-y-2 text-xs">
            <div className="font-black text-purple-300">
              🧠 Cơ Chế Nhắc Ôn Đường Cong Quên Ebbinghaus (5 Mốc Vàng)
            </div>
            <div className="grid grid-cols-5 gap-1.5 text-center">
              {[
                { code: 'D1', sub: 'Sau 1 ngày' },
                { code: 'D3', sub: 'Sau 3 ngày' },
                { code: 'D7', sub: 'Sau 7 ngày' },
                { code: 'D14', sub: 'Sau 14 ngày' },
                { code: 'D30', sub: 'Nhớ vĩnh viễn' }
              ].map((m) => (
                <div key={m.code} className="p-1.5 rounded-xl bg-purple-950/40 border border-purple-400/30">
                  <div className="text-xs font-black text-white font-mono-code">{m.code}</div>
                  <div className="text-[9px] text-purple-200 leading-tight">{m.sub}</div>
                </div>
              ))}
            </div>
            <div className="text-[11px] text-slate-400">
              Đang theo dõi <strong className="text-purple-200">{plan.totalTrackedSrsWords}</strong> từ trong kho ôn tập cá nhân của bạn.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
