/**
 * dailyPlannerService.js — Super-Detailed Daily Plan Store + Cloudflare SQLite Sync + iPhone 3-Layer Notification Engine
 */

import { playCuteBellTone } from '../utils/cuteBellAudio.js';
import { getAuthHeaders } from '../utils/authHeaders.js';
import {
  clearHiddenReminderFiredCache,
  resolveReminderDeliveryProfile,
  recordHiddenReminderLog
} from './hiddenReminderEngine.js';

function isPlannerFeatureAllowed() {
  if (typeof window === 'undefined') return false;
  try {
    if (window.localStorage.getItem('kids_authenticated') !== 'true') return false;
    const rawUser = window.localStorage.getItem('v5_user_info');
    if (!rawUser) return false;
    const u = JSON.parse(rawUser);
    if (!u || typeof u !== 'object') return false;
    const role = String(u.role || '').trim().toLowerCase();
    if (role === 'admin' || role === 'parent') return false;
    const email = String(u.email || '').trim().toLowerCase();
    const uname = String(u.username || '').trim().toLowerCase();
    const uid = String(u.id || '').trim().toLowerCase();
    const normName = String(u.displayName || u.display_name || u.name || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[đĐ]/g, 'd')
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim();
    return (
      email === 'minhanh@kidsenglish.edu.vn' ||
      uname === 'minh_anh' ||
      uid === 'minh_anh' ||
      normName === 'nguyen ngoc minh anh' ||
      normName === 'be nguyen ngoc minh anh'
    );
  } catch {
    return false;
  }
}

export const PLANNER_STORAGE_KEY = 'kids_daily_planner_items_v12';
export const PLANNER_SETTINGS_KEY = 'kids_daily_planner_settings_v12';
export const PLANNER_WATER_KEY = 'kids_daily_planner_water_v12';
export const PLANNER_SUMMARY_KEY = 'kids_daily_planner_summaries_v1';
export const PLANNER_UPDATED_EVENT = 'kids-daily-planner-updated';

export const PLANNER_MOODS = [
  { id: 'great', emoji: '🤩', label: 'Xuất sắc' },
  { id: 'good', emoji: '😊', label: 'Tốt' },
  { id: 'ok', emoji: '🙂', label: 'Ổn định' },
  { id: 'tired', emoji: '😅', label: 'Hơi mệt' },
  { id: 'rest', emoji: '😴', label: 'Cần nghỉ' }
];

export const PLANNER_CATEGORIES = [
  {
    id: 'work',
    label: 'Việc Làm & Công Việc',
    shortLabel: 'Việc Làm',
    emoji: '💼',
    gradient: 'from-indigo-500 to-cyan-500',
    pill: 'bg-indigo-500/20 text-indigo-200 border-indigo-400/40'
  },
  {
    id: 'study',
    label: 'Học Tập Song Ngữ',
    shortLabel: 'Học Tập',
    emoji: '📚',
    gradient: 'from-fuchsia-500 to-purple-600',
    pill: 'bg-fuchsia-500/20 text-fuchsia-200 border-fuchsia-400/40'
  },
  {
    id: 'meal',
    label: 'Ăn Uống & Dinh Dưỡng',
    shortLabel: 'Ăn Uống',
    emoji: '🍱',
    gradient: 'from-amber-400 to-rose-500',
    pill: 'bg-amber-500/20 text-amber-200 border-amber-400/40'
  },
  {
    id: 'health',
    label: 'Sức Khỏe & Nghỉ Ngơi',
    shortLabel: 'Sức Khỏe',
    emoji: '💪',
    gradient: 'from-emerald-400 to-teal-500',
    pill: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40'
  },
  {
    id: 'personal',
    label: 'Gia Đình & Cá Nhân',
    shortLabel: 'Cá Nhân',
    emoji: '🌸',
    gradient: 'from-pink-400 to-rose-400',
    pill: 'bg-pink-500/20 text-pink-200 border-pink-400/40'
  }
];

