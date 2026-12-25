/**
 * securityHelpers.js — Shared Zero-Dependency WebCrypto & Validation Utilities
 * Consumed by worker/index.js, worker/systemAdminDO.js, and automated Node tests.
 */

const TEXT_ENCODER = new TextEncoder();
const PBKDF2_ITERATIONS = 100000;

export function bytesToBase64Url(bytes) {
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let binary = '';
  for (let i = 0; i < arr.length; i += 1) {
    binary += String.fromCharCode(arr[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

export function base64UrlToBytes(str) {
  const clean = String(str || '').replace(/-/g, '+').replace(/_/g, '/');
  const padded = clean + '='.repeat((4 - (clean.length % 4)) % 4);
  const binary = atob(padded);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

export function timingSafeEqualBytes(a, b) {
  if (!(a instanceof Uint8Array) || !(b instanceof Uint8Array) || a.length !== b.length) return false;
  if (typeof crypto?.subtle?.timingSafeEqual === 'function') {
    try {
      return crypto.subtle.timingSafeEqual(a, b);
    } catch {}
  }
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

/**
 * Cryptographic PBKDF2-SHA256 password hash (100,000 iterations + 16-byte random salt).
 */
export async function hashPasswordPBKDF2(password) {
  const plain = String(password || '');
  const saltBytes = crypto.getRandomValues(new Uint8Array(16));
  const saltB64 = bytesToBase64Url(saltBytes);
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    TEXT_ENCODER.encode(plain),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: saltBytes, iterations: PBKDF2_ITERATIONS },
    keyMaterial,
    256
  );
  return `pbkdf2$${PBKDF2_ITERATIONS}$${saltB64}$${bytesToBase64Url(new Uint8Array(bits))}`;
}

/**
 * Verifies PBKDF2-SHA256 hashes AND transparently verifies legacy single-round SHA-256 hashes,
 * signaling `needsRehash: true` so the caller can seamlessly upgrade the DB record on login.
 */
export async function verifyPasswordWithUpgrade(password, storedHash) {
  const plain = String(password || '');
  if (!plain || !storedHash || typeof storedHash !== 'string') {
    return { valid: false, needsRehash: false };
  }

  if (storedHash.startsWith('pbkdf2$')) {
    const parts = storedHash.split('$');
    if (parts.length !== 4) return { valid: false, needsRehash: false };
    const iterations = Number(parts[1]);
    if (!Number.isFinite(iterations) || iterations < 10000 || iterations > 600000) {
      return { valid: false, needsRehash: false };
    }
    try {
      const saltBytes = base64UrlToBytes(parts[2]);
      const expectedBytes = base64UrlToBytes(parts[3]);
      const keyMaterial = await crypto.subtle.importKey(
        'raw',
        TEXT_ENCODER.encode(plain),
        'PBKDF2',
        false,
        ['deriveBits']
      );
      const actualBits = await crypto.subtle.deriveBits(
        { name: 'PBKDF2', hash: 'SHA-256', salt: saltBytes, iterations },
        keyMaterial,
        expectedBytes.length * 8
      );
      const valid = timingSafeEqualBytes(new Uint8Array(actualBits), expectedBytes);
      return { valid, needsRehash: valid && iterations < PBKDF2_ITERATIONS };
    } catch {
      return { valid: false, needsRehash: false };
    }
  }

  // Legacy V9 single-round SHA-256 format: `${salt}$${digestB64Url}`
  if (!storedHash.includes('$')) return { valid: false, needsRehash: false };
  try {
    const [salt] = storedHash.split('$');
    const data = TEXT_ENCODER.encode(`kids-academy-v9::${salt}::${plain}`);
    const digest = await crypto.subtle.digest('SHA-256', data);
    const candidate = `${salt}$${bytesToBase64Url(new Uint8Array(digest))}`;
    const valid = timingSafeEqualBytes(TEXT_ENCODER.encode(candidate), TEXT_ENCODER.encode(storedHash));
    return { valid, needsRehash: valid };
  } catch {
    return { valid: false, needsRehash: false };
  }
}

/**
 * Computes whether `localMin` (0..1439) matches a scheduled planner time `targetMin`
 * or its advance reminder `remindBefore` with proper midnight wrap-around and 0..1m jitter catch-up.
 */
export function evaluateReminderWindow(localMin, targetMin, remindBefore = 0) {
  const norm = (m) => ((m % 1440) + 1440) % 1440;
  const distForward = (nowM, schedM) => norm(nowM - schedM);

  // Exact alarm window: [0, 1] minute past target
  if (distForward(localMin, targetMin) <= 1) {
    return { triggerKind: 'exact', advanceMin: 0 };
  }

  const adv = Math.max(0, Math.min(60, Number(remindBefore) || 0));
  if (adv > 0) {
    const preTarget = norm(targetMin - adv);
    if (distForward(localMin, preTarget) <= 1) {
      return { triggerKind: `pre${adv}`, advanceMin: adv };
    }
  }

  return null;
}

export function safeDecodeUriComponent(raw) {
  try {
    return { ok: true, value: decodeURIComponent(String(raw || '')) };
  } catch {
    return { ok: false, value: '' };
  }
}

export function sanitizeClientAiMessages(rawMessages = [], maxMessages = 14, maxCharsPerMessage = 4000) {
  if (!Array.isArray(rawMessages)) return [];
  return rawMessages
    .slice(-maxMessages)
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .map((m) => ({
      role: m.role,
      content: m.content.trim().slice(0, maxCharsPerMessage)
    }))
    .filter((m) => m.content.length > 0);
}

export function sanitizeHttpsMediaUrl(url) {
  const raw = String(url || '').trim();
  if (!raw) return '';
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

/**
 * Generates a cryptographically strong temporary password (no ambiguous 0/O/1/l/I chars).
 */
export function generateTemporaryPassword(length = 10) {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghjkmnpqrstuvwxyz';
  const digits = '23456789';
  const symbols = '@#$%!*';
  const all = upper + lower + digits + symbols;
  const targetLen = Math.max(8, Math.min(24, Number(length) || 10));
  const bytes = new Uint8Array(targetLen * 2);
  crypto.getRandomValues(bytes);
  const chars = [
    upper[bytes[0] % upper.length],
    lower[bytes[1] % lower.length],
    digits[bytes[2] % digits.length],
    symbols[bytes[3] % symbols.length]
  ];
  for (let i = chars.length; i < targetLen; i += 1) {
    chars.push(all[bytes[i] % all.length]);
  }
  // Fisher-Yates shuffle using remaining random bytes
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = bytes[targetLen + i] % (i + 1);
    const tmp = chars[i];
    chars[i] = chars[j];
    chars[j] = tmp;
  }
  return chars.join('');
}

/**
 * Parses a User-Agent string into compact browser/OS/deviceType metadata.
 */
export function parseUserAgentInfo(ua = '') {
  const raw = String(ua || '');
  let browser = 'Trình duyệt Web';
  if (/coc_coc_browser/i.test(raw)) browser = 'Cốc Cốc';
  else if (/EdgA?|Edge/i.test(raw)) browser = 'Microsoft Edge';
  else if (/OPR|Opera/i.test(raw)) browser = 'Opera';
  else if (/Firefox|FxiOS/i.test(raw)) browser = 'Firefox';
  else if (/CriOS|Chrome/i.test(raw)) browser = 'Chrome';
  else if (/Safari/i.test(raw)) browser = 'Safari';

  let os = 'Không rõ HĐH';
  let deviceType = 'desktop';
  if (/iPhone/i.test(raw)) { os = 'iPhone (iOS)'; deviceType = 'mobile'; }
  else if (/iPad/i.test(raw)) { os = 'iPad (iPadOS)'; deviceType = 'tablet'; }
  else if (/Android/i.test(raw)) {
    os = 'Android';
    deviceType = /Mobile/i.test(raw) ? 'mobile' : 'tablet';
  } else if (/Windows NT 10|Windows NT 11/i.test(raw)) { os = 'Windows'; }
  else if (/Windows/i.test(raw)) { os = 'Windows'; }
  else if (/Mac OS X|Macintosh/i.test(raw)) { os = 'macOS'; }
  else if (/Linux/i.test(raw)) { os = 'Linux'; }

  return {
    browser,
    os,
    deviceType,
    label: `${browser} trên ${os}`
  };
}

export function maskIpAddress(ip = '') {
  const raw = String(ip || '').trim();
  if (!raw) return '';
  if (raw.includes('.')) {
    const parts = raw.split('.');
    if (parts.length === 4) return `${parts[0]}.${parts[1]}.${parts[2]}.***`;
  }
  if (raw.includes(':')) {
    const parts = raw.split(':');
    return `${parts.slice(0, 3).join(':')}:****`;
  }
  return raw.slice(0, 12);
}

export const DEFAULT_ADMIN_PORTAL_SLUG = 'ops-baonguyen-9x7k';
export const ADMIN_GATE_COOKIE_NAME = '__Host-ka_admin_gate';

async function importHmacKey(secret) {
  return crypto.subtle.importKey(
    'raw',
    TEXT_ENCODER.encode(String(secret || '')),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );
}

/**
 * Signs a short-lived/30-day admin gate token using HMAC-SHA256.
 * Format: `<expSec>.<nonce>.<sigB64Url>`
 */
export async function signAdminGateToken(secret, ttlSec = 30 * 24 * 60 * 60, nowMs = Date.now()) {
  const cleanSecret = String(secret || '').trim();
  if (!cleanSecret) return '';
  const expSec = Math.floor(nowMs / 1000) + Math.max(60, Number(ttlSec) || 2592000);
  const nonceBytes = crypto.getRandomValues(new Uint8Array(12));
  const payload = `${expSec}.${bytesToBase64Url(nonceBytes)}`;
  const key = await importHmacKey(cleanSecret);
  const sig = await crypto.subtle.sign('HMAC', key, TEXT_ENCODER.encode(payload));
  return `${payload}.${bytesToBase64Url(new Uint8Array(sig))}`;
}

/**
 * Verifies an HMAC-SHA256 admin gate token with constant-time comparison and expiry check.
 */
export async function verifyAdminGateToken(token, secret, nowMs = Date.now()) {
  const cleanSecret = String(secret || '').trim();
  const raw = String(token || '').trim();
  if (!cleanSecret || !raw) return false;
  const parts = raw.split('.');
  if (parts.length !== 3) return false;
  const expSec = Number(parts[0]);
  if (!Number.isFinite(expSec) || expSec < Math.floor(nowMs / 1000)) return false;
  try {
    const payload = `${parts[0]}.${parts[1]}`;
    const sigBytes = base64UrlToBytes(parts[2]);
    const key = await importHmacKey(cleanSecret);
    const expectedSig = new Uint8Array(await crypto.subtle.sign('HMAC', key, TEXT_ENCODER.encode(payload)));
    return timingSafeEqualBytes(sigBytes, expectedSig);
  } catch {
    return false;
  }
}

export function parseCookieValue(cookieHeader = '', name = '') {
  if (!cookieHeader || !name) return '';
  const pairs = String(cookieHeader).split(';');
  for (const pair of pairs) {
    const idx = pair.indexOf('=');
    if (idx === -1) continue;
    const k = pair.slice(0, idx).trim();
    if (k === name) {
      return pair.slice(idx + 1).trim();
    }
  }
  return '';
}

function normalizeVietnameseIdentity(raw = '') {
  return String(raw || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

const MINH_ANH_ALLOWED_NAMES = new Set([
  'nguyen ngoc minh anh',
  'be nguyen ngoc minh anh'
]);

/**
 * Authoritative fail-closed predicate: Daily Planner UI, API, Push & Alarm logic
 * are restricted strictly to the Nguyễn Ngọc Minh Anh student account.
 */
export function isMinhAnhPlannerAccount(userObj) {
  if (!userObj || typeof userObj !== 'object') return false;
  const role = String(userObj.role || '').trim().toLowerCase();
  if (role === 'admin' || role === 'parent') return false;

  const id = String(userObj.id || '').trim().toLowerCase();
  const username = String(userObj.username || '').trim().toLowerCase();
  const email = String(userObj.email || '').trim().toLowerCase();
  const normDisplay = normalizeVietnameseIdentity(userObj.displayName || userObj.display_name || userObj.name || '');

  if (email === 'minhanh@kidsenglish.edu.vn') return true;
  if (username === 'minh_anh' || id === 'minh_anh') return true;
  if (normDisplay && MINH_ANH_ALLOWED_NAMES.has(normDisplay)) return true;

  return false;
}

/**
 * Authoritative fail-closed predicate:
 * ONLY Teachers (`teacher`), Admins (`admin`), and the Nguyễn Ngọc Minh Anh account
 * are permitted to OPEN / CREATE / HOST a Zoom classroom or access Teacher Private Notes.
 * All other student accounts and parent accounts are strictly denied (can only JOIN open rooms).
 */
export function canHostZoomClassroom(userObj) {
  if (!userObj || typeof userObj !== 'object') return false;
  const role = String(userObj.role || '').trim().toLowerCase();
  if (role === 'admin' || role === 'teacher') return true;
  if (role === 'parent') return false;
  return isMinhAnhPlannerAccount(userObj);
}

/**
 * Normalizes a Zoom classroom room code (accepts "0wdz", "ZOOM 0WDZ", "zoom-0wdz", or full URLs containing ?zoom=ZOOM-0WDZ).
 */
export function normalizeZoomRoomCode(raw = '') {
  let str = String(raw || '').trim();
  if (!str) return '';
  // Extract ?zoom=... or #/zoom/... if user pasted a full invite link
  const queryMatch = str.match(/[?&#]zoom=([A-Za-z0-9_-]+)/i);
  if (queryMatch && queryMatch[1]) {
    str = queryMatch[1];
  } else {
    const hashMatch = str.match(/#\/?zoom\/([A-Za-z0-9_-]+)/i);
    if (hashMatch && hashMatch[1]) str = hashMatch[1];
  }
  const clean = str
    .trim()
    .toUpperCase()
    .replace(/\s+/g, '-')
    .replace(/[^A-Z0-9_-]/g, '')
    .slice(0, 28);
  if (!clean || clean.length < 3) return '';
  return clean.startsWith('ZOOM-') ? clean : `ZOOM-${clean.replace(/^ZOOM_?/, '')}`;
}

export const BLOCKED_VAULT_KEYS = new Set([
  'v5_auth_token',
  'v5_user_info',
  'kids_authenticated',
  'kids_gemini_api_key_v1',
  'kids_admin_password',
  'kids_registered_users_v1',
  'kids_child_lock_pin',
  'kids_device_id_v1',
  'kids_remembered_login_v1',
  'kids_admin_remembered_user_v1',
  'kids_vault_cloud_sync_meta_v1',
  'kids_vault_dirty_keys_v1',
  'kids_vault_meta_v1',
  'kids_vault_scroll_map_v1',
  'kids_live_tab_session_v14',
  'kids_session_lock_guard',
  'kids_lifecycle_state_v14',
  'kids_chunk_reload_ts_v1',
  'kids_hanzi_stroke_cache_v18',
  'kids_live_bootstrap_cache_v9',
  'kids_account_registry_v14',
  'kids_current_account_id_v14',
  'kids_child_lock_active',
  'kids_child_lock_target',
  'kids_child_lock_time',
  'kids_perf_tier_override_v17',
  'kids_eco_performance_mode_v1',
  'system_bg_config_v1'
]);

function sanitizeAccountSlugHelper(raw = '') {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_.-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 64);
}

/**
 * Returns the set of canonical local/client account IDs that strictly belong to `userObj`,
 * used to prevent one user from writing or reading another user's attendance ledger key.
 */
export function getAllowedAccountSlugsForUser(userObj) {
  const slugs = new Set();
  if (!userObj || typeof userObj !== 'object') return slugs;
  const email = String(userObj.email || '').trim().toLowerCase();
  const username = String(userObj.username || '').trim().toLowerCase();
  const id = String(userObj.id || userObj.userId || userObj.sub || '').trim().toLowerCase();
  const role = String(userObj.role || '').trim().toLowerCase();

  if (id) {
    slugs.add(id);
    slugs.add(`acct_${sanitizeAccountSlugHelper(id)}`);
  }
  if (username) {
    slugs.add(username);
    slugs.add(`acct_${sanitizeAccountSlugHelper(username)}`);
  }
  if (email) {
    slugs.add(`acct_${sanitizeAccountSlugHelper(email)}`);
    if (role === 'admin' && email !== 'baonguyen@kidsenglish.edu.vn') {
      slugs.add(`admin_${sanitizeAccountSlugHelper(email)}`);
    }
  }
  if (role === 'admin' && (!email || email === 'baonguyen@kidsenglish.edu.vn')) {
    slugs.add('bao_nguyen');
  }
  if (role === 'parent' && (!email || email === 'parent@kidsenglish.edu.vn')) {
    slugs.add('parent_user');
  }
  if (isMinhAnhPlannerAccount(userObj)) {
    slugs.add('minh_anh');
  }
  return slugs;
}

/**
 * Authoritative defense-in-depth Vault key guard shared by Cloudflare Worker DO & Express.
 */
export function isVaultKeyAllowedForUser(rawKey, userObj) {
  if (typeof rawKey !== 'string') return false;
  const key = rawKey.trim();
  if (!key || key.length > 200 || BLOCKED_VAULT_KEYS.has(key)) return false;
  if (key.startsWith('kids_acct_partition_v14::')) return false;
  if (key.startsWith('kids_daily_planner_') && !isMinhAnhPlannerAccount(userObj)) {
    return false;
  }
  if (key.startsWith('kids_acct_attendance_v14::')) {
    const suffix = key.slice('kids_acct_attendance_v14::'.length).trim().toLowerCase();
    if (!suffix) return false;
    const allowed = getAllowedAccountSlugsForUser(userObj);
    return allowed.has(suffix);
  }
  return true;
}
