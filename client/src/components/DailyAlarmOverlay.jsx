import { useState, useEffect, useRef, useCallback } from 'react';
import { Bell, CheckCircle2, Clock, Calendar, Volume2, X, Sparkles, RotateCcw, StickyNote } from 'lucide-react';
import { ViewportModalPortal } from './ViewportModalPortal.jsx';
import {
  PLANNER_CATEGORIES,
  PLANNER_UPDATED_EVENT,
  getLocalPlanItems,
  getPlannerSettings,
  getTodayDateStr,
  getTodayDayCode,
  isItemActiveOnDay,
  toggleDailyPlanItemDone,
  dispatchRichPlannerNotification,
  syncDailyPlanFromCloud,
  ensureBackgroundWebPushSynced
} from '../services/dailyPlannerService.js';
import {
  getDueNotesAtTime,
  getLocalNotes,
  toggleNoteCompleted,
  recordNotifCompletionReceipt,
  markReceiptUndone
} from '../services/notesService.js';
import {
  claimHiddenReminderSlot,
  clearHiddenReminderFiredCache,
  resolveReminderDeliveryProfile
} from '../services/hiddenReminderEngine.js';
import { CUTE_BELL_TONES, unlockCuteBellAudio, playCuteBellTone } from '../utils/cuteBellAudio.js';
import { awardLearningStars } from '../services/learningProgressHub.js';
import { playMatchSound } from '../utils/gameAudio.js';

function timeToMinutes(hhmm) {
  const [h, m] = String(hhmm || '').split(':').map((n) => parseInt(n, 10));
  if (Number.isNaN(h) || Number.isNaN(m)) return -1;
  return h * 60 + m;
}

function parseHashQueryParams() {
  if (typeof window === 'undefined') return new URLSearchParams();
  const hash = String(window.location.hash || '');
  const qIdx = hash.indexOf('?');
  if (qIdx >= 0) {
    return new URLSearchParams(hash.slice(qIdx + 1));
  }
  return new URLSearchParams(window.location.search || '');
}

function stripHashQueryParams() {
  if (typeof window === 'undefined') return;
  const hash = String(window.location.hash || '');
  const qIdx = hash.indexOf('?');
  if (qIdx >= 0) {
    const cleanHash = hash.slice(0, qIdx);
    try {
      window.history.replaceState(null, '', `${window.location.pathname}${cleanHash}`);
    } catch {}
  }
}

