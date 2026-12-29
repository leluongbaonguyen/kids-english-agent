/**
 * systemNotificationHub.js — Ultra-Detailed Live Web Notification Center Engine (v130)
 *
 * Captures & surfaces EVERY important real-time event across the entire academy:
 *  - 📝 Homework assigned, graded, submitted, overdue or pending daily assignments
 *  - 🔄 Live Web & System changes: Cloudflare new build ready, Admin config/announcement/theme/module edits,
 *        Subscription tier unlocks, Community Chat broadcasts
 *  - 💖 Parent & Teacher 3-Actor realtime sync alerts (praise, time controls, progress reports)
 *  - 📅 Daily Planner schedule replacement & hidden background reminders
 *  - 🏆 Achievements & milestones
 *
 * Features:
 *  - Strict per-account localStorage isolation (max 80 entries ring buffer)
 *  - Zero duplicate spam (rolling fingerprint deduplication)
 *  - Cross-tab live sync via BroadcastChannel + window CustomEvents
 *  - Auto-suppresses floating live banners during Fullscreen Games, Exam DND & Child Lock
 *  - Optional gentle audio chime + OS Desktop/Mobile Web Notification bridge
 */

const ROLE_SYNC_WINDOW_EVENT = 'kids-role-realtime-sync';
const LIVE_CONFIG_EVENT = 'kids-live-config-updated';
const APP_UPDATE_EVENT = 'kids-app-update-state';

export const NOTIF_HUB_EVENT = 'kids-system-notif-hub-updated';
export const NOTIF_LIVE_BANNER_EVENT = 'kids-system-notif-live-banner';
export const OPEN_NOTIF_CENTER_EVENT = 'kids-open-system-notif-center';
export const HOMEWORK_SUMMARY_SYNC_EVENT = 'kids-homework-summary-sync';

const STORAGE_PREFIX = 'kids_web_notif_hub_v130_';
const PREFS_KEY = 'kids_web_notif_prefs_v130';
const CHANNEL_NAME = 'kids_web_notif_hub_v130_bc';
const MAX_ITEMS = 80;
const DEDUP_WINDOW_MS = 120000;

export const NOTIF_CATEGORIES = Object.freeze([
  { id: 'all', label: 'Tất cả', emoji: '🔔' },
  { id: 'homework', label: 'Bài tập & Điểm', emoji: '📝' },
  { id: 'system', label: 'Thay đổi Web', emoji: '🔄' },
  { id: 'family', label: 'GV & Phụ huynh', emoji: '💖' },
  { id: 'schedule', label: 'Lịch & Note', emoji: '📅' },
  { id: 'achievement', label: 'Thành tích', emoji: '🏆' }
]);

const DEFAULT_PREFS = Object.freeze({
  soundEnabled: true,
  osPushEnabled: false,
  liveBannerEnabled: true
});

let cachedAccountSlug = null;
let cachedItems = [];
let cachedPrefs = null;
let broadcastChannel = null;
let collectorsInstalled = false;
let lastObservedConfigSnap = null;
let lastObservedUpdateBuild = '';
const recentFingerprints = new Map();

function hasWindow() {
  return typeof window !== 'undefined';
}

function getActiveAccountSlug() {
  if (!hasWindow()) return 'guest';
  try {
    const raw = localStorage.getItem('v5_user_info');
    if (raw) {
      const parsed = JSON.parse(raw);
      const id = String(parsed?.id || parsed?.username || parsed?.email || '').trim().toLowerCase();
      if (id) return id.replace(/[^a-z0-9_-]/g, '_').slice(0, 48);
    }
    const acct = localStorage.getItem('kids_current_account_id_v14');
    if (acct) return String(acct).trim().toLowerCase().replace(/[^a-z0-9_-]/g, '_').slice(0, 48);
  } catch {}
  return 'guest';
}

function getStorageKey() {
  return `${STORAGE_PREFIX}${getActiveAccountSlug()}`;
}

