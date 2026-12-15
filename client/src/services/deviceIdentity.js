/**
 * deviceIdentity.js — Persistent Device Identity, JWT Guard & Safe Login Remember Helpers
 * NEVER stores plaintext passwords, PINs, or legacy credential caches.
 */

export const DEVICE_ID_KEY = 'kids_device_id_v1';
export const REMEMBERED_LOGIN_KEY = 'kids_remembered_login_v1';
export const LEGACY_INSECURE_KEYS = ['kids_registered_users_v1', 'kids_admin_password'];
export const SESSION_REVOKED_EVENT = 'kids-session-revoked';

function hasWindow() {
  return typeof window !== 'undefined';
}

export function isRealJwtToken(token) {
  if (!token || typeof token !== 'string') return false;
  const trimmed = token.trim();
  if (!trimmed || trimmed.startsWith('token_v6_')) return false;
  const parts = trimmed.split('.');
  return parts.length === 3 && parts[0].length > 8 && parts[1].length > 8 && parts[2].length > 8;
}

export function purgeLegacyPlaintextSecrets() {
  if (!hasWindow()) return;
  try {
    for (const k of LEGACY_INSECURE_KEYS) {
      if (window.localStorage.getItem(k) !== null) {
        window.localStorage.removeItem(k);
      }
    }
    const token = window.localStorage.getItem('v5_auth_token') || '';
    if (token && !isRealJwtToken(token)) {
      window.localStorage.removeItem('v5_auth_token');
      window.localStorage.removeItem('kids_authenticated');
      window.localStorage.removeItem('v5_user_info');
    }
  } catch {}
}

export function getOrCreateDeviceId() {
  if (!hasWindow()) return 'ssr_device';
  try {
    const existing = String(window.localStorage.getItem(DEVICE_ID_KEY) || '').trim();
    if (existing.length >= 12 && /^[a-zA-Z0-9_.:-]+$/.test(existing)) {
      return existing;
    }
    const fresh = (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function')
      ? `dev_${crypto.randomUUID().replace(/-/g, '')}`
      : `dev_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
    window.localStorage.setItem(DEVICE_ID_KEY, fresh);
    return fresh;
  } catch {
    return `dev_ephem_${Date.now().toString(36)}`;
  }
}

export function getDeviceProfile() {
  const deviceId = getOrCreateDeviceId();
  if (typeof navigator === 'undefined') {
    return { deviceId, deviceName: 'Thiết bị Web', browser: 'Web', os: 'Unknown', deviceType: 'desktop' };
  }
  const ua = navigator.userAgent || '';
  const isStandalone = hasWindow() && (
    window.matchMedia?.('(display-mode: standalone)')?.matches ||
    window.navigator?.standalone === true
  );

  let browser = 'Trình duyệt Web';
  if (/coc_coc_browser/i.test(ua)) browser = 'Cốc Cốc';
  else if (/EdgA?|Edge/i.test(ua)) browser = 'Microsoft Edge';
  else if (/OPR|Opera/i.test(ua)) browser = 'Opera';
  else if (/Firefox|FxiOS/i.test(ua)) browser = 'Firefox';
  else if (/CriOS|Chrome/i.test(ua)) browser = 'Chrome';
  else if (/Safari/i.test(ua)) browser = 'Safari';

  let os = 'Không rõ HĐH';
  let deviceType = 'desktop';
  if (/iPhone/i.test(ua)) { os = 'iPhone'; deviceType = 'mobile'; }
  else if (/iPad/i.test(ua)) { os = 'iPad'; deviceType = 'tablet'; }
  else if (/Android/i.test(ua)) {
    os = 'Android';
    deviceType = /Mobile/i.test(ua) ? 'mobile' : 'tablet';
  } else if (/Windows/i.test(ua)) { os = 'Windows'; }
  else if (/Mac OS X|Macintosh/i.test(ua)) { os = 'macOS'; }
  else if (/Linux/i.test(ua)) { os = 'Linux'; }

  const suffix = isStandalone ? ' (App PWA)' : '';
  return {
    deviceId,
    deviceName: `${browser} trên ${os}${suffix}`,
    browser,
    os,
    deviceType
  };
}

export function getDeviceHeaders() {
  const profile = getDeviceProfile();
  return {
    'X-Device-Id': profile.deviceId,
    'X-Device-Name': encodeURIComponent(profile.deviceName)
  };
}

/**
 * Stores ONLY the non-sensitive username/email identifier (NEVER password).
 */
export function getRememberedLogin() {
  if (!hasWindow()) return '';
  try {
    return String(window.localStorage.getItem(REMEMBERED_LOGIN_KEY) || '').trim();
  } catch {
    return '';
  }
}

export function setRememberedLogin(identifier, remember = true) {
  if (!hasWindow()) return;
  try {
    const clean = String(identifier || '').trim();
    if (remember && clean) {
      window.localStorage.setItem(REMEMBERED_LOGIN_KEY, clean);
    } else {
      window.localStorage.removeItem(REMEMBERED_LOGIN_KEY);
    }
  } catch {}
}

export function emitSessionRevoked(reason = 'Phiên đăng nhập đã hết hạn hoặc bị thu hồi.') {
  if (!hasWindow()) return;
  try {
    window.dispatchEvent(new CustomEvent(SESSION_REVOKED_EVENT, { detail: { reason } }));
  } catch {}
}

export function evaluatePasswordStrength(password = '') {
  const pw = String(password || '');
  if (!pw) return { score: 0, label: 'Chưa nhập', color: 'bg-slate-700', textColor: 'text-slate-400' };
  let score = 0;
  if (pw.length >= 6) score += 1;
  if (pw.length >= 8) score += 1;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score += 1;
  if (/\d/.test(pw)) score += 1;
  if (/[^a-zA-Z0-9]/.test(pw)) score += 1;
  if (score <= 1) return { score: 1, label: 'Yếu (nên ≥ 8 ký tự)', color: 'bg-rose-500', textColor: 'text-rose-300' };
  if (score === 2) return { score: 2, label: 'Trung bình', color: 'bg-amber-500', textColor: 'text-amber-300' };
  if (score === 3) return { score: 3, label: 'Khá tốt', color: 'bg-cyan-400', textColor: 'text-cyan-200' };
  return { score: 4, label: 'Rất mạnh', color: 'bg-emerald-400', textColor: 'text-emerald-300' };
}
