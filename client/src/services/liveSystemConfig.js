/**
 * liveSystemConfig.js — Live Production Configuration & CMS Sync Client (V9.0)
 *
 * Pulls authoritative Admin-managed state from Cloudflare Workers (`/api/v1/public/bootstrap`),
 * caches it cleanly in localStorage for instant offline paint, and notifies every component
 * across the entire app whenever Admin publishes an update on the live environment.
 */

import {
  DEFAULT_KAWAII_BACKDROP_ID,
  resolveKawaiiBackdrop
} from '../constants/kawaiiBackdropsCatalog.js';
import {
  DEFAULT_LAYOUT_MOTIF_ID,
  resolveLayoutMotif,
  applyLayoutMotifToDocument
} from '../constants/layoutMotifsCatalog.js';
import {
  DEFAULT_CUTE_CURSOR_CONFIG,
  sanitizeCuteCursorConfig
} from '../constants/cuteCursorsCatalog.js';
import {
  DEFAULT_UPDATE_WAIT_CONFIG,
  sanitizeUpdateWaitConfig
} from '../constants/updateWaitCatalog.js';
import {
  DEFAULT_SYSTEM_FONT_PRESET,
  applyTypographyPresetToDocument,
  getActiveFontPreset,
  resolveBannerFontId,
  resolveSystemFontPreset
} from './typographyThemeService.js';
import {
  DEFAULT_CLOUD_GLASS_CONFIG,
  sanitizeCloudGlassConfig,
  syncSystemDefaultCloudGlass
} from './cloudGlassStudioService.js';

export const LIVE_CONFIG_EVENT = 'kids-live-config-updated';
const STORAGE_CACHE_KEY = 'kids_live_bootstrap_cache_v9';

const DEFAULT_SNAPSHOT = {
  revision: 0,
  serverTime: null,
  edgeLatencyMs: null,
  connected: false,
  systemConfig: {
    appName: 'KIDS ACADEMY PRO',
    heroBadge: 'Học Viện Song Ngữ • 3D Studio',
    versionLabel: '',
    announcementEnabled: false,
    announcementText: '',
    announcementType: 'promo',
    announcementIcon: 'celestial_megaphone',
    announcementBadge: 'ĐỘC QUYỀN • LIVE',
    announcementSpeed: 'normal',
    announcementFont: 'vietnam_modern',
    systemFontPreset: DEFAULT_SYSTEM_FONT_PRESET,
    announcementMarquee: true,
    announcementBlink: 'vivid',
    announcementLockedNoDismiss: true,
    announcementLinkChat: true,
    announcementChatChannel: 'general',
    announcementSyncChatPin: true,
    announcementIncludeUpdates: true,
    maintenanceMode: false,
    maintenanceMessage: 'Hệ thống đang bảo trì nâng cấp dữ liệu song ngữ. Vui lòng quay lại sau ít phút!',
    motion3dMode: 'ultra',
    performanceOptimizeMode: 'standard',
    performanceOptimizeSeq: 0,
    lastOptimizedAt: '',
    lastOptimizedBy: '',
    kawaiiBackdropId: DEFAULT_KAWAII_BACKDROP_ID,
    uiThemeMode: 'cosmic',
    layoutMotifId: DEFAULT_LAYOUT_MOTIF_ID,
    cloudGlassConfig: DEFAULT_CLOUD_GLASS_CONFIG,
    cuteCursorConfig: DEFAULT_CUTE_CURSOR_CONFIG,
    updateWaitConfig: DEFAULT_UPDATE_WAIT_CONFIG,
    communityChatEnabled: true,
    communityChatSlowModeSec: 2,
    communityChatAnnouncement: '',
    musicVolume: 0.45,
    soundEffectsEnabled: true,
    autoSpeakOnCard: true,
    speechRateEn: 1.04,
    speechRateZh: 1.02,
    maxDailyWords: 15,
    defaultChildLockPin: '1234',
    strictFailClosedAuth: true,
    sessionLockDefault: true,
    overrideAutoProgression: false,
    aiEnabled: true,
    aiPrimaryModel: '@cf/qwen/qwen3-30b-a3b-fp8',
    aiTemperature: 0.45,
    aiMaxTokens: 950,
    aiCustomSystemPrompt: ''
  },
  moduleControls: [],
  featureFlags: [],
  levelOverrides: { L1: true, L2: true, L3: true, L4: true, L5: true, L6: true },
  arenaConfig: {
    unlockAllArenaStages: false,
    unlockAllMemoryStages: false,
    unlockedMaxTier: 1,
    unlockedStages: [],
    lockedStages: [],
    enabledGames: { tower: true, maze: true, treasure: true, pet: true, garden: true, brain_sprint: true, monopoly: true },
    enabledModes: { mcq: true, scramble: true, translate: true, write_hanzi: true, vi_to_build: true, image_guess: true },
    stagePassPct: 75,
    bossPassPct: 80,
    xpMultiplier: 1,
    coinsMultiplier: 1,
    defaultQuestionsPerRound: 10,
    tierOverrides: {}
  },
  vocabOverrides: [],
  chineseOverrides: [],
  videoOverrides: [],
  lessons: [],
  ageGroups: [],
  aiAgents: []
};