export const DEFAULT_DAILY_PLAN = [
  {
    id: 'def_01',
    startTime: '06:15',
    endTime: '06:45',
    category: 'health',
    title: 'Thức dậy, uống 300ml nước ấm & giãn cơ đón nắng mai',
    detail: 'Uống 1 ly nước ấm chanh mật ong, tập giãn cơ 15 phút & hít thở sâu nạp năng lượng.',
    priority: 'high',
    days: ['daily'],
    bellTone: 'morning_bird',
    remindBefore: 0,
    calories: 0,
    waterMl: 300,
    enabled: true,
    completedDates: []
  },
  {
    id: 'def_02',
    startTime: '06:45',
    endTime: '07:15',
    category: 'meal',
    title: 'Bữa Sáng Đủ Chất (Đạm + Tinh Bột Chậm + Trái Cây)',
    detail: 'Thực đơn gợi ý: 2 trứng ốp la / phở gà ít béo / bánh mì nguyên cám + 1 ly sữa hạt không đường + 1 quả chuối.',
    priority: 'high',
    days: ['daily'],
    bellTone: 'music_box',
    remindBefore: 5,
    calories: 480,
    waterMl: 200,
    enabled: true,
    completedDates: []
  },
  {
    id: 'def_03',
    startTime: '07:30',
    endTime: '08:00',
    category: 'study',
    title: 'Khởi động Song Ngữ: 15 Từ Tiếng Anh 3D & Ôn Thẻ SRS',
    detail: 'Mở Kho Từ Vựng Anh 3D & Chu Kỳ SRS SM-2: nghe phát âm chuẩn IPA, đọc nhẩm theo giọng bản ngữ.',
    priority: 'high',
    days: ['daily'],
    bellTone: 'anime_chime',
    remindBefore: 5,
    calories: 0,
    waterMl: 0,
    enabled: true,
    completedDates: []
  },
  {
    id: 'def_04',
    startTime: '08:00',
    endTime: '10:00',
    category: 'work',
    title: 'Deep Work Ca 1: Xử lý 2 công việc ưu tiên cao nhất trong ngày',
    detail: 'Tắt xao nhãng, tập trung 100% hoàn thành 2 đầu việc quan trọng nhất, kiểm tra email & lịch họp.',
    priority: 'high',
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    bellTone: 'anime_chime',
    remindBefore: 5,
    calories: 0,
    waterMl: 250,
    enabled: true,
    completedDates: []
  },
  {
    id: 'def_05',
    startTime: '10:00',
    endTime: '10:15',
    category: 'meal',
    title: 'Bữa Phụ Sáng & Uống Nước Bổ Sung Vitamin',
    detail: 'Uống 250ml nước lọc + 1 nắm hạt hạnh nhân / 1 quả táo / sữa chua không đường giúp tỉnh táo.',
    priority: 'medium',
    days: ['daily'],
    bellTone: 'candy_bubble',
    remindBefore: 0,
    calories: 140,
    waterMl: 250,
    enabled: true,
    completedDates: []
  },
  {
    id: 'def_06',
    startTime: '10:15',
    endTime: '11:45',
    category: 'work',
    title: 'Công Việc Ca 2: Triển khai tác vụ, phối hợp & cập nhật tiến độ',
    detail: 'Rà soát KPI, phản hồi khách hàng/đội nhóm, hoàn thiện báo cáo buổi sáng trước giờ nghỉ trưa.',
    priority: 'high',
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    bellTone: 'kitty_bell',
    remindBefore: 5,
    calories: 0,
    waterMl: 250,
    enabled: true,
    completedDates: []
  },
  {
    id: 'def_07',
    startTime: '12:00',
    endTime: '12:45',
    category: 'meal',
    title: 'Bữa Trưa Cân Bằng Dinh Dưỡng (Cơm Gạo Lứt + Đạm + Rau Xanh)',
    detail: 'Thực đơn gợi ý: 150g ức gà áp chảo / cá hồi nướng + 1 chén cơm gạo lứt + canh rau củ + rau luộc.',
    priority: 'high',
    days: ['daily'],
    bellTone: 'kitty_bell',
    remindBefore: 5,
    calories: 620,
    waterMl: 250,
    enabled: true,
    completedDates: []
  },
  {
    id: 'def_08',
    startTime: '12:50',
    endTime: '13:25',
    category: 'health',
    title: 'Nghỉ Trưa Ngắn (Power Nap 30 phút) Tái Tạo Não Bộ',
    detail: 'Chợp mắt sâu 25–30 phút không cầm điện thoại để buổi chiều làm việc sắc bén gấp đôi.',
    priority: 'medium',
    days: ['daily'],
    bellTone: 'fairy_sparkle',
    remindBefore: 0,
    calories: 0,
    waterMl: 0,
    enabled: true,
    completedDates: []
  },
  {
    id: 'def_09',
    startTime: '13:30',
    endTime: '16:30',
    category: 'work',
    title: 'Công Việc Ca Chiều: Hoàn Tất Dự Án & Tổng Kết Đầu Việc',
    detail: 'Hoàn thiện các đầu việc còn lại, ghi chú checklist cho ngày mai, sao lưu tài liệu quan trọng.',
    priority: 'high',
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    bellTone: 'anime_chime',
    remindBefore: 5,
    calories: 0,
    waterMl: 300,
    enabled: true,
    completedDates: []
  },
  {
    id: 'def_10',
    startTime: '16:45',
    endTime: '17:30',
    category: 'health',
    title: 'Vận Động Thể Chất / Đi Bộ Nhanh / Gym 45 Phút',
    detail: 'Tập cardio nhẹ, chạy bộ hoặc nhảy dây 30–45 phút + bổ sung 300ml nước điện giải.',
    priority: 'high',
    days: ['daily'],
    bellTone: 'morning_bird',
    remindBefore: 10,
    calories: 0,
    waterMl: 300,
    enabled: true,
    completedDates: []
  },
  {
    id: 'def_11',
    startTime: '18:30',
    endTime: '19:15',
    category: 'meal',
    title: 'Bữa Tối Nhẹ Nhàng Ấm Cúng Cùng Gia Đình',
    detail: 'Thực đơn gợi ý: Đậu hũ sốt cà / tôm hấp / thịt luộc cuốn rau sống + canh bí đỏ, hạn chế tinh bột sau 19h30.',
    priority: 'high',
    days: ['daily'],
    bellTone: 'music_box',
    remindBefore: 10,
    calories: 500,
    waterMl: 200,
    enabled: true,
    completedDates: []
  },
  {
    id: 'def_12',
    startTime: '19:45',
    endTime: '20:30',
    category: 'study',
    title: 'Phiên Học Vàng Buổi Tối: Tiếng Trung HSK, Tập Viết 214 Bộ & Game Lật Thẻ',
    detail: 'Tập viết 5 chữ Hán mới theo bút thuận, luyện nghe Video HD & chơi 2 màn Game Lật Thẻ 3D cùng bé Minh Anh.',
    priority: 'high',
    days: ['daily'],
    bellTone: 'fairy_sparkle',
    remindBefore: 5,
    calories: 0,
    waterMl: 0,
    enabled: true,
    completedDates: []
  },
  {
    id: 'def_13',
    startTime: '21:00',
    endTime: '21:30',
    category: 'personal',
    title: 'Đọc Sách, Review Ngày Hôm Nay & Chuẩn Bị Lịch Ngày Mai',
    detail: 'Đánh dấu hoàn thành mục tiêu, đọc 10 trang sách lý thuyết hoặc truyện song ngữ, trò chuyện cùng gia đình.',
    priority: 'medium',
    days: ['daily'],
    bellTone: 'music_box',
    remindBefore: 0,
    calories: 0,
    waterMl: 0,
    enabled: true,
    completedDates: []
  },
  {
    id: 'def_14',
    startTime: '22:15',
    endTime: '22:30',
    category: 'health',
    title: 'Thư Giãn, Tắt Màn Hình Xanh & Đi Ngủ Đúng Giờ',
    detail: 'Nghe 5 phút nhạc Lofi nhẹ, đặt điện thoại chế độ ngủ để có giấc ngủ sâu 8 tiếng.',
    priority: 'high',
    days: ['daily'],
    bellTone: 'fairy_sparkle',
    remindBefore: 10,
    calories: 0,
    waterMl: 0,
    enabled: true,
    completedDates: []
  }
];

