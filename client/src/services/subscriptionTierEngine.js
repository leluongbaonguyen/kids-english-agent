/**
 * subscriptionTierEngine.js — 3-Tier Learning Plans, Strict Level-1 Progression Lock & Top-Up Engine (v115)
 *
 * Divides the ENTIRE platform cleanly across 3 structured tiers:
 *   1. CƠ BẢN (`basic`)      — Foundation (L1–L2, HSK 1–2, 2 exercise modes, 60 stages, 20 starter exams)
 *   2. NÂNG CAO (`advanced`) — Mastery    (L1–L4, HSK 1–5, 6 exercise modes, 180 stages, 500 exams/suite, 6 games)
 *   3. VIP PRO (`vip_pro`)   — Unlimited  (L1–L6 + 4 enrichment, HSK 1–9 CTI 3.0, 300 stages, 3,700+ exams, 10 games, Zoom, Word Export)
 *
 * Dual-Gate Architecture:
 *   - Gate 1 (Sequential Mastery Lock): Only Level 1 (L1 & HSK 1) starts unlocked by default!
 *     Next level auto-unlocks automatically upon completing >=80% (EN) or >=75% (HSK) of the prior level.
 *   - Gate 2 (Subscription Tier Entitlement): Unlocks higher courses, exercises, exams & VIP AI tools
 *     immediately upon top-up approval or redeeming an Admin Activation Code.
 */

import { hasWindow } from '../utils/commonHelpers.js';
import { apiRequest } from './apiClient.js';

export const SUBSCRIPTION_STATE_KEY = 'kids_subscription_state_v115';
export const SUBSCRIPTION_EVENT = 'kids-subscription-updated';
export const OPEN_SUBSCRIPTION_MODAL_EVENT = 'kids-open-subscription-modal';

export const TIER_RANK = Object.freeze({
  basic: 1,
  advanced: 2,
  vip_pro: 3
});

export const EN_LEVEL_ORDER = ['L1', 'L2', 'L3', 'L4', 'L5', 'L6'];
export const EN_ENRICHMENT_TRACKS = new Set(['COLOR', 'NUM', 'BIO', 'ENC']);

export const DEFAULT_BILLING_CONFIG = Object.freeze({
  strictSequentialLock: true,
  enAutoUnlockThresholdPct: 80,
  hskAutoUnlockThresholdPct: 75,
  autoPurge24hEnabled: true,
  purgeMaxAgeHours: 24,
  bankName: 'MB Bank (Ngân Hàng Quân Đội)',
  bankCode: 'MB',
  bankAccountNumber: '0999888666',
  bankAccountName: 'KIDS ACADEMY PRO EDUCATION',
  supportZalo: '0999.888.666',
  pricesVnd: {
    basic: 0,
    advanced: 199000,
    vip_pro: 499000
  },
  durationDays: {
    basic: 0,
    advanced: 90,
    vip_pro: 365
  }
});

