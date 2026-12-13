/**
 * hsk30DailyReviewService.js — Hệ Thống Nhắc Nhở Ôn Tập Tiếng Trung HSK 3.0 Mỗi Ngày Siêu Chi Tiết
 *
 * Tính năng cốt lõi:
 * - Lộ trình ôn tập 4 Ca/ngày tùy chỉnh giờ & mức độ (Cơ Bản HSK 1–3 · Trung Cấp HSK 4–6 · Nâng Cao HSK 7–9)
 * - Tự động sinh danh sách việc cần ôn HÔM NAY:
 *   1. Từ đến hạn ôn tập giãn cách SRS (D1 · D3 · D7 · D14 · D30) chống quên 95%
 *   2. Từ mới cần nạp hôm nay (đúng theo tiến trình Cơ Bản -> Trung Cấp -> Nâng Cao)
 *   3. Chữ Hán cần tập viết từng nét hôm nay (trích trực tiếp từ từ mới + bảng viết tay HSK 3.0)
 *   4. Bài học Giáo Trình HSK 3.0 tiếp theo chưa hoàn thành
 * - Đồng bộ 1 chạm vào Bộ Báo Thức Chuông Cute Hệ Thống + Cloudflare Apple Push (APNs 24/7) + Lịch Gốc iPhone (.ics)
 */

import { CHINESE_DICTIONARY_DATABASE } from '../constants/chineseDictionaryDatabase.js';
import { HSK30_HANDWRITING_CORE_TIERS } from '../constants/hsk30OfficialMasterData.js';
import { extractAllCjkChars } from '../utils/hanziWritingCatalog.js';
import {
  getTodayDateStr,
  upsertDailyPlanItem,
  deleteDailyPlanItem,
  dispatchRichPlannerNotification,
  requestIphoneRichNotifications
} from './dailyPlannerService.js';
import { downloadIphoneCalendarIcs } from '../utils/plannerExcelEngine.js';
import { awardLearningStars } from './learningProgressHub.js';

export const HSK30_DAILY_REVIEW_KEY = 'kids_hsk30_daily_review_v16';
export const HSK30_DAILY_REVIEW_EVENT = 'kids-hsk30-daily-review-updated';

// Spaced repetition intervals in days: D1 -> D3 -> D7 -> D14 -> D30
export const HSK_SRS_STAGES = [
  { stage: 0, code: 'D1', days: 1, label: 'Ôn Sau 1 Ngày (D1)' },
  { stage: 1, code: 'D3', days: 3, label: 'Ôn Sau 3 Ngày (D3)' },
  { stage: 2, code: 'D7', days: 7, label: 'Ôn Sau 7 Ngày (D7)' },
  { stage: 3, code: 'D14', days: 14, label: 'Ôn Sau 14 Ngày (D14)' },
  { stage: 4, code: 'D30', days: 30, label: 'Củng Cố Dài Hạn (D30)' }
];