export const DEFAULT_PLANNER_SETTINGS = {
  alarmEnabled: true,
  bellVolume: 0.88,
  defaultBellTone: 'kitty_bell',
  osNotificationsEnabled: true,
  reminderStealthMode: 'stealth_hidden', // 'stealth_hidden' | 'gentle_whisper' | 'full_alarm'
  quietHoursEnabled: true,
  quietStart: '22:30',
  quietEnd: '06:00',
  allDevicesBackgroundPush: true,
  autoReplaceOldSchedule: true,
  scheduleReplacedAt: 0,
  dailyWaterGoalMl: 2000,
  dailyCalorieGoal: 1850
};

export function getTodayDateStr() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayDayCode() {
  const codes = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return codes[new Date().getDay()];
}

export function getDayCodeFromDateStr(dateStr = getTodayDateStr()) {
  const codes = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const parts = String(dateStr || '').split('-').map(Number);
  if (parts.length === 3 && parts.every((n) => Number.isFinite(n))) {
    const dt = new Date(parts[0], parts[1] - 1, parts[2]);
    if (!Number.isNaN(dt.getTime())) return codes[dt.getDay()];
  }
  return getTodayDayCode();
}

export function isItemScheduledOnDay(item, dayCode = getTodayDayCode()) {
  if (!item) return false;
  if (!Array.isArray(item.days) || item.days.length === 0 || item.days.includes('daily')) return true;
  return item.days.includes(dayCode);
}

export function isItemActiveOnDay(item, dayCode = getTodayDayCode()) {
  if (!item || item.enabled === false) return false;
  return isItemScheduledOnDay(item, dayCode);
}

export function isItemCompletedOnDate(item, dateStr = getTodayDateStr()) {
  return Boolean(item && Array.isArray(item.completedDates) && item.completedDates.includes(dateStr));
}

function parseStartTimeMinutes(hhmm) {
  const [h, m] = String(hhmm || '00:00').split(':').map((n) => parseInt(n, 10) || 0);
  return h * 60 + m;
}

function summarizeColumnItems(columnItems, dateStr) {
  const sorted = [...columnItems].sort((a, b) =>
    String(a.startTime || '').localeCompare(String(b.startTime || ''))
  );
  const total = sorted.length;
  let done = 0;
  let highTotal = 0;
  let highDone = 0;
  let caloriesPlanned = 0;
  let caloriesDone = 0;
  let waterPlanned = 0;
  let bellEnabledCount = 0;

  for (const it of sorted) {
    const isDone = isItemCompletedOnDate(it, dateStr);
    const cal = Math.max(0, Number(it.calories) || 0);
    const wat = Math.max(0, Number(it.waterMl) || 0);
    caloriesPlanned += cal;
    waterPlanned += wat;
    if (it.enabled !== false) bellEnabledCount += 1;
    if (it.priority === 'high') highTotal += 1;
    if (isDone) {
      done += 1;
      caloriesDone += cal;
      if (it.priority === 'high') highDone += 1;
    }
  }

  return {
    items: sorted,
    total,
    done,
    remaining: Math.max(0, total - done),
    pct: total > 0 ? Math.round((done / total) * 100) : 0,
    highTotal,
    highDone,
    caloriesPlanned,
    caloriesDone,
    waterPlanned,
    bellEnabledCount
  };
}

/**
 * Build vertical columns for the Ultra-Summary Vertical Board:
 * - 'session': 3 vertical columns (Morning / Afternoon / Evening)
 * - 'category': 5 vertical columns (Work / Study / Meal / Health / Personal)
 * - 'week': 7 vertical columns (Mon .. Sun)
 */
