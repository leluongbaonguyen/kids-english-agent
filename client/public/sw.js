/**
 * SERVICE WORKER FOR NATIVE iPHONE PWA & DAILY PLANNER RICH NOTIFICATIONS (V12.0)
 * Uses real PNG app icons (required by iOS Safari 16.4+ PWA) & deep-links directly to #/ke-hoach-ngay
 */

const CACHE_NAME = 'kids-academy-v12-pwa';

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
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

// 1. Background Web Push Handler (works on iPhone PWA Standalone & Desktop even when app is force-closed!)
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

// 2. Foreground/Active Client Bridge (reliable native OS banner on iPhone PWA & Desktop)
self.addEventListener('message', (event) => {
  const payload = event.data;
  if (!payload || payload.type !== 'SHOW_PLANNER_NOTIFICATION') return;
  const title = payload.title || '🔔 Chuông Nhắc Hằng Ngày';
  event.waitUntil(
    self.registration.showNotification(title, buildRichNotificationOptions(payload))
  );
});

// 3. Notification Tap Handler (focuses open PWA or launches straight to Daily Planner)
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
