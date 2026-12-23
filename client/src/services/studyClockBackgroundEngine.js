/**
 * studyClockBackgroundEngine.js — All-Device Background Timer, Lock Screen Live Display,
 * OS Notification Bar, App Icon Badge, Screen Wake Lock & Cloudflare Web Push Engine.
 *
 * Designed for iPhone (iOS 16.4+ PWA / Safari), Android (Chrome / PWA), iPad, Windows & macOS:
 * 1. Cloudflare DO Server Schedule + VAPID Web Push (fires even when phone is locked or app closed!)
 * 2. MediaSession API + 0-KB in-memory silent WAV keep-alive (live Lock Screen countdown bar + Play/Pause)
 * 3. Persistent silent OS Notification Bar progress via Service Worker (`sw.js`)
 * 4. App Icon Badge (`navigator.setAppBadge(remainingMin)`) + Live Browser Tab Title (`document.title`)
 * 5. Screen Wake Lock (`navigator.wakeLock`) + 1-tap native `.ics` Alarm export
 */

import { getDeviceHeaders } from './deviceIdentity.js';
import { STUDY_SUBJECTS, computeDisplayClock } from './studyTimerService.js';

let originalDocTitle = null;
let silentAudioElem = null;
let silentBlobUrl = null;
let wakeLockSentinel = null;
let lastNotifPushAt = 0;
let lastBadgeVal = -1;
let lastMediaTitle = '';
let mediaHandlersBound = false;
let latestMediaPlayHandler = null;
let latestMediaPauseHandler = null;

function getAuthHeaders() {
  let token = '';
  try {
    token = localStorage.getItem('v5_auth_token') || '';
  } catch {}
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...getDeviceHeaders()
  };
}

export function detectStudyClockBackgroundEnv() {
  if (typeof window === 'undefined') {
    return {
      isIOS: false,
      isAndroid: false,
      isMobile: false,
      isStandalone: false,
      hasNotification: false,
      notificationPermission: 'default',
      hasServiceWorker: false,
      hasPushManager: false,
      hasMediaSession: false,
      hasWakeLock: false,
      hasAppBadge: false,
      deviceLabel: 'Web Device'
    };
  }
  const ua = navigator.userAgent || '';
  const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(ua);
  const isMobile = isIOS || isAndroid || window.innerWidth < 768;
  const isStandalone =
    window.navigator.standalone === true ||
    window.matchMedia?.('(display-mode: standalone)')?.matches === true;
  const hasNotification = 'Notification' in window;
  const notificationPermission = hasNotification ? window.Notification.permission : 'unsupported';
  const hasServiceWorker = 'serviceWorker' in navigator;
  const hasPushManager = 'PushManager' in window;
  const hasMediaSession = 'mediaSession' in navigator;
  const hasWakeLock = 'wakeLock' in navigator;
  const hasAppBadge = typeof navigator.setAppBadge === 'function';

  const deviceLabel = isIOS
    ? (isStandalone ? 'iPhone / iPad PWA (APNs)' : 'iPhone / iPad Safari')
    : isAndroid
      ? (isStandalone ? 'Android PWA (FCM)' : 'Android Chrome')
      : isStandalone
        ? 'Desktop PWA'
        : 'Desktop Browser';

  return {
    isIOS,
    isAndroid,
    isMobile,
    isStandalone,
    hasNotification,
    notificationPermission,
    hasServiceWorker,
    hasPushManager,
    hasMediaSession,
    hasWakeLock,
    hasAppBadge,
    deviceLabel
  };
}

function urlBase64ToUint8Array(base64String) {
  const clean = String(base64String || '').replace(/-/g, '+').replace(/_/g, '/');
  const padding = '='.repeat((4 - (clean.length % 4)) % 4);
  const raw = atob(clean + padding);
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i += 1) out[i] = raw.charCodeAt(i);
  return out;
}

