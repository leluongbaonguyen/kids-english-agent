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

/* ============================================================================
 * SUPER EDGE WAF, CRYPTOGRAPHIC HMAC CAPTCHA & LOGIN SECURITY ENGINE (v128)
 * ============================================================================ */

export const SUPER_WAF_VERSION = 'KidsAcademy-WAF-v128';

const WAF_SCANNER_UA_RE = /(?:sqlmap|nikto|nmap|masscan|acunetix|nessus|nuclei|dirbuster|gobuster|wpscan|hydra|zgrab|burpsuite|havij|arachni|metasploit|w3af|openvas|ffuf|feroxbuster)/i;
const WAF_PATH_TRAVERSAL_RE = /(?:\.\.\/|\.\.\\|%2e%2e|%252e%252e|\/\.env\b|\/\.git(?:\/|$)|\/wp-admin\b|\/wp-login\.php|\/phpmyadmin\b|\/etc\/passwd|\/xmlrpc\.php|\/\.htaccess\b|\/\.aws\/|\/proc\/self)/i;
const WAF_SQLI_RE = /(?:union\s+(?:all\s+)?select\b|(?:'|%27)\s*or\s+['"]?\d+['"]?\s*=\s*['"]?\d+|;\s*(?:drop|alter|truncate)\s+table\b|waitfor\s+delay\b|benchmark\s*\(\s*\d+|information_schema\.|sleep\s*\(\s*\d+\s*\)|load_file\s*\(|into\s+outfile\b)/i;
const WAF_XSS_RE = /(?:<\s*script\b|javascript\s*:|on(?:error|load|mouseover|focus|click)\s*=|document\.cookie\b|<\s*iframe\b|<\s*object\b|<\s*embed\b)/i;
const WAF_BLOCKED_METHODS = new Set(['TRACE', 'TRACK', 'CONNECT']);

/**
 * Inspects an incoming HTTP request at Cloudflare Edge (<0.2ms) across 7 WAF threat classes.
 * Exempts AI chat & dictionary text query params from aggressive SQL keyword checks to avoid false positives.
 */
export function inspectRequestWithSuperWaf(request, urlObj = null, options = {}) {
  const url = urlObj || new URL(request.url);
  const method = String(request.method || 'GET').toUpperCase();
  const shieldMode = String(options.shieldMode || 'standard').toLowerCase();
  const pathname = url.pathname || '/';
  // RFC 8484 binary DNS-over-HTTPS wire query endpoint (protected by secret shieldKey & strict binary parser)
  if (pathname === '/api/v1/ios-adblock/dns-query') {
    return { blocked: false, ruleId: '', severity: 'none', threatScore: 0, reasonVi: '' };
  }
  const rawSearch = url.search || '';
  const fullTarget = `${pathname}${rawSearch}`;
  const ua = String(request.headers?.get?.('User-Agent') || '');

  // 1. Protocol & HTTP Method Anomaly
  if (WAF_BLOCKED_METHODS.has(method)) {
    return {
      blocked: true,
      ruleId: 'WAF_PROTOCOL_METHOD',
      severity: 'high',
      threatScore: 3,
      reasonVi: `Phương thức HTTP không hợp lệ (${method}) bị Siêu Tường Lửa chặn.`
    };
  }
  if (fullTarget.length > 2048 || /%00|\u0000/.test(fullTarget)) {
    return {
      blocked: true,
      ruleId: 'WAF_PROTOCOL_ANOMALY',
      severity: 'high',
      threatScore: 3,
      reasonVi: 'Chuỗi truy vấn bất thường hoặc chứa byte rỗng (%00) bị Siêu Tường Lửa chặn.'
    };
  }

  // 2. Automated Vulnerability Scanner / Attack Bot User-Agent
  if (ua && WAF_SCANNER_UA_RE.test(ua)) {
    return {
      blocked: true,
      ruleId: 'WAF_SCANNER_BOT_UA',
      severity: 'critical',
      threatScore: 5,
      reasonVi: 'Phát hiện công cụ quét lỗ hổng / bot tấn công tự động.'
    };
  }
  if (shieldMode === 'under_attack' && pathname.startsWith('/api/') && !ua.trim()) {
    return {
      blocked: true,
      ruleId: 'WAF_EMPTY_UA_STRICT',
      severity: 'medium',
      threatScore: 2,
      reasonVi: 'Chế độ Phòng Thủ Khẩn Cấp chặn yêu cầu API không có User-Agent hợp lệ.'
    };
  }

  // 3. Path Traversal & Sensitive Infrastructure Probes
  let decodedTarget = fullTarget;
  try { decodedTarget = decodeURIComponent(fullTarget); } catch {}
  const decodedQueryNormalized = decodedTarget.replace(/\+/g, ' ');
  if (WAF_PATH_TRAVERSAL_RE.test(fullTarget) || WAF_PATH_TRAVERSAL_RE.test(decodedTarget)) {
    return {
      blocked: true,
      ruleId: 'WAF_PATH_TRAVERSAL',
      severity: 'critical',
      threatScore: 5,
      reasonVi: 'Chặn truy cập trái phép đường dẫn hệ thống / Path Traversal.'
    };
  }

  // 4. SQL Injection & XSS Payload Inspection on URL / Query String
  const isExemptLearningQuery =
    pathname.startsWith('/api/v1/dictionary/') ||
    pathname.startsWith('/api/v1/ai/') ||
    pathname.startsWith('/api/v1/tts/');

  if (
    !isExemptLearningQuery &&
    (WAF_SQLI_RE.test(decodedQueryNormalized) || WAF_SQLI_RE.test(decodedTarget) || WAF_SQLI_RE.test(rawSearch))
  ) {
    return {
      blocked: true,
      ruleId: 'WAF_SQLI_SIGNATURE',
      severity: 'critical',
      threatScore: 5,
      reasonVi: 'Phát hiện mẫu tấn công SQL Injection — Siêu Tường Lửa đã ngắt kết nối.'
    };
  }

  if (WAF_XSS_RE.test(decodedQueryNormalized) || WAF_XSS_RE.test(decodedTarget) || WAF_XSS_RE.test(rawSearch)) {
    return {
      blocked: true,
      ruleId: 'WAF_XSS_PAYLOAD',
      severity: 'high',
      threatScore: 4,
      reasonVi: 'Phát hiện mã độc kịch bản XSS trong yêu cầu — đã chặn bảo vệ người dùng.'
    };
  }

  // 5. Inspect JSON payload string if caller supplies bodyText on auth/admin/mutation endpoints
  const bodyText = typeof options.bodyText === 'string' ? options.bodyText : '';
  if (bodyText && !isExemptLearningQuery) {
    if (WAF_XSS_RE.test(bodyText)) {
      return {
        blocked: true,
        ruleId: 'WAF_BODY_XSS',
        severity: 'high',
        threatScore: 4,
        reasonVi: 'Phát hiện mã độc XSS trong dữ liệu gửi lên.'
      };
    }
    if (shieldMode !== 'standard' && WAF_SQLI_RE.test(bodyText)) {
      return {
        blocked: true,
        ruleId: 'WAF_BODY_SQLI',
        severity: 'critical',
        threatScore: 5,
        reasonVi: 'Phát hiện chuỗi SQL Injection trong nội dung gửi lên.'
      };
    }
  }

  return { blocked: false, ruleId: '', severity: 'none', threatScore: 0, reasonVi: '' };
}

const CAPTCHA_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
const CAPTCHA_TTL_SEC = 180;

async function sha256ShortHex(input) {
  const digest = await crypto.subtle.digest('SHA-256', TEXT_ENCODER.encode(String(input || '')));
  const arr = new Uint8Array(digest);
  let hex = '';
  for (let i = 0; i < 16; i += 1) {
    hex += arr[i].toString(16).padStart(2, '0');
  }
  return hex;
}

function buildCaptchaSvgDataUri(displayChars, mode = 'code', seedBytes = null) {
  const rnd = seedBytes instanceof Uint8Array && seedBytes.length >= 32
    ? seedBytes
    : crypto.getRandomValues(new Uint8Array(48));

  const w = 236;
  const h = 72;
  const palette = ['#fef08a', '#fde68a', '#fbcfe8', '#67e8f9', '#a7f3d0', '#fed7aa'];
  const chars = String(displayChars || '').split('');

  // Multi-layer anti-OCR interference paths (delicate enough that humans read effortlessly)
  const arcs = [];
  for (let i = 0; i < 5; i += 1) {
    const x1 = 4 + (rnd[i * 3] % 40);
    const y1 = 10 + (rnd[i * 3 + 1] % 52);
    const cx = 65 + (rnd[i * 3 + 2] % 110);
    const cy = 6 + (rnd[(i * 3 + 5) % rnd.length] % 60);
    const x2 = 190 + (rnd[(i * 3 + 7) % rnd.length] % 42);
    const y2 = 10 + (rnd[(i * 3 + 9) % rnd.length] % 52);
    const stroke = i % 2 === 0 ? 'rgba(251,191,36,0.34)' : 'rgba(244,114,182,0.30)';
    arcs.push(`<path d="M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}" stroke="${stroke}" stroke-width="${1.2 + (i % 2) * 0.6}" fill="none" stroke-dasharray="${i % 2 === 0 ? '5 4' : 'none'}"/>`);
  }

  const dots = [];
  for (let d = 0; d < 22; d += 1) {
    const dx = 8 + ((rnd[d % rnd.length] * 7 + d * 11) % (w - 16));
    const dy = 8 + ((rnd[(d + 13) % rnd.length] * 5 + d * 9) % (h - 16));
    const r = 1 + (d % 2) * 0.7;
    dots.push(`<circle cx="${dx}" cy="${dy}" r="${r}" fill="${d % 2 === 0 ? 'rgba(253,224,71,0.35)' : 'rgba(255,255,255,0.25)'}"/>`);
  }

  const spacing = mode === 'math' ? Math.floor((w - 28) / Math.max(chars.length, 1)) : 38;
  const startX = mode === 'math' ? 20 : 28;
  const glyphs = chars.map((ch, idx) => {
    const b1 = rnd[(idx * 5 + 3) % rnd.length];
    const b2 = rnd[(idx * 5 + 4) % rnd.length];
    const angle = mode === 'math' ? ((b1 % 15) - 7) : ((b1 % 32) - 16);
    const x = startX + idx * spacing + ((b2 % 7) - 3);
    const y = 46 + ((b2 % 13) - 6);
    const fill = palette[idx % palette.length];
    const fontSize = mode === 'math' ? 24 : 30 + (b1 % 5);
    const safeChar = ch.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return `<g transform="translate(${x} ${y}) rotate(${angle})"><text x="0" y="0" font-family="Georgia, 'Times New Roman', serif" font-size="${fontSize}" font-weight="900" fill="${fill}" stroke="#450a0a" stroke-width="1.35" paint-order="stroke" letter-spacing="1">${safeChar}</text></g>`;
  });

  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">`,
    '<defs>',
    '<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">',
    '<stop offset="0%" stop-color="#3b0718"/>',
    '<stop offset="52%" stop-color="#1e0b2e"/>',
    '<stop offset="100%" stop-color="#450a1b"/>',
    '</linearGradient>',
    '</defs>',
    `<rect width="${w}" height="${h}" rx="12" fill="url(#bg)"/>`,
    '<circle cx="118" cy="36" r="28" fill="none" stroke="rgba(251,191,36,0.14)" stroke-width="1.2" stroke-dasharray="3 4"/>',
    '<circle cx="118" cy="36" r="18" fill="none" stroke="rgba(251,191,36,0.12)" stroke-width="1"/>',
    ...dots,
    ...arcs,
    ...glyphs,
    '</svg>'
  ].join('');

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/**
 * Generates a cryptographically signed (HMAC-SHA256) server-side CAPTCHA challenge
 * with multi-layer SVG artwork (visual 5-char code OR Vietnamese math challenge).
 */
export async function createSignedCaptchaChallenge({
  secret,
  scope = 'login',
  ip = '',
  mode = 'code',
  nowMs = Date.now()
} = {}) {
  const cleanSecret = String(secret || '').trim();
  if (!cleanSecret) throw new Error('CAPTCHA_SECRET_MISSING');
  const cleanScope = scope === 'admin_login' ? 'admin_login' : 'login';
  const cleanMode = mode === 'math' ? 'math' : 'code';

  const rand = crypto.getRandomValues(new Uint8Array(64));
  const nonce = bytesToBase64Url(rand.slice(0, 14));

  let answer = '';
  let display = '';
  let promptVi = '';
  let audioTextVi = '';

  if (cleanMode === 'math') {
    const a = 6 + (rand[14] % 18); // 6..23
    const b = 2 + (rand[15] % 9);  // 2..10
    const isAdd = (rand[16] % 2) === 0 || a <= b + 2;
    if (isAdd) {
      answer = String(a + b);
      display = `${a}+${b}=?`;
      promptVi = 'Tính kết quả phép cộng trên hình để xác nhận bạn là người thật:';
      audioTextVi = `Mã bảo mật toán học: ${a} cộng ${b} bằng bao nhiêu?`;
    } else {
      answer = String(a - b);
      display = `${a}-${b}=?`;
      promptVi = 'Tính kết quả phép trừ trên hình để xác nhận bạn là người thật:';
      audioTextVi = `Mã bảo mật toán học: ${a} trừ ${b} bằng bao nhiêu?`;
    }
  } else {
    const chars = [];
    for (let i = 0; i < 5; i += 1) {
      chars.push(CAPTCHA_ALPHABET[rand[14 + i] % CAPTCHA_ALPHABET.length]);
    }
    answer = chars.join('');
    display = answer;
    promptVi = 'Nhập đúng 5 ký tự bảo mật trên hình (không phân biệt chữ hoa/thường):';
    audioTextVi = `Mã bảo mật gồm 5 ký tự: ${chars.join(', ')}.`;
  }

  const iatSec = Math.floor(nowMs / 1000);
  const expSec = iatSec + CAPTCHA_TTL_SEC;
  const ipHash = ip ? (await sha256ShortHex(`ip:${ip}`)).slice(0, 12) : 'any';
  const answerHash = await sha256ShortHex(`cap:${cleanScope}:${nonce}:${answer.toUpperCase()}`);

  const payloadObj = {
    v: 1,
    n: nonce,
    s: cleanScope,
    m: cleanMode,
    ih: ipHash,
    ah: answerHash,
    iat: iatSec,
    exp: expSec
  };
  const payloadB64 = bytesToBase64Url(TEXT_ENCODER.encode(JSON.stringify(payloadObj)));
  const key = await importHmacKey(cleanSecret);
  const sig = await crypto.subtle.sign('HMAC', key, TEXT_ENCODER.encode(payloadB64));
  const captchaToken = `${payloadB64}.${bytesToBase64Url(new Uint8Array(sig))}`;

  return {
    challengeId: nonce,
    captchaToken,
    svgDataUri: buildCaptchaSvgDataUri(display, cleanMode, rand.slice(16)),
    promptVi,
    audioTextVi,
    mode: cleanMode,
    expiresInSec: CAPTCHA_TTL_SEC
  };
}

/**
 * Verifies an HMAC-SHA256 signed CAPTCHA token & user answer in constant time.
 */
export async function verifySignedCaptchaChallenge({
  token = '',
  answer = '',
  secret = '',
  scope = 'login',
  ip = '',
  nowMs = Date.now()
} = {}) {
  const cleanSecret = String(secret || '').trim();
  const rawToken = String(token || '').trim();
  const cleanAnswer = String(answer || '').trim().replace(/\s+/g, '').toUpperCase();
  const expectedScope = scope === 'admin_login' ? 'admin_login' : 'login';

  if (!cleanSecret || !rawToken) {
    return { ok: false, code: 'CAPTCHA_REQUIRED', error: 'Vui lòng hoàn thành mã xác thực CAPTCHA chống bot trước khi đăng nhập.' };
  }
  if (!cleanAnswer) {
    return { ok: false, code: 'CAPTCHA_EMPTY', error: 'Vui lòng nhập mã xác thực CAPTCHA hiển thị trên màn hình.' };
  }

  const parts = rawToken.split('.');
  if (parts.length !== 2) {
    return { ok: false, code: 'CAPTCHA_MALFORMED', error: 'Mã xác thực CAPTCHA không hợp lệ. Vui lòng tải mã mới.' };
  }

  try {
    const key = await importHmacKey(cleanSecret);
    const sigBytes = base64UrlToBytes(parts[1]);
    const expectedSig = new Uint8Array(await crypto.subtle.sign('HMAC', key, TEXT_ENCODER.encode(parts[0])));
    if (!timingSafeEqualBytes(sigBytes, expectedSig)) {
      return { ok: false, code: 'CAPTCHA_SIGNATURE_INVALID', error: 'Chữ ký bảo mật CAPTCHA không hợp lệ. Vui lòng làm mới.' };
    }

    const decoded = JSON.parse(new TextDecoder().decode(base64UrlToBytes(parts[0])));
    if (!decoded || decoded.v !== 1 || !decoded.n || !decoded.ah) {
      return { ok: false, code: 'CAPTCHA_MALFORMED', error: 'Dữ liệu CAPTCHA bị hỏng. Vui lòng tải mã mới.' };
    }
    if (decoded.s !== expectedScope) {
      return { ok: false, code: 'CAPTCHA_SCOPE_MISMATCH', error: 'Mã CAPTCHA không khớp cổng đăng nhập hiện tại.' };
    }

    const nowSec = Math.floor(nowMs / 1000);
    if (!Number.isFinite(decoded.exp) || nowSec > decoded.exp) {
      return { ok: false, code: 'CAPTCHA_EXPIRED', error: 'Mã xác thực CAPTCHA đã hết hạn (3 phút). Vui lòng bấm làm mới mã.' };
    }

    // Soft IP consistency check when both sides supplied IP (guards token harvesting across proxies)
    if (ip && decoded.ih && decoded.ih !== 'any') {
      const currentIpHash = (await sha256ShortHex(`ip:${ip}`)).slice(0, 12);
      if (currentIpHash !== decoded.ih) {
        return { ok: false, code: 'CAPTCHA_IP_MISMATCH', error: 'Phiên mạng vừa thay đổi. Vui lòng tải lại mã CAPTCHA mới.' };
      }
    }

    const candidateHash = await sha256ShortHex(`cap:${expectedScope}:${decoded.n}:${cleanAnswer}`);
    const okMatch = timingSafeEqualBytes(TEXT_ENCODER.encode(candidateHash), TEXT_ENCODER.encode(String(decoded.ah)));
    if (!okMatch) {
      return { ok: false, code: 'CAPTCHA_INVALID', error: 'Mã xác thực CAPTCHA chưa đúng. Vui lòng kiểm tra kỹ và nhập lại.' };
    }

    return { ok: true, nonce: String(decoded.n), exp: Number(decoded.exp), code: 'CAPTCHA_OK', error: '' };
  } catch {
    return { ok: false, code: 'CAPTCHA_INVALID', error: 'Không thể xác minh mã CAPTCHA. Vui lòng làm mới mã.' };
  }
}

/**
 * Optional canonical Cloudflare Turnstile server-side siteverify check
 * (activated automatically when TURNSTILE_SECRET is bound in Worker secrets).
 */
export async function verifyCloudflareTurnstileToken({
  secret = '',
  token = '',
  remoteIp = '',
  expectedAction = 'login',
  expectedHostnames = []
} = {}) {
  const cleanSecret = String(secret || '').trim();
  const cleanToken = String(token || '').trim();
  if (!cleanSecret) return { ok: true, skipped: true };
  if (!cleanToken || cleanToken.length > 2048) {
    return { ok: false, code: 'TURNSTILE_REQUIRED', error: 'Vui lòng hoàn tất xác minh Cloudflare Turnstile.' };
  }
  try {
    const params = new URLSearchParams({ secret: cleanSecret, response: cleanToken });
    if (remoteIp) params.set('remoteip', remoteIp);
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      signal: AbortSignal.timeout(10000),
      body: params
    });
    if (!res.ok) return { ok: false, code: 'TURNSTILE_UPSTREAM', error: 'Không thể xác minh Turnstile. Vui lòng thử lại.' };
    const result = await res.json();
    const allowHosts = new Set((expectedHostnames || []).map((h) => String(h || '').trim().toLowerCase()).filter(Boolean));
    if (
      !result?.success ||
      (expectedAction && result.action && result.action !== expectedAction) ||
      (allowHosts.size > 0 && !allowHosts.has(String(result.hostname || '').toLowerCase()))
    ) {
      return { ok: false, code: 'TURNSTILE_FAILED', error: 'Xác minh chống bot Turnstile thất bại.' };
    }
    return { ok: true, skipped: false };
  } catch {
    return { ok: false, code: 'TURNSTILE_TIMEOUT', error: 'Hết thời gian xác minh chống bot Turnstile.' };
  }
}

/**
 * Evaluates password strength across 5 cryptographic/hygiene criteria.
 */
export function evaluatePasswordStrength(password = '') {
  const pw = String(password || '');
  const checks = {
    length: pw.length >= 8,
    upper: /[A-Z]/.test(pw),
    lower: /[a-z]/.test(pw),
    digit: /[0-9]/.test(pw),
    symbol: /[^A-Za-z0-9]/.test(pw)
  };
  const score = Object.values(checks).filter(Boolean).length;
  const labelVi = score <= 1
    ? 'Rất yếu'
    : score === 2
      ? 'Yếu'
      : score === 3
        ? 'Khá an toàn'
        : score === 4
          ? 'Mạnh'
          : 'Siêu bảo mật';
  return { score, labelVi, checks };
}