export function DailyAlarmOverlay({ onNavigateTab, addToast }) {
  const [activeAlarm, setActiveAlarm] = useState(null); // { item, advanceMinutes, isTest, kind, stealthPill }
  const [completionBanner, setCompletionBanner] = useState(null); // { receiptId, itemId, kind, title, dateStr }
  const firedKeysRef = useRef(new Set());
  const snoozeQueueRef = useRef([]); // [{ item, triggerAtMs, kind }]
  const handledNotifKeysRef = useRef(new Set());

  const executeNotificationMarkDone = useCallback(async ({ itemId, kind = 'planner', dateStr = getTodayDateStr(), source = 'push_action' }) => {
    if (!itemId) return;
    const dedupKey = `${kind}:${itemId}:${dateStr}`;
    if (handledNotifKeysRef.current.has(dedupKey)) return;
    handledNotifKeysRef.current.add(dedupKey);

    if (itemId === 'test_cute_bell') {
      const receipt = recordNotifCompletionReceipt({
        itemId,
        kind: 'planner',
        title: 'Chuông Thử Nghiệm iPhone / Web Push',
        source,
        dateStr,
        starsAwarded: 10
      });
      try {
        awardLearningStars(10, 'daily_planner', 'Push Notification Test');
        playMatchSound();
      } catch {}
      setCompletionBanner({ ...receipt });
      addToast?.('✅ Đã xác nhận hoàn thành từ Thông báo đẩy (+10 ⭐)!', 'success');
      return;
    }

    if (kind === 'note') {
      const targetNote = getLocalNotes().find((n) => n.id === itemId);
      if (!targetNote) return;
      if (!targetNote.completed) {
        toggleNoteCompleted(itemId, true);
      }
      const receipt = recordNotifCompletionReceipt({
        itemId,
        kind: 'note',
        title: targetNote.title,
        source,
        dateStr,
        starsAwarded: 10
      });
      try {
        awardLearningStars(10, 'iphone_notes', targetNote.title);
        playMatchSound();
      } catch {}
      setCompletionBanner({ ...receipt });
      addToast?.(`📝✅ Đã hoàn thành ghi chú "${targetNote.title}" (+10 ⭐)`, 'success');
      return;
    }

    const foundItem = getLocalPlanItems().find((it) => it.id === itemId);
    const alreadyDone = Array.isArray(foundItem?.completedDates) && foundItem.completedDates.includes(dateStr);
    if (foundItem && !alreadyDone) {
      await toggleDailyPlanItemDone(itemId, dateStr, source === 'push_action' ? 'push_notification' : source);
    }
    const title = foundItem?.title || 'Nhiệm vụ Kế hoạch ngày';
    const receipt = recordNotifCompletionReceipt({
      itemId,
      kind: 'planner',
      title,
      source,
      dateStr,
      starsAwarded: alreadyDone ? 0 : 10
    });
    if (!alreadyDone) {
      try {
        awardLearningStars(10, 'daily_planner', title);
        playMatchSound();
      } catch {}
    }
    setCompletionBanner({ ...receipt });
    addToast?.(`✅ Đã đánh dấu hoàn thành "${title}" từ Thông báo!`, 'success');
  }, [addToast]);

  useEffect(() => {
    unlockCuteBellAudio();
    syncDailyPlanFromCloud().catch(() => {});
    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js')
        .then(() => ensureBackgroundWebPushSynced())
        .catch(() => {});
    }

    const processDeepLinkParams = () => {
      const params = parseHashQueryParams();
      const markDoneId = params.get('mark_done');
      const markNoteId = params.get('mark_note');
      const dateStr = params.get('date') || getTodayDateStr();
      if (markDoneId) {
        stripHashQueryParams();
        onNavigateTab?.('daily_planner');
        executeNotificationMarkDone({ itemId: markDoneId, kind: 'planner', dateStr, source: 'deeplink' });
      } else if (markNoteId) {
        stripHashQueryParams();
        onNavigateTab?.('daily_planner');
        executeNotificationMarkDone({ itemId: markNoteId, kind: 'note', dateStr, source: 'deeplink' });
      }
    };
    processDeepLinkParams();

    // Listen to manual test-ring or Omni-AI bell trigger
    const handleManualTrigger = (e) => {
      const detail = e?.detail || {};
      const item = detail.item || {
        id: 'test_cute_bell',
        startTime: new Date().toTimeString().slice(0, 5),
        category: 'meal',
        title: 'Chuông Báo Siêu Cute Đang Reng Nè! 🎀',
        detail: 'Mọi việc làm, giờ học song ngữ & bữa ăn hằng ngày sẽ được nhắc siêu đúng giờ trên cả iPhone và máy tính ✨',
        bellTone: detail.toneId || getPlannerSettings().defaultBellTone || 'kitty_bell',
        calories: 0,
        waterMl: 250
      };
      dispatchRichPlannerNotification(item, { advanceMinutes: 0, playSound: true });
      setActiveAlarm({ item, advanceMinutes: 0, isTest: Boolean(detail.isTest), kind: detail.kind || 'planner' });
    };

    // Listen to Service Worker notification taps & quick mark-done actions
    const handleSwMessage = (event) => {
      const msg = event?.data;
      if (!msg) return;
      if (msg.type === 'OPEN_QUICK_NOTE_SHORTCUT') {
        try {
          window.dispatchEvent(new CustomEvent('kids-open-quick-note-shortcut', { detail: { presetTitle: msg.title || '' } }));
        } catch {}
      } else if (msg.type === 'PLANNER_OPEN_FROM_NOTIF') {
        onNavigateTab?.('daily_planner');
      } else if (msg.type === 'PLANNER_MARK_DONE_FROM_NOTIF' && msg.itemId) {
        onNavigateTab?.('daily_planner');
        executeNotificationMarkDone({
          itemId: msg.itemId,
          kind: msg.kind || 'planner',
          dateStr: msg.dateStr || getTodayDateStr(),
          source: 'push_action'
        });
      } else if (msg.type === 'PLANNER_SNOOZE_FROM_NOTIF' && msg.itemId) {
        const found = getLocalPlanItems().find((it) => it.id === msg.itemId);
        if (found) {
          snoozeQueueRef.current.push({ item: found, triggerAtMs: Date.now() + 5 * 60 * 1000, kind: 'planner' });
          addToast?.(`⏰ Đã hẹn nhắc lại "${found.title}" sau 5 phút!`, 'info');
        }
      }
    };

    const handleScheduleReplaced = () => {
      firedKeysRef.current.clear();
      snoozeQueueRef.current = [];
      clearHiddenReminderFiredCache();
      setActiveAlarm((prev) => (prev?.isTest ? prev : null));
    };

    window.addEventListener('hashchange', processDeepLinkParams);
    window.addEventListener('kids-trigger-cute-alarm', handleManualTrigger);
    window.addEventListener('kids-planner-schedule-replaced', handleScheduleReplaced);
    navigator.serviceWorker?.addEventListener?.('message', handleSwMessage);

    // Lightweight precision tick every 5 seconds
    const checkAlarms = () => {
      const settings = getPlannerSettings();
      if (!settings.alarmEnabled) return;

      const now = new Date();
      const nowMs = now.getTime();
      const todayStr = getTodayDateStr();
      const dayCode = getTodayDayCode();
      const currentMin = now.getHours() * 60 + now.getMinutes();
      const currentHHMM = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

      const delivery = resolveReminderDeliveryProfile(settings, now);

      // 1. Check snoozed alarms first
      if (snoozeQueueRef.current.length > 0) {
        const readyIdx = snoozeQueueRef.current.findIndex((s) => nowMs >= s.triggerAtMs);
        if (readyIdx !== -1) {
          const [due] = snoozeQueueRef.current.splice(readyIdx, 1);
          dispatchRichPlannerNotification(due.item, { advanceMinutes: 0, playSound: true });
          setActiveAlarm({ item: due.item, advanceMinutes: 0, isTest: false, kind: due.kind || 'planner', stealthPill: !delivery.showFullModal });
          return;
        }
      }

      // 2. Check today's scheduled planner items (cross-tab deduplicated via hiddenReminderEngine)
      const items = getLocalPlanItems();
      for (const item of items) {
        if (!isItemActiveOnDay(item, dayCode)) continue;
        if (Array.isArray(item.completedDates) && item.completedDates.includes(todayStr)) continue;

        const targetMin = timeToMinutes(item.startTime);
        if (targetMin < 0) continue;

        const remindBefore = Math.max(0, Number(item.remindBefore) || 0);
        if (remindBefore > 0 && currentMin === targetMin - remindBefore) {
          const key = `${todayStr}:${item.id}:pre:${remindBefore}`;
          if (!firedKeysRef.current.has(key) && claimHiddenReminderSlot(key)) {
            firedKeysRef.current.add(key);
            dispatchRichPlannerNotification(item, { advanceMinutes: remindBefore, playSound: true });
            setActiveAlarm({ item, advanceMinutes: remindBefore, isTest: false, kind: 'planner', stealthPill: !delivery.showFullModal });
            break;
          }
        }
        if (currentMin === targetMin) {
          const key = `${todayStr}:${item.id}:exact`;
          if (!firedKeysRef.current.has(key) && claimHiddenReminderSlot(key)) {
            firedKeysRef.current.add(key);
            dispatchRichPlannerNotification(item, { advanceMinutes: 0, playSound: true });
            setActiveAlarm({ item, advanceMinutes: 0, isTest: false, kind: 'planner', stealthPill: !delivery.showFullModal });
            break;
          }
        }
      }

      // 3. Check due Smart Notes (Quick Note hidden reminders)
      const dueNotes = getDueNotesAtTime(currentHHMM, todayStr);
      for (const note of dueNotes) {
        const key = `${todayStr}:note:${note.id}:${currentHHMM}`;
        if (!firedKeysRef.current.has(key) && claimHiddenReminderSlot(key)) {
          firedKeysRef.current.add(key);
          const noteAsAlarmItem = {
            id: note.id,
            startTime: note.reminderTime,
            category: 'personal',
            title: `📝 Ghi chú Note: ${note.title}`,
            detail: [note.content, note.bilingualTag ? `🌐 ${note.bilingualTag}` : ''].filter(Boolean).join('\n'),
            bellTone: settings.defaultBellTone || 'kitty_bell',
            calories: 0,
            waterMl: 0
          };
          dispatchRichPlannerNotification(noteAsAlarmItem, { advanceMinutes: 0, playSound: true });
          setActiveAlarm({ item: noteAsAlarmItem, advanceMinutes: 0, isTest: false, kind: 'note', stealthPill: !delivery.showFullModal });
          break;
        }
      }

      // Prune old date keys periodically
      if (firedKeysRef.current.size > 150) {
        firedKeysRef.current = new Set(Array.from(firedKeysRef.current).filter((k) => k.startsWith(todayStr)));
      }
    };

    const timer = setInterval(checkAlarms, 5000);
    const onPlanUpdate = () => {};
    window.addEventListener(PLANNER_UPDATED_EVENT, onPlanUpdate);

    return () => {
      clearInterval(timer);
      window.removeEventListener('hashchange', processDeepLinkParams);
      window.removeEventListener('kids-trigger-cute-alarm', handleManualTrigger);
      window.removeEventListener('kids-planner-schedule-replaced', handleScheduleReplaced);
      window.removeEventListener(PLANNER_UPDATED_EVENT, onPlanUpdate);
      navigator.serviceWorker?.removeEventListener?.('message', handleSwMessage);
    };
  }, [onNavigateTab, addToast, executeNotificationMarkDone]);

  const handleUndoBanner = async () => {
    if (!completionBanner) return;
    const { receiptId, itemId, kind, dateStr, title } = completionBanner;
    if (itemId && itemId !== 'test_cute_bell') {
      if (kind === 'note') {
        toggleNoteCompleted(itemId, false);
      } else {
        await toggleDailyPlanItemDone(itemId, dateStr || getTodayDateStr(), 'alarm_overlay');
      }
    }
    markReceiptUndone(receiptId);
    handledNotifKeysRef.current.delete(`${kind}:${itemId}:${dateStr || getTodayDateStr()}`);
    setCompletionBanner(null);
    addToast?.(`↩️ Đã hoàn tác trạng thái "${title}"`, 'info');
  };

  if (!activeAlarm?.item && !completionBanner) return null;

  const item = activeAlarm?.item || null;
  const advanceMinutes = activeAlarm?.advanceMinutes || 0;
  const isTest = Boolean(activeAlarm?.isTest);
  const isStealthPill = Boolean(activeAlarm?.stealthPill && !isTest);
  const alarmKind = activeAlarm?.kind || 'planner';
  const catMeta = item
    ? (PLANNER_CATEGORIES.find((c) => c.id === item.category) || PLANNER_CATEGORIES[0])
    : PLANNER_CATEGORIES[0];
  const bellMeta = item
    ? (CUTE_BELL_TONES.find((b) => b.id === item.bellTone) || CUTE_BELL_TONES[0])
    : CUTE_BELL_TONES[0];

  const handleMarkDone = async () => {
    if (!item) return;
    if (!isTest && item.id && item.id !== 'test_cute_bell') {
      const todayStr = getTodayDateStr();
      if (alarmKind === 'note') {
        toggleNoteCompleted(item.id, true);
      } else {
        await toggleDailyPlanItemDone(item.id, todayStr, 'alarm_overlay');
      }
      const receipt = recordNotifCompletionReceipt({
        itemId: item.id,
        kind: alarmKind,
        title: item.title,
        source: 'alarm_overlay',
        dateStr: todayStr,
        starsAwarded: 10
      });
      setCompletionBanner({ ...receipt });
      try {
        awardLearningStars(10, alarmKind === 'note' ? 'iphone_notes' : 'daily_planner', item.title);
        playMatchSound();
      } catch {}
      addToast?.(`🎉 Tuyệt vời! Đã hoàn thành "${item.title}" (+10 ⭐)`, 'success');
    } else {
      addToast?.('🎀 Chuông báo siêu cute hoạt động hoàn hảo!', 'success');
    }
    setActiveAlarm(null);
  };

  const handleSnooze = (mins = 5) => {
    if (!item) return;
    snoozeQueueRef.current.push({ item, triggerAtMs: Date.now() + mins * 60 * 1000, kind: alarmKind });
    addToast?.(`⏰ Chuông cute sẽ nhắc lại "${item.title}" sau ${mins} phút nhé!`, 'info');
    setActiveAlarm(null);
  };

  return (
    <>
      {completionBanner && (
        <div className="fixed bottom-[calc(env(safe-area-inset-bottom,0px)+84px)] md:bottom-5 left-3 right-3 sm:left-auto sm:right-5 sm:w-[390px] z-[999985] rounded-2xl border border-emerald-400/50 bg-[#0b1726]/95 p-3.5 shadow-[0_14px_40px_rgba(16,185,129,0.35)] text-left flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5 text-emerald-300" />
          </div>
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-black uppercase tracking-wide text-emerald-300">
                ✅ Đã Hoàn Thành Từ Thông Báo
              </span>
              <button
                type="button"
                onClick={() => setCompletionBanner(null)}
                className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer"
                aria-label="Đóng"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-xs font-bold text-white truncate">{completionBanner.title}</p>
            <div className="flex items-center gap-2 pt-0.5 flex-wrap">
              <button
                type="button"
                onClick={handleUndoBanner}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-bold text-amber-200 cursor-pointer transition"
              >
                <RotateCcw className="w-3 h-3" /> Hoàn tác
              </button>
              <button
                type="button"
                onClick={() => {
                  setCompletionBanner(null);
                  onNavigateTab?.('daily_planner');
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/30 text-[11px] font-bold text-emerald-200 cursor-pointer transition"
              >
                <StickyNote className="w-3 h-3" /> Xem Bảng Note & Lịch
              </button>
            </div>
          </div>
        </div>
      )}

      {item && isStealthPill && (
        <div
          data-hidden-stealth-reminder-pill="true"
          className="fixed bottom-[calc(env(safe-area-inset-bottom,0px)+84px)] md:bottom-5 left-3 right-3 sm:right-auto sm:left-5 sm:w-[375px] z-[999988] rounded-2xl border border-amber-300/60 bg-[#1a0d26]/95 p-3 shadow-[0_14px_36px_rgba(0,0,0,0.55)] text-left flex items-start gap-2.5"
        >
          <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-300/45 flex items-center justify-center shrink-0 text-base">
            🔇
          </div>
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-black uppercase tracking-wide text-amber-300 truncate">
                {advanceMinutes > 0 ? `Nhắc ẩn trước ${advanceMinutes}p • ${item.startTime}` : `Nhắc ẩn nền • ${item.startTime}`}
              </span>
              <button
                type="button"
                onClick={() => setActiveAlarm(null)}
                className="p-0.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer"
                aria-label="Ẩn nhắc nhở"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-xs font-black text-white truncate">{catMeta.emoji} {item.title}</p>
            {item.detail && <p className="text-[10.5px] text-slate-300 line-clamp-1">{item.detail}</p>}
            <div className="flex items-center gap-1.5 pt-1 flex-wrap">
              <button
                type="button"
                onClick={handleMarkDone}
                className="px-2.5 py-1 rounded-lg bg-emerald-500/25 hover:bg-emerald-500/35 border border-emerald-400/50 text-[10.5px] font-black text-emerald-200 cursor-pointer"
              >
                ✅ Xong (+10⭐)
              </button>
              <button
                type="button"
                onClick={() => handleSnooze(5)}
                className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[10.5px] font-bold text-amber-200 cursor-pointer"
              >
                ⏰ +5p
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveAlarm(null);
                  try {
                    window.dispatchEvent(new CustomEvent('kids-open-quick-note-shortcut', { detail: { presetTitle: item.title } }));
                  } catch {}
                }}
                className="px-2 py-1 rounded-lg bg-pink-500/20 hover:bg-pink-500/30 border border-pink-400/40 text-[10.5px] font-bold text-pink-200 cursor-pointer"
              >
                📝 Note
              </button>
            </div>
          </div>
        </div>
      )}

      {item && !isStealthPill && (
        <ViewportModalPortal
          onClose={() => setActiveAlarm(null)}
          zIndexClass="z-[999990]"
          backdropClassName="bg-slate-950/80 "
        >
      <div
        className="viewport-modal-panel relative w-full max-w-md rounded-[2rem] border-2 border-pink-400/70 bg-gradient-to-br from-[#23103a] via-[#131735] to-[#0b0f24] p-5 sm:p-6 shadow-[0_24px_80px_rgba(236,72,153,0.55)] text-center space-y-4 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Ambient Sparkle Glow */}
        <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-56 h-56 rounded-full bg-gradient-to-r from-pink-500/30 via-fuchsia-500/25 to-cyan-400/30 blur-3xl pointer-events-none" />

        <button
          type="button"
          onClick={() => setActiveAlarm(null)}
          className="absolute top-3.5 right-3.5 p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 cursor-pointer transition"
          title="Đóng thông báo"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Animated Swinging 3D Cute Bell */}
        <div className="relative flex flex-col items-center pt-1">
          <div className="relative">
            <span className="absolute -inset-3 rounded-full bg-pink-500/25 animate-ping pointer-events-none" />
            <div
              onClick={() => playCuteBellTone(item.bellTone, getPlannerSettings().bellVolume, 1)}
              className={`animate-bell-ring relative w-20 h-20 rounded-3xl bg-gradient-to-tr ${catMeta.gradient} border-2 border-white/70 shadow-[0_12px_32px_rgba(236,72,153,0.6),inset_0_3px_6px_rgba(255,255,255,0.65)] flex items-center justify-center cursor-pointer`}
              title="Bấm để nghe lại chuông cute"
            >
              <Bell className="w-10 h-10 text-white drop-shadow-lg fill-amber-200/30" />
              <span className="absolute -top-2 -right-2 text-2xl">{bellMeta.emoji}</span>
            </div>
          </div>

          <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pink-500/20 border border-pink-300/40 text-[11px] font-black text-pink-200">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            {advanceMinutes > 0
              ? `NHẮC TRƯỚC ${advanceMinutes} PHÚT • ${item.startTime}`
              : `CHUÔNG SIÊU CUTE RENG RỒI NÈ • ${item.startTime}${item.endTime ? ` – ${item.endTime}` : ''}`}
          </div>
        </div>

        {/* Category & Rich Task Content */}
        <div className="space-y-2 relative z-10">
          <div className="flex items-center justify-center gap-1.5 flex-wrap">
            <span className={`px-2.5 py-0.5 rounded-full border text-[11px] font-black ${catMeta.pill}`}>
              {catMeta.emoji} {catMeta.label}
            </span>
            {item.calories > 0 && (
              <span className="px-2.5 py-0.5 rounded-full bg-orange-500/20 border border-orange-400/40 text-orange-200 text-[11px] font-black">
                🔥 {item.calories} kcal
              </span>
            )}
            {item.waterMl > 0 && (
              <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 text-[11px] font-black">
                💧 +{item.waterMl}ml
              </span>
            )}
          </div>

          <h3 className="text-lg sm:text-xl font-black text-white font-heading leading-snug">
            {item.title}
          </h3>

          {item.detail && (
            <div className="p-3 rounded-2xl bg-slate-950/70 border border-white/10 text-xs sm:text-sm text-slate-200 leading-relaxed text-left">
              {item.detail}
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2 pt-1 relative z-10">
          <button
            type="button"
            onClick={handleMarkDone}
            className="btn-3d-kawaii col-span-2 py-3 px-4 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-white font-black text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            {isTest ? 'Tuyệt Vời! Tắt Chuông Thử' : 'Hoàn Thành Ngay (+10 ⭐)'}
          </button>

          <button
            type="button"
            onClick={() => handleSnooze(5)}
            className="py-2.5 px-3 rounded-2xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-200 font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer transition"
          >
            <Clock className="w-3.5 h-3.5" /> Nhắc lại 5p
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveAlarm(null);
              onNavigateTab?.('daily_planner');
            }}
            className="py-2.5 px-3 rounded-2xl bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-400/40 text-indigo-200 font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer transition"
          >
            <Calendar className="w-3.5 h-3.5" /> Mở Kế Hoạch
          </button>
        </div>

        <button
          type="button"
          onClick={() => playCuteBellTone(item.bellTone, getPlannerSettings().bellVolume, 1)}
          className="inline-flex items-center gap-1.5 text-[11px] font-bold text-pink-300 hover:text-pink-200 cursor-pointer"
        >
          <Volume2 className="w-3.5 h-3.5" /> Nghe lại chuông: {bellMeta.emoji} {bellMeta.name}
        </button>
      </div>
    </ViewportModalPortal>
      )}
    </>
  );
}