export function buildProgressBarText(pct = 0, slots = 10) {
  const clamped = Math.max(0, Math.min(100, Math.round(Number(pct) || 0)));
  const filled = Math.round((clamped / 100) * slots);
  return `${'█'.repeat(filled)}${'░'.repeat(Math.max(0, slots - filled))} ${clamped}%`;
}

export function formatEndClockHHMM(endMs) {
  try {
    const d = new Date(endMs);
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  } catch {
    return '--:--';
  }
}

// ============================================================================
// 1. CLOUDFLARE SERVER BACKGROUND SCHEDULE & ALL-DEVICE WEB PUSH (APNs / FCM)
// ============================================================================

export async function enableStudyClockWebPush() {
  const env = detectStudyClockBackgroundEnv();
  if (env.isIOS && !env.isStandalone) {
    return {
      ok: false,
      needsHomeScreenInstall: true,
      message:
        'Trên iPhone/iPad: bấm nút Chia sẻ (⬆️) → "Thêm vào MH chính" rồi mở app từ Màn Hình Chính để bật Push chạy ngầm 24/7 (Apple yêu cầu chế độ PWA)!'
    };
  }
  if (!env.hasNotification) {
    return {
      ok: false,
      message: 'Trình duyệt hiện tại chưa hỗ trợ Web Notification API — bạn có thể dùng nút Lưu Lịch Hẹn Giờ Gốc (.ics)!'
    };
  }

  const permission = await window.Notification.requestPermission();
  if (permission !== 'granted') {
    return {
      ok: false,
      permission,
      message:
        permission === 'denied'
          ? 'Quyền thông báo đang bị chặn. Hãy vào Cài đặt thiết bị → Thông báo → bật cho Kids Academy.'
          : 'Bạn chưa đồng ý cấp quyền thông báo.'
    };
  }

  let isRealWebPush = false;
  let realWebPushCount = 0;
  try {
    if (env.hasServiceWorker) {
      await navigator.serviceWorker.register('/sw.js');
      const reg = await navigator.serviceWorker.ready;
      if (reg?.pushManager) {
        const keyRes = await fetch('/api/v1/push/vapid-public-key', { cache: 'no-store' });
        const keyData = keyRes.ok ? await keyRes.json().catch(() => null) : null;
        if (keyData?.ok && keyData?.publicKey) {
          const appServerKey = urlBase64ToUint8Array(keyData.publicKey);
          let sub = await reg.pushManager.getSubscription();
          if (sub) {
            const existingKey = sub.options?.applicationServerKey
              ? new Uint8Array(sub.options.applicationServerKey)
              : null;
            const mismatch =
              !existingKey ||
              existingKey.length !== appServerKey.length ||
              existingKey.some((b, i) => b !== appServerKey[i]);
            if (mismatch) {
              await sub.unsubscribe().catch(() => {});
              sub = null;
            }
          }
          if (!sub) {
            sub = await reg.pushManager.subscribe({
              userVisibleOnly: true,
              applicationServerKey: appServerKey
            });
          }
          const subJson = sub.toJSON();
          const saveRes = await fetch('/api/v1/study-timer/push/subscribe', {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify({
              endpoint: subJson.endpoint,
              keys: subJson.keys,
              tzOffsetMin: new Date().getTimezoneOffset(),
              deviceLabel: env.deviceLabel
            })
          });
          const saveData = saveRes.ok ? await saveRes.json().catch(() => null) : null;
          if (saveData?.ok) {
            isRealWebPush = Boolean(saveData.isRealWebPush);
            realWebPushCount = Number(saveData.realWebPushCount) || 0;
          }
        }
      }

      reg.active?.postMessage({
        type: 'SHOW_STUDY_CLOCK_NOTIFICATION',
        eventType: 'enabled',
        title: isRealWebPush
          ? '🔔 Đã Bật Đồng Hồ Chạy Ngầm 24/7 Trên Thiết Bị Này!'
          : '🔔 Đã Bật Thông Báo Đồng Hồ 3D!',
        body: isRealWebPush
          ? 'Kể cả khi khóa màn hình hoặc tắt hoàn toàn trình duyệt, điện thoại vẫn tự động báo hết giờ & đồng bộ mọi máy ✨'
          : 'Đồng hồ sẽ hiển thị thanh tiến độ đếm giờ trực tiếp trên thanh thông báo thiết bị ✨',
        url: '/#/trung-tam-hoc-tap?open_clock=1',
        tag: 'kids-study-clock-ready'
      });
    }
  } catch (err) {
    console.warn('StudyClock WebPush subscribe warning:', err);
  }

  return {
    ok: true,
    isRealWebPush,
    realWebPushCount,
    message: isRealWebPush
      ? `🎉 Đã kết nối Push chạy ngầm 24/7 thành công (${realWebPushCount} thiết bị)! Khóa màn hình hay tắt app vẫn báo hết giờ chuẩn từng giây!`
      : '✅ Đã bật thông báo trực tiếp trên thiết bị! (Đăng nhập trực tuyến để đồng bộ Push nền qua Cloudflare Edge).'
  };
}

