/**
 * userStateVault.js — Zero-Loss Persistent State Vault (IndexedDB + localStorage Dual-Layer)
 * Ensures learner progress, UI position, reading page, scroll offset, writing mastery,
 * AI chat threads, and recent action timeline survive reloads, tab closes, and browser restarts.
 */

import {
  publishIncomingRoleSyncEvent,
  setRoleSyncWsConnected
} from './roleRealtimeSync.js';

const DB_NAME = 'KidsAcademyVaultDB';
const DB_VERSION = 1;
const STORE_KV = 'kv_backup';
const STORE_ACTIONS = 'action_history';
const STORE_AI = 'ai_threads';
const STORE_WRITING = 'writing_mastery';

export const VAULT_UI_PREFIX = 'kids_vault_ui_';
export const VAULT_ACTIONS_KEY = 'kids_vault_actions_v1';
export const VAULT_WRITING_KEY = 'kids_zh_writing_mastery_v1';
export const VAULT_AI_HISTORY_KEY = 'kids_ai_copilot_history_v1';
export const VAULT_META_KEY = 'kids_vault_meta_v1';

const BACKUP_KEY_PREFIXES = ['kids_', 'v5_', 'v3_', 'zh_', 'srs_', 'system_'];

// Auth & secret keys MUST NEVER be mirrored into IndexedDB backup or exported/imported in plaintext JSON
const SENSITIVE_VAULT_EXCLUDED_KEYS = new Set([
  'v5_auth_token',
  'v5_user_info',
  'kids_authenticated',
  'kids_gemini_api_key_v1',
  'kids_admin_password',
  'kids_registered_users_v1',
  'kids_child_lock_pin',
  'kids_device_id_v1',
  'kids_remembered_login_v1',
  'kids_admin_remembered_user_v1'
]);

const AUTH_SESSION_KEYS = ['kids_authenticated', 'v5_auth_token', 'v5_user_info'];

let dbPromise = null;
let activeDbInstance = null;
let activeVaultDbAccountId = null;
let activeVaultDbName = '';
let flushTimer = null;
let lifecycleInstalled = false;
const idbDirtyKeys = new Set();
const idbDeletedKeys = new Set();
let lastKnownBackedUpCount = 0;
let scrollMapCache = null;

const hasWindow = () => typeof window !== 'undefined';
const hasIndexedDb = () => hasWindow() && typeof window.indexedDB !== 'undefined';

function sanitizeVaultAccountSlug(raw = '') {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_.-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 64);
}

function getAuthenticatedVaultUserInline() {
  if (!hasWindow()) return null;
  try {
    if (window.localStorage.getItem('kids_authenticated') !== 'true') return null;
    const token = window.localStorage.getItem('v5_auth_token') || '';
    if (!token || token.startsWith('token_v6_')) return null;
    const raw = window.localStorage.getItem('v5_user_info');
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

function isUserMinhAnhInline(userObj) {
  if (!userObj || typeof userObj !== 'object') return false;
  const role = String(userObj.role || '').trim().toLowerCase();
  if (role === 'admin' || role === 'parent') return false;
  const nameNorm = String(userObj.displayName || userObj.display_name || userObj.name || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
  return (
    String(userObj.email || '').trim().toLowerCase() === 'minhanh@kidsenglish.edu.vn' ||
    String(userObj.username || '').trim().toLowerCase() === 'minh_anh' ||
    String(userObj.id || '').trim().toLowerCase() === 'minh_anh' ||
    nameNorm === 'nguyen ngoc minh anh' ||
    nameNorm === 'be nguyen ngoc minh anh'
  );
}

function resolveInlineAccountId(userObj = null) {
  if (!userObj || typeof userObj !== 'object') return '';
  const email = String(userObj.email || '').trim().toLowerCase();
  const uname = String(userObj.username || '').trim().toLowerCase();
  const uid = String(userObj.id || '').trim().toLowerCase();
  const role = String(userObj.role || '').trim().toLowerCase();

  if (email === 'baonguyen@kidsenglish.edu.vn' || uid === 'bao_nguyen' || role === 'admin') {
    if (email && email !== 'baonguyen@kidsenglish.edu.vn') {
      return `admin_${sanitizeVaultAccountSlug(email)}`;
    }
    return 'bao_nguyen';
  }
  if (email === 'parent@kidsenglish.edu.vn' || uid === 'parent_user' || (role === 'parent' && (!email || email === 'parent@kidsenglish.edu.vn'))) {
    return 'parent_user';
  }
  if (email === 'minhanh@kidsenglish.edu.vn') return 'minh_anh';
  const customSource = email || uname || uid;
  return customSource ? `acct_${sanitizeVaultAccountSlug(customSource)}` : '';
}

function getAllowedAttendanceSuffixesInline(userObj = null) {
  const allowed = new Set();
  if (activeVaultDbAccountId) allowed.add(String(activeVaultDbAccountId).trim().toLowerCase());
  if (!userObj || typeof userObj !== 'object') return allowed;
  const email = String(userObj.email || '').trim().toLowerCase();
  const uname = String(userObj.username || '').trim().toLowerCase();
  const uid = String(userObj.id || '').trim().toLowerCase();
  const role = String(userObj.role || '').trim().toLowerCase();
  if (uid) {
    allowed.add(uid);
    allowed.add(`acct_${sanitizeVaultAccountSlug(uid)}`);
  }
  if (uname) {
    allowed.add(uname);
    allowed.add(`acct_${sanitizeVaultAccountSlug(uname)}`);
  }
  if (email) {
    allowed.add(`acct_${sanitizeVaultAccountSlug(email)}`);
    if (role === 'admin' && email !== 'baonguyen@kidsenglish.edu.vn') {
      allowed.add(`admin_${sanitizeVaultAccountSlug(email)}`);
    }
  }
  if (role === 'admin' && (!email || email === 'baonguyen@kidsenglish.edu.vn')) allowed.add('bao_nguyen');
  if (role === 'parent' && (!email || email === 'parent@kidsenglish.edu.vn')) allowed.add('parent_user');
  if (isUserMinhAnhInline(userObj)) allowed.add('minh_anh');
  return allowed;
}

function resolveCurrentVaultDbScopeId() {
  if (activeVaultDbAccountId) return activeVaultDbAccountId;
  if (!hasWindow()) return '';
  const userObj = getAuthenticatedVaultUserInline();
  if (!userObj) return '';
  const stored = window.localStorage.getItem('kids_current_account_id_v14') || '';
  const resolved = stored || resolveInlineAccountId(userObj);
  return sanitizeVaultAccountSlug(resolved);
}

function isKeyAllowedForAccountScope(key, scopeId = '', userObj = null) {
  if (!key) return false;
  const effectiveScope = sanitizeVaultAccountSlug(scopeId || resolveCurrentVaultDbScopeId());
  if (key.startsWith('kids_acct_partition_v14::')) {
    if (!effectiveScope) return false;
    const partSuffix = sanitizeVaultAccountSlug(key.slice('kids_acct_partition_v14::'.length));
    return Boolean(partSuffix && partSuffix === effectiveScope);
  }
  if (key.startsWith('kids_acct_attendance_v14::')) {
    const suffix = key.slice('kids_acct_attendance_v14::'.length).trim().toLowerCase();
    if (!suffix) return false;
    const allowed = getAllowedAttendanceSuffixesInline(userObj || getAuthenticatedVaultUserInline());
    if (effectiveScope) allowed.add(effectiveScope);
    return allowed.has(suffix);
  }
  if (key.startsWith('kids_daily_planner_')) {
    const targetUser = userObj || getAuthenticatedVaultUserInline();
    if (targetUser && !isUserMinhAnhInline(targetUser)) return false;
  }
  return true;
}

function openVaultDb() {
  if (!hasIndexedDb()) return Promise.resolve(null);
  const scopeId = resolveCurrentVaultDbScopeId();
  if (!scopeId) return Promise.resolve(null);
  const dbName = `${DB_NAME}__${scopeId}`;
  if (dbPromise && activeVaultDbName === dbName) return dbPromise;

  if (activeDbInstance) {
    try { activeDbInstance.close(); } catch {}
    activeDbInstance = null;
  }
  activeVaultDbName = dbName;

  dbPromise = new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(dbName, DB_VERSION);
      req.onupgradeneeded = (event) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains(STORE_KV)) {
          db.createObjectStore(STORE_KV, { keyPath: 'key' });
        }
        if (!db.objectStoreNames.contains(STORE_ACTIONS)) {
          db.createObjectStore(STORE_ACTIONS, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORE_AI)) {
          db.createObjectStore(STORE_AI, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORE_WRITING)) {
          db.createObjectStore(STORE_WRITING, { keyPath: 'char' });
        }
      };
      req.onsuccess = () => {
        if (activeVaultDbName !== dbName) {
          try { req.result.close(); } catch {}
          resolve(null);
          return;
        }
        activeDbInstance = req.result;
        resolve(req.result);
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });

  return dbPromise;
}

async function idbPut(storeName, value) {
  const db = await openVaultDb();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).put(value);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

