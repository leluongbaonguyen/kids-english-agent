import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_DATA_DIR = path.resolve(__dirname, '../../../data');
const DATA_DIR = process.env.STORE_RUNTIME_DIR ? path.resolve(process.env.STORE_RUNTIME_DIR) : DEFAULT_DATA_DIR;
const AUTH_STATE_FILE = path.join(DATA_DIR, 'auth_identity_state.json');

const EPHEMERAL_DEV_SECRET = crypto.randomBytes(32).toString('hex');
const DEFAULT_MAX_DEVICES = 5;
const MAX_FAILED_ATTEMPTS = 7;
const LOCKOUT_MS = 15 * 60 * 1000;
const SESSION_TTL_SEC = 14 * 24 * 3600;
const MIN_PASSWORD_LENGTH = 6;

function getJwtSecret() {
  const configured = (process.env.JWT_SECRET || '').trim();
  if (configured.length >= 16) return configured;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('SECURITY_FATAL: JWT_SECRET (>= 16 chars) must be configured in production.');
  }
  return configured || EPHEMERAL_DEV_SECRET;
}

function randomId(prefix) {
  return `${prefix}_${crypto.randomBytes(8).toString('hex')}`;
}

export function generateTemporaryPassword(length = 10) {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghjkmnpqrstuvwxyz';
  const digits = '23456789';
  const symbols = '@#$%!*';
  const all = upper + lower + digits + symbols;
  const targetLen = Math.max(8, Math.min(24, Number(length) || 10));
  const bytes = crypto.randomBytes(targetLen * 2);
  const chars = [
    upper[bytes[0] % upper.length],
    lower[bytes[1] % lower.length],
    digits[bytes[2] % digits.length],
    symbols[bytes[3] % symbols.length]
  ];
  for (let i = chars.length; i < targetLen; i += 1) {
    chars.push(all[bytes[i] % all.length]);
  }
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = bytes[targetLen + i] % (i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join('');
}

function parseUserAgent(ua = '') {
  const raw = String(ua || '');
  let browser = 'Trình duyệt Web';
  if (/coc_coc_browser/i.test(raw)) browser = 'Cốc Cốc';
  else if (/EdgA?|Edge/i.test(raw)) browser = 'Microsoft Edge';
  else if (/Firefox/i.test(raw)) browser = 'Firefox';
  else if (/CriOS|Chrome/i.test(raw)) browser = 'Chrome';
  else if (/Safari/i.test(raw)) browser = 'Safari';
  let os = 'Không rõ HĐH';
  let deviceType = 'desktop';
  if (/iPhone/i.test(raw)) { os = 'iPhone (iOS)'; deviceType = 'mobile'; }
  else if (/iPad/i.test(raw)) { os = 'iPad (iPadOS)'; deviceType = 'tablet'; }
  else if (/Android/i.test(raw)) { os = 'Android'; deviceType = /Mobile/i.test(raw) ? 'mobile' : 'tablet'; }
  else if (/Windows/i.test(raw)) os = 'Windows';
  else if (/Mac OS X|Macintosh/i.test(raw)) os = 'macOS';
  else if (/Linux/i.test(raw)) os = 'Linux';
  return { browser, os, deviceType, label: `${browser} trên ${os}` };
}

function maskIp(ip = '') {
  const raw = String(ip || '').trim();
  if (!raw) return '';
  if (raw.includes('.')) {
    const parts = raw.split('.');
    if (parts.length === 4) return `${parts[0]}.${parts[1]}.${parts[2]}.***`;
  }
  if (raw.includes(':')) return `${raw.split(':').slice(0, 3).join(':')}:****`;
  return raw.slice(0, 12);
}

export function hashPassword(password) {
  const plain = String(password || '');
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(plain, salt, 32).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (typeof password !== 'string' || password.length === 0 || !storedHash) {
    return { valid: false, needsRehash: false };
  }
  if (storedHash.startsWith('scrypt$')) {
    const parts = storedHash.split('$');
    if (parts.length !== 3) return { valid: false, needsRehash: false };
    const [, salt, hexKey] = parts;
    try {
      const expected = Buffer.from(hexKey, 'hex');
      const actual = crypto.scryptSync(password, salt, expected.length);
      if (actual.length !== expected.length) return { valid: false, needsRehash: false };
      return { valid: crypto.timingSafeEqual(actual, expected), needsRehash: false };
    } catch {
      return { valid: false, needsRehash: false };
    }
  }
  try {
    const legacy = crypto.createHash('sha256').update(password).digest();
    const expected = Buffer.from(storedHash, 'hex');
    if (legacy.length !== expected.length) return { valid: false, needsRehash: false };
    const ok = crypto.timingSafeEqual(legacy, expected);
    return { valid: ok, needsRehash: ok };
  } catch {
    return { valid: false, needsRehash: false };
  }
}

export const SYSTEM_USERS = {};
const USERS_BY_ID = new Map();
const SESSIONS_BY_ID = new Map();
let LOGIN_HISTORY = [];

function reindexUsers() {
  for (const k of Object.keys(SYSTEM_USERS)) delete SYSTEM_USERS[k];
  for (const u of USERS_BY_ID.values()) {
    if (u.username) SYSTEM_USERS[u.username.toLowerCase()] = u;
    if (u.email) SYSTEM_USERS[u.email.toLowerCase()] = u;
    if (u.id) SYSTEM_USERS[u.id.toLowerCase()] = u;
  }
}

function persistState() {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const tmp = `${AUTH_STATE_FILE}.${process.pid}.${Date.now()}.tmp`;
    const payload = {
      users: Array.from(USERS_BY_ID.values()),
      sessions: Array.from(SESSIONS_BY_ID.values()).slice(-2000),
      loginHistory: LOGIN_HISTORY.slice(0, 2000),
      adminBootstrapFp: ADMIN_BOOTSTRAP_FP
    };
    fs.writeFileSync(tmp, JSON.stringify(payload, null, 2), 'utf8');
    fs.renameSync(tmp, AUTH_STATE_FILE);
  } catch {}
}