export function computeVerticalColumnGroups(
  items = [],
  { mode = 'session', selectedDay = getTodayDayCode(), dateStr = getTodayDateStr() } = {}
) {
  const safeItems = Array.isArray(items) ? items : [];

  if (mode === 'category') {
    const dayItems = safeItems.filter((it) => isItemScheduledOnDay(it, selectedDay));
    return PLANNER_CATEGORIES.map((cat) => ({
      id: cat.id,
      emoji: cat.emoji,
      title: cat.shortLabel,
      subtitle: cat.label,
      accent: cat.gradient,
      pill: cat.pill,
      defaultTime: cat.id === 'meal' ? '12:00' : cat.id === 'study' ? '20:00' : '09:00',
      defaultCategory: cat.id,
      ...summarizeColumnItems(
        dayItems.filter((it) => it.category === cat.id),
        dateStr
      )
    }));
  }

  if (mode === 'week') {
    const todayCode = getTodayDayCode();
    const weekDefs = [
      { code: 'Mon', label: 'Thứ 2', short: 'T2' },
      { code: 'Tue', label: 'Thứ 3', short: 'T3' },
      { code: 'Wed', label: 'Thứ 4', short: 'T4' },
      { code: 'Thu', label: 'Thứ 5', short: 'T5' },
      { code: 'Fri', label: 'Thứ 6', short: 'T6' },
      { code: 'Sat', label: 'Thứ 7', short: 'T7' },
      { code: 'Sun', label: 'Chủ Nhật', short: 'CN' }
    ];
    return weekDefs.map((d) => ({
      id: d.code,
      emoji: d.code === todayCode ? '⭐' : '📅',
      title: d.label,
      subtitle: d.code === todayCode ? 'Hôm nay' : d.short,
      isToday: d.code === todayCode,
      accent: d.code === todayCode ? 'from-cyan-500 to-indigo-500' : 'from-slate-600 to-slate-700',
      pill: 'bg-cyan-500/15 text-cyan-200 border-cyan-400/30',
      defaultTime: '08:30',
      defaultCategory: 'work',
      defaultDay: d.code,
      ...summarizeColumnItems(
        safeItems.filter((it) => isItemScheduledOnDay(it, d.code)),
        dateStr
      )
    }));
  }

  // Default: 'session' (3 vertical columns: Morning, Afternoon, Evening)
  const dayItems = safeItems.filter((it) => isItemScheduledOnDay(it, selectedDay));
  const morning = [];
  const afternoon = [];
  const evening = [];
  for (const it of dayItems) {
    const mins = parseStartTimeMinutes(it.startTime);
    if (mins < 12 * 60) morning.push(it);
    else if (mins < 18 * 60) afternoon.push(it);
    else evening.push(it);
  }

  return [
    {
      id: 'morning',
      emoji: '🌅',
      title: 'Buổi Sáng',
      subtitle: '05:00 – 11:59',
      accent: 'from-amber-400 via-orange-500 to-pink-500',
      pill: 'bg-amber-500/20 text-amber-200 border-amber-400/40',
      defaultTime: '07:30',
      defaultCategory: 'work',
      ...summarizeColumnItems(morning, dateStr)
    },
    {
      id: 'afternoon',
      emoji: '☀️',
      title: 'Trưa & Chiều',
      subtitle: '12:00 – 17:59',
      accent: 'from-cyan-400 via-sky-500 to-indigo-500',
      pill: 'bg-cyan-500/20 text-cyan-200 border-cyan-400/40',
      defaultTime: '14:00',
      defaultCategory: 'work',
      ...summarizeColumnItems(afternoon, dateStr)
    },
    {
      id: 'evening',
      emoji: '🌙',
      title: 'Buổi Tối',
      subtitle: '18:00 – 23:59',
      accent: 'from-fuchsia-500 via-purple-600 to-indigo-600',
      pill: 'bg-fuchsia-500/20 text-fuchsia-200 border-fuchsia-400/40',
      defaultTime: '20:00',
      defaultCategory: 'study',
      ...summarizeColumnItems(evening, dateStr)
    }
  ];
}

export function computeDailySummaryMetrics(
  items = [],
  dateStr = getTodayDateStr(),
  waterMl = 0,
  settings = DEFAULT_PLANNER_SETTINGS
) {
  const safeItems = Array.isArray(items) ? items : [];
  const dayCode = getDayCodeFromDateStr(dateStr);
  const scheduled = safeItems
    .filter((it) => isItemScheduledOnDay(it, dayCode))
    .sort((a, b) => String(a.startTime || '').localeCompare(String(b.startTime || '')));

  const total = scheduled.length;
  const completedItems = [];
  const unfinishedItems = [];
  let caloriesPlanned = 0;
  let caloriesDone = 0;
  let highTotal = 0;
  let highDone = 0;

  for (const it of scheduled) {
    const isDone = isItemCompletedOnDate(it, dateStr);
    const cal = Math.max(0, Number(it.calories) || 0);
    caloriesPlanned += cal;
    if (it.priority === 'high') highTotal += 1;
    if (isDone) {
      caloriesDone += cal;
      if (it.priority === 'high') highDone += 1;
      completedItems.push({
        id: it.id,
        startTime: it.startTime || '',
        endTime: it.endTime || '',
        title: it.title || '',
        category: it.category || 'work',
        priority: it.priority || 'medium'
      });
    } else {
      unfinishedItems.push({
        id: it.id,
        startTime: it.startTime || '',
        endTime: it.endTime || '',
        title: it.title || '',
        category: it.category || 'work',
        priority: it.priority || 'medium'
      });
    }
  }

  const done = completedItems.length;
  const remaining = Math.max(0, total - done);
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  const byCategory = PLANNER_CATEGORIES.map((cat) => {
    const catItems = scheduled.filter((it) => it.category === cat.id);
    const catDone = catItems.filter((it) => isItemCompletedOnDate(it, dateStr)).length;
    return {
      id: cat.id,
      label: cat.label,
      shortLabel: cat.shortLabel,
      emoji: cat.emoji,
      total: catItems.length,
      done: catDone,
      pct: catItems.length > 0 ? Math.round((catDone / catItems.length) * 100) : 0
    };
  });

  const waterGoalMl = Math.max(500, Number(settings?.dailyWaterGoalMl) || DEFAULT_PLANNER_SETTINGS.dailyWaterGoalMl);
  const safeWaterMl = Math.max(0, Number(waterMl) || 0);
  const waterPct = Math.min(100, Math.round((safeWaterMl / waterGoalMl) * 100));
  const calorieGoal = Math.max(800, Number(settings?.dailyCalorieGoal) || DEFAULT_PLANNER_SETTINGS.dailyCalorieGoal);

  const taskScore = (pct / 100) * 70;
  const priorityScore = highTotal > 0 ? (highDone / highTotal) * 15 : (pct / 100) * 15;
  const waterScore = Math.min(1, safeWaterMl / waterGoalMl) * 15;
  const disciplineScore = total === 0 && safeWaterMl === 0 ? 0 : Math.min(100, Math.round(taskScore + priorityScore + waterScore));

  let grade = 'C';
  let gradeLabel = 'Cần cố gắng';
  if (disciplineScore >= 90) {
    grade = 'S';
    gradeLabel = 'Xuất sắc';
  } else if (disciplineScore >= 75) {
    grade = 'A';
    gradeLabel = 'Rất tốt';
  } else if (disciplineScore >= 55) {
    grade = 'B';
    gradeLabel = 'Khá ổn';
  }

  return {
    date: dateStr,
    dayCode,
    total,
    done,
    remaining,
    pct,
    highTotal,
    highDone,
    caloriesPlanned,
    caloriesDone,
    calorieGoal,
    waterMl: safeWaterMl,
    waterGoalMl,
    waterPct,
    byCategory,
    completedItems,
    unfinishedItems,
    disciplineScore,
    grade,
    gradeLabel
  };
}