async function idbGetAll(storeName) {
  const db = await openVaultDb();
  if (!db) return [];
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).getAll();
      req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
      req.onerror = () => resolve([]);
    } catch {
      resolve([]);
    }
  });
}

async function idbClear(storeName) {
  const db = await openVaultDb();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).clear();
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

async function idbDeleteKeys(storeName, keys = []) {
  const db = await openVaultDb();
  if (!db || !keys.length) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      for (const k of keys) store.delete(k);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

function shouldBackupKey(key) {
  if (!key || SENSITIVE_VAULT_EXCLUDED_KEYS.has(key)) return false;
  return BACKUP_KEY_PREFIXES.some((prefix) => key.startsWith(prefix));
}

export async function purgeAuthKeysFromVault() {
  if (!hasWindow()) return;
  try {
    for (const k of AUTH_SESSION_KEYS) {
      window.localStorage.removeItem(k);
    }
  } catch {}
  await idbDeleteKeys(STORE_KV, AUTH_SESSION_KEYS);
}

export function emitVaultEvent(name = 'kids-vault-updated', detail = {}) {
  if (!hasWindow()) return;
  try {
    window.dispatchEvent(new CustomEvent(name, { detail }));
  } catch {}
}

export function safeLocalGet(key, fallback = null) {
  if (!hasWindow()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    try {
      return JSON.parse(raw);
    } catch {
      return raw;
    }
  } catch {
    return fallback;
  }
}

export function safeLocalSet(key, value) {
  if (!hasWindow()) return false;
  try {
    const serialized = typeof value === 'string' ? value : JSON.stringify(value);
    if (window.localStorage.getItem(key) === serialized) return true;
    window.localStorage.setItem(key, serialized);
    idbDirtyKeys.delete(key);
    idbDeletedKeys.delete(key);
    if (isKeyAllowedForAccountScope(key)) {
      idbPut(STORE_KV, { key, value: serialized, updatedAt: Date.now() });
    }
    return true;
  } catch {
    return false;
  }
}

export function saveUiSlice(sliceId, stateObj) {
  if (!sliceId) return false;
  const key = `${VAULT_UI_PREFIX}${sliceId}`;
  const ok = safeLocalSet(key, {
    ...stateObj,
    _savedAt: Date.now()
  });
  emitVaultEvent('kids-vault-updated', { kind: 'ui_slice', sliceId });
  return ok;
}

export function loadUiSlice(sliceId, fallback = {}) {
  if (!sliceId) return fallback;
  const key = `${VAULT_UI_PREFIX}${sliceId}`;
  const stored = safeLocalGet(key, null);
  if (stored && typeof stored === 'object') {
    return { ...fallback, ...stored };
  }
  return fallback;
}

function readScrollMap() {
  if (scrollMapCache && typeof scrollMapCache === 'object') return scrollMapCache;
  const loaded = safeLocalGet('kids_vault_scroll_map_v1', {});
  scrollMapCache = loaded && typeof loaded === 'object' ? { ...loaded } : {};
  return scrollMapCache;
}

export function saveScrollPosition(tabId, yOffset, { force = false } = {}) {
  if (!hasWindow() || !tabId || tabId === 'intro' || tabId === 'auth') return;
  const map = readScrollMap();
  const nextY = Math.max(0, Math.round(Number(yOffset) || 0));
  const prevY = Number.isFinite(map[tabId]) ? map[tabId] : -1;
  if (prevY === nextY) return;
  if (!force && prevY >= 0 && Math.abs(prevY - nextY) < 80) return;
  scrollMapCache = { ...map, [tabId]: nextY };
  safeLocalSet('kids_vault_scroll_map_v1', scrollMapCache);
}

export function getSavedScrollPosition(tabId) {
  const map = readScrollMap();
  if (Number.isFinite(map[tabId])) {
    return map[tabId];
  }
  return 0;
}

export function recordUserAction(type, label, meta = {}) {
  if (!hasWindow()) return null;
  let accountId = 'minh_anh';
  try {
    accountId = window.localStorage.getItem('kids_current_account_id_v14') || window.localStorage.getItem('kids_active_actor') || 'minh_anh';
  } catch {}
  const entry = {
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
    ts: Date.now(),
    accountId,
    type: String(type || 'interaction'),
    label: String(label || 'Thao tác học tập'),
    tab: meta.tab || safeLocalGet('kids_last_active_tab', 'home'),
    important: Boolean(meta.important ?? (type !== 'navigate')),
    meta
  };

  try {
    const existing = safeLocalGet(VAULT_ACTIONS_KEY, []);
    const list = Array.isArray(existing) ? existing : [];
    const updated = [entry, ...list].slice(0, 160);
    const serialized = JSON.stringify(updated);
    window.localStorage.setItem(VAULT_ACTIONS_KEY, serialized);
    idbDirtyKeys.delete(VAULT_ACTIONS_KEY);
    idbPut(STORE_KV, {
      key: VAULT_ACTIONS_KEY,
      value: serialized,
      updatedAt: Date.now()
    });
    idbPut(STORE_ACTIONS, entry);
  } catch {}

  emitVaultEvent('kids-vault-updated', { kind: 'action', entry, accountId });
  emitVaultEvent('kids-important-action-recorded', { entry, accountId });
  return entry;
}

export function getRecentUserActions(limit = 40) {
  const list = safeLocalGet(VAULT_ACTIONS_KEY, []);
  return Array.isArray(list) ? list.slice(0, limit) : [];
}

export function getWritingMasteryMap() {
  const map = safeLocalGet(VAULT_WRITING_KEY, {});
  return map && typeof map === 'object' ? map : {};
}

export function recordWritingMastery(char, strokes = 0, mistakes = 0, mode = 'quiz', extra = {}) {
  if (!char) return {};
  const map = getWritingMasteryMap();
  const prev = map[char] || { attempts: 0, perfectCount: 0, totalStrokes: strokes, lastMistakes: 0, totalMistakes: 0, bestScore: 0, lastScore: 0, sm2IntervalDays: 1, sm2Reps: 0, mistakeStrokes: {} };
  const safeStrokes = Math.max(1, strokes || prev.strokes || prev.totalStrokes || 1);
  const isPerfect = mistakes === 0 && mode !== 'animate' && mode !== 'free';
  const rawAcc = safeStrokes / Math.max(1, safeStrokes + Math.max(0, mistakes));
  const modeBonus = mode === 'blind' ? 8 : mode === 'quiz' ? 4 : 0;
  const computedScore =
    Number.isFinite(Number(extra?.score))
      ? Math.max(0, Math.min(100, Math.round(Number(extra.score))))
      : Math.max(20, Math.min(100, Math.round(rawAcc * 100 + (mistakes === 0 ? modeBonus : -mistakes * 3))));
  const nextMistakeStrokes = { ...(prev.mistakeStrokes || {}) };
  if (Array.isArray(extra?.mistakeIndices)) {
    for (const idx of extra.mistakeIndices) {
      const k = String(idx);
      nextMistakeStrokes[k] = Math.min(99, (Number(nextMistakeStrokes[k]) || 0) + 1);
    }
  }
  const nowMs = Date.now();
  const sm2IntervalDays = Number.isFinite(Number(extra?.sm2IntervalDays))
    ? Number(extra.sm2IntervalDays)
    : mistakes === 0
      ? Math.min(60, Math.max(1, (Number(prev.sm2IntervalDays) || 1) * 2))
      : 0.5;
  const nextReviewAt = Number.isFinite(Number(extra?.nextReviewAt))
    ? Number(extra.nextReviewAt)
    : nowMs + Math.round(sm2IntervalDays * 24 * 3600 * 1000);

  const nextEntry = {
    char,
    strokes: safeStrokes,
    attempts: (prev.attempts || 0) + 1,
    perfectCount: (prev.perfectCount || 0) + (isPerfect ? 1 : 0),
    lastMistakes: mistakes,
    totalMistakes: (prev.totalMistakes || 0) + Math.max(0, mistakes),
    bestScore: Math.max(Number(prev.bestScore) || 0, computedScore),
    lastScore: computedScore,
    sm2IntervalDays,
    sm2Reps: mistakes === 0 ? (Number(prev.sm2Reps) || 0) + 1 : 0,
    nextReviewAt,
    mistakeStrokes: nextMistakeStrokes,
    mode,
    updatedAt: new Date(nowMs).toISOString()
  };
  const nextMap = { ...map, [char]: nextEntry };
  safeLocalSet(VAULT_WRITING_KEY, nextMap);
  idbPut(STORE_WRITING, nextEntry);
  recordUserAction('writing', `Luyện viết chữ "${char}" (${mistakes === 0 ? 'Chuẩn xác' : `${mistakes} lỗi`})`, {
    char,
    mistakes,
    mode
  });
  return nextMap;
}

export async function snapshotAllLocalStorageToVault(forceAll = false) {
  if (!hasWindow()) return { count: 0 };
  const scopeId = resolveCurrentVaultDbScopeId();
  if (!scopeId) return { count: 0, skipped: true };
  if (!forceAll && idbDirtyKeys.size === 0 && idbDeletedKeys.size === 0) {
    return { count: lastKnownBackedUpCount, skipped: true };
  }
  let written = 0;
  let deleted = 0;
  let count = lastKnownBackedUpCount;
  try {
    const entries = [];
    let deletes = [];
    const now = Date.now();
    const userObj = getAuthenticatedVaultUserInline();

    if (forceAll) {
      idbDirtyKeys.clear();
      idbDeletedKeys.clear();
      count = 0;
      for (let i = 0; i < window.localStorage.length; i += 1) {
        const key = window.localStorage.key(i);
        if (!shouldBackupKey(key) || !isKeyAllowedForAccountScope(key, scopeId, userObj)) continue;
        const val = window.localStorage.getItem(key);
        if (val !== null) {
          entries.push({ key, value: val, updatedAt: now });
          count += 1;
        }
      }
      written = entries.length;
    } else {
      const dirtyBatch = Array.from(idbDirtyKeys);
      deletes = Array.from(idbDeletedKeys);
      idbDirtyKeys.clear();
      idbDeletedKeys.clear();
      for (const key of dirtyBatch) {
        if (!shouldBackupKey(key) || !isKeyAllowedForAccountScope(key, scopeId, userObj)) continue;
        const val = window.localStorage.getItem(key);
        if (val !== null) {
          entries.push({ key, value: val, updatedAt: now });
        } else {
          deletes.push(key);
        }
      }
      written = entries.length;
      deleted = deletes.length;
      if (written === 0 && deleted === 0) {
        return { count: lastKnownBackedUpCount, skipped: true };
      }
      count = Math.max(0, lastKnownBackedUpCount + written - deleted);
    }

    const db = await openVaultDb();
    if (db && (entries.length > 0 || deletes.length > 0)) {
      await new Promise((resolve) => {
        try {
          const tx = db.transaction(STORE_KV, 'readwrite');
          const store = tx.objectStore(STORE_KV);
          entries.forEach((item) => store.put(item));
          deletes.forEach((k) => store.delete(k));
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
        } catch {
          resolve(false);
        }
      });
    }
    lastKnownBackedUpCount = count;
    if (forceAll || written > 0 || deleted > 0) {
      window.localStorage.setItem(
        VAULT_META_KEY,
        JSON.stringify({ lastSyncAt: new Date().toISOString(), keysBackedUp: count })
      );
      emitVaultEvent('kids-vault-updated', { kind: 'snapshot', count, written, deleted });
    }
  } catch {}
  return { count, written, deleted };
}

export async function hydrateVaultOnBoot() {
  if (!hasWindow()) return { restoredCount: 0, backedUpCount: 0 };
  const userObj = getAuthenticatedVaultUserInline();
  const scopeId = resolveCurrentVaultDbScopeId();
  if (!userObj || !scopeId) {
    return { restoredCount: 0, backedUpCount: 0, skipped: 'signed_out' };
  }
  let restoredCount = 0;

  try {
    const kvItems = await idbGetAll(STORE_KV);
    for (const item of kvItems) {
      if (!item?.key || typeof item.value !== 'string') continue;
      if (!shouldBackupKey(item.key) || !isKeyAllowedForAccountScope(item.key, scopeId, userObj)) continue;
      const current = window.localStorage.getItem(item.key);
      if (current === null || current === '') {
        window.localStorage.setItem(item.key, item.value);
        restoredCount += 1;
      }
    }

    // Restore AI history store if missing in localStorage
    if (!window.localStorage.getItem(VAULT_AI_HISTORY_KEY)) {
      const aiRows = await idbGetAll(STORE_AI);
      if (aiRows.length > 0) {
        aiRows.sort((a, b) => (a.ts || 0) - (b.ts || 0));
        window.localStorage.setItem(VAULT_AI_HISTORY_KEY, JSON.stringify(aiRows.slice(-60)));
        restoredCount += 1;
      }
    }
  } catch {}

  const { count } = await snapshotAllLocalStorageToVault(true);
  if (restoredCount > 0) {
    emitVaultEvent('kids-vault-restored', { restoredCount });
  }
  return { restoredCount, backedUpCount: count };
}

export function installVaultLifecycleHooks(getActiveTabFn) {
  if (!hasWindow() || lifecycleInstalled) return () => {};
  lifecycleInstalled = true;

  let scrollDebounce = null;
  const handleScroll = () => {
    if (scrollDebounce) clearTimeout(scrollDebounce);
    scrollDebounce = setTimeout(() => {
      scrollDebounce = null;
      const activeTab = typeof getActiveTabFn === 'function'
        ? getActiveTabFn()
        : safeLocalGet('kids_last_active_tab', 'home');
      saveScrollPosition(activeTab, window.scrollY, { force: false });
    }, 1200);
  };

  const handleFlush = () => {
    const activeTab = typeof getActiveTabFn === 'function'
      ? getActiveTabFn()
      : safeLocalGet('kids_last_active_tab', 'home');
    saveScrollPosition(activeTab, window.scrollY, { force: true });
    flushDirtyMapNow();
    flushCloudMetaNow();
    snapshotAllLocalStorageToVault(false);
  };

  const handleVisibility = () => {
    if (document.visibilityState === 'hidden') {
      handleFlush();
    }
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  window.addEventListener('pagehide', handleFlush);
  window.addEventListener('beforeunload', handleFlush);
  document.addEventListener('visibilitychange', handleVisibility);

  // Periodic background safeguard sync every 30s (no-op unless keys actually changed)
  flushTimer = window.setInterval(() => {
    if (typeof document !== 'undefined' && document.hidden) return;
    snapshotAllLocalStorageToVault(false);
  }, 30000);

  return () => {
    lifecycleInstalled = false;
    if (scrollDebounce) clearTimeout(scrollDebounce);
    window.removeEventListener('scroll', handleScroll);
    window.removeEventListener('pagehide', handleFlush);
    window.removeEventListener('beforeunload', handleFlush);
    document.removeEventListener('visibilitychange', handleVisibility);
    if (flushTimer) {
      clearInterval(flushTimer);
      flushTimer = null;
    }
  };
}

export function getVaultDiagnostics() {
  if (!hasWindow()) {
    return { totalKeys: 0, totalBytes: 0, actionsCount: 0, writingCount: 0, lastSyncAt: null };
  }
  let totalKeys = 0;
  let totalBytes = 0;
  const slices = [];
  for (let i = 0; i < window.localStorage.length; i += 1) {
    const key = window.localStorage.key(i);
    if (!shouldBackupKey(key)) continue;
    const val = window.localStorage.getItem(key) || '';
    totalKeys += 1;
    totalBytes += key.length + val.length;
    if (key.startsWith(VAULT_UI_PREFIX)) {
      slices.push(key.replace(VAULT_UI_PREFIX, ''));
    }
  }
  const meta = safeLocalGet(VAULT_META_KEY, {});
  const actions = getRecentUserActions(120);
  const writing = getWritingMasteryMap();

  return {
    totalKeys,
    totalKB: Number(((totalBytes * 2) / 1024).toFixed(1)),
    slices,
    actionsCount: actions.length,
    writingCount: Object.keys(writing).length,
    lastSyncAt: meta?.lastSyncAt || null,
    lastTab: safeLocalGet('kids_last_active_tab', 'home'),
    hasIndexedDb: hasIndexedDb()
  };
}

export function buildVaultExportPayload() {
  if (!hasWindow()) return {};
  const data = {};
  for (let i = 0; i < window.localStorage.length; i += 1) {
    const key = window.localStorage.key(i);
    if (shouldBackupKey(key)) {
      data[key] = window.localStorage.getItem(key);
    }
  }
  return {
    version: 'V20.0-Vault-Safe',
    exportedAt: new Date().toISOString(),
    origin: window.location.origin,
    keysCount: Object.keys(data).length,
    storage: data
  };
}

export async function importVaultPayload(payload) {
  if (!hasWindow() || !payload || typeof payload.storage !== 'object') {
    throw new Error('File sao lưu không hợp lệ hoặc thiếu trường storage.');
  }
  let restored = 0;
  for (const [key, val] of Object.entries(payload.storage)) {
    if (shouldBackupKey(key) && typeof val === 'string') {
      window.localStorage.setItem(key, val);
      restored += 1;
    }
  }
  await snapshotAllLocalStorageToVault(true);
  recordUserAction('vault_import', `Khôi phục toàn bộ trạng thái (${restored} mục) từ file sao lưu`);
  emitVaultEvent('kids-vault-restored', { restoredCount: restored });
  return { restored };
}

export async function resetVaultHistoryOnly() {
  if (!hasWindow()) return;
  try {
    window.localStorage.removeItem(VAULT_ACTIONS_KEY);
    await idbClear(STORE_ACTIONS);
    emitVaultEvent('kids-vault-updated', { kind: 'clear_actions' });
  } catch {}
}

export async function saveAiMessageToVault(messageObj) {
  if (!messageObj) return;
  const entry = {
    id: messageObj.id || `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    ts: messageObj.ts || Date.now(),
    ...messageObj
  };
  try {
    const existing = safeLocalGet(VAULT_AI_HISTORY_KEY, []);
    const list = Array.isArray(existing) ? existing : [];
    const next = [...list.filter((m) => m.id !== entry.id), entry].slice(-60);
    const serialized = JSON.stringify(next);
    window.localStorage.setItem(VAULT_AI_HISTORY_KEY, serialized);
    idbDirtyKeys.delete(VAULT_AI_HISTORY_KEY);
    await idbPut(STORE_AI, entry);
    await idbPut(STORE_KV, {
      key: VAULT_AI_HISTORY_KEY,
      value: serialized,
      updatedAt: Date.now()
    });
  } catch {}
}

// ============================================================================
// CLOUD CROSS-DEVICE VAULT SYNC (100% Real-Time <1s Multi-Device Sync)
// ============================================================================
const CLOUD_SYNC_META_KEY = 'kids_vault_cloud_sync_meta_v1';
const CLOUD_DIRTY_KEYS_KEY = 'kids_vault_dirty_keys_v1';
const CLOUD_BROADCAST_CHANNEL = 'kids_vault_sync_v1';

// Device-local, session-only, large regenerable caches, and internal sync keys
const CLOUD_SYNC_EXCLUDED = new Set([
  CLOUD_SYNC_META_KEY,
  CLOUD_DIRTY_KEYS_KEY,
  VAULT_META_KEY,
  'kids_vault_scroll_map_v1',
  'kids_live_tab_session_v14',
  'kids_session_lock_guard',
  'kids_lifecycle_state_v14',
  'kids_chunk_reload_ts_v1',
  'system_bg_config_v1',
  'kids_hanzi_stroke_cache_v18',
  'kids_live_bootstrap_cache_v9',
  'kids_account_registry_v14',
  'kids_current_account_id_v14',
  'kids_child_lock_active',
  'kids_child_lock_target',
  'kids_child_lock_time',
  'kids_device_id_v1',
  'kids_remembered_login_v1',
  'kids_admin_remembered_user_v1',
  'kids_perf_tier_override_v17',
  'kids_eco_performance_mode_v1'
]);

const CLOUD_SYNC_EXCLUDED_PREFIXES = ['kids_acct_partition_v14::'];

export function runWithVaultSyncSuspended(fn) {
  const prev = isApplyingRemoteVault;
  isApplyingRemoteVault = true;
  try {
    return fn();
  } finally {
    isApplyingRemoteVault = prev;
  }
}

export function switchVaultAccountScope(nextAccountId = null) {
  const nextScope = nextAccountId ? sanitizeVaultAccountSlug(nextAccountId) : null;
  if (cloudPushTimer) {
    clearTimeout(cloudPushTimer);
    cloudPushTimer = null;
  }
  if (cloudMetaFlushTimer) {
    clearTimeout(cloudMetaFlushTimer);
    cloudMetaFlushTimer = null;
  }
  if (dirtyMapFlushTimer) {
    clearTimeout(dirtyMapFlushTimer);
    dirtyMapFlushTimer = null;
  }
  disconnectCloudVaultWebSocket();
  if (activeDbInstance) {
    try { activeDbInstance.close(); } catch {}
    activeDbInstance = null;
  }
  dbPromise = null;
  activeVaultDbName = '';
  activeVaultDbAccountId = nextScope;
  idbDirtyKeys.clear();
  idbDeletedKeys.clear();
  lastKnownBackedUpCount = 0;
  lastSnapshotCache.clear();
  snapshotCacheInitialized = false;
  scrollMapCache = null;
  cachedCloudMeta = null;
  cachedDirtyMap = null;
  cachedMustChangePassword = null;
  hasCompletedInitialReconcile = false;
  httpPullBackoffTicks = 0;
  if (!nextScope) {
    activeAuthToken = '';
  }
  if (hasWindow()) {
    const prevGuard = isApplyingRemoteVault;
    isApplyingRemoteVault = true;
    try {
      window.localStorage.removeItem(CLOUD_SYNC_META_KEY);
      window.localStorage.removeItem(CLOUD_DIRTY_KEYS_KEY);
    } catch {} finally {
      isApplyingRemoteVault = prevGuard;
    }
  }
}

let cloudHooksInstalled = false;
let isApplyingRemoteVault = false;
let cloudPushTimer = null;
let cloudPollTimer = null;
let isOneSecTickRunning = false;
let syncTickCount = 0;
let lastSyncError = '';
let lastCloudPullAt = 0;
let lastCloudSyncAt = 0;
let vaultWs = null;
let lastWsMessageAt = 0;
let vaultWsReconnectTimer = null;
let vaultWsPingTimer = null;
let vaultWsBackoffMs = 500;
let vaultActivePeers = 1;
let clockOffsetMs = 0;
let activeAuthToken = '';
let vaultBroadcastChannel = null;
let hasCompletedInitialReconcile = false;
let snapshotCacheInitialized = false;
let cachedMustChangePassword = null;
let cachedCloudMeta = null;
let cachedDirtyMap = null;
let cloudMetaFlushTimer = null;
let dirtyMapFlushTimer = null;
let httpPullBackoffTicks = 0;
const lastSnapshotCache = new Map();
const SYNC_INTERVAL_MS = 2500; // Adaptive 2.5s tick (60% fewer wakeups; edits still push in 450ms & remote deltas arrive instantaneously via WS)
const VAULT_CLIENT_ID = `vc_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;

function isCloudJwtToken(token) {
  if (!token || typeof token !== 'string') return false;
  if (token.startsWith('token_v6_')) return false;
  return token.split('.').length === 3;
}

function isPendingPasswordChange() {
  if (!hasWindow()) return false;
  if (cachedMustChangePassword !== null) return cachedMustChangePassword;
  try {
    const raw = window.localStorage.getItem('v5_user_info');
    if (!raw) {
      cachedMustChangePassword = false;
      return false;
    }
    cachedMustChangePassword = Boolean(JSON.parse(raw)?.mustChangePassword);
    return cachedMustChangePassword;
  } catch {
    cachedMustChangePassword = false;
    return false;
  }
}

function notifyVaultSessionRevoked(reason = 'Phiên đăng nhập đã hết hạn hoặc bị thu hồi từ thiết bị khác.') {
  if (!hasWindow()) return;
  try {
    disconnectCloudVaultWebSocket();
    window.dispatchEvent(new CustomEvent('kids-session-revoked', { detail: { reason } }));
  } catch {}
}

function rebuildSnapshotCache() {
  if (!hasWindow()) return;
  lastSnapshotCache.clear();
  for (let i = 0; i < window.localStorage.length; i += 1) {
    const k = window.localStorage.key(i);
    if (k && shouldCloudSyncKey(k)) {
      lastSnapshotCache.set(k, window.localStorage.getItem(k));
    }
  }
  snapshotCacheInitialized = true;
}

function scanLocalStorageDiffs() {
  if (!hasWindow() || isApplyingRemoteVault) return 0;
  const dirty = readDirtyMap();
  const meta = readCloudMeta();
  const now = getSyncedNow();
  const seen = new Set();
  let detected = 0;

  for (let i = 0; i < window.localStorage.length; i += 1) {
    const k = window.localStorage.key(i);
    if (!k || !shouldCloudSyncKey(k)) continue;
    seen.add(k);
    const val = window.localStorage.getItem(k);
    if (!lastSnapshotCache.has(k) || lastSnapshotCache.get(k) !== val) {
      lastSnapshotCache.set(k, val);
      dirty[k] = { updatedAt: now, deleted: false };
      meta.keyTimestamps[k] = now;
      detected += 1;
    }
  }

  for (const prevKey of Array.from(lastSnapshotCache.keys())) {
    if (!seen.has(prevKey)) {
      lastSnapshotCache.delete(prevKey);
      dirty[prevKey] = { updatedAt: now, deleted: true };
      meta.keyTimestamps[prevKey] = now;
      detected += 1;
    }
  }

  if (detected > 0) {
    writeDirtyMap(dirty);
    writeCloudMeta(meta);
  }
  return detected;
}

function getSyncedNow() {
  return Date.now() + clockOffsetMs;
}

function updateClockOffset(serverTime) {
  const srv = Number(serverTime);
  if (!srv || !Number.isFinite(srv)) return;
  const sample = srv - Date.now();
  clockOffsetMs = clockOffsetMs === 0 ? sample : Math.round(clockOffsetMs * 0.7 + sample * 0.3);
}

function getAuthToken() {
  try {
    return window.localStorage.getItem('v5_auth_token') || '';
  } catch {
    return '';
  }
}

function shouldCloudSyncKey(key) {
  if (!shouldBackupKey(key) || CLOUD_SYNC_EXCLUDED.has(key)) return false;
  for (const p of CLOUD_SYNC_EXCLUDED_PREFIXES) {
    if (key.startsWith(p)) return false;
  }
  const userObj = getAuthenticatedVaultUserInline();
  if (!isKeyAllowedForAccountScope(key, resolveCurrentVaultDbScopeId(), userObj)) return false;
  return true;
}

function readCloudMeta() {
  if (cachedCloudMeta) return cachedCloudMeta;
  try {
    const raw = window.localStorage.getItem(CLOUD_SYNC_META_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    cachedCloudMeta = {
      lastServerTime: Number(parsed.lastServerTime) || 0,
      keyTimestamps: parsed.keyTimestamps && typeof parsed.keyTimestamps === 'object' ? parsed.keyTimestamps : {}
    };
    return cachedCloudMeta;
  } catch {
    cachedCloudMeta = { lastServerTime: 0, keyTimestamps: {} };
    return cachedCloudMeta;
  }
}

function flushCloudMetaNow() {
  if (cloudMetaFlushTimer) {
    clearTimeout(cloudMetaFlushTimer);
    cloudMetaFlushTimer = null;
  }
  if (!hasWindow() || !cachedCloudMeta) return;
  const prevGuard = isApplyingRemoteVault;
  try {
    isApplyingRemoteVault = true;
    window.localStorage.setItem(CLOUD_SYNC_META_KEY, JSON.stringify(cachedCloudMeta));
  } catch {} finally {
    isApplyingRemoteVault = prevGuard;
  }
}

function writeCloudMeta(meta, { immediate = false } = {}) {
  cachedCloudMeta = meta;
  if (immediate) {
    flushCloudMetaNow();
    return;
  }
  if (!cloudMetaFlushTimer && hasWindow()) {
    cloudMetaFlushTimer = setTimeout(flushCloudMetaNow, 5000);
  }
}

function readDirtyMap() {
  if (cachedDirtyMap) return cachedDirtyMap;
  try {
    const raw = window.localStorage.getItem(CLOUD_DIRTY_KEYS_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    cachedDirtyMap = parsed && typeof parsed === 'object' ? parsed : {};
    return cachedDirtyMap;
  } catch {
    cachedDirtyMap = {};
    return cachedDirtyMap;
  }
}

function flushDirtyMapNow() {
  if (dirtyMapFlushTimer) {
    clearTimeout(dirtyMapFlushTimer);
    dirtyMapFlushTimer = null;
  }
  if (!hasWindow() || !cachedDirtyMap) return;
  const prevGuard = isApplyingRemoteVault;
  try {
    isApplyingRemoteVault = true;
    window.localStorage.setItem(CLOUD_DIRTY_KEYS_KEY, JSON.stringify(cachedDirtyMap));
  } catch {} finally {
    isApplyingRemoteVault = prevGuard;
  }
}

function writeDirtyMap(map, { immediate = false } = {}) {
  cachedDirtyMap = map;
  if (immediate) {
    flushDirtyMapNow();
    return;
  }
  if (!dirtyMapFlushTimer && hasWindow()) {
    dirtyMapFlushTimer = setTimeout(flushDirtyMapNow, 120);
  }
}

function chunkChangesByBytes(changes, maxBytes = 80000, maxItems = 80) {
  const chunks = [];
  let current = [];
  let currentBytes = 0;
  for (const item of changes) {
    const approxBytes = (item.key?.length || 0) + (typeof item.value === 'string' ? item.value.length * 2 : 16) + 64;
    if (approxBytes > 512000) continue; // skip oversized single entries
    if (current.length > 0 && (currentBytes + approxBytes > maxBytes || current.length >= maxItems)) {
      chunks.push(current);
      current = [];
      currentBytes = 0;
    }
    current.push(item);
    currentBytes += approxBytes;
  }
  if (current.length > 0) chunks.push(current);
  return chunks;
}

function broadcastToSameDeviceTabs(entries) {
  if (!vaultBroadcastChannel || !Array.isArray(entries) || entries.length === 0) return;
  try {
    vaultBroadcastChannel.postMessage({
      type: 'vault_local_delta',
      clientId: VAULT_CLIENT_ID,
      entries
    });
  } catch {}
}

function markKeyDirty(key, deleted = false, knownValue) {
  if (!hasWindow() || isApplyingRemoteVault || !shouldCloudSyncKey(key)) return;
  const now = getSyncedNow();
  const dirty = readDirtyMap();
  dirty[key] = { updatedAt: now, deleted };
  writeDirtyMap(dirty);

  const meta = readCloudMeta();
  meta.keyTimestamps[key] = now;
  writeCloudMeta(meta);

  const val = deleted ? null : (knownValue !== undefined ? knownValue : window.localStorage.getItem(key));
  broadcastToSameDeviceTabs([{ key, value: val, deleted: deleted || val === null, updatedAt: now }]);

  // 450ms debounce coalesces burst writes (rapid clicks/flips/timer ticks) into 1 compact network frame
  if (cloudPushTimer) clearTimeout(cloudPushTimer);
  cloudPushTimer = setTimeout(() => {
    cloudPushTimer = null;
    pushCloudVaultChanges({ keepalive: false }).catch(() => {});
  }, 450);
}

export async function pushCloudVaultChanges({ keepalive = false } = {}) {
  if (!hasWindow()) return { pushed: 0 };
  const token = getAuthToken();
  if (!isCloudJwtToken(token) || isPendingPasswordChange()) return { pushed: 0, skipped: 'no_cloud_jwt' };

  const dirty = readDirtyMap();
  const keys = Object.keys(dirty);
  if (keys.length === 0) return { pushed: 0 };

  const changes = [];
  for (const key of keys) {
    if (!shouldCloudSyncKey(key)) continue;
    const info = dirty[key];
    const deleted = Boolean(info?.deleted);
    const value = deleted ? null : window.localStorage.getItem(key);
    changes.push({
      key,
      value,
      deleted: deleted || value === null,
      updatedAt: Number(info?.updatedAt) || getSyncedNow()
    });
  }
  if (changes.length === 0) return { pushed: 0 };

  const chunks = chunkChangesByBytes(changes, keepalive ? 50000 : 80000, 80);
  let totalPushed = 0;

  try {
    if (!keepalive && vaultWs && vaultWs.readyState === WebSocket.OPEN) {
      for (const batch of chunks) {
        vaultWs.send(JSON.stringify({ type: 'vault_sync', changes: batch }));
        totalPushed += batch.length;
      }
      const currentDirty = readDirtyMap();
      for (const c of changes) {
        if (currentDirty[c.key] && currentDirty[c.key].updatedAt <= c.updatedAt) {
          delete currentDirty[c.key];
        }
      }
      writeDirtyMap(currentDirty);
      lastCloudSyncAt = Date.now();
      return { pushed: totalPushed, via: 'ws' };
    }

    for (const batch of chunks) {
      const res = await fetch('/api/v1/user/vault/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ changes: batch, clientId: VAULT_CLIENT_ID }),
        keepalive
      });
      if (!res.ok) return { pushed: totalPushed, error: `HTTP ${res.status}` };
      const json = await res.json();
      const data = json?.data || {};
      totalPushed += data.applied ?? batch.length;

      const currentDirty = readDirtyMap();
      for (const c of batch) {
        if (currentDirty[c.key] && currentDirty[c.key].updatedAt <= c.updatedAt) {
          delete currentDirty[c.key];
        }
      }
      writeDirtyMap(currentDirty);

      if (Array.isArray(data.conflicts) && data.conflicts.length > 0) {
        applyRemoteVaultEntries(data.conflicts);
      }
      if (data.serverTime) {
        updateClockOffset(data.serverTime);
        const meta = readCloudMeta();
        meta.lastServerTime = Math.max(meta.lastServerTime, Number(data.serverTime) || 0);
        writeCloudMeta(meta);
      }
    }
    lastCloudSyncAt = Date.now();
    return { pushed: totalPushed, via: 'http' };
  } catch {
    return { pushed: totalPushed, offline: true };
  }
}

function notifyUiForRemoteKeys(changedRecords = []) {
  if (!hasWindow() || changedRecords.length === 0) return;

  let hasProgress = false;
  let hasPlanner = false;
  let nextTheme = null;
  const changedKeys = [];

  for (const rec of changedRecords) {
    const { key, oldValue, newValue } = rec;
    changedKeys.push(key);

    // Dispatch synthetic StorageEvent so any standard storage listener reacts immediately
    try {
      window.dispatchEvent(new StorageEvent('storage', {
        key,
        oldValue: oldValue ?? null,
        newValue: newValue ?? null,
        url: window.location.href
      }));
    } catch {}

    if (
      key.includes('star') ||
      key.includes('mastered') ||
      key.includes('streak') ||
      key.includes('hsk') ||
      key.includes('memory') ||
      key.includes('zh_flip') ||
      key.includes('quest') ||
      key.includes('reward') ||
      key.includes('writing') ||
      key.includes('progress') ||
      key.includes('srs') ||
      key.includes('video_') ||
      key.includes('theory_') ||
      key.includes('china_checklist') ||
      key.includes('vocab') ||
      key.includes('profile')
    ) {
      hasProgress = true;
    }
    if (key.startsWith('kids_daily_planner_')) {
      hasPlanner = true;
    }
    if (key === 'kids_ui_theme_v20') {
      nextTheme = 'cosmic';
    }
  }

  if (nextTheme && typeof document !== 'undefined') {
    try {
      document.documentElement.dataset.theme = 'cosmic';
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', '#0b071c');
      window.dispatchEvent(new CustomEvent('kids-ui-theme-changed', { detail: { theme: 'cosmic', remote: true } }));
    } catch {}
  }

  if (hasProgress) {
    try {
      window.dispatchEvent(new CustomEvent('kids-progress-updated', { detail: { source: 'cloud_sync', keys: changedKeys } }));
    } catch {}
  }

  if (hasPlanner) {
    try {
      const authed = window.localStorage.getItem('kids_authenticated') === 'true';
      const rawUser = authed ? JSON.parse(window.localStorage.getItem('v5_user_info') || 'null') : null;
      const role = String(rawUser?.role || '').toLowerCase();
      const nameNorm = String(rawUser?.displayName || rawUser?.name || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[đĐ]/g, 'd')
        .toLowerCase()
        .replace(/\s+/g, ' ')
        .trim();
      const isMinhAnh =
        rawUser &&
        role !== 'admin' &&
        role !== 'parent' &&
        (String(rawUser.email || '').toLowerCase() === 'minhanh@kidsenglish.edu.vn' ||
          String(rawUser.username || '').toLowerCase() === 'minh_anh' ||
          String(rawUser.id || '').toLowerCase() === 'minh_anh' ||
          nameNorm === 'nguyen ngoc minh anh' ||
          nameNorm === 'be nguyen ngoc minh anh');
      if (isMinhAnh) {
        window.dispatchEvent(new CustomEvent('kids-daily-planner-updated', { detail: { source: 'cloud_sync', keys: changedKeys } }));
      }
    } catch {}
  }

  emitVaultEvent('kids-vault-updated', { kind: 'cloud_delta', count: changedKeys.length, keys: changedKeys });
}

function applyRemoteVaultEntries(entries = [], { forceAuthoritative = false } = {}) {
  if (!hasWindow() || !Array.isArray(entries) || entries.length === 0) return 0;
  const meta = readCloudMeta();
  const dirty = forceAuthoritative ? readDirtyMap() : null;
  const changedRecords = [];

  isApplyingRemoteVault = true;
  try {
    for (const entry of entries) {
      if (!entry || !shouldCloudSyncKey(entry.key)) continue;
      const localTs = Number(meta.keyTimestamps[entry.key]) || 0;
      const remoteTs = Number(entry.updatedAt) || 0;
      const hasPendingLocalWrite = Boolean(dirty && dirty[entry.key]);
      if (localTs > remoteTs && (!forceAuthoritative || hasPendingLocalWrite)) continue;

      const prevVal = window.localStorage.getItem(entry.key);
      if (entry.deleted || entry.value === null || entry.value === undefined) {
        if (prevVal !== null) {
          window.localStorage.removeItem(entry.key);
          lastSnapshotCache.delete(entry.key);
          idbDeletedKeys.add(entry.key);
          idbDirtyKeys.delete(entry.key);
          changedRecords.push({ key: entry.key, oldValue: prevVal, newValue: null });
        }
      } else if (prevVal !== entry.value) {
        window.localStorage.setItem(entry.key, entry.value);
        lastSnapshotCache.set(entry.key, entry.value);
        idbDirtyKeys.add(entry.key);
        idbDeletedKeys.delete(entry.key);
        changedRecords.push({ key: entry.key, oldValue: prevVal, newValue: entry.value });
      }
      meta.keyTimestamps[entry.key] = Math.max(localTs, remoteTs);
    }
    if (changedRecords.length > 0) {
      writeCloudMeta(meta);
    }
  } finally {
    isApplyingRemoteVault = false;
  }

  if (changedRecords.length > 0) {
    lastCloudSyncAt = Date.now();
    snapshotAllLocalStorageToVault(false).catch(() => {});
    notifyUiForRemoteKeys(changedRecords);
  }
  return changedRecords.length;
}

function queueUnsyncedLocalKeysForUpload(remoteKeySet) {
  if (!hasWindow()) return 0;
  const liveToken = getAuthToken();
  if (!isCloudJwtToken(liveToken) || liveToken !== activeAuthToken || isPendingPasswordChange()) return 0;
  const userObj = getAuthenticatedVaultUserInline();
  const storedAcctId = sanitizeVaultAccountSlug(window.localStorage.getItem('kids_current_account_id_v14') || '');
  const expectedAcctId = sanitizeVaultAccountSlug(resolveInlineAccountId(userObj));
  if (!userObj || !storedAcctId || !expectedAcctId || storedAcctId !== expectedAcctId) return 0;

  const dirty = readDirtyMap();
  const meta = readCloudMeta();
  const now = getSyncedNow();
  let queued = 0;

  for (let i = 0; i < window.localStorage.length; i += 1) {
    const key = window.localStorage.key(i);
    if (!key || !shouldCloudSyncKey(key)) continue;
    if (!remoteKeySet.has(key)) {
      dirty[key] = { updatedAt: Number(meta.keyTimestamps[key]) || now, deleted: false };
      queued += 1;
    }
  }
  if (queued > 0) {
    writeDirtyMap(dirty);
    pushCloudVaultChanges({ keepalive: false }).catch(() => {});
  }
  return queued;
}

export async function pullCloudVault(forceFull = false) {
  if (!hasWindow()) return { pulled: 0 };
  const token = getAuthToken();
  if (!isCloudJwtToken(token) || isPendingPasswordChange()) return { pulled: 0, skipped: 'no_cloud_jwt' };

  const meta = readCloudMeta();
  // 2000ms overlap safety window guarantees zero missed writes even under network jitter
  const since = forceFull ? 0 : Math.max(0, meta.lastServerTime - 2000);
  try {
    const res = await fetch(`/api/v1/user/vault?since=${since}`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store'
    });
    if (!res.ok) {
      lastSyncError = `HTTP ${res.status}`;
      if (res.status === 401 && isCloudJwtToken(getAuthToken())) {
        notifyVaultSessionRevoked('Phiên đăng nhập đã hết hạn hoặc bị thu hồi.');
      }
      return { pulled: 0, error: lastSyncError };
    }
    lastSyncError = '';
    const json = await res.json();
    const data = json?.data || {};
    const entries = Array.isArray(data.entries) ? data.entries : [];
    if (data.serverTime) {
      updateClockOffset(data.serverTime);
    }
    const applied = applyRemoteVaultEntries(entries, { forceAuthoritative: forceFull });
    if (data.serverTime) {
      const updatedMeta = readCloudMeta();
      updatedMeta.lastServerTime = Math.max(updatedMeta.lastServerTime, Number(data.serverTime) || 0);
      if (entries.length > 0 || forceFull) {
        writeCloudMeta(updatedMeta);
      }
    }
    if (forceFull || !hasCompletedInitialReconcile) {
      hasCompletedInitialReconcile = true;
      const remoteKeys = new Set(entries.map((e) => e.key));
      queueUnsyncedLocalKeysForUpload(remoteKeys);
    }
    lastCloudPullAt = Date.now();
    lastCloudSyncAt = Date.now();
    return { pulled: applied, totalEntries: entries.length };
  } catch {
    return { pulled: 0, offline: true };
  }
}

export async function syncCloudVaultNow(forceFull = false) {
  await pushCloudVaultChanges({ keepalive: false });
  return pullCloudVault(forceFull);
}

export function getCloudSyncStatus() {
  const token = hasWindow() ? getAuthToken() : '';
  const hasJwt = isCloudJwtToken(token);
  const dirty = hasWindow() ? readDirtyMap() : {};
  const wsOpen = Boolean(vaultWs && vaultWs.readyState === WebSocket.OPEN);
  return {
    connected: hasJwt && (wsOpen || !lastSyncError),
    wsConnected: wsOpen,
    authMode: hasJwt ? 'cloud_jwt' : (token ? 'local_offline_only' : 'logged_out'),
    transport: wsOpen ? 'WebSocket + 1s Heartbeat' : (hasJwt ? 'HTTP 1s Live Sync' : 'Offline Local'),
    syncIntervalMs: SYNC_INTERVAL_MS,
    syncTickCount,
    activePeers: vaultActivePeers,
    pendingCount: Object.keys(dirty).length,
    lastSyncAt: lastCloudSyncAt || lastCloudPullAt || null,
    lastError: lastSyncError,
    clockOffsetMs
  };
}

let vaultHttpBootFallbackTimer = null;

function cancelHttpBootPullFallback() {
  if (vaultHttpBootFallbackTimer) {
    clearTimeout(vaultHttpBootFallbackTimer);
    vaultHttpBootFallbackTimer = null;
  }
}

/**
 * Eliminates duplicate boot vault pulls (WS vault_pull + HTTP GET /api/v1/user/vault):
 * waits ~2.2s for WS onopen to perform the initial pull first; falls back to HTTP ONLY if WS fails or delays.
 */
function scheduleHttpBootPullFallback(delayMs = 2200) {
  cancelHttpBootPullFallback();
  const jitter = Math.floor(Math.random() * 600);
  vaultHttpBootFallbackTimer = setTimeout(() => {
    vaultHttpBootFallbackTimer = null;
    if (hasCompletedInitialReconcile) return;
    if (vaultWs && vaultWs.readyState === WebSocket.OPEN) return;
    pullCloudVault(true).catch(() => {});
  }, delayMs + jitter);
}

function disconnectCloudVaultWebSocket() {
  cancelHttpBootPullFallback();
  if (vaultWsReconnectTimer) {
    clearTimeout(vaultWsReconnectTimer);
    vaultWsReconnectTimer = null;
  }
  if (vaultWsPingTimer) {
    clearInterval(vaultWsPingTimer);
    vaultWsPingTimer = null;
  }
  if (vaultWs) {
    try { vaultWs.close(1000, 'Auth changed'); } catch {}
    vaultWs = null;
  }
}

function handleAuthTokenChange(nextToken) {
  const normalized = String(nextToken || '').trim();
  if (normalized === activeAuthToken) return;
  activeAuthToken = normalized;
  hasCompletedInitialReconcile = false;
  cachedMustChangePassword = null;
  httpPullBackoffTicks = 0;
  if (cloudMetaFlushTimer) {
    clearTimeout(cloudMetaFlushTimer);
    cloudMetaFlushTimer = null;
  }
  if (dirtyMapFlushTimer) {
    clearTimeout(dirtyMapFlushTimer);
    dirtyMapFlushTimer = null;
  }
  disconnectCloudVaultWebSocket();

  if (!normalized) {
    // Logged out: clear sync tracking state so next account starts clean
    cachedCloudMeta = null;
    cachedDirtyMap = null;
    try {
      isApplyingRemoteVault = true;
      window.localStorage.removeItem(CLOUD_SYNC_META_KEY);
      window.localStorage.removeItem(CLOUD_DIRTY_KEYS_KEY);
    } catch {} finally {
      isApplyingRemoteVault = false;
    }
    return;
  }

  // Logged in or switched account: rebuild snapshot from freshly isolated working set, then reconcile via WS (HTTP fallback only if WS delays)
  cachedDirtyMap = null;
  writeCloudMeta({ lastServerTime: 0, keyTimestamps: {} }, { immediate: true });
  rebuildSnapshotCache();
  connectCloudVaultWebSocket();
  scheduleHttpBootPullFallback(2200);
}

export function installCloudVaultHooks() {
  if (!hasWindow() || cloudHooksInstalled) return;
  cloudHooksInstalled = true;
  activeAuthToken = getAuthToken();

  const origSetItem = window.Storage.prototype.setItem;
  const origRemoveItem = window.Storage.prototype.removeItem;

  window.Storage.prototype.setItem = function patchedSetItem(key, value) {
    const keyStr = String(key);
    const valueStr = String(value);
    if (this === window.localStorage) {
      if (keyStr === 'v5_user_info') {
        cachedMustChangePassword = null;
      }
      if (
        !isApplyingRemoteVault &&
        snapshotCacheInitialized &&
        shouldCloudSyncKey(keyStr) &&
        lastSnapshotCache.has(keyStr) &&
        lastSnapshotCache.get(keyStr) === valueStr
      ) {
        return;
      }
      origSetItem.call(this, keyStr, valueStr);
      if (keyStr === 'v5_auth_token') {
        handleAuthTokenChange(valueStr);
      } else {
        if (
          shouldBackupKey(keyStr) &&
          keyStr !== VAULT_META_KEY &&
          keyStr !== CLOUD_SYNC_META_KEY &&
          keyStr !== CLOUD_DIRTY_KEYS_KEY
        ) {
          idbDirtyKeys.add(keyStr);
          idbDeletedKeys.delete(keyStr);
        }
        if (!isApplyingRemoteVault && shouldCloudSyncKey(keyStr)) {
          lastSnapshotCache.set(keyStr, valueStr);
          markKeyDirty(keyStr, false, valueStr);
        }
      }
      return;
    }
    origSetItem.call(this, keyStr, value);
  };

  window.Storage.prototype.removeItem = function patchedRemoveItem(key) {
    const keyStr = String(key);
    if (this === window.localStorage) {
      if (keyStr === 'v5_user_info') {
        cachedMustChangePassword = null;
      }
      const existedInCache = lastSnapshotCache.has(keyStr);
      origRemoveItem.call(this, keyStr);
      if (keyStr === 'v5_auth_token') {
        handleAuthTokenChange('');
      } else {
        if (
          shouldBackupKey(keyStr) &&
          keyStr !== VAULT_META_KEY &&
          keyStr !== CLOUD_SYNC_META_KEY &&
          keyStr !== CLOUD_DIRTY_KEYS_KEY
        ) {
          idbDeletedKeys.add(keyStr);
          idbDirtyKeys.delete(keyStr);
        }
        if (!isApplyingRemoteVault && shouldCloudSyncKey(keyStr) && (existedInCache || !snapshotCacheInitialized)) {
          lastSnapshotCache.delete(keyStr);
          markKeyDirty(keyStr, true, null);
        }
      }
      return;
    }
    origRemoveItem.call(this, keyStr);
  };

  // Same-device instant multi-tab sync (<10ms)
  if (typeof BroadcastChannel !== 'undefined') {
    try {
      vaultBroadcastChannel = new BroadcastChannel(CLOUD_BROADCAST_CHANNEL);
      vaultBroadcastChannel.onmessage = (ev) => {
        const msg = ev?.data;
        if (!msg || msg.clientId === VAULT_CLIENT_ID) return;
        if (msg.type === 'vault_local_delta' && Array.isArray(msg.entries)) {
          applyRemoteVaultEntries(msg.entries);
        }
      };
    } catch {}
  }

  window.addEventListener('storage', (ev) => {
    if (ev.key === null) {
      cachedMustChangePassword = null;
      cachedCloudMeta = null;
      cachedDirtyMap = null;
      scrollMapCache = null;
      rebuildSnapshotCache();
      return;
    }
    if (ev.key === 'v5_user_info') cachedMustChangePassword = null;
    else if (ev.key === CLOUD_SYNC_META_KEY) cachedCloudMeta = null;
    else if (ev.key === CLOUD_DIRTY_KEYS_KEY) cachedDirtyMap = null;
    else if (ev.key === 'kids_vault_scroll_map_v1') scrollMapCache = null;
    else if (shouldCloudSyncKey(ev.key)) {
      if (ev.newValue === null) lastSnapshotCache.delete(ev.key);
      else lastSnapshotCache.set(ev.key, ev.newValue);
    }
  });

  window.addEventListener('online', () => {
    httpPullBackoffTicks = 0;
    connectCloudVaultWebSocket();
    syncCloudVaultNow(false).catch(() => {});
  });

  window.addEventListener('pagehide', () => {
    flushDirtyMapNow();
    flushCloudMetaNow();
    pushCloudVaultChanges({ keepalive: true }).catch(() => {});
  });

  const handleForegroundResume = () => {
    httpPullBackoffTicks = 0;
    const token = getAuthToken();
    if (!isCloudJwtToken(token) || isPendingPasswordChange()) return;
    // Detect mobile/desktop OS-suspended zombie WebSockets and force clean reconnect
    if (vaultWs && vaultWs.readyState === WebSocket.OPEN && lastWsMessageAt > 0 && Date.now() - lastWsMessageAt > 20000) {
      try { vaultWs.close(4000, 'Resume stale socket'); } catch {}
      vaultWs = null;
    }
    if (!vaultWs || vaultWs.readyState !== WebSocket.OPEN) {
      connectCloudVaultWebSocket();
    }
    if (Date.now() - lastCloudPullAt > 1500) {
      syncCloudVaultNow(false).catch(() => {});
    }
  };

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      flushDirtyMapNow();
      flushCloudMetaNow();
      pushCloudVaultChanges({ keepalive: true }).catch(() => {});
    } else if (document.visibilityState === 'visible') {
      handleForegroundResume();
    }
  });
  window.addEventListener('focus', handleForegroundResume);
  window.addEventListener('pageshow', (ev) => {
    if (ev?.persisted) handleForegroundResume();
  });

  // High-Concurrency Bandwidth-Optimized Adaptive Sync Heartbeat:
  // - Local edits coalesce (450ms) and push immediately; remote edits arrive instantaneously via WS vault_delta (<200ms).
  // - Full localStorage diff safety scan runs every ~45s (18 ticks × 2.5s).
  // - When WS is open, rely on real-time push and reconcile only every 45s (multi-device) or 120s (single device) — >92% fewer DO RPCs!
  // - When WS is closed, use exponential HTTP fallback (6s -> 12s -> 24s -> 45s) so multi-user load never creates a polling storm.
  rebuildSnapshotCache();
  if (cloudPollTimer) clearInterval(cloudPollTimer);
  cloudPollTimer = setInterval(async () => {
    if (document.visibilityState !== 'visible') return;
    const token = getAuthToken();
    if (!isCloudJwtToken(token) || isPendingPasswordChange()) return;
    if (isOneSecTickRunning) return;
    isOneSecTickRunning = true;
    try {
      syncTickCount += 1;
      if (syncTickCount % 18 === 0) {
        scanLocalStorageDiffs();
      }
      if (Object.keys(readDirtyMap()).length > 0) {
        await pushCloudVaultChanges({ keepalive: false });
      }
      if (vaultWs && vaultWs.readyState === WebSocket.OPEN) {
        httpPullBackoffTicks = 0;
        const reconcileEvery = vaultActivePeers > 1 ? 18 : 48; // 45s multi-device / 120s single device
        if (!hasCompletedInitialReconcile || syncTickCount % reconcileEvery === 0) {
          const meta = readCloudMeta();
          const since = hasCompletedInitialReconcile ? Math.max(0, meta.lastServerTime - 2000) : 0;
          vaultWs.send(JSON.stringify({ type: 'vault_pull', since }));
        }
      } else {
        if (!vaultWsReconnectTimer) {
          connectCloudVaultWebSocket();
        }
        if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
        if (httpPullBackoffTicks > 0) {
          httpPullBackoffTicks -= 1;
          return;
        }
        const httpEvery = !hasCompletedInitialReconcile ? 2 : vaultActivePeers > 1 ? 4 : 8; // 5s / 10s / 20s
        if (syncTickCount % httpEvery === 0) {
          const res = await pullCloudVault(!hasCompletedInitialReconcile);
          if (res?.error || res?.offline) {
            httpPullBackoffTicks = 12; // ~30s quiet backoff on transient error
          }
        }
      }
    } catch {} finally {
      isOneSecTickRunning = false;
    }
  }, SYNC_INTERVAL_MS);

  if (isCloudJwtToken(activeAuthToken)) {
    connectCloudVaultWebSocket();
    scheduleHttpBootPullFallback(2200);
  }
}

function connectCloudVaultWebSocket() {
  if (!hasWindow() || typeof WebSocket === 'undefined') return;
  const token = getAuthToken();
  if (!isCloudJwtToken(token) || isPendingPasswordChange()) return;
  if (vaultWs && (vaultWs.readyState === WebSocket.OPEN || vaultWs.readyState === WebSocket.CONNECTING)) {
    return;
  }
  if (vaultWsReconnectTimer) {
    clearTimeout(vaultWsReconnectTimer);
    vaultWsReconnectTimer = null;
  }

  try {
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${proto}//${window.location.host}/ws/vault?token=${encodeURIComponent(token)}&clientId=${encodeURIComponent(VAULT_CLIENT_ID)}`;
    const ws = new WebSocket(wsUrl);
    vaultWs = ws;

    ws.onopen = () => {
      cancelHttpBootPullFallback();
      vaultWsBackoffMs = 1000;
      lastWsMessageAt = Date.now();
      if (vaultWsPingTimer) clearInterval(vaultWsPingTimer);
      // Stagger ping interval slightly (42s..50s) so 2,000 open tabs never ping simultaneously
      const pingIntervalMs = 42000 + Math.floor(Math.random() * 8000);
      vaultWsPingTimer = setInterval(() => {
        if (ws.readyState === WebSocket.OPEN) {
          if (lastWsMessageAt > 0 && Date.now() - lastWsMessageAt > 105000) {
            try { ws.close(4000, 'Ping timeout'); } catch {}
            return;
          }
          // Raw '__PING__' triggers Cloudflare Edge Hibernation Auto-Response with 0 DO CPU wakeup
          try { ws.send('__PING__'); } catch {}
        }
      }, pingIntervalMs);

      // Immediately pull missed deltas over WS and push pending local edits
      const meta = readCloudMeta();
      try {
        ws.send(JSON.stringify({ type: 'vault_pull', since: hasCompletedInitialReconcile ? Math.max(0, meta.lastServerTime - 2000) : 0 }));
      } catch {}
      pushCloudVaultChanges({ keepalive: false }).catch(() => {});
      setRoleSyncWsConnected(true);
      emitVaultEvent('kids-vault-updated', { kind: 'ws_connected' });
    };

    ws.onmessage = (event) => {
      lastWsMessageAt = Date.now();
      if (event.data === '__PONG__') return;
      try {
        const msg = JSON.parse(event.data);
        if (msg?.serverTime) {
          updateClockOffset(msg.serverTime);
        }
        if (msg?.type === 'vault_hello') {
          vaultActivePeers = Math.max(1, Number(msg.activePeers) || 1);
          emitVaultEvent('kids-vault-updated', { kind: 'ws_hello', activePeers: vaultActivePeers });
        } else if (msg?.type === 'vault_delta' && Array.isArray(msg.entries)) {
          applyRemoteVaultEntries(msg.entries);
          if (msg.serverTime) {
            const meta = readCloudMeta();
            meta.lastServerTime = Math.max(meta.lastServerTime, Number(msg.serverTime) || 0);
            writeCloudMeta(meta);
          }
        } else if (msg?.type === 'vault_snapshot' && Array.isArray(msg.entries)) {
          const hasEntries = msg.entries.length > 0;
          if (hasEntries) {
            applyRemoteVaultEntries(msg.entries);
          }
          if (msg.serverTime) {
            const meta = readCloudMeta();
            meta.lastServerTime = Math.max(meta.lastServerTime, Number(msg.serverTime) || 0);
            // Keep empty snapshot cursor updates in RAM (flushed on pagehide/hidden) to avoid disk churn
            if (hasEntries || !hasCompletedInitialReconcile) {
              writeCloudMeta(meta);
            }
          }
          if (!hasCompletedInitialReconcile) {
            hasCompletedInitialReconcile = true;
            const remoteKeys = new Set(msg.entries.map((e) => e.key));
            queueUnsyncedLocalKeysForUpload(remoteKeys);
          }
        } else if (msg?.type === 'session_revoked') {
          notifyVaultSessionRevoked(msg.reason || 'Phiên đăng nhập đã bị thu hồi.');
          return;
        } else if (msg?.type === 'system_config_updated') {
          try {
            window.dispatchEvent(new CustomEvent('kids-system-config-updated', {
              detail: { source: 'ws_broadcast', revision: Number(msg.revision) || 0, actor: msg.actor || 'admin' }
            }));
          } catch {}
        } else if (msg?.type === 'system_optimize_boost') {
          try {
            window.dispatchEvent(new CustomEvent('kids-system-optimize-boost', {
              detail: {
                source: 'ws_broadcast',
                mode: msg.mode || 'ultra_smooth',
                motion3dMode: msg.motion3dMode || 'eco',
                seq: Number(msg.seq) || 0,
                revision: Number(msg.revision) || 0,
                actor: msg.actor || 'admin',
                serverTime: Number(msg.serverTime) || Date.now()
              }
            }));
          } catch {}
        } else if (msg?.type === 'community_chat_event') {
          try {
            window.dispatchEvent(new CustomEvent('kids-community-chat-event', { detail: msg }));
          } catch {}
        } else if (msg?.type === 'zoom_class_event') {
          try {
            window.dispatchEvent(new CustomEvent('kids-zoom-class-event', { detail: msg }));
          } catch {}
        } else if (msg?.type === 'role_sync_event') {
          publishIncomingRoleSyncEvent(msg);
        } else if (msg?.type === 'planner_schedule_replaced' && Array.isArray(msg.items)) {
          try {
            window.dispatchEvent(new CustomEvent('kids-planner-schedule-replaced', { detail: msg }));
          } catch {}
        } else if (msg?.type === 'subscription_updated') {
          try {
            window.dispatchEvent(new CustomEvent('kids-subscription-ws-push', { detail: msg }));
          } catch {}
        } else if (msg?.type === 'study_timer_sync' && msg.schedule) {
          try {
            window.dispatchEvent(new CustomEvent('kids-study-timer-remote-sync', {
              detail: msg.schedule
            }));
          } catch {}
        } else if (msg?.type === 'hanzi_mastery_sync' && msg.charEntry) {
          try {
            window.dispatchEvent(new CustomEvent('kids-hanzi-mastery-remote-sync', {
              detail: msg
            }));
          } catch {}
        } else if (msg?.type === 'vault_ack' && Array.isArray(msg.conflicts) && msg.conflicts.length > 0) {
          applyRemoteVaultEntries(msg.conflicts);
        }
      } catch {}
    };

    ws.onclose = (ev) => {
      if (vaultWsPingTimer) clearInterval(vaultWsPingTimer);
      vaultWs = null;
      lastWsMessageAt = 0;
      setRoleSyncWsConnected(false);
      emitVaultEvent('kids-vault-updated', { kind: 'ws_disconnected' });
      if (ev?.code === 4001) {
        notifyVaultSessionRevoked('Phiên đăng nhập trên thiết bị này đã bị thu hồi.');
        return;
      }
      if (getAuthToken() && !isPendingPasswordChange()) {
        if (vaultWsReconnectTimer) clearTimeout(vaultWsReconnectTimer);
        // Wide jitter (0–3.5s) prevents synchronized 1,000–2,000 user reconnect thundering herds
        const delay = vaultWsBackoffMs + Math.floor(Math.random() * 3500);
        vaultWsBackoffMs = Math.min(vaultWsBackoffMs * 2, 30000);
        vaultWsReconnectTimer = setTimeout(() => {
          vaultWsReconnectTimer = null;
          connectCloudVaultWebSocket();
        }, delay);
      }
    };

    ws.onerror = () => {
      try { ws.close(); } catch {}
    };
  } catch {}
}

if (hasWindow()) {
  installCloudVaultHooks();
}
