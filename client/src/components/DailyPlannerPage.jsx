import { useState, useEffect, useMemo, useRef, Suspense, memo } from 'react';
import {
  Bell,
  BellOff,
  BookOpen,
  Calendar,
  Check,
  CheckCheck,
  CheckCircle2,
  Circle,
  ClipboardList,
  Clock,
  Columns3,
  Download,
  Edit3,
  FileSpreadsheet,
  Flame,
  MapPin,
  Moon,
  Plus,
  RefreshCw,
  RotateCcw,
  Scale,
  ShieldCheck,
  Smartphone,
  Sparkles,
  StickyNote,
  Trash2,
  Upload,
  Volume2,
  X
} from 'lucide-react';
import { lazyWithRetry } from '../utils/lazyWithRetry.js';
import { ViewportModalPortal } from './ViewportModalPortal.jsx';
import DailyPlannerSummaryPanel from './DailyPlannerSummaryPanel.jsx';
import DailyPlannerVerticalBoard from './DailyPlannerVerticalBoard.jsx';
import {
  PLANNER_CATEGORIES,
  DEFAULT_DAILY_PLAN,
  getLocalPlanItems,
  getPlannerSettings,
  savePlannerSettings,
  getPlannerSummaries,
  getTodayDateStr,
  getTodayDayCode,
  isItemActiveOnDay,
  isItemScheduledOnDay,
  isItemCompletedOnDate,
  computeDailySummaryMetrics,
  getTodayWaterMl,
  addTodayWaterMl,
  syncDailyPlanFromCloud,
  subscribeDailyPlannerUpdates,
  upsertDailyPlanItem,
  batchImportDailyPlan,
  toggleDailyPlanItemDone,
  setDailyPlanItemsDoneBatch,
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
import {
  STEALTH_REMINDER_MODES,
  getHiddenReminderLogs,
  HIDDEN_REMINDER_EVENT
} from '../services/hiddenReminderEngine.js';
import { openQuickNoteAppShortcut } from './QuickNoteAppShortcut.jsx';
import { awardLearningStars } from '../services/learningProgressHub.js';
import { getCloudSyncStatus, syncCloudVaultNow } from '../services/userStateVault.js';
import { playClickSound, playMatchSound } from '../utils/gameAudio.js';

const BmiHealthPlannerPanel = lazyWithRetry(() => import('./BmiHealthPlannerPanel.jsx'));
const SmartNotesBoard = lazyWithRetry(() => import('./SmartNotesBoard.jsx'));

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

function isSameSyncStatus(prev, next) {
  if (prev === next) return true;
  if (!prev || !next) return false;
  return (
    prev.authMode === next.authMode &&
    prev.activePeers === next.activePeers &&
    prev.dirtyCount === next.dirtyCount &&
    prev.wsConnected === next.wsConnected
  );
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
    <div className="px-3 py-1 rounded-xl bg-slate-950/85 border border-cyan-400/35 shadow-inner flex items-center gap-2">
      <Clock className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
      <span className="font-mono-code text-base sm:text-lg font-black bg-gradient-to-r from-cyan-300 via-pink-300 to-amber-300 bg-clip-text text-transparent">
        {clockStr}
      </span>
    </div>
  );
});

