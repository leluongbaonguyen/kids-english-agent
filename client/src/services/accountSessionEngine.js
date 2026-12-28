/**
 * accountSessionEngine.js — Per-Account Isolated Vault, Attendance Ledger
 * & Continuous Session Persistence Lifecycle Engine
 *
 * Guarantees:
 * 1. Every account (Admin, Parent, Minh Anh, or any newly registered student) has
 *    100% isolated persistent storage for important actions, progress, scroll position,
 *    Daily Planner items, writing mastery, AI chat, and Daily Attendance check-ins.
 * 2. NEVER automatically kicks logged-in users out to the Intro Screen — reloading,
 *    reopening, updating, or switching tabs shows ONLY a sleek Loading state and
 *    restores the exact active learning tab.
 * 3. Every important action & attendance record is flushed to localStorage + IndexedDB
 *    BEFORE page hide, reload, or account switch — zero data loss ever.
 */

import {
  snapshotAllLocalStorageToVault,
  safeLocalGet,
  safeLocalSet,
  emitVaultEvent,
  runWithVaultSyncSuspended,
  switchVaultAccountScope,
  VAULT_ACTIONS_KEY,
  VAULT_UI_PREFIX
} from './userStateVault.js';
import {
  PROGRESS_KEYS,
  PROGRESS_UPDATED_EVENT,
  emitProgressUpdated,
  cancelPendingCloudProgressSync,
  getTodayDateStr as getTodayDateKey
} from './learningProgressHub.js';

export const ACCOUNT_SWITCHED_EVENT = 'kids-account-switched';
export const ATTENDANCE_UPDATED_EVENT = 'kids-attendance-updated';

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
  'kids_earned_stars_2000',
  PROGRESS_KEYS.EN_MASTERED,
  PROGRESS_KEYS.ZH_MASTERED,
  PROGRESS_KEYS.STREAK,
  PROGRESS_KEYS.HSK30_LESSONS,
  PROGRESS_KEYS.HSK_EXAMS,
  'kids_hsk30_vocab_mastered_v1',
  'kids_hsk30_vocab_srs_v1',
  'kids_hsk_cbt_history_v1',
  'kids_hsk_wrong_book_v1',
  'kids_hsk_exam_draft_v1',
  'kids_english_cbt_history_v1',
  'kids_english_wrong_book_v1',
  'kids_english_exam_draft_v1',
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
  'kids_ai_coach_prefs_v1',
  'kids_user_profile_data',
  'kids_user_custom_fields',
  'kids_daily_planner_items_v12',
  'kids_daily_planner_settings_v12',
  'kids_daily_planner_water_v12',
  'kids_daily_planner_summaries_v1',
  'kids_daily_planner_bmi_v1',
  'kids_iphone_notes_v1',
  'kids_notif_completion_log_v1',
  'kids_hsk30_daily_review_v16',
  'srs_offline_queue_v1',
  'kids_progress_cached_v5',
  'kids_claimed_rewards',
  'kids_watched_videos_v1',
  'kids_mastered_topics_v1',
  'kids_super_arena_state_v1',
  'kids_dino_runner_upgrades_v1',
  'kids_mistake_notebook_pro_v1',
  'kids_game_levels_100_v1',
  'kids_study_timer_v1',
  'kids_system_fold_state_v1',
  'kids_video_watched_v1',
  'kids_video_bookmarks_v1',
  'kids_video_custom_v1',
  'kids_video_study_docs_v1',
  'kids_video_composer_handoff_v1',
  'kids_en_theory_mastered_v1',
  'kids_zh_theory_mastered_v1',
  'kids_srs_completed_reports_v20',
  'kids_homework_submissions_v2',
  'kids_homework_audit_logs_v1',
  'kids_certificates_custom_v4',
  'kids_daily_goal_minutes',
  'kids_parent_reminder',
  'kids_target_level',
  'kids_roadmap_state_v1',
  'kids_player_name',
  'kids_player_avatar',
  'kids_coop_player_name',
  'kids_coop_player_avatar',
  'kids_zh_recent_searches_v1',
  'kids_zh_search_query',
  'kids_en_search_query',
  'kids_phonetics_search',
  'kids_phonetics_target_tab',
  'kids_zh_target_section',
  'kids_zh_flip_preset',
  'kids_pending_arena_cmd_v21',
  'kids_speech_rate',
  'kids_voice_gender',
  'kids_native_voice_settings_v1',
  'kids_game_audio_settings',
  'kids_arena_auto_audio_v1',
  'kids_bgm_tracks_v3',
  'kids_ui_theme_v20',
  'kids_ai_bubble_pos_v10',
  'v3_online_fetched_vocab',
  'v3_srs_items',
  'v3_event_logs',
  'v5_event_logs',
  'v5_offline_queue',
  'kids_progress_cached_v3',
  'kids_custom_vocabulary_2000',
  'kids_custom_poster_pages_2000',
  'kids_vocabulary_v3',
  'kids_audit_logs_2000',
  'kids_import_jobs_2000',
  'kids_trash_can_2000',
  'kids_vocab_version_v6',
  'kids_family_members'
];