export const SUBSCRIPTION_TIERS = Object.freeze([
  {
    id: 'basic',
    rank: 1,
    name: 'Cơ Bản',
    badge: 'Khởi Đầu',
    icon: '🌸',
    tagline: 'Nền tảng Song Ngữ chuẩn học thuật — bắt đầu từ Cấp 1',
    defaultPriceVnd: 0,
    defaultDurationLabel: 'Miễn phí trọn đời',
    accentBorder: 'border-pink-300/35',
    accentBg: 'from-pink-500/12 to-slate-900/40',
    pillCls: 'bg-pink-500/18 text-pink-200 border-pink-300/40',
    limits: {
      maxEnLevelIndex: 1, // L1..L2
      enrichmentUnlocked: false,
      maxHskLevel: 2, // HSK 1..2
      maxExerciseModes: 2,
      maxArenaStage: 60,
      allowedGames: ['memory', 'quiz', 'dino'],
      maxExamsPerSuite: 20,
      examDifficulties: ['co_ban', 'chuan'],
      maxScenarios: 100,
      maxVideos: 15,
      aiDailyQuota: 30,
      canExportDocx: false,
      canUseZoom: false,
      canUseConnectedSpeech: false,
      canUseVideoTranslator: false
    },
    division: {
      courses: 'Tiếng Anh L1–L2 (Pre-A1→A1) · Tiếng Trung HSK 1–2 · 44 IPA & Pinyin cơ bản (mở tuần tự từ Cấp 1)',
      exercises: '2 dạng bài tập cốt lõi · Ải 1–60 · 3 Game nền tảng · 100 Tình huống cơ bản',
      exams: 'Đề thi mẫu nền tảng HSK 1–2 & Tiếng Anh cơ bản (20 bộ/kỳ)',
      aiAndTools: 'Gia sư AI cơ bản (30 lượt/ngày) · Từ điển song ngữ · Sổ lỗi sai · 20 nền giao diện'
    }
  },
  {
    id: 'advanced',
    rank: 2,
    name: 'Nâng Cao',
    badge: 'Phổ Biến Nhất',
    icon: '💎',
    tagline: 'Bứt tốc A0→B2 & HSK 1–5 kèm luyện đề chuẩn quốc tế',
    defaultPriceVnd: 199000,
    defaultDurationLabel: '90 ngày (3 tháng)',
    accentBorder: 'border-pink-400/65',
    accentBg: 'from-pink-500/20 via-fuchsia-500/14 to-slate-900/45',
    pillCls: 'bg-gradient-to-r from-pink-500/30 to-fuchsia-500/30 text-pink-100 border-pink-300/60',
    limits: {
      maxEnLevelIndex: 3, // L1..L4
      enrichmentUnlocked: true,
      maxHskLevel: 5, // HSK 1..5
      maxExerciseModes: 6,
      maxArenaStage: 180,
      allowedGames: ['memory', 'quiz', 'dino', 'garden', 'pvz', 'tower'],
      maxExamsPerSuite: 500,
      examDifficulties: ['co_ban', 'chuan', 'kha', 'kho'],
      maxScenarios: 500,
      maxVideos: 50,
      aiDailyQuota: 200,
      canExportDocx: true,
      canUseZoom: false,
      canUseConnectedSpeech: true,
      canUseVideoTranslator: false
    },
    division: {
      courses: 'Tiếng Anh L1–L4 (A0→B2) + Kho bổ trợ · Tiếng Trung HSK 1–5 · Lý thuyết & 97 mẫu Nối–Bỏ từ · 214 Bộ thủ',
      exercises: 'Đủ 6 dạng Siêu Bài Tập · Ải 1–180 · 6 Game 3D (gồm Vườn 600 loài & PvZ) · 500 Tình huống SQLite',
      exams: 'Mở khóa HSK 1–5 & 500 bộ đề IELTS / TOEIC / VSTEP · Chấm lỗi 6 tầng · Xuất Word .docx',
      aiAndTools: 'Gia sư AI nâng cao (200 lượt/ngày) · Chấm phát âm AI · Phòng học 2–6 máy · 50 Video HD'
    }
  },
  {
    id: 'vip_pro',
    rank: 3,
    name: 'VIP Pro',
    badge: 'Toàn Diện Tối Đa',
    icon: '👑',
    tagline: 'Mở toàn bộ học viện A0→C2, HSK 1–9 CTI 3.0 & 3.700+ đề thi',
    defaultPriceVnd: 499000,
    defaultDurationLabel: '365 ngày (Trọn năm)',
    accentBorder: 'border-rose-400/80',
    accentBg: 'from-rose-500/24 via-pink-500/18 to-fuchsia-950/50',
    pillCls: 'bg-gradient-to-r from-rose-400 to-pink-400 text-slate-950 border-white/80',
    limits: {
      maxEnLevelIndex: 5, // L1..L6
      enrichmentUnlocked: true,
      maxHskLevel: 7, // HSK 1..7-9
      maxExerciseModes: 6,
      maxArenaStage: 300,
      allowedGames: ['memory', 'quiz', 'dino', 'garden', 'pvz', 'tower', 'maze', 'monopoly', 'treasure', 'brain_show'],
      maxExamsPerSuite: 9999,
      examDifficulties: ['co_ban', 'chuan', 'kha', 'kho', 'sieu_kho', 'dia_nguc', 'thien_ngan_ha', 'sieu_cap_vu_tru'],
      maxScenarios: 1000,
      maxVideos: 100,
      aiDailyQuota: 9999,
      canExportDocx: true,
      canUseZoom: true,
      canUseConnectedSpeech: true,
      canUseVideoTranslator: true
    },
    division: {
      courses: 'Full Tiếng Anh L1–L6 (A0→C2) + 4 Kho bổ trợ · Full HSK 1–9 CTI 3.0 (10.896 từ & 200 giáo trình) · 100 Video HD',
      exercises: 'Toàn bộ 300 Ải Chiến Dịch · Đủ 10 Siêu Game 3D (mở chế độ Địa Ngục / Tận Thế) · 1.000 Tình huống SQLite',
      exams: 'Full 3.700+ bộ đề IELTS · TOEIC · VSTEP · Siêu đề Anh & HSK 1–9 (đủ 8 độ khó) · Xuất Word không giới hạn',
      aiAndTools: 'Siêu AI Omni 24/7 không giới hạn · Lớp học Zoom · Dịch phụ đề Video AI · Đồng hồ 3D AI'
    }
  }
]);