export const DEFAULT_HSK_REMINDER_SLOTS = [
  {
    id: 'slot_morning',
    plannerId: 'hsk30_rev_morning',
    time: '07:30',
    endTime: '07:50',
    enabled: true,
    icon: '🌅',
    title: 'Ca Sáng HSK 3.0: Nạp Từ Mới & Nghe Thanh Điệu',
    shortTitle: 'Ca Sáng · Từ Mới',
    desc: 'Nghe giọng Bắc Kinh & đọc nhẩm nhóm từ mới hôm nay theo đúng chủ đề Cơ Bản → Nâng Cao.',
    bellTone: 'morning_bird',
    remindBefore: 5
  },
  {
    id: 'slot_noon',
    plannerId: 'hsk30_rev_noon',
    time: '12:30',
    endTime: '12:45',
    enabled: true,
    icon: '✍️',
    title: 'Ca Trưa HSK 3.0: Tập Viết Hán Tự Chuẩn Bút Thuận',
    shortTitle: 'Ca Trưa · Tập Viết',
    desc: 'Luyện viết từng nét trên ô chữ Mễ cho các chữ Hán trọng tâm của hôm nay.',
    bellTone: 'music_box',
    remindBefore: 5
  },
  {
    id: 'slot_afternoon',
    plannerId: 'hsk30_rev_afternoon',
    time: '17:30',
    endTime: '18:00',
    enabled: true,
    icon: '📚',
    title: 'Ca Chiều HSK 3.0: 1 Bài Giáo Trình & 5 Bài Tập',
    shortTitle: 'Ca Chiều · Giáo Trình',
    desc: 'Học công thức ngữ pháp 3.0, nghe hội thoại 2 vai Nam/Nữ và hoàn thành 5 bài tập tương tác.',
    bellTone: 'anime_chime',
    remindBefore: 5
  },
  {
    id: 'slot_evening',
    plannerId: 'hsk30_rev_evening',
    time: '20:30',
    endTime: '20:50',
    enabled: true,
    icon: '🔁',
    title: 'Ca Tối HSK 3.0: Ôn Tập SRS Chống Quên (D1–D30)',
    shortTitle: 'Ca Tối · Ôn SRS',
    desc: 'Rà soát lại từ đến hạn ôn SRS, đánh dấu đã thuộc và giữ vững chuỗi Streak mỗi ngày!',
    bellTone: 'kitty_bell',
    remindBefore: 5
  }
];

export const DEFAULT_HSK_DAILY_STATE = {
  levelTrack: 'basic', // 'basic' | 'intermediate' | 'advanced' | 'all'
  dailyWordGoal: 10,
  dailyWriteGoal: 5,
  syncedToSystemAlarm: false,
  lastSyncedAt: null,
  slots: DEFAULT_HSK_REMINDER_SLOTS,
  completedSlotsByDate: {}, // { 'YYYY-MM-DD': ['slot_morning', ...] }
  srsRecords: {} // { [entryId]: { stage: 0..4, nextReviewDate: 'YYYY-MM-DD', lastReviewedDate: 'YYYY-MM-DD', reviews: 1 } }
};

function addDaysToDateStr(dateStr, days) {
  const [y, m, d] = String(dateStr || getTodayDateStr())
    .split('-')
    .map((n) => parseInt(n, 10));
  const dt = new Date(y, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() + Number(days || 0));
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export function loadHskDailyReviewState() {
  try {
    const raw = localStorage.getItem(HSK30_DAILY_REVIEW_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const mergedSlots = DEFAULT_HSK_REMINDER_SLOTS.map((def) => {
        const saved = Array.isArray(parsed.slots) ? parsed.slots.find((s) => s.id === def.id) : null;
        return saved ? { ...def, ...saved } : def;
      });
      return {
        ...DEFAULT_HSK_DAILY_STATE,
        ...parsed,
        slots: mergedSlots,
        completedSlotsByDate: parsed.completedSlotsByDate || {},
        srsRecords: parsed.srsRecords || {}
      };
    }
  } catch {}
  return {
    ...DEFAULT_HSK_DAILY_STATE,
    slots: DEFAULT_HSK_REMINDER_SLOTS.map((s) => ({ ...s }))
  };
}

export function saveHskDailyReviewState(nextState) {
  try {
    localStorage.setItem(HSK30_DAILY_REVIEW_KEY, JSON.stringify(nextState));
  } catch {}
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(HSK30_DAILY_REVIEW_EVENT, { detail: nextState }));
  }
  return nextState;
}

export function updateHskDailyConfig(partial) {
  const cur = loadHskDailyReviewState();
  return saveHskDailyReviewState({ ...cur, ...partial });
}

export function updateHskReminderSlot(slotId, partial) {
  const cur = loadHskDailyReviewState();
  const nextSlots = cur.slots.map((s) => (s.id === slotId ? { ...s, ...partial } : s));
  return saveHskDailyReviewState({ ...cur, slots: nextSlots });
}