function sanitizeSystemConfig(rawCfg = {}) {
  const { theme3D: _t, bgOpacity: _b, motionIntensity: _m, ...clean } = rawCfg || {};
  const merged = { ...DEFAULT_SNAPSHOT.systemConfig, ...clean };
  if (typeof merged.heroBadge === 'string') {
    merged.heroBadge = merged.heroBadge.replace(/\s*\bV\d+(?:\.\d+)?\b/gi, '').replace(/\s{2,}/g, ' ').trim();
  }
  merged.versionLabel = '';
  merged.kawaiiBackdropId = resolveKawaiiBackdrop(merged.kawaiiBackdropId).id;
  merged.layoutMotifId = resolveLayoutMotif(merged.layoutMotifId).id;
  merged.cloudGlassConfig = sanitizeCloudGlassConfig(merged.cloudGlassConfig);
  merged.cuteCursorConfig = sanitizeCuteCursorConfig(merged.cuteCursorConfig);
  merged.updateWaitConfig = sanitizeUpdateWaitConfig(merged.updateWaitConfig);
  merged.announcementLockedNoDismiss = true;
  merged.announcementLinkChat = merged.announcementLinkChat !== false;
  merged.announcementSyncChatPin = merged.announcementSyncChatPin !== false;
  merged.announcementIncludeUpdates = merged.announcementIncludeUpdates !== false;
  if (!['general', 'study_qa', 'parents', 'multiplayer'].includes(merged.announcementChatChannel)) {
    merged.announcementChatChannel = 'general';
  }
  merged.announcementFont = resolveBannerFontId(merged.announcementFont);
  merged.systemFontPreset = resolveSystemFontPreset(merged.systemFontPreset);
  if (!merged.announcementBadge) merged.announcementBadge = 'ĐỘC QUYỀN • LIVE';
  return merged;
}

function readCachedSnapshot() {
  if (typeof window === 'undefined') return DEFAULT_SNAPSHOT;
  try {
    const raw = localStorage.getItem(STORAGE_CACHE_KEY);
    if (!raw) return DEFAULT_SNAPSHOT;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_SNAPSHOT,
      ...parsed,
      systemConfig: sanitizeSystemConfig(parsed?.systemConfig)
    };
  } catch {
    return DEFAULT_SNAPSHOT;
  }
}

let currentSnapshot = readCachedSnapshot();
let lastBootstrapEtag = currentSnapshot.revision > 0 ? `"rev-${currentSnapshot.revision}"` : '';
let inflightPromise = null;
let inflightSeq = 0;
let autoRefreshInstalled = false;

function broadcastSnapshot() {
  if (typeof window === 'undefined') return;
  try {
    applyLayoutMotifToDocument(currentSnapshot?.systemConfig?.layoutMotifId || DEFAULT_LAYOUT_MOTIF_ID);
    syncSystemDefaultCloudGlass(currentSnapshot?.systemConfig?.cloudGlassConfig || DEFAULT_CLOUD_GLASS_CONFIG);
    applyTypographyPresetToDocument(
      getActiveFontPreset(currentSnapshot?.systemConfig?.systemFontPreset || DEFAULT_SYSTEM_FONT_PRESET),
      { persistUser: false }
    );
    window.dispatchEvent(new CustomEvent(LIVE_CONFIG_EVENT, { detail: currentSnapshot }));
  } catch { }
}

export function getLiveSystemSnapshot() {
  return currentSnapshot;
}

/**
 * Directly commits an authoritative Admin sync/mutation snapshot into local live config state
 * so Admin actions reflect in 0ms across Header, Sidebar, Motifs, Backdrops & Student Preview
 * without waiting for any edge CDN cache TTL.
 */