const hasWindow = () => typeof window !== 'undefined';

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

function normalizeIdentityText(raw = '') {
  return String(raw || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

const MINH_ANH_PLANNER_NAMES = new Set([
  'nguyen ngoc minh anh',
  'be nguyen ngoc minh anh'
]);

/**
 * Fail-closed check: Daily Planner UI, routes, alarms, Push, and AI planner actions
 * are ONLY enabled on the Nguyễn Ngọc Minh Anh student account.
 */
export function isMinhAnhPlannerAccount(userObj = null) {
  if (!userObj || typeof userObj !== 'object') return false;
  const role = String(userObj.role || '').trim().toLowerCase();
  if (role === 'admin' || role === 'parent') return false;

  const id = String(userObj.id || '').trim().toLowerCase();
  const username = String(userObj.username || '').trim().toLowerCase();
  const email = String(userObj.email || '').trim().toLowerCase();
  const normDisplay = normalizeIdentityText(userObj.displayName || userObj.display_name || userObj.name || '');

  if (email === 'minhanh@kidsenglish.edu.vn') return true;
  if (username === 'minh_anh' || id === 'minh_anh') return true;
  if (normDisplay && MINH_ANH_PLANNER_NAMES.has(normDisplay)) return true;

  return false;
}

export function isCurrentUserMinhAnhPlanner() {
  if (!hasWindow()) return false;
  try {
    if (window.localStorage.getItem('kids_authenticated') !== 'true') return false;
    const rawUser = window.localStorage.getItem('v5_user_info');
    if (!rawUser) return false;
    const userObj = JSON.parse(rawUser);
    return isMinhAnhPlannerAccount(userObj);
  } catch {
    return false;
  }
}

/**
 * Strict Admin-only fail-closed gate for ALL system-level settings & operations UI
 * (20 Backdrops, Theme Mode, Cloud-Glass, Density, Vietnamese Fonts, 30 Cursors,
 *  Autopilot 8/8, Auto-Sleep/Eco, Cloud Vault, Session Guard, RAM Reclaim,
 *  Child Lock, System Fold, Fullscreen, Root AI Diagnostics, Manual Sync).
 *
 * Visible STRICTLY ONLY on Admin accounts (`role === 'admin'`).
 * Hidden on ALL student accounts (including `minh_anh`), ALL teacher accounts,
 * and ALL parent accounts.
 *
 * NOTE: App Update (`AppUpdateModal` / `UpdateCountdownPill` / `sys_update`) is
 * deliberately EXEMPT and stays accessible to ALL users so learners always receive
 * the latest builds.
 */
export function canAccessSystemOperations(userObj = null) {
  if (!userObj || typeof userObj !== 'object') return false;
  const role = String(userObj.role || '').trim().toLowerCase();
  return role === 'admin';
}

export const isStrictAdminSystemSettings = canAccessSystemOperations;

export function isCurrentUserSystemOpsAllowed() {
  if (!hasWindow()) return false;
  try {
    if (window.localStorage.getItem('kids_authenticated') !== 'true') return false;
    const rawUser = window.localStorage.getItem('v5_user_info');
    if (!rawUser) return false;
    const userObj = JSON.parse(rawUser);
    return canAccessSystemOperations(userObj);
  } catch {
    return false;
  }
}

/**
 * Authoritative fail-closed gate for Opening / Hosting a Zoom Classroom
 * and viewing/editing Teacher Private Notes.
 * Allowed ONLY for:
 *   1. Teacher accounts (`role === 'teacher'`)
 *   2. Admin accounts (`role === 'admin'`)
 *   3. The Nguyễn Ngọc Minh Anh account (`isMinhAnhPlannerAccount(userObj)`)
 * Denied for all other student accounts and all parent accounts (they may only JOIN open Zoom rooms).
 */
export function canHostZoomClassroom(userObj = null) {
  if (!userObj || typeof userObj !== 'object') return false;
  const role = String(userObj.role || '').trim().toLowerCase();
  if (role === 'admin' || role === 'teacher') return true;
  if (role === 'parent') return false;
  return isMinhAnhPlannerAccount(userObj);
}

export function isCurrentUserZoomHostAllowed() {
  if (!hasWindow()) return false;
  try {
    if (window.localStorage.getItem('kids_authenticated') !== 'true') return false;
    const rawUser = window.localStorage.getItem('v5_user_info');
    if (!rawUser) return false;
    const userObj = JSON.parse(rawUser);
    return canHostZoomClassroom(userObj);
  } catch {
    return false;
  }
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
    defaultStars: Math.max(0, Number(userObj?.stars ?? 0) || 0)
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
  } catch { }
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

export function clearWorkingSetKeys() {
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
    } catch { }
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
  } catch { }

  let actionsCount = 0;
  try {
    const parsedActions = data[VAULT_ACTIONS_KEY] ? JSON.parse(data[VAULT_ACTIONS_KEY]) : [];
    actionsCount = Array.isArray(parsedActions) ? parsedActions.length : 0;
  } catch { }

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
  } catch { }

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

  // 0. Cancel any pending debounced cloud sync timer from outgoing account
  cancelPendingCloudProgressSync();

  // 1. Flush outgoing account's working set cleanly before switching
  if (prevAccountId && prevAccountId !== nextAccountId) {
    saveCurrentAccountPartition(prevAccountId);
    snapshotAllLocalStorageToVault(false);
  }

  // 2. If switching to a DIFFERENT account, isolate Vault DB & hot-swap working set without triggering dirty cloud deletes
  const partitionKey = `${PARTITION_PREFIX}${nextAccountId}`;
  const savedPartition = safeLocalGet(partitionKey, null);
  let isNewAccount = false;

  if (!prevAccountId || prevAccountId !== nextAccountId) {
    switchVaultAccountScope(nextAccountId);
    runWithVaultSyncSuspended(() => {
      clearWorkingSetKeys();

      if (savedPartition && savedPartition.data && typeof savedPartition.data === 'object') {
        for (const [k, v] of Object.entries(savedPartition.data)) {
          if (typeof v === 'string') {
            try {
              window.localStorage.setItem(k, v);
            } catch { }
          }
        }
      } else {
        // Brand new account: seed clean isolated starter state matching server SQLite
        isNewAccount = true;
        try {
          window.localStorage.setItem(PROGRESS_KEYS.STARS, String(meta.defaultStars));
          window.localStorage.setItem(PROGRESS_KEYS.EN_MASTERED, '[]');
          window.localStorage.setItem(PROGRESS_KEYS.ZH_MASTERED, '[]');
          window.localStorage.setItem('kids_last_active_tab', 'home');
        } catch { }
      }
    });
  } else {
    switchVaultAccountScope(nextAccountId);
    if (!savedPartition) {
      saveCurrentAccountPartition(nextAccountId, meta);
    }
  }

  // 3. Mark active account ID & sync attendance ledger to PROGRESS_KEYS.STREAK
  try {
    window.localStorage.setItem(CURRENT_ACCOUNT_KEY, nextAccountId);
  } catch { }

  if (!isNewAccount) {
    migrateLegacyStreakIntoAttendance(nextAccountId, meta.displayName);
  }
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

  snapshotAllLocalStorageToVault(false);

  // 5. Notify all listeners (Header, HomeHub, Profile, Vault, DailyPlanner strictly for Minh Anh)
  emitProgressUpdated('account_switched', { accountId: nextAccountId });
  emitVaultEvent('kids-vault-updated', { kind: 'account_switch', accountId: nextAccountId });
  try {
    window.dispatchEvent(new CustomEvent(ACCOUNT_SWITCHED_EVENT, {
      detail: { accountId: nextAccountId, meta, checkIn: checkInRes, isNewAccount }
    }));
    if (isMinhAnhPlannerAccount(userObj)) {
      window.dispatchEvent(new CustomEvent('kids-daily-planner-updated', {
        detail: { accountId: nextAccountId }
      }));
    }
  } catch { }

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

  // Only migrate if this account is the currently active one and the legacy streak belongs to it (or has no owner)
  const legacy = safeLocalGet(PROGRESS_KEYS.STREAK, null);
  if (legacy && legacy.accountId && legacy.accountId !== accountId) return;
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
  } catch { }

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
        } catch { }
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
  } catch { }
  return next;
}