function loadItemsForCurrentAccount() {
  if (!hasWindow()) return [];
  const slug = getActiveAccountSlug();
  if (cachedAccountSlug === slug && Array.isArray(cachedItems)) {
    return cachedItems;
  }
  cachedAccountSlug = slug;
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${slug}`);
    const parsed = raw ? JSON.parse(raw) : [];
    cachedItems = Array.isArray(parsed) ? parsed.slice(0, MAX_ITEMS) : [];
  } catch {
    cachedItems = [];
  }
  return cachedItems;
}

function persistItems(items) {
  cachedItems = Array.isArray(items) ? items.slice(0, MAX_ITEMS) : [];
  if (!hasWindow()) return;
  try {
    localStorage.setItem(getStorageKey(), JSON.stringify(cachedItems));
  } catch {}
}

export function getNotificationPrefs() {
  if (cachedPrefs) return { ...cachedPrefs };
  if (!hasWindow()) return { ...DEFAULT_PREFS };
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    cachedPrefs = {
      soundEnabled: parsed.soundEnabled !== false,
      osPushEnabled: Boolean(parsed.osPushEnabled),
      liveBannerEnabled: parsed.liveBannerEnabled !== false
    };
  } catch {
    cachedPrefs = { ...DEFAULT_PREFS };
  }
  return { ...cachedPrefs };
}

export function updateNotificationPrefs(patch = {}) {
  const next = { ...getNotificationPrefs(), ...(patch || {}) };
  cachedPrefs = next;
  if (hasWindow()) {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(next));
    } catch {}
  }
  emitHubState();
  return { ...next };
}

export function isNotificationPopupSuppressed() {
  if (typeof document === 'undefined') return false;
  const ds = document.documentElement?.dataset;
  if (ds?.gameFullscreen === 'true' || ds?.examDnd === 'true') return true;
  try {
    if (localStorage.getItem('kids_child_lock_active') === 'true') return true;
  } catch {}
  return false;
}

function playGentleNotifChime() {
  if (!hasWindow() || isNotificationPopupSuppressed()) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const notes = [659.25, 880]; // E5 -> A5 bright warm kawaii chime
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.085);
      gain.gain.setValueAtTime(0.001, now + idx * 0.085);
      gain.gain.exponentialRampToValueAtTime(0.065, now + idx * 0.085 + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + idx * 0.085 + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.085);
      osc.stop(now + idx * 0.085 + 0.26);
    });
    setTimeout(() => {
      try { ctx.close(); } catch {}
    }, 520);
  } catch {}
}

function sendOsWebNotification(item) {
  if (!hasWindow() || isNotificationPopupSuppressed()) return;
  const prefs = getNotificationPrefs();
  if (!prefs.osPushEnabled) return;
  try {
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      const n = new Notification(item.title, {
        body: item.detail || 'Mở Kids Academy Pro để xem chi tiết.',
        tag: item.fingerprint || item.id,
        silent: !prefs.soundEnabled
      });
      n.onclick = () => {
        try { window.focus(); } catch {}
        openSystemNotificationCenter(item.category || 'all');
      };
    }
  } catch {}
}

function ensureChannel() {
  if (broadcastChannel || !hasWindow() || typeof window.BroadcastChannel === 'undefined') {
    return broadcastChannel;
  }
  try {
    broadcastChannel = new BroadcastChannel(CHANNEL_NAME);
    broadcastChannel.onmessage = (ev) => {
      const msg = ev?.data;
      if (msg?.type === 'notif_sync' && msg.accountSlug === getActiveAccountSlug()) {
        cachedAccountSlug = null;
        loadItemsForCurrentAccount();
        emitHubState({ skipChannel: true });
      }
    };
  } catch {}
  return broadcastChannel;
}

export function getNotificationHubState() {
  const items = loadItemsForCurrentAccount();
  const byCategory = {
    all: 0,
    homework: 0,
    system: 0,
    family: 0,
    schedule: 0,
    achievement: 0
  };
  for (const item of items) {
    if (!item.read) {
      byCategory.all += 1;
      if (Object.prototype.hasOwnProperty.call(byCategory, item.category)) {
        byCategory[item.category] += 1;
      }
    }
  }
  return {
    items: items.slice(),
    unreadCount: byCategory.all,
    byCategory,
    prefs: getNotificationPrefs()
  };
}

function emitHubState({ skipChannel = false } = {}) {
  if (!hasWindow()) return;
  const snap = getNotificationHubState();
  try {
    window.dispatchEvent(new CustomEvent(NOTIF_HUB_EVENT, { detail: snap }));
  } catch {}
  if (!skipChannel) {
    const ch = ensureChannel();
    if (ch) {
      try {
        ch.postMessage({ type: 'notif_sync', accountSlug: getActiveAccountSlug(), ts: Date.now() });
      } catch {}
    }
  }
}

export function openSystemNotificationCenter(category = 'all') {
  if (!hasWindow()) return;
  window.dispatchEvent(new CustomEvent(OPEN_NOTIF_CENTER_EVENT, { detail: { category } }));
}

export function subscribeNotificationHub(listener) {
  if (!hasWindow() || typeof listener !== 'function') return () => {};
  ensureChannel();
  const handler = (ev) => listener(ev?.detail || getNotificationHubState());
  window.addEventListener(NOTIF_HUB_EVENT, handler);
  return () => window.removeEventListener(NOTIF_HUB_EVENT, handler);
}

export function subscribeLiveNotificationBanner(listener) {
  if (!hasWindow() || typeof listener !== 'function') return () => {};
  const handler = (ev) => {
    if (ev?.detail) listener(ev.detail);
  };
  window.addEventListener(NOTIF_LIVE_BANNER_EVENT, handler);
  return () => window.removeEventListener(NOTIF_LIVE_BANNER_EVENT, handler);
}

export function normalizeNotificationEntry(raw = {}) {
  const validCat = NOTIF_CATEGORIES.some((c) => c.id === raw.category && c.id !== 'all')
    ? raw.category
    : 'system';
  const priority = ['high', 'normal', 'info'].includes(raw.priority) ? raw.priority : 'normal';
  const createdAt = Number(raw.createdAt) || Date.now();
  const title = String(raw.title || 'Thông báo mới từ Kids Academy Pro').trim().slice(0, 140);
  const detail = String(raw.detail || '').trim().slice(0, 360);
  const badge = String(raw.badge || 'MỚI').trim().slice(0, 28);
  const actorRole = String(raw.actorRole || 'system').trim().toLowerCase();
  const actorName = String(raw.actorName || '').trim().slice(0, 64);
  const metaItems = Array.isArray(raw.metaItems)
    ? raw.metaItems
        .filter((m) => m && m.label && m.value !== undefined && m.value !== '')
        .slice(0, 5)
        .map((m) => ({ label: String(m.label).slice(0, 28), value: String(m.value).slice(0, 64) }))
    : [];
  const action =
    raw.action && typeof raw.action === 'object' && raw.action.kind
      ? {
          kind: String(raw.action.kind),
          target: String(raw.action.target || ''),
          label: String(raw.action.label || 'Xem chi tiết →').slice(0, 42)
        }
      : null;

  return {
    id: String(raw.id || `ntf_${createdAt}_${Math.random().toString(36).slice(2, 7)}`),
    fingerprint: String(raw.fingerprint || `${validCat}:${title}:${detail.slice(0, 48)}`),
    category: validCat,
    priority,
    badge,
    title,
    detail,
    actorRole,
    actorName,
    metaItems,
    action,
    createdAt,
    read: Boolean(raw.read)
  };
}

export function pushSystemNotification(raw = {}, { silentBanner = false, dedupMs = DEDUP_WINDOW_MS } = {}) {
  const entry = normalizeNotificationEntry(raw);
  const now = Date.now();

  const lastAt = recentFingerprints.get(entry.fingerprint) || 0;
  if (dedupMs > 0 && now - lastAt < dedupMs) {
    return null;
  }
  recentFingerprints.set(entry.fingerprint, now);
  if (recentFingerprints.size > 200) {
    const oldestKey = recentFingerprints.keys().next().value;
    if (oldestKey) recentFingerprints.delete(oldestKey);
  }

  const current = loadItemsForCurrentAccount();
  // Also guard against persisted identical fingerprint inside dedupMs across page reloads
  if (
    dedupMs > 0 &&
    current.some((it) => it.fingerprint === entry.fingerprint && now - (Number(it.createdAt) || 0) < dedupMs)
  ) {
    return null;
  }

  const next = [entry, ...current].slice(0, MAX_ITEMS);
  persistItems(next);
  emitHubState();

  const prefs = getNotificationPrefs();
  if (!silentBanner && prefs.liveBannerEnabled && !isNotificationPopupSuppressed() && hasWindow()) {
    try {
      window.dispatchEvent(new CustomEvent(NOTIF_LIVE_BANNER_EVENT, { detail: entry }));
    } catch {}
    if (prefs.soundEnabled && entry.priority !== 'info') {
      playGentleNotifChime();
    }
    if (entry.priority === 'high') {
      sendOsWebNotification(entry);
    }
  }

  return entry;
}

export function markNotificationRead(id) {
  const items = loadItemsForCurrentAccount();
  let changed = false;
  const next = items.map((it) => {
    if (it.id === id && !it.read) {
      changed = true;
      return { ...it, read: true };
    }
    return it;
  });
  if (changed) {
    persistItems(next);
    emitHubState();
  }
}

export function markAllNotificationsRead(category = 'all') {
  const items = loadItemsForCurrentAccount();
  let changed = false;
  const next = items.map((it) => {
    if (!it.read && (category === 'all' || it.category === category)) {
      changed = true;
      return { ...it, read: true };
    }
    return it;
  });
  if (changed) {
    persistItems(next);
    emitHubState();
  }
}

export function deleteNotification(id) {
  const items = loadItemsForCurrentAccount();
  const next = items.filter((it) => it.id !== id);
  if (next.length !== items.length) {
    persistItems(next);
    emitHubState();
  }
}

export function clearReadNotifications() {
  const items = loadItemsForCurrentAccount();
  const next = items.filter((it) => !it.read);
  if (next.length !== items.length) {
    persistItems(next);
    emitHubState();
  }
}

export function formatRelativeNotificationTime(ts) {
  const diffSec = Math.max(0, Math.floor((Date.now() - (Number(ts) || Date.now())) / 1000));
  if (diffSec < 45) return 'Vừa xong';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)} phút trước`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)} giờ trước`;
  return `${Math.floor(diffSec / 86400)} ngày trước`;
}

export function formatExactNotificationTime(ts) {
  try {
    const d = new Date(Number(ts) || Date.now());
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const mo = String(d.getMonth() + 1).padStart(2, '0');
    return `${hh}:${mm} · ${dd}/${mo}`;
  } catch {
    return '';
  }
}

export function detectLiveConfigChanges(prevSnap, nextSnap) {
  if (!prevSnap || !nextSnap) return [];
  const prevCfg = prevSnap.systemConfig || {};
  const nextCfg = nextSnap.systemConfig || {};
  const changes = [];

  if (
    String(nextCfg.announcementText || '').trim() &&
    String(nextCfg.announcementText || '').trim() !== String(prevCfg.announcementText || '').trim()
  ) {
    changes.push({
      key: 'announcement',
      badge: 'THÔNG BÁO MỚI',
      priority: 'high',
      title: '📢 Admin vừa phát Thông Báo Mới toàn hệ thống',
      detail: String(nextCfg.announcementText).trim().slice(0, 260),
      metaItems: [{ label: 'Nguồn', value: 'Quản trị viên · Live' }],
      action: { kind: 'open_chat', target: nextCfg.announcementChatChannel || 'general', label: 'Mở Chat Chung →' }
    });
  }

  if (prevCfg.uiThemeMode && nextCfg.uiThemeMode && prevCfg.uiThemeMode !== nextCfg.uiThemeMode) {
    changes.push({
      key: 'theme',
      badge: 'GIAO DIỆN',
      priority: 'normal',
      title: '🎨 Giao diện hệ thống vừa được cập nhật',
      detail: `Chủ đề hiển thị đã chuyển sang chế độ ${nextCfg.uiThemeMode === 'daylight' ? 'Ánh Sáng Ban Ngày' : 'Vũ Trụ Tân Xuân'}.`,
      metaItems: [{ label: 'Chế độ', value: nextCfg.uiThemeMode === 'daylight' ? 'Daylight' : 'Cosmic' }]
    });
  }

  if (prevCfg.kawaiiBackdropId && nextCfg.kawaiiBackdropId && prevCfg.kawaiiBackdropId !== nextCfg.kawaiiBackdropId) {
    changes.push({
      key: 'backdrop',
      badge: 'HÌNH NỀN',
      priority: 'info',
      title: '🖼️ Hình nền học viện vừa được đổi mới',
      detail: `Nền toàn hệ thống vừa cập nhật sang mẫu "${nextCfg.kawaiiBackdropId}".`,
      metaItems: [{ label: 'Mẫu nền', value: nextCfg.kawaiiBackdropId }]
    });
  }

  if (
    prevSnap.arenaConfig &&
    nextSnap.arenaConfig &&
    Boolean(prevSnap.arenaConfig.unlockAllArenaStages) !== Boolean(nextSnap.arenaConfig.unlockAllArenaStages)
  ) {
    const unlocked = Boolean(nextSnap.arenaConfig.unlockAllArenaStages);
    changes.push({
      key: 'arena_unlock',
      badge: 'ĐẤU TRƯỜNG',
      priority: 'high',
      title: unlocked ? '🔓 Đã mở khóa Toàn Bộ 300 Ải & Siêu Game 3D!' : '🔒 Cập nhật quy tắc mở khóa Đấu Trường',
      detail: unlocked
        ? 'Quản trị viên vừa mở khóa toàn bộ 300 ải luyện tập và các game chiến thuật. Vào chinh phục ngay!'
        : 'Chế độ mở ải tuần tự theo tiến độ đã được kích hoạt lại.',
      action: { kind: 'open_tab', target: 'super_arena', label: 'Vào Đấu Trường →' }
    });
  }

  if (Boolean(prevCfg.maintenanceMode) !== Boolean(nextCfg.maintenanceMode)) {
    changes.push({
      key: 'maintenance',
      badge: 'HỆ THỐNG',
      priority: 'high',
      title: nextCfg.maintenanceMode ? '🛠️ Hệ thống sắp bảo trì nâng cấp' : '✅ Hệ thống đã hoàn tất bảo trì',
      detail: String(nextCfg.maintenanceMessage || 'Các phân hệ học tập đã hoạt động bình thường.')
    });
  }

  return changes;
}

export function mapRoleSyncEventToNotification(ev = {}) {
  const kind = String(ev.eventKind || '').toLowerCase();
  const actorName = String(ev.actorName || '').trim();
  const actorRole = String(ev.actorRole || 'system').toLowerCase();
  const payload = ev.payload && typeof ev.payload === 'object' ? ev.payload : {};

  if (kind.includes('homework_assigned') || kind === 'assign_homework') {
    return {
      fingerprint: `role:${ev.eventId || kind}:${payload.homeworkId || payload.title || ''}`,
      category: 'homework',
      priority: 'high',
      badge: 'BÀI TẬP MỚI',
      actorRole: actorRole || 'teacher',
      actorName: actorName || 'Giáo viên',
      title: `📝 Bài tập mới: ${payload.title || 'Bài tập về nhà song ngữ'}`,
      detail: ev.summaryVi || 'Giáo viên vừa giao bộ bài tập mới từ kho 2.000 câu SQLite. Làm ngay để tích sao nhé!',
      metaItems: [
        payload.questionCount ? { label: 'Số câu', value: `${payload.questionCount} câu` } : null,
        payload.dueDate ? { label: 'Hạn nộp', value: payload.dueDate } : null,
        payload.level ? { label: 'Cấp độ', value: payload.level } : null
      ].filter(Boolean),
      action: { kind: 'open_homework', target: String(payload.homeworkId || ''), label: 'Làm bài tập ngay →' }
    };
  }

  if (kind.includes('homework_graded') || kind === 'grade_homework') {
    return {
      fingerprint: `role:${ev.eventId || kind}:${payload.homeworkId || ''}`,
      category: 'homework',
      priority: 'high',
      badge: 'ĐÃ CHẤM ĐIỂM',
      actorRole: actorRole || 'teacher',
      actorName: actorName || 'Giáo viên',
      title: `⭐ Giáo viên đã chấm bài: ${payload.title || 'Bài tập về nhà'}`,
      detail: ev.summaryVi || (payload.feedback ? `Nhận xét: ${payload.feedback}` : 'Xem điểm số, nhận xét chi tiết và lời giải ngay!'),
      metaItems: [
        payload.score != null ? { label: 'Điểm số', value: `${payload.score}/100` } : null,
        payload.grade ? { label: 'Xếp loại', value: payload.grade } : null
      ].filter(Boolean),
      action: { kind: 'open_homework', target: String(payload.homeworkId || ''), label: 'Xem điểm & nhận xét →' }
    };
  }

  if (kind.includes('homework_submitted')) {
    return {
      fingerprint: `role:${ev.eventId || kind}:${payload.homeworkId || ''}`,
      category: 'homework',
      priority: 'normal',
      badge: 'ĐÃ NỘP BÀI',
      actorRole: actorRole || 'student',
      actorName: actorName || 'Học viên',
      title: `✅ ${actorName || 'Học viên'} vừa nộp bài tập`,
      detail: ev.summaryVi || `Bài "${payload.title || 'Bài tập về nhà'}" đã được nộp và đồng bộ tức thì.`,
      metaItems: [
        payload.score != null ? { label: 'Điểm tự chấm', value: `${payload.score}%` } : null
      ].filter(Boolean),
      action: { kind: 'open_homework', target: String(payload.homeworkId || ''), label: 'Mở bài tập →' }
    };
  }

  if (kind.includes('praise') || kind.includes('parent') || kind.includes('report') || kind.includes('control')) {
    return {
      fingerprint: `role:${ev.eventId || kind}:${Date.now()}`,
      category: 'family',
      priority: 'high',
      badge: actorRole === 'parent' ? 'PHỤ HUYNH' : 'GIÁO VIÊN',
      actorRole,
      actorName: actorName || (actorRole === 'parent' ? 'Phụ huynh' : 'Giáo viên'),
      title: kind.includes('praise')
        ? `💖 Lời khen từ ${actorName || 'Phụ huynh'}!`
        : kind.includes('report')
          ? `📊 Báo cáo học tập mới từ ${actorName || 'Giáo viên'}`
          : `👨‍👩‍👧 Cập nhật đồng hành học tập`,
      detail: ev.summaryVi || 'Dữ liệu giữa Học viên – Giáo viên – Phụ huynh vừa được đồng bộ tức thì.',
      action: { kind: 'open_tab', target: 'home', label: 'Xem chi tiết →' }
    };
  }

  return {
    fingerprint: `role:${ev.eventId || kind}`,
    category: 'family',
    priority: 'normal',
    badge: 'ĐỒNG BỘ 3 TÁC NHÂN',
    actorRole,
    actorName: actorName || 'Hệ thống',
    title: '⚡ Cập nhật đồng bộ thời gian thực',
    detail: ev.summaryVi || 'Dữ liệu học tập vừa được đồng bộ tức thì trên tất cả thiết bị.'
  };
}

export function sendTestSystemNotification() {
  return pushSystemNotification(
    {
      fingerprint: `test_${Date.now()}`,
      category: 'system',
      priority: 'high',
      badge: 'KIỂM TRA LIVE',
      actorRole: 'system',
      actorName: 'Kids Academy Pro',
      title: '🔔 Hệ thống Thông Báo Siêu Chi Tiết đang hoạt động 100%!',
      detail: 'Mọi bài tập mới từ Giáo viên, điểm chấm, thay đổi cấu hình Web, lịch học mới & bản cập nhật sẽ báo tức thì tại đây (và tự im lặng khi vào Game toàn màn hình hoặc Phòng Thi!).',
      metaItems: [
        { label: 'Trạng thái', value: 'Realtime WebSocket' },
        { label: 'Chống làm phiền', value: 'Tự bật khi chơi Full / Thi' }
      ],
      action: { kind: 'open_homework', target: '', label: 'Mở Bài Tập Về Nhà →' }
    },
    { dedupMs: 0 }
  );
}

export function installSystemNotificationCollectors() {
  if (!hasWindow() || collectorsInstalled) return () => {};
  collectorsInstalled = true;
  ensureChannel();

  try {
    const rawCfg = localStorage.getItem('kids_live_bootstrap_cache_v9');
    if (rawCfg) lastObservedConfigSnap = JSON.parse(rawCfg);
  } catch {}

  // 1. 3-Actor Realtime Sync Events (Homework assigned/graded/submitted, Parent praise/controls, Teacher reports)
  const onRoleSync = (e) => {
    const ev = e?.detail;
    if (!ev || ev.type !== 'role_sync_event') return;
    const mapped = mapRoleSyncEventToNotification(ev);
    if (mapped) pushSystemNotification(mapped);
  };

  // 2. Live System Config & Admin Broadcast Changes (Diff-only, zero boot spam!)
  const onLiveConfig = (e) => {
    const nextSnap = e?.detail;
    if (!nextSnap) return;
    if (lastObservedConfigSnap) {
      const diffs = detectLiveConfigChanges(lastObservedConfigSnap, nextSnap);
      for (const d of diffs) {
        pushSystemNotification({
          fingerprint: `cfg_${d.key}_${nextSnap.revision || Date.now()}`,
          category: 'system',
          priority: d.priority,
          badge: d.badge,
          actorRole: 'admin',
          actorName: 'Quản trị viên',
          title: d.title,
          detail: d.detail,
          metaItems: d.metaItems || [],
          action: d.action || null
        });
      }
    }
    lastObservedConfigSnap = nextSnap;
  };

  // 3. New Cloudflare Production App Update Detected
  const onAppUpdate = (e) => {
    const st = e?.detail;
    if (!st?.hasUpdate) return;
    const buildId = String(st.latestBuildId || st.appVersion || 'new');
    if (buildId === lastObservedUpdateBuild) return;
    lastObservedUpdateBuild = buildId;
    const notesText = Array.isArray(st.latestNotes) && st.latestNotes.length > 0
      ? st.latestNotes.slice(0, 2).join(' · ')
      : 'Phiên bản mới đã sẵn sàng với nâng cấp tốc độ, giao diện & dữ liệu học tập mới nhất.';
    pushSystemNotification(
      {
        fingerprint: `app_update_${buildId}`,
        category: 'system',
        priority: 'high',
        badge: 'CẬP NHẬT WEB',
        actorRole: 'system',
        actorName: 'Hệ thống',
        title: '🚀 Có Phiên Bản Web Mới Sẵn Sàng Cập Nhật!',
        detail: notesText,
        metaItems: [
          { label: 'Bản mới', value: buildId.slice(0, 18) },
          { label: 'Nền tảng', value: st.platform || 'Web' }
        ],
        action: { kind: 'open_update', target: buildId, label: 'Cập nhật ngay →' }
      },
      { dedupMs: 600000 }
    );
  };

  // 4. Subscription Tier Unlocked / Upgraded via Admin or VietQR
  const onSubPush = (e) => {
    const d = e?.detail || {};
    const tierName = d.tierLabel || d.tier || 'Gói Nâng Cao';
    pushSystemNotification({
      fingerprint: `sub_${d.tier || ''}_${d.updatedAt || Date.now()}`,
      category: 'system',
      priority: 'high',
      badge: 'MỞ KHÓA GÓI',
      actorRole: 'admin',
      actorName: 'Hệ thống Gói Học',
      title: `👑 Gói học đã được cập nhật: ${tierName}`,
      detail: d.message || 'Quyền truy cập khóa học, bộ đề thi và tính năng nâng cao của bạn vừa được kích hoạt tức thì!',
      action: { kind: 'open_upgrade', target: String(d.tier || ''), label: 'Xem quyền lợi gói →' }
    });
  };

  // 5. Daily Planner Schedule Replaced (Old Schedule Auto-Cleaned)
  const onScheduleReplaced = (e) => {
    const d = e?.detail || {};
    const count = Number(d.itemCount || d.count || 0);
    pushSystemNotification({
      fingerprint: `planner_replaced_${d.dateKey || ''}_${count}_${Math.floor(Date.now() / 15000)}`,
      category: 'schedule',
      priority: 'normal',
      badge: 'LỊCH HỌC MỚI',
      actorRole: 'system',
      actorName: 'Kế Hoạch Hàng Ngày',
      title: '📅 Đã cập nhật Lịch Học Mới & tự xóa lịch cũ',
      detail: count > 0
        ? `Lịch cũ đã được dọn sạch hoàn toàn trên mọi thiết bị. Đang áp dụng ${count} khung giờ mới.`
        : 'Kế hoạch học tập mới đã được đồng bộ và thay thế lịch cũ trên toàn bộ thiết bị.',
      metaItems: [
        d.dateKey ? { label: 'Ngày áp dụng', value: d.dateKey } : null,
        count > 0 ? { label: 'Số khung giờ', value: `${count} mục` } : null
      ].filter(Boolean),
      action: { kind: 'open_tab', target: 'daily_planner', label: 'Xem Kế Hoạch →' }
    });
  };

  // 6. Pending / Overdue / Graded Homework Summary Sync (from DailyHomeworkReminderBanner)
  const onHomeworkSummary = (e) => {
    const { summary, nextItem } = e?.detail || {};
    if (!summary) return;
    const pending = Number(summary.pendingCount || 0);
    const overdue = Number(summary.overdueCount || 0);
    const graded = Number(summary.gradedCount || 0);
    const dayKey = new Date().toISOString().slice(0, 10);

    if (overdue > 0) {
      pushSystemNotification(
        {
          fingerprint: `hw_overdue_${dayKey}_${overdue}_${nextItem?.id || ''}`,
          category: 'homework',
          priority: 'high',
          badge: 'QUÁ HẠN',
          actorRole: 'teacher',
          actorName: 'Nhắc Bài Tập',
          title: `⏰ Bạn có ${overdue} bài tập về nhà đã quá hạn!`,
          detail: nextItem?.title
            ? `Bài ưu tiên: "${nextItem.title}"${nextItem.dueDate ? ` (Hạn ${nextItem.dueDate})` : ''}. Hoàn thành sớm để gửi Giáo viên chấm nhé!`
            : 'Hãy mở Xưởng Bài Tập Về Nhà để hoàn thành và nộp bài ngay.',
          metaItems: [
            { label: 'Quá hạn', value: `${overdue} bài` },
            { label: 'Chưa nộp', value: `${pending} bài` }
          ],
          action: { kind: 'open_homework', target: String(nextItem?.id || ''), label: 'Làm ngay →' }
        },
        { dedupMs: 4 * 3600 * 1000 }
      );
    } else if (pending > 0) {
      pushSystemNotification(
        {
          fingerprint: `hw_pending_${dayKey}_${pending}_${nextItem?.id || ''}`,
          category: 'homework',
          priority: 'normal',
          badge: 'BÀI TẬP HÔM NAY',
          actorRole: 'teacher',
          actorName: 'Nhắc Bài Tập',
          title: `📝 Bạn có ${pending} bài tập chưa hoàn thành`,
          detail: nextItem?.title
            ? `Tiếp theo: "${nextItem.title}"${nextItem.dueDate ? ` · Hạn ${nextItem.dueDate}` : ''}.`
            : 'Mở kho 2.000 bài tập SQLite để luyện tập và gửi Giáo viên chấm điểm.',
          metaItems: [
            { label: 'Chưa nộp', value: `${pending} bài` },
            graded > 0 ? { label: 'Đã chấm', value: `${graded} bài` } : null
          ].filter(Boolean),
          action: { kind: 'open_homework', target: String(nextItem?.id || ''), label: 'Mở bài tập →' }
        },
        { silentBanner: true, dedupMs: 4 * 3600 * 1000 }
      );
    }
  };

  // 7. Admin / Important Community Chat Broadcast
  const onCommunityChat = (e) => {
    const d = e?.detail || {};
    if (d.action !== 'new_message') return;
    if (!d.isAnnouncement && !d.isAdmin && !d.mentioned) return;
    pushSystemNotification({
      fingerprint: `chat_${d.id || d.ts || Date.now()}`,
      category: 'system',
      priority: d.isAnnouncement ? 'high' : 'normal',
      badge: 'CHAT CHUNG',
      actorRole: d.isAdmin ? 'admin' : 'system',
      actorName: d.senderName || 'Chat Chung',
      title: `💬 Tin mới từ ${d.senderName || 'Kênh Chat Chung'}`,
      detail: String(d.text || 'Có tin nhắn quan trọng mới trong Kênh Chat Chung toàn hệ thống.').slice(0, 220),
      action: { kind: 'open_chat', target: d.channel || 'general', label: 'Mở Chat Chung →' }
    });
  };

  // 8. Hidden Reminder Fired (listens to both HIDDEN_REMINDER_EVENT and legacy fired event)
  const onHiddenReminderUpdated = (e) => {
    const latest = e?.detail?.latest || e?.detail || {};
    if (!latest?.title) return;
    pushSystemNotification(
      {
        fingerprint: `hrem_${latest.id || latest.title}_${Math.floor(Date.now() / 60000)}`,
        category: 'schedule',
        priority: 'normal',
        badge: latest.kind === 'note' ? 'NHẮC NOTE' : 'NHẮC LỊCH',
        actorRole: 'system',
        actorName: 'Nhắc Nhở Ẩn',
        title: `⏰ Đến giờ: ${latest.title}`,
        detail: latest.body || latest.note || 'Đã tới khung giờ trong Kế hoạch học tập của bạn.',
        metaItems: latest.timeSlot || latest.time ? [{ label: 'Khung giờ', value: latest.timeSlot || latest.time }] : [],
        action:
          latest.kind === 'note'
            ? { kind: 'open_note', target: String(latest.id || ''), label: 'Mở Note Nhanh →' }
            : { kind: 'open_tab', target: 'daily_planner', label: 'Mở Kế Hoạch →' }
      },
      { silentBanner: true }
    );
  };

  const onStorageSync = (e) => {
    if (e.key === getStorageKey()) {
      cachedAccountSlug = null;
      loadItemsForCurrentAccount();
      emitHubState({ skipChannel: true });
    }
  };

  window.addEventListener(ROLE_SYNC_WINDOW_EVENT, onRoleSync);
  window.addEventListener(LIVE_CONFIG_EVENT, onLiveConfig);
  window.addEventListener(APP_UPDATE_EVENT, onAppUpdate);
  window.addEventListener('kids-subscription-ws-push', onSubPush);
  window.addEventListener('kids-planner-schedule-replaced', onScheduleReplaced);
  window.addEventListener(HOMEWORK_SUMMARY_SYNC_EVENT, onHomeworkSummary);
  window.addEventListener('kids-community-chat-event', onCommunityChat);
  window.addEventListener('kids-hidden-reminder-updated', onHiddenReminderUpdated);
  window.addEventListener('kids-hidden-reminder-fired', onHiddenReminderUpdated);
  window.addEventListener('storage', onStorageSync);

  return () => {
    collectorsInstalled = false;
    window.removeEventListener(ROLE_SYNC_WINDOW_EVENT, onRoleSync);
    window.removeEventListener(LIVE_CONFIG_EVENT, onLiveConfig);
    window.removeEventListener(APP_UPDATE_EVENT, onAppUpdate);
    window.removeEventListener('kids-subscription-ws-push', onSubPush);
    window.removeEventListener('kids-planner-schedule-replaced', onScheduleReplaced);
    window.removeEventListener(HOMEWORK_SUMMARY_SYNC_EVENT, onHomeworkSummary);
    window.removeEventListener('kids-community-chat-event', onCommunityChat);
    window.removeEventListener('kids-hidden-reminder-updated', onHiddenReminderUpdated);
    window.removeEventListener('kids-hidden-reminder-fired', onHiddenReminderUpdated);
    window.removeEventListener('storage', onStorageSync);
  };
}