export function applyAuthoritativeAdminSnapshot(adminData = {}) {
  if (!adminData || typeof adminData !== 'object') return currentSnapshot;
  const nextRev = Number(adminData.revision) || Number(currentSnapshot.revision) || 1;
  const nextSys = adminData.systemConfig
    ? sanitizeSystemConfig({ ...currentSnapshot.systemConfig, ...adminData.systemConfig })
    : currentSnapshot.systemConfig;

  currentSnapshot = {
    ...currentSnapshot,
    connected: true,
    revision: Math.max(Number(currentSnapshot.revision) || 0, nextRev),
    serverTime: adminData.serverTime || new Date().toISOString(),
    systemConfig: nextSys,
    ...(Array.isArray(adminData.modules) ? { moduleControls: adminData.modules } : {}),
    ...(Array.isArray(adminData.moduleControls) ? { moduleControls: adminData.moduleControls } : {}),
    ...(Array.isArray(adminData.featureFlags) ? { featureFlags: adminData.featureFlags } : {}),
    ...(adminData.globalLevelLocks ? { levelOverrides: adminData.globalLevelLocks } : {}),
    ...(adminData.levelOverrides ? { levelOverrides: adminData.levelOverrides } : {}),
    ...(adminData.arenaConfig ? { arenaConfig: adminData.arenaConfig } : {}),
    ...(Array.isArray(adminData.vocabOverrides) ? { vocabOverrides: adminData.vocabOverrides } : {}),
    ...(Array.isArray(adminData.chineseOverrides) ? { chineseOverrides: adminData.chineseOverrides } : {}),
    ...(Array.isArray(adminData.videoOverrides) ? { videoOverrides: adminData.videoOverrides } : {}),
    ...(Array.isArray(adminData.lessons) ? { lessons: adminData.lessons } : {}),
    ...(Array.isArray(adminData.ageGroups) ? { ageGroups: adminData.ageGroups } : {}),
    ...(Array.isArray(adminData.agents) ? { aiAgents: adminData.agents } : {})
  };
  if (currentSnapshot.revision > 0) {
    lastBootstrapEtag = `"rev-${currentSnapshot.revision}"`;
  }
  try {
    localStorage.setItem(STORAGE_CACHE_KEY, JSON.stringify(currentSnapshot));
    if (currentSnapshot.levelOverrides) {
      localStorage.setItem('kids_admin_level_overrides', JSON.stringify(currentSnapshot.levelOverrides));
    }
  } catch { }
  broadcastSnapshot();
  return currentSnapshot;
}

export async function refreshLiveSystemSnapshot(force = false, minRevision = 0) {
  if (typeof window === 'undefined') return currentSnapshot;
  if (inflightPromise && !force) return inflightPromise;

  const seq = ++inflightSeq;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 7000);
  const headers = { Accept: 'application/json' };
  const candidateEtag =
    lastBootstrapEtag || (currentSnapshot.revision > 0 ? `"rev-${currentSnapshot.revision}"` : '');
  if (!force && candidateEtag) {
    headers['If-None-Match'] = candidateEtag;
  }

  const reqUrl =
    minRevision > 0
      ? `/api/v1/public/bootstrap?rev=${encodeURIComponent(String(minRevision))}${force ? `&fresh=1&t=${Date.now()}` : ''}`
      : force
        ? `/api/v1/public/bootstrap?fresh=1&t=${Date.now()}`
        : '/api/v1/public/bootstrap';

  const reqPromise = (async () => {
    try {
      const res = await fetch(reqUrl, {
        method: 'GET',
        cache: 'no-cache',
        signal: controller.signal,
        headers
      });
      if (res.status === 304) {
        if (seq === inflightSeq && !currentSnapshot.connected) {
          currentSnapshot = { ...currentSnapshot, connected: true };
          broadcastSnapshot();
        }
        return currentSnapshot;
      }
      const ct = (res.headers.get('content-type') || '').toLowerCase();
      if (!res.ok || !ct.includes('application/json')) {
        return currentSnapshot;
      }
      const nextEtag = res.headers.get('etag');
      if (nextEtag) lastBootstrapEtag = nextEtag;
      const data = await res.json();
      if (seq === inflightSeq && data && (data.ok || data.success)) {
        const nextRev = Number(data.revision) || 0;
        if (nextRev > 0 && !nextEtag) {
          lastBootstrapEtag = `"rev-${nextRev}"`;
        }
        if (!force && currentSnapshot.connected && nextRev === Number(currentSnapshot.revision || 0)) {
          return currentSnapshot;
        }
        currentSnapshot = {
          ...DEFAULT_SNAPSHOT,
          ...data,
          connected: true,
          systemConfig: sanitizeSystemConfig(data.systemConfig)
        };
        try {
          localStorage.setItem(STORAGE_CACHE_KEY, JSON.stringify(currentSnapshot));
          if (currentSnapshot.levelOverrides) {
            const nextOverridesStr = JSON.stringify(currentSnapshot.levelOverrides);
            if (localStorage.getItem('kids_admin_level_overrides') !== nextOverridesStr) {
              localStorage.setItem('kids_admin_level_overrides', nextOverridesStr);
            }
          }
        } catch { }
        broadcastSnapshot();
      }
    } catch {
      // Offline or local dev without Worker: keep cached snapshot gracefully
    } finally {
      clearTimeout(timeoutId);
      if (inflightPromise === reqPromise) {
        inflightPromise = null;
      }
    }
    return currentSnapshot;
  })();

  inflightPromise = reqPromise;
  return reqPromise;
}

