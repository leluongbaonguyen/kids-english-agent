/**
 * dailyPlannerService.js — Super-Detailed Daily Plan Store + Cloudflare SQLite Sync + iPhone 3-Layer Notification Engine
 */

import { playCuteBellTone, announceReminderVoice } from '../utils/cuteBellAudio.js';

export const PLANNER_STORAGE_KEY = 'kids_daily_planner_items_v12';
export const PLANNER_SETTINGS_KEY = 'kids_daily_planner_settings_v12';
export const PLANNER_WATER_KEY = 'kids_daily_planner_water_v12';
export const PLANNER_UPDATED_EVENT = 'kids-daily-planner-updated';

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
  voiceAnnouncement: true,
  osNotificationsEnabled: true,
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

export function isItemActiveOnDay(item, dayCode = getTodayDayCode()) {
  if (!item || item.enabled === false) return false;
  if (!Array.isArray(item.days) || item.days.length === 0 || item.days.includes('daily')) return true;
  return item.days.includes(dayCode);
}

export function getLocalPlanItems() {
  try {
    const raw = localStorage.getItem(PLANNER_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {}
  return DEFAULT_DAILY_PLAN;
}

export function saveLocalPlanItems(items) {
  const sorted = [...(Array.isArray(items) ? items : [])].sort((a, b) =>
    String(a.startTime || '').localeCompare(String(b.startTime || ''))
  );
  try {
    localStorage.setItem(PLANNER_STORAGE_KEY, JSON.stringify(sorted));
  } catch {}
  window.dispatchEvent(new CustomEvent(PLANNER_UPDATED_EVENT, { detail: { items: sorted } }));
  return sorted;
}

export function getPlannerSettings() {
  try {
    const raw = localStorage.getItem(PLANNER_SETTINGS_KEY);
    if (raw) return { ...DEFAULT_PLANNER_SETTINGS, ...JSON.parse(raw) };
  } catch {}
  return { ...DEFAULT_PLANNER_SETTINGS };
}

export function savePlannerSettings(partial) {
  const next = { ...getPlannerSettings(), ...partial };
  try {
    localStorage.setItem(PLANNER_SETTINGS_KEY, JSON.stringify(next));
  } catch {}
  window.dispatchEvent(new CustomEvent(PLANNER_UPDATED_EVENT, { detail: { settings: next } }));
  return next;
}

export function getTodayWaterMl() {
  try {
    const raw = localStorage.getItem(PLANNER_WATER_KEY);
    if (raw) {
      const data = JSON.parse(raw);
      if (data.date === getTodayDateStr()) return Number(data.ml) || 0;
    }
  } catch {}
  return 0;
}

export function addTodayWaterMl(delta = 250) {
  const next = Math.max(0, Math.min(6000, getTodayWaterMl() + delta));
  try {
    localStorage.setItem(PLANNER_WATER_KEY, JSON.stringify({ date: getTodayDateStr(), ml: next }));
  } catch {}
  window.dispatchEvent(new CustomEvent(PLANNER_UPDATED_EVENT, { detail: { waterMl: next } }));
  return next;
}

function getAuthHeaders() {
  const headers = { 'Content-Type': 'application/json' };
  try {
    const token = localStorage.getItem('v5_auth_token');
    if (token) headers.Authorization = `Bearer ${token}`;
  } catch {}
  return headers;
}

// ==================== CLOUDFLARE SQLITE SYNC ====================

export async function syncDailyPlanFromCloud() {
  const local = getLocalPlanItems();
  try {
    const res = await fetch('/api/v1/planner', {
      method: 'GET',
      headers: getAuthHeaders(),
      cache: 'no-store'
    });
    if (!res.ok) return local;
    const data = await res.json();
    if (data?.ok && Array.isArray(data.items) && data.items.length > 0) {
      return saveLocalPlanItems(data.items);
    }
    // Cloud is empty on first run -> seed local defaults cleanly up to Cloudflare SQLite
    if (local.length > 0) {
      fetch('/api/v1/planner/batch', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ items: local, mode: 'replace' })
      }).catch(() => {});
    }
  } catch {}
  return local;
}

export async function upsertDailyPlanItem(item) {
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
  } catch {}
  return normalized;
}

export async function batchImportDailyPlan(items, mode = 'merge') {
  const current = getLocalPlanItems();
  const next = mode === 'replace' ? items : [...current, ...items];
  const saved = saveLocalPlanItems(next);
  try {
    await fetch('/api/v1/planner/batch', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ items, mode })
    });
  } catch {}
  return saved;
}

export async function toggleDailyPlanItemDone(itemId, dateStr = getTodayDateStr()) {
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
      body: JSON.stringify({ id: itemId, date: dateStr })
    });
  } catch {}
  return { items: next, isNowDone };
}

export async function deleteDailyPlanItem(itemId) {
  const next = getLocalPlanItems().filter((it) => it.id !== itemId);
  saveLocalPlanItems(next);
  try {
    await fetch(`/api/v1/planner/${encodeURIComponent(itemId)}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
  } catch {}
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
      await sub.unsubscribe().catch(() => {});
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
  if (typeof window === 'undefined') return null;
  try {
    if ('clearAppBadge' in navigator) navigator.clearAppBadge().catch(() => {});
  } catch {}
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
      syncDailyPlanFromCloud().catch(() => {});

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

export async function dispatchRichPlannerNotification(item, { advanceMinutes = 0, playSound = true } = {}) {
  const settings = getPlannerSettings();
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

  if (playSound) {
    playCuteBellTone(item.bellTone || settings.defaultBellTone || 'kitty_bell', settings.bellVolume, 2);
    if (settings.voiceAnnouncement) {
      setTimeout(() => announceReminderVoice(item), 1200);
    }
  }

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
            url: '/#/ke-hoach-ngay'
          });
          return true;
        }
      }
      new Notification(title, {
        body,
        icon: '/icons/icon-192.png',
        badge: '/icons/icon-96.png',
        tag: `planner-${item.id}`
      });
    } catch {}
  }
  return true;
}