let ADMIN_BOOTSTRAP_FP = '';

function computeLocalBootstrapFp(password, nonce = '') {
  return crypto.createHash('sha256').update(`admin_bootstrap_v1:${nonce}:${password}`).digest('hex');
}

function loadOrBootstrapState() {
  const configuredAdminPass = String(process.env.ADMIN_BOOTSTRAP_PASSWORD || '').trim();
  const bootstrapNonce = String(process.env.ADMIN_BOOTSTRAP_RESET_NONCE || '').trim();
  const hasConfigured = configuredAdminPass.length >= MIN_PASSWORD_LENGTH;
  const forceChangeOnSeed = process.env.NODE_ENV !== 'test' ? true : !hasConfigured;
  const bootstrapFp = hasConfigured ? computeLocalBootstrapFp(configuredAdminPass, bootstrapNonce) : '';

  try {
    if (fs.existsSync(AUTH_STATE_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(AUTH_STATE_FILE, 'utf8'));
      if (Array.isArray(parsed?.users) && parsed.users.length > 0) {
        parsed.users.forEach((u) => USERS_BY_ID.set(u.id, u));
        (parsed.sessions || []).forEach((s) => SESSIONS_BY_ID.set(s.id, s));
        LOGIN_HISTORY = Array.isArray(parsed.loginHistory) ? parsed.loginHistory : [];
        ADMIN_BOOTSTRAP_FP = String(parsed.adminBootstrapFp || '');
        reindexUsers();
        if (hasConfigured && bootstrapFp && ADMIN_BOOTSTRAP_FP !== bootstrapFp && process.env.NODE_ENV !== 'test') {
          const admin = Array.from(USERS_BY_ID.values()).find((u) => u.username === 'bao_nguyen' || u.id === 'usr_03');
          if (admin) {
            admin.passwordHash = hashPassword(configuredAdminPass);
            admin.role = 'admin';
            admin.status = 'active';
            admin.mustChangePassword = true;
            admin.passwordChangedAt = null;
            admin.failedLoginCount = 0;
            admin.lockedUntil = null;
            admin.tokenVersion = (Number(admin.tokenVersion) || 1) + 1;
            admin.updatedAt = new Date().toISOString();
          }
          ADMIN_BOOTSTRAP_FP = bootstrapFp;
          persistState();
        }
        return;
      }
    }
  } catch {}

  const adminPass = hasConfigured ? configuredAdminPass : generateTemporaryPassword(20);
  if (!hasConfigured && process.env.NODE_ENV !== 'test') {
    console.warn('[auth.service] ADMIN_BOOTSTRAP_PASSWORD is not set; generated random one-time admin password (not printed).');
  }
  const now = new Date().toISOString();
  const adminRecord = {
    id: 'usr_03',
    username: 'bao_nguyen',
    email: 'baonguyen@kidsenglish.edu.vn',
    name: 'Ba Bảo Nguyên (Super Admin)',
    role: 'admin',
    avatar: '👨‍💼',
    level: 'L6',
    age: 29,
    ageGroup: '16+',
    className: '',
    stars: 999,
    streak: 100,
    status: 'active',
    mustChangePassword: forceChangeOnSeed,
    passwordChangedAt: null,
    maxDevices: DEFAULT_MAX_DEVICES,
    failedLoginCount: 0,
    lockedUntil: null,
    expiresAt: null,
    parentPhone: '',
    notes: '',
    createdBy: 'system',
    lastLoginIp: '',
    lastLoginDevice: '',
    loginCount: 0,
    permissions: ['*'],
    tokenVersion: 1,
    passwordHash: hashPassword(adminPass),
    createdAt: now,
    updatedAt: now,
    lastActiveAt: now
  };
  USERS_BY_ID.set(adminRecord.id, adminRecord);
  ADMIN_BOOTSTRAP_FP = bootstrapFp;
  reindexUsers();
  persistState();
}

loadOrBootstrapState();

function recordLoginEvent({ userId = '', username = '', displayName = '', eventType = 'LOGIN_OK', success = false, reason = '', sessionId = '', deviceMeta = {} } = {}) {
  LOGIN_HISTORY.unshift({
    id: randomId('lh'),
    userId,
    username,
    displayName,
    eventType,
    success: Boolean(success),
    reason,
    sessionId,
    deviceId: deviceMeta.deviceId || '',
    deviceName: deviceMeta.deviceName || '',
    browser: deviceMeta.browser || '',
    os: deviceMeta.os || '',
    ipAddress: deviceMeta.ip || '',
    country: deviceMeta.country || '',
    createdAt: new Date().toISOString()
  });
  if (LOGIN_HISTORY.length > 2000) LOGIN_HISTORY.length = 2000;
}

