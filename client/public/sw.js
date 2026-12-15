/**
 * SERVICE WORKER FOR OFFLINE-FIRST PWA & NATIVE PUSH NOTIFICATIONS (V20.0)
 * - Precaches app shell + icons + offline fallback & purges stale version caches on activate
 * - Cache-first for immutable Vite hashed `/assets/*` bundles & icons
 * - Network-first with cached SPA `index.html` fallback for navigation (true offline learning!)
 * - Real iOS 16.4+ / Android / Desktop Web Push & deep-link click routing
 */

const CACHE_VERSION = 'v21';
const STATIC_CACHE = `kids-academy-static-${CACHE_VERSION}`;
const RUNTIME_CACHE = `kids-academy-runtime-${CACHE_VERSION}`;
const OFFLINE_URL = '/offline.html';

const PRECACHE_URLS = [
  OFFLINE_URL,
  '/icons/icon-192.png',
  '/icons/icon-96.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => Promise.allSettled(PRECACHE_URLS.map((u) => cache.add(u))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k !== STATIC_CACHE && k !== RUNTIME_CACHE)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (
    url.pathname.startsWith('/api/') ||
    url.pathname.startsWith('/ws/') ||
    url.pathname === '/sw.js' ||
    url.pathname === '/build-meta.json' ||
    url.pathname === '/manifest.json'
  ) {
    return;
  }

  // 1. Navigation requests: Strict network-first (bypassing browser HTTP cache), offline fallback only on network error
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(new Request(req.url, { cache: 'no-store' }))
        .then((res) => {
          if (res && res.ok) {
            const clone = res.clone();
            caches.open(STATIC_CACHE).then((c) => c.put('/index.html', clone)).catch(() => {});
          }
          return res;
        })
        .catch(async () => {
          const cachedApp = (await caches.match('/index.html')) || (await caches.match('/'));
          if (cachedApp) return cachedApp;
          const cachedOffline = await caches.match(OFFLINE_URL);
          return cachedOffline || new Response('Offline — Không có kết nối Internet', { status: 503 });
        })
    );
    return;
  }

  // 2. Immutable hashed Vite bundles & static media/icons: Cache-first + background populate
  if (
    url.pathname.startsWith('/assets/') ||
    url.pathname.startsWith('/icons/') ||
    url.pathname.startsWith('/images/')
  ) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req).then((res) => {
          if (res && res.ok && res.status === 200) {
            const ct = (res.headers.get('content-type') || '').toLowerCase();
            if (!ct.includes('text/html')) {
              const clone = res.clone();
              caches.open(RUNTIME_CACHE).then((c) => c.put(req, clone)).catch(() => {});
            }
          }
          return res;
        });
      })
    );
  }
});

function buildRichNotificationOptions(data = {}) {
  const targetUrl = data.url || '/#/ke-hoach-ngay';
  return {
    body: data.body || 'Chuông báo siêu cute reng rồi nè! Bấm vào để xem chi tiết lịch trình hôm nay ✨',
    icon: '/icons/icon-192.png',
    badge: '/icons/icon-96.png',
    vibrate: [180, 90, 180, 90, 260],
    tag: data.tag || `kids-planner-${data.itemId || Date.now()}`,
    renotify: true,
    requireInteraction: true,
    silent: false,
    data: {
      url: targetUrl,
      itemId: data.itemId || null
    },
    actions: [
      { action: 'open', title: '✨ Mở Kế Hoạch' },
      { action: 'snooze', title: '⏰ Nhắc lại 5p' }
    ]
  };
}

self.addEventListener('push', (event) => {
  let data = {
    title: '🔔 Chuông Nhắc Hằng Ngày • Kids Academy',
    body: 'Đã đến lịch trình tiếp theo của bạn rồi!'
  };
  if (event.data) {
    try {
      data = { ...data, ...event.data.json() };
    } catch {
      data.body = event.data.text();
    }
  }
  event.waitUntil(
    Promise.all([
      self.registration.showNotification(data.title, buildRichNotificationOptions(data)),
      self.navigator?.setAppBadge ? self.navigator.setAppBadge(1).catch(() => {}) : Promise.resolve()
    ])
  );
});

self.addEventListener('message', (event) => {
  const payload = event.data;
  if (!payload) return;
  if (payload.type === 'SKIP_WAITING') {
    self.skipWaiting();
    return;
  }
  if (payload.type === 'PURGE_ALL_CACHES') {
    event.waitUntil(
      caches.keys().then((keys) => Promise.all(keys.map((k) => caches.delete(k))))
    );
    return;
  }
  if (payload.type !== 'SHOW_PLANNER_NOTIFICATION') return;
  const title = payload.title || '🔔 Chuông Nhắc Hằng Ngày';
  event.waitUntil(
    self.registration.showNotification(title, buildRichNotificationOptions(payload))
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const notifData = event.notification.data || {};
  const targetUrl = notifData.url || '/#/ke-hoach-ngay';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          client.focus();
          client.postMessage({
            type: event.action === 'snooze' ? 'PLANNER_SNOOZE_FROM_NOTIF' : 'PLANNER_OPEN_FROM_NOTIF',
            itemId: notifData.itemId,
            url: targetUrl
          });
          return client;
        }
      }
      return self.clients.openWindow(targetUrl);
    })
  );
});
