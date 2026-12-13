/**
 * accountSessionEngine.js — V14.0 Per-Account Isolated Vault, Attendance Ledger
 * & Auto-Return-to-Intro Lifecycle Engine (3-Minute Away Timeout + Background Kill)
 *
 * Guarantees:
 * 1. Every account (Admin, Parent, Minh Anh, or any newly registered student) has
 *    100% isolated persistent storage for important actions, progress, scroll position,
 *    Daily Planner items, writing mastery, AI chat, and Daily Attendance check-ins.
 * 2. Automatic return to Intro Screen (#/gioi-thieu) whenever:
 *    - The user leaves/exits the system for >= 3 minutes (180,000 ms), OR
 *    - The app/tab is killed from background ("tắt chạy nền") / closed and reopened.
 * 3. Normal in-tab reload (F5) or quick app switch (< 3 min) stays seamlessly in place.
 * 4. Every important action & attendance record is flushed to localStorage + IndexedDB
 *    BEFORE returning to Intro or switching accounts — zero data loss ever.
 */

import {
  snapshotAllLocalStorageToVault,
  safeLocalGet,
  safeLocalSet,
  emitVaultEvent,
  VAULT_ACTIONS_KEY,
  VAULT_UI_PREFIX
} from './userStateVault.js';
import {
  PROGRESS_KEYS,
  PROGRESS_UPDATED_EVENT,
  emitProgressUpdated
} from './learningProgressHub.js';

export const AWAY_RETURN_TIMEOUT_MS = 3 * 60 * 1000; // 3 phút (180.000 ms)
export const ACCOUNT_SWITCHED_EVENT = 'kids-account-switched';
export const ATTENDANCE_UPDATED_EVENT = 'kids-attendance-updated';
export const LIFECYCLE_RETURN_EVENT = 'kids-auto-return-intro';

const TAB_SESSION_ALIVE_KEY = 'kids_live_tab_session_v14';
const CURRENT_ACCOUNT_KEY = 'kids_current_account_id_v14';
const ACCOUNT_REGISTRY_KEY = 'kids_account_registry_v14';
const LIFECYCLE_STATE_KEY = 'kids_lifecycle_state_v14';
const PARTITION_PREFIX = 'kids_acct_partition_v14::';
const ATTENDANCE_PREFIX = 'kids_acct_attendance_v14::';

/**
 * All working-set keys that belong strictly to an individual account.
 * On account switch, these keys are snapshotted into the outgoing account's
 * isolated partition and hot-swapped with the incoming account's partition.
 */
export const ACCOUNT_SCOPED_KEYS = [
  PROGRESS_KEYS.STARS,
  PROGRESS_KEYS.EN_MASTERED,
  PROGRESS_KEYS.ZH_MASTERED,
  PROGRESS_KEYS.STREAK,
  PROGRESS_KEYS.HSK30_LESSONS,
  PROGRESS_KEYS.HSK_EXAMS,
  PROGRESS_KEYS.CHINA_CHECKLIST,
  PROGRESS_KEYS.PREP_CHALLENGES,
  PROGRESS_KEYS.MEMORY_CAMPAIGN,
  PROGRESS_KEYS.MEMORY_SCORES,
  PROGRESS_KEYS.ZH_FLIP_STATS,
  'zh_flip_hard_words_v1',
  PROGRESS_KEYS.REWARD_LOG,
  PROGRESS_KEYS.DAILY_QUESTS,
  'kids_last_active_tab',
  VAULT_ACTIONS_KEY,
  'kids_vault_scroll_map_v1',
  'kids_zh_writing_mastery_v1',
  'kids_ai_copilot_history_v1',
  'kids_user_profile_data',
  'kids_user_custom_fields',
  'kids_daily_planner_items_v12',
  'kids_daily_planner_settings_v12',
  'kids_daily_planner_water_v12',
  'kids_srs_state_v1'
];

const hasWindow = () => typeof window !== 'undefined';

function getTodayDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getOffsetDateKey(daysDelta) {
  const d = new Date();
  d.setDate(d.getDate() + daysDelta);
  return getTodayDateKey(d);
}

function detectDeviceLabel() {
  if (typeof navigator === 'undefined') return 'Web';
  const ua = navigator.userAgent || '';
  const isStandalone =
    window.matchMedia?.('(display-mode: standalone)').matches ||
    window.navigator?.standalone === true;
  if (/iPhone|iPad|iPod/i.test(ua)) return isStandalone ? 'iPhone PWA' : 'iPhone Safari';
  if (/Android/i.test(ua)) return isStandalone ? 'Android PWA' : 'Android Web';
  return isStandalone ? 'Desktop PWA' : 'Desktop Web';
}

function sanitizeAccountSlug(raw) {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_.-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 64);
}

/**
 * Resolve a stable, collision-free canonical Account ID for any actor / user object.
 */
