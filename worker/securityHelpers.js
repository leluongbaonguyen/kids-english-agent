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
