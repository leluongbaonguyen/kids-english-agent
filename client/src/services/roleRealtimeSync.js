/**
 * roleRealtimeSync.js — 3-Actor Instant Cross-Role Realtime Sync Bus (v128)
 *
 * Connects the 3 strictly separated actor workspaces:
 *   1) Học Viên (Student)
 *   2) Giáo Viên (Teacher)
 *   3) Phụ Huynh (Parent)
 * via Cloudflare Durable Object Hibernating WebSockets (`/ws/vault` `role_sync_event`)
 * + zero-latency same-browser `BroadcastChannel` mirroring.
 */

export const ROLE_SYNC_WINDOW_EVENT = 'kids-role-realtime-sync';
export const ROLE_SYNC_CHANNEL_NAME = 'kids_role_realtime_sync_v128';

export const THREE_ACTOR_PROFILES = Object.freeze([
  {
    id: 'student',
    order: 1,
    badge: 'TÁC NHÂN 1/3',
    label: 'Học Viên',
    shortLabel: 'Học Viên',
    emoji: '🎓',
    tagline: 'Học 3D · Lộ trình · Phòng Thi · Bài Tập Về Nhà',
    portalSummary: 'Không gian học song ngữ chuyên sâu, hoàn toàn tách biệt khỏi công cụ quản lý.'
  },
  {
    id: 'teacher',
    order: 2,
    badge: 'TÁC NHÂN 2/3',
    label: 'Giáo Viên',
    shortLabel: 'Giáo Viên',
    emoji: '👩‍🏫',
    tagline: 'Kho 2.000 Bài SQLite · Giao & Chấm · HS 360°',
    portalSummary: 'Bàn làm việc giảng dạy độc lập: trích đề theo từ khóa, chấm bài & báo cáo phụ huynh tức thì.'
  },
  {
    id: 'parent',
    order: 3,
    badge: 'TÁC NHÂN 3/3',
    label: 'Phụ Huynh',
    shortLabel: 'Phụ Huynh',
    emoji: '👨‍👩‍👧',
    tagline: 'Giám Sát Tối Đa 3 Con · Biểu Đồ · Giờ Học An Toàn',
    portalSummary: 'Trung tâm gia đình độc lập: đồng bộ điểm số, khen thưởng & trao đổi 2 chiều với Giáo Viên.'
  }
]);

const MAX_RECENT_EVENTS = 16;
const recentEvents = [];
const seenEventIds = new Set();
let syncChannel = null;
let lastSyncAt = 0;
let wsConnected = false;

function ensureBroadcastChannel() {
  if (syncChannel || typeof window === 'undefined' || typeof window.BroadcastChannel === 'undefined') {
    return syncChannel;
  }
  try {
    syncChannel = new BroadcastChannel(ROLE_SYNC_CHANNEL_NAME);
    syncChannel.onmessage = (ev) => {
      const data = ev?.data;
      if (data && data.type === 'role_sync_event') {
        publishIncomingRoleSyncEvent(data, { fromBroadcastChannel: true });
      }
    };
  } catch {}
  return syncChannel;
}

export function setRoleSyncWsConnected(connected) {
  wsConnected = Boolean(connected);
  if (typeof window !== 'undefined') {
    try {
      window.dispatchEvent(new CustomEvent(ROLE_SYNC_WINDOW_EVENT, {
        detail: { type: 'role_sync_status', wsConnected, lastSyncAt }
      }));
    } catch {}
  }
}

export function getRoleSyncStatus() {
  ensureBroadcastChannel();
  return {
    wsConnected,
    lastSyncAt,
    recentEvents: recentEvents.slice(0, MAX_RECENT_EVENTS)
  };
}

export function publishIncomingRoleSyncEvent(rawEvt = {}, { fromBroadcastChannel = false } = {}) {
  ensureBroadcastChannel();
  const eventId = String(rawEvt.eventId || `ev_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`);
  if (seenEventIds.has(eventId)) return null;
  seenEventIds.add(eventId);
  if (seenEventIds.size > 160) {
    const first = seenEventIds.values().next().value;
    if (first) seenEventIds.delete(first);
  }

  const normalized = {
    type: 'role_sync_event',
    eventId,
    eventKind: String(rawEvt.eventKind || 'role_update'),
    actorRole: String(rawEvt.actorRole || 'system').toLowerCase(),
    actorId: String(rawEvt.actorId || ''),
    actorName: String(rawEvt.actorName || ''),
    studentIds: Array.isArray(rawEvt.studentIds) ? rawEvt.studentIds.map(String) : [],
    summaryVi: String(rawEvt.summaryVi || 'Dữ liệu 3 tác nhân vừa được đồng bộ tức thì.'),
    payload: rawEvt.payload && typeof rawEvt.payload === 'object' ? rawEvt.payload : {},
    serverTime: Number(rawEvt.serverTime) || Date.now()
  };

  lastSyncAt = normalized.serverTime;
  recentEvents.unshift(normalized);
  if (recentEvents.length > MAX_RECENT_EVENTS) {
    recentEvents.length = MAX_RECENT_EVENTS;
  }

  if (typeof window !== 'undefined') {
    try {
      window.dispatchEvent(new CustomEvent(ROLE_SYNC_WINDOW_EVENT, { detail: normalized }));
    } catch {}
  }

  if (!fromBroadcastChannel && syncChannel) {
    try {
      syncChannel.postMessage(normalized);
    } catch {}
  }

  return normalized;
}

export function emitLocalRoleSyncPulse({ eventKind = 'role_update', actorRole = 'system', actorName = '', summaryVi = '', payload = {} } = {}) {
  return publishIncomingRoleSyncEvent({
    eventKind,
    actorRole,
    actorName,
    summaryVi,
    payload,
    serverTime: Date.now()
  });
}

export function subscribeRoleRealtimeSync(listener) {
  if (typeof window === 'undefined' || typeof listener !== 'function') return () => {};
  ensureBroadcastChannel();
  const handler = (ev) => {
    if (ev?.detail) listener(ev.detail);
  };
  window.addEventListener(ROLE_SYNC_WINDOW_EVENT, handler);
  return () => window.removeEventListener(ROLE_SYNC_WINDOW_EVENT, handler);
}