export function toggleHskDailySlotDone(slotId, dateStr = getTodayDateStr()) {
  const cur = loadHskDailyReviewState();
  const todayArr = Array.isArray(cur.completedSlotsByDate[dateStr]) ? cur.completedSlotsByDate[dateStr] : [];
  const exists = todayArr.includes(slotId);
  const nextToday = exists ? todayArr.filter((id) => id !== slotId) : [...todayArr, slotId];
  const nextState = saveHskDailyReviewState({
    ...cur,
    completedSlotsByDate: {
      ...cur.completedSlotsByDate,
      [dateStr]: nextToday
    }
  });
  if (!exists) {
    awardLearningStars(4, 'hsk30_daily_slot', `Hoàn thành ca ôn HSK 3.0 (${slotId})`);
  }
  return { state: nextState, isNowDone: !exists };
}

/**
 * Mark a Chinese vocabulary word as reviewed today -> schedules its next SRS review (D1 -> D3 -> D7 -> D14 -> D30)
 */
export function recordHskWordReviewed(entryId, remembered = true) {
  const cur = loadHskDailyReviewState();
  const today = getTodayDateStr();
  const existing = cur.srsRecords[entryId];
  const prevStage = existing ? Number(existing.stage) || 0 : -1;
  const nextStage = remembered ? Math.min(HSK_SRS_STAGES.length - 1, prevStage + 1) : 0;
  const stageMeta = HSK_SRS_STAGES[nextStage];
  const nextReviewDate = addDaysToDateStr(today, stageMeta.days);

  const nextState = saveHskDailyReviewState({
    ...cur,
    srsRecords: {
      ...cur.srsRecords,
      [entryId]: {
        stage: nextStage,
        code: stageMeta.code,
        lastReviewedDate: today,
        nextReviewDate,
        reviews: (existing?.reviews || 0) + 1
      }
    }
  });
  if (remembered) {
    awardLearningStars(2, 'hsk30_srs_word', `Ôn từ HSK 3.0 (${stageMeta.code})`);
  }
  return { state: nextState, stageMeta, nextReviewDate };
}

export function computeHskReviewStreak(state = loadHskDailyReviewState()) {
  const today = getTodayDateStr();
  let streak = 0;
  for (let offset = 0; offset < 365; offset++) {
    const dStr = addDaysToDateStr(today, -offset);
    const doneList = state.completedSlotsByDate?.[dStr] || [];
    if (doneList.length > 0) {
      streak++;
    } else if (offset === 0) {
      // Allow streak from yesterday if today hasn't been ticked yet
      continue;
    } else {
      break;
    }
  }
  return streak;
}

export function getLast7DaysReviewHeatmap(state = loadHskDailyReviewState()) {
  const today = getTodayDateStr();
  const dayNames = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  const out = [];
  for (let offset = 6; offset >= 0; offset--) {
    const dStr = addDaysToDateStr(today, -offset);
    const [y, m, d] = dStr.split('-').map((n) => parseInt(n, 10));
    const dt = new Date(y, m - 1, d);
    const doneCount = (state.completedSlotsByDate?.[dStr] || []).length;
    out.push({
      dateStr: dStr,
      dayLabel: dayNames[dt.getDay()],
      dayNum: d,
      doneCount,
      isToday: offset === 0
    });
  }
  return out;
}

function matchesLevelTrack(band, track) {
  if (track === 'basic') return band <= 3;
  if (track === 'intermediate') return band >= 4 && band <= 6;
  if (track === 'advanced') return band >= 7;
  return true;
}

/**
 * Generates TODAY's complete, actionable HSK 3.0 daily study & review mission!
 */