export function resolveAccountId(actorId = '', userObj = null) {
  const email = String(userObj?.email || '').trim().toLowerCase();
  const uname = String(userObj?.username || '').trim().toLowerCase();
  const uid = String(userObj?.id || '').trim().toLowerCase();
  const role = String(userObj?.role || '').trim().toLowerCase();
  const rawActor = String(actorId || '').trim().toLowerCase();

  if (
    rawActor === 'bao_nguyen' ||
    email === 'baonguyen@kidsenglish.edu.vn' ||
    uid === 'bao_nguyen' ||
    role === 'admin'
  ) {
    // Allow distinct custom admin accounts if email is custom
    if (email && email !== 'baonguyen@kidsenglish.edu.vn') {
      return `admin_${sanitizeAccountSlug(email)}`;
    }
    return 'bao_nguyen';
  }

  if (
    rawActor === 'parent_user' ||
    email === 'parent@kidsenglish.edu.vn' ||
    uid === 'parent_user' ||
    (role === 'parent' && (!email || email === 'parent@kidsenglish.edu.vn'))
  ) {
    return 'parent_user';
  }

  if (
    rawActor === 'minh_anh' &&
    (!email || email === 'minhanh@kidsenglish.edu.vn') &&
    (!uid || uid === 'minh_anh')
  ) {
    return 'minh_anh';
  }

  if (email === 'minhanh@kidsenglish.edu.vn') return 'minh_anh';

  const customSource = email || uname || uid || rawActor;
  if (customSource) {
    return `acct_${sanitizeAccountSlug(customSource)}`;
  }

  return 'minh_anh';
}

export function getDefaultAccountMeta(accountId, userObj = null) {
  if (accountId === 'bao_nguyen') {
    return {
      accountId,
      displayName: userObj?.displayName || userObj?.name || 'Ba Bảo Nguyên (Admin)',
      email: userObj?.email || 'baonguyen@kidsenglish.edu.vn',
      role: 'admin',
      avatar: '👨‍💼',
      defaultStars: 999
    };
  }
  if (accountId === 'parent_user') {
    return {
      accountId,
      displayName: userObj?.displayName || userObj?.name || 'Phụ Huynh Bé Minh Anh',
      email: userObj?.email || 'parent@kidsenglish.edu.vn',
      role: 'parent',
      avatar: '👨‍👩‍👧',
      defaultStars: 120
    };
  }
  if (accountId === 'minh_anh') {
    return {
      accountId,
      displayName: userObj?.displayName || userObj?.name || 'Bé Nguyễn Ngọc Minh Anh',
      email: userObj?.email || 'minhanh@kidsenglish.edu.vn',
      role: 'student',
      avatar: '👧',
      defaultStars: 120
    };
  }
  return {
    accountId,
    displayName: userObj?.displayName || userObj?.name || userObj?.username || accountId.replace(/^acct_/, ''),
    email: userObj?.email || '',
    role: userObj?.role || 'student',
    avatar: userObj?.role === 'parent' ? '👨‍👩‍👧' : userObj?.role === 'admin' ? '👨‍💼' : '🐣',
    defaultStars: 50
  };
}

export function getCurrentAccountId() {
  if (!hasWindow()) return 'minh_anh';
  try {
    const stored = window.localStorage.getItem(CURRENT_ACCOUNT_KEY);
    if (stored) return stored;
    const actor = window.localStorage.getItem('kids_active_actor') || 'minh_anh';
    const rawUser = window.localStorage.getItem('v5_user_info');
    const userObj = rawUser ? JSON.parse(rawUser) : null;
    const resolved = resolveAccountId(actor, userObj);
    window.localStorage.setItem(CURRENT_ACCOUNT_KEY, resolved);
    return resolved;
  } catch {
    return 'minh_anh';
  }
}

export function getAccountRegistry() {
  const reg = safeLocalGet(ACCOUNT_REGISTRY_KEY, {});
  return reg && typeof reg === 'object' ? reg : {};
}

function updateAccountRegistryEntry(accountId, patch = {}) {
  if (!hasWindow() || !accountId) return null;
  const reg = getAccountRegistry();
  const base = reg[accountId] || getDefaultAccountMeta(accountId);
  const next = {
    ...base,
    ...patch,
    accountId,
    updatedAt: new Date().toISOString()
  };
  reg[accountId] = next;
  safeLocalSet(ACCOUNT_REGISTRY_KEY, reg);
  return next;
}

export function getCurrentAccountInfo() {
  const accountId = getCurrentAccountId();
  const reg = getAccountRegistry();
  if (reg[accountId]) return reg[accountId];
  let userObj = null;
  try {
    const raw = window.localStorage.getItem('v5_user_info');
    if (raw) userObj = JSON.parse(raw);
  } catch {}
  return getDefaultAccountMeta(accountId, userObj);
}

// =========================================================================
// 1. PER-ACCOUNT ISOLATED STATE PARTITION ENGINE
// =========================================================================

function collectWorkingSetSnapshot() {
  const data = {};
  if (!hasWindow()) return data;
  for (const key of ACCOUNT_SCOPED_KEYS) {
    const val = window.localStorage.getItem(key);
    if (val !== null) {
      data[key] = val;
    }
  }
  // Also capture every dynamic UI slice (kids_vault_ui_*)
  for (let i = 0; i < window.localStorage.length; i += 1) {
    const k = window.localStorage.key(i);
    if (k && k.startsWith(VAULT_UI_PREFIX)) {
      const val = window.localStorage.getItem(k);
      if (val !== null) {
        data[k] = val;
      }
    }
  }
  return data;
}

function clearWorkingSetKeys() {
  if (!hasWindow()) return;
  const toRemove = [...ACCOUNT_SCOPED_KEYS];
  for (let i = 0; i < window.localStorage.length; i += 1) {
    const k = window.localStorage.key(i);
    if (k && k.startsWith(VAULT_UI_PREFIX)) {
      toRemove.push(k);
    }
  }
  toRemove.forEach((k) => {
    try {
      window.localStorage.removeItem(k);
    } catch {}
  });
}

/**
 * Save the active working set into the specified account's isolated partition
 * (both localStorage & IndexedDB via safeLocalSet).
 */