export function installLiveSystemSync() {
  if (typeof window === 'undefined' || autoRefreshInstalled) return () => { };
  autoRefreshInstalled = true;
  refreshLiveSystemSnapshot(false);

  let lastFocusFetchAt = 0;
  let jitterTimer = null;
  const onFocus = () => {
    if (document.hidden) return;
    const now = Date.now();
    if (now - lastFocusFetchAt < 30000) return; // 30s dedupe avoids focus/visibility spam
    lastFocusFetchAt = now;
    refreshLiveSystemSnapshot(false);
  };
  const onConfigUpdated = (ev) => {
    const rev = Number(ev?.detail?.revision) || 0;
    const isWsBroadcast = ev?.detail?.source === 'ws_broadcast';
    if (isWsBroadcast) {
      // Spread simultaneous 2,000-user broadcast refreshes across 150..2600ms jitter AND use Edge-cacheable ?rev= (NO fresh=1/t= cache bust!)
      if (jitterTimer) clearTimeout(jitterTimer);
      jitterTimer = setTimeout(() => {
        jitterTimer = null;
        refreshLiveSystemSnapshot(false, rev);
      }, 150 + Math.floor(Math.random() * 2450));
    } else {
      refreshLiveSystemSnapshot(true, rev);
    }
  };

  window.addEventListener('focus', onFocus);
  document.addEventListener('visibilitychange', onFocus);
  window.addEventListener('kids-system-config-updated', onConfigUpdated);
  // 180s + random jitter gentle fallback poll (real-time admin updates arrive instantly via WebSocket broadcast)
  const pollMs = 180000 + Math.floor(Math.random() * 30000);
  const timer = setInterval(() => {
    if (!document.hidden) refreshLiveSystemSnapshot(false);
  }, pollMs);

  return () => {
    autoRefreshInstalled = false;
    if (jitterTimer) clearTimeout(jitterTimer);
    window.removeEventListener('focus', onFocus);
    document.removeEventListener('visibilitychange', onFocus);
    window.removeEventListener('kids-system-config-updated', onConfigUpdated);
    clearInterval(timer);
  };
}

export function subscribeLiveSystemConfig(callback) {
  if (typeof window === 'undefined' || typeof callback !== 'function') return () => { };
  const handler = (ev) => callback(ev?.detail || currentSnapshot);
  window.addEventListener(LIVE_CONFIG_EVENT, handler);
  return () => window.removeEventListener(LIVE_CONFIG_EVENT, handler);
}

export function normalizeSearchText(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .trim();
}

export function isFeatureFlagEnabled(flagKey, fallback = true, snap = currentSnapshot) {
  if (!flagKey) return fallback;
  const list = Array.isArray(snap?.featureFlags) ? snap.featureFlags : [];
  if (list.length === 0) return fallback;
  const target = String(flagKey).trim().toUpperCase();
  const match = list.find((f) => String(f?.flagKey || f?.flag_key || '').trim().toUpperCase() === target);
  if (!match) return fallback;
  if (!match.enabled) return false;
  const rollout = Number(match.rollout ?? 100);
  if (!Number.isFinite(rollout) || rollout >= 100) return true;
  if (rollout <= 0) return false;
  let seed = 0;
  try {
    const idStr =
      (typeof window !== 'undefined' &&
        (window.localStorage.getItem('kids_current_account_id_v14') ||
          window.localStorage.getItem('kids_device_id_v1'))) ||
      target;
    for (let i = 0; i < idStr.length; i += 1) seed = (seed * 31 + idStr.charCodeAt(i)) % 100;
  } catch {
    seed = 0;
  }
  return seed < rollout;
}

