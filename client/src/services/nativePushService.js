/**
 * NATIVE IOS & WEB PUSH NOTIFICATION SERVICE (V20.0 Unified with Real Cloudflare VAPID)
 * Delegates Web Push subscription to dailyPlannerService (real ECDSA P-256 VAPID keys)
 * and uses real PNG app icons compatible with iOS Safari 16.4+ PWA.
 */
import { requestIphoneRichNotifications } from './dailyPlannerService.js';

export const NativePushService = {
  async registerServiceWorker() {
    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      try {
        return await navigator.serviceWorker.register('/sw.js');
      } catch (err) {
        console.warn('ServiceWorker registration failed:', err);
      }
    }
    return null;
  },

  async requestNotificationPermission() {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return { granted: false, reason: 'unsupported' };
    }
    try {
      const res = await requestIphoneRichNotifications();
      if (res?.ok || res?.granted) {
        this.sendLocalNotification(
          '🎉 Đã Bật Thông Báo Nhắc Học Kids Academy!',
          'Hệ thống sẽ tự động gửi thông báo hàng ngày để bé giữ chuỗi học tập ⭐'
        );
        return { granted: true, isRealWebPush: Boolean(res.isRealWebPush) };
      }
      return { granted: false, reason: res?.reason || 'denied' };
    } catch (e) {
      console.warn('Error requesting notification permission:', e);
      return { granted: false, reason: 'error' };
    }
  },

  sendLocalNotification(title, body) {
    if (typeof window === 'undefined' || !('Notification' in window) || Notification.permission !== 'granted') {
      return false;
    }

    const opts = {
      body,
      icon: '/icons/icon-192.png',
      badge: '/icons/icon-96.png',
      vibrate: [200, 100, 200],
      tag: 'kids-english-direct-alert',
      renotify: true
    };

    if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
      navigator.serviceWorker.ready
        .then((reg) => reg.showNotification(title, opts))
        .catch(() => {});
    } else {
      try {
        new Notification(title, opts);
      } catch {}
    }
    return true;
  },

  scheduleDailyReminders() {}
};