export function sanitizeTierId(tier) {
  const clean = String(tier || '').trim().toLowerCase();
  if (clean === 'vip_pro' || clean === 'vip' || clean === 'pro') return 'vip_pro';
  if (clean === 'advanced' || clean === 'nang_cao') return 'advanced';
  return 'basic';
}

export function getTierMeta(tierId) {
  const id = sanitizeTierId(tierId);
  return SUBSCRIPTION_TIERS.find((t) => t.id === id) || SUBSCRIPTION_TIERS[0];
}

export function formatVnd(amount) {
  const n = Math.max(0, Math.round(Number(amount) || 0));
  if (n === 0) return 'Miễn phí';
  return `${n.toLocaleString('vi-VN')}đ`;
}

export function getRequiredTierForEnTrack(trackId) {
  const id = String(trackId || 'L1').toUpperCase();
  if (id === 'L1' || id === 'L2') return 'basic';
  if (id === 'L3' || id === 'L4' || EN_ENRICHMENT_TRACKS.has(id)) return 'advanced';
  return 'vip_pro';
}

export function getRequiredTierForHskLevel(levelNum) {
  const n = Number(levelNum) || 1;
  if (n <= 2) return 'basic';
  if (n <= 5) return 'advanced';
  return 'vip_pro';
}

export function getRequiredTierForArenaStage(stageNum) {
  const n = Number(stageNum) || 1;
  if (n <= 60) return 'basic';
  if (n <= 180) return 'advanced';
  return 'vip_pro';
}

export function getRequiredTierForExamIndex(examNumber, suite = 'ielts') {
  const idx = Number(examNumber) || 1;
  if (suite === 'hsk') return getRequiredTierForHskLevel(examNumber);
  if (idx <= 20) return 'basic';
  if (idx <= 500) return 'advanced';
  return 'vip_pro';
}

export function hasTierAccess(userTier, requiredTier, isAdmin = false) {
  if (isAdmin) return true;
  const uRank = TIER_RANK[sanitizeTierId(userTier)] || 1;
  const rRank = TIER_RANK[sanitizeTierId(requiredTier)] || 1;
  return uRank >= rRank;
}

/**
 * Dual-Gate Evaluator for English Courses (L1..L6 + Enrichment):
 *  - Level 1 (`L1`) is ALWAYS unlocked for everyone!
 *  - Levels L2..L6 require:
 *      (a) Tier Entitlement (`basic` <= L2, `advanced` <= L4, `vip_pro` <= L6)
 *      (b) Sequential Completion of previous level >= thresholdPct (default 80%) UNLESS explicitly unlocked by Admin or autoUnlocked!
 */