export function getPlannerSummaries() {
  try {
    if (typeof localStorage === 'undefined') return {};
    const raw = localStorage.getItem(PLANNER_SUMMARY_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed;
    }
  } catch {}
  return {};
}

export function getPlannerSummaryList() {
  const map = getPlannerSummaries();
  return Object.values(map)
    .filter((row) => row && typeof row === 'object' && typeof row.date === 'string')
    .sort((a, b) => String(b.date).localeCompare(String(a.date)));
}

export function getDailySummary(dateStr = getTodayDateStr()) {
  const map = getPlannerSummaries();
  return map[dateStr] || null;
}

export function saveDailySummary(dateStr = getTodayDateStr(), input = {}) {
  const currentMap = getPlannerSummaries();
  const prev = currentMap[dateStr] || {};
  const nowIso = new Date().toISOString();
  const record = {
    ...prev,
    ...input,
    date: dateStr,
    mood: PLANNER_MOODS.some((m) => m.id === input.mood) ? input.mood : prev.mood || 'good',
    highlight: String(input.highlight ?? prev.highlight ?? '').trim().slice(0, 400),
    tomorrowFocus: String(input.tomorrowFocus ?? prev.tomorrowFocus ?? '').trim().slice(0, 400),
    note: String(input.note ?? prev.note ?? '').trim().slice(0, 500),
    savedAt: prev.savedAt || nowIso,
    updatedAt: nowIso,
    updatedTs: Date.now()
  };

  const merged = { ...currentMap, [dateStr]: record };
  // Keep latest 90 daily summaries so vault payload stays lightweight
  const keptDates = Object.keys(merged).sort((a, b) => b.localeCompare(a)).slice(0, 90);
  const pruned = {};
  for (const d of keptDates) pruned[d] = merged[d];

  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(PLANNER_SUMMARY_KEY, JSON.stringify(pruned));
    }
  } catch {}
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(PLANNER_UPDATED_EVENT, { detail: { summaries: pruned, summary: record } }));
  }
  return { summaries: pruned, summary: record };
}

export function deleteDailySummary(dateStr) {
  const currentMap = getPlannerSummaries();
  if (!currentMap[dateStr]) return currentMap;
  const next = { ...currentMap };
  delete next[dateStr];
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(PLANNER_SUMMARY_KEY, JSON.stringify(next));
    }
  } catch {}
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(PLANNER_UPDATED_EVENT, { detail: { summaries: next, deletedDate: dateStr } }));
  }
  return next;
}

export function subscribeDailyPlannerUpdates(callback) {
  if (typeof window === 'undefined' || typeof callback !== 'function') return () => {};
  const refresh = () => {
    callback({
      items: getLocalPlanItems(),
      settings: getPlannerSettings(),
      waterMl: getTodayWaterMl(),
      summaries: getPlannerSummaries()
    });
  };
  const onVaultUpdated = (ev) => {
    const keys = ev?.detail?.keys;
    if (Array.isArray(keys) && keys.some((k) => String(k).startsWith('kids_daily_planner_'))) {
      refresh();
    }
  };
  const onStorage = (ev) => {
    if (!ev?.key || String(ev.key).startsWith('kids_daily_planner_')) {
      refresh();
    }
  };
  const onScheduleReplaced = (ev) => {
    const incoming = ev?.detail?.items;
    if (Array.isArray(incoming) && ev?.detail?.source !== 'local_import') {
      clearHiddenReminderFiredCache();
      saveLocalPlanItems(incoming);
      savePlannerSettings({ scheduleReplacedAt: Number(ev?.detail?.replacedAt) || Date.now() });
    }
    refresh();
  };
  window.addEventListener(PLANNER_UPDATED_EVENT, refresh);
  window.addEventListener('kids-planner-schedule-replaced', onScheduleReplaced);
  window.addEventListener('kids-account-switched', refresh);
  window.addEventListener('kids-vault-restored', refresh);
  window.addEventListener('kids-vault-updated', onVaultUpdated);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(PLANNER_UPDATED_EVENT, refresh);
    window.removeEventListener('kids-planner-schedule-replaced', onScheduleReplaced);
    window.removeEventListener('kids-account-switched', refresh);
    window.removeEventListener('kids-vault-restored', refresh);
    window.removeEventListener('kids-vault-updated', onVaultUpdated);
    window.removeEventListener('storage', onStorage);
  };
}

export function getLocalPlanItems() {
  try {
    const raw = localStorage.getItem(PLANNER_STORAGE_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch { }
  return DEFAULT_DAILY_PLAN;
}

export function saveLocalPlanItems(items) {
  const sorted = [...(Array.isArray(items) ? items : [])].sort((a, b) =>
    String(a.startTime || '').localeCompare(String(b.startTime || ''))
  );
  try {
    localStorage.setItem(PLANNER_STORAGE_KEY, JSON.stringify(sorted));
  } catch { }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(PLANNER_UPDATED_EVENT, { detail: { items: sorted } }));
  }
  return sorted;
}

