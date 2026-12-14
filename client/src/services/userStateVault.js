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
