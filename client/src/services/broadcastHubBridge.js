/**
 * broadcastHubBridge.js — Real-time 2-way link between SystemLiveAdBanner,
 * CommunityChatModal (Chat Chung) & appUpdateService (v102).
 * Zero extra polling — piggybacks strictly on existing live events & state.
 */

export const OPEN_CHAT_EVENT = 'kids-open-community-chat';
export const OPEN_APP_UPDATE_EVENT = 'kids-open-app-update';
export const BROADCAST_HUB_EVENT = 'kids-broadcast-hub-updated';

let latestChatBroadcast = null;
let unreadChatPulse = false;
let lastTickerDispatchAt = 0;
let pendingTickerTimer = null;

export function getBroadcastBridgeState() {
  return {
    latestChatBroadcast,
    unreadChatPulse
  };
}

export function subscribeBroadcastBridge(cb) {
  if (typeof window === 'undefined' || typeof cb !== 'function') return () => {};
  const handler = () => cb(getBroadcastBridgeState());
  window.addEventListener(BROADCAST_HUB_EVENT, handler);
  return () => window.removeEventListener(BROADCAST_HUB_EVENT, handler);
}

export function recordLatestChatForTicker(msg) {
  if (!msg || !msg.text) return;
  const cleanText = String(msg.text).trim().slice(0, 140);
  if (!cleanText) return;
  latestChatBroadcast = {
    id: String(msg.id || Date.now()),
    channel: String(msg.channel || 'general'),
    displayName: String(msg.displayName || 'Thành viên').slice(0, 32),
    text: cleanText,
    at: Date.now()
  };
  unreadChatPulse = true;
  if (typeof window === 'undefined') return;
  // Throttle marquee re-renders to at most once every 2.5s under 2,000-user chat bursts
  const now = Date.now();
  const elapsed = now - lastTickerDispatchAt;
  if (elapsed >= 2500) {
    lastTickerDispatchAt = now;
    if (pendingTickerTimer) {
      clearTimeout(pendingTickerTimer);
      pendingTickerTimer = null;
    }
    window.dispatchEvent(new CustomEvent(BROADCAST_HUB_EVENT, { detail: getBroadcastBridgeState() }));
  } else if (!pendingTickerTimer) {
    pendingTickerTimer = setTimeout(() => {
      pendingTickerTimer = null;
      lastTickerDispatchAt = Date.now();
      window.dispatchEvent(new CustomEvent(BROADCAST_HUB_EVENT, { detail: getBroadcastBridgeState() }));
    }, 2500 - elapsed);
  }
}

export function clearUnreadChatTickerDot() {
  if (!unreadChatPulse) return;
  unreadChatPulse = false;
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(BROADCAST_HUB_EVENT, { detail: getBroadcastBridgeState() }));
  }
}

export function openChatFromBroadcast(channel = 'general') {
  clearUnreadChatTickerDot();
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent(OPEN_CHAT_EVENT, {
      detail: { channel: String(channel || 'general') }
    })
  );
}

export function openUpdateFromBroadcast() {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(OPEN_APP_UPDATE_EVENT));
}

/**
 * Builds deduplicated live feed items combining:
 * 1. Primary Admin Broadcast / Advertisement
 * 2. New App Update / Release Notes (when enabled)
 * 3. Live Community Chat Announcement or newest live message (when enabled)
 */
export function buildBroadcastFeedItems(config = {}, updateState = null, bridgeState = null) {
  const seen = new Set();
  const items = [];
  const pushUnique = (kind, text, channel = '') => {
    const clean = String(text || '').trim();
    if (!clean) return;
    const key = clean.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    items.push({ kind, text: clean, channel });
  };

  pushUnique('ad', config.announcementText);

  if (config.announcementIncludeUpdates !== false && updateState) {
    if (updateState.hasUpdate) {
      const note = Array.isArray(updateState.latestNotes) && updateState.latestNotes[0]
        ? ` — ${String(updateState.latestNotes[0]).slice(0, 72)}`
        : '';
      pushUnique('update', `Có bản cập nhật mới (${updateState.latestBuildId || 'mới'})${note}`);
    }
  }

  if (config.announcementLinkChat !== false) {
    if (config.communityChatAnnouncement) {
      pushUnique('chat_pin', `Chat Chung: ${config.communityChatAnnouncement}`, config.announcementChatChannel || 'general');
    }
    const latest = bridgeState?.latestChatBroadcast;
    if (latest?.text && Date.now() - (latest.at || 0) < 10 * 60 * 1000) {
      pushUnique('chat_live', `${latest.displayName}: ${latest.text}`, latest.channel || 'general');
    }
  }

  return items;
}
