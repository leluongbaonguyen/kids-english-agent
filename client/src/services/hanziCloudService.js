/**
 * hanziCloudService.js — Cloud Sync, SM-2 Review Queue & Super-Intelligence Calligraphy Mentor Client (V22.0)
 *
 * Bridges ChineseWritingStudio with Cloudflare Durable Object SQLite backend:
 * - GET  /api/v1/hanzi/profile    -> Cross-device mastery, SM-2 due queue, weakest heatmap & 4 AI drills
 * - POST /api/v1/hanzi/session    -> Persists stroke-by-stroke telemetry + SM-2 interval + WS live sync
 * - POST /api/v1/hanzi/ai-analyze -> Zero-token Super-Intelligence 6-dimension Calligraphy Mentor
 *
 * Includes 100% deterministic offline parity so the studio works seamlessly without internet.
 */

import { getDeviceHeaders } from './deviceIdentity.js';
import { getWritingMasteryMap, safeLocalSet, VAULT_WRITING_KEY } from './userStateVault.js';

export const HANZI_REMOTE_SYNC_EVENT = 'kids-hanzi-mastery-remote-sync';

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

export function computeLocalCalligraphyRank(totalChars = 0, avgScore = 0, perfectRate = 0) {
  if (totalChars >= 200 && avgScore >= 90) return { tier: 'S+', label: 'Thư Thánh Hán Tự', emoji: '👑' };
  if (totalChars >= 80 && avgScore >= 85) return { tier: 'S', label: 'Đại Sư Bút Pháp', emoji: '🐉' };
  if (totalChars >= 30 && avgScore >= 78) return { tier: 'A+', label: 'Hàn Lâm Thư Pháp', emoji: '🏮' };
  if (totalChars >= 10 && avgScore >= 68) return { tier: 'A', label: 'Tiểu Thư Pháp Gia', emoji: '✍️' };
  if (totalChars >= 1 || perfectRate > 0) return { tier: 'B+', label: 'Khởi Bút Tinh Anh', emoji: '🌱' };
  return { tier: 'B', label: 'Tân Bút Khai Mực', emoji: '🖌️' };
}

