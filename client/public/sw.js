/**
 * SERVICE WORKER FOR OFFLINE-FIRST PWA & NATIVE PUSH NOTIFICATIONS (V20.0)
 * - Precaches app shell + icons + offline fallback & purges stale version caches on activate
 * - Cache-first for immutable Vite hashed `/assets/*` bundles & icons
 * - Network-first with cached SPA `index.html` fallback for navigation (true offline learning!)
 * - Real iOS 16.4+ / Android / Desktop Web Push & deep-link click routing
 */

const CACHE_VERSION = 'v117';
const STATIC_CACHE = `kids-academy-static-${CACHE_VERSION}`;
const RUNTIME_CACHE = `kids-academy-runtime-${CACHE_VERSION}`;
const FONT_CACHE = `kids-academy-fonts-${CACHE_VERSION}`;
const OFFLINE_URL = '/offline.html';

const PRECACHE_URLS = [
  OFFLINE_URL,
  '/icons/icon-192.png',
  '/icons/icon-96.png',
  '/mascots/astral_moon_fox.webp'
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
            .filter((k) => k !== STATIC_CACHE && k !== RUNTIME_CACHE && k !== FONT_CACHE)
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

  // Cache native Vietnamese Google Fonts locally so fonts NEVER fall back to Segoe UI on flaky/offline connections
  if (url.origin === 'https://fonts.gstatic.com') {
    event.respondWith(
      caches.open(FONT_CACHE).then((cache) =>
        cache.match(req).then((cached) => {
          if (cached) return cached;
          return fetch(req).then((res) => {
            if (res && res.ok) cache.put(req, res.clone()).catch(() => {});
            return res;
          });
        })
      )
    );
    return;
  }
  if (url.origin === 'https://fonts.googleapis.com') {
    event.respondWith(
      caches.open(FONT_CACHE).then((cache) =>
        cache.match(req).then((cached) => {
          const networkFetch = fetch(req)
            .then((res) => {
              if (res && res.ok) cache.put(req, res.clone()).catch(() => {});
              return res;
            })
            .catch(() => cached);
          return cached || networkFetch;
        })
      )
    );
    return;
  }

  if (url.origin !== self.location.origin) return;
  if (
    url.pathname.startsWith('/api/') ||
    url.pathname.startsWith('/ws/') ||
    url.pathname.startsWith('/media/') ||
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

  // 2a. Remastered vocabulary icons: Stale-While-Revalidate so crisp v134+ icon updates always reach PWA users automatically!
  if (url.pathname.startsWith('/images/vocab_3d/')) {
    event.respondWith(
      caches.open(RUNTIME_CACHE).then((cache) =>
        cache.match(req).then((cached) => {
          const netFetch = fetch(req)
            .then((res) => {
              if (res && res.ok && res.status === 200) {
                const ct = (res.headers.get('content-type') || '').toLowerCase();
                if (!ct.includes('text/html')) cache.put(req, res.clone()).catch(() => {});
              }
              return res;
            })
            .catch(() => cached);
          return cached || netFetch;
        })
      )
    );
    return;
  }

  // 2b. Immutable hashed Vite bundles & static mascots/media/icons/audio: Cache-first + background populate
  if (
    url.pathname.startsWith('/assets/') ||
    url.pathname.startsWith('/mascots/') ||
    url.pathname.startsWith('/icons/') ||
    url.pathname.startsWith('/images/') ||
    url.pathname.startsWith('/audio/') ||
    url.pathname.startsWith('/sounds/')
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
  if (data.kind === 'study_clock') {
    const isLive = Boolean(data.liveProgress);
    return {
      body: data.body || 'Đồng Hồ Đếm Giờ Học Tập Siêu 3D đang chạy ngầm ổn định!',
      icon: '/icons/icon-192.png',
      badge: '/icons/icon-96.png',
      vibrate: isLive ? undefined : [320, 110, 320, 110, 480],
      tag: data.tag || (isLive ? 'kids-study-clock-live' : 'kids-study-clock-done'),
      renotify: !isLive,
      requireInteraction: !isLive,
      silent: isLive,
      data: {
        kind: 'study_clock',
        eventType: data.eventType || (isLive ? 'live' : 'completed'),
        url: data.url || '/#/trung-tam-hoc-tap?open_clock=1',
        title: data.title || ''
      },
      actions: isLive
        ? [
            { action: 'clock_toggle_pause', title: data.isPaused ? '▶️ Tiếp Tục' : '⏸️ Tạm Dừng' },
            { action: 'clock_open', title: '⏱️ Mở Đồng Hồ 3D' }
          ]
        : [
            { action: 'clock_next', title: '🚀 Phiên Kế Tiếp' },
            { action: 'clock_open', title: '⏱️ Mở Đồng Hồ 3D' }
          ]
    };
  }

  const targetUrl = data.url || '/#/ke-hoach-ngay';
  const isSilentStealth = Boolean(data.silent);
  const isStealthHidden = Boolean(data.stealthHidden || isSilentStealth);
  return {
    body: data.body || 'Nhắc nhở ẩn siêu chi tiết • Bấm "✅ Hoàn Thành" hoặc "📝 Mở Note" ngay nhé ✨',
    icon: '/icons/icon-192.png',
    badge: '/icons/icon-96.png',
    vibrate: isSilentStealth ? undefined : isStealthHidden ? [120, 70, 120] : [180, 90, 180, 90, 260],
    tag: data.tag || `kids-planner-${data.itemId || data.noteId || Date.now()}`,
    renotify: !isSilentStealth,
    requireInteraction: !isStealthHidden,
    silent: isSilentStealth,
    data: {
      kind: 'planner',
      url: targetUrl,
      markDoneUrl: data.markDoneUrl || '',
      itemId: data.itemId || null,
      noteId: data.noteId || null,
      dateStr: data.dateStr || '',
      title: data.title || ''
    },
    actions: [
      { action: 'mark_done', title: '✅ Hoàn Thành' },
      { action: 'snooze', title: '⏰ +5p' },
      { action: 'open_note', title: '📝 Mở Note' }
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
  if (payload.type === 'SHOW_STUDY_CLOCK_NOTIFICATION') {
    const title = payload.title || '⏱️ Đồng Hồ Học Tập 3D';
    event.waitUntil(
      self.registration.showNotification(
        title,
        buildRichNotificationOptions({ ...payload, kind: 'study_clock' })
      )
    );
    return;
  }
  if (payload.type === 'CLEAR_STUDY_CLOCK_NOTIFICATION') {
    event.waitUntil(
      self.registration
        .getNotifications({ tag: payload.tag || 'kids-study-clock-live' })
        .then((list) => list.forEach((n) => n.close()))
        .catch(() => {})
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
  const action = event.action || 'open';

  if (notifData.kind === 'study_clock') {
    const deepUrl = notifData.url || '/#/trung-tam-hoc-tap?open_clock=1';
    event.waitUntil(
      self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
        for (const client of clientList) {
          if ('focus' in client) {
            client.focus();
            client.postMessage({
              type: 'STUDY_CLOCK_ACTION_FROM_NOTIF',
              action,
              eventType: notifData.eventType || 'open',
              url: deepUrl
            });
            return client;
          }
        }
        return self.clients.openWindow(deepUrl);
      })
    );
    return;
  }

  const baseUrl = notifData.url || '/#/ke-hoach-ngay';
  const deepUrl =
    action === 'open_note'
      ? '/#/ke-hoach-ngay?tab=notes&quick_note=1'
      : action === 'mark_done' && notifData.markDoneUrl
        ? notifData.markDoneUrl
        : action === 'mark_done' && (notifData.itemId || notifData.noteId)
          ? `/#/ke-hoach-ngay?${notifData.noteId ? `mark_note=${encodeURIComponent(notifData.noteId)}` : `mark_done=${encodeURIComponent(notifData.itemId)}`}&date=${encodeURIComponent(notifData.dateStr || '')}&from=notif`
          : action === 'snooze' && notifData.itemId
            ? `/#/ke-hoach-ngay?snooze=${encodeURIComponent(notifData.itemId)}`
            : baseUrl;

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          client.focus();
          const msgType =
            action === 'open_note'
              ? 'OPEN_QUICK_NOTE_SHORTCUT'
              : action === 'mark_done'
                ? 'PLANNER_MARK_DONE_FROM_NOTIF'
                : action === 'snooze'
                  ? 'PLANNER_SNOOZE_FROM_NOTIF'
                  : 'PLANNER_OPEN_FROM_NOTIF';
          client.postMessage({
            type: msgType,
            itemId: notifData.itemId,
            noteId: notifData.noteId,
            dateStr: notifData.dateStr,
            title: notifData.title,
            url: deepUrl
          });
          return client;
        }
      }
      return self.clients.openWindow(deepUrl);
    })
  );
});