function pruneExpiredSessions() {
  const now = new Date().toISOString();
  for (const s of SESSIONS_BY_ID.values()) {
    if (!s.revokedAt && s.expiresAt <= now) {
      s.revokedAt = now;
      s.revokedBy = 'system';
      s.revokeReason = 'expired';
    }
  }
}

function getActiveSessions(userId) {
  pruneExpiredSessions();
  const now = new Date().toISOString();
  return Array.from(SESSIONS_BY_ID.values())
    .filter((s) => s.userId === userId && !s.revokedAt && s.expiresAt > now)
    .sort((a, b) => String(b.lastSeenAt).localeCompare(String(a.lastSeenAt)));
}

function formatSession(s, { includeFullIp = false, currentSessionId = null } = {}) {
  const now = new Date().toISOString();
  const owner = USERS_BY_ID.get(s.userId);
  return {
    id: s.id,
    userId: s.userId,
    username: owner?.username,
    displayName: owner?.name,
    role: owner?.role,
    deviceId: s.deviceId,
    deviceName: s.deviceName,
    browser: s.browser,
    os: s.os,
    deviceType: s.deviceType,
    ipAddress: includeFullIp ? (s.ipAddress || '') : maskIp(s.ipAddress || ''),
    country: s.country || '',
    createdAt: s.createdAt,
    lastSeenAt: s.lastSeenAt,
    expiresAt: s.expiresAt,
    revokedAt: s.revokedAt || null,
    revokedBy: s.revokedBy || null,
    revokeReason: s.revokeReason || null,
    isActive: !s.revokedAt && s.expiresAt > now,
    isCurrent: Boolean(currentSessionId && s.id === currentSessionId)
  };
}

function normalizeDeviceMeta(deviceInfo = {}, reqMeta = {}) {
  const ua = String(reqMeta.userAgent || deviceInfo.userAgent || '').slice(0, 320);
  const parsed = parseUserAgent(ua);
  const ip = String(reqMeta.ip || '').slice(0, 80);
  const rawDid = String(deviceInfo.deviceId || reqMeta.deviceId || '').trim().replace(/[^a-zA-Z0-9_.:-]/g, '').slice(0, 120);
  const deviceId = rawDid || `anon_${crypto.createHash('sha256').update(`${ip}|${ua}`).digest('base64url').slice(0, 24)}`;
  return {
    deviceId,
    deviceName: String(deviceInfo.deviceName || reqMeta.deviceName || parsed.label).slice(0, 120),
    browser: String(deviceInfo.browser || parsed.browser).slice(0, 60),
    os: String(deviceInfo.os || parsed.os).slice(0, 60),
    deviceType: ['desktop', 'mobile', 'tablet'].includes(String(deviceInfo.deviceType)) ? String(deviceInfo.deviceType) : parsed.deviceType,
    userAgent: ua,
    ip,
    country: String(reqMeta.country || '').slice(0, 16)
  };
}

function toPublicUser(user, includeAdminMeta = false) {
  const now = new Date().toISOString();
  const activeCount = getActiveSessions(user.id).length;
  const out = {
    id: user.id,
    username: user.username || user.id,
    email: user.email,
    name: user.name,
    displayName: user.name,
    role: user.role,
    avatar: user.avatar || '👧',
    level: user.level || 'L1',
    age: Number(user.age) || 6,
    ageGroup: user.ageGroup || '3-6',
    className: user.className || '',
    stars: Number(user.stars || 0),
    streak: Number(user.streak || 0),
    status: user.status || 'active',
    mustChangePassword: Boolean(user.mustChangePassword),
    passwordChangedAt: user.passwordChangedAt || null,
    hasPassword: Boolean(user.passwordHash),
    maxDevices: Math.max(1, Math.min(20, Number(user.maxDevices) || DEFAULT_MAX_DEVICES)),
    activeSessionsCount: activeCount,
    expiresAt: user.expiresAt || null,
    isLocked: Boolean(user.lockedUntil && user.lockedUntil > now),
    isExpired: Boolean(user.expiresAt && user.expiresAt <= now),
    permissions: Array.isArray(user.permissions) ? user.permissions : (user.role === 'admin' ? ['*'] : ['LEARN', 'QUIZ']),
    lastActiveAt: user.lastActiveAt || null,
    createdAt: user.createdAt || null,
    updatedAt: user.updatedAt || null
  };
  if (includeAdminMeta) {
    out.parentPhone = user.parentPhone || '';
    out.pinCodeMasked = '••••';
    out.notes = user.notes || '';
    out.createdBy = user.createdBy || 'admin';
    out.failedLoginCount = Number(user.failedLoginCount) || 0;
    out.lockedUntil = user.lockedUntil || null;
    out.lastLoginIp = user.lastLoginIp || '';
    out.lastLoginDevice = user.lastLoginDevice || '';
    out.loginCount = Number(user.loginCount) || 0;
  }
  return out;
}

export function findUserById(userId) {
  return USERS_BY_ID.get(String(userId || '')) || null;
}