export function clearLastReturnReason() {
  saveLifecycleState({ lastReturnReason: null });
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

let lifecycleHooksCleanup = null;

/**
 * Install continuous background flush & per-account persistence hooks.
 * Preserves per-account isolated state & attendance whenever tab hides/closes or actions fire.
 */
export function installAccountPersistenceLifecycle({
  getActiveTab,
  isAuthenticatedFn
}) {
  if (!hasWindow()) return () => { };
  if (lifecycleHooksCleanup) {
    lifecycleHooksCleanup();
    lifecycleHooksCleanup = null;
  }

  const flushAccountSnapshot = (triggerName) => {
    const tab = typeof getActiveTab === 'function' ? getActiveTab() : 'home';
    const authed = typeof isAuthenticatedFn === 'function' ? isAuthenticatedFn() : false;
    if (authed) {
      if (tab && tab !== 'intro' && tab !== 'auth') {
        try {
          window.localStorage.setItem('kids_last_active_tab', tab);
        } catch { }
      }
      saveCurrentAccountPartition();
      snapshotAllLocalStorageToVault();
    }
    saveLifecycleState({
      lastAccountId: getCurrentAccountId(),
      lastTabBeforeExit:
        tab && tab !== 'intro' && tab !== 'auth'
          ? tab
          : window.localStorage.getItem('kids_last_active_tab') || 'home',
      lastFlushTrigger: triggerName
    });
  };

  const handleVisibilityChange = () => {
    const now = Date.now();
    if (document.visibilityState === 'hidden') {
      saveLifecycleState({ lastHiddenAt: now, lastVisiblePingAt: now });
      flushAccountSnapshot('visibility_hidden');
    } else if (document.visibilityState === 'visible') {
      saveLifecycleState({ lastHiddenAt: null, lastVisiblePingAt: now });
    }
  };

  const handlePageHide = (event) => {
    const now = Date.now();
    saveLifecycleState({
      lastHiddenAt: now,
      lastPageHideAt: now,
      lastPageHidePersisted: Boolean(event?.persisted),
      lastVisiblePingAt: now
    });
    flushAccountSnapshot(event?.persisted ? 'pagehide_bfcache' : 'pagehide_terminated');
  };

  const handleFreeze = () => {
    const now = Date.now();
    saveLifecycleState({ lastHiddenAt: now, lastPageHideAt: now });
    flushAccountSnapshot('page_freeze');
  };

  const handleBeforeUnload = () => {
    const now = Date.now();
    saveLifecycleState({
      lastHiddenAt: now,
      lastPageHideAt: now,
      lastUnloadAt: now
    });
    flushAccountSnapshot('beforeunload');
  };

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
  window.addEventListener('pagehide', handlePageHide);
  window.addEventListener('beforeunload', handleBeforeUnload);
  window.addEventListener('kids-important-action-recorded', handleImportantActionRecorded);
  window.addEventListener('kids-daily-activity-ping', handleDailyActivityPing);
  window.addEventListener('kids-daily-planner-updated', scheduleAccountPartitionSync);
  window.addEventListener('kids-notes-updated', scheduleAccountPartitionSync);
  window.addEventListener(PROGRESS_UPDATED_EVENT, scheduleAccountPartitionSync);

  lifecycleHooksCleanup = () => {
    if (partitionSyncDebounce) clearTimeout(partitionSyncDebounce);
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    document.removeEventListener('freeze', handleFreeze);
    window.removeEventListener('pagehide', handlePageHide);
    window.removeEventListener('beforeunload', handleBeforeUnload);
    window.removeEventListener('kids-important-action-recorded', handleImportantActionRecorded);
    window.removeEventListener('kids-daily-activity-ping', handleDailyActivityPing);
    window.removeEventListener('kids-daily-planner-updated', scheduleAccountPartitionSync);
    window.removeEventListener('kids-notes-updated', scheduleAccountPartitionSync);
    window.removeEventListener(PROGRESS_UPDATED_EVENT, scheduleAccountPartitionSync);
  };

  return lifecycleHooksCleanup;
}
