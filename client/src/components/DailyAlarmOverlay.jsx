import React, { useState, useEffect, useRef } from 'react';
import { Bell, CheckCircle2, Clock, Calendar, Volume2, X, Sparkles } from 'lucide-react';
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
import { CUTE_BELL_TONES, unlockCuteBellAudio, playCuteBellTone } from '../utils/cuteBellAudio.js';
import { awardLearningStars } from '../services/learningProgressHub.js';
import { playMatchSound } from '../utils/gameAudio.js';

function timeToMinutes(hhmm) {
  const [h, m] = String(hhmm || '').split(':').map((n) => parseInt(n, 10));
  if (Number.isNaN(h) || Number.isNaN(m)) return -1;
  return h * 60 + m;
}

export function DailyAlarmOverlay({ onNavigateTab, addToast }) {
  const [activeAlarm, setActiveAlarm] = useState(null); // { item, advanceMinutes, isTest }
  const firedKeysRef = useRef(new Set());
  const snoozeQueueRef = useRef([]); // [{ item, triggerAtMs }]

  useEffect(() => {
    unlockCuteBellAudio();
    syncDailyPlanFromCloud().catch(() => {});
    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js')
        .then(() => ensureBackgroundWebPushSynced())
        .catch(() => {});
    }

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
      setActiveAlarm({ item, advanceMinutes: 0, isTest: Boolean(detail.isTest) });
    };

    // Listen to Service Worker notification taps
    const handleSwMessage = (event) => {
      const msg = event?.data;
      if (!msg) return;
      if (msg.type === 'PLANNER_OPEN_FROM_NOTIF') {
        onNavigateTab?.('daily_planner');
      } else if (msg.type === 'PLANNER_SNOOZE_FROM_NOTIF' && msg.itemId) {
        const found = getLocalPlanItems().find((it) => it.id === msg.itemId);
        if (found) {
          snoozeQueueRef.current.push({ item: found, triggerAtMs: Date.now() + 5 * 60 * 1000 });
          addToast?.(`⏰ Đã hẹn nhắc lại "${found.title}" sau 5 phút!`, 'info');
        }
      }
    };

    window.addEventListener('kids-trigger-cute-alarm', handleManualTrigger);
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

      // 1. Check snoozed alarms first
      if (snoozeQueueRef.current.length > 0) {
        const readyIdx = snoozeQueueRef.current.findIndex((s) => nowMs >= s.triggerAtMs);
        if (readyIdx !== -1) {
          const [due] = snoozeQueueRef.current.splice(readyIdx, 1);
          dispatchRichPlannerNotification(due.item, { advanceMinutes: 0, playSound: true });
          setActiveAlarm({ item: due.item, advanceMinutes: 0, isTest: false });
          return;
        }
      }

      // 2. Check today's scheduled items
      const items = getLocalPlanItems();
      for (const item of items) {
        if (!isItemActiveOnDay(item, dayCode)) continue;
        if (Array.isArray(item.completedDates) && item.completedDates.includes(todayStr)) continue;

        const targetMin = timeToMinutes(item.startTime);
        if (targetMin < 0) continue;

        const remindBefore = Math.max(0, Number(item.remindBefore) || 0);
        // Advance alert
        if (remindBefore > 0 && currentMin === targetMin - remindBefore) {
          const key = `${todayStr}:${item.id}:pre:${remindBefore}`;
          if (!firedKeysRef.current.has(key)) {
            firedKeysRef.current.add(key);
            dispatchRichPlannerNotification(item, { advanceMinutes: remindBefore, playSound: true });
            setActiveAlarm({ item, advanceMinutes: remindBefore, isTest: false });
            break;
          }
        }
        // Exact-time alert
        if (currentMin === targetMin) {
          const key = `${todayStr}:${item.id}:exact`;
          if (!firedKeysRef.current.has(key)) {
            firedKeysRef.current.add(key);
            dispatchRichPlannerNotification(item, { advanceMinutes: 0, playSound: true });
            setActiveAlarm({ item, advanceMinutes: 0, isTest: false });
            break;
          }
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
      window.removeEventListener('kids-trigger-cute-alarm', handleManualTrigger);
      window.removeEventListener(PLANNER_UPDATED_EVENT, onPlanUpdate);
      navigator.serviceWorker?.removeEventListener?.('message', handleSwMessage);
    };
  }, [onNavigateTab, addToast]);

  if (!activeAlarm?.item) return null;

  const { item, advanceMinutes, isTest } = activeAlarm;
  const catMeta = PLANNER_CATEGORIES.find((c) => c.id === item.category) || PLANNER_CATEGORIES[0];
  const bellMeta = CUTE_BELL_TONES.find((b) => b.id === item.bellTone) || CUTE_BELL_TONES[0];

  const handleMarkDone = async () => {
    if (!isTest && item.id && item.id !== 'test_cute_bell') {
      await toggleDailyPlanItemDone(item.id, getTodayDateStr());
      try {
        awardLearningStars(10, 'daily_planner', item.title);
        playMatchSound();
      } catch {}
      addToast?.(`🎉 Tuyệt vời! Đã hoàn thành "${item.title}" (+10 ⭐)`, 'success');
    } else {
      addToast?.('🎀 Chuông báo siêu cute hoạt động hoàn hảo!', 'success');
    }
    setActiveAlarm(null);
  };

  const handleSnooze = (mins = 5) => {
    snoozeQueueRef.current.push({ item, triggerAtMs: Date.now() + mins * 60 * 1000 });
    addToast?.(`⏰ Chuông cute sẽ nhắc lại "${item.title}" sau ${mins} phút nhé!`, 'info');
    setActiveAlarm(null);
  };

  return (
    <ViewportModalPortal
      onClose={() => setActiveAlarm(null)}
      zIndexClass="z-[999990]"
      backdropClassName="bg-slate-950/80 backdrop-blur-md"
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
  );
}