export function saveCurrentAccountPartition(targetAccountId = null, extraMeta = {}) {
  if (!hasWindow()) return { accountId: 'minh_anh', keysSaved: 0 };
  const accountId = targetAccountId || getCurrentAccountId();
  const data = collectWorkingSetSnapshot();
  const keysSaved = Object.keys(data).length;
  const partitionKey = `${PARTITION_PREFIX}${accountId}`;

  const payload = {
    accountId,
    savedAt: new Date().toISOString(),
    savedTs: Date.now(),
    keysCount: keysSaved,
    data
  };

  safeLocalSet(partitionKey, payload);

  // Extract fresh summary stats for the Account Registry
  let stars = 0;
  try {
    stars = parseInt(data[PROGRESS_KEYS.STARS] || '0', 10) || 0;
  } catch {}

  let actionsCount = 0;
  try {
    const parsedActions = data[VAULT_ACTIONS_KEY] ? JSON.parse(data[VAULT_ACTIONS_KEY]) : [];
    actionsCount = Array.isArray(parsedActions) ? parsedActions.length : 0;
  } catch {}

  const rawLastTab = data.kids_last_active_tab || window.localStorage.getItem('kids_last_active_tab') || 'home';
  const lastTab = rawLastTab !== 'intro' && rawLastTab !== 'auth' ? rawLastTab : 'home';

  const att = getAccountAttendanceSummary(accountId);
  updateAccountRegistryEntry(accountId, {
    ...extraMeta,
    stars,
    actionsCount,
    keysSaved,
    lastTab,
    lastSavedAt: payload.savedAt,
    streakDays: att.streakDays,
    totalDaysCheckedIn: att.totalDaysCheckedIn,
    todayCheckedIn: att.todayCheckedIn,
    todayFirstCheckInAt: att.todayFirstCheckInAt
  });

  return { accountId, keysSaved, actionsCount, lastTab };
}

/**
 * Ensure the active account has its partition initialized on first V14.0 boot
 * without losing any existing pre-V14.0 data.
 */
export function ensureCurrentAccountInitialized(actorId = null, userObj = null) {
  if (!hasWindow()) return 'minh_anh';
  const resolvedId = actorId || userObj
    ? resolveAccountId(actorId, userObj)
    : getCurrentAccountId();

  try {
    window.localStorage.setItem(CURRENT_ACCOUNT_KEY, resolvedId);
  } catch {}

  const meta = getDefaultAccountMeta(resolvedId, userObj);
  updateAccountRegistryEntry(resolvedId, {
    displayName: meta.displayName,
    email: meta.email,
    role: meta.role,
    avatar: meta.avatar
  });

  const partitionKey = `${PARTITION_PREFIX}${resolvedId}`;
  const existingPartition = safeLocalGet(partitionKey, null);

  if (!existingPartition) {
    // First V14.0 boot: migrate existing working set into this account's partition
    saveCurrentAccountPartition(resolvedId, meta);
  }

  // Ensure attendance ledger exists and migrates legacy streak dates if present
  migrateLegacyStreakIntoAttendance(resolvedId, meta.displayName);

  return resolvedId;
}

/**
 * Hot-swap active working set from outgoing account to incoming account.
 * Zero cross-account contamination; 100% instant isolation.
 */
export function activateAccountPartition(nextActorId, userObj = null) {
  if (!hasWindow()) return { accountId: 'minh_anh', lastTab: 'home', isNewAccount: false };

  const prevAccountId = window.localStorage.getItem(CURRENT_ACCOUNT_KEY);
  const nextAccountId = resolveAccountId(nextActorId, userObj);
  const meta = getDefaultAccountMeta(nextAccountId, userObj);

  // 1. Flush outgoing account's working set cleanly before switching
  if (prevAccountId && prevAccountId !== nextAccountId) {
    saveCurrentAccountPartition(prevAccountId);
  }

  // 2. If switching to a DIFFERENT account, clear working set & hydrate incoming partition
  const partitionKey = `${PARTITION_PREFIX}${nextAccountId}`;
  const savedPartition = safeLocalGet(partitionKey, null);
  let isNewAccount = false;

  if (!prevAccountId || prevAccountId !== nextAccountId) {
    clearWorkingSetKeys();

    if (savedPartition && savedPartition.data && typeof savedPartition.data === 'object') {
      for (const [k, v] of Object.entries(savedPartition.data)) {
        if (typeof v === 'string') {
          try {
            window.localStorage.setItem(k, v);
          } catch {}
        }
      }
    } else {
      // Brand new account: seed clean isolated starter state
      isNewAccount = true;
      try {
        window.localStorage.setItem(PROGRESS_KEYS.STARS, String(meta.defaultStars));
        window.localStorage.setItem(PROGRESS_KEYS.EN_MASTERED, '[]');
        window.localStorage.setItem(PROGRESS_KEYS.ZH_MASTERED, '[]');
        window.localStorage.setItem('kids_last_active_tab', 'home');
      } catch {}
    }
  } else if (!savedPartition) {
    saveCurrentAccountPartition(nextAccountId, meta);
  }

  // 3. Mark active account ID & sync attendance ledger to PROGRESS_KEYS.STREAK
  try {
    window.localStorage.setItem(CURRENT_ACCOUNT_KEY, nextAccountId);
  } catch {}

  migrateLegacyStreakIntoAttendance(nextAccountId, meta.displayName);
  syncAttendanceToLegacyStreakKey(nextAccountId);

  // 4. Auto check-in for this account today & save updated partition
  const checkInRes = checkInAccountAttendance(nextAccountId, {
    source: 'account_login',
    displayName: meta.displayName,
    tab: window.localStorage.getItem('kids_last_active_tab') || 'home'
  });

  saveCurrentAccountPartition(nextAccountId, {
    displayName: meta.displayName,
    email: meta.email,
    role: meta.role,
    avatar: meta.avatar,
    lastLoginAt: new Date().toISOString()
  });

  snapshotAllLocalStorageToVault();

  // 5. Notify all listeners (Header, HomeHub, Profile, Vault, DailyPlanner)
  emitProgressUpdated('account_switched', { accountId: nextAccountId });
  emitVaultEvent('kids-vault-updated', { kind: 'account_switch', accountId: nextAccountId });
  try {
    window.dispatchEvent(new CustomEvent(ACCOUNT_SWITCHED_EVENT, {
      detail: { accountId: nextAccountId, meta, checkIn: checkInRes, isNewAccount }
    }));
    window.dispatchEvent(new CustomEvent('kids-daily-planner-updated', {
      detail: { accountId: nextAccountId }
    }));
  } catch {}

  const restoredTab = window.localStorage.getItem('kids_last_active_tab') || 'home';
  return {
    accountId: nextAccountId,
    meta,
    lastTab: restoredTab !== 'intro' && restoredTab !== 'auth' ? restoredTab : 'home',
    isNewAccount,
    checkIn: checkInRes
  };
}