export function evaluateEnglishCourseAccess({
  trackId,
  userTier = 'basic',
  isAdmin = false,
  strictSequentialLock = true,
  thresholdPct = 80,
  unlockedLevels = { L1: true, L2: false, L3: false, L4: false, L5: false, L6: false },
  trackMetrics = {}
}) {
  const id = String(trackId || 'L1').toUpperCase();
  const requiredTier = getRequiredTierForEnTrack(id);
  const tierMeta = getTierMeta(requiredTier);

  if (isAdmin) {
    return {
      allowed: true,
      reason: 'ok',
      requiredTier,
      tierMeta,
      prevLevelId: null,
      prevProgressPct: 100,
      thresholdPct,
      summaryText: 'Quyền Siêu Admin (Mở toàn bộ)'
    };
  }

  // Enrichment tracks (COLOR, NUM, BIO, ENC) follow tier + L1 completion
  if (EN_ENRICHMENT_TRACKS.has(id)) {
    if (!hasTierAccess(userTier, requiredTier, false)) {
      return {
        allowed: false,
        reason: 'need_tier',
        requiredTier,
        tierMeta,
        prevLevelId: 'L1',
        prevProgressPct: trackMetrics?.L1?.pct ?? 0,
        thresholdPct,
        summaryText: `Thuộc gói ${tierMeta.icon} ${tierMeta.name} — Nạp gói để mở khóa ngay`
      };
    }
    return {
      allowed: true,
      reason: 'ok',
      requiredTier,
      tierMeta,
      prevLevelId: null,
      prevProgressPct: 100,
      thresholdPct,
      summaryText: 'Đã mở khóa'
    };
  }

  const levelIdx = EN_LEVEL_ORDER.indexOf(id);
  if (levelIdx <= 0) {
    return {
      allowed: true,
      reason: 'ok',
      requiredTier: 'basic',
      tierMeta: getTierMeta('basic'),
      prevLevelId: null,
      prevProgressPct: 100,
      thresholdPct,
      summaryText: 'Cấp đầu tiên — Luôn mở sẵn'
    };
  }

  // Gate 1: Tier Entitlement check
  if (!hasTierAccess(userTier, requiredTier, false)) {
    return {
      allowed: false,
      reason: 'need_tier',
      requiredTier,
      tierMeta,
      prevLevelId: EN_LEVEL_ORDER[levelIdx - 1],
      prevProgressPct: trackMetrics?.[EN_LEVEL_ORDER[levelIdx - 1]]?.pct ?? 0,
      thresholdPct,
      summaryText: `Cần gói ${tierMeta.icon} ${tierMeta.name} để mở khóa ${id}`
    };
  }

  // Gate 2: Sequential Progression Lock (only L1 open initially; auto-unlocks when prev >= thresholdPct)
  const prevId = EN_LEVEL_ORDER[levelIdx - 1];
  const prevMetric = trackMetrics?.[prevId] || null;
  const prevPct = Math.round(Number(prevMetric?.pct || 0));
  const prevCompleted = Boolean(prevMetric?.isCompleted) || prevPct >= thresholdPct;
  const explicitlyUnlocked = Boolean(unlockedLevels?.[id]);

  if (!strictSequentialLock || explicitlyUnlocked || prevCompleted) {
    return {
      allowed: true,
      reason: 'ok',
      requiredTier,
      tierMeta,
      prevLevelId: prevId,
      prevProgressPct: prevPct,
      thresholdPct,
      autoUnlockedNow: !explicitlyUnlocked && prevCompleted,
      summaryText: prevCompleted ? `Tự động mở khóa (đã đạt ${prevPct}% ${prevId})` : 'Đã mở khóa'
    };
  }

  return {
    allowed: false,
    reason: 'need_completion',
    requiredTier,
    tierMeta,
    prevLevelId: prevId,
    prevProgressPct: prevPct,
    thresholdPct,
    summaryText: `Hoàn thành ≥ ${thresholdPct}% cấp ${prevId} để tự mở khóa ${id} (hiện tại: ${prevPct}%)`
  };
}