export default function DailyPlannerPage({ addToast, onNavigateTab }) {
  const [items, setItems] = useState(() => getLocalPlanItems());
  const [settings, setSettings] = useState(() => getPlannerSettings());
  const [waterMl, setWaterMl] = useState(() => getTodayWaterMl());
  const [summaries, setSummaries] = useState(() => getPlannerSummaries());
  const [nowMinuteKey, setNowMinuteKey] = useState(() => Math.floor(Date.now() / 60000));
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'todo' | 'done'
  const [selectedDay, setSelectedDay] = useState(() => getTodayDayCode());
  const [notifEnv, setNotifEnv] = useState(() => detectDeviceNotificationEnv());
  const [plannerSection, setPlannerSection] = useState(() => {
    if (typeof window !== 'undefined') {
      const h = String(window.location.hash || '');
      if (h.includes('tab=notes') || h.includes('mark_note=')) return 'notes';
    }
    return 'schedule';
  }); // 'schedule' | 'columns' | 'summary' | 'notes' | 'bmi'
  const [showInlineColumns, setShowInlineColumns] = useState(false);
  const [showCompactFilters, setShowCompactFilters] = useState(false);
  const [hiddenReminderLogs, setHiddenReminderLogs] = useState(() => getHiddenReminderLogs());
  const [expandedRowId, setExpandedRowId] = useState(null);
  const [syncStatus, setSyncStatus] = useState(() => getCloudSyncStatus());
  const [isSyncing, setIsSyncing] = useState(false);

  // Quick-add inline form
  const [quickTime, setQuickTime] = useState('09:00');
  const [quickCat, setQuickCat] = useState('work');
  const [quickTitle, setQuickTitle] = useState('');

  // Modals
  const [editorOpen, setEditorOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [excelOpen, setExcelOpen] = useState(false);
  const [excelPreview, setExcelPreview] = useState([]);
  const [excelFileName, setExcelFileName] = useState('');
  const [excelImportMode, setExcelImportMode] = useState('replace');
  const [excelError, setExcelError] = useState('');
  const [iphoneStudioOpen, setIphoneStudioOpen] = useState(false);
  const fileInputRef = useRef(null);

  const todayStr = getTodayDateStr();
  const todayDayCode = getTodayDayCode();

  useEffect(() => {
    unlockCuteBellAudio();
    syncDailyPlanFromCloud().then((synced) => {
      if (Array.isArray(synced)) setItems(synced);
    });

    const unsub = subscribeDailyPlannerUpdates((snapshot) => {
      setItems(snapshot.items);
      setSettings(snapshot.settings);
      setWaterMl(snapshot.waterMl);
      setSummaries(snapshot.summaries);
      const nextStatus = getCloudSyncStatus();
      setSyncStatus((prev) => (isSameSyncStatus(prev, nextStatus) ? prev : nextStatus));
    });

    const onHiddenLog = () => setHiddenReminderLogs(getHiddenReminderLogs());
    window.addEventListener(HIDDEN_REMINDER_EVENT, onHiddenLog);

    // Refresh minute boundary (seconds tick strictly inside LivePlannerClock)
    const minuteTick = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      const nextMin = Math.floor(Date.now() / 60000);
      setNowMinuteKey((prev) => (prev === nextMin ? prev : nextMin));
    }, 15000);

    const statusTick = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      const nextStatus = getCloudSyncStatus();
      setSyncStatus((prev) => (isSameSyncStatus(prev, nextStatus) ? prev : nextStatus));
    }, 6000);

    return () => {
      unsub();
      window.removeEventListener(HIDDEN_REMINDER_EVENT, onHiddenLog);
      clearInterval(minuteTick);
      clearInterval(statusTick);
    };
  }, []);

  const dayItems = useMemo(() => {
    return items
      .filter((it) => isItemScheduledOnDay(it, selectedDay))
      .sort((a, b) => String(a.startTime || '').localeCompare(String(b.startTime || '')));
  }, [items, selectedDay]);

  const filteredItems = useMemo(() => {
    return dayItems.filter((it) => {
      if (selectedCategory !== 'all' && it.category !== selectedCategory) return false;
      const isDone = isItemCompletedOnDate(it, todayStr);
      if (statusFilter === 'todo' && isDone) return false;
      if (statusFilter === 'done' && !isDone) return false;
      return true;
    });
  }, [dayItems, selectedCategory, statusFilter, todayStr]);

  const todaySummaryMetrics = useMemo(
    () => computeDailySummaryMetrics(items, todayStr, waterMl, settings),
    [items, todayStr, waterMl, settings]
  );

  const dayStats = useMemo(() => {
    const total = dayItems.length;
    const done = dayItems.filter((it) => isItemCompletedOnDate(it, todayStr)).length;
    const caloriesPlanned = dayItems.reduce((sum, it) => sum + (Number(it.calories) || 0), 0);
    const caloriesDone = dayItems.reduce(
      (sum, it) => sum + (isItemCompletedOnDate(it, todayStr) ? Number(it.calories) || 0 : 0),
      0
    );
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    return { total, done, remaining: Math.max(0, total - done), caloriesPlanned, caloriesDone, pct };
  }, [dayItems, todayStr]);

  const nextUpcoming = useMemo(() => {
    const now = new Date(nowMinuteKey * 60000);
    const curMin = now.getHours() * 60 + now.getMinutes();
    const todayItems = items
      .filter((it) => isItemActiveOnDay(it, todayDayCode))
      .filter((it) => !isItemCompletedOnDate(it, todayStr))
      .sort((a, b) => toMinutes(a.startTime) - toMinutes(b.startTime));

    const upcoming = todayItems.find((it) => toMinutes(it.startTime) >= curMin);
    if (!upcoming) return null;
    return { item: upcoming, diffMin: toMinutes(upcoming.startTime) - curMin };
  }, [items, nowMinuteKey, todayStr, todayDayCode]);

  const tableRowsWithSessions = useMemo(() => {
    const groups = [
      { id: 'morning', label: '🌅 Buổi Sáng (05:00 – 11:59)', items: [] },
      { id: 'afternoon', label: '☀️ Buổi Trưa & Chiều (12:00 – 17:59)', items: [] },
      { id: 'evening', label: '🌙 Buổi Tối (18:00 – 23:59)', items: [] }
    ];
    for (const it of filteredItems) {
      const m = toMinutes(it.startTime);
      if (m < 12 * 60) groups[0].items.push(it);
      else if (m < 18 * 60) groups[1].items.push(it);
      else groups[2].items.push(it);
    }
    return groups.filter((g) => g.items.length > 0);
  }, [filteredItems]);

  const todaySavedSummary = summaries?.[todayStr] || null;
  const waterPct = Math.min(100, Math.round((waterMl / (settings.dailyWaterGoalMl || 2000)) * 100));

  const handleForceSync = async () => {
    setIsSyncing(true);
    try {
      await Promise.allSettled([syncCloudVaultNow(true), syncDailyPlanFromCloud()]);
      setItems(getLocalPlanItems());
      setSettings(getPlannerSettings());
      setWaterMl(getTodayWaterMl());
      setSummaries(getPlannerSummaries());
      setSyncStatus(getCloudSyncStatus());
      addToast?.('⚡ Đã đồng bộ bảng kế hoạch, tiến độ hoàn thành & tổng kết ngày trên mọi thiết bị!', 'success');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleToggleDone = async (item, dateTarget = todayStr) => {
    const { items: nextItems, isNowDone } = await toggleDailyPlanItemDone(item.id, dateTarget);
    setItems(nextItems);
    if (isNowDone) {
      try {
        awardLearningStars(10, 'daily_planner', item.title);
        playMatchSound();
      } catch {}
      if (dateTarget === todayStr && item.waterMl > 0) {
        const nextW = addTodayWaterMl(item.waterMl);
        setWaterMl(nextW);
      }
      addToast?.(`✅ Hoàn thành "${item.title}" (+10 ⭐)!`, 'success');
    } else {
      playClickSound();
    }
  };

  const handleBatchToggleVisible = async () => {
    if (filteredItems.length === 0) return;
    const allDone = filteredItems.every((it) => isItemCompletedOnDate(it, todayStr));
    const ids = filteredItems.map((it) => it.id);
    const saved = await setDailyPlanItemsDoneBatch(ids, !allDone, todayStr);
    setItems(saved);
    if (!allDone) {
      playMatchSound();
      addToast?.(`✅ Đã đánh dấu hoàn thành ${ids.length} mục đang hiển thị!`, 'success');
    } else {
      playClickSound();
      addToast?.(`↩️ Đã bỏ chọn hoàn thành ${ids.length} mục.`, 'info');
    }
  };

  const handleQuickAdd = async (e) => {
    e.preventDefault();
    const title = String(quickTitle || '').trim();
    if (!title) return;
    await upsertDailyPlanItem({
      ...EMPTY_FORM,
      startTime: quickTime || '09:00',
      endTime: '',
      category: quickCat,
      title,
      priority: 'medium',
      days: selectedDay === todayDayCode ? ['daily'] : [selectedDay],
      bellTone: settings.defaultBellTone || 'kitty_bell'
    });
    setItems(getLocalPlanItems());
    setQuickTitle('');
    playMatchSound();
    addToast?.(`➕ Đã thêm "${title}" lúc ${quickTime} & đồng bộ đám mây!`, 'success');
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

  const handleOpenAddWithPreset = ({ startTime = '08:00', category = 'work', day = null } = {}) => {
    playClickSound();
    setForm({
      ...EMPTY_FORM,
      startTime,
      endTime: '',
      category: category === 'all' ? 'work' : category,
      days: day ? [day] : ['daily'],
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
    addToast?.(`✅ Đã lưu "${form.title}" & đồng bộ toàn thiết bị!`, 'success');
  };

  const handleDelete = async (item) => {
    playClickSound();
    const next = await deleteDailyPlanItem(item.id);
    setItems(next);
    addToast?.(`🗑️ Đã xóa "${item.title}" khỏi bảng kế hoạch.`, 'info');
  };

  const handleDrinkWater = () => {
    const next = addTodayWaterMl(250);
    setWaterMl(next);
    playCuteBellTone('candy_bubble', settings.bellVolume, 1);
    addToast?.(`💧 +250ml nước (${next}/${settings.dailyWaterGoalMl}ml)`, 'success');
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
      excelImportMode === 'replace'
        ? `🔄 Đã tự động XÓA SẠCH lịch cũ & cập nhật ${excelPreview.length} mốc mới lên mọi thiết bị!`
        : `🚀 Đã gộp thêm ${excelPreview.length} mục từ Excel & đồng bộ Cloudflare!`,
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
        '🚀 Đã hẹn Cloudflare Edge bắn Push thật sau 10 giây! Vuốt tắt app ngay để kiểm tra thông báo màn hình khóa!',
        'success'
      );
    } else {
      addToast?.(res?.error || 'Hãy bấm "Bật Thông Báo Chạy Ngầm iPhone" trước khi test!', 'warning');
    }
  };

  const handleExportIphoneIcs = () => {
    const count = downloadIphoneCalendarIcs(items);
    playCuteBellTone('kitty_bell', settings.bellVolume, 1);
    addToast?.(`📱 Đã xuất Lịch Báo Thức Gốc iPhone (.ics) gồm ${count} mốc!`, 'success');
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

  return (
    <div className="w-full mx-auto space-y-3 sm:space-y-4 pb-4 sm:pb-10 font-sans">
      {/* 1. COMPACT PROFESSIONAL EXECUTIVE HEADER & STREAMLINED MODE SWITCHER */}
      <section data-compact-daily-planner="v129" className="studio-surface rounded-2xl p-3 sm:p-3.5 space-y-2.5 border border-amber-300/35">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setIphoneStudioOpen(true)}
              className="w-10 h-10 rounded-xl bg-gradient-to-tr from-rose-600 via-pink-500 to-amber-400 border border-amber-200/70 flex items-center justify-center shrink-0 cursor-pointer shadow"
              title="Cấu hình Hệ Thống Nhắc Nhở Ẩn Toàn Thiết Bị"
            >
              <Bell className="w-4 h-4 text-white" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-sm sm:text-lg font-black text-white font-heading leading-tight truncate">
                  📅 Kế Hoạch Hằng Ngày
                </h1>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/45 text-emerald-200 text-[10px] font-black">
                  {dayStats.done}/{dayStats.total} ({dayStats.pct}%)
                </span>
                <span className="hidden md:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-300/40 text-amber-200 text-[10px] font-black">
                  🔇 {STEALTH_REMINDER_MODES.find((m) => m.id === (settings.reminderStealthMode || 'stealth_hidden'))?.shortLabel || 'Nhắc Ẩn'}
                </span>
              </div>
              <p className="text-[11px] text-slate-300 capitalize truncate">
                {dateLabel}
                {nextUpcoming
                  ? ` • ⏰ Kế tiếp ${nextUpcoming.item.startTime}: ${nextUpcoming.item.title}`
                  : ' • 🌟 Đã hoàn thành hết mốc hôm nay'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <LivePlannerClock />
            <button
              type="button"
              onClick={() => onNavigateTab?.('iphone_adblock')}
              className="px-2.5 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/50 text-emerald-100 text-[11px] font-black inline-flex items-center gap-1 cursor-pointer"
              title="Mở Khiên Chặn Quảng Cáo Tất Cả App Trên iPhone"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
              <span>Chặn QC iPhone</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab?.('iphone_gps')}
              className="px-2.5 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/50 text-cyan-100 text-[11px] font-black inline-flex items-center gap-1 cursor-pointer"
              title="Mở Studio Bản Đồ Giả Lập Vị Trí GPS iPhone"
            >
              <MapPin className="w-3.5 h-3.5 text-cyan-300" />
              <span>GPS iPhone</span>
            </button>
            <button
              type="button"
              onClick={() => openQuickNoteAppShortcut({ source: 'daily_planner' })}
              className="px-2.5 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-300/50 text-amber-100 text-[11px] font-black inline-flex items-center gap-1 cursor-pointer"
              title="Mở Lối Tắt Note Nhanh (Alt+N)"
            >
              <StickyNote className="w-3.5 h-3.5" />
              <span>Note Nhanh</span>
            </button>
            <button
              type="button"
              onClick={handleForceSync}
              disabled={isSyncing}
              className="px-2.5 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 text-cyan-200 text-[11px] font-black inline-flex items-center gap-1 cursor-pointer transition"
              title={syncStatus.authMode === 'cloud_jwt' ? `Đồng bộ tức thì (${Math.max(1, syncStatus.activePeers || 1)} thiết bị)` : 'Đồng bộ cục bộ'}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Đồng bộ ({Math.max(1, syncStatus.activePeers || 1)})</span>
            </button>
          </div>
        </div>

        {/* Clean 4-Cell Compact Progress & Water Strip (Strictly Even 2->4 Grid) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          <div className="rounded-xl bg-slate-950/75 border border-white/10 px-3 py-1.5 space-y-1">
            <div className="flex items-center justify-between text-[10px] font-bold text-slate-400">
              <span>🎯 TIẾN ĐỘ HÔM NAY</span>
              <span className="text-emerald-300 font-black">{dayStats.pct}%</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400 transition-all duration-300"
                style={{ width: `${dayStats.pct}%` }}
              />
            </div>
          </div>

          <div className="rounded-xl bg-slate-950/75 border border-white/10 px-3 py-2 space-y-1">
            <div className="flex items-center justify-between text-[10px] font-bold text-slate-400">
              <span>🔥 CALO NGÀY</span>
              <span className="text-orange-300 font-black">
                {dayStats.caloriesPlanned > 0
                  ? `${Math.round((dayStats.caloriesDone / dayStats.caloriesPlanned) * 100)}%`
                  : '0%'}
              </span>
            </div>
            <div className="text-sm sm:text-base font-black text-white flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-orange-400 shrink-0" />
              <span>{dayStats.caloriesDone.toLocaleString()}</span>
              <span className="text-[11px] font-semibold text-slate-400">
                /{dayStats.caloriesPlanned.toLocaleString()}
              </span>
            </div>
            <div className="text-[10px] text-slate-400 truncate">Đã nạp / kế hoạch (kcal)</div>
          </div>

          <div className="rounded-xl bg-slate-950/75 border border-cyan-400/20 px-3 py-2 space-y-1">
            <div className="flex items-center justify-between text-[10px] font-bold text-cyan-200">
              <span>💧 NƯỚC UỐNG</span>
              <button
                type="button"
                onClick={handleDrinkWater}
                className="px-1.5 py-0.5 rounded bg-cyan-500/25 hover:bg-cyan-500/40 text-[10px] font-black text-cyan-100 cursor-pointer"
              >
                +250ml
              </button>
            </div>
            <div className="text-sm sm:text-base font-black text-white">
              {waterMl}
              <span className="text-[11px] font-semibold text-slate-400">
                /{settings.dailyWaterGoalMl}ml
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-400 to-cyan-300 transition-all duration-300"
                style={{ width: `${waterPct}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              playClickSound();
              setPlannerSection('summary');
            }}
            className="rounded-xl bg-gradient-to-br from-fuchsia-950/60 to-indigo-950/60 border border-fuchsia-400/35 hover:border-fuchsia-300 px-3 py-2 text-left space-y-1 cursor-pointer transition"
          >
            <div className="flex items-center justify-between text-[10px] font-bold text-fuchsia-200">
              <span>🌙 TỔNG KẾT NGÀY</span>
              <span
                className={`px-1.5 py-0.5 rounded-full text-[9px] font-black ${
                  todaySavedSummary
                    ? 'bg-emerald-500/25 text-emerald-300'
                    : 'bg-amber-500/25 text-amber-200'
                }`}
              >
                {todaySavedSummary ? 'ĐÃ LƯU' : 'CHỐT NGAY'}
              </span>
            </div>
            <div className="text-sm sm:text-base font-black text-white">
              Hạng {todaySummaryMetrics.grade} • {todaySummaryMetrics.disciplineScore}đ
            </div>
            <div className="text-[10px] text-fuchsia-200/80 truncate">
              {Object.keys(summaries || {}).length} ngày đã lưu →
            </div>
          </button>
        </div>

        {/* 5-Tab Mode Switcher (Mobile Minimal 2-col -> Desktop 5-col) */}
        <div className="pt-2 border-t border-white/10 grid grid-cols-2 sm:grid-cols-5 gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setPlannerSection('schedule')}
            className={`min-h-[40px] px-2 sm:px-3 py-2 rounded-xl text-[11px] sm:text-xs font-black flex items-center justify-center gap-1.5 transition cursor-pointer ${
              plannerSection === 'schedule'
                ? 'bg-gradient-to-r from-cyan-500 via-sky-500 to-indigo-500 text-white border border-white/40 shadow'
                : 'bg-slate-950/70 text-slate-300 hover:text-white border border-white/10'
            }`}
          >
            <ClipboardList className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Bảng Kế Hoạch</span>
          </button>

          <button
            type="button"
            onClick={() => setPlannerSection('columns')}
            className={`min-h-[40px] px-2 sm:px-3 py-2 rounded-xl text-[11px] sm:text-xs font-black flex items-center justify-center gap-1.5 transition cursor-pointer ${
              plannerSection === 'columns'
                ? 'bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-white border border-white/40 shadow'
                : 'bg-slate-950/70 text-emerald-200 hover:text-white border border-emerald-300/20'
            }`}
          >
            <Columns3 className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Chia Dọc Cột</span>
          </button>

          <button
            type="button"
            onClick={() => setPlannerSection('notes')}
            className={`min-h-[40px] px-2 sm:px-3 py-2 rounded-xl text-[11px] sm:text-xs font-black flex items-center justify-center gap-1.5 transition cursor-pointer ${
              plannerSection === 'notes'
                ? 'bg-gradient-to-r from-amber-400 via-orange-500 to-pink-500 text-slate-950 border border-white/45 shadow'
                : 'bg-slate-950/70 text-amber-200 hover:text-white border border-amber-300/25'
            }`}
          >
            <StickyNote className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Note iPhone</span>
          </button>

          <button
            type="button"
            onClick={() => setPlannerSection('summary')}
            className={`min-h-[40px] px-2 sm:px-3 py-2 rounded-xl text-[11px] sm:text-xs font-black flex items-center justify-center gap-1.5 transition cursor-pointer ${
              plannerSection === 'summary'
                ? 'bg-gradient-to-r from-fuchsia-500 via-purple-600 to-indigo-500 text-white border border-white/40 shadow'
                : 'bg-slate-950/70 text-fuchsia-200 hover:text-white border border-fuchsia-300/20'
            }`}
          >
            <Moon className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Tổng Kết Ngày</span>
            {todaySavedSummary && <span className="text-emerald-300">✓</span>}
          </button>

          <button
            type="button"
            onClick={() => setPlannerSection('bmi')}
            className={`col-span-2 sm:col-span-1 min-h-[40px] px-2 sm:px-3 py-2 rounded-xl text-[11px] sm:text-xs font-black flex items-center justify-center gap-1.5 transition cursor-pointer ${
              plannerSection === 'bmi'
                ? 'bg-gradient-to-r from-pink-500 via-rose-500 to-amber-400 text-white border border-white/45 shadow'
                : 'bg-slate-950/70 text-pink-200 hover:text-white border border-pink-300/20'
            }`}
          >
            <Scale className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">BMI &amp; Calo</span>
          </button>
        </div>
      </section>

      {plannerSection === 'bmi' ? (
        <Suspense
          fallback={
            <div className="studio-surface rounded-2xl p-8 text-center text-xs font-bold text-pink-200">
              Đang mở bảng tính BMI, Calo &amp; Biểu đồ...
            </div>
          }
        >
          <BmiHealthPlannerPanel addToast={addToast} />
        </Suspense>
      ) : plannerSection === 'notes' ? (
        <Suspense
          fallback={
            <div className="studio-surface rounded-2xl p-8 text-center text-xs font-bold text-amber-200">
              Đang mở Bảng Note Siêu Chi Tiết iPhone...
            </div>
          }
        >
          <SmartNotesBoard addToast={addToast} />
        </Suspense>
      ) : plannerSection === 'columns' ? (
        <DailyPlannerVerticalBoard
          items={items}
          selectedDay={selectedDay}
          todayStr={todayStr}
          nextUpcomingId={nextUpcoming?.item?.id}
          compact={false}
          onToggleDone={handleToggleDone}
          onEditItem={handleOpenEdit}
          onQuickAddInColumn={handleOpenAddWithPreset}
          onOpenSummary={() => setPlannerSection('summary')}
        />
      ) : plannerSection === 'summary' ? (
        <DailyPlannerSummaryPanel
          items={items}
          waterMl={waterMl}
          settings={settings}
          summaries={summaries}
          onToggleItemDone={handleToggleDone}
          onDrinkWater={handleDrinkWater}
          onSummariesChanged={setSummaries}
          addToast={addToast}
        />
      ) : (
        <>
          {/* 2. COMPACT CONTROLS, FILTERS & 1-LINE QUICK-ADD */}
          <section className="studio-surface rounded-2xl p-3 space-y-2.5 border border-white/10">
            {/* Row 1: Full-width 7-Day Bar + Even Utility Actions */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2">
              <div className="grid grid-cols-7 sm:flex sm:items-center gap-1 w-full sm:w-auto">
                {WEEK_DAYS.map((d) => {
                  const isToday = d.code === todayDayCode;
                  const active = selectedDay === d.code;
                  return (
                    <button
                      key={d.code}
                      type="button"
                      onClick={() => setSelectedDay(d.code)}
                      className={`min-h-[34px] px-1.5 sm:px-2.5 py-1 rounded-lg text-[11px] font-black border cursor-pointer transition text-center ${
                        active
                          ? 'bg-cyan-500/30 border-cyan-400 text-cyan-100'
                          : 'bg-slate-950/80 border-white/10 text-slate-400 hover:text-white'
                      }`}
                    >
                      {d.label}
                      {isToday ? '•' : ''}
                    </button>
                  );
                })}
              </div>

              <div data-even-mobile="true" className="grid grid-cols-2 sm:flex sm:items-center sm:flex-wrap gap-1.5 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => handleOpenAdd(selectedCategory)}
                  className="min-h-[36px] sm:min-h-0 px-2.5 py-1.5 rounded-xl sm:rounded-lg bg-gradient-to-r from-pink-500 to-purple-600 text-white font-black text-[11px] flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 shrink-0" /> <span>Thêm chi tiết</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playClickSound();
                    setExcelError('');
                    setExcelOpen(true);
                  }}
                  className="min-h-[36px] sm:min-h-0 px-2.5 py-1.5 rounded-xl sm:rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 font-black text-[11px] flex items-center justify-center gap-1 cursor-pointer"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 shrink-0" /> <span>Excel</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playClickSound();
                    setIphoneStudioOpen(true);
                  }}
                  className="min-h-[36px] sm:min-h-0 px-2.5 py-1.5 rounded-xl sm:rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-200 font-black text-[11px] flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Smartphone className="w-3.5 h-3.5 shrink-0" /> <span>Nhắc Ẩn Mọi Máy</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowCompactFilters((v) => !v)}
                  className={`min-h-[36px] sm:min-h-0 px-2.5 py-1.5 rounded-xl sm:rounded-lg border font-black text-[11px] flex items-center justify-center gap-1 cursor-pointer ${
                    showCompactFilters
                      ? 'bg-pink-500/25 border-pink-300 text-pink-100'
                      : 'bg-slate-950/80 border-white/15 text-slate-300'
                  }`}
                >
                  <span>🎛️ {showCompactFilters ? 'Ẩn lọc' : 'Bộ lọc'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleLaunchOmniAiPlanner}
                  className="min-h-[36px] sm:min-h-0 px-2.5 py-1.5 rounded-xl sm:rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-400/40 text-indigo-200 font-black text-[11px] flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 shrink-0" /> <span>AI Lập Lịch</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playClickSound();
                    setShowInlineColumns((v) => !v);
                  }}
                  className={`min-h-[36px] sm:min-h-0 px-2.5 py-1.5 rounded-xl sm:rounded-lg border font-black text-[11px] flex items-center justify-center gap-1 cursor-pointer ${
                    showInlineColumns
                      ? 'bg-teal-500/25 border-teal-400/50 text-teal-100'
                      : 'bg-slate-950/80 border-white/15 text-slate-300'
                  }`}
                >
                  <Columns3 className="w-3.5 h-3.5 shrink-0" />
                  <span>{showInlineColumns ? 'Ẩn cột dọc' : 'Hiện cột dọc'}</span>
                </button>
              </div>
            </div>

            {/* Row 2: Category + Status Filter + Batch Check (Collapsible for ultra-clean focus!) */}
            {showCompactFilters && (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/[0.07]">
              <div className="flex flex-wrap items-center gap-1">
                <button
                  type="button"
                  onClick={() => setSelectedCategory('all')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-black border cursor-pointer transition ${
                    selectedCategory === 'all'
                      ? 'bg-pink-500/30 border-pink-300 text-white'
                      : 'bg-slate-950/75 border-white/10 text-slate-300 hover:text-white'
                  }`}
                >
                  Tất cả ({dayItems.length})
                </button>
                {PLANNER_CATEGORIES.map((cat) => {
                  const cnt = dayItems.filter((it) => it.category === cat.id).length;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`px-2 py-1 rounded-lg text-[11px] font-bold border cursor-pointer transition ${
                        selectedCategory === cat.id
                          ? `bg-gradient-to-r ${cat.gradient} border-white/50 text-white`
                          : 'bg-slate-950/75 border-white/10 text-slate-300 hover:text-white'
                      }`}
                    >
                      {cat.emoji} {cat.shortLabel} ({cnt})
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1.5">
                <div className="inline-flex rounded-lg bg-slate-950 border border-white/10 p-0.5 text-[10px] font-black">
                  {[
                    { id: 'all', label: 'Tất cả' },
                    { id: 'todo', label: `Chưa (${dayStats.remaining})` },
                    { id: 'done', label: `Xong (${dayStats.done})` }
                  ].map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setStatusFilter(st.id)}
                      className={`px-2 py-1 rounded-md cursor-pointer transition ${
                        statusFilter === st.id
                          ? 'bg-cyan-500/30 text-cyan-100'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>

                {filteredItems.length > 0 && (
                  <button
                    type="button"
                    onClick={handleBatchToggleVisible}
                    className="px-2 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/35 text-emerald-200 text-[10px] font-black flex items-center gap-1 cursor-pointer"
                    title="Đánh dấu hoàn thành hoặc bỏ chọn tất cả dòng đang hiển thị"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    <span>
                      {filteredItems.every((it) => isItemCompletedOnDate(it, todayStr))
                        ? 'Bỏ chọn'
                        : 'Xong hết'}
                    </span>
                  </button>
                )}
              </div>
            </div>
            )}

            {/* Row 3: 1-Line Quick Add Bar */}
            <form onSubmit={handleQuickAdd} className="flex flex-wrap sm:flex-nowrap items-center gap-1.5 pt-1">
              <input
                type="time"
                value={quickTime}
                onChange={(e) => setQuickTime(e.target.value)}
                aria-label="Giờ thêm nhanh"
                className="w-24 px-2 py-1.5 rounded-lg bg-slate-950 border border-white/15 text-xs text-cyan-200 font-mono-code focus:border-cyan-400 focus:outline-none"
              />
              <select
                value={quickCat}
                onChange={(e) => setQuickCat(e.target.value)}
                aria-label="Nhóm thêm nhanh"
                className="px-2 py-1.5 rounded-lg bg-slate-950 border border-white/15 text-xs text-white font-bold focus:border-cyan-400 focus:outline-none"
              >
                {PLANNER_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.emoji} {c.shortLabel}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={quickTitle}
                onChange={(e) => setQuickTitle(e.target.value)}
                placeholder="Thêm nhanh 1 dòng kế hoạch rồi bấm Enter..."
                className="flex-1 min-w-[160px] px-3 py-1.5 rounded-lg bg-slate-950 border border-white/15 text-xs text-white placeholder:text-slate-500 focus:border-pink-400 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!quickTitle.trim()}
                className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 text-slate-950 font-black text-xs cursor-pointer shrink-0 transition"
              >
                + Thêm
              </button>
            </form>
          </section>

          {/* 2.5 EMBEDDED ULTRA-SUMMARY VERTICAL COLUMNS BOARD */}
          {showInlineColumns && (
            <DailyPlannerVerticalBoard
              items={items}
              selectedDay={selectedDay}
              todayStr={todayStr}
              nextUpcomingId={nextUpcoming?.item?.id}
              compact
              onToggleDone={handleToggleDone}
              onEditItem={handleOpenEdit}
              onQuickAddInColumn={handleOpenAddWithPreset}
              onOpenFullColumns={() => setPlannerSection('columns')}
              onOpenSummary={() => setPlannerSection('summary')}
            />
          )}

          {/* 3. UNIFIED COMPACT SCHEDULE TABLE */}
          {tableRowsWithSessions.length === 0 ? (
            <div className="studio-surface rounded-2xl p-6 text-center space-y-2.5 border border-white/10">
              <div className="text-3xl">📋</div>
              <h3 className="text-sm sm:text-base font-black text-white">
                Không có mục nào khớp bộ lọc hiện tại
              </h3>
              <p className="text-xs text-slate-400">
                Thêm nhanh ở thanh trên, đổi bộ lọc trạng thái, hoặc nạp lại 14 mốc mẫu chuẩn.
              </p>
              <div className="flex flex-wrap justify-center gap-2 pt-1">
                {statusFilter !== 'all' || selectedCategory !== 'all' ? (
                  <button
                    type="button"
                    onClick={() => {
                      setStatusFilter('all');
                      setSelectedCategory('all');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 font-black text-xs cursor-pointer"
                  >
                    Hiện tất cả mục
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={handleResetDefaultPlan}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 border border-white/15 text-slate-200 font-black text-xs cursor-pointer flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Nạp 14 mốc mẫu
                </button>
              </div>
            </div>
          ) : (
            <section className="studio-surface rounded-2xl border border-white/12 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/12 bg-slate-950/90 text-[10px] uppercase tracking-wider text-slate-400">
                      <th className="py-2.5 pl-3 pr-1.5 w-10 font-black text-center">Xong</th>
                      <th className="py-2.5 px-2 w-28 font-black">Khung Giờ</th>
                      <th className="py-2.5 px-2 w-24 font-black hidden sm:table-cell">Nhóm</th>
                      <th className="py-2.5 px-2 font-black">Nội Dung Kế Hoạch &amp; Chi Tiết</th>
                      <th className="py-2.5 px-2 w-32 font-black hidden md:table-cell">Chỉ Số / Nhắc</th>
                      <th className="py-2.5 pl-2 pr-3 w-28 font-black text-right">Thao Tác</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-white/[0.06] text-xs">
                    {tableRowsWithSessions.map((session) => (
                      <SessionTableBlock
                        key={session.id}
                        session={session}
                        todayStr={todayStr}
                        nextUpcomingId={nextUpcoming?.item?.id}
                        expandedRowId={expandedRowId}
                        onToggleExpand={(id) => setExpandedRowId((prev) => (prev === id ? null : id))}
                        onToggleDone={handleToggleDone}
                        onToggleBell={handleToggleItemBell}
                        onPreviewBell={(toneId) => playCuteBellTone(toneId, settings.bellVolume, 1)}
                        onEdit={handleOpenEdit}
                        onDelete={handleDelete}
                        onNavigateTab={onNavigateTab}
                      />
                    ))}
                  </tbody>

                  {/* Table Footer: Live End-of-Day Summary Bar */}
                  <tfoot>
                    <tr className="border-t border-white/15 bg-slate-950/95">
                      <td colSpan={6} className="px-3 py-3">
                        <div className="flex flex-wrap items-center justify-between gap-2.5">
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                            <span className="font-black text-white">
                              Tổng ngày:{' '}
                              <span className="text-emerald-300">
                                {dayStats.done}/{dayStats.total} ({dayStats.pct}%)
                              </span>
                            </span>
                            <span className="text-slate-300">
                              🔥 Calo:{' '}
                              <strong className="text-orange-300">
                                {dayStats.caloriesDone}/{dayStats.caloriesPlanned}
                              </strong>
                            </span>
                            <span className="text-slate-300">
                              💧 Nước:{' '}
                              <strong className="text-cyan-300">
                                {waterMl}/{settings.dailyWaterGoalMl}ml
                              </strong>
                            </span>
                            <span className="text-slate-300">
                              🏆 Kỷ luật:{' '}
                              <strong className="text-amber-300">
                                Hạng {todaySummaryMetrics.grade} ({todaySummaryMetrics.disciplineScore}đ)
                              </strong>
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              playClickSound();
                              setPlannerSection('summary');
                            }}
                            className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-fuchsia-500 via-purple-600 to-indigo-600 hover:brightness-110 text-white font-black text-xs flex items-center gap-1.5 cursor-pointer shadow"
                          >
                            <Moon className="w-3.5 h-3.5" />
                            <span>
                              {todaySavedSummary
                                ? 'Xem / Sửa Tổng Kết Cuối Ngày'
                                : 'Tổng Kết & Lưu Cuối Ngày →'}
                            </span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </section>
          )}
        </>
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
              <label className="block text-[11px] font-bold text-slate-300 mb-1">
                Tiêu đề việc làm / giờ học / bữa ăn *
              </label>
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
              <label className="block text-[11px] font-bold text-slate-300 mb-1">
                Chi tiết thực đơn / checklist / ghi chú
              </label>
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

            <div>
              <label className="block text-[11px] font-bold text-pink-200 mb-1.5">
                🔔 Chọn Chuông Báo Siêu Cute (Bấm để nghe thử ngay)
              </label>
              <div data-even-grid="true" className="grid grid-cols-2 gap-2">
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  downloadPlannerExcelXlsx(items, 'Mau_Ke_Hoach_Hang_Ngay_KidsAcademy.xlsx');
                  addToast?.('📥 Đã tải File Mẫu Excel Times New Roman kẻ ô siêu dễ thương (.xlsx)!', 'success');
                }}
                className="p-3 rounded-2xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/45 text-left flex items-center gap-3 cursor-pointer transition"
              >
                <Download className="w-5 h-5 text-emerald-300 shrink-0" />
                <div>
                  <div className="text-xs font-black text-white">🌸 File Mẫu Excel Times New Roman (.xlsx)</div>
                  <div className="text-[10px] text-emerald-200/85">Kẻ ô pastel siêu dễ thương · 2 Sheet · Tự động cộng Calo &amp; Nước</div>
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

            <div
              onClick={() => fileInputRef.current?.click()}
              className="p-6 rounded-2xl border-2 border-dashed border-emerald-400/50 bg-slate-950/70 hover:bg-emerald-950/30 text-center space-y-2 cursor-pointer transition"
            >
              <Upload className="w-9 h-9 text-emerald-400 mx-auto" />
              <div className="text-sm font-black text-white">
                {excelFileName
                  ? `📄 Đã chọn: ${excelFileName}`
                  : 'Bấm chọn File Excel (.xlsx, .xls, .csv) để nạp ngay'}
              </div>
              <div className="text-[11px] text-slate-400">
                Tự động nhận diện cột: Giờ bắt đầu • Giờ kết thúc • Nhóm • Tiêu đề • Chi tiết • Calo • Nước • Chuông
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

            {excelPreview.length > 0 && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-black text-emerald-300">
                    ✅ Xem trước {excelPreview.length} mốc hợp lệ:
                  </span>
                  <div className="flex items-center gap-1.5 text-[11px]">
                    <button
                      type="button"
                      data-excel-auto-replace-btn="true"
                      onClick={() => setExcelImportMode('replace')}
                      className={`px-2.5 py-1 rounded-lg border font-black cursor-pointer ${
                        excelImportMode === 'replace'
                          ? 'bg-emerald-500/30 border-emerald-300 text-emerald-100'
                          : 'bg-slate-900 border-white/10 text-slate-400'
                      }`}
                    >
                      🔄 Tự động xóa lịch cũ &amp; thay lịch mới (Mặc định)
                    </button>
                    <button
                      type="button"
                      onClick={() => setExcelImportMode('merge')}
                      className={`px-2.5 py-1 rounded-lg border font-black cursor-pointer ${
                        excelImportMode === 'merge'
                          ? 'bg-amber-500/30 border-amber-400 text-amber-100'
                          : 'bg-slate-900 border-white/10 text-slate-400'
                      }`}
                    >
                      ➕ Gộp thêm
                    </button>
                  </div>
                </div>
                {excelImportMode === 'replace' && (
                  <div className="px-3 py-2 rounded-xl bg-emerald-950/60 border border-emerald-400/40 text-[11px] text-emerald-100 font-bold">
                    ✨ Chế độ Tự Động Dọn Sạch: khi xác nhận nạp, hệ thống sẽ xóa sạch toàn bộ lịch cũ + bộ nhớ nhắc nhở cũ trên mọi thiết bị đang đăng nhập và đồng bộ lịch mới tức thì!
                  </div>
                )}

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
                          {row.detail && (
                            <div className="text-[11px] text-slate-400 truncate mt-0.5">{row.detail}</div>
                          )}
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
                  <Bell className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-black text-white font-heading">
                    🔇 Hệ Thống Nhắc Nhở Ẩn Siêu Chi Tiết Toàn Bộ Thiết Bị
                  </h3>
                  <p className="text-[11px] text-pink-200 font-bold">
                    Chạy ngầm êm ái trên iPhone, Android, Windows &amp; macOS — chống trùng nhiều tab, có Giờ Yên Lặng &amp; Lịch Gốc .ics!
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

            {/* Stealth Delivery Mode Selector (3 Modes + Quiet Hours) */}
            <div data-hidden-reminder-studio="true" className="p-4 rounded-2xl bg-slate-950/85 border border-amber-300/45 space-y-3">
              <div className="text-xs sm:text-sm font-black text-amber-200">
                🛡️ Chọn Chế Độ Nhắc Nhở Ẩn Trên Toàn Thiết Bị:
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {STEALTH_REMINDER_MODES.map((m) => {
                  const active = (settings.reminderStealthMode || 'stealth_hidden') === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      data-stealth-mode-btn={m.id}
                      onClick={() => {
                        setSettings(savePlannerSettings({ reminderStealthMode: m.id }));
                        addToast?.(`${m.icon} Đã chuyển sang chế độ: ${m.label}`, 'success');
                      }}
                      className={`p-2.5 rounded-2xl border-2 text-left transition cursor-pointer ${
                        active
                          ? 'border-amber-300 bg-amber-500/20 text-white shadow'
                          : 'border-white/10 bg-slate-900/80 text-slate-300 hover:border-amber-300/40'
                      }`}
                    >
                      <div className="text-xs font-black text-white">{m.icon} {m.shortLabel}</div>
                      <div className="text-[10px] text-slate-300 mt-1 leading-snug">{m.desc}</div>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10 text-xs">
                <label className="inline-flex items-center gap-2 font-bold text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.quietHoursEnabled !== false}
                    onChange={(e) => setSettings(savePlannerSettings({ quietHoursEnabled: e.target.checked }))}
                    className="accent-amber-400 w-4 h-4"
                  />
                  <span>🌙 Giờ Yên Lặng (chỉ đẩy nhắc ẩn không âm thanh):</span>
                </label>
                <div className="flex items-center gap-1.5 font-mono text-xs">
                  <input
                    type="time"
                    value={settings.quietStart || '22:30'}
                    onChange={(e) => setSettings(savePlannerSettings({ quietStart: e.target.value }))}
                    className="px-2 py-1 rounded-lg bg-slate-900 border border-white/15 text-amber-200 font-bold"
                  />
                  <span className="text-slate-400">→</span>
                  <input
                    type="time"
                    value={settings.quietEnd || '06:00'}
                    onChange={(e) => setSettings(savePlannerSettings({ quietEnd: e.target.value }))}
                    className="px-2 py-1 rounded-lg bg-slate-900 border border-white/15 text-amber-200 font-bold"
                  />
                </div>
              </div>

              {hiddenReminderLogs.length > 0 && (
                <div className="pt-2 border-t border-white/10 space-y-1">
                  <div className="text-[10.5px] font-black text-slate-300">
                    📜 Nhật ký nhắc ẩn gần đây ({hiddenReminderLogs.length}):
                  </div>
                  <div className="max-h-24 overflow-y-auto custom-scrollbar space-y-1 text-[10.5px]">
                    {hiddenReminderLogs.slice(0, 6).map((log) => (
                      <div key={log.id} className="px-2 py-1 rounded-lg bg-slate-900/90 border border-white/5 flex items-center justify-between gap-2">
                        <span className="truncate text-slate-200">🔇 [{log.timeLabel}] {log.title}</span>
                        <span className="text-[9.5px] font-mono text-amber-300 shrink-0">{log.mode}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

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

            <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-950/60 via-rose-950/50 to-slate-950/80 border-2 border-amber-400/50 space-y-2.5">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="text-xs sm:text-sm font-black text-amber-200">
                  🛡️ Lớp 2: Đồng Bộ Lịch Báo Thức Gốc iPhone (.ics — Không Thể Bị Chặn 100%)
                </div>
                <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[9px] font-black">
                  KHUYÊN DÙNG IPHONE
                </span>
              </div>
              <p className="text-xs text-slate-200 leading-relaxed">
                Xuất toàn bộ <strong>{items.filter((i) => i.enabled !== false).length} mốc</strong> thành tệp Lịch iPhone chuẩn Apple (<code>.ics</code>) lặp lại hằng ngày.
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

              <div className="flex items-center justify-between gap-3 pt-2 border-t border-white/10">
                <div className="flex items-center gap-2.5 w-full">
                  <span className="text-xs font-bold text-slate-300 whitespace-nowrap">
                    🔊 Âm lượng chuông: {Math.round((settings.bellVolume || 0.88) * 100)}%
                  </span>
                  <input
                    type="range"
                    min="0.1"
                    max="1"
                    step="0.05"
                    value={settings.bellVolume}
                    onChange={(e) => setSettings(savePlannerSettings({ bellVolume: parseFloat(e.target.value) }))}
                    className="flex-1 sm:w-40 accent-pink-500 cursor-pointer"
                  />
                </div>
              </div>
            </div>
          </div>
        </ViewportModalPortal>
      )}
    </div>
  );
}

function SessionTableBlock({
  session,
  todayStr,
  nextUpcomingId,
  expandedRowId,
  onToggleExpand,
  onToggleDone,
  onToggleBell,
  onPreviewBell,
  onEdit,
  onDelete,
  onNavigateTab
}) {
  const doneInSession = session.items.filter((it) => isItemCompletedOnDate(it, todayStr)).length;

  return (
    <>
      <tr className="bg-white/[0.03]">
        <td colSpan={6} className="px-3 py-1.5">
          <div className="flex items-center justify-between text-[11px] font-black text-pink-200">
            <span>{session.label}</span>
            <span className="text-[10px] font-bold text-slate-400">
              {doneInSession}/{session.items.length} xong
            </span>
          </div>
        </td>
      </tr>
      {session.items.map((item) => {
        const isDone = isItemCompletedOnDate(item, todayStr);
        const isNext = nextUpcomingId === item.id;
        const isExpanded = expandedRowId === item.id;
        const catMeta = PLANNER_CATEGORIES.find((c) => c.id === item.category) || PLANNER_CATEGORIES[0];

        return (
          <tr
            key={item.id}
            className={`transition ${
              isDone
                ? 'bg-emerald-950/25 hover:bg-emerald-950/35'
                : isNext
                  ? 'bg-amber-500/10 hover:bg-amber-500/15'
                  : 'hover:bg-white/[0.03]'
            }`}
          >
            {/* 1. Checkbox */}
            <td className="py-2.5 pl-3 pr-1.5 text-center align-middle">
              <button
                type="button"
                onClick={() => onToggleDone(item)}
                className={`inline-flex items-center justify-center cursor-pointer transition ${
                  isDone ? 'text-emerald-400' : 'text-slate-400 hover:text-pink-300'
                }`}
                title={isDone ? 'Bỏ đánh dấu hoàn thành' : 'Đánh dấu hoàn thành (+10 ⭐)'}
                aria-label={isDone ? `Bỏ hoàn thành ${item.title}` : `Hoàn thành ${item.title}`}
              >
                {isDone ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
              </button>
            </td>

            {/* 2. Time */}
            <td className="py-2.5 px-2 align-middle whitespace-nowrap">
              <div className="font-mono-code font-black text-cyan-200 text-[11px] sm:text-xs">
                {item.startTime}
                {item.endTime ? <span className="text-slate-400 font-semibold">–{item.endTime}</span> : null}
              </div>
              {isNext && (
                <span className="inline-block mt-0.5 px-1.5 py-0.2 rounded bg-amber-400 text-slate-950 text-[9px] font-black">
                  ⚡ SẮP TỚI
                </span>
              )}
            </td>

            {/* 3. Category (desktop/tablet) */}
            <td className="py-2.5 px-2 align-middle hidden sm:table-cell whitespace-nowrap">
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-black ${catMeta.pill}`}>
                <span>{catMeta.emoji}</span>
                <span>{catMeta.shortLabel}</span>
              </span>
            </td>

            {/* 4. Title & Compact Detail */}
            <td
              className="py-2.5 px-2 align-middle cursor-pointer"
              onClick={() => item.detail && onToggleExpand(item.id)}
            >
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="sm:hidden text-xs">{catMeta.emoji}</span>
                <span
                  className={`font-bold text-xs sm:text-[13px] leading-snug ${
                    isDone ? 'line-through text-emerald-200/75' : 'text-white'
                  }`}
                >
                  {item.title}
                </span>
                {item.priority === 'high' && !isDone && (
                  <span
                    className="px-1.5 py-0.2 rounded bg-rose-500/20 border border-rose-400/35 text-rose-200 text-[9px] font-black shrink-0"
                    title="Ưu tiên cao"
                  >
                    Ưu tiên
                  </span>
                )}
              </div>
              {item.detail && (
                <p
                  className={`text-[11px] text-slate-400 mt-0.5 ${
                    isExpanded ? 'whitespace-pre-line text-slate-300' : 'line-clamp-1'
                  }`}
                >
                  {item.detail}
                </p>
              )}
              {/* Mobile-only inline metrics */}
              {(item.calories > 0 || item.waterMl > 0 || item.remindBefore > 0) && (
                <div className="md:hidden flex items-center gap-2 mt-1 text-[10px] font-bold text-slate-400">
                  {item.calories > 0 && <span className="text-orange-300">🔥 {item.calories}</span>}
                  {item.waterMl > 0 && <span className="text-cyan-300">💧 {item.waterMl}ml</span>}
                  {item.remindBefore > 0 && <span className="text-amber-300">⏰ -{item.remindBefore}p</span>}
                </div>
              )}
            </td>

            {/* 5. Metrics (desktop) */}
            <td className="py-2.5 px-2 align-middle hidden md:table-cell whitespace-nowrap">
              <div className="flex items-center gap-1 flex-wrap text-[10px] font-bold">
                {item.calories > 0 && (
                  <span className="px-1.5 py-0.5 rounded bg-orange-500/15 border border-orange-400/30 text-orange-200">
                    🔥 {item.calories}
                  </span>
                )}
                {item.waterMl > 0 && (
                  <span className="px-1.5 py-0.5 rounded bg-cyan-500/15 border border-cyan-400/30 text-cyan-200">
                    💧 {item.waterMl}ml
                  </span>
                )}
                {item.remindBefore > 0 && (
                  <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-white/10 text-amber-200">
                    ⏰ -{item.remindBefore}p
                  </span>
                )}
                {!item.calories && !item.waterMl && !item.remindBefore && (
                  <span className="text-slate-500">—</span>
                )}
              </div>
            </td>

            {/* 6. Compact Actions */}
            <td className="py-2.5 pl-2 pr-3 align-middle text-right whitespace-nowrap">
              <div className="inline-flex items-center gap-1">
                {item.category === 'study' && onNavigateTab && (
                  <button
                    type="button"
                    onClick={() =>
                      onNavigateTab(
                        /trung|hsk|hán/i.test(`${item.title} ${item.detail}`) ? 'chinese_dict' : 'flashcards'
                      )
                    }
                    className="p-1.5 rounded-lg bg-fuchsia-500/20 hover:bg-fuchsia-500/35 text-fuchsia-200 cursor-pointer"
                    title="Vào học ngay"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onPreviewBell(item.bellTone)}
                  className="p-1.5 rounded-lg text-pink-300 hover:bg-pink-500/20 cursor-pointer hidden sm:inline-flex"
                  title="Nghe thử chuông"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onToggleBell(item)}
                  className={`p-1.5 rounded-lg cursor-pointer ${
                    item.enabled !== false
                      ? 'text-amber-300 hover:bg-amber-500/20'
                      : 'text-slate-500 hover:bg-white/10'
                  }`}
                  title={item.enabled !== false ? 'Đang bật chuông (bấm để tắt)' : 'Đang tắt chuông'}
                >
                  {item.enabled !== false ? <Bell className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => onEdit(item)}
                  className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-indigo-500/25 cursor-pointer"
                  title="Chỉnh sửa"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(item)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                  title="Xóa"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </td>
          </tr>
        );
      })}
    </>
  );
}