export function authenticateUser(emailOrUsername, password, deviceInfo = {}, reqMeta = {}) {
  const cleanInput = String(emailOrUsername || '').toLowerCase().trim();
  const cleanPassword = String(password || '');
  const deviceMeta = normalizeDeviceMeta(deviceInfo, reqMeta);

  if (!cleanInput) return { success: false, status: 400, code: 'MISSING_IDENTIFIER', error: 'Vui lòng nhập Email hoặc Tên đăng nhập!' };
  if (!cleanPassword) return { success: false, status: 401, code: 'MISSING_PASSWORD', error: 'Vui lòng nhập mật khẩu!' };

  const user = SYSTEM_USERS[cleanInput];
  if (!user) {
    recordLoginEvent({ username: cleanInput, eventType: 'LOGIN_FAILED', success: false, reason: 'Không tìm thấy tài khoản', deviceMeta });
    persistState();
    return { success: false, status: 401, code: 'INVALID_CREDENTIALS', error: 'Tài khoản hoặc mật khẩu không chính xác.' };
  }

  const nowMs = Date.now();
  const now = new Date(nowMs).toISOString();
  if (user.status !== 'active') {
    recordLoginEvent({ userId: user.id, username: user.username, displayName: user.name, eventType: 'LOGIN_BLOCKED_SUSPENDED', success: false, reason: 'Tài khoản bị khóa', deviceMeta });
    persistState();
    return { success: false, status: 403, code: 'ACCOUNT_SUSPENDED', error: 'Tài khoản đã bị tạm khóa bởi Quản trị viên.' };
  }
  if (user.expiresAt && user.expiresAt <= now) {
    return { success: false, status: 403, code: 'ACCOUNT_EXPIRED', error: 'Tài khoản đã hết hạn sử dụng.' };
  }
  if (user.lockedUntil && user.lockedUntil > now) {
    const mins = Math.max(1, Math.ceil((Date.parse(user.lockedUntil) - nowMs) / 60000));
    return { success: false, status: 423, code: 'ACCOUNT_LOCKED', error: `Tài khoản đang tạm khóa do sai mật khẩu nhiều lần. Thử lại sau ${mins} phút.` };
  }

  const check = verifyPassword(cleanPassword, user.passwordHash);
  if (!check.valid) {
    user.failedLoginCount = (Number(user.failedLoginCount) || 0) + 1;
    const willLock = user.failedLoginCount >= MAX_FAILED_ATTEMPTS;
    if (willLock) user.lockedUntil = new Date(nowMs + LOCKOUT_MS).toISOString();
    user.updatedAt = now;
    recordLoginEvent({ userId: user.id, username: user.username, displayName: user.name, eventType: willLock ? 'ACCOUNT_LOCKED' : 'LOGIN_FAILED', success: false, reason: willLock ? 'Sai mật khẩu quá giới hạn' : 'Sai mật khẩu', deviceMeta });
    persistState();
    return {
      success: false,
      status: willLock ? 423 : 401,
      code: willLock ? 'ACCOUNT_LOCKED' : 'INVALID_CREDENTIALS',
      error: willLock ? 'Nhập sai mật khẩu quá giới hạn. Tài khoản đã bị tạm khóa.' : 'Tài khoản hoặc mật khẩu không chính xác.'
    };
  }

  const active = getActiveSessions(user.id);
  const sameDevice = active.filter((s) => s.deviceId === deviceMeta.deviceId);
  const others = active.filter((s) => s.deviceId !== deviceMeta.deviceId);
  const maxDevices = Math.max(1, Math.min(20, Number(user.maxDevices) || DEFAULT_MAX_DEVICES));

  if (sameDevice.length === 0 && others.length >= maxDevices) {
    recordLoginEvent({ userId: user.id, username: user.username, displayName: user.name, eventType: 'LOGIN_BLOCKED_MAX_DEVICES', success: false, reason: `Vượt giới hạn ${others.length}/${maxDevices} thiết bị`, deviceMeta });
    persistState();
    return {
      success: false,
      status: 409,
      code: 'MAX_DEVICES_REACHED',
      error: `Tài khoản đã đạt giới hạn tối đa ${maxDevices} thiết bị đăng nhập cùng lúc. Vui lòng đăng xuất bớt 1 thiết bị cũ hoặc liên hệ Quản trị viên.`,
      data: {
        maxDevices,
        activeCount: others.length,
        activeDevices: others.map((s) => formatSession(s, { includeFullIp: false }))
      }
    };
  }

  for (const old of sameDevice) {
    old.revokedAt = now;
    old.revokedBy = 'system';
    old.revokeReason = 'replaced_same_device';
  }

  if (check.needsRehash) user.passwordHash = hashPassword(cleanPassword);
  user.failedLoginCount = 0;
  user.lockedUntil = null;
  user.lastActiveAt = now;
  user.lastLoginIp = deviceMeta.ip;
  user.lastLoginDevice = deviceMeta.deviceName;
  user.loginCount = (Number(user.loginCount) || 0) + 1;
  user.updatedAt = now;

  const sessionId = randomId('ses');
  const expiresAt = new Date(nowMs + SESSION_TTL_SEC * 1000).toISOString();
  const session = {
    id: sessionId,
    userId: user.id,
    deviceId: deviceMeta.deviceId,
    deviceName: deviceMeta.deviceName,
    browser: deviceMeta.browser,
    os: deviceMeta.os,
    deviceType: deviceMeta.deviceType,
    userAgent: deviceMeta.userAgent,
    ipAddress: deviceMeta.ip,
    country: deviceMeta.country,
    tokenVersion: user.tokenVersion || 1,
    createdAt: now,
    lastSeenAt: now,
    expiresAt,
    revokedAt: null,
    revokedBy: null,
    revokeReason: null
  };
  SESSIONS_BY_ID.set(sessionId, session);

  const token = generateAuthToken({
    id: user.id,
    sub: user.id,
    username: user.username,
    role: user.role,
    email: user.email,
    tv: user.tokenVersion || 1,
    sid: sessionId,
    did: deviceMeta.deviceId
  }, SESSION_TTL_SEC);

  const activeDevicesCount = others.length + 1;
  recordLoginEvent({ userId: user.id, username: user.username, displayName: user.name, eventType: 'LOGIN_OK', success: true, reason: `Đăng nhập (${activeDevicesCount}/${maxDevices} thiết bị)`, sessionId, deviceMeta });
  persistState();

  const pubUser = toPublicUser(user, false);
  pubUser.currentSessionId = sessionId;
  pubUser.currentDeviceId = deviceMeta.deviceId;
  return { success: true, user: pubUser, token, session: formatSession(session, { currentSessionId: sessionId }), activeDevicesCount, maxDevices };
}