export function buildLocalHanziProfileSnapshot(masteryMapInput = null, nowMs = Date.now()) {
  const map = masteryMapInput && typeof masteryMapInput === 'object' ? masteryMapInput : getWritingMasteryMap();
  const entries = Object.entries(map)
    .filter(([k, v]) => Boolean(k) && v !== null && v !== undefined)
    .map(([k, v]) => (typeof v === 'object' ? { ...v, char: v.char || k } : { char: k, attempts: 1 }));
  let totalAttempts = 0;
  let totalPerfect = 0;
  let totalMistakes = 0;
  let scoreSum = 0;
  const dueQueue = [];
  const weakPool = [];

  for (const raw of entries) {
    const attempts = Number(raw.attempts) || 0;
    const perfectCount = Number(raw.perfectCount) || 0;
    const mistakes = Number(raw.totalMistakes ?? raw.lastMistakes) || 0;
    const lastScore = Number.isFinite(Number(raw.lastScore))
      ? Number(raw.lastScore)
      : Math.max(40, Math.min(100, 100 - mistakes * 8));
    const bestScore = Math.max(lastScore, Number(raw.bestScore) || lastScore);
    const nextReviewAt = Number(raw.nextReviewAt) || 0;
    const normalized = {
      ...raw,
      attempts,
      perfectCount,
      totalMistakes: mistakes,
      lastScore,
      bestScore,
      sm2IntervalDays: Number(raw.sm2IntervalDays) || 1,
      nextReviewAt,
      mistakeStrokes: raw.mistakeStrokes && typeof raw.mistakeStrokes === 'object' ? raw.mistakeStrokes : {}
    };
    totalAttempts += attempts;
    totalPerfect += perfectCount;
    totalMistakes += mistakes;
    scoreSum += lastScore;
    if (nextReviewAt > 0 && nextReviewAt <= nowMs) dueQueue.push(normalized);
    if (mistakes > 0 || lastScore < 85) weakPool.push(normalized);
  }

  dueQueue.sort((a, b) => a.nextReviewAt - b.nextReviewAt || a.lastScore - b.lastScore);
  weakPool.sort((a, b) => a.lastScore - b.lastScore || b.totalMistakes - a.totalMistakes);

  const totalChars = entries.length;
  const avgScore = totalChars > 0 ? Math.round(scoreSum / totalChars) : 0;
  const perfectRatePct = totalAttempts > 0 ? Math.round((totalPerfect / totalAttempts) * 100) : 0;
  const rank = computeLocalCalligraphyRank(totalChars, avgScore, perfectRatePct);

  const dueStr = dueQueue.slice(0, 6).map((x) => x.char).join('') || '你好中国学习';
  const weakStr = weakPool.slice(0, 6).map((x) => x.char).join('') || '永爱龙福学国';

  return {
    ok: true,
    source: 'local',
    summary: {
      totalChars,
      totalAttempts,
      totalPerfect,
      totalMistakes,
      perfectRatePct,
      avgScore,
      dueReviewCount: dueQueue.length,
      weakCount: weakPool.length,
      rank
    },
    masteryMap: map,
    dueQueue: dueQueue.slice(0, 16),
    weakestChars: weakPool.slice(0, 12),
    recentSessions: [],
    recommendedDrills: [
      {
        id: 'drill_sm2_due',
        badge: dueQueue.length > 0 ? `${dueQueue.length} Chữ Đến Hạn` : 'Khởi Động Chuẩn',
        emoji: '🧠',
        title: 'Ôn Tập Giãn Cách SM-2',
        targetText: dueStr,
        mode: 'quiz',
        reason:
          dueQueue.length > 0
            ? `${dueQueue.length} chữ đã đến chu kỳ ôn tập SM-2 — viết lại 1 lượt để khóa trí nhớ dài hạn!`
            : 'Chưa có chữ quá hạn — khởi động ngay chuỗi 6 chữ nền tảng HSK để kích hoạt lịch SM-2.'
      },
      {
        id: 'drill_weak_fix',
        badge: weakPool.length > 0 ? 'Sửa Điểm Yếu' : '8 Nét Cơ Bản',
        emoji: '🎯',
        title: 'Chữa Lỗi Sai Nét Trọng Tâm',
        targetText: weakStr,
        mode: 'guided',
        reason:
          weakPool.length > 0
            ? `Ưu tiên sửa các chữ có điểm dưới 85 hoặc hay sai bút thuận: ${weakStr}.`
            : 'Luyện 6 chữ kinh điển chứa trọn bộ 8 nét cơ bản 永字八法.'
      },
      {
        id: 'drill_blind_memory',
        badge: 'Trí Nhớ Cơ Bắp',
        emoji: '⚡',
        title: 'Thử Thách Tự Nhớ (Ẩn Nét)',
        targetText: entries.slice(0, 4).map((e) => e.char).join('') || '好好学习',
        mode: 'blind',
        reason: 'Ẩn hoàn toàn nét mẫu để kiểm tra khả năng tự viết tay chuẩn HSK 3.0 (+5 ⭐/chữ).'
      },
      {
        id: 'drill_sentence_flow',
        badge: 'Viết Thành Câu',
        emoji: '📜',
        title: 'Luyện Viết Câu Hoàn Chỉnh',
        targetText: '好好学习，天天向上。',
        mode: 'guided',
        reason: 'Luyện viết nối tiếp từng chữ trong câu, giữ đều tỷ lệ 75% giữa các ô Mễ.'
      }
    ]
  };
}