/**
 * Dual-Gate Evaluator for Chinese HSK 1..7-9:
 *  - HSK 1 ALWAYS starts unlocked!
 *  - HSK 2..7-9 require tier entitlement + completion of previous HSK >= thresholdPct (default 75%).
 */
export function evaluateHskLevelAccess({
  hskLevel = 1,
  userTier = 'basic',
  isAdmin = false,
  strictSequentialLock = true,
  thresholdPct = 75,
  hskLevelsMap = {}
}) {
  const lv = Math.min(7, Math.max(1, Number(hskLevel) || 1));
  const requiredTier = getRequiredTierForHskLevel(lv);
  const tierMeta = getTierMeta(requiredTier);

  if (isAdmin || lv <= 1) {
    return {
      allowed: true,
      reason: 'ok',
      requiredTier,
      tierMeta,
      prevHskLevel: null,
      prevReadinessPct: 100,
      thresholdPct,
      summaryText: lv <= 1 ? 'HSK 1 — Cấp đầu tiên luôn mở sẵn' : 'Quyền Siêu Admin'
    };
  }

  if (!hasTierAccess(userTier, requiredTier, false)) {
    return {
      allowed: false,
      reason: 'need_tier',
      requiredTier,
      tierMeta,
      prevHskLevel: lv - 1,
      prevReadinessPct: 0,
      thresholdPct,
      summaryText: `HSK ${lv === 7 ? '7–9' : lv} thuộc gói ${tierMeta.icon} ${tierMeta.name}`
    };
  }

  const prevKey = `HSK${lv - 1}`;
  const prevObj = hskLevelsMap?.[prevKey] || null;
  const prevPct = Math.round(Number(prevObj?.readinessPct ?? prevObj?.vocabBestPct ?? 0));
  const prevDone = Boolean(prevObj?.isCompleted) || prevPct >= thresholdPct;

  if (!strictSequentialLock || prevDone) {
    return {
      allowed: true,
      reason: 'ok',
      requiredTier,
      tierMeta,
      prevHskLevel: lv - 1,
      prevReadinessPct: prevPct,
      thresholdPct,
      summaryText: prevDone ? `Tự mở khóa sau khi hoàn thành HSK ${lv - 1} (${prevPct}%)` : 'Đã mở khóa'
    };
  }

  return {
    allowed: false,
    reason: 'need_completion',
    requiredTier,
    tierMeta,
    prevHskLevel: lv - 1,
    prevReadinessPct: prevPct,
    thresholdPct,
    summaryText: `Hoàn thành ≥ ${thresholdPct}% HSK ${lv - 1} để tự mở khóa HSK ${lv === 7 ? '7–9' : lv} (hiện tại: ${prevPct}%)`
  };
}

// ============================================================================
// CLIENT SUBSCRIPTION STATE CACHE & CLOUDFLARE SQLITE API SYNC
// ============================================================================

const subscribers = new Set();

function readLocalSubscription() {
  const def = {
    tier: 'basic',
    expiresAt: null,
    walletBalance: 0,
    orders: [],
    billingConfig: { ...DEFAULT_BILLING_CONFIG },
    previewTierOverride: '', // Admin-only preview override
    synced: false,
    updatedAt: 0
  };
  if (!hasWindow()) return def;
  try {
    const raw = window.localStorage?.getItem(SUBSCRIPTION_STATE_KEY);
    if (!raw) return def;
    const parsed = JSON.parse(raw);
    return {
      ...def,
      ...parsed,
      tier: sanitizeTierId(parsed?.tier),
      billingConfig: {
        ...DEFAULT_BILLING_CONFIG,
        ...(parsed?.billingConfig || {}),
        pricesVnd: {
          ...DEFAULT_BILLING_CONFIG.pricesVnd,
          ...(parsed?.billingConfig?.pricesVnd || {})
        },
        durationDays: {
          ...DEFAULT_BILLING_CONFIG.durationDays,
          ...(parsed?.billingConfig?.durationDays || {})
        }
      }
    };
  } catch {
    return def;
  }
}

let cachedState = readLocalSubscription();

