/**
 * webPushEngine.js — Zero-Dependency Pure WebCrypto Web Push Sender for Cloudflare Workers (V20.0 Hardened)
 *
 * Implements:
 * - RFC 8292 (VAPID ES256 JWT Authentication for Apple Push web.push.apple.com & Google FCM)
 * - RFC 8291 + RFC 8188 (ECDH P-256 + HKDF-SHA256 + AES-128-GCM `aes128gcm` payload encryption)
 * - Strict SSRF host allowlist, payload byte-size bounds, and bounded fetch timeouts
 */

const TEXT_ENCODER = new TextEncoder();
const MAX_AES128GCM_PLAINTEXT_BYTES = 3990; // Safely fits within single 4096-byte RFC 8188 record
const PUSH_FETCH_TIMEOUT_MS = 8000;

const ALLOWED_PUSH_HOST_SUFFIXES = [
  'fcm.googleapis.com',
  'android.googleapis.com',
  'web.push.apple.com',
  '.push.apple.com',
  'updates.push.services.mozilla.com',
  '.push.services.mozilla.com',
  '.notify.windows.com',
  '.wns.windows.com',
  '.push.samsungosp.com'
];

export function isAllowedPushEndpoint(endpoint) {
  try {
    const parsed = new URL(String(endpoint || '').trim());
    if (parsed.protocol !== 'https:') return false;
    if (parsed.username || parsed.password) return false;
    const host = parsed.hostname.toLowerCase();
    if (!host || host === 'localhost' || host.endsWith('.local') || /^\d+\.\d+\.\d+\.\d+$/.test(host) || host.includes(':')) {
      return false;
    }
    return ALLOWED_PUSH_HOST_SUFFIXES.some((suffix) =>
      suffix.startsWith('.') ? host.endsWith(suffix) : host === suffix
    );
  } catch {
    return false;
  }
}