// =========================================================================
// 2. PER-ACCOUNT ULTRA-DETAILED ATTENDANCE LEDGER ("ĐIỂM DANH RIÊNG BIỆT")
// =========================================================================

function getAttendanceKey(accountId) {
  return `${ATTENDANCE_PREFIX}${accountId || getCurrentAccountId()}`;
}

function computeStreaksFromRecords(recordsObj = {}) {
  const dates = Object.keys(recordsObj).sort(); // ascending YYYY-MM-DD
  if (dates.length === 0) {
    return { streakDays: 0, longestStreak: 0, totalDaysCheckedIn: 0 };
  }

  // Compute longest streak across full history
  let longest = 1;
  let running = 1;
  for (let i = 1; i < dates.length; i += 1) {
    const prev = new Date(`${dates[i - 1]}T00:00:00`);
    const curr = new Date(`${dates[i]}T00:00:00`);
    const diffDays = Math.round((curr - prev) / 86400000);
    if (diffDays === 1) {
      running += 1;
      if (running > longest) longest = running;
    } else if (diffDays > 1) {
      running = 1;
    }
  }

  // Compute active streak up to today or yesterday
  const today = getTodayDateKey();
  const yesterday = getOffsetDateKey(-1);
  const dateSet = new Set(dates);
  let activeStreak = 0;

  let cursorOffset = dateSet.has(today) ? 0 : dateSet.has(yesterday) ? -1 : null;
  if (cursorOffset !== null) {
    while (dateSet.has(getOffsetDateKey(cursorOffset))) {
      activeStreak += 1;
      cursorOffset -= 1;
    }
  }

  return {
    streakDays: activeStreak,
    longestStreak: Math.max(longest, activeStreak),
    totalDaysCheckedIn: dates.length
  };
}

function readAttendanceLedger(accountId) {
  const id = accountId || getCurrentAccountId();
  const saved = safeLocalGet(getAttendanceKey(id), null);
  if (saved && typeof saved === 'object' && saved.records && typeof saved.records === 'object') {
    return saved;
  }
  const meta = getDefaultAccountMeta(id);
  return {
    accountId: id,
    displayName: meta.displayName,
    records: {},
    updatedAt: new Date().toISOString()
  };
}

function migrateLegacyStreakIntoAttendance(accountId, displayName = '') {
  if (!hasWindow()) return;
  const ledger = readAttendanceLedger(accountId);
  if (Object.keys(ledger.records).length > 0) return;

  // Only migrate if this account is the currently active one and has legacy streak dates
  const legacy = safeLocalGet(PROGRESS_KEYS.STREAK, null);
  if (legacy && Array.isArray(legacy.activeDates) && legacy.activeDates.length > 0) {
    const migratedRecords = {};
    legacy.activeDates.forEach((dt) => {
      if (typeof dt === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dt)) {
        migratedRecords[dt] = {
          date: dt,
          firstCheckInAt: `${dt}T08:00:00.000Z`,
          lastSeenAt: `${dt}T08:00:00.000Z`,
          sessions: [{ at: `${dt}T08:00:00.000Z`, source: 'legacy_migrated', tab: 'home', device: 'Web' }],
          actionsCount: 1,
          bonusClaimed: false
        };
      }
    });
    if (Object.keys(migratedRecords).length > 0) {
      ledger.displayName = displayName || ledger.displayName;
      ledger.records = migratedRecords;
      ledger.updatedAt = new Date().toISOString();
      safeLocalSet(getAttendanceKey(accountId), ledger);
    }
  }
}

function syncAttendanceToLegacyStreakKey(accountId) {
  if (!hasWindow()) return;
  const activeId = getCurrentAccountId();
  if (accountId !== activeId) return;
  const summary = getAccountAttendanceSummary(accountId);
  const dates = Object.keys(summary.records || {}).sort().slice(-60);
  const lastDate = dates[dates.length - 1] || '';
  safeLocalSet(PROGRESS_KEYS.STREAK, {
    accountId,
    count: summary.streakDays,
    lastDate,
    activeDates: dates,
    lastSource: 'per_account_attendance'
  });
}

/**
 * Record a daily attendance check-in for a specific account (completely isolated per account).
 */
