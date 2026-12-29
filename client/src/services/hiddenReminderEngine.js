/**
 * hiddenReminderEngine.js — All-Device Stealth Background Reminder Engine (v129)
 *
 * Works silently across Windows/Mac Desktop, Android Chrome & iPhone/iPad PWA:
 *  - Cross-tab deduplication via BroadcastChannel + localStorage slot guard (zero duplicate spam across tabs)
 *  - 3 Stealth Delivery Modes:
 *      1) stealth_hidden  — Silent OS notification + App Icon Badge + subtle 1-line corner micro-pill (zero screen hijack!)
 *      2) gentle_whisper  — Soft 35% music box chime + OS notification + corner micro-pill
 *      3) full_alarm      — Full modal overlay + cute bell melody
 *  - Automatic Quiet Hours (supports midnight wrap e.g. 22:30 -> 06:00)
 *  - Instant fired-cache wipe when a new schedule replaces an old schedule
 */

export const HIDDEN_REMINDER_FIRED_KEY = 'kids_hidden_reminder_fired_v129';
export const HIDDEN_REMINDER_LOG_KEY = 'kids_hidden_reminder_log_v129';
export const HIDDEN_REMINDER_BUS = 'kids_hidden_reminder_bus_v129';
export const HIDDEN_REMINDER_EVENT = 'kids-hidden-reminder-updated';

export const STEALTH_REMINDER_MODES = Object.freeze([
  {
    id: 'stealth_hidden',
    icon: '🔇',
    label: 'Nhắc Ẩn Tuyệt Đối (Khuyên dùng)',
    shortLabel: 'Nhắc Ẩn',
    desc: 'Chạy ngầm êm ái trên mọi thiết bị — gửi thông báo nền hệ điều hành + chấm đỏ icon, không che màn hình khi học/làm.'
  },
  {
    id: 'gentle_whisper',
    icon: '🌸',
    label: 'Nhắc Dịu Nhẹ',
    shortLabel: 'Dịu Nhẹ',
    desc: 'Phát tiếng chuông hộp nhạc nhỏ dịu (35%) + thẻ nhỏ góc màn hình + thông báo nền hệ điều hành.'
  },
  {
    id: 'full_alarm',
    icon: '🔔',
    label: 'Báo Thức Đầy Đủ',
    shortLabel: 'Đầy Đủ',
    desc: 'Hiển thị bảng nhắc toàn màn hình kèm chuông cute cho các mốc đặc biệt quan trọng.'
  }
]);

let busChannel = null;
const memoryClaimedKeys = new Set();

function getStorage() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) return window.localStorage;
    if (typeof globalThis !== 'undefined' && globalThis.localStorage) return globalThis.localStorage;
  } catch {}
  return null;
}

function ensureBus() {
  if (busChannel || typeof window === 'undefined' || typeof window.BroadcastChannel === 'undefined') {
    return busChannel;
  }
  try {
    busChannel = new BroadcastChannel(HIDDEN_REMINDER_BUS);
    busChannel.onmessage = (ev) => {
      const msg = ev?.data;
      if (!msg) return;
      if (msg.type === 'claimed' && msg.key) {
        memoryClaimedKeys.add(String(msg.key));
      } else if (msg.type === 'clear_all') {
        memoryClaimedKeys.clear();
      }
    };
  } catch {}
  return busChannel;
}

function parseHhMmToMin(hhmm, fallbackMin) {
  const m = String(hhmm || '').match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return fallbackMin;
  const hh = Math.max(0, Math.min(23, parseInt(m[1], 10)));
  const mm = Math.max(0, Math.min(59, parseInt(m[2], 10)));
  return hh * 60 + mm;
}

/**
 * Pure midnight-wrap-safe quiet hours evaluator (e.g. 22:30 -> 06:00).
 */
export function isWithinQuietHours(nowDate = new Date(), settings = {}) {
  if (!settings || settings.quietHoursEnabled === false) return false;
  const startMin = parseHhMmToMin(settings.quietStart || '22:30', 22 * 60 + 30);
  const endMin = parseHhMmToMin(settings.quietEnd || '06:00', 6 * 60);
  const curMin = nowDate.getHours() * 60 + nowDate.getMinutes();
  if (startMin === endMin) return false;
  if (startMin < endMin) {
    return curMin >= startMin && curMin < endMin;
  }
  return curMin >= startMin || curMin < endMin;
}

/**
 * Resolves exact delivery behavior for a reminder given stealth mode + quiet hours.
 */