export function registerUser() {
  return {
    success: false,
    status: 403,
    code: 'SELF_REGISTRATION_DISABLED',
    error: 'Hệ thống đã tắt tự đăng ký. Chỉ Quản Trị Viên mới được tạo và cấp tài khoản học viên.'
  };
}

export function changeUserPassword(userId, currentPassword, newPassword, { currentSessionId = null, revokeOtherSessions = true } = {}) {
  const user = findUserById(userId);
  if (!user) return { success: false, status: 404, error: 'Không tìm thấy tài khoản.' };
  const cleanCurr = String(currentPassword || '');
  const cleanNew = String(newPassword || '');
  if (cleanNew.length < MIN_PASSWORD_LENGTH) return { success: false, status: 400, error: `Mật khẩu mới phải có ít nhất ${MIN_PASSWORD_LENGTH} ký tự.` };
  if (cleanCurr === cleanNew) return { success: false, status: 400, error: 'Mật khẩu mới không được trùng mật khẩu hiện tại.' };
  const check = verifyPassword(cleanCurr, user.passwordHash);
  if (!check.valid) return { success: false, status: 401, error: 'Mật khẩu hiện tại không chính xác.' };

  const now = new Date().toISOString();
  const shouldRevokeOthers = revokeOtherSessions !== false;
  user.passwordHash = hashPassword(cleanNew);
  user.mustChangePassword = false;
  user.passwordChangedAt = now;
  user.failedLoginCount = 0;
  user.lockedUntil = null;
  if (shouldRevokeOthers) user.tokenVersion = (user.tokenVersion || 1) + 1;
  user.updatedAt = now;

  let revokedOthersCount = 0;
  if (shouldRevokeOthers) {
    for (const s of SESSIONS_BY_ID.values()) {
      if (s.userId === user.id && !s.revokedAt && s.id !== currentSessionId) {
        s.revokedAt = now;
        s.revokedBy = 'user';
        s.revokeReason = 'password_changed';
        revokedOthersCount += 1;
      }
    }
  }
  const activeSid = currentSessionId && SESSIONS_BY_ID.has(currentSessionId) && !SESSIONS_BY_ID.get(currentSessionId).revokedAt
    ? currentSessionId
    : randomId('ses');
  if (!SESSIONS_BY_ID.has(activeSid)) {
    SESSIONS_BY_ID.set(activeSid, {
      id: activeSid, userId: user.id, deviceId: 'web', deviceName: 'Thiết bị hiện tại', browser: '', os: '', deviceType: 'desktop',
      userAgent: '', ipAddress: '', country: '', tokenVersion: user.tokenVersion || 1, createdAt: now, lastSeenAt: now,
      expiresAt: new Date(Date.now() + SESSION_TTL_SEC * 1000).toISOString(), revokedAt: null, revokedBy: null, revokeReason: null
    });
  } else {
    SESSIONS_BY_ID.get(activeSid).tokenVersion = user.tokenVersion || 1;
    SESSIONS_BY_ID.get(activeSid).lastSeenAt = now;
  }

  const token = generateAuthToken({
    id: user.id,
    sub: user.id,
    username: user.username,
    role: user.role,
    email: user.email,
    tv: user.tokenVersion || 1,
    sid: activeSid,
    did: SESSIONS_BY_ID.get(activeSid).deviceId
  }, SESSION_TTL_SEC);

  recordLoginEvent({ userId: user.id, username: user.username, displayName: user.name, eventType: 'PASSWORD_CHANGED', success: true, reason: `Đổi mật khẩu (thu hồi ${revokedOthersCount} thiết bị khác)`, sessionId: activeSid });
  persistState();

  const pubUser = toPublicUser(user, false);
  pubUser.currentSessionId = activeSid;
  return { success: true, token, user: pubUser, revokedOthersCount };
}