export function checkInAccountAttendance(accountId = null, options = {}) {
  if (!hasWindow()) return null;
  const id = accountId || getCurrentAccountId();
  const today = getTodayDateKey();
  const nowIso = new Date().toISOString();
  const source = options.source || 'session_checkin';
  const tab = options.tab || safeLocalGet('kids_last_active_tab', 'home');
  const device = detectDeviceLabel();

  const ledger = readAttendanceLedger(id);
  if (options.displayName) ledger.displayName = options.displayName;

  const existingDay = ledger.records[today];
  const isFirstCheckInToday = !existingDay;
  const sessions = Array.isArray(existingDay?.sessions) ? existingDay.sessions.slice(-19) : [];

  // Deduplicate rapid duplicate pings within 30s unless manual check-in
  const lastSess = sessions[sessions.length - 1];
  const shouldAppendSession =
    source === 'manual_checkin' ||
    !lastSess ||
    Date.now() - new Date(lastSess.at).getTime() > 30000;

  if (shouldAppendSession) {
    sessions.push({ at: nowIso, source, tab, device });
  }

  let bonusAwarded = 0;
  let bonusClaimed = Boolean(existingDay?.bonusClaimed);
  if (options.claimBonus && !bonusClaimed) {
    bonusClaimed = true;
    bonusAwarded = 15;
  }

  ledger.records[today] = {
    date: today,
    firstCheckInAt: existingDay?.firstCheckInAt || nowIso,
    lastSeenAt: nowIso,
    sessions,
    actionsCount: (Number(existingDay?.actionsCount) || 0) + (options.incrementAction ? 1 : 0),
    bonusClaimed
  };
  ledger.updatedAt = nowIso;

  safeLocalSet(getAttendanceKey(id), ledger);

  const summary = getAccountAttendanceSummary(id);
  syncAttendanceToLegacyStreakKey(id);

  updateAccountRegistryEntry(id, {
    displayName: ledger.displayName,
    streakDays: summary.streakDays,
    totalDaysCheckedIn: summary.totalDaysCheckedIn,
    todayCheckedIn: summary.todayCheckedIn,
    todayFirstCheckInAt: summary.todayFirstCheckInAt,
    lastSeenAt: nowIso
  });

  try {
    window.dispatchEvent(new CustomEvent(ATTENDANCE_UPDATED_EVENT, {
      detail: { accountId: id, summary, isFirstCheckInToday, bonusAwarded }
    }));
  } catch {}

  return {
    ...summary,
    isFirstCheckInToday,
    bonusAwarded
  };
}

/**
 * Increment today's important action counter inside the active account's attendance record.
 */
export function touchAccountAttendanceAction(accountId = null) {
  if (!hasWindow()) return;
  const id = accountId || getCurrentAccountId();
  const today = getTodayDateKey();
  const ledger = readAttendanceLedger(id);
  const nowIso = new Date().toISOString();
  const existing = ledger.records[today];
  if (!existing) {
    checkInAccountAttendance(id, { source: 'important_action', incrementAction: true });
    return;
  }
  ledger.records[today] = {
    ...existing,
    lastSeenAt: nowIso,
    actionsCount: (Number(existing.actionsCount) || 0) + 1
  };
  ledger.updatedAt = nowIso;
  safeLocalSet(getAttendanceKey(id), ledger);
}

/**
 * Get ultra-detailed attendance summary & 14-day calendar for a specific account.
 */
export function getAccountAttendanceSummary(accountId = null) {
  const id = accountId || getCurrentAccountId();
  const ledger = readAttendanceLedger(id);
  const today = getTodayDateKey();
  const records = ledger.records || {};
  const stats = computeStreaksFromRecords(records);
  const todayRec = records[today] || null;

  // Build 14-day visual calendar strip (oldest -> today)
  const days14 = [];
  const weekdayNames = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  for (let offset = -13; offset <= 0; offset += 1) {
    const dt = new Date();
    dt.setDate(dt.getDate() + offset);
    const key = getTodayDateKey(dt);
    const rec = records[key] || null;
    days14.push({
      date: key,
      dayNum: dt.getDate(),
      weekday: weekdayNames[dt.getDay()],
      isToday: offset === 0,
      checkedIn: Boolean(rec),
      firstCheckInAt: rec?.firstCheckInAt || null,
      sessionsCount: Array.isArray(rec?.sessions) ? rec.sessions.length : 0,
      actionsCount: Number(rec?.actionsCount) || 0,
      bonusClaimed: Boolean(rec?.bonusClaimed)
    });
  }

  return {
    accountId: id,
    displayName: ledger.displayName || getDefaultAccountMeta(id).displayName,
    todayDate: today,
    todayCheckedIn: Boolean(todayRec),
    todayBonusClaimed: Boolean(todayRec?.bonusClaimed),
    todayFirstCheckInAt: todayRec?.firstCheckInAt || null,
    todayLastSeenAt: todayRec?.lastSeenAt || null,
    todaySessions: Array.isArray(todayRec?.sessions) ? todayRec.sessions : [],
    todayActionsCount: Number(todayRec?.actionsCount) || 0,
    streakDays: stats.streakDays,
    longestStreak: stats.longestStreak,
    totalDaysCheckedIn: stats.totalDaysCheckedIn,
    days14,
    records
  };
}

/**
 * Return attendance + saved Vault summary for EVERY account stored on this device.
 */