export function bytesToBase64Url(bytes) {
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let binary = '';
  for (let i = 0; i < arr.length; i++) {
    binary += String.fromCharCode(arr[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

export function base64UrlToBytes(str) {
  const clean = String(str || '').replace(/-/g, '+').replace(/_/g, '/');
  const padded = clean + '='.repeat((4 - (clean.length % 4)) % 4);
  const binary = atob(padded);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

function concatBytes(...arrays) {
  const total = arrays.reduce((sum, a) => sum + a.length, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const a of arrays) {
    out.set(a, offset);
    offset += a.length;
  }
  return out;
}

export async function generateVapidKeys() {
  const keyPair = await crypto.subtle.generateKey(
    { name: 'ECDSA', namedCurve: 'P-256' },
    true,
    ['sign', 'verify']
  );
  const privateJwk = await crypto.subtle.exportKey('jwk', keyPair.privateKey);
  const publicRaw = new Uint8Array(await crypto.subtle.exportKey('raw', keyPair.publicKey));
  return {
    publicKey: bytesToBase64Url(publicRaw),
    privateJwk
  };
}

async function buildVapidAuthHeader(endpoint, vapidKeys, subject = 'mailto:admin@kidsacademy.edu.vn') {
  const origin = new URL(endpoint).origin;
  const headerB64 = bytesToBase64Url(TEXT_ENCODER.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const payloadB64 = bytesToBase64Url(
    TEXT_ENCODER.encode(
      JSON.stringify({
        aud: origin,
        exp: Math.floor(Date.now() / 1000) + 12 * 3600,
        sub: subject
      })
    )
  );
  const unsignedToken = `${headerB64}.${payloadB64}`;

  const signingKey = await crypto.subtle.importKey(
    'jwk',
    vapidKeys.privateJwk,
    { name: 'ECDSA', namedCurve: 'P-256' },
    false,
    ['sign']
  );

  const sigBuf = await crypto.subtle.sign(
    { name: 'ECDSA', hash: 'SHA-256' },
    signingKey,
    TEXT_ENCODER.encode(unsignedToken)
  );

  const jwt = `${unsignedToken}.${bytesToBase64Url(new Uint8Array(sigBuf))}`;
  return `vapid t=${jwt}, k=${vapidKeys.publicKey}`;
}

function encodeBoundedPayload(payloadObj) {
  const rawStr = typeof payloadObj === 'string' ? payloadObj : JSON.stringify(payloadObj || {});
  let encoded = TEXT_ENCODER.encode(rawStr);
  if (encoded.length <= MAX_AES128GCM_PLAINTEXT_BYTES) return encoded;

  if (payloadObj && typeof payloadObj === 'object') {
    const trimmed = {
      ...payloadObj,
      title: String(payloadObj.title || '').slice(0, 120),
      body: String(payloadObj.body || '').slice(0, 320)
    };
    encoded = TEXT_ENCODER.encode(JSON.stringify(trimmed));
    if (encoded.length <= MAX_AES128GCM_PLAINTEXT_BYTES) return encoded;

    // Still oversized (e.g. large extra fields): emit minimal valid JSON payload without slicing mid-UTF8/JSON
    let bodyLimit = 280;
    const safeTitle = String(payloadObj.title || 'Kids Academy').slice(0, 96);
    const safeUrl = typeof payloadObj.url === 'string' ? payloadObj.url.slice(0, 160) : '/';
    const safeTag = typeof payloadObj.tag === 'string' ? payloadObj.tag.slice(0, 64) : 'kids-academy';
    while (bodyLimit >= 0) {
      const minimal = JSON.stringify({
        title: safeTitle,
        body: String(payloadObj.body || '').slice(0, bodyLimit),
        url: safeUrl,
        tag: safeTag
      });
      const bytes = TEXT_ENCODER.encode(minimal);
      if (bytes.length <= MAX_AES128GCM_PLAINTEXT_BYTES) return bytes;
      bodyLimit -= 40;
    }
  }
  return TEXT_ENCODER.encode(JSON.stringify({ title: 'Kids Academy', body: String(rawStr || '').slice(0, 200) }));
}

export async function encryptWebPushPayload(payloadObj, p256dhB64, authB64) {
  const uaPublicBytes = base64UrlToBytes(p256dhB64);
  const authSecretBytes = base64UrlToBytes(authB64);
  if (uaPublicBytes.length !== 65) {
    throw new Error(`Invalid p256dh length: ${uaPublicBytes.length}`);
  }
  if (authSecretBytes.length < 16) {
    throw new Error(`Invalid auth secret length: ${authSecretBytes.length}`);
  }

  const asKeyPair = await crypto.subtle.generateKey(
    { name: 'ECDH', namedCurve: 'P-256' },
    true,
    ['deriveBits']
  );
  const asPublicBytes = new Uint8Array(await crypto.subtle.exportKey('raw', asKeyPair.publicKey));

  const uaPublicKey = await crypto.subtle.importKey(
    'raw',
    uaPublicBytes,
    { name: 'ECDH', namedCurve: 'P-256' },
    false,
    []
  );
  const ecdhSecret = new Uint8Array(
    await crypto.subtle.deriveBits({ name: 'ECDH', public: uaPublicKey }, asKeyPair.privateKey, 256)
  );

  const ecdhHkdfKey = await crypto.subtle.importKey('raw', ecdhSecret, 'HKDF', false, ['deriveBits']);
  const keyInfo = concatBytes(TEXT_ENCODER.encode('WebPush: info\0'), uaPublicBytes, asPublicBytes);
  const ikm = new Uint8Array(
    await crypto.subtle.deriveBits(
      { name: 'HKDF', hash: 'SHA-256', salt: authSecretBytes, info: keyInfo },
      ecdhHkdfKey,
      256
    )
  );

  const salt = crypto.getRandomValues(new Uint8Array(16));
  const ikmHkdfKey = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);

  const cekBytes = new Uint8Array(
    await crypto.subtle.deriveBits(
      {
        name: 'HKDF',
        hash: 'SHA-256',
        salt,
        info: TEXT_ENCODER.encode('Content-Encoding: aes128gcm\0')
      },
      ikmHkdfKey,
      128
    )
  );

  const nonceBytes = new Uint8Array(
    await crypto.subtle.deriveBits(
      {
        name: 'HKDF',
        hash: 'SHA-256',
        salt,
        info: TEXT_ENCODER.encode('Content-Encoding: nonce\0')
      },
      ikmHkdfKey,
      96
    )
  );

  const plaintext = encodeBoundedPayload(payloadObj);
  const record = concatBytes(plaintext, new Uint8Array([0x02]));

  const aesKey = await crypto.subtle.importKey('raw', cekBytes, { name: 'AES-GCM' }, false, ['encrypt']);
  const ciphertext = new Uint8Array(
    await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonceBytes }, aesKey, record)
  );

  const header = new Uint8Array(16 + 4 + 1 + 65);
  header.set(salt, 0);
  new DataView(header.buffer).setUint32(16, 4096, false);
  header[20] = 65;
  header.set(asPublicBytes, 21);

  return concatBytes(header, ciphertext);
}

/**
 * Send an encrypted Web Push notification to Apple APNs / FCM / Mozilla Push.
 * Never throws uncaught exceptions — always returns a structured delivery result.
 */
export async function sendWebPushNotification(subscription, payloadObj, vapidKeys) {
  const endpoint = String(subscription?.endpoint || '').trim();
  const p256dh = subscription?.keys?.p256dh;
  const auth = subscription?.keys?.auth;

  if (!isAllowedPushEndpoint(endpoint)) {
    return { ok: false, status: 0, expired: false, error: 'Push endpoint không thuộc danh sách nhà cung cấp Web Push hợp lệ (APNs/FCM/Mozilla/WNS).' };
  }
  if (!p256dh || !auth) {
    return { ok: false, status: 0, expired: false, error: 'Subscription thiếu khóa mã hóa p256dh/auth' };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), PUSH_FETCH_TIMEOUT_MS);
  try {
    const [authHeader, encryptedBody] = await Promise.all([
      buildVapidAuthHeader(endpoint, vapidKeys),
      encryptWebPushPayload(payloadObj, p256dh, auth)
    ]);

    const res = await fetch(endpoint, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        Authorization: authHeader,
        'Content-Encoding': 'aes128gcm',
        'Content-Type': 'application/octet-stream',
        TTL: '86400',
        Urgency: 'high'
      },
      body: encryptedBody
    });

    if (res.ok || res.status === 201 || res.status === 202) {
      return { ok: true, status: res.status, expired: false };
    }

    const errText = await res.text().catch(() => '');
    return {
      ok: false,
      status: res.status,
      expired: res.status === 404 || res.status === 410,
      error: `Push endpoint HTTP ${res.status}: ${errText.slice(0, 180)}`
    };
  } catch (err) {
    const isAbort = err?.name === 'AbortError';
    return {
      ok: false,
      status: 0,
      expired: false,
      error: isAbort ? 'Push endpoint timeout (>8s)' : String(err?.message || 'Push delivery error')
    };
  } finally {
    clearTimeout(timeoutId);
  }
}