export function getSystemSpeechDefaults(snap = currentSnapshot) {
  const cfg = snap?.systemConfig || {};
  return {
    speechRateEn: Math.max(0.5, Math.min(1.6, Number(cfg.speechRateEn) || 1.04)),
    speechRateZh: Math.max(0.5, Math.min(1.6, Number(cfg.speechRateZh) || 1.02)),
    autoSpeakOnCard: cfg.autoSpeakOnCard !== false,
    soundEffectsEnabled: cfg.soundEffectsEnabled !== false
  };
}

export function getActiveAiPersonas(snap = currentSnapshot) {
  const list = Array.isArray(snap?.aiAgents) ? snap.aiAgents : [];
  return list.filter((a) => a && String(a.status || 'active').toLowerCase() === 'active');
}

export function getLiveLessons(snap = currentSnapshot) {
  return Array.isArray(snap?.lessons) ? snap.lessons : [];
}

export function getLiveAgeGroups(snap = currentSnapshot) {
  return Array.isArray(snap?.ageGroups) ? snap.ageGroups : [];
}

export function isModuleEnabled(moduleKey, snap = currentSnapshot) {
  if (!moduleKey || moduleKey === 'home') return true;
  if (moduleKey === 'ai_copilot' && !isFeatureFlagEnabled('ENABLE_AI_COPILOT', true, snap)) {
    return false;
  }
  if (moduleKey === 'co_study' && !isFeatureFlagEnabled('ENABLE_CO_STUDY_P2P', true, snap)) {
    return false;
  }
  const list = Array.isArray(snap?.moduleControls) ? snap.moduleControls : [];
  if (list.length === 0) return true;
  const match = list.find((m) => m.moduleKey === moduleKey);
  return match ? Boolean(match.enabled) : true;
}

export function applyVocabOverrides(baseList = [], snap = currentSnapshot) {
  const overrides = Array.isArray(snap?.vocabOverrides) ? snap.vocabOverrides : [];
  if (overrides.length === 0) return baseList;

  const deletedIds = new Set();
  const deletedWords = new Set();
  const upsertById = new Map();
  const upsertByWord = new Map();

  for (const item of overrides) {
    const wKey = String(item.word || '').trim().toLowerCase();
    if (item.action === 'delete') {
      if (item.id) deletedIds.add(String(item.id));
      if (wKey) deletedWords.add(wKey);
    } else {
      if (item.id) upsertById.set(String(item.id), item);
      if (wKey) upsertByWord.set(wKey, item);
    }
  }

  const matchedOverrideIds = new Set();
  const merged = [];

  for (const base of baseList) {
    const bId = String(base.id || '');
    const bWord = String(base.word || '').trim().toLowerCase();
    if (deletedIds.has(bId) || deletedWords.has(bWord)) continue;

    const hit = upsertById.get(bId) || upsertByWord.get(bWord);
    if (hit) {
      matchedOverrideIds.add(hit.id);
      merged.push({ ...base, ...hit, id: base.id || hit.id, isLiveEdited: true });
    } else {
      merged.push(base);
    }
  }

  const brandNew = overrides
    .filter((o) => o.action !== 'delete' && !matchedOverrideIds.has(o.id))
    .map((o) => ({
      ...o,
      isCustom: true,
      isLiveAdded: true
    }));

  return [...brandNew, ...merged];
}