export function getAllAccountsOverview() {
  if (!hasWindow()) return [];
  const reg = getAccountRegistry();
  const activeId = getCurrentAccountId();
  const ids = new Set(Object.keys(reg));
  ids.add(activeId);

  // Discover any partitions stored in localStorage
  for (let i = 0; i < window.localStorage.length; i += 1) {
    const k = window.localStorage.key(i);
    if (k && k.startsWith(PARTITION_PREFIX)) {
      ids.add(k.slice(PARTITION_PREFIX.length));
    }
  }

  return [...ids]
    .map((id) => {
      const meta = reg[id] || getDefaultAccountMeta(id);
      const att = getAccountAttendanceSummary(id);
      const part = safeLocalGet(`${PARTITION_PREFIX}${id}`, null);
      let stars = Number(meta.stars) || 0;
      let actionsCount = Number(meta.actionsCount) || 0;
      let lastTab = meta.lastTab || 'home';
      let keysSaved = Number(part?.keysCount) || Number(meta.keysSaved) || 0;

      if (id === activeId) {
        stars = parseInt(window.localStorage.getItem(PROGRESS_KEYS.STARS) || String(stars), 10) || 0;
        const liveActions = safeLocalGet(VAULT_ACTIONS_KEY, []);
        actionsCount = Array.isArray(liveActions) ? liveActions.length : actionsCount;
        const lt = window.localStorage.getItem('kids_last_active_tab');
        if (lt && lt !== 'intro' && lt !== 'auth') lastTab = lt;
      } else if (part?.data) {
        stars = parseInt(part.data[PROGRESS_KEYS.STARS] || String(stars), 10) || 0;
        try {
          const parsedActs = part.data[VAULT_ACTIONS_KEY] ? JSON.parse(part.data[VAULT_ACTIONS_KEY]) : [];
          if (Array.isArray(parsedActs)) actionsCount = parsedActs.length;
        } catch {}
        if (part.data.kids_last_active_tab && part.data.kids_last_active_tab !== 'intro' && part.data.kids_last_active_tab !== 'auth') {
          lastTab = part.data.kids_last_active_tab;
        }
      }

      return {
        accountId: id,
        isActive: id === activeId,
        displayName: meta.displayName || att.displayName,
        email: meta.email || '',
        role: meta.role || 'student',
        avatar: meta.avatar || '🐣',
        stars,
        actionsCount,
        keysSaved,
        lastTab,
        lastSavedAt: part?.savedAt || meta.lastSavedAt || null,
        attendance: att
      };
    })
    .sort((a, b) => (a.isActive ? -1 : b.isActive ? 1 : (b.attendance.totalDaysCheckedIn - a.attendance.totalDaysCheckedIn)));
}

// =========================================================================
// 3. AUTO-RETURN-TO-INTRO LIFECYCLE ENGINE (3-MIN AWAY + BACKGROUND KILL)
// =========================================================================

export function getLifecycleState() {
  const saved = safeLocalGet(LIFECYCLE_STATE_KEY, null);
  if (saved && typeof saved === 'object') return saved;
  return {
    lastVisiblePingAt: Date.now(),
    lastHiddenAt: null,
    lastPageHideAt: null,
    lastPageHidePersisted: false,
    lastAccountId: getCurrentAccountId(),
    lastTabBeforeExit: 'home',
    lastReturnReason: null
  };
}

function saveLifecycleState(patch = {}) {
  const prev = getLifecycleState();
  const next = { ...prev, ...patch };
  try {
    window.localStorage.setItem(LIFECYCLE_STATE_KEY, JSON.stringify(next));
  } catch {}
  return next;
}

export function clearLastReturnReason() {
  saveLifecycleState({ lastReturnReason: null });
}

export function getLastReturnReason() {
  return getLifecycleState().lastReturnReason || null;
}

export function formatAwayDurationVi(awaySeconds = 0) {
  const totalSec = Math.max(0, Math.round(Number(awaySeconds) || 0));
  if (totalSec < 60) return `${totalSec} giây`;
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  if (mins < 60) return secs > 0 ? `${mins} phút ${secs} giây` : `${mins} phút`;
  const hrs = Math.floor(mins / 60);
  const remMins = mins % 60;
  return remMins > 0 ? `${hrs} giờ ${remMins} phút` : `${hrs} giờ`;
}

function buildReturnReasonPayload(code, awayMs = 0) {
  const accountId = getCurrentAccountId();
  const info = getCurrentAccountInfo();
  const att = getAccountAttendanceSummary(accountId);
  const saved = saveCurrentAccountPartition(accountId);
  return {
    code, // 'background_killed' | 'away_timeout_3m' | 'manual_intro'
    at: new Date().toISOString(),
    awayMs: Math.max(0, Math.round(awayMs)),
    awaySeconds: Math.max(0, Math.round(awayMs / 1000)),
    awayLabel: formatAwayDurationVi(Math.round(awayMs / 1000)),
    accountId,
    accountName: info.displayName,
    accountAvatar: info.avatar,
    accountRole: info.role,
    savedTab: saved.lastTab || 'home',
    savedActionsCount: saved.actionsCount || 0,
    savedKeysCount: saved.keysSaved || 0,
    attendanceCheckedInToday: att.todayCheckedIn,
    attendanceStreak: att.streakDays,
    attendanceTime: att.todayFirstCheckInAt
  };
}

/**
 * Evaluate on initial page boot BEFORE React renders the first screen:
 * - Did the user kill the app from background / close tab & reopen?
 *   (Detected with 100% accuracy via missing sessionStorage live token!)
 * - Or was the user away from the system for >= 3 minutes (180,000 ms)?
 *
 * Returns `{ shouldReturnToIntro, reason }`.
 */
