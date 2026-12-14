import crypto from 'crypto';

const EPHEMERAL_DEV_SECRET = crypto.randomBytes(32).toString('hex');

function getJwtSecret() {
  const configured = (process.env.JWT_SECRET || '').trim();
  if (configured.length >= 16) return configured;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('SECURITY_FATAL: JWT_SECRET (>= 16 chars) must be configured in production.');
  }
  return configured || EPHEMERAL_DEV_SECRET;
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

  // Legacy SHA-256 verification with automatic upgrade signal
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

const ADMIN_SEED_PASSWORD = process.env.ADMIN_BOOTSTRAP_PASSWORD || 'admin123';
const STUDENT_SEED_PASSWORD = process.env.STUDENT_BOOTSTRAP_PASSWORD || 'minhanh123';
const PARENT_SEED_PASSWORD = process.env.PARENT_BOOTSTRAP_PASSWORD || 'parent123';

const adminRecord = {
  id: 'ba_bao_nguyen',
  username: 'bao_nguyen',
  email: 'baonguyen@kidsenglish.edu.vn',
  name: 'Ba Bảo Nguyên',
  role: 'admin',
  avatar: '👨‍💼',
  level: 'L6',
  stars: 999,
  permissions: ['*'],
  tokenVersion: 1,
  passwordHash: hashPassword(ADMIN_SEED_PASSWORD)
};

const studentRecord = {
  id: 'minh_anh',
  username: 'minh_anh',
  email: 'minhanh@kidsenglish.edu.vn',
  name: 'Bé Nguyễn Ngọc Minh Anh',
  role: 'student',
  avatar: '👧',
  level: 'L1',
  stars: 120,
  permissions: ['LEARN', 'QUIZ', 'PET'],
  tokenVersion: 1,
  passwordHash: hashPassword(STUDENT_SEED_PASSWORD)
};

const parentRecord = {
  id: 'parent_user',
  username: 'parent',
  email: 'parent@kidsenglish.edu.vn',
  name: 'Phụ Huynh Học Viên',
  role: 'parent',
  avatar: '👨‍👩‍👧',
  level: 'L1',
  stars: 0,
  permissions: ['VIEW_REPORTS', 'GRADE_HW'],
  tokenVersion: 1,
  passwordHash: hashPassword(PARENT_SEED_PASSWORD)
};

export const SYSTEM_USERS = {
  'baonguyen@kidsenglish.edu.vn': adminRecord,
  'bao_nguyen': adminRecord,
  'admin': adminRecord,
  'minhanh@kidsenglish.edu.vn': studentRecord,
  'minh_anh': studentRecord,
  'parent@kidsenglish.edu.vn': parentRecord,
  'parent': parentRecord,
  'parent_user': parentRecord
};

const USERS_BY_ID = new Map([
  [adminRecord.id, adminRecord],
  [studentRecord.id, studentRecord],
  [parentRecord.id, parentRecord]
]);

function toPublicUser(user) {
  return {
    id: user.id,
    username: user.username || user.id,
    email: user.email,
    name: user.name,
    displayName: user.name,
    role: user.role,
    avatar: user.avatar || '👧',
    level: user.level || 'L1',
    stars: Number(user.stars || 0),
    permissions: Array.isArray(user.permissions) ? user.permissions : ['LEARN', 'QUIZ']
  };
}

export function findUserById(userId) {
  return USERS_BY_ID.get(String(userId || '')) || null;
}

export function authenticateUser(emailOrUsername, password) {
  const cleanInput = String(emailOrUsername || '').toLowerCase().trim();
  const cleanPassword = String(password || '');

  if (!cleanInput) {
    return { success: false, error: 'Vui lòng nhập Email hoặc Tên đăng nhập!' };
  }
  if (!cleanPassword) {
    return { success: false, error: 'Vui lòng nhập mật khẩu!' };
  }

  const user = SYSTEM_USERS[cleanInput];
  if (!user) {
    return { success: false, error: 'Tài khoản hoặc mật khẩu không chính xác.' };
  }

  const check = verifyPassword(cleanPassword, user.passwordHash);
  if (!check.valid) {
    return { success: false, error: 'Tài khoản hoặc mật khẩu không chính xác.' };
  }

  if (check.needsRehash) {
    user.passwordHash = hashPassword(cleanPassword);
  }

  const token = generateAuthToken({
    id: user.id,
    sub: user.id,
    username: user.username || user.id,
    role: user.role,
    email: user.email,
    tv: user.tokenVersion || 1
  });

  return {
    success: true,
    user: toPublicUser(user),
    token
  };
}