export function resolveReminderDeliveryProfile(settings = {}, nowDate = new Date(), { forceModal = false } = {}) {
  const quiet = isWithinQuietHours(nowDate, settings);
  const rawMode = String(settings?.reminderStealthMode || 'stealth_hidden');
  const mode = ['stealth_hidden', 'gentle_whisper', 'full_alarm'].includes(rawMode) ? rawMode : 'stealth_hidden';

  if (forceModal) {
    return {
      mode: 'full_alarm',
      inQuietHours: quiet,
      silentOs: false,
      playChime: true,
      chimeVolume: Number(settings?.bellVolume ?? 0.85),
      showFullModal: true,
      showMicroPill: false
    };
  }

  if (quiet || mode === 'stealth_hidden') {
    return {
      mode: 'stealth_hidden',
      inQuietHours: quiet,
      silentOs: true,
      playChime: false,
      chimeVolume: 0,
      showFullModal: false,
      showMicroPill: true
    };
  }

  if (mode === 'gentle_whisper') {
    return {
      mode: 'gentle_whisper',
      inQuietHours: false,
      silentOs: false,
      playChime: true,
      chimeVolume: Math.min(0.4, (Number(settings?.bellVolume ?? 0.85)) * 0.42),
      showFullModal: false,
      showMicroPill: true
    };
  }

  return {
    mode: 'full_alarm',
    inQuietHours: false,
    silentOs: false,
    playChime: true,
    chimeVolume: Number(settings?.bellVolume ?? 0.88),
    showFullModal: true,
    showMicroPill: false
  };
}

/**
 * Cross-tab atomic slot claimer: returns true ONLY for the first tab/device check that claims `dedupKey`.
 */
export function claimHiddenReminderSlot(dedupKey, ttlMs = 18 * 60 * 60 * 1000) {
  const key = String(dedupKey || '').trim();
  if (!key) return false;
  ensureBus();
  if (memoryClaimedKeys.has(key)) return false;

  const ls = getStorage();
  const now = Date.now();
  let map = {};
  if (ls) {
    try {
      const parsed = JSON.parse(ls.getItem(HIDDEN_REMINDER_FIRED_KEY) || '{}');
      if (parsed && typeof parsed === 'object') {
        for (const [k, exp] of Object.entries(parsed)) {
          if (Number(exp) > now) map[k] = Number(exp);
        }
      }
    } catch {}
    if (map[key] && map[key] > now) {
      memoryClaimedKeys.add(key);
      return false;
    }
    map[key] = now + ttlMs;
    try {
      ls.setItem(HIDDEN_REMINDER_FIRED_KEY, JSON.stringify(map));
    } catch {}
  }

  memoryClaimedKeys.add(key);
  try {
    busChannel?.postMessage({ type: 'claimed', key });
  } catch {}
  return true;
}

/**
 * Instantly wipes all fired-reminder dedup records when user updates/replaces schedule.
 */
export function clearHiddenReminderFiredCache() {
  ensureBus();
  memoryClaimedKeys.clear();
  const ls = getStorage();
  if (ls) {
    try {
      ls.removeItem(HIDDEN_REMINDER_FIRED_KEY);
    } catch {}
  }
  try {
    busChannel?.postMessage({ type: 'clear_all' });
  } catch {}
}

export function getHiddenReminderLogs() {
  const ls = getStorage();
  if (!ls) return [];
  try {
    const arr = JSON.parse(ls.getItem(HIDDEN_REMINDER_LOG_KEY) || '[]');
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

export function recordHiddenReminderLog(entry = {}) {
  const ls = getStorage();
  const nextItem = {
    id: `hrem_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    itemId: String(entry.itemId || ''),
    kind: entry.kind === 'note' ? 'note' : 'planner',
    title: String(entry.title || 'Nhắc nhở ẩn').slice(0, 140),
    detail: String(entry.detail || '').slice(0, 220),
    timeLabel: String(entry.timeLabel || new Date().toTimeString().slice(0, 5)),
    mode: String(entry.mode || 'stealth_hidden'),
    firedAt: new Date().toISOString()
  };
  const next = [nextItem, ...getHiddenReminderLogs()].slice(0, 25);
  if (ls) {
    try {
      ls.setItem(HIDDEN_REMINDER_LOG_KEY, JSON.stringify(next));
    } catch {}
  }
  if (typeof window !== 'undefined') {
    try {
      window.dispatchEvent(new CustomEvent(HIDDEN_REMINDER_EVENT, { detail: { latest: nextItem, logs: next } }));
    } catch {}
  }
  return nextItem;
}

/**
 * Dispatches a silent OS-level notification for a Quick Note reminder on any device (all roles).
 */
export async function dispatchHiddenNoteOsNotification(note, { silent = true } = {}) {
  if (!note || typeof window === 'undefined') return false;
  const title = `📝 Nhắc ẩn Note (${note.reminderTime || ''}): ${note.title}`;
  const body = String(note.content || 'Chạm để mở Lối Tắt Note Nhanh & đánh dấu hoàn thành!').slice(0, 180);
  try {
    if ('setAppBadge' in navigator) {
      navigator.setAppBadge(1).catch(() => {});
    }
  } catch {}
  if ('Notification' in window && Notification.permission === 'granted') {
    try {
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.ready;
        if (reg.active) {
          reg.active.postMessage({
            type: 'SHOW_PLANNER_NOTIFICATION',
            title,
            body,
            noteId: note.id,
            silent,
            stealthHidden: true,
            url: '/#/ke-hoach-ngay?tab=notes&quick_note=1'
          });
          return true;
        }
      }
      new Notification(title, {
        body,
        icon: '/icons/icon-192.png',
        badge: '/icons/icon-96.png',
        tag: `note-hidden-${note.id}`,
        silent
      });
      return true;
    } catch {}
  }
  return false;
}