export function evaluateBootLifecycle() {
  if (!hasWindow()) return { shouldReturnToIntro: false, reason: null };

  const now = Date.now();
  const authed =
    window.localStorage.getItem('kids_authenticated') === 'true' &&
    Boolean(window.localStorage.getItem('v5_auth_token'));

  const hadLiveTabSession = Boolean(window.sessionStorage.getItem(TAB_SESSION_ALIVE_KEY));
  const prevState = getLifecycleState();

  // Stamp live session token for this process / tab (survives F5 reload, wiped on background kill / close!)
  try {
    window.sessionStorage.setItem(TAB_SESSION_ALIVE_KEY, `sess_${now}`);
  } catch {}

  if (!authed) {
    saveLifecycleState({ lastVisiblePingAt: now, lastHiddenAt: null });
    return { shouldReturnToIntro: false, reason: null };
  }

  // Ensure current account's data & attendance are safely snapshotted first
  ensureCurrentAccountInitialized();

  const refTimestamp = prevState.lastHiddenAt || prevState.lastPageHideAt || prevState.lastVisiblePingAt || now;
  const awayMs = Math.max(0, now - refTimestamp);

  // Case 1: App/Tab was killed from background ("tắt chạy nền") or closed and freshly reopened!
  if (!hadLiveTabSession) {
    const reason = buildReturnReasonPayload('background_killed', awayMs);
    saveLifecycleState({
      lastVisiblePingAt: now,
      lastHiddenAt: null,
      lastReturnReason: reason
    });
    return { shouldReturnToIntro: true, reason };
  }

  // Case 2: Same tab/WebView survived in memory, but elapsed time away >= 3 minutes (180,000 ms)!
  if (awayMs >= AWAY_RETURN_TIMEOUT_MS) {
    const reason = buildReturnReasonPayload('away_timeout_3m', awayMs);
    saveLifecycleState({
      lastVisiblePingAt: now,
      lastHiddenAt: null,
      lastReturnReason: reason
    });
    return { shouldReturnToIntro: true, reason };
  }

  // Case 3: Normal F5 refresh or < 3 min return -> stay cleanly on exact saved tab!
  saveLifecycleState({
    lastVisiblePingAt: now,
    lastHiddenAt: null
  });
  return { shouldReturnToIntro: false, reason: null };
}

let lifecycleHooksCleanup = null;

/**
 * Install continuous background/away/sleep/pagehide monitoring for the active app session.
 * Automatically flushes all important actions + per-account partition when leaving,
 * and triggers `onAutoReturnToIntro(reason)` immediately when returning after >= 3 minutes away.
 */