function emitSubscriptionUpdate() {
  const snap = { ...cachedState };
  if (hasWindow()) {
    try {
      window.localStorage?.setItem(SUBSCRIPTION_STATE_KEY, JSON.stringify(snap));
      window.dispatchEvent(new CustomEvent(SUBSCRIPTION_EVENT, { detail: snap }));
    } catch {}
  }
  for (const cb of subscribers) {
    try {
      cb(snap);
    } catch {}
  }
}

export function getLocalSubscriptionState() {
  return { ...cachedState };
}

export function getEffectiveUserTier(currentUser = null) {
  if (currentUser?.role === 'admin') {
    return cachedState.previewTierOverride ? sanitizeTierId(cachedState.previewTierOverride) : 'vip_pro';
  }
  const fromUser = currentUser?.subscriptionTier ? sanitizeTierId(currentUser.subscriptionTier) : null;
  const fromCache = sanitizeTierId(cachedState.tier);
  if (fromUser && TIER_RANK[fromUser] > TIER_RANK[fromCache]) return fromUser;
  return fromCache;
}

export function setAdminPreviewTier(tierOrEmpty = '') {
  cachedState = {
    ...cachedState,
    previewTierOverride: tierOrEmpty ? sanitizeTierId(tierOrEmpty) : ''
  };
  emitSubscriptionUpdate();
  return cachedState;
}

export function subscribeSubscriptionState(callback) {
  if (typeof callback !== 'function') return () => {};
  subscribers.add(callback);
  callback({ ...cachedState });
  return () => subscribers.delete(callback);
}

export function openSubscriptionUpgradeModal(detail = {}) {
  if (!hasWindow()) return;
  window.dispatchEvent(new CustomEvent(OPEN_SUBSCRIPTION_MODAL_EVENT, { detail }));
}

export async function fetchMySubscriptionFromServer() {
  try {
    const { data } = await apiRequest('/api/v1/billing/me', { method: 'GET', retries: 1 });
    if (data && typeof data === 'object') {
      cachedState = {
        ...cachedState,
        tier: sanitizeTierId(data.tier || cachedState.tier),
        expiresAt: data.expiresAt || null,
        walletBalance: Number(data.walletBalance) || 0,
        orders: Array.isArray(data.orders) ? data.orders : [],
        billingConfig: {
          ...DEFAULT_BILLING_CONFIG,
          ...(data.billingConfig || {}),
          pricesVnd: {
            ...DEFAULT_BILLING_CONFIG.pricesVnd,
            ...(data.billingConfig?.pricesVnd || {})
          },
          durationDays: {
            ...DEFAULT_BILLING_CONFIG.durationDays,
            ...(data.billingConfig?.durationDays || {})
          }
        },
        synced: true,
        updatedAt: Date.now()
      };
      emitSubscriptionUpdate();
    }
    return { ok: true, state: cachedState };
  } catch (err) {
    return { ok: false, error: err?.message || 'offline', state: cachedState };
  }
}

export async function createTopUpOrder({ targetTier, paymentMethod = 'vietqr', transferNote = '' }) {
  const { data } = await apiRequest('/api/v1/billing/orders', {
    method: 'POST',
    body: JSON.stringify({
      targetTier: sanitizeTierId(targetTier),
      paymentMethod,
      transferNote: String(transferNote || '').trim().slice(0, 220)
    })
  });
  await fetchMySubscriptionFromServer();
  return data;
}

export async function redeemActivationVoucher(code) {
  const { data } = await apiRequest('/api/v1/billing/redeem', {
    method: 'POST',
    body: JSON.stringify({ code: String(code || '').trim().toUpperCase() })
  });
  await fetchMySubscriptionFromServer();
  return data;
}

export async function notifyServerAutoUnlockLevel(levelId, masteryPct) {
  try {
    const { data } = await apiRequest('/api/v1/progression/auto-unlock', {
      method: 'POST',
      body: JSON.stringify({ levelId: String(levelId || '').toUpperCase(), masteryPct: Number(masteryPct) || 0 })
    });
    return { ok: true, data };
  } catch {
    return { ok: false };
  }
}