export function getPlannerSettings() {
  try {
    const raw = localStorage.getItem(PLANNER_SETTINGS_KEY);
    if (raw) return { ...DEFAULT_PLANNER_SETTINGS, ...JSON.parse(raw) };
  } catch { }
  return { ...DEFAULT_PLANNER_SETTINGS };
}

export function savePlannerSettings(partial) {
  const next = { ...getPlannerSettings(), ...partial };
  try {
    localStorage.setItem(PLANNER_SETTINGS_KEY, JSON.stringify(next));
  } catch { }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(PLANNER_UPDATED_EVENT, { detail: { settings: next } }));
  }
  return next;
}

export function getTodayWaterMl() {
  try {
    const raw = localStorage.getItem(PLANNER_WATER_KEY);
    if (raw) {
      const data = JSON.parse(raw);
      if (data.date === getTodayDateStr()) return Number(data.ml) || 0;
    }
  } catch { }
  return 0;
}

export function addTodayWaterMl(delta = 250) {
  const next = Math.max(0, Math.min(6000, getTodayWaterMl() + delta));
  try {
    localStorage.setItem(PLANNER_WATER_KEY, JSON.stringify({ date: getTodayDateStr(), ml: next }));
  } catch { }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(PLANNER_UPDATED_EVENT, { detail: { waterMl: next } }));
  }
  return next;
}

// ==================== CLOUDFLARE SQLITE SYNC ====================

export async function syncDailyPlanFromCloud() {
  if (!isPlannerFeatureAllowed()) return [];
  const local = getLocalPlanItems();
  let hasLocalSaved = false;
  try {
    hasLocalSaved = typeof localStorage !== 'undefined' && localStorage.getItem(PLANNER_STORAGE_KEY) !== null;
  } catch { }
  try {
    const res = await fetch('/api/v1/planner', {
      method: 'GET',
      headers: getAuthHeaders(),
      cache: 'no-store'
    });
    if (!res.ok) return local;
    const data = await res.json();
    if (data?.ok && Array.isArray(data.items) && data.items.length > 0) {
      if (!hasLocalSaved) {
        return saveLocalPlanItems(data.items);
      }
      // Avoid clobbering newer cross-device vault edits with stale SQLite rows:
      // only merge missing completedDates on matching IDs and write only if changed.
      const cloudById = new Map(data.items.map((it) => [it.id, it]));
      let changed = false;
      const merged = local.map((it) => {
        const remote = cloudById.get(it.id);
        if (!remote || !Array.isArray(remote.completedDates) || remote.completedDates.length === 0) {
          return it;
        }
        const curDates = Array.isArray(it.completedDates) ? it.completedDates : [];
        const dateSet = new Set(curDates);
        let itemChanged = false;
        for (const d of remote.completedDates) {
          if (d && !dateSet.has(d)) {
            dateSet.add(d);
            itemChanged = true;
          }
        }
        if (!itemChanged) return it;
        changed = true;
        return { ...it, completedDates: Array.from(dateSet).sort().slice(-60) };
      });
      return changed ? saveLocalPlanItems(merged) : local;
    }
    // Cloud is empty on first run -> seed local defaults cleanly up to Cloudflare SQLite
    if (local.length > 0) {
      fetch('/api/v1/planner/batch', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ items: local, mode: 'replace' })
      }).catch(() => { });
    }
  } catch { }
  return local;
}

export async function upsertDailyPlanItem(item) {
  if (!isPlannerFeatureAllowed()) return null;
  const current = getLocalPlanItems();
  const id = item.id || `plan_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const normalized = {
    completedDates: [],
    days: ['daily'],
    enabled: true,
    remindBefore: 5,
    bellTone: 'music_box',
    priority: 'medium',
    calories: 0,
    waterMl: 0,
    ...item,
    id
  };
  const existsIdx = current.findIndex((x) => x.id === id);
  const next =
    existsIdx >= 0
      ? current.map((x, i) => (i === existsIdx ? { ...x, ...normalized } : x))
      : [...current, normalized];
  saveLocalPlanItems(next);

  try {
    await fetch('/api/v1/planner', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(normalized)
    });
  } catch { }
  return normalized;
}

export async function batchImportDailyPlan(items, mode = 'replace') {
  if (!isPlannerFeatureAllowed()) return [];
  const cleanMode = mode === 'merge' ? 'merge' : 'replace';
  const current = getLocalPlanItems();
  const prevCount = current.length;
  const next = cleanMode === 'replace' ? (Array.isArray(items) ? items : []) : [...current, ...(Array.isArray(items) ? items : [])];
  if (cleanMode === 'replace') {
    clearHiddenReminderFiredCache();
  }
  const saved = saveLocalPlanItems(next);
  if (cleanMode === 'replace') {
    const replacedAt = Date.now();
    savePlannerSettings({ scheduleReplacedAt: replacedAt });
    if (typeof window !== 'undefined') {
      try {
        window.dispatchEvent(new CustomEvent('kids-planner-schedule-replaced', {
          detail: { items: saved, purgedOldCount: prevCount, replacedAt, source: 'local_import' }
        }));
      } catch {}
    }
  }
  try {
    await fetch('/api/v1/planner/batch', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ items: next, mode: cleanMode, purgeOldLogs: cleanMode === 'replace' })
    });
  } catch { }
  return saved;
}

export async function toggleDailyPlanItemDone(itemId, dateStr = getTodayDateStr(), source = 'manual') {
  if (!isPlannerFeatureAllowed()) return { items: [], isNowDone: false };
  const current = getLocalPlanItems();
  let isNowDone = false;
  const next = current.map((it) => {
    if (it.id !== itemId) return it;
    const set = new Set(Array.isArray(it.completedDates) ? it.completedDates : []);
    if (set.has(dateStr)) {
      set.delete(dateStr);
      isNowDone = false;
    } else {
      set.add(dateStr);
      isNowDone = true;
    }
    return { ...it, completedDates: Array.from(set).slice(-60) };
  });
  saveLocalPlanItems(next);

  try {
    await fetch('/api/v1/planner/toggle', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ id: itemId, date: dateStr, source })
    });
  } catch { }
  return { items: next, isNowDone };
}

export async function setDailyPlanItemsDoneBatch(itemIds = [], done = true, dateStr = getTodayDateStr()) {
  if (!isPlannerFeatureAllowed()) return [];
  const idSet = new Set(Array.isArray(itemIds) ? itemIds : []);
  if (idSet.size === 0) return getLocalPlanItems();
  const current = getLocalPlanItems();
  const next = current.map((it) => {
    if (!idSet.has(it.id)) return it;
    const set = new Set(Array.isArray(it.completedDates) ? it.completedDates : []);
    if (done) set.add(dateStr);
    else set.delete(dateStr);
    return { ...it, completedDates: Array.from(set).slice(-60) };
  });
  const saved = saveLocalPlanItems(next);
  try {
    await fetch('/api/v1/planner/batch', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ items: saved, mode: 'replace' })
    });
  } catch {}
  return saved;
}

export async function deleteDailyPlanItem(itemId) {
  if (!isPlannerFeatureAllowed()) return [];
  const next = getLocalPlanItems().filter((it) => it.id !== itemId);
  saveLocalPlanItems(next);
  try {
    await fetch(`/api/v1/planner/${encodeURIComponent(itemId)}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
  } catch { }
  return next;
}

