import { useState, useEffect, useMemo, useRef, Suspense, memo } from 'react';
import {
  Bell,
  BellOff,
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  Download,
  Droplets,
  Edit3,
  FileSpreadsheet,
  Flame,
  Plus,
  Scale,
  Smartphone,
  Sparkles,
  Trash2,
  Upload,
  Volume2,
  X,
  BookOpen,
  RotateCcw,
  Check
} from 'lucide-react';
import { lazyWithRetry } from '../utils/lazyWithRetry.js';

const BmiHealthPlannerPanel = lazyWithRetry(() => import('./BmiHealthPlannerPanel.jsx'));
import { ViewportModalPortal } from './ViewportModalPortal.jsx';
import {
  PLANNER_CATEGORIES,
  PLANNER_UPDATED_EVENT,
  DEFAULT_DAILY_PLAN,
  getLocalPlanItems,
  getPlannerSettings,
  savePlannerSettings,
  getTodayDateStr,
  getTodayDayCode,
  isItemActiveOnDay,
  getTodayWaterMl,
  addTodayWaterMl,
  syncDailyPlanFromCloud,
  upsertDailyPlanItem,
  batchImportDailyPlan,
  toggleDailyPlanItemDone,
  deleteDailyPlanItem,
  detectDeviceNotificationEnv,
  requestIphoneRichNotifications,
  triggerServerBackgroundPushTest
} from '../services/dailyPlannerService.js';
import {
  parsePlannerExcelFile,
  downloadPlannerExcelXlsx,
  downloadPlannerCsv,
  downloadIphoneCalendarIcs
} from '../utils/plannerExcelEngine.js';
import { CUTE_BELL_TONES, playCuteBellTone, unlockCuteBellAudio } from '../utils/cuteBellAudio.js';
import { awardLearningStars } from '../services/learningProgressHub.js';
import { playClickSound, playMatchSound } from '../utils/gameAudio.js';

const WEEK_DAYS = [
  { code: 'Mon', label: 'T2' },
  { code: 'Tue', label: 'T3' },
  { code: 'Wed', label: 'T4' },
  { code: 'Thu', label: 'T5' },
  { code: 'Fri', label: 'T6' },
  { code: 'Sat', label: 'T7' },
  { code: 'Sun', label: 'CN' }
];

const EMPTY_FORM = {
  id: '',
  startTime: '08:00',
  endTime: '08:45',
  category: 'work',
  title: '',
  detail: '',
  priority: 'high',
  days: ['daily'],
  bellTone: 'kitty_bell',
  remindBefore: 5,
  calories: 0,
  waterMl: 0,
  enabled: true
};

function toMinutes(hhmm) {
  const [h, m] = String(hhmm || '00:00').split(':').map((n) => parseInt(n, 10) || 0);
  return h * 60 + m;
}