export function revokeUserTokens(userId, { sessionId = null, allDevices = false } = {}) {
  const user = findUserById(userId);
  if (!user) return false;
  const now = new Date().toISOString();
  if (allDevices || !sessionId) {
    for (const s of SESSIONS_BY_ID.values()) {
      if (s.userId === userId && !s.revokedAt) {
        s.revokedAt = now;
        s.revokedBy = 'user';
        s.revokeReason = 'logout_all';
      }
    }
    user.tokenVersion = (user.tokenVersion || 1) + 1;
  } else {
    const s = SESSIONS_BY_ID.get(sessionId);
    if (s && s.userId === userId && !s.revokedAt) {
      s.revokedAt = now;
      s.revokedBy = 'user';
      s.revokeReason = 'logout';
    }
  }
  persistState();
  return true;
}

export function getUserSessions(userId, currentSessionId = null) {
  const user = findUserById(userId);
  if (!user) return { ok: false, status: 404, error: 'Không tìm thấy tài khoản' };
  const active = getActiveSessions(userId);
  return {
    ok: true,
    maxDevices: Math.max(1, Math.min(20, Number(user.maxDevices) || DEFAULT_MAX_DEVICES)),
    activeCount: active.length,
    sessions: active.map((s) => formatSession(s, { includeFullIp: false, currentSessionId })),
    loginHistory: LOGIN_HISTORY.filter((h) => h.userId === userId).slice(0, 30).map((h) => ({ ...h, ipAddress: maskIp(h.ipAddress) }))
  };
}

export function revokeOwnSession(userId, sessionId) {
  const s = SESSIONS_BY_ID.get(sessionId);
  if (!s || s.userId !== userId) return { ok: false, status: 404, error: 'Không tìm thấy phiên thiết bị' };
  if (!s.revokedAt) {
    s.revokedAt = new Date().toISOString();
    s.revokedBy = 'user';
    s.revokeReason = 'revoked_by_owner';
    recordLoginEvent({ userId, eventType: 'SESSION_REVOKED', success: true, reason: `Thu hồi thiết bị "${s.deviceName}"`, sessionId });
    persistState();
  }
  return { ok: true, revoked: true, sessionId };
}

export function revokeOtherSessions(userId, currentSessionId) {
  const now = new Date().toISOString();
  let revokedCount = 0;
  for (const s of SESSIONS_BY_ID.values()) {
    if (s.userId === userId && !s.revokedAt && s.id !== currentSessionId) {
      s.revokedAt = now;
      s.revokedBy = 'user';
      s.revokeReason = 'revoke_others';
      revokedCount += 1;
    }
  }
  persistState();
  return { ok: true, revokedCount };
}

export function adminListUsers() {
  return Array.from(USERS_BY_ID.values())
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
    .map((u) => toPublicUser(u, true));
}