export function applyChineseOverrides(baseList = [], snap = currentSnapshot) {
  const overrides = Array.isArray(snap?.chineseOverrides) ? snap.chineseOverrides : [];
  if (overrides.length === 0) return baseList;

  const deletedIds = new Set();
  const deletedHanzi = new Set();
  const upsertById = new Map();
  const upsertByHanzi = new Map();

  for (const item of overrides) {
    const hKey = String(item.hanzi || '').trim();
    if (item.action === 'delete') {
      if (item.id) deletedIds.add(String(item.id));
      if (hKey) deletedHanzi.add(hKey);
    } else {
      if (item.id) upsertById.set(String(item.id), item);
      if (hKey) upsertByHanzi.set(hKey, item);
    }
  }

  const matchedIds = new Set();
  const merged = [];

  for (const base of baseList) {
    const bId = String(base.id || '');
    const bHanzi = String(base.hanzi || '').trim();
    if (deletedIds.has(bId) || deletedHanzi.has(bHanzi)) continue;

    const hit = upsertById.get(bId) || upsertByHanzi.get(bHanzi);
    if (hit) {
      matchedIds.add(hit.id);
      merged.push({
        ...base,
        ...hit,
        id: base.id || hit.id,
        example: hit.example || base.example,
        isLiveEdited: true
      });
    } else {
      merged.push(base);
    }
  }

  const brandNew = overrides
    .filter((o) => o.action !== 'delete' && !matchedIds.has(o.id))
    .map((o) => {
      const hanziClean = String(o.hanzi || '').trim();
      const traditional = String(o.traditional || hanziClean).trim();
      const pinyin = String(o.pinyin || '').trim();
      const hanViet = String(o.hanViet || '').trim();
      const meaning = String(o.meaning || '').trim();
      const radical = String(o.radical || '').trim();
      const exZh = o.example?.zh || o.exampleZh || hanziClean;
      const exPy = o.example?.pinyin || o.examplePinyin || pinyin;
      const exVi = o.example?.vi || o.exampleVi || meaning;
      const pinyinNorm = normalizeSearchText(pinyin);
      const pinyinNoSpace = pinyinNorm.replace(/[^a-z0-9]/g, '');
      const pinyinInitials = pinyinNorm
        .split(/\s+/)
        .filter(Boolean)
        .map((s) => s[0])
        .join('');
      return {
        id: o.id,
        hanzi: hanziClean,
        hanziClean,
        traditional,
        tradClean: traditional,
        radical,
        radicalNorm: normalizeSearchText(radical),
        pinyin,
        pinyinNorm,
        pinyinNoSpace,
        pinyinTones: pinyinNorm,
        pinyinTonesNoSpace: pinyinNoSpace,
        pinyinInitials,
        hanViet,
        hanVietNorm: normalizeSearchText(hanViet),
        meaning,
        meaningNorm: normalizeSearchText(meaning),
        hsk: Number(o.hsk) || 1,
        hsk30Band: Number(o.hsk) || 1,
        topic: o.category || 'HSK Live',
        category: o.category || 'HSK Live',
        pos: 'Từ vựng biên tập',
        strokes: Number(o.strokes) || 6,
        charCount: Array.from(hanziClean).length || 1,
        exampleZh: exZh,
        examplePinyin: exPy,
        exampleVi: exVi,
        exampleNorm: normalizeSearchText(`${exZh} ${exPy} ${exVi}`),
        example: { zh: exZh, pinyin: exPy, vi: exVi },
        isCustom: true,
        isLiveAdded: true
      };
    });

  return [...brandNew, ...merged];
}

export function applyVideoOverrides(baseList = [], snap = currentSnapshot) {
  const overrides = Array.isArray(snap?.videoOverrides) ? snap.videoOverrides : [];
  if (overrides.length === 0) return baseList;

  const deletedIds = new Set();
  const upsertById = new Map();
  for (const item of overrides) {
    if (item.action === 'delete') deletedIds.add(String(item.id));
    else upsertById.set(String(item.id), item);
  }

  const matchedIds = new Set();
  const merged = [];

  for (const base of baseList) {
    const bId = String(base.id || '');
    if (deletedIds.has(bId)) continue;
    const hit = upsertById.get(bId);
    if (hit) {
      matchedIds.add(hit.id);
      merged.push({ ...base, ...hit, id: base.id, isLiveEdited: true });
    } else {
      merged.push(base);
    }
  }

  const brandNew = overrides
    .filter((o) => o.action !== 'delete' && !matchedIds.has(o.id))
    .map((o) => ({
      ...o,
      objectives: o.objectives || ['Bài giảng video song ngữ được xuất bản bởi Admin'],
      keyPoints: o.keyPoints || [o.summary || 'Xem video và luyện phát âm theo mẫu câu bên dưới.'],
      practicePhrases: Array.isArray(o.practicePhrases) ? o.practicePhrases : []
    }));

  return [...brandNew, ...merged];
}