export async function getStudyClockPushStatus() {
  try {
    const token = localStorage.getItem('v5_auth_token') || '';
    if (!token) return { ok: false, realWebPushCount: 0, devices: [], schedule: null };
    const res = await fetch('/api/v1/study-timer/push/status', {
      headers: getAuthHeaders(),
      cache: 'no-store'
    });
    if (!res.ok) return { ok: false, realWebPushCount: 0, devices: [], schedule: null };
    return await res.json();
  } catch {
    return { ok: false, realWebPushCount: 0, devices: [], schedule: null };
  }
}

export async function sendStudyClockTestPush(delaySec = 5) {
  try {
    const res = await fetch('/api/v1/study-timer/push/test', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ delaySec })
    });
    return await res.json();
  } catch (err) {
    return { ok: false, error: err?.message || 'Không thể kết nối máy chủ Push' };
  }
}

export async function syncStudyTimerToCloud(timerState) {
  try {
    if (typeof window === 'undefined') return null;
    const token = localStorage.getItem('v5_auth_token') || '';
    if (!token || !timerState?.active) return null;
    const act = timerState.active;
    const sub = STUDY_SUBJECTS.find((s) => s.id === act.subjectId) || STUDY_SUBJECTS[0];
    const env = detectStudyClockBackgroundEnv();

    const res = await fetch('/api/v1/study-timer/schedule', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        status: act.status,
        mode: act.mode,
        phase: act.phase,
        subjectId: act.subjectId,
        subjectLabel: sub.label,
        sessionLabel: act.sessionLabel || '',
        targetSec: act.targetDurationSec,
        startedAtMs: act.startedAt || 0,
        accumulatedMs: act.accumulatedMs || 0,
        deviceLabel: env.deviceLabel
      })
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

// ============================================================================
// 2. LOCK SCREEN LIVE COUNTDOWN (MediaSession API + 0-KB Silent WAV Heartbeat)
// ============================================================================

function getSilentWavBlobUrl() {
  if (silentBlobUrl) return silentBlobUrl;
  // Generate 1 second of 8kHz 8-bit mono silence (8044 bytes in RAM, 0 KB network)
  const sampleRate = 8000;
  const numSamples = sampleRate;
  const buffer = new ArrayBuffer(44 + numSamples);
  const view = new DataView(buffer);
  const writeStr = (off, str) => {
    for (let i = 0; i < str.length; i += 1) view.setUint8(off + i, str.charCodeAt(i));
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + numSamples, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate, true);
  view.setUint16(32, 1, true);
  view.setUint16(34, 8, true); // 8-bit unsigned (128 = silence)
  writeStr(36, 'data');
  view.setUint32(40, numSamples, true);
  new Uint8Array(buffer, 44).fill(128);
  silentBlobUrl = URL.createObjectURL(new Blob([buffer], { type: 'audio/wav' }));
  return silentBlobUrl;
}

export function stopLockScreenMediaSession() {
  try {
    if (silentAudioElem) {
      silentAudioElem.pause();
    }
    if (typeof navigator !== 'undefined' && 'mediaSession' in navigator) {
      navigator.mediaSession.playbackState = 'none';
      navigator.mediaSession.metadata = null;
    }
    lastMediaTitle = '';
  } catch {}
}

export function syncLockScreenMediaSession(timerState, nowMs = Date.now(), { onPlay, onPause } = {}) {
  try {
    if (typeof window === 'undefined' || !('mediaSession' in navigator)) return;
    const act = timerState?.active;
    const set = timerState?.settings;
    if (!act || !set?.lockScreenLiveEnabled || act.status === 'idle') {
      stopLockScreenMediaSession();
      return;
    }

    const clock = computeDisplayClock(act, nowMs);
    const sub = STUDY_SUBJECTS.find((s) => s.id === act.subjectId) || STUDY_SUBJECTS[0];
    const isRunning = act.status === 'running';
    const endClock =
      act.mode === 'stopwatch'
        ? 'Đang bấm giờ tự do'
        : isRunning
          ? `Hết giờ lúc ${formatEndClockHHMM(nowMs + clock.remainingMs)}`
          : 'Đang tạm dừng';

    // Manage ultra-light silent keep-alive audio strictly while running
    if (isRunning) {
      if (!silentAudioElem) {
        silentAudioElem = new Audio(getSilentWavBlobUrl());
        silentAudioElem.loop = true;
        silentAudioElem.volume = 0.001;
        silentAudioElem.setAttribute('playsinline', '');
      }
      if (silentAudioElem.paused) {
        silentAudioElem.play().catch(() => {});
      }
    } else if (silentAudioElem && !silentAudioElem.paused) {
      silentAudioElem.pause();
    }

    const titleText = `${isRunning ? '⏱️' : '⏸️'} ${clock.parts.compact} • ${sub.emoji} ${sub.short}`;
    if (titleText !== lastMediaTitle) {
      lastMediaTitle = titleText;
      navigator.mediaSession.metadata = new window.MediaMetadata({
        title: titleText,
        artist: `${endClock}${act.sessionLabel ? ` • ${act.sessionLabel}` : ''}`,
        album: 'Kids Academy Chrono 3D',
        artwork: [
          { src: '/icons/icon-96.png', sizes: '96x96', type: 'image/png' },
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }
        ]
      });
    }

    navigator.mediaSession.playbackState = isRunning ? 'playing' : 'paused';

    if (typeof navigator.mediaSession.setPositionState === 'function' && act.mode !== 'stopwatch') {
      const durationSec = Math.max(1, Math.round(clock.targetMs / 1000));
      const elapsedSec = Math.max(0, Math.min(durationSec, Math.floor(clock.elapsedMs / 1000)));
      try {
        navigator.mediaSession.setPositionState({
          duration: durationSec,
          playbackRate: isRunning ? 1.0 : 0.0,
          position: elapsedSec
        });
      } catch {}
    }

    latestMediaPlayHandler = onPlay || null;
    latestMediaPauseHandler = onPause || null;
    if (!mediaHandlersBound) {
      mediaHandlersBound = true;
      try {
        navigator.mediaSession.setActionHandler('play', () => latestMediaPlayHandler?.());
        navigator.mediaSession.setActionHandler('pause', () => latestMediaPauseHandler?.());
      } catch {}
    }
  } catch {}
}