export function adminSaveUser(payload = {}, actor = 'Admin') {
  const now = new Date().toISOString();
  const allowedRoles = new Set(['student', 'parent', 'teacher', 'admin']);
  const existing = payload.id ? USERS_BY_ID.get(payload.id) : null;

  if (existing) {
    const nextRole = allowedRoles.has(String(payload.role || existing.role).toLowerCase()) ? String(payload.role || existing.role).toLowerCase() : existing.role;
    const nextStatus = payload.status === 'suspended' ? 'suspended' : (payload.status === 'active' ? 'active' : existing.status);
    if (existing.role === 'admin' && existing.status === 'active' && (nextRole !== 'admin' || nextStatus !== 'active')) {
      const activeAdmins = Array.from(USERS_BY_ID.values()).filter((u) => u.role === 'admin' && u.status === 'active').length;
      if (activeAdmins <= 1) return { ok: false, status: 400, error: 'Không thể hạ quyền hoặc khóa Super Admin cuối cùng!' };
    }
    const rawPass = typeof payload.password === 'string' ? payload.password : '';
    if (rawPass.length > 0 && rawPass.length < MIN_PASSWORD_LENGTH) return { ok: false, status: 400, error: `Mật khẩu tối thiểu ${MIN_PASSWORD_LENGTH} ký tự.` };
    const passwordChanged = rawPass.length >= MIN_PASSWORD_LENGTH;
    const nextUsername = String(payload.username || existing.username).trim().toLowerCase().replace(/[^a-z0-9_.-]/g, '_');
    const nextEmail = String(payload.email || existing.email).trim().toLowerCase();
    for (const u of USERS_BY_ID.values()) {
      if (u.id === existing.id) continue;
      if (u.username.toLowerCase() === nextUsername) return { ok: false, status: 409, error: 'Username đã tồn tại.' };
      if (u.email.toLowerCase() === nextEmail) return { ok: false, status: 409, error: 'Email đã tồn tại.' };
    }
    const shouldRevoke = passwordChanged || nextStatus !== existing.status || nextRole !== existing.role;
    existing.username = nextUsername;
    existing.email = nextEmail;
    existing.name = String(payload.displayName || payload.name || existing.name).trim().slice(0, 100);
    existing.role = nextRole;
    existing.status = nextStatus;
    existing.level = String(payload.level || existing.level || 'L1');
    existing.className = String(payload.className ?? existing.className ?? '');
    existing.notes = String(payload.notes ?? existing.notes ?? '');
    existing.parentPhone = String(payload.parentPhone ?? existing.parentPhone ?? '');
    existing.stars = Number(payload.stars ?? existing.stars) || 0;
    existing.streak = Number(payload.streak ?? existing.streak) || 0;
    existing.maxDevices = payload.maxDevices !== undefined ? Math.max(1, Math.min(20, Math.round(Number(payload.maxDevices) || DEFAULT_MAX_DEVICES))) : existing.maxDevices;
    existing.mustChangePassword = payload.mustChangePassword !== undefined ? Boolean(payload.mustChangePassword) : (passwordChanged ? true : existing.mustChangePassword);
    if (passwordChanged) existing.passwordHash = hashPassword(rawPass);
    if (shouldRevoke) revokeUserTokens(existing.id, { allDevices: true });
    existing.updatedAt = now;
    reindexUsers();
    persistState();
    return { ok: true, user: toPublicUser(existing, true), ...(passwordChanged ? { oneTimeTemporaryPassword: rawPass } : {}) };
  }

  const rawEmail = String(payload.email || '').trim().toLowerCase();
  const rawUsername = String(payload.username || '').trim().toLowerCase().replace(/[^a-z0-9_.-]/g, '_');
  const username = rawUsername || (rawEmail ? rawEmail.split('@')[0].replace(/[^a-z0-9_.-]/g, '_') : `hv_${Date.now().toString(36)}`);
  const email = rawEmail || `${username}@kidsenglish.edu.vn`;
  if (username.length < 3) return { ok: false, status: 400, error: 'Username tối thiểu 3 ký tự.' };
  if (SYSTEM_USERS[username] || SYSTEM_USERS[email]) return { ok: false, status: 409, error: 'Username hoặc email đã tồn tại.' };

  const suppliedPass = typeof payload.password === 'string' && !payload.autoGeneratePassword ? payload.password : '';
  if (suppliedPass.length > 0 && suppliedPass.length < MIN_PASSWORD_LENGTH) return { ok: false, status: 400, error: `Mật khẩu tối thiểu ${MIN_PASSWORD_LENGTH} ký tự.` };
  const tempPass = suppliedPass.length >= MIN_PASSWORD_LENGTH ? suppliedPass : generateTemporaryPassword(10);
  const safeRole = allowedRoles.has(String(payload.role || 'student').toLowerCase()) ? String(payload.role).toLowerCase() : 'student';
  const newUser = {
    id: randomId('usr'),
    username,
    email,
    name: String(payload.displayName || payload.name || username).trim().slice(0, 100),
    role: safeRole,
    avatar: safeRole === 'parent' ? '👨‍👩‍👧' : (safeRole === 'admin' ? '👨‍💼' : '👧'),
    level: String(payload.level || 'L1'),
    age: Number(payload.age) || 6,
    ageGroup: String(payload.ageGroup || '3-6'),
    className: String(payload.className || ''),
    stars: Number(payload.stars) || 0,
    streak: Number(payload.streak) || 0,
    status: payload.status === 'suspended' ? 'suspended' : 'active',
    mustChangePassword: payload.mustChangePassword !== undefined ? Boolean(payload.mustChangePassword) : true,
    passwordChangedAt: null,
    maxDevices: Math.max(1, Math.min(20, Math.round(Number(payload.maxDevices) || DEFAULT_MAX_DEVICES))),
    failedLoginCount: 0,
    lockedUntil: null,
    expiresAt: payload.expiresAt || null,
    parentPhone: String(payload.parentPhone || ''),
    notes: String(payload.notes || ''),
    createdBy: actor,
    lastLoginIp: '',
    lastLoginDevice: '',
    loginCount: 0,
    permissions: safeRole === 'admin' ? ['*'] : (safeRole === 'parent' ? ['VIEW_REPORTS'] : ['LEARN', 'QUIZ']),
    tokenVersion: 1,
    passwordHash: hashPassword(tempPass),
    createdAt: now,
    updatedAt: now,
    lastActiveAt: null
  };
  USERS_BY_ID.set(newUser.id, newUser);
  reindexUsers();
  persistState();
  return { ok: true, user: toPublicUser(newUser, true), oneTimeTemporaryPassword: tempPass };
}

export function adminResetUserPassword(userId, { password = '', mustChangePassword = true } = {}, actor = 'Admin') {
  const user = findUserById(userId);
  if (!user) return { ok: false, status: 404, error: 'Không tìm thấy tài khoản.' };
  const supplied = typeof password === 'string' ? password.trim() : '';
  if (supplied.length > 0 && supplied.length < MIN_PASSWORD_LENGTH) return { ok: false, status: 400, error: `Mật khẩu tối thiểu ${MIN_PASSWORD_LENGTH} ký tự.` };
  const tempPass = supplied.length >= MIN_PASSWORD_LENGTH ? supplied : generateTemporaryPassword(10);
  user.passwordHash = hashPassword(tempPass);
  user.mustChangePassword = Boolean(mustChangePassword);
  user.failedLoginCount = 0;
  user.lockedUntil = null;
  revokeUserTokens(userId, { allDevices: true });
  recordLoginEvent({ userId, username: user.username, displayName: user.name, eventType: 'PASSWORD_RESET', success: true, reason: `Admin ${actor} cấp lại mật khẩu tạm` });
  persistState();
  return { ok: true, user: toPublicUser(user, true), oneTimeTemporaryPassword: tempPass };
}

