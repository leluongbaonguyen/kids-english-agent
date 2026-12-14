/**
 * userStateVault.js — Zero-Loss Persistent State Vault (IndexedDB + localStorage Dual-Layer)
 * Ensures learner progress, UI position, reading page, scroll offset, writing mastery,
 * AI chat threads, and recent action timeline survive reloads, tab closes, and browser restarts.
 */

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

const BACKUP_KEY_PREFIXES = ['kids_', 'v5_', 'zh_', 'system_'];

// Auth & secret keys MUST NEVER be mirrored into IndexedDB backup or exported/imported in plaintext JSON
const SENSITIVE_VAULT_EXCLUDED_KEYS = new Set([
  'v5_auth_token',
  'v5_user_info',
  'kids_authenticated',
  'kids_gemini_api_key_v1',
  'kids_admin_password',
  'kids_registered_users_v1',
  'kids_child_lock_pin'
]);

const AUTH_SESSION_KEYS = ['kids_authenticated', 'v5_auth_token', 'v5_user_info'];

let dbPromise = null;
let flushTimer = null;
let lifecycleInstalled = false;

const hasWindow = () => typeof window !== 'undefined';
const hasIndexedDb = () => hasWindow() && typeof window.indexedDB !== 'undefined';

function openVaultDb() {
  if (!hasIndexedDb()) return Promise.resolve(null);
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(DB_NAME, DB_VERSION);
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
      req.onsuccess = () => resolve(req.result);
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
    window.localStorage.setItem(key, serialized);
    idbPut(STORE_KV, { key, value: serialized, updatedAt: Date.now() });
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

export function saveScrollPosition(tabId, yOffset) {
  if (!hasWindow() || !tabId || tabId === 'intro' || tabId === 'auth') return;
  const map = safeLocalGet('kids_vault_scroll_map_v1', {});
  const next = {
    ...(map && typeof map === 'object' ? map : {}),
    [tabId]: Math.max(0, Math.round(Number(yOffset) || 0))
  };
  safeLocalSet('kids_vault_scroll_map_v1', next);
}

export function getSavedScrollPosition(tabId) {
  const map = safeLocalGet('kids_vault_scroll_map_v1', {});
  if (map && typeof map === 'object' && Number.isFinite(map[tabId])) {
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
    window.localStorage.setItem(VAULT_ACTIONS_KEY, JSON.stringify(updated));
    idbPut(STORE_KV, {
      key: VAULT_ACTIONS_KEY,
      value: JSON.stringify(updated),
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

export function recordWritingMastery(char, strokes = 0, mistakes = 0, mode = 'quiz') {
  if (!char) return {};
  const map = getWritingMasteryMap();
  const prev = map[char] || { attempts: 0, perfectCount: 0, totalStrokes: strokes, lastMistakes: 0 };
  const isPerfect = mode === 'quiz' && mistakes === 0;
  const nextEntry = {
    char,
    strokes: strokes || prev.totalStrokes || 0,
    attempts: (prev.attempts || 0) + 1,
    perfectCount: (prev.perfectCount || 0) + (isPerfect ? 1 : 0),
    lastMistakes: mistakes,
    mode,
    updatedAt: new Date().toISOString()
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

export async function snapshotAllLocalStorageToVault() {
  if (!hasWindow()) return { count: 0 };
  let count = 0;
  try {
    const entries = [];
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (!shouldBackupKey(key)) continue;
      const val = window.localStorage.getItem(key);
      if (val !== null) {
        entries.push({ key, value: val, updatedAt: Date.now() });
        count += 1;
      }
    }
    const db = await openVaultDb();
    if (db && entries.length > 0) {
      await new Promise((resolve) => {
        try {
          const tx = db.transaction(STORE_KV, 'readwrite');
          const store = tx.objectStore(STORE_KV);
          entries.forEach((item) => store.put(item));
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
        } catch {
          resolve(false);
        }
      });
    }
    window.localStorage.setItem(
      VAULT_META_KEY,
      JSON.stringify({ lastSyncAt: new Date().toISOString(), keysBackedUp: count })
    );
  } catch {}
  emitVaultEvent('kids-vault-updated', { kind: 'snapshot', count });
  return { count };
}

export async function hydrateVaultOnBoot() {
  if (!hasWindow()) return { restoredCount: 0, backedUpCount: 0 };
  let restoredCount = 0;

  try {
    const kvItems = await idbGetAll(STORE_KV);
    for (const item of kvItems) {
      if (!item?.key || typeof item.value !== 'string') continue;
      if (!shouldBackupKey(item.key)) continue;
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

  const { count } = await snapshotAllLocalStorageToVault();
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
      const activeTab = typeof getActiveTabFn === 'function'
        ? getActiveTabFn()
        : safeLocalGet('kids_last_active_tab', 'home');
      saveScrollPosition(activeTab, window.scrollY);
    }, 280);
  };

  const handleFlush = () => {
    const activeTab = typeof getActiveTabFn === 'function'
      ? getActiveTabFn()
      : safeLocalGet('kids_last_active_tab', 'home');
    saveScrollPosition(activeTab, window.scrollY);
    snapshotAllLocalStorageToVault();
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

  // Periodic background safeguard sync every 15s (sleeps when browser tab hidden)
  flushTimer = window.setInterval(() => {
    if (typeof document !== 'undefined' && document.hidden) return;
    snapshotAllLocalStorageToVault();
  }, 15000);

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
  await snapshotAllLocalStorageToVault();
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
    window.localStorage.setItem(VAULT_AI_HISTORY_KEY, JSON.stringify(next));
    await idbPut(STORE_AI, entry);
    await idbPut(STORE_KV, {
      key: VAULT_AI_HISTORY_KEY,
      value: JSON.stringify(next),
      updatedAt: Date.now()
    });
  } catch {}
}

// ============================================================================
// CLOUD CROSS-DEVICE VAULT SYNC (100% Real-Time Multi-Device Sync)
// ============================================================================
const CLOUD_SYNC_META_KEY = 'kids_vault_cloud_sync_meta_v1';
const CLOUD_DIRTY_KEYS_KEY = 'kids_vault_dirty_keys_v1';
const CLOUD_SYNC_EXCLUDED = new Set([
  CLOUD_SYNC_META_KEY,
  CLOUD_DIRTY_KEYS_KEY,
  VAULT_META_KEY
]);

let cloudHooksInstalled = false;
let isApplyingRemoteVault = false;
let cloudPushTimer = null;
let cloudPollTimer = null;
let lastCloudPullAt = 0;
let vaultWs = null;
let vaultWsReconnectTimer = null;
let vaultWsPingTimer = null;
let vaultWsBackoffMs = 1000;
const VAULT_CLIENT_ID = `vc_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;

function getAuthToken() {
  try {
    return window.localStorage.getItem('v5_auth_token') || '';
  } catch {
    return '';
  }
}

function shouldCloudSyncKey(key) {
  return shouldBackupKey(key) && !CLOUD_SYNC_EXCLUDED.has(key);
}

function readCloudMeta() {
  try {
    const raw = window.localStorage.getItem(CLOUD_SYNC_META_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return {
      lastServerTime: Number(parsed.lastServerTime) || 0,
      keyTimestamps: parsed.keyTimestamps && typeof parsed.keyTimestamps === 'object' ? parsed.keyTimestamps : {}
    };
  } catch {
    return { lastServerTime: 0, keyTimestamps: {} };
  }
}

function writeCloudMeta(meta) {
  try {
    isApplyingRemoteVault = true;
    window.localStorage.setItem(CLOUD_SYNC_META_KEY, JSON.stringify(meta));
  } catch {} finally {
    isApplyingRemoteVault = false;
  }
}

function readDirtyMap() {
  try {
    const raw = window.localStorage.getItem(CLOUD_DIRTY_KEYS_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeDirtyMap(map) {
  try {
    isApplyingRemoteVault = true;
    window.localStorage.setItem(CLOUD_DIRTY_KEYS_KEY, JSON.stringify(map));
  } catch {} finally {
    isApplyingRemoteVault = false;
  }
}

function markKeyDirty(key, deleted = false) {
  if (!hasWindow() || isApplyingRemoteVault || !shouldCloudSyncKey(key)) return;
  const now = Date.now();
  const dirty = readDirtyMap();
  dirty[key] = { updatedAt: now, deleted };
  writeDirtyMap(dirty);

  const meta = readCloudMeta();
  meta.keyTimestamps[key] = now;
  writeCloudMeta(meta);

  if (cloudPushTimer) clearTimeout(cloudPushTimer);
  cloudPushTimer = setTimeout(() => {
    pushCloudVaultChanges({ keepalive: false }).catch(() => {});
  }, 150);
}

export async function pushCloudVaultChanges({ keepalive = false } = {}) {
  if (!hasWindow()) return { pushed: 0 };
  const token = getAuthToken();
  if (!token) return { pushed: 0, skipped: 'no_auth' };

  const dirty = readDirtyMap();
  const keys = Object.keys(dirty);
  if (keys.length === 0) return { pushed: 0 };

  const changes = [];
  for (const key of keys) {
    const info = dirty[key];
    const deleted = Boolean(info?.deleted);
    const value = deleted ? null : window.localStorage.getItem(key);
    changes.push({
      key,
      value,
      deleted: deleted || value === null,
      updatedAt: Number(info?.updatedAt) || Date.now()
    });
  }

  try {
    if (!keepalive && vaultWs && vaultWs.readyState === WebSocket.OPEN && changes.length <= 100) {
      vaultWs.send(JSON.stringify({ type: 'vault_sync', changes }));
      const currentDirty = readDirtyMap();
      for (const c of changes) {
        if (currentDirty[c.key] && currentDirty[c.key].updatedAt <= c.updatedAt) {
          delete currentDirty[c.key];
        }
      }
      writeDirtyMap(currentDirty);
      return { pushed: changes.length, via: 'ws' };
    }

    const res = await fetch('/api/v1/user/vault/sync', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ changes, clientId: VAULT_CLIENT_ID }),
      keepalive
    });
    if (!res.ok) return { pushed: 0, error: `HTTP ${res.status}` };
    const json = await res.json();
    const data = json?.data || {};

    // Clear pushed keys from dirty map
    const currentDirty = readDirtyMap();
    for (const c of changes) {
      if (currentDirty[c.key] && currentDirty[c.key].updatedAt <= c.updatedAt) {
        delete currentDirty[c.key];
      }
    }
    writeDirtyMap(currentDirty);

    // Apply any server-newer conflicts locally
    if (Array.isArray(data.conflicts) && data.conflicts.length > 0) {
      applyRemoteVaultEntries(data.conflicts);
    }
    if (data.serverTime) {
      const meta = readCloudMeta();
      meta.lastServerTime = Math.max(meta.lastServerTime, Number(data.serverTime) || 0);
      writeCloudMeta(meta);
    }
    return { pushed: data.applied ?? changes.length };
  } catch {
    return { pushed: 0, offline: true };
  }
}

function applyRemoteVaultEntries(entries = []) {
  if (!hasWindow() || !Array.isArray(entries) || entries.length === 0) return 0;
  const meta = readCloudMeta();
  let appliedCount = 0;

  isApplyingRemoteVault = true;
  try {
    for (const entry of entries) {
      if (!entry || !shouldCloudSyncKey(entry.key)) continue;
      const localTs = Number(meta.keyTimestamps[entry.key]) || 0;
      const remoteTs = Number(entry.updatedAt) || 0;
      if (localTs > remoteTs) continue;

      if (entry.deleted || entry.value === null || entry.value === undefined) {
        if (window.localStorage.getItem(entry.key) !== null) {
          window.localStorage.removeItem(entry.key);
          appliedCount += 1;
        }
      } else if (window.localStorage.getItem(entry.key) !== entry.value) {
        window.localStorage.setItem(entry.key, entry.value);
        appliedCount += 1;
      }
      meta.keyTimestamps[entry.key] = remoteTs;
    }
    writeCloudMeta(meta);
  } finally {
    isApplyingRemoteVault = false;
  }

  if (appliedCount > 0) {
    snapshotAllLocalStorageToVault().catch(() => {});
    emitVaultEvent('kids-vault-updated', { kind: 'cloud_pull', count: appliedCount });
  }
  return appliedCount;
}

export async function pullCloudVault(forceFull = false) {
  if (!hasWindow()) return { pulled: 0 };
  const token = getAuthToken();
  if (!token) return { pulled: 0, skipped: 'no_auth' };

  const meta = readCloudMeta();
  const since = forceFull ? 0 : meta.lastServerTime;
  try {
    const res = await fetch(`/api/v1/user/vault?since=${since}`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!res.ok) return { pulled: 0, error: `HTTP ${res.status}` };
    const json = await res.json();
    const data = json?.data || {};
    const entries = Array.isArray(data.entries) ? data.entries : [];
    const applied = applyRemoteVaultEntries(entries);
    if (data.serverTime) {
      const updatedMeta = readCloudMeta();
      updatedMeta.lastServerTime = Math.max(updatedMeta.lastServerTime, Number(data.serverTime) || 0);
      writeCloudMeta(updatedMeta);
    }
    lastCloudPullAt = Date.now();
    return { pulled: applied, totalEntries: entries.length };
  } catch {
    return { pulled: 0, offline: true };
  }
}

export async function syncCloudVaultNow(forceFull = false) {
  await pushCloudVaultChanges({ keepalive: false });
  return pullCloudVault(forceFull);
}

export function installCloudVaultHooks() {
  if (!hasWindow() || cloudHooksInstalled) return;
  cloudHooksInstalled = true;

  const origSetItem = window.Storage.prototype.setItem;
  const origRemoveItem = window.Storage.prototype.removeItem;

  window.Storage.prototype.setItem = function patchedSetItem(key, value) {
    origSetItem.call(this, key, value);
    if (this === window.localStorage) {
      markKeyDirty(String(key), false);
    }
  };

  window.Storage.prototype.removeItem = function patchedRemoveItem(key) {
    origRemoveItem.call(this, key);
    if (this === window.localStorage) {
      markKeyDirty(String(key), true);
    }
  };

  window.addEventListener('online', () => {
    syncCloudVaultNow(false).catch(() => {});
  });

  window.addEventListener('pagehide', () => {
    pushCloudVaultChanges({ keepalive: true }).catch(() => {});
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      pushCloudVaultChanges({ keepalive: true }).catch(() => {});
    } else if (document.visibilityState === 'visible' && Date.now() - lastCloudPullAt > 15000) {
      syncCloudVaultNow(false).catch(() => {});
    }
  });

  if (cloudPollTimer) clearInterval(cloudPollTimer);
  cloudPollTimer = setInterval(() => {
    if (document.visibilityState === 'visible' && getAuthToken()) {
      syncCloudVaultNow(false).catch(() => {});
    }
  }, 45000);

  if (getAuthToken()) {
    pullCloudVault(false).catch(() => {});
    connectCloudVaultWebSocket();
  }
}

function connectCloudVaultWebSocket() {
  if (!hasWindow() || typeof WebSocket === 'undefined') return;
  const token = getAuthToken();
  if (!token) return;
  if (vaultWs && (vaultWs.readyState === WebSocket.OPEN || vaultWs.readyState === WebSocket.CONNECTING)) {
    return;
  }

  try {
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${proto}//${window.location.host}/ws/vault?token=${encodeURIComponent(token)}&clientId=${encodeURIComponent(VAULT_CLIENT_ID)}`;
    const ws = new WebSocket(wsUrl);
    vaultWs = ws;

    ws.onopen = () => {
      vaultWsBackoffMs = 1000;
      if (vaultWsPingTimer) clearInterval(vaultWsPingTimer);
      vaultWsPingTimer = setInterval(() => {
        if (ws.readyState === WebSocket.OPEN) {
          try { ws.send(JSON.stringify({ type: 'ping' })); } catch {}
        }
      }, 25000);
      pushCloudVaultChanges({ keepalive: false }).catch(() => {});
    };

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        if (msg?.type === 'vault_delta' && Array.isArray(msg.entries)) {
          applyRemoteVaultEntries(msg.entries);
          if (msg.serverTime) {
            const meta = readCloudMeta();
            meta.lastServerTime = Math.max(meta.lastServerTime, Number(msg.serverTime) || 0);
            writeCloudMeta(meta);
          }
        } else if (msg?.type === 'vault_ack' && Array.isArray(msg.conflicts) && msg.conflicts.length > 0) {
          applyRemoteVaultEntries(msg.conflicts);
        }
      } catch {}
    };

    ws.onclose = () => {
      if (vaultWsPingTimer) clearInterval(vaultWsPingTimer);
      vaultWs = null;
      if (getAuthToken()) {
        if (vaultWsReconnectTimer) clearTimeout(vaultWsReconnectTimer);
        const delay = vaultWsBackoffMs;
        vaultWsBackoffMs = Math.min(vaultWsBackoffMs * 2, 15000);
        vaultWsReconnectTimer = setTimeout(connectCloudVaultWebSocket, delay);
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