export function buildLocalHanziAiFallback(payload = {}, localMap = null) {
  const char = Array.from(String(payload?.char || '好').trim())[0] || '好';
  const sentence = String(payload?.sentence || char).trim();
  const strokes = Math.max(1, Number(payload?.strokes) || 6);
  const map = localMap || getWritingMasteryMap();
  const myChar = map[char] || null;
  const strokeNames = Array.isArray(payload?.strokeNames) ? payload.strokeNames : [];
  const mistakeEntries = myChar?.mistakeStrokes
    ? Object.entries(myChar.mistakeStrokes)
        .map(([k, cnt]) => ({ strokeNum: Number(k) + 1, count: Number(cnt) || 0, name: strokeNames[Number(k)] || `Nét #${Number(k) + 1}` }))
        .filter((x) => x.count > 0)
        .sort((a, b) => b.count - a.count)
    : [];
  const topTrap = mistakeEntries[0] || null;
  const snap = buildLocalHanziProfileSnapshot(map);
  const readinessScore = myChar ? Math.min(100, Number(myChar.bestScore) || 82) : Math.max(48, 84 - Math.min(30, strokes * 2));

  return {
    ok: true,
    engine: 'local-super-linear-ai',
    tokenCost: 0,
    char,
    sentence,
    readinessScore,
    rank: snap.summary.rank,
    personalDiagnosis: myChar
      ? `Đã luyện "${char}" ${myChar.attempts} lần (Cao nhất ${myChar.bestScore || 85}/100). ${
          topTrap ? `⚠️ Hay sai nhất ở Nét #${topTrap.strokeNum} (${topTrap.name}) — ${topTrap.count} lần.` : '✨ Nét bút ổn định — sẵn sàng lên chế độ Tự Nhớ!'
        }`
      : `Chữ "${char}" (${strokes} nét) chưa có trong nhật ký. Bắt đầu bằng 1 lượt Dẫn Nét Xanh rồi chuyển sang Kiểm Tra 0 lỗi nhé!`,
    calligraphyArchitecture: `Kết cấu ${payload?.layoutVi || 'cân đối'} (${payload?.layoutZh || '平衡'}) • Tỷ lệ ${payload?.proportionDesc || 'cân bằng trong Ô Mễ'} (${payload?.widthPct || 74}% × ${payload?.heightPct || 76}%).`,
    etymologyAndMemory: `${payload?.radicalLabel ? `Bộ thủ: ${payload.radicalLabel}. ` : ''}${payload?.pinyin || ''}${payload?.hanViet ? ` [${payload.hanViet}]` : ''}${payload?.meaning ? ` — ${payload.meaning}` : ''}. Gắn âm đọc vào nét cuối để nhớ gấp 3 lần!`,
    strokeTraps: [
      topTrap
        ? `🎯 Tập trung sửa Nét #${topTrap.strokeNum} (${topTrap.name}): bấm vào ô nét #${topTrap.strokeNum} để xem lại điểm đặt bút xanh lục.`
        : '🖌️ Giữ chuẩn Ngang trước Sổ sau, Trên trước Dưới sau, Trái trước Phải sau và đóng đáy cuối cùng.',
      '⚖️ Chừa lề thở 12–14% xung quanh khung đỏ Ô Mễ để chữ đứng thanh thoát, không bị ép cạnh.'
    ],
    sentenceCoaching:
      Array.from(sentence).filter((c) => /[\u4e00-\u9fff\u3400-\u4dbf]/.test(c)).length >= 2
        ? `Viết nối tiếp chuỗi "${sentence}": giữ chiều cao đồng đều giữa chữ ít nét & nhiều nét, đặt dấu câu gọn ở góc dưới-trái 1 ô riêng.`
        : `Sau khi đạt ≥90 điểm chữ "${char}", hãy bấm 1 từ ghép HSK 3.0 để rèn viết liền mạch nhiều chữ!`,
    topMistakeStrokes: mistakeEntries.slice(0, 4),
    fourStepPlan: [
      { step: 1, mode: 'animate', title: 'Quan Sát Chuẩn 1x', detail: `Xem hoạt họa ${strokes} nét chuẩn bút thuận.` },
      { step: 2, mode: 'guided', title: 'Tô Dẫn Nét Xanh', detail: 'Đặt bút đúng chấm số 1→N theo mũi tên.' },
      { step: 3, mode: 'quiz', title: 'Kiểm Tra 0 Lỗi', detail: 'Hoàn thiện 100% chuẩn để kích hoạt lịch SM-2.' },
      { step: 4, mode: 'blind', title: 'Tự Nhớ Ẩn Nét', detail: 'Tự viết không nhìn nét mờ để nhận +5 ⭐.' }
    ],
    nextReviewInDays: myChar?.sm2IntervalDays || 1,
    generatedAt: Date.now()
  };
}