export function adminUnlockUser(userId) {
  const user = findUserById(userId);
  if (!user) return { ok: false, status: 404, error: 'Không tìm thấy tài khoản.' };
  user.status = 'active';
  user.failedLoginCount = 0;
  user.lockedUntil = null;
  persistState();
  return { ok: true, user: toPublicUser(user, true) };
}

export function adminDeleteUser(userId) {
  const user = findUserById(userId);
  if (!user) return { ok: false, status: 404, error: 'Không tìm thấy tài khoản.' };
  if (user.role === 'admin' && user.status === 'active') {
    const activeAdmins = Array.from(USERS_BY_ID.values()).filter((u) => u.role === 'admin' && u.status === 'active').length;
    if (activeAdmins <= 1) return { ok: false, status: 400, error: 'Không thể xóa Super Admin cuối cùng!' };
  }
  revokeUserTokens(userId, { allDevices: true });
  USERS_BY_ID.delete(userId);
  reindexUsers();
  persistState();
  return { ok: true, deleted: true };
}

export function adminListSessions({ userId = '', status = 'active' } = {}) {
  pruneExpiredSessions();
  const now = new Date().toISOString();
  const list = Array.from(SESSIONS_BY_ID.values())
    .filter((s) => {
      if (userId && s.userId !== userId) return false;
      const isAct = !s.revokedAt && s.expiresAt > now;
      if (status === 'active' && !isAct) return false;
      if (status === 'revoked' && isAct) return false;
      return true;
    })
    .sort((a, b) => String(b.lastSeenAt).localeCompare(String(a.lastSeenAt)));
  return { ok: true, total: list.length, sessions: list.map((s) => formatSession(s, { includeFullIp: true })) };
}

export function adminRevokeSession(sessionId, actor = 'Admin') {
  const s = SESSIONS_BY_ID.get(sessionId);
  if (!s) return { ok: false, status: 404, error: 'Không tìm thấy phiên thiết bị.' };
  s.revokedAt = new Date().toISOString();
  s.revokedBy = actor;
  s.revokeReason = 'revoked_by_admin';
  recordLoginEvent({ userId: s.userId, eventType: 'SESSION_REVOKED', success: true, reason: `Admin ${actor} thu hồi thiết bị "${s.deviceName}"`, sessionId });
  persistState();
  return { ok: true, revoked: true, sessionId };
}

export function adminGetLoginHistory({ userId = '', limit = 300 } = {}) {
  const items = (userId ? LOGIN_HISTORY.filter((h) => h.userId === userId) : LOGIN_HISTORY).slice(0, Math.min(2000, Number(limit) || 300));
  return { ok: true, total: items.length, items };
}

export function generateAuthToken(payload, ttlSeconds = SESSION_TTL_SEC) {
  const nowSec = Math.floor(Date.now() / 1000);
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(
    JSON.stringify({
      ...payload,
      sub: payload.sub || payload.id,
      iat: nowSec,
      exp: nowSec + ttlSeconds
    })
  ).toString('base64url');
  const signature = crypto
    .createHmac('sha256', getJwtSecret())
    .update(`${header}.${body}`)
    .digest('base64url');
  return `${header}.${body}.${signature}`;
}

export function verifyAuthToken(token) {
  if (!token || typeof token !== 'string') return null;
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [headerB64, bodyB64, signature] = parts;
    const header = JSON.parse(Buffer.from(headerB64, 'base64url').toString('utf8'));
    if (header?.alg !== 'HS256') return null;
    const expectedSig = crypto
      .createHmac('sha256', getJwtSecret())
      .update(`${headerB64}.${bodyB64}`)
      .digest('base64url');
    const sigBuf = Buffer.from(signature, 'utf8');
    const expBuf = Buffer.from(expectedSig, 'utf8');
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;

    const payload = JSON.parse(Buffer.from(bodyB64, 'base64url').toString('utf8'));
    if (typeof payload.exp !== 'number') return null;
    const expMs = payload.exp > 1e12 ? payload.exp : payload.exp * 1000;
    if (Date.now() > expMs) return null;

    const userId = payload.id || payload.sub;
    const storedUser = findUserById(userId);
    const nowIso = new Date().toISOString();
    if (!storedUser || storedUser.status !== 'active') return null;
    if (storedUser.expiresAt && storedUser.expiresAt <= nowIso) return null;
    if (storedUser.lockedUntil && storedUser.lockedUntil > nowIso) return null;
    const expectedTv = storedUser.tokenVersion || 1;
    const tokenTv = typeof payload.tv === 'number' ? payload.tv : 1;
    if (tokenTv !== expectedTv) return null;

    if (!payload.sid || typeof payload.sid !== 'string') return null;
    const session = SESSIONS_BY_ID.get(payload.sid);
    if (!session || session.userId !== userId || session.revokedAt || session.expiresAt <= nowIso) return null;

    return {
      ...payload,
      ...toPublicUser(storedUser, false),
      id: userId,
      sub: userId,
      currentSessionId: session.id,
      currentDeviceId: session.deviceId
    };
  } catch {
    return null;
  }
}
