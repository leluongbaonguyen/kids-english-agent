/**
 * webPushEngine.js — Zero-Dependency Pure WebCrypto Web Push Sender for Cloudflare Workers
 *
 * Implements:
 * - RFC 8292 (VAPID ES256 JWT Authentication for Apple Push web.push.apple.com & Google FCM)
 * - RFC 8291 + RFC 8188 (ECDH P-256 + HKDF-SHA256 + AES-128-GCM `aes128gcm` payload encryption)
 *
 * Allows iPhone PWA (iOS 16.4+) & Android/Desktop browsers to receive native Lock Screen
 * & Dynamic Island notifications even when the app is completely force-closed!
 */

const TEXT_ENCODER = new TextEncoder();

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

/**
 * Generate a persistent VAPID P-256 keypair (stored once in SystemAdminDO SQLite).
 */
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

/**
 * Create RFC 8292 VAPID Authorization header (`vapid t=<jwt>, k=<pubKey>`).
 */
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

  // WebCrypto ECDSA P-256 returns 64-byte IEEE P1363 (r || s), exact format required by JWS ES256
  const sigBuf = await crypto.subtle.sign(
    { name: 'ECDSA', hash: 'SHA-256' },
    signingKey,
    TEXT_ENCODER.encode(unsignedToken)
  );

  const jwt = `${unsignedToken}.${bytesToBase64Url(new Uint8Array(sigBuf))}`;
  return `vapid t=${jwt}, k=${vapidKeys.publicKey}`;
}

/**
 * Encrypt JSON payload per RFC 8291 (`aes128gcm`) using subscriber's p256dh & auth keys.
 */
export async function encryptWebPushPayload(payloadObj, p256dhB64, authB64) {
  const uaPublicBytes = base64UrlToBytes(p256dhB64);
  const authSecretBytes = base64UrlToBytes(authB64);
  if (uaPublicBytes.length !== 65) {
    throw new Error(`Invalid p256dh length: ${uaPublicBytes.length}`);
  }
  if (authSecretBytes.length < 16) {
    throw new Error(`Invalid auth secret length: ${authSecretBytes.length}`);
  }

  // 1. Ephemeral sender ECDH keypair
  const asKeyPair = await crypto.subtle.generateKey(
    { name: 'ECDH', namedCurve: 'P-256' },
    true,
    ['deriveBits']
  );
  const asPublicBytes = new Uint8Array(await crypto.subtle.exportKey('raw', asKeyPair.publicKey));

  // 2. Import subscriber public key & derive shared ECDH secret (32 bytes)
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

  // 3. RFC 8291 Section 3.3: IKM = HKDF(salt=auth_secret, ikm=ecdh_secret, info="WebPush: info\0" || ua_pub || as_pub, L=32)
  const ecdhHkdfKey = await crypto.subtle.importKey('raw', ecdhSecret, 'HKDF', false, ['deriveBits']);
  const keyInfo = concatBytes(TEXT_ENCODER.encode('WebPush: info\0'), uaPublicBytes, asPublicBytes);
  const ikm = new Uint8Array(
    await crypto.subtle.deriveBits(
      { name: 'HKDF', hash: 'SHA-256', salt: authSecretBytes, info: keyInfo },
      ecdhHkdfKey,
      256
    )
  );

  // 4. RFC 8188: Derive CEK (16 bytes) & NONCE (12 bytes) with random 16-byte salt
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

  // 5. Encrypt plaintext + 0x02 final-record delimiter using AES-128-GCM
  const plaintext = TEXT_ENCODER.encode(typeof payloadObj === 'string' ? payloadObj : JSON.stringify(payloadObj));
  const record = concatBytes(plaintext, new Uint8Array([0x02]));

  const aesKey = await crypto.subtle.importKey('raw', cekBytes, { name: 'AES-GCM' }, false, ['encrypt']);
  const ciphertext = new Uint8Array(
    await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonceBytes }, aesKey, record)
  );

  // 6. RFC 8188 Header: salt (16) || rs (4 BE uint32 = 4096) || idlen (1 = 65) || asPublic (65)
  const header = new Uint8Array(16 + 4 + 1 + 65);
  header.set(salt, 0);
  new DataView(header.buffer).setUint32(16, 4096, false);
  header[20] = 65;
  header.set(asPublicBytes, 21);

  return concatBytes(header, ciphertext);
}

/**
 * Send an encrypted Web Push notification to Apple APNs / FCM / Mozilla Push.
 */
export async function sendWebPushNotification(subscription, payloadObj, vapidKeys) {
  const endpoint = String(subscription?.endpoint || '').trim();
  const p256dh = subscription?.keys?.p256dh;
  const auth = subscription?.keys?.auth;

  if (!endpoint.startsWith('https://') || !p256dh || !auth) {
    return { ok: false, status: 0, expired: false, error: 'Subscription thiếu endpoint HTTPS hoặc khóa mã hóa p256dh/auth' };
  }

  const [authHeader, encryptedBody] = await Promise.all([
    buildVapidAuthHeader(endpoint, vapidKeys),
    encryptWebPushPayload(payloadObj, p256dh, auth)
  ]);

  const res = await fetch(endpoint, {
    method: 'POST',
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
}