function mergeCloudMasteryIntoLocal(cloudMap = {}) {
  if (!cloudMap || typeof cloudMap !== 'object') return getWritingMasteryMap();
  const local = getWritingMasteryMap();
  const merged = { ...local };
  for (const [ch, remote] of Object.entries(cloudMap)) {
    if (!ch || !remote) continue;
    const prev = merged[ch];
    if (!prev || (Number(remote.attempts) || 0) >= (Number(prev.attempts) || 0)) {
      merged[ch] = {
        ...prev,
        ...remote,
        bestScore: Math.max(Number(prev?.bestScore) || 0, Number(remote.bestScore) || 0)
      };
    }
  }
  safeLocalSet(VAULT_WRITING_KEY, merged);
  return merged;
}

export async function fetchHanziCloudProfile() {
  const localFallback = buildLocalHanziProfileSnapshot();
  if (typeof window === 'undefined') return localFallback;
  let token = '';
  try {
    token = localStorage.getItem('v5_auth_token') || '';
  } catch {}
  if (!token) return localFallback;

  try {
    const res = await fetch('/api/v1/hanzi/profile', {
      headers: getAuthHeaders(),
      cache: 'no-store'
    });
    if (!res.ok) return localFallback;
    const data = await res.json();
    if (!data?.ok) return localFallback;
    const mergedMap = mergeCloudMasteryIntoLocal(data.masteryMap || {});
    return {
      ...data,
      source: 'cloudflare-sql',
      masteryMap: mergedMap
    };
  } catch {
    return localFallback;
  }
}

export async function syncHanziPracticeSession(payload = {}) {
  if (typeof window === 'undefined') return null;
  let token = '';
  try {
    token = localStorage.getItem('v5_auth_token') || '';
  } catch {}
  if (!token) return null;

  try {
    const res = await fetch('/api/v1/hanzi/session', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload)
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (data?.ok && data.charEntry?.char) {
      mergeCloudMasteryIntoLocal({ [data.charEntry.char]: data.charEntry });
    }
    return data;
  } catch {
    return null;
  }
}

export async function requestHanziSuperAiAnalysis(payload = {}) {
  const fallback = buildLocalHanziAiFallback(payload);
  if (typeof window === 'undefined') return fallback;
  let token = '';
  try {
    token = localStorage.getItem('v5_auth_token') || '';
  } catch {}
  if (!token) return fallback;

  try {
    const res = await fetch('/api/v1/hanzi/ai-analyze', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload)
    });
    if (!res.ok) return fallback;
    const data = await res.json();
    return data?.ok ? data : fallback;
  } catch {
    return fallback;
  }
}

export function subscribeRemoteHanziSync(listener) {
  if (typeof window === 'undefined' || typeof listener !== 'function') return () => {};
  const handler = (ev) => {
    const detail = ev?.detail;
    if (detail?.charEntry?.char) {
      const merged = mergeCloudMasteryIntoLocal({ [detail.charEntry.char]: detail.charEntry });
      listener({ ...detail, mergedMasteryMap: merged });
    }
  };
  window.addEventListener(HANZI_REMOTE_SYNC_EVENT, handler);
  return () => window.removeEventListener(HANZI_REMOTE_SYNC_EVENT, handler);
}