export function installAutoReturnIntroLifecycle({
  getActiveTab,
  isAuthenticatedFn,
  onAutoReturnToIntro
}) {
  if (!hasWindow()) return () => {};
  if (lifecycleHooksCleanup) {
    lifecycleHooksCleanup();
    lifecycleHooksCleanup = null;
  }

  let hiddenAtMs = null;
  let lastTickMs = Date.now();
  let awayCheckTimer = null;

  const flushAccountSnapshot = (triggerName) => {
    const tab = typeof getActiveTab === 'function' ? getActiveTab() : 'home';
    const authed = typeof isAuthenticatedFn === 'function' ? isAuthenticatedFn() : false;
    if (authed) {
      if (tab && tab !== 'intro' && tab !== 'auth') {
        try {
          window.localStorage.setItem('kids_last_active_tab', tab);
        } catch {}
      }
      saveCurrentAccountPartition();
      snapshotAllLocalStorageToVault();
    }
    saveLifecycleState({
      lastAccountId: getCurrentAccountId(),
      lastTabBeforeExit: tab && tab !== 'intro' && tab !== 'auth' ? tab : (window.localStorage.getItem('kids_last_active_tab') || 'home'),
      lastFlushTrigger: triggerName
    });
  };

  const triggerAutoReturnIfNeeded = (code, awayMs) => {
    const authed = typeof isAuthenticatedFn === 'function' ? isAuthenticatedFn() : false;
    const currentTab = typeof getActiveTab === 'function' ? getActiveTab() : 'home';
    if (!authed || currentTab === 'intro') return false;

    const reason = buildReturnReasonPayload(code, awayMs);
    saveLifecycleState({
      lastVisiblePingAt: Date.now(),
      lastHiddenAt: null,
      lastReturnReason: reason
    });

    try {
      window.dispatchEvent(new CustomEvent(LIFECYCLE_RETURN_EVENT, { detail: reason }));
    } catch {}

    onAutoReturnToIntro?.(reason);
    return true;
  };

  const checkElapsedAwayNow = () => {
    const now = Date.now();
    const state = getLifecycleState();
    const effectiveHiddenAt = hiddenAtMs || state.lastHiddenAt || state.lastPageHideAt;

    if (effectiveHiddenAt) {
      const awayMs = Math.max(0, now - effectiveHiddenAt);
      hiddenAtMs = null;
      saveLifecycleState({ lastHiddenAt: null, lastVisiblePingAt: now });
      if (awayMs >= AWAY_RETURN_TIMEOUT_MS) {
        triggerAutoReturnIfNeeded('away_timeout_3m', awayMs);
        return true;
      }
    }
    return false;
  };

  const handleVisibilityChange = () => {
    const now = Date.now();
    if (document.visibilityState === 'hidden') {
      hiddenAtMs = now;
      saveLifecycleState({ lastHiddenAt: now, lastVisiblePingAt: now });
      flushAccountSnapshot('visibility_hidden');
    } else if (document.visibilityState === 'visible') {
      lastTickMs = now;
      checkElapsedAwayNow();
    }
  };

  const handlePageHide = (event) => {
    const now = Date.now();
    hiddenAtMs = hiddenAtMs || now;
    saveLifecycleState({
      lastHiddenAt: hiddenAtMs,
      lastPageHideAt: now,
      lastPageHidePersisted: Boolean(event?.persisted),
      lastVisiblePingAt: now
    });
    flushAccountSnapshot(event?.persisted ? 'pagehide_bfcache' : 'pagehide_terminated');
  };

  const handlePageShow = (event) => {
    const now = Date.now();
    lastTickMs = now;
    if (event?.persisted) {
      checkElapsedAwayNow();
    }
  };

  const handleFreeze = () => {
    const now = Date.now();
    hiddenAtMs = hiddenAtMs || now;
    saveLifecycleState({ lastHiddenAt: hiddenAtMs, lastPageHideAt: now });
    flushAccountSnapshot('page_freeze');
  };

  const handleResume = () => {
    lastTickMs = Date.now();
    checkElapsedAwayNow();
  };

  const handleFocus = () => {
    if (document.visibilityState === 'visible') {
      lastTickMs = Date.now();
      checkElapsedAwayNow();
    }
  };

  const handleBeforeUnload = () => {
    const now = Date.now();
    saveLifecycleState({
      lastHiddenAt: hiddenAtMs || now,
      lastPageHideAt: now,
      lastUnloadAt: now
    });
    flushAccountSnapshot('beforeunload');
  };

  // Heartbeat & Device-Sleep Clock-Jump Detector (runs every 5s)
  awayCheckTimer = window.setInterval(() => {
    const now = Date.now();
    const tickGapMs = now - lastTickMs;
    lastTickMs = now;

    // Detect OS sleep / screen lock / suspended WebView clock jump >= 3 minutes
    if (tickGapMs >= AWAY_RETURN_TIMEOUT_MS) {
      triggerAutoReturnIfNeeded('away_timeout_3m', tickGapMs);
      return;
    }

    if (document.visibilityState === 'hidden') {
      const ref = hiddenAtMs || getLifecycleState().lastHiddenAt;
      if (ref && now - ref >= AWAY_RETURN_TIMEOUT_MS) {
        triggerAutoReturnIfNeeded('away_timeout_3m', now - ref);
      }
      return;
    }

    // Active visible heartbeat
    saveLifecycleState({ lastVisiblePingAt: now });
  }, 5000);

  let partitionSyncDebounce = null;
  const scheduleAccountPartitionSync = () => {
    if (partitionSyncDebounce) clearTimeout(partitionSyncDebounce);
    partitionSyncDebounce = setTimeout(() => {
      partitionSyncDebounce = null;
      const authed = typeof isAuthenticatedFn === 'function' ? isAuthenticatedFn() : false;
      if (authed) {
        saveCurrentAccountPartition();
      }
    }, 650);
  };

  const handleImportantActionRecorded = () => {
    const authed = typeof isAuthenticatedFn === 'function' ? isAuthenticatedFn() : false;
    if (!authed) return;
    touchAccountAttendanceAction();
    scheduleAccountPartitionSync();
  };

  const handleDailyActivityPing = (e) => {
    const authed = typeof isAuthenticatedFn === 'function' ? isAuthenticatedFn() : false;
    if (!authed) return;
    checkInAccountAttendance(e?.detail?.accountId || getCurrentAccountId(), {
      source: e?.detail?.source || 'study_activity'
    });
    scheduleAccountPartitionSync();
  };

  document.addEventListener('visibilitychange', handleVisibilityChange);
  document.addEventListener('freeze', handleFreeze);
  document.addEventListener('resume', handleResume);
  window.addEventListener('pagehide', handlePageHide);
  window.addEventListener('pageshow', handlePageShow);
  window.addEventListener('focus', handleFocus);
  window.addEventListener('beforeunload', handleBeforeUnload);
  window.addEventListener('kids-important-action-recorded', handleImportantActionRecorded);
  window.addEventListener('kids-daily-activity-ping', handleDailyActivityPing);
  window.addEventListener('kids-daily-planner-updated', scheduleAccountPartitionSync);
  window.addEventListener(PROGRESS_UPDATED_EVENT, scheduleAccountPartitionSync);

  lifecycleHooksCleanup = () => {
    if (awayCheckTimer) clearInterval(awayCheckTimer);
    if (partitionSyncDebounce) clearTimeout(partitionSyncDebounce);
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    document.removeEventListener('freeze', handleFreeze);
    document.removeEventListener('resume', handleResume);
    window.removeEventListener('pagehide', handlePageHide);
    window.removeEventListener('pageshow', handlePageShow);
    window.removeEventListener('focus', handleFocus);
    window.removeEventListener('beforeunload', handleBeforeUnload);
    window.removeEventListener('kids-important-action-recorded', handleImportantActionRecorded);
    window.removeEventListener('kids-daily-activity-ping', handleDailyActivityPing);
    window.removeEventListener('kids-daily-planner-updated', scheduleAccountPartitionSync);
    window.removeEventListener(PROGRESS_UPDATED_EVENT, scheduleAccountPartitionSync);
  };

  return lifecycleHooksCleanup;
}

/**
 * Trigger a manual test/immediate return to Intro while preserving 100% of current account's data.
 */
export function triggerManualReturnToIntroPreview(code = 'away_timeout_3m', simulatedSeconds = 180) {
  const reason = buildReturnReasonPayload(code, simulatedSeconds * 1000);
  saveLifecycleState({ lastReturnReason: reason, lastHiddenAt: null });
  return reason;
}