export function buildTodayHsk30ReviewPlan({
  state = loadHskDailyReviewState(),
  masteredIds = new Set(),
  lessonProgressMap = {},
  lessons = []
} = {}) {
  const today = getTodayDateStr();
  const track = state.levelTrack || 'basic';
  const wordGoal = Math.max(5, Number(state.dailyWordGoal) || 10);
  const writeGoal = Math.max(3, Number(state.dailyWriteGoal) || 5);

  // 1. SRS Due Review Words (reviewed previously & due today or overdue)
  const entryById = new Map(CHINESE_DICTIONARY_DATABASE.map((e) => [e.id, e]));
  const dueSrsWords = [];
  let reviewedTodayCount = 0;

  for (const [id, rec] of Object.entries(state.srsRecords || {})) {
    if (rec?.lastReviewedDate === today) reviewedTodayCount++;
    if (rec?.nextReviewDate && rec.nextReviewDate <= today) {
      const entry = entryById.get(id);
      if (entry) {
        dueSrsWords.push({ entry, srs: rec });
      }
    }
  }
  dueSrsWords.sort((a, b) => String(a.srs.nextReviewDate).localeCompare(String(b.srs.nextReviewDate)));

  // 2. Today's New Words (strictly ordered Basic -> Advanced inside selected track)
  const trackPool = CHINESE_DICTIONARY_DATABASE.filter((e) =>
    matchesLevelTrack(Number(e.hsk30Band) || Number(e.hsk) || 1, track)
  ).sort((a, b) => {
    const ba = Number(a.hsk30Band) || Number(a.hsk) || 1;
    const bb = Number(b.hsk30Band) || Number(b.hsk) || 1;
    if (ba !== bb) return ba - bb;
    return (Number(a.hsk) || 1) - (Number(b.hsk) || 1);
  });

  const unmasteredPool = trackPool.filter(
    (e) => !masteredIds.has(e.id) && state.srsRecords?.[e.id]?.lastReviewedDate !== today
  );
  const todayNewWords = (unmasteredPool.length > 0 ? unmasteredPool : trackPool).slice(0, wordGoal);

  // 3. Today's Handwriting Characters (extracted from today's new words + official core handwriting tier)
  const charSet = new Set();
  for (const w of todayNewWords) {
    const clean = String(w.hanzi || '').split('/')[0];
    for (const ch of extractAllCjkChars(clean)) {
      charSet.add(ch);
      if (charSet.size >= writeGoal) break;
    }
    if (charSet.size >= writeGoal) break;
  }
  if (charSet.size < writeGoal) {
    const tierIdx = track === 'advanced' ? 2 : track === 'intermediate' ? 1 : 0;
    const fallbackChars = Array.from(HSK30_HANDWRITING_CORE_TIERS[tierIdx]?.chars || '');
    for (const ch of fallbackChars) {
      charSet.add(ch);
      if (charSet.size >= writeGoal) break;
    }
  }
  const todayWriteChars = Array.from(charSet).slice(0, writeGoal);

  // 4. Today's Next Uncompleted HSK 3.0 Lesson (zero eager 550KB DB pull when called from Dictionary!)
  const lessonList = Array.isArray(lessons) ? lessons : [];
  const trackLessons = lessonList
    .filter((l) => matchesLevelTrack(l.band, track))
    .sort((a, b) => a.lessonNumber - b.lessonNumber);
  const nextLesson =
    trackLessons.find((l) => !lessonProgressMap?.[l.id]?.completed) ||
    trackLessons[0] ||
    lessonList[0] ||
    null;

  // 5. Next Upcoming Reminder Countdown
  const now = new Date();
  const nowMins = now.getHours() * 60 + now.getMinutes();
  const todayCompletedSlots = state.completedSlotsByDate?.[today] || [];
  const enabledSlots = (state.slots || []).filter((s) => s.enabled !== false);

  let nextUpcomingSlot = null;
  let minDiff = Infinity;
  for (const sl of enabledSlots) {
    const [hh, mm] = String(sl.time || '07:30').split(':').map((n) => parseInt(n, 10) || 0);
    let diff = hh * 60 + mm - nowMins;
    if (diff < 0) diff += 24 * 60; // tomorrow
    if (diff < minDiff) {
      minDiff = diff;
      nextUpcomingSlot = {
        ...sl,
        minutesAway: diff,
        isTomorrow: hh * 60 + mm < nowMins
      };
    }
  }

  return {
    today,
    track,
    dueSrsWords,
    todayNewWords,
    todayWriteChars,
    nextLesson,
    reviewedTodayCount,
    todayCompletedSlots,
    enabledSlotCount: enabledSlots.length,
    nextUpcomingSlot,
    streakDays: computeHskReviewStreak(state),
    heatmap7d: getLast7DaysReviewHeatmap(state),
    totalTrackedSrsWords: Object.keys(state.srsRecords || {}).length
  };
}