export function registerUser({ name, username, email, password, role = 'student' } = {}) {
  const rawIdentifier = String(username || email || '').toLowerCase().trim();
  const cleanEmail = String(email || (rawIdentifier.includes('@') ? rawIdentifier : `${rawIdentifier}@kidsenglish.edu.vn`)).toLowerCase().trim();
  const cleanUsername = String(username || rawIdentifier.split('@')[0] || '').toLowerCase().trim().replace(/[^a-z0-9._-]/g, '');
  const cleanPassword = String(password || '');
  const cleanName = String(name || cleanUsername || 'Học Viên Mới').trim().slice(0, 80);

  if (!cleanUsername || cleanUsername.length < 3) {
    return { success: false, error: 'Tên tài khoản phải có ít nhất 3 ký tự hợp lệ.' };
  }
  if (cleanPassword.length < 6) {
    return { success: false, error: 'Mật khẩu phải có ít nhất 6 ký tự.' };
  }
  if (String(role).toLowerCase() === 'admin') {
    return { success: false, error: 'Không được phép tự đăng ký tài khoản Quản Trị Viên.' };
  }
  if (SYSTEM_USERS[cleanUsername] || SYSTEM_USERS[cleanEmail]) {
    return { success: false, error: 'Tên tài khoản hoặc Email đã tồn tại trong hệ thống.' };
  }

  const safeRole = String(role).toLowerCase() === 'parent' ? 'parent' : 'student';
  const newUser = {
    id: `user_${crypto.randomBytes(6).toString('hex')}`,
    username: cleanUsername,
    email: cleanEmail,
    name: cleanName,
    role: safeRole,
    avatar: safeRole === 'parent' ? '👨‍👩‍👧' : '👧',
    level: 'L1',
    stars: 100,
    permissions: safeRole === 'parent' ? ['VIEW_REPORTS', 'GRADE_HW'] : ['LEARN', 'QUIZ', 'PET'],
    tokenVersion: 1,
    passwordHash: hashPassword(cleanPassword)
  };

  SYSTEM_USERS[cleanUsername] = newUser;
  SYSTEM_USERS[cleanEmail] = newUser;
  USERS_BY_ID.set(newUser.id, newUser);

  const token = generateAuthToken({
    id: newUser.id,
    sub: newUser.id,
    username: newUser.username,
    role: newUser.role,
    email: newUser.email,
    tv: newUser.tokenVersion
  });

  return {
    success: true,
    user: toPublicUser(newUser),
    token
  };
}

export function changeUserPassword(userId, currentPassword, newPassword) {
  const user = findUserById(userId);
  if (!user) {
    return { success: false, error: 'Không tìm thấy tài khoản.' };
  }
  const cleanNew = String(newPassword || '');
  if (cleanNew.length < 6) {
    return { success: false, error: 'Mật khẩu mới phải có ít nhất 6 ký tự.' };
  }
  const check = verifyPassword(String(currentPassword || ''), user.passwordHash);
  if (!check.valid) {
    return { success: false, error: 'Mật khẩu hiện tại không chính xác.' };
  }
  user.passwordHash = hashPassword(cleanNew);
  user.tokenVersion = (user.tokenVersion || 1) + 1;

  const token = generateAuthToken({
    id: user.id,
    sub: user.id,
    username: user.username || user.id,
    role: user.role,
    email: user.email,
    tv: user.tokenVersion
  });

  return { success: true, token, user: toPublicUser(user) };
}

export function revokeUserTokens(userId) {
  const user = findUserById(userId);
  if (!user) return false;
  user.tokenVersion = (user.tokenVersion || 1) + 1;
  return true;
}

export function generateAuthToken(payload, ttlSeconds = 7 * 24 * 3600) {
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
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }

    const payload = JSON.parse(Buffer.from(bodyB64, 'base64url').toString('utf8'));
    if (typeof payload.exp !== 'number') return null;
    // Support both RFC 7519 seconds and legacy ms timestamps
    const expMs = payload.exp > 1e12 ? payload.exp : payload.exp * 1000;
    if (Date.now() > expMs) return null;

    const userId = payload.id || payload.sub;
    const storedUser = findUserById(userId);
    // Fail-closed: reject tokens belonging to deleted/unknown accounts or revoked token versions
    if (!storedUser) return null;
    const expectedTv = storedUser.tokenVersion || 1;
    const tokenTv = typeof payload.tv === 'number' ? payload.tv : 1;
    if (tokenTv !== expectedTv) {
      return null;
    }

    return {
      ...payload,
      ...toPublicUser(storedUser),
      id: userId,
      sub: userId
    };
  } catch {
    return null;
  }
}