// ==================== iPHONE PWA & NATIVE NOTIFICATION CAPABILITIES ====================

export function detectDeviceNotificationEnv() {
  if (typeof window === 'undefined') {
    return { isIOS: false, isStandalone: false, hasNotificationApi: false, permission: 'default' };
  }
  const ua = navigator.userAgent || '';
  const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isStandalone =
    window.navigator.standalone === true ||
    window.matchMedia?.('(display-mode: standalone)')?.matches === true;
  const hasNotificationApi = 'Notification' in window;
  const permission = hasNotificationApi ? Notification.permission : 'unsupported';
  return { isIOS, isStandalone, hasNotificationApi, permission };
}

function urlBase64ToUint8Array(base64String) {
  const clean = String(base64String || '').replace(/-/g, '+').replace(/_/g, '/');
  const padding = '='.repeat((4 - (clean.length % 4)) % 4);
  const raw = atob(clean + padding);
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

async function subscribeRealWebPush(reg, env) {
  if (!reg?.pushManager) return { isRealWebPush: false, reason: 'no_push_manager' };

  const keyRes = await fetch('/api/v1/push/vapid-public-key', { cache: 'no-store' });
  if (!keyRes.ok) return { isRealWebPush: false, reason: 'vapid_unavailable' };
  const keyData = await keyRes.json();
  if (!keyData?.ok || !keyData?.publicKey) return { isRealWebPush: false, reason: 'vapid_empty' };

  const appServerKey = urlBase64ToUint8Array(keyData.publicKey);
  let sub = await reg.pushManager.getSubscription();
  if (sub) {
    // Check if existing subscription belongs to the same VAPID public key
    const existingKey = sub.options?.applicationServerKey
      ? new Uint8Array(sub.options.applicationServerKey)
      : null;
    const mismatch =
      !existingKey ||
      existingKey.length !== appServerKey.length ||
      existingKey.some((b, i) => b !== appServerKey[i]);
    if (mismatch) {
      await sub.unsubscribe().catch(() => { });
      sub = null;
    }
  }

  if (!sub) {
    sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: appServerKey
    });
  }

  const subJson = sub.toJSON();
  const saveRes = await fetch('/api/v1/push/subscriptions', {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({
      endpoint: subJson.endpoint,
      keys: subJson.keys,
      tzOffsetMin: new Date().getTimezoneOffset(),
      deviceLabel: env.isIOS ? 'iPhone PWA (APNs Chạy Ngầm)' : 'Desktop / Android Web Push'
    })
  });
  const saveData = saveRes.ok ? await saveRes.json() : {};
  return {
    isRealWebPush: Boolean(saveData?.isRealWebPush),
    realWebPushCount: saveData?.realWebPushCount || 0,
    endpoint: subJson.endpoint
  };
}

export async function ensureBackgroundWebPushSynced() {
  if (typeof window === 'undefined' || !isPlannerFeatureAllowed()) return null;
  try {
    if ('clearAppBadge' in navigator) navigator.clearAppBadge().catch(() => { });
  } catch { }
  const env = detectDeviceNotificationEnv();
  if (env.permission !== 'granted' || !('serviceWorker' in navigator)) return null;
  try {
    const reg = await navigator.serviceWorker.ready;
    return await subscribeRealWebPush(reg, env);
  } catch {
    return null;
  }
}

export async function triggerServerBackgroundPushTest(delaySec = 10) {
  if (!isPlannerFeatureAllowed()) {
    return { ok: false, error: 'Tính năng Kế hoạch & Push chỉ dành riêng cho tài khoản Nguyễn Ngọc Minh Anh.' };
  }
  try {
    const res = await fetch('/api/v1/push/test', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ delaySec })
    });
    return await res.json();
  } catch (err) {
    return { ok: false, error: err?.message || 'Không thể kết nối máy chủ Push' };
  }
}