// ============================================================================
// 3. LIVE OS NOTIFICATION BAR + APP ICON BADGE + BROWSER TAB TITLE
// ============================================================================

export function syncDocumentTimerTitle(timerState, nowMs = Date.now()) {
  if (typeof document === 'undefined') return;
  if (originalDocTitle === null) {
    originalDocTitle = document.title || 'Kids Academy Pro';
  }
  const act = timerState?.active;
  const enabled = timerState?.settings?.liveOsBarEnabled !== false;
  if (!act || !enabled || act.status === 'idle') {
    if (document.title !== originalDocTitle) document.title = originalDocTitle;
    return;
  }
  const clock = computeDisplayClock(act, nowMs);
  const sub = STUDY_SUBJECTS.find((s) => s.id === act.subjectId) || STUDY_SUBJECTS[0];
  const prefix = act.status === 'running' ? '⏱' : '⏸';
  const nextTitle = `${prefix} ${clock.parts.compact} • ${sub.short} — Kids Academy`;
  if (document.title !== nextTitle) document.title = nextTitle;
}

export function syncAppIconBadge(timerState, nowMs = Date.now()) {
  if (typeof navigator === 'undefined' || typeof navigator.setAppBadge !== 'function') return;
  const act = timerState?.active;
  const enabled = timerState?.settings?.liveOsBarEnabled !== false;
  if (!act || !enabled || act.status !== 'running') {
    if (lastBadgeVal !== 0) {
      lastBadgeVal = 0;
      navigator.clearAppBadge?.().catch(() => {});
    }
    return;
  }
  const clock = computeDisplayClock(act, nowMs);
  const mins = act.mode === 'stopwatch'
    ? Math.max(1, Math.floor(clock.elapsedMs / 60000))
    : Math.max(1, Math.ceil(clock.remainingMs / 60000));
  if (mins !== lastBadgeVal) {
    lastBadgeVal = mins;
    navigator.setAppBadge(mins).catch(() => {});
  }
}