/**
 * Syncs all enabled HSK 3.0 Daily Review slots into the Global Daily Planner & Cloudflare 24/7 Apple Push (APNs) Engine!
 */
export async function syncHskReviewToDailyPlanner(state = loadHskDailyReviewState(), { requestPush = false } = {}) {
  const trackName =
    state.levelTrack === 'basic'
      ? 'Cơ Bản (HSK 1–3)'
      : state.levelTrack === 'intermediate'
        ? 'Trung Cấp (HSK 4–6)'
        : state.levelTrack === 'advanced'
          ? 'Nâng Cao (HSK 7–9)'
          : 'Toàn Diện (HSK 1–9)';

  let syncedCount = 0;
  for (const slot of state.slots || []) {
    if (slot.enabled === false) {
      await deleteDailyPlanItem(slot.plannerId).catch(() => {});
      continue;
    }
    await upsertDailyPlanItem({
      id: slot.plannerId,
      startTime: slot.time,
      endTime: slot.endTime,
      category: 'study',
      title: `${slot.icon} ${slot.title}`,
      detail: `[${trackName} • Mục tiêu ${state.dailyWordGoal} từ & ${state.dailyWriteGoal} chữ Hán/ngày] ${slot.desc}`,
      priority: 'high',
      days: ['daily'],
      bellTone: slot.bellTone || 'kitty_bell',
      remindBefore: Number(slot.remindBefore) || 5,
      calories: 0,
      waterMl: 0,
      enabled: true
    });
    syncedCount++;
  }

  let pushResult = null;
  if (requestPush) {
    pushResult = await requestIphoneRichNotifications();
  }

  const nextState = updateHskDailyConfig({
    syncedToSystemAlarm: true,
    lastSyncedAt: Date.now()
  });

  return { syncedCount, pushResult, state: nextState };
}

/**
 * Exports all enabled HSK 3.0 Daily Review alarms as a native Apple iPhone Calendar (.ics) file!
 */
export function exportHskReviewIphoneIcs(state = loadHskDailyReviewState()) {
  const trackName =
    state.levelTrack === 'basic'
      ? 'Cơ Bản HSK 1–3'
      : state.levelTrack === 'intermediate'
        ? 'Trung Cấp HSK 4–6'
        : state.levelTrack === 'advanced'
          ? 'Nâng Cao HSK 7–9'
          : 'Toàn Diện HSK 1–9';

  const items = (state.slots || [])
    .filter((s) => s.enabled !== false)
    .map((s) => ({
      id: s.plannerId,
      startTime: s.time,
      endTime: s.endTime,
      category: 'study',
      title: `${s.icon} ${s.title}`,
      detail: `[Lộ trình ${trackName} • ${state.dailyWordGoal} từ + ${state.dailyWriteGoal} chữ viết tay/ngày] ${s.desc}`,
      days: ['daily'],
      remindBefore: Number(s.remindBefore) || 5,
      enabled: true
    }));

  return downloadIphoneCalendarIcs(items);
}

/**
 * Plays a live cute bell + rich reminder preview for a specific HSK 3.0 slot
 */
export async function testHskReminderBell(slot) {
  return dispatchRichPlannerNotification(
    {
      id: slot.plannerId || slot.id,
      category: 'study',
      startTime: slot.time,
      endTime: slot.endTime,
      title: `${slot.icon} ${slot.title}`,
      detail: slot.desc,
      bellTone: slot.bellTone || 'kitty_bell'
    },
    { advanceMinutes: 0, playSound: true }
  );
}