const LivePlannerClock = memo(function LivePlannerClock() {
  const [clockStr, setClockStr] = useState(() =>
    new Date().toLocaleTimeString('vi-VN', { hour12: false })
  );

  useEffect(() => {
    const update = () => {
      if (typeof document !== 'undefined' && document.hidden) return;
      const next = new Date().toLocaleTimeString('vi-VN', { hour12: false });
      setClockStr((prev) => (prev === next ? prev : next));
    };
    const id = setInterval(update, 1000);
    const onVis = () => {
      if (!document.hidden) update();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  return (
    <div className="px-4 py-1.5 sm:py-2 rounded-2xl bg-slate-950/85 border border-cyan-400/35 shadow-inner flex items-center gap-2.5">
      <Clock className="w-4 h-4 text-cyan-300 shrink-0" />
      <span className="font-mono-code text-xl sm:text-2xl font-black bg-gradient-to-r from-cyan-300 via-pink-300 to-amber-300 bg-clip-text text-transparent">
        {clockStr}
      </span>
    </div>
  );
});

export default function DailyPlannerPage({ addToast, onNavigateTab }) {
  const [items, setItems] = useState(() => getLocalPlanItems());
  const [settings, setSettings] = useState(() => getPlannerSettings());
  const [waterMl, setWaterMl] = useState(() => getTodayWaterMl());
  const [nowMinuteKey, setNowMinuteKey] = useState(() => Math.floor(Date.now() / 60000));
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedDay, setSelectedDay] = useState(() => getTodayDayCode());
  const [notifEnv, setNotifEnv] = useState(() => detectDeviceNotificationEnv());
  const [plannerSection, setPlannerSection] = useState('schedule'); // 'schedule' | 'bmi'

  // Modals
  const [editorOpen, setEditorOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [excelOpen, setExcelOpen] = useState(false);
  const [excelPreview, setExcelPreview] = useState([]);
  const [excelFileName, setExcelFileName] = useState('');
  const [excelImportMode, setExcelImportMode] = useState('merge');
  const [excelError, setExcelError] = useState('');
  const [iphoneStudioOpen, setIphoneStudioOpen] = useState(false);
  const fileInputRef = useRef(null);

  const todayStr = getTodayDateStr();

  useEffect(() => {
    unlockCuteBellAudio();
    syncDailyPlanFromCloud().then((synced) => {
      if (Array.isArray(synced)) setItems(synced);
    });

    const onUpdated = () => {
      setItems(getLocalPlanItems());
      setSettings(getPlannerSettings());
      setWaterMl(getTodayWaterMl());
    };
    window.addEventListener(PLANNER_UPDATED_EVENT, onUpdated);

    // Root only refreshes on minute boundary (60x fewer full-page/BMI re-renders); seconds tick inside LivePlannerClock
    const minuteTick = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      const nextMin = Math.floor(Date.now() / 60000);
      setNowMinuteKey((prev) => (prev === nextMin ? prev : nextMin));
    }, 15000);
    return () => {
      window.removeEventListener(PLANNER_UPDATED_EVENT, onUpdated);
      clearInterval(minuteTick);
    };
  }, []);

  const dayItems = useMemo(() => {
    return items
      .filter((it) => isItemActiveOnDay({ ...it, enabled: true }, selectedDay))
      .sort((a, b) => String(a.startTime || '').localeCompare(String(b.startTime || '')));
  }, [items, selectedDay]);

  const filteredItems = useMemo(() => {
    if (selectedCategory === 'all') return dayItems;
    return dayItems.filter((it) => it.category === selectedCategory);
  }, [dayItems, selectedCategory]);

  const stats = useMemo(() => {
    const total = dayItems.length;
    const done = dayItems.filter((it) => Array.isArray(it.completedDates) && it.completedDates.includes(todayStr)).length;
    const totalCalories = dayItems.reduce((sum, it) => sum + (Number(it.calories) || 0), 0);
    const workCount = dayItems.filter((it) => it.category === 'work').length;
    const studyCount = dayItems.filter((it) => it.category === 'study').length;
    const mealCount = dayItems.filter((it) => it.category === 'meal').length;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    return { total, done, totalCalories, workCount, studyCount, mealCount, pct };
  }, [dayItems, todayStr]);

  const nextUpcoming = useMemo(() => {
    const now = new Date(nowMinuteKey * 60000);
    const curMin = now.getHours() * 60 + now.getMinutes();
    const todayItems = items
      .filter((it) => isItemActiveOnDay(it, getTodayDayCode()))
      .filter((it) => !(Array.isArray(it.completedDates) && it.completedDates.includes(todayStr)))
      .sort((a, b) => toMinutes(a.startTime) - toMinutes(b.startTime));

    const upcoming = todayItems.find((it) => toMinutes(it.startTime) >= curMin);
    if (!upcoming) return null;
    const diffMin = toMinutes(upcoming.startTime) - curMin;
    return { item: upcoming, diffMin };
  }, [items, nowMinuteKey, todayStr]);

  const groupedSections = useMemo(() => {
    const morning = [];
    const afternoon = [];
    const evening = [];
    for (const it of filteredItems) {
      const m = toMinutes(it.startTime);
      if (m < 12 * 60) morning.push(it);
      else if (m < 18 * 60) afternoon.push(it);
      else evening.push(it);
    }
    return [
      { id: 'morning', title: '🌅 Buổi Sáng (05:00 – 11:59)', items: morning },
      { id: 'afternoon', title: '☀️ Buổi Trưa & Chiều (12:00 – 17:59)', items: afternoon },
      { id: 'evening', title: '🌙 Buổi Tối & Nghỉ Ngơi (18:00 – 23:59)', items: evening }
    ].filter((g) => g.items.length > 0);
  }, [filteredItems]);

  const handleToggleDone = async (item) => {
    const { items: nextItems, isNowDone } = await toggleDailyPlanItemDone(item.id, todayStr);
    setItems(nextItems);
    if (isNowDone) {
      try {
        awardLearningStars(10, 'daily_planner', item.title);
        playMatchSound();
      } catch {}
      if (item.waterMl > 0) {
        const nextW = addTodayWaterMl(item.waterMl);
        setWaterMl(nextW);
      }
      addToast?.(`🎉 Đã hoàn thành "${item.title}" (+10 ⭐)!`, 'success');
    } else {
      playClickSound();
    }
  };

  const handleToggleItemBell = async (item) => {
    playClickSound();
    await upsertDailyPlanItem({ ...item, enabled: item.enabled === false });
    setItems(getLocalPlanItems());
    addToast?.(
      item.enabled === false ? `🔔 Đã bật chuông cho "${item.title}"` : `🔕 Đã tắt chuông cho "${item.title}"`,
      'info'
    );
  };

  const handleOpenAdd = (defaultCat = 'work') => {
    playClickSound();
    setForm({
      ...EMPTY_FORM,
      category: defaultCat === 'all' ? 'work' : defaultCat,
      bellTone: settings.defaultBellTone || 'kitty_bell'
    });
    setEditorOpen(true);
  };

  const handleOpenEdit = (item) => {
    playClickSound();
    setForm({
      ...EMPTY_FORM,
      ...item,
      days: Array.isArray(item.days) && item.days.length ? item.days : ['daily']
    });
    setEditorOpen(true);
  };

  const handleSaveForm = async (e) => {
    e.preventDefault();
    if (!String(form.title || '').trim()) {
      addToast?.('⚠️ Vui lòng nhập tiêu đề công việc / bữa ăn / giờ học!', 'warning');
      return;
    }
    await upsertDailyPlanItem(form);
    setItems(getLocalPlanItems());
    setEditorOpen(false);
    playMatchSound();
    addToast?.(`✅ Đã lưu "${form.title}" vào Kế Hoạch Hằng Ngày & Cloudflare SQLite!`, 'success');
  };

  const handleDelete = async (item) => {
    playClickSound();
    const next = await deleteDailyPlanItem(item.id);
    setItems(next);
    addToast?.(`🗑️ Đã xóa "${item.title}" khỏi lịch trình.`, 'info');
  };

  const handleDrinkWater = () => {
    const next = addTodayWaterMl(250);
    setWaterMl(next);
    playCuteBellTone('candy_bubble', settings.bellVolume, 1);
    addToast?.(`💧 Tuyệt vời! Đã nạp +250ml nước (${next}/${settings.dailyWaterGoalMl}ml)`, 'success');
  };

  const handleExcelFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setExcelError('');
    setExcelFileName(file.name);
    try {
      const parsed = await parsePlannerExcelFile(file);
      if (parsed.length === 0) {
        setExcelError('Không tìm thấy dòng kế hoạch hợp lệ trong file. Hãy kiểm tra tên cột hoặc dùng File Mẫu Excel!');
        setExcelPreview([]);
        return;
      }
      setExcelPreview(parsed);
      playMatchSound();
      addToast?.(`📊 Đã đọc thành công ${parsed.length} mốc lịch từ "${file.name}"!`, 'success');
    } catch (err) {
      setExcelError(err?.message || 'Lỗi đọc file Excel/CSV.');
      setExcelPreview([]);
    }
  };

  const handleCommitExcelImport = async () => {
    if (excelPreview.length === 0) return;
    const saved = await batchImportDailyPlan(excelPreview, excelImportMode);
    setItems(saved);
    setExcelOpen(false);
    setExcelPreview([]);
    setExcelFileName('');
    playCuteBellTone('fairy_sparkle', settings.bellVolume, 1);
    addToast?.(
      `🚀 Đã nạp ${excelPreview.length} mục từ Excel vào Kế Hoạch Hằng Ngày & đồng bộ Cloudflare SQLite!`,
      'success'
    );
  };

  const handleEnableIphoneNotif = async () => {
    const res = await requestIphoneRichNotifications();
    setNotifEnv(detectDeviceNotificationEnv());
    if (res.ok) {
      playCuteBellTone(settings.defaultBellTone, settings.bellVolume, 1);
      addToast?.(res.message, 'success');
    } else {
      addToast?.(res.message, 'warning');
    }
  };

  const handleTestBackgroundPushAfterClose = async () => {
    const res = await triggerServerBackgroundPushTest(10);
    if (res?.ok) {
      playCuteBellTone('fairy_sparkle', settings.bellVolume, 1);
      addToast?.(
        '🚀 Đã hẹn Cloudflare Edge bắn Push thật sau 10 giây! Bạn hãy VUỐT TẮT HẲN APP ngay bây giờ để kiểm tra iPhone tự báo trên màn hình khóa nhé!',
        'success'
      );
    } else {
      addToast?.(res?.error || 'Hãy bấm "Bật Thông Báo Chạy Ngầm iPhone" trước khi test!', 'warning');
    }
  };

  const handleExportIphoneIcs = () => {
    const count = downloadIphoneCalendarIcs(items);
    playCuteBellTone('kitty_bell', settings.bellVolume, 1);
    addToast?.(
      `📱 Đã tạo Lịch Báo Thức Gốc iPhone (.ics) gồm ${count} mốc lặp hằng ngày! Trên iPhone bấm "Thêm Tất Cả" để nhận báo thức không bao giờ bị chặn!`,
      'success'
    );
  };

  const handleTestCuteBell = (toneId = settings.defaultBellTone) => {
    window.dispatchEvent(
      new CustomEvent('kids-trigger-cute-alarm', {
        detail: { toneId, isTest: true }
      })
    );
  };

  const handleLaunchOmniAiPlanner = () => {
    playClickSound();
    window.dispatchEvent(
      new CustomEvent('kids-open-ai-copilot', {
        detail: {
          mode: 'admin_ops',
          prompt:
            'Hãy phân tích lịch trình hiện tại và thiết kế trọn bộ Kế Hoạch Hằng Ngày siêu chi tiết (gồm Công việc hiệu suất cao, Học Song ngữ Anh–Trung, Thực đơn ăn uống 3 bữa đủ dinh dưỡng + uống nước, Thể dục & Ngủ sớm) kèm khối lệnh PLANNER_BATCH_GENERATE để mình nạp 1 chạm!',
          autoSend: false
        }
      })
    );
  };

  const handleResetDefaultPlan = async () => {
    const saved = await batchImportDailyPlan(DEFAULT_DAILY_PLAN, 'replace');
    setItems(saved);
    playMatchSound();
    addToast?.('✨ Đã khôi phục 14 mốc Kế Hoạch Hằng Ngày chuẩn khoa học!', 'success');
  };

  const toggleDayInForm = (dayCode) => {
    setForm((prev) => {
      if (dayCode === 'daily') return { ...prev, days: ['daily'] };
      const cur = prev.days.includes('daily') ? [] : [...prev.days];
      const next = cur.includes(dayCode) ? cur.filter((d) => d !== dayCode) : [...cur, dayCode];
      return { ...prev, days: next.length === 0 || next.length === 7 ? ['daily'] : next };
    });
  };

  const dateLabel = useMemo(
    () =>
      new Date(nowMinuteKey * 60000).toLocaleDateString('vi-VN', {
        weekday: 'long',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      }),
    [nowMinuteKey]
  );
  const waterPct = Math.min(100, Math.round((waterMl / (settings.dailyWaterGoalMl || 2000)) * 100));

  return (
    <div className="w-full max-w-6xl mx-auto space-y-5 pb-24 sm:pb-10 font-sans">
      {/* 1. SUPER CUTE 3D HERO BANNER & LIVE CLOCK */}
      <section className="studio-surface rounded-3xl p-4 sm:p-6 relative overflow-hidden">
        <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-gradient-to-br from-pink-500/20 via-purple-500/20 to-cyan-400/20 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
            <button
              type="button"
              onClick={() => handleTestCuteBell(settings.defaultBellTone)}
              className="btn-3d-kawaii relative w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-gradient-to-tr from-pink-500 via-fuchsia-500 to-amber-400 border-2 border-white/70 flex items-center justify-center shrink-0 cursor-pointer group"
              title="Bấm để nghe thử Chuông Báo Siêu Cute ngay!"
            >
              <Bell className="w-8 h-8 sm:w-10 sm:h-10 text-white drop-shadow animate-bell-ring" />
              <span className="absolute -top-1.5 -right-1.5 px-1.5 py-0.5 rounded-full bg-amber-300 text-slate-950 font-black text-[9px] shadow border border-white">
                CUTE
              </span>
            </button>

            <div className="space-y-0.5 min-w-0">
              <h1 className="text-lg sm:text-2xl font-black text-white font-heading leading-tight">
                📅 Kế Hoạch Hằng Ngày &amp; Nhắc Lịch
              </h1>
              <p className="text-xs text-slate-300 capitalize truncate">
                {dateLabel} • Đồng bộ tự động &amp; Báo thức iPhone
              </p>
            </div>
          </div>

          {/* Live Digital Clock + Next Countdown */}
          <div className="w-full lg:w-auto flex flex-col sm:flex-row lg:flex-col items-center lg:items-end justify-between gap-2">
            <LivePlannerClock />

            {nextUpcoming ? (
              <div className="px-3 py-1 rounded-xl bg-amber-500/15 border border-amber-400/35 text-[11px] font-bold text-amber-200 max-w-full sm:max-w-xs truncate">
                ⏰ Tiếp theo ({nextUpcoming.diffMin === 0 ? 'Ngay bây giờ!' : `sau ${nextUpcoming.diffMin}p`}):{' '}
                <strong className="text-white">{nextUpcoming.item.startTime}</strong> {nextUpcoming.item.title}
              </div>
            ) : (
              <div className="px-3 py-1 rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-[11px] font-bold text-emerald-200">
                🌟 Đã hoàn thành hết các mốc hôm nay!
              </div>
            )}
          </div>
        </div>

        {/* 4 Balanced Compact KPI Metrics */}
        <div className="relative z-10 mt-3.5 grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-2.5">
          {/* Progress */}
          <div className="rounded-2xl bg-slate-950/75 border border-white/10 p-3 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-300">
              <span>🎯 Tiến Độ Ngày</span>
              <span className="text-emerald-300 font-black">{stats.pct}%</span>
            </div>
            <div className="text-lg sm:text-xl font-black text-white">
              {stats.done} <span className="text-xs text-slate-400 font-bold">/ {stats.total} mục</span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-cyan-400 to-fuchsia-400 transition-all duration-500"
                style={{ width: `${stats.pct}%` }}
              />
            </div>
          </div>

          {/* Nutrition & Calories */}
          <div className="rounded-2xl bg-slate-950/75 border border-white/10 p-3 space-y-1">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-300">
              <span>🍱 Dinh Dưỡng</span>
              <span className="text-amber-300 font-black">{stats.mealCount} bữa</span>
            </div>
            <div className="text-lg sm:text-xl font-black text-white flex items-center gap-1">
              <Flame className="w-4 h-4 text-orange-400" />
              {stats.totalCalories.toLocaleString()} <span className="text-xs text-slate-400 font-bold">kcal</span>
            </div>
            <div className="text-[10px] text-slate-400 truncate">
              💼 {stats.workCount} việc làm • 📚 {stats.studyCount} phiên học
            </div>
          </div>

          {/* Water Tracker */}
          <div className="rounded-2xl bg-slate-950/75 border border-cyan-400/25 p-3 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-bold text-cyan-200">
              <span className="flex items-center gap-1">
                <Droplets className="w-3.5 h-3.5 text-cyan-400" /> Nước Uống
              </span>
              <button
                type="button"
                onClick={handleDrinkWater}
                className="px-2 py-0.5 rounded-lg bg-cyan-500/25 hover:bg-cyan-500/40 border border-cyan-400/50 text-[10px] font-black text-cyan-100 cursor-pointer transition"
              >
                +250ml 💧
              </button>
            </div>
            <div className="text-lg sm:text-xl font-black text-white">
              {waterMl} <span className="text-xs text-slate-400 font-bold">/ {settings.dailyWaterGoalMl}ml</span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-400 to-cyan-300 transition-all duration-300"
                style={{ width: `${waterPct}%` }}
              />
            </div>
          </div>

          {/* iPhone Notification Status */}
          <button
            type="button"
            onClick={() => setIphoneStudioOpen(true)}
            className="rounded-2xl bg-gradient-to-br from-pink-950/60 to-indigo-950/60 border border-pink-400/40 hover:border-pink-300 p-3 text-left space-y-1 cursor-pointer transition"
          >
            <div className="flex items-center justify-between text-[11px] font-bold text-pink-200">
              <span className="flex items-center gap-1">
                <Smartphone className="w-3.5 h-3.5 text-pink-400" /> Thông Báo iPhone
              </span>
              <span
                className={`px-1.5 py-0.5 rounded-full text-[9px] font-black ${
                  notifEnv.permission === 'granted'
                    ? 'bg-emerald-500/25 text-emerald-300'
                    : 'bg-amber-500/25 text-amber-200'
                }`}
              >
                {notifEnv.permission === 'granted' ? 'ĐANG BẬT' : 'CÀI NGAY'}
              </span>
            </div>
            <div className="text-xs sm:text-sm font-black text-white truncate">
              {settings.alarmEnabled ? '🔔 Chuông Cute Hoạt Động' : '🔕 Chuông Đang Tắt'}
            </div>
            <div className="text-[10px] text-pink-200/80 truncate">
              Bấm cài App iPhone &amp; Xuất Lịch .ics →
            </div>
          </button>
        </div>

        {/* Mode Switcher: Daily Schedule <-> BMI, Calorie & Weight-Loss */}
        <div className="relative z-10 mt-3.5 pt-3 border-t border-white/10 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setPlannerSection('schedule')}
            className={`min-h-[44px] px-3 py-2 rounded-2xl text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-95 ${
              plannerSection === 'schedule'
                ? 'bg-gradient-to-r from-cyan-500 via-sky-500 to-indigo-500 text-white shadow-[0_6px_18px_rgba(56,189,248,0.32)] border border-white/40'
                : 'bg-slate-950/65 text-slate-300 hover:text-white border border-white/10 hover:border-cyan-300/35'
            }`}
          >
            <Calendar className="w-4 h-4 shrink-0" />
            <span className="truncate">Lịch Trình Hằng Ngày</span>
          </button>
          <button
            type="button"
            onClick={() => setPlannerSection('bmi')}
            className={`min-h-[44px] px-3 py-2 rounded-2xl text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-95 ${
              plannerSection === 'bmi'
                ? 'bg-gradient-to-r from-pink-500 via-rose-500 to-amber-400 text-white shadow-[0_6px_18px_rgba(244,114,182,0.35)] border border-white/45'
                : 'bg-slate-950/65 text-pink-200 hover:text-white border border-pink-300/20 hover:border-pink-300/50'
            }`}
          >
            <Scale className="w-4 h-4 shrink-0" />
            <span className="truncate">BMI, Calo &amp; Giảm Cân</span>
          </button>
        </div>
      </section>

      {plannerSection === 'bmi' ? (
        <Suspense fallback={<div className="studio-surface rounded-3xl p-8 text-center text-xs font-bold text-pink-200 animate-pulse">Đang mở bảng tính BMI, Calo &amp; Biểu đồ...</div>}>
          <BmiHealthPlannerPanel addToast={addToast} />
        </Suspense>
      ) : (
        <>
      {/* 2. PRIMARY ACTION TOOLBAR (4 EQUAL BUTTONS) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        <button
          type="button"
          onClick={() => handleOpenAdd(selectedCategory)}
          className="btn-3d-kawaii py-3 px-3 rounded-2xl bg-gradient-to-r from-pink-500 via-fuchsia-600 to-purple-600 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4 shrink-0" />
          <span>Thêm Mục Mới</span>
        </button>

        <button
          type="button"
          onClick={() => {
            playClickSound();
            setExcelError('');
            setExcelOpen(true);
          }}
          className="btn-3d-kawaii py-3 px-3 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-600 to-cyan-600 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer"
        >
          <FileSpreadsheet className="w-4 h-4 shrink-0" />
          <span>Nạp / Xuất Excel</span>
        </button>

        <button
          type="button"
          onClick={() => {
            playClickSound();
            setIphoneStudioOpen(true);
          }}
          className="btn-3d-kawaii py-3 px-3 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer"
        >
          <Bell className="w-4 h-4 shrink-0" />
          <span>Chuông Cute &amp; iPhone</span>
        </button>

        <button
          type="button"
          onClick={handleLaunchOmniAiPlanner}
          className="btn-3d-kawaii py-3 px-3 rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-amber-200 shrink-0" />
          <span>Siêu AI Lập Lịch</span>
        </button>
      </div>

      {/* 3. CATEGORY & DAY-OF-WEEK FILTERS */}
      <div className="glass-panel rounded-2xl p-3 space-y-2.5">
        <div className="flex flex-wrap items-center justify-center sm:justify-between gap-2">
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-black border cursor-pointer transition ${
                selectedCategory === 'all'
                  ? 'bg-gradient-to-r from-pink-500 to-purple-600 border-pink-300 text-white shadow'
                  : 'bg-slate-900/90 border-white/10 text-slate-300 hover:text-white'
              }`}
            >
              🌈 Tất Cả ({dayItems.length})
            </button>
            {PLANNER_CATEGORIES.map((cat) => {
              const cnt = dayItems.filter((it) => it.category === cat.id).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black border cursor-pointer transition ${
                    selectedCategory === cat.id
                      ? `bg-gradient-to-r ${cat.gradient} border-white/50 text-white shadow`
                      : 'bg-slate-900/90 border-white/10 text-slate-300 hover:text-white'
                  }`}
                >
                  {cat.emoji} {cat.shortLabel} ({cnt})
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1 flex-wrap justify-center">
            {WEEK_DAYS.map((d) => {
              const isToday = d.code === getTodayDayCode();
              const active = selectedDay === d.code;
              return (
                <button
                  key={d.code}
                  type="button"
                  onClick={() => setSelectedDay(d.code)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-black border cursor-pointer transition ${
                    active
                      ? 'bg-cyan-500/30 border-cyan-400 text-cyan-100'
                      : 'bg-slate-900/80 border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  {d.label}
                  {isToday ? '•' : ''}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 4. SUPER DETAILED DAILY TIMELINE */}
      {groupedSections.length === 0 ? (
        <div className="glass-panel rounded-3xl p-8 text-center space-y-3">
          <div className="text-4xl">📅</div>
          <h3 className="text-lg font-black text-white">Chưa có mục kế hoạch nào trong bộ lọc này</h3>
          <p className="text-xs text-slate-300">
            Bạn có thể bấm <strong>Thêm Mục Mới</strong>, <strong>Nạp từ Excel</strong>, hoặc nhờ{' '}
            <strong>Siêu AI Omni</strong> tạo lịch mẫu cho cả ngày!
          </p>
          <div className="flex flex-wrap justify-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => handleOpenAdd('work')}
              className="px-4 py-2 rounded-xl bg-pink-500 text-white font-black text-xs cursor-pointer"
            >
              ➕ Thêm Mục Ngay
            </button>
            <button
              type="button"
              onClick={handleResetDefaultPlan}
              className="px-4 py-2 rounded-xl bg-slate-800 border border-white/15 text-slate-200 font-black text-xs cursor-pointer flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Nạp 14 Mốc Mẫu Chuẩn
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {groupedSections.map((group) => (
            <div key={group.id} className="space-y-2.5">
              <div className="flex items-center justify-between px-1">
                <h2 className="text-sm sm:text-base font-black text-pink-200 font-heading">{group.title}</h2>
                <span className="text-[11px] font-bold text-slate-400">{group.items.length} mốc thời gian</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {group.items.map((item) => {
                  const isDone = Array.isArray(item.completedDates) && item.completedDates.includes(todayStr);
                  const catMeta = PLANNER_CATEGORIES.find((c) => c.id === item.category) || PLANNER_CATEGORIES[0];
                  const bellMeta = CUTE_BELL_TONES.find((b) => b.id === item.bellTone) || CUTE_BELL_TONES[0];
                  const isNext = nextUpcoming?.item?.id === item.id;

                  return (
                    <div
                      key={item.id}
                      className={`studio-card rounded-2xl p-3.5 sm:p-4 border transition flex flex-col justify-between gap-3 ${
                        isDone
                          ? 'bg-emerald-950/35 border-emerald-400/35 opacity-85'
                          : isNext
                            ? 'bg-gradient-to-br from-fuchsia-950/75 via-indigo-950/75 to-slate-950/95 border-amber-400/80 shadow-[0_0_24px_rgba(251,191,36,0.28)]'
                            : 'bg-slate-950/85 border-white/12 hover:border-pink-400/45'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        {/* Check button */}
                        <button
                          type="button"
                          onClick={() => handleToggleDone(item)}
                          className={`mt-0.5 shrink-0 cursor-pointer transition ${
                            isDone ? 'text-emerald-400 scale-110' : 'text-slate-400 hover:text-pink-300'
                          }`}
                          title={isDone ? 'Bỏ đánh dấu hoàn thành' : 'Đánh dấu hoàn thành (+10 ⭐)'}
                        >
                          {isDone ? <CheckCircle2 className="w-6 h-6" /> : <Circle className="w-6 h-6" />}
                        </button>

                        <div className="min-w-0 flex-1 space-y-1.5">
                          <div className="flex items-center flex-wrap gap-1.5">
                            <span className="px-2 py-0.5 rounded-lg bg-slate-900 border border-cyan-400/35 font-mono-code text-[11px] font-black text-cyan-200">
                              🕒 {item.startTime}
                              {item.endTime ? ` – ${item.endTime}` : ''}
                            </span>
                            <span className={`px-2 py-0.5 rounded-full border text-[10px] font-black ${catMeta.pill}`}>
                              {catMeta.emoji} {catMeta.shortLabel}
                            </span>
                            {isNext && (
                              <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black animate-pulse">
                                ⚡ SẮP TỚI
                              </span>
                            )}
                            {item.priority === 'high' && !isDone && (
                              <span className="px-1.5 py-0.5 rounded-full bg-rose-500/20 border border-rose-400/40 text-rose-200 text-[9px] font-black">
                                Ưu tiên cao
                              </span>
                            )}
                          </div>

                          <h3
                            className={`text-sm sm:text-[15px] font-black leading-snug ${
                              isDone ? 'line-through text-emerald-200/80' : 'text-white'
                            }`}
                          >
                            {item.title}
                          </h3>

                          {item.detail && (
                            <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">
                              {item.detail}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Meta tags & Action Footer */}
                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/[0.08] flex-wrap">
                        <div className="flex items-center gap-1.5 flex-wrap text-[10px] font-bold">
                          <button
                            type="button"
                            onClick={() => playCuteBellTone(item.bellTone, settings.bellVolume, 1)}
                            className="px-2 py-1 rounded-lg bg-pink-500/15 hover:bg-pink-500/30 border border-pink-400/30 text-pink-200 flex items-center gap-1 cursor-pointer transition"
                            title="Bấm để nghe thử chuông của mục này"
                          >
                            <Volume2 className="w-3 h-3" />
                            <span>
                              {bellMeta.emoji} {bellMeta.name}
                            </span>
                          </button>

                          {item.remindBefore > 0 && (
                            <span className="px-2 py-1 rounded-lg bg-slate-900 border border-white/10 text-amber-200">
                              ⏰ -{item.remindBefore}p
                            </span>
                          )}
                          {item.calories > 0 && (
                            <span className="px-2 py-1 rounded-lg bg-orange-500/15 border border-orange-400/30 text-orange-200">
                              🔥 {item.calories} kcal
                            </span>
                          )}
                          {item.waterMl > 0 && (
                            <span className="px-2 py-1 rounded-lg bg-cyan-500/15 border border-cyan-400/30 text-cyan-200">
                              💧 {item.waterMl}ml
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          {item.category === 'study' && onNavigateTab && (
                            <button
                              type="button"
                              onClick={() =>
                                onNavigateTab(
                                  /trung|hsk|hán/i.test(`${item.title} ${item.detail}`) ? 'chinese_dict' : 'flashcards'
                                )
                              }
                              className="px-2 py-1 rounded-lg bg-fuchsia-500/20 hover:bg-fuchsia-500/35 border border-fuchsia-400/40 text-fuchsia-200 text-[10px] font-black flex items-center gap-1 cursor-pointer"
                              title="Vào học ngay"
                            >
                              <BookOpen className="w-3 h-3" /> Học
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleToggleItemBell(item)}
                            className={`p-1.5 rounded-lg border cursor-pointer transition ${
                              item.enabled !== false
                                ? 'bg-amber-500/20 border-amber-400/40 text-amber-300'
                                : 'bg-slate-900 border-white/10 text-slate-500'
                            }`}
                            title={item.enabled !== false ? 'Đang bật chuông nhắc (Bấm để tắt)' : 'Chuông đang tắt'}
                          >
                            {item.enabled !== false ? <Bell className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(item)}
                            className="p-1.5 rounded-lg bg-slate-900 hover:bg-indigo-500/25 border border-white/10 text-slate-300 hover:text-white cursor-pointer"
                            title="Chỉnh sửa"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(item)}
                            className="p-1.5 rounded-lg bg-slate-900 hover:bg-rose-500/25 border border-white/10 text-slate-300 hover:text-rose-300 cursor-pointer"
                            title="Xóa"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ==================== MODAL 1: ADD / EDIT PLAN ITEM ==================== */}
      {editorOpen && (
        <ViewportModalPortal onClose={() => setEditorOpen(false)} zIndexClass="z-[999940]">
          <form
            onSubmit={handleSaveForm}
            onClick={(e) => e.stopPropagation()}
            className="viewport-modal-panel w-full max-w-xl max-h-[90dvh] overflow-y-auto custom-scrollbar rounded-3xl border-2 border-pink-400/55 bg-gradient-to-br from-[#1b1132] via-[#12162f] to-[#0a0e20] p-5 sm:p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-base sm:text-lg font-black text-white font-heading flex items-center gap-2">
                <Calendar className="w-5 h-5 text-pink-400" />
                {form.id ? 'Chỉnh Sửa Mục Kế Hoạch' : 'Thêm Mục Kế Hoạch Hằng Ngày'}
              </h3>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="p-1.5 rounded-xl bg-slate-900 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">Giờ bắt đầu *</label>
                <input
                  type="time"
                  required
                  value={form.startTime}
                  onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/15 text-sm text-white font-mono-code"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">Giờ kết thúc</label>
                <input
                  type="time"
                  value={form.endTime}
                  onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/15 text-sm text-white font-mono-code"
                />
              </div>
              <div className="col-span-2 sm:col-span-1">
                <label className="block text-[11px] font-bold text-slate-300 mb-1">Nhóm hoạt động</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/15 text-sm text-white font-bold"
                >
                  {PLANNER_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.emoji} {c.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-300 mb-1">Tiêu đề việc làm / giờ học / bữa ăn *</label>
              <input
                type="text"
                required
                placeholder="VD: Bữa trưa Eat Clean / Deep Work dự án / Học 20 từ HSK 3..."
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/15 text-sm text-white focus:border-pink-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-300 mb-1">Chi tiết thực đơn / checklist / ghi chú</label>
              <textarea
                rows={3}
                placeholder="Mô tả chi tiết các đầu việc, món ăn, bài học hoặc lời nhắc cho thông báo iPhone..."
                value={form.detail}
                onChange={(e) => setForm({ ...form, detail: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-white/15 text-xs sm:text-sm text-white focus:border-pink-400 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">Ưu tiên</label>
                <select
                  value={form.priority}
                  onChange={(e) => setForm({ ...form, priority: e.target.value })}
                  className="w-full px-2.5 py-2 rounded-xl bg-slate-950 border border-white/15 text-xs text-white font-bold"
                >
                  <option value="high">🔥 Cao</option>
                  <option value="medium">⭐ Trung bình</option>
                  <option value="low">🌿 Nhẹ</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">Nhắc trước</label>
                <select
                  value={form.remindBefore}
                  onChange={(e) => setForm({ ...form, remindBefore: Number(e.target.value) })}
                  className="w-full px-2.5 py-2 rounded-xl bg-slate-950 border border-white/15 text-xs text-white font-bold"
                >
                  <option value={0}>Đúng giờ (0p)</option>
                  <option value={5}>Trước 5 phút</option>
                  <option value={10}>Trước 10 phút</option>
                  <option value={15}>Trước 15 phút</option>
                  <option value={30}>Trước 30 phút</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">Calo (kcal)</label>
                <input
                  type="number"
                  min={0}
                  value={form.calories}
                  onChange={(e) => setForm({ ...form, calories: Number(e.target.value) || 0 })}
                  className="w-full px-2.5 py-2 rounded-xl bg-slate-950 border border-white/15 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">Nước (ml)</label>
                <input
                  type="number"
                  min={0}
                  step={50}
                  value={form.waterMl}
                  onChange={(e) => setForm({ ...form, waterMl: Number(e.target.value) || 0 })}
                  className="w-full px-2.5 py-2 rounded-xl bg-slate-950 border border-white/15 text-xs text-white"
                />
              </div>
            </div>

            {/* Cute Bell Tone Picker with Instant Audio Preview */}
            <div>
              <label className="block text-[11px] font-bold text-pink-200 mb-1.5">
                🔔 Chọn Chuông Báo Siêu Cute (Bấm để nghe thử ngay)
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {CUTE_BELL_TONES.map((tone) => {
                  const active = form.bellTone === tone.id;
                  return (
                    <button
                      key={tone.id}
                      type="button"
                      onClick={() => {
                        setForm({ ...form, bellTone: tone.id });
                        playCuteBellTone(tone.id, settings.bellVolume, 1);
                      }}
                      className={`p-2 rounded-xl border text-left cursor-pointer transition flex items-center gap-2 ${
                        active
                          ? `bg-gradient-to-r ${tone.badge} border-white text-white shadow-lg`
                          : 'bg-slate-950/90 border-white/10 text-slate-300 hover:border-pink-400/40'
                      }`}
                    >
                      <span className="text-lg shrink-0">{tone.emoji}</span>
                      <span className="text-[11px] font-black leading-tight truncate">{tone.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Repeat Days */}
            <div>
              <label className="block text-[11px] font-bold text-slate-300 mb-1.5">Lặp lại các ngày</label>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => toggleDayInForm('daily')}
                  className={`px-3 py-1 rounded-lg text-xs font-black border cursor-pointer ${
                    form.days.includes('daily')
                      ? 'bg-pink-500 border-pink-300 text-white'
                      : 'bg-slate-900 border-white/10 text-slate-400'
                  }`}
                >
                  ✨ Mỗi ngày
                </button>
                {WEEK_DAYS.map((d) => {
                  const active = !form.days.includes('daily') && form.days.includes(d.code);
                  return (
                    <button
                      key={d.code}
                      type="button"
                      onClick={() => toggleDayInForm(d.code)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-black border cursor-pointer ${
                        active
                          ? 'bg-cyan-500/30 border-cyan-400 text-cyan-100'
                          : 'bg-slate-900 border-white/10 text-slate-400'
                      }`}
                    >
                      {d.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 font-bold text-xs cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="btn-3d-kawaii px-5 py-2.5 rounded-xl bg-gradient-to-r from-pink-500 to-indigo-600 text-white font-black text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" /> Lưu Vào Kế Hoạch
              </button>
            </div>
          </form>
        </ViewportModalPortal>
      )}

      {/* ==================== MODAL 2: EXCEL (.XLSX / .CSV) IMPORT & EXPORT STUDIO ==================== */}
      {excelOpen && (
        <ViewportModalPortal onClose={() => setExcelOpen(false)} zIndexClass="z-[999945]">
          <div
            onClick={(e) => e.stopPropagation()}
            className="viewport-modal-panel w-full max-w-2xl max-h-[90dvh] overflow-y-auto custom-scrollbar rounded-3xl border-2 border-emerald-400/55 bg-gradient-to-br from-[#0c1f24] via-[#10182b] to-[#080d1a] p-5 sm:p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="w-6 h-6 text-emerald-400" />
                <div>
                  <h3 className="text-base sm:text-lg font-black text-white font-heading">
                    Nạp &amp; Xuất Kế Hoạch Từ Excel (.xlsx / .csv)
                  </h3>
                  <p className="text-[11px] text-emerald-300 font-bold">
                    Hỗ trợ đọc trực tiếp file Excel Microsoft, Google Sheets &amp; Apple Numbers trên iPhone
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setExcelOpen(false)}
                className="p-1.5 rounded-xl bg-slate-900 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Step 1: Download Sample Template / Export Current */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  downloadPlannerExcelXlsx(items, 'Mau_Ke_Hoach_Hang_Ngay_KidsAcademy.xlsx');
                  addToast?.('📥 Đã tải xuống File Mẫu Excel (.xlsx) chuẩn tiếng Việt!', 'success');
                }}
                className="p-3 rounded-2xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/40 text-left flex items-center gap-3 cursor-pointer transition"
              >
                <Download className="w-5 h-5 text-emerald-300 shrink-0" />
                <div>
                  <div className="text-xs font-black text-white">Tải File Mẫu Excel (.xlsx)</div>
                  <div className="text-[10px] text-emerald-200/80">Gồm lịch hiện tại + đủ 11 cột chuẩn</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  downloadPlannerCsv(items, 'Ke_Hoach_Hang_Ngay_KidsAcademy.csv');
                  addToast?.('📥 Đã xuất file CSV UTF-8 thành công!', 'success');
                }}
                className="p-3 rounded-2xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-left flex items-center gap-3 cursor-pointer transition"
              >
                <Download className="w-5 h-5 text-cyan-300 shrink-0" />
                <div>
                  <div className="text-xs font-black text-white">Xuất Kế Hoạch Ra CSV</div>
                  <div className="text-[10px] text-cyan-200/80">Mở nhanh trên mọi điện thoại &amp; PC</div>
                </div>
              </button>
            </div>

            {/* Step 2: Upload Excel File */}
            <div
              onClick={() => fileInputRef.current?.click()}
              className="p-6 rounded-2xl border-2 border-dashed border-emerald-400/50 bg-slate-950/70 hover:bg-emerald-950/30 text-center space-y-2 cursor-pointer transition"
            >
              <Upload className="w-9 h-9 text-emerald-400 mx-auto" />
              <div className="text-sm font-black text-white">
                {excelFileName ? `📄 Đã chọn: ${excelFileName}` : 'Bấm chọn File Excel (.xlsx, .xls, .csv) để nạp ngay'}
              </div>
              <div className="text-[11px] text-slate-400">
                Tự động nhận diện cột: Giờ bắt đầu • Giờ kết thúc • Nhóm (Việc làm / Học tập / Ăn uống / Sức khỏe) • Tiêu đề • Chi tiết thực đơn • Calo • Nước • Chuông Cute
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls,.csv,.tsv"
                onChange={handleExcelFileSelect}
                className="hidden"
              />
            </div>

            {excelError && (
              <div className="p-3 rounded-xl bg-rose-500/20 border border-rose-400/50 text-xs text-rose-200 font-bold">
                ⚠️ {excelError}
              </div>
            )}

            {/* Step 3: Live Preview Table */}
            {excelPreview.length > 0 && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-black text-emerald-300">
                    ✅ Xem trước {excelPreview.length} mốc hợp lệ:
                  </span>
                  <div className="flex items-center gap-1.5 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setExcelImportMode('merge')}
                      className={`px-2.5 py-1 rounded-lg border font-black cursor-pointer ${
                        excelImportMode === 'merge'
                          ? 'bg-emerald-500/30 border-emerald-400 text-emerald-100'
                          : 'bg-slate-900 border-white/10 text-slate-400'
                      }`}
                    >
                      ➕ Gộp thêm vào lịch hiện tại
                    </button>
                    <button
                      type="button"
                      onClick={() => setExcelImportMode('replace')}
                      className={`px-2.5 py-1 rounded-lg border font-black cursor-pointer ${
                        excelImportMode === 'replace'
                          ? 'bg-amber-500/30 border-amber-400 text-amber-100'
                          : 'bg-slate-900 border-white/10 text-slate-400'
                      }`}
                    >
                      🔄 Thay thế toàn bộ lịch
                    </button>
                  </div>
                </div>

                <div className="max-h-56 overflow-y-auto custom-scrollbar rounded-2xl border border-white/10 bg-slate-950/90 divide-y divide-white/[0.06]">
                  {excelPreview.map((row, idx) => {
                    const c = PLANNER_CATEGORIES.find((x) => x.id === row.category) || PLANNER_CATEGORIES[0];
                    return (
                      <div key={idx} className="p-2.5 flex items-start justify-between gap-2 text-xs">
                        <div className="min-w-0">
                          <div className="font-black text-white flex items-center gap-1.5 flex-wrap">
                            <span className="font-mono-code text-cyan-300">
                              {row.startTime}
                              {row.endTime ? `–${row.endTime}` : ''}
                            </span>
                            <span className={`px-1.5 py-0.2 rounded-full border text-[10px] ${c.pill}`}>
                              {c.emoji} {c.shortLabel}
                            </span>
                            <span className="truncate">{row.title}</span>
                          </div>
                          {row.detail && <div className="text-[11px] text-slate-400 truncate mt-0.5">{row.detail}</div>}
                        </div>
                        <span className="shrink-0 text-[10px] text-amber-300 font-bold">
                          {row.calories ? `🔥${row.calories} ` : ''}
                          {row.waterMl ? `💧${row.waterMl}ml` : ''}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={handleCommitExcelImport}
                  className="btn-3d-kawaii w-full py-3 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-white font-black text-sm cursor-pointer"
                >
                  🚀 Xác Nhận Nạp {excelPreview.length} Mục Vào Kế Hoạch Hằng Ngày
                </button>
              </div>
            )}
          </div>
        </ViewportModalPortal>
      )}

      {/* ==================== MODAL 3: iPHONE UNBLOCKABLE NOTIFICATIONS & SUPER CUTE BELL STUDIO ==================== */}
      {iphoneStudioOpen && (
        <ViewportModalPortal onClose={() => setIphoneStudioOpen(false)} zIndexClass="z-[999945]">
          <div
            onClick={(e) => e.stopPropagation()}
            className="viewport-modal-panel w-full max-w-2xl max-h-[90dvh] overflow-y-auto custom-scrollbar rounded-3xl border-2 border-pink-400/60 bg-gradient-to-br from-[#231036] via-[#131734] to-[#0a0f22] p-5 sm:p-6 space-y-5 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-pink-500 to-amber-400 flex items-center justify-center text-white shadow-lg">
                  <Bell className="w-5 h-5 animate-bell-ring" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-black text-white font-heading">
                    Thông Báo iPhone Chuẩn App &amp; Chuông Siêu Cute
                  </h3>
                  <p className="text-[11px] text-pink-200 font-bold">
                    Hệ thống nhắc nhở 3 lớp — Không bao giờ bị iPhone chặn kể cả khi tắt Safari!
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIphoneStudioOpen(false)}
                className="p-1.5 rounded-xl bg-slate-900 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* LAYER 1: iPhone PWA Standalone Push */}
            <div className="p-4 rounded-2xl bg-slate-950/80 border border-cyan-400/35 space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="text-xs sm:text-sm font-black text-cyan-200 flex items-center gap-1.5">
                  <Smartphone className="w-4 h-4 text-cyan-400" />
                  Lớp 1: Thông Báo Push Trên Màn Hình Khóa iPhone (PWA App)
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                    notifEnv.permission === 'granted'
                      ? 'bg-emerald-500/25 text-emerald-300'
                      : 'bg-amber-500/25 text-amber-200'
                  }`}
                >
                  {notifEnv.permission === 'granted'
                    ? '✅ Đã cấp quyền'
                    : notifEnv.isIOS && !notifEnv.isStandalone
                      ? '📱 Cần thêm vào MH chính iPhone'
                      : '⏳ Chưa bật'}
                </span>
              </div>

              <div className="text-xs text-slate-300 space-y-1.5 leading-relaxed">
                <p>
                  Để iPhone hiển thị thông báo hằng ngày <strong>y như một ứng dụng App Store</strong> mà không bị Safari chặn:
                </p>
                <ol className="list-decimal list-inside space-y-1 text-[11px] text-cyan-100/90 bg-slate-900/90 p-2.5 rounded-xl border border-white/10">
                  <li>Mở trang web bằng <strong>Safari trên iPhone</strong> → Bấm nút <strong>Chia sẻ (⬆️)</strong> ở cạnh dưới.</li>
                  <li>Chọn <strong>"Thêm vào MH chính" (Add to Home Screen)</strong> → Bấm <strong>Thêm</strong>.</li>
                  <li>Mở biểu tượng <strong>Kids Academy</strong> từ Màn Hình Chính iPhone → Bấm nút <strong>"Bật Thông Báo Ngay"</strong> bên dưới!</li>
                </ol>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleEnableIphoneNotif}
                  className="btn-3d-kawaii flex-1 min-w-[180px] py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white font-black text-xs cursor-pointer"
                >
                  🔔 Bật Thông Báo Chạy Ngầm iPhone (APNs 24/7)
                </button>
                <button
                  type="button"
                  onClick={handleTestBackgroundPushAfterClose}
                  className="py-2.5 px-3.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/50 text-emerald-100 font-black text-xs cursor-pointer"
                  title="Hẹn server bắn Push thật sau 10 giây — vuốt tắt hẳn app để kiểm chứng!"
                >
                  🚀 Test Tắt App (10s)
                </button>
                <button
                  type="button"
                  onClick={() => handleTestCuteBell(settings.defaultBellTone)}
                  className="py-2.5 px-3.5 rounded-xl bg-pink-500/25 hover:bg-pink-500/35 border border-pink-400/50 text-pink-100 font-black text-xs cursor-pointer"
                >
                  ✨ Reng Thử
                </button>
              </div>
            </div>

            {/* LAYER 2: 100% Unblockable Native Apple Calendar .ics Alarms */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-950/60 via-rose-950/50 to-slate-950/80 border-2 border-amber-400/50 space-y-2.5">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="text-xs sm:text-sm font-black text-amber-200 flex items-center gap-1.5">
                  🛡️ Lớp 2: Đồng Bộ Lịch Báo Thức Gốc iPhone (.ics — Không Thể Bị Chặn 100%)
                </div>
                <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[9px] font-black">
                  KHUYÊN DÙNG IPHONE
                </span>
              </div>
              <p className="text-xs text-slate-200 leading-relaxed">
                Xuất toàn bộ <strong>{items.filter((i) => i.enabled !== false).length} mốc việc làm, học tập &amp; ăn uống</strong> thành tệp Lịch iPhone chuẩn Apple (<code>.ics</code>) lặp lại <strong>mỗi ngày</strong> kèm 2 lần chuông báo (báo trước + đúng giờ). Khi bấm nút bên dưới trên iPhone, Apple Calendar tự mở → chỉ cần chọn <strong>"Thêm Tất Cả"</strong>, iPhone &amp; Apple Watch sẽ reo báo siêu chi tiết ngay cả khi tắt mạng hoặc đóng trình duyệt!
              </p>
              <button
                type="button"
                onClick={handleExportIphoneIcs}
                className="btn-3d-kawaii w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-500 to-pink-500 text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <Calendar className="w-4 h-4" />
                📱 Đồng Bộ Lịch Báo Thức Gốc iPhone (1-Chạm)
              </button>
            </div>

            {/* LAYER 3: Super Cute Bell Synthesizer Studio */}
            <div className="p-4 rounded-2xl bg-slate-950/80 border border-pink-400/35 space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="text-xs sm:text-sm font-black text-pink-200">
                  🎵 Lớp 3: Studio Chuông Báo Siêu Cute &amp; Giọng Đọc Nhắc Nhở
                </div>
                <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.alarmEnabled}
                    onChange={(e) => setSettings(savePlannerSettings({ alarmEnabled: e.target.checked }))}
                    className="accent-pink-500 w-4 h-4"
                  />
                  Bật Chuông Tự Động
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {CUTE_BELL_TONES.map((tone) => {
                  const active = settings.defaultBellTone === tone.id;
                  return (
                    <button
                      key={tone.id}
                      type="button"
                      onClick={() => {
                        setSettings(savePlannerSettings({ defaultBellTone: tone.id }));
                        playCuteBellTone(tone.id, settings.bellVolume, 1);
                      }}
                      className={`p-2.5 rounded-2xl border text-left cursor-pointer transition flex items-center justify-between gap-2 ${
                        active
                          ? `bg-gradient-to-r ${tone.badge} border-white text-white shadow-lg`
                          : 'bg-slate-900/90 border-white/10 text-slate-300 hover:border-pink-400/40'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="text-xl shrink-0">{tone.emoji}</span>
                        <div className="min-w-0">
                          <div className="text-xs font-black truncate">{tone.name}</div>
                          <div className={`text-[10px] truncate ${active ? 'text-white/90' : 'text-slate-400'}`}>
                            {tone.desc}
                          </div>
                        </div>
                      </div>
                      <Volume2 className="w-4 h-4 shrink-0" />
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-white/10">
                <div className="flex items-center gap-2.5 w-full sm:w-auto">
                  <span className="text-xs font-bold text-slate-300 whitespace-nowrap">
                    🔊 Âm lượng: {Math.round((settings.bellVolume || 0.88) * 100)}%
                  </span>
                  <input
                    type="range"
                    min="0.1"
                    max="1"
                    step="0.05"
                    value={settings.bellVolume}
                    onChange={(e) => setSettings(savePlannerSettings({ bellVolume: parseFloat(e.target.value) }))}
                    className="flex-1 sm:w-32 accent-pink-500 cursor-pointer"
                  />
                </div>

                <label className="inline-flex items-center gap-2 text-xs font-bold text-cyan-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.voiceAnnouncement}
                    onChange={(e) => setSettings(savePlannerSettings({ voiceAnnouncement: e.target.checked }))}
                    className="accent-cyan-400 w-4 h-4"
                  />
                  🗣️ Đọc giọng Tiếng Việt nhắc nội dung
                </label>
              </div>
            </div>
          </div>
        </ViewportModalPortal>
      )}
        </>
      )}
    </div>
  );
}