export function pushLiveOsTimerNotification(timerState, nowMs = Date.now(), { force = false } = {}) {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (window.Notification.permission !== 'granted') return;
  const act = timerState?.active;
  const enabled = timerState?.settings?.liveOsBarEnabled !== false;
  if (!act || !enabled || act.status === 'idle') {
    clearLiveOsTimerNotification();
    return;
  }
  // Throttle periodic silent OS bar updates to every 25s unless forced (start/pause/mode change)
  if (!force && nowMs - lastNotifPushAt < 25000) return;
  lastNotifPushAt = nowMs;

  const clock = computeDisplayClock(act, nowMs);
  const sub = STUDY_SUBJECTS.find((s) => s.id === act.subjectId) || STUDY_SUBJECTS[0];
  const isPaused = act.status === 'paused';
  const remMin = act.mode === 'stopwatch'
    ? Math.floor(clock.elapsedMs / 60000)
    : Math.max(0, Math.ceil(clock.remainingMs / 60000));
  const title = isPaused
    ? `⏸️ Tạm Dừng (${clock.parts.compact}) • ${sub.emoji} ${sub.short}`
    : act.mode === 'stopwatch'
      ? `⏱️ Đang Bấm Giờ: ${remMin} phút • ${sub.emoji} ${sub.short}`
      : `⏱️ Còn ${remMin > 0 ? `${remMin} phút` : `${clock.parts.ss} giây`} (${clock.parts.compact}) • ${sub.emoji} ${sub.short}`;

  const bar = buildProgressBarText(clock.progressPct, 10);
  const finishInfo =
    act.mode === 'stopwatch'
      ? 'Bấm giờ tự do'
      : isPaused
        ? 'Chạm "Tiếp Tục" để chạy tiếp'
        : `Hết giờ lúc ${formatEndClockHHMM(nowMs + clock.remainingMs)}`;

  const body = `${bar}\n${finishInfo}${act.sessionLabel ? ` • 🎯 ${act.sessionLabel}` : ''}`;

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.ready
      .then((reg) => {
        reg.active?.postMessage({
          type: 'SHOW_STUDY_CLOCK_NOTIFICATION',
          liveProgress: true,
          isPaused,
          title,
          body,
          url: '/#/trung-tam-hoc-tap?open_clock=1',
          tag: 'kids-study-clock-live'
        });
      })
      .catch(() => {});
  }
}

export function clearLiveOsTimerNotification() {
  lastNotifPushAt = 0;
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
  navigator.serviceWorker.ready
    .then((reg) => {
      reg.active?.postMessage({
        type: 'CLEAR_STUDY_CLOCK_NOTIFICATION',
        tag: 'kids-study-clock-live'
      });
    })
    .catch(() => {});
}