export async function requestIphoneRichNotifications() {
  if (!isPlannerFeatureAllowed()) {
    return { ok: false, granted: false, reason: 'forbidden', message: 'Tính năng Kế hoạch & thông báo lịch chỉ dành riêng cho tài khoản Nguyễn Ngọc Minh Anh.' };
  }
  const env = detectDeviceNotificationEnv();
  if (env.isIOS && !env.isStandalone) {
    return {
      ok: false,
      needsHomeScreenInstall: true,
      message:
        'Trên iPhone, Apple yêu cầu bấm Chia sẻ (⬆️) → "Thêm vào MH chính" rồi mở App từ Màn Hình Chính để bật thông báo chạy ngầm!'
    };
  }
  if (!env.hasNotificationApi) {
    return { ok: false, message: 'Trình duyệt chưa hỗ trợ Web Notification API — hãy dùng nút Đồng Bộ Lịch Báo Thức Gốc iPhone (.ics)!' };
  }

  const permission = await Notification.requestPermission();
  if (permission !== 'granted') {
    return {
      ok: false,
      message:
        permission === 'denied'
          ? 'Bạn đã từ chối quyền thông báo. Vào Cài đặt iPhone → Thông báo → Kids Academy → Bật Cho phép Thông báo.'
          : 'Chưa cấp quyền thông báo.'
    };
  }

  let realPushOk = false;
  try {
    if ('serviceWorker' in navigator) {
      await navigator.serviceWorker.register('/sw.js');
      const reg = await navigator.serviceWorker.ready;
      const pushRes = await subscribeRealWebPush(reg, env);
      realPushOk = Boolean(pushRes?.isRealWebPush);

      // Ensure today's daily plan is synced to Cloudflare SQLite so 24/7 Edge Alarm has the exact schedule
      syncDailyPlanFromCloud().catch(() => { });

      reg.active?.postMessage({
        type: 'SHOW_PLANNER_NOTIFICATION',
        title: realPushOk
          ? '🔔 Đã Bật Thông Báo Chạy Ngầm iPhone (APNs 24/7)!'
          : '🔔 Chuông Thông Báo Siêu Cute Đã Sẵn Sàng!',
        body: realPushOk
          ? 'Kể cả khi bạn vuốt tắt hoàn toàn app Kids Academy, Cloudflare Edge vẫn tự động gửi thông báo đúng từng phút ✨'
          : 'Kids Academy sẽ nhắc nhở chi tiết từng việc làm, giờ học & bữa ăn mỗi ngày cho bạn ✨',
        url: '/#/ke-hoach-ngay'
      });
    } else {
      new Notification('🔔 Chuông Thông Báo Siêu Cute Đã Sẵn Sàng!', {
        body: 'Kids Academy sẽ nhắc nhở chi tiết từng việc làm, giờ học & bữa ăn mỗi ngày!',
        icon: '/icons/icon-192.png'
      });
    }
  } catch (err) {
    console.warn('Web Push subscribe error:', err);
  }

  savePlannerSettings({ osNotificationsEnabled: true, alarmEnabled: true });
  return {
    ok: true,
    isRealWebPush: realPushOk,
    message: realPushOk
      ? '🎉 Đã kích hoạt Thông Báo Chạy Ngầm Apple Push (APNs) 24/7! Kể cả khi tắt hẳn app, iPhone vẫn tự động báo đúng giờ!'
      : '✅ Đã bật Thông Báo App! Để chắc chắn không bao giờ bị tắt khi đóng app, hãy bấm thêm nút Đồng Bộ Lịch Gốc iPhone (.ics).'
  };
}

export async function dispatchRichPlannerNotification(item, { advanceMinutes = 0, playSound = true, forceFullAlarm = false } = {}) {
  const settings = getPlannerSettings();
  const delivery = resolveReminderDeliveryProfile(settings, new Date(), { forceModal: forceFullAlarm });
  const catMeta = PLANNER_CATEGORIES.find((c) => c.id === item.category) || PLANNER_CATEGORIES[0];
  const title =
    advanceMinutes > 0
      ? `⏰ Còn ${advanceMinutes}p nữa: ${catMeta.emoji} ${item.title}`
      : `🔔 ĐẾN GIỜ: ${catMeta.emoji} ${item.title}`;

  const bodyLines = [];
  if (item.detail) bodyLines.push(item.detail);
  const tags = [];
  if (item.startTime) tags.push(`🕒 ${item.startTime}${item.endTime ? `–${item.endTime}` : ''}`);
  if (item.calories) tags.push(`🔥 ${item.calories} kcal`);
  if (item.waterMl) tags.push(`💧 ${item.waterMl}ml nước`);
  if (tags.length > 0) bodyLines.push(tags.join(' • '));
  const body = bodyLines.join('\n') || 'Bấm để mở trang Kế Hoạch Hằng Ngày siêu chi tiết!';

  recordHiddenReminderLog({
    itemId: item.id,
    kind: 'planner',
    title: item.title,
    detail: body,
    timeLabel: item.startTime || '',
    mode: delivery.mode
  });

  if (playSound && delivery.playChime && delivery.chimeVolume > 0.01) {
    playCuteBellTone(item.bellTone || settings.defaultBellTone || 'kitty_bell', delivery.chimeVolume, delivery.mode === 'gentle_whisper' ? 1 : 2);
  }

  try {
    if (typeof navigator !== 'undefined' && 'setAppBadge' in navigator) {
      navigator.setAppBadge(1).catch(() => {});
    }
  } catch {}

  // Send OS / iPhone PWA Service Worker Notification if granted
  if (settings.osNotificationsEnabled && typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
    try {
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.ready;
        if (reg.active) {
          reg.active.postMessage({
            type: 'SHOW_PLANNER_NOTIFICATION',
            title,
            body,
            itemId: item.id,
            silent: delivery.silentOs,
            stealthHidden: delivery.mode === 'stealth_hidden',
            url: '/#/ke-hoach-ngay'
          });
          return delivery;
        }
      }
      new Notification(title, {
        body,
        icon: '/icons/icon-192.png',
        badge: '/icons/icon-96.png',
        tag: `planner-${item.id}`,
        silent: delivery.silentOs
      });
    } catch { }
  }
  return delivery;
}
