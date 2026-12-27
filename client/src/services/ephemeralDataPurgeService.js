/**
 * ephemeralDataPurgeService.js — Automatic 24-Hour Permanent Ephemeral Data Cleaner (Client Side)
 *
 * Permanently erases non-critical temporary browser data older than 24 hours (1 day)
 * without EVER touching protected core data (auth, mastered words, stars, streak, roadmap,
 * subscriptions, mistake notebook study records, or user preferences).
 *
 * Purged after 24h:
 *  - Old AI Copilot chat log messages (`kids_ai_chat_history_v1`)
 *  - Old temporary activity logs (`kids_vault_actions_v1`)
 *  - Old Dino Runner crash telemetry logs (`crashLogs` inside mistake notebook; keeps study/pronunciation mistakes!)
 *  - Stale cached broadcast/chat snapshot banners older than 24h
 */

import { hasWindow } from '../utils/commonHelpers.js';

export const EPHEMERAL_MAX_AGE_MS = 24 * 60 * 60 * 1000; // Strictly 1 day (24 hours)
export const LAST_CLIENT_PURGE_KEY = 'kids_ephemeral_client_purge_v115';

// Strictly protected keys — NEVER modified or deleted by auto-purge!
export const PROTECTED_CORE_KEYS = Object.freeze(new Set([
  'v5_auth_token',
  'v5_user_info',
  'kids_authenticated',
  'kids_active_actor',
  'kids_mastered_words_2000',
  'kids_zh_dict_mastered_v1',
  'kids_stars_2000',
  'kids_daily_streak_v1',
  'kids_roadmap_state_v1',
  'kids_subscription_state_v115',
  'kids_ui_theme_v41',
  'kids_user_kawaii_backdrop_v115',
  'kids_user_visual_fx_v115',
  'kids_font_preset_user_v103'
]));

function parseTimestampMs(raw) {
  if (typeof raw === 'number' && Number.isFinite(raw) && raw > 1_500_000_000_000) return raw;
  if (typeof raw === 'string' && raw.trim()) {
    const parsed = Date.parse(raw);
    if (Number.isFinite(parsed)) return parsed;
  }
  return 0;
}

/**
 * Pure helper: filters an array keeping only items newer than `cutoffMs`.
 */
export function filterItemsWithin24h(items, nowMs = Date.now(), maxAgeMs = EPHEMERAL_MAX_AGE_MS) {
  if (!Array.isArray(items)) return { kept: [], removedCount: 0 };
  const cutoff = nowMs - maxAgeMs;
  const kept = [];
  let removedCount = 0;
  for (const item of items) {
    const ts =
      parseTimestampMs(item?.ts) ||
      parseTimestampMs(item?.timestamp) ||
      parseTimestampMs(item?.createdAt) ||
      parseTimestampMs(item?.at) ||
      parseTimestampMs(item?.time);
    if (ts > 0 && ts < cutoff) {
      removedCount += 1;
    } else {
      kept.push(item);
    }
  }
  return { kept, removedCount };
}

/**
 * Permanently purges non-critical client data older than 24 hours.
 */
export function runClientEphemeral24hPurge(nowMs = Date.now(), maxAgeMs = EPHEMERAL_MAX_AGE_MS) {
  const summary = {
    ranAt: new Date(nowMs).toISOString(),
    cutoffHours: Math.round(maxAgeMs / (60 * 60 * 1000)),
    aiMessagesRemoved: 0,
    activityLogsRemoved: 0,
    crashLogsRemoved: 0,
    tempCachesRemoved: 0,
    totalRemoved: 0
  };

  if (!hasWindow() || !window.localStorage) return summary;

  // 1. Prune AI chat messages older than 24h
  for (const chatKey of ['kids_ai_chat_history_v1', 'kids_ai_copilot_messages_v1']) {
    if (PROTECTED_CORE_KEYS.has(chatKey)) continue;
    try {
      const raw = window.localStorage.getItem(chatKey);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const { kept, removedCount } = filterItemsWithin24h(parsed, nowMs, maxAgeMs);
        if (removedCount > 0) {
          window.localStorage.setItem(chatKey, JSON.stringify(kept));
          summary.aiMessagesRemoved += removedCount;
        }
      }
    } catch {}
  }

  // 2. Prune temporary UI action logs older than 24h
  try {
    const raw = window.localStorage.getItem('kids_vault_actions_v1');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const { kept, removedCount } = filterItemsWithin24h(parsed, nowMs, maxAgeMs);
        if (removedCount > 0) {
          window.localStorage.setItem('kids_vault_actions_v1', JSON.stringify(kept));
          summary.activityLogsRemoved += removedCount;
        }
      }
    }
  } catch {}

  // 3. Prune ephemeral Dino crash telemetry logs > 24h inside mistake notebook (keeps ALL mistakes & pronunciation notes!)
  try {
    const raw = window.localStorage.getItem('kids_mistake_notebook_pro_v1');
    if (raw) {
      const nb = JSON.parse(raw);
      if (nb && Array.isArray(nb.crashLogs) && nb.crashLogs.length > 0) {
        const { kept, removedCount } = filterItemsWithin24h(nb.crashLogs, nowMs, maxAgeMs);
        if (removedCount > 0) {
          nb.crashLogs = kept;
          window.localStorage.setItem('kids_mistake_notebook_pro_v1', JSON.stringify(nb));
          summary.crashLogsRemoved += removedCount;
        }
      }
    }
  } catch {}

  // 4. Prune transient broadcast/chat feed caches older than 24h
  for (const tempKey of ['kids_broadcast_chat_cache_v1', 'kids_recent_toasts_v1']) {
    if (PROTECTED_CORE_KEYS.has(tempKey)) continue;
    try {
      const raw = window.localStorage.getItem(tempKey);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      const ts = parseTimestampMs(parsed?.savedAt || parsed?.updatedAt);
      if (ts > 0 && ts < nowMs - maxAgeMs) {
        window.localStorage.removeItem(tempKey);
        summary.tempCachesRemoved += 1;
      }
    } catch {}
  }

  summary.totalRemoved =
    summary.aiMessagesRemoved +
    summary.activityLogsRemoved +
    summary.crashLogsRemoved +
    summary.tempCachesRemoved;

  try {
    window.localStorage.setItem(LAST_CLIENT_PURGE_KEY, JSON.stringify(summary));
  } catch {}

  return summary;
}

let purgeTimerId = null;

export function installClientEphemeral24hPurge() {
  if (!hasWindow()) return () => {};
  // Run immediately after initial paint without blocking boot
  const initTimer = window.setTimeout(() => {
    try { runClientEphemeral24hPurge(); } catch {}
  }, 2500);

  if (!purgeTimerId) {
    purgeTimerId = window.setInterval(() => {
      if (!document.hidden) {
        try { runClientEphemeral24hPurge(); } catch {}
      }
    }, 30 * 60 * 1000);
  }

  return () => {
    window.clearTimeout(initTimer);
    if (purgeTimerId) {
      window.clearInterval(purgeTimerId);
      purgeTimerId = null;
    }
  };
}