export function pushCompletedOsTimerNotification(title, body) {
  clearLiveOsTimerNotification();
  if (typeof window === 'undefined' || !('Notification' in window) || window.Notification.permission !== 'granted') return;
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.ready
      .then((reg) => {
        reg.active?.postMessage({
          type: 'SHOW_STUDY_CLOCK_NOTIFICATION',
          liveProgress: false,
          eventType: 'completed',
          title: title || '🔔 Hết Giờ Học Rồi!',
          body: body || 'Hoàn thành phiên tập trung xuất sắc! Chạm để mở Đồng Hồ 3D & nhận thưởng ⭐',
          url: '/#/trung-tam-hoc-tap?open_clock=1',
          tag: 'kids-study-clock-done'
        });
      })
      .catch(() => {});
  } else {
    try {
      new window.Notification(title || '🔔 Hết Giờ Học Rồi!', {
        body: body || 'Hoàn thành phiên tập trung!',
        icon: '/icons/icon-192.png'
      });
    } catch {}
  }
}

// ============================================================================
// 4. SCREEN WAKE LOCK & NATIVE IPHONE/ANDROID CALENDAR ALARM (.ics) EXPORT
// ============================================================================

export async function syncScreenWakeLock(shouldKeepAwake) {
  try {
    if (typeof navigator === 'undefined' || !('wakeLock' in navigator)) return false;
    if (shouldKeepAwake && typeof document !== 'undefined' && !document.hidden) {
      if (!wakeLockSentinel || wakeLockSentinel.released) {
        wakeLockSentinel = await navigator.wakeLock.request('screen');
      }
      return true;
    }
    await releaseScreenWakeLock();
    return false;
  } catch {
    return false;
  }
}

export async function releaseScreenWakeLock() {
  try {
    if (wakeLockSentinel && !wakeLockSentinel.released) {
      await wakeLockSentinel.release();
    }
    wakeLockSentinel = null;
  } catch {}
}

function toIcsUtc(ms) {
  const d = new Date(ms);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}T${p(d.getUTCHours())}${p(d.getUTCMinutes())}${p(d.getUTCSeconds())}Z`;
}

export function exportStudyTimerIcsAlarm(timerState, nowMs = Date.now()) {
  const act = timerState?.active || {};
  const clock = computeDisplayClock(act, nowMs);
  const sub = STUDY_SUBJECTS.find((s) => s.id === act.subjectId) || STUDY_SUBJECTS[0];
  const remainingMs = act.mode === 'stopwatch' ? (act.targetDurationSec || 1500) * 1000 : Math.max(60000, clock.remainingMs || (act.targetDurationSec || 1500) * 1000);
  const startMs = nowMs;
  const endMs = nowMs + remainingMs;
  const uid = `study-clock-${startMs}@kids-academy-pro`;
  const summary = `⏱️ Học ${sub.label}${act.sessionLabel ? ` — ${act.sessionLabel}` : ''}`;

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Kids Academy Pro//Chrono 3D Study Timer//VI',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${toIcsUtc(nowMs)}`,
    `DTSTART:${toIcsUtc(startMs)}`,
    `DTEND:${toIcsUtc(endMs)}`,
    `SUMMARY:${summary.replace(/[\r\n,;]/g, ' ')}`,
    'DESCRIPTION:Phiên tập trung Đồng Hồ 3D Kids Academy Pro — tự động báo chuông gốc trên iPhone/Android!',
    'BEGIN:VALARM',
    'TRIGGER:-PT5M',
    'ACTION:DISPLAY',
    'DESCRIPTION:⏳ Còn 5 phút nữa hết giờ học!',
    'END:VALARM',
    'BEGIN:VALARM',
    'TRIGGER:PT0S',
    'ACTION:DISPLAY',
    'DESCRIPTION:🔔 Hết giờ học rồi! Mở Kids Academy lưu sao thưởng nhé!',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR'
  ];

  const icsContent = lines.join('\r\n');
  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `HenGioHoc3D_${sub.id}_${Math.round(remainingMs / 60000)}p.ics`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }
  return icsContent;
}
