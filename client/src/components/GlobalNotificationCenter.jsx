import { memo, useEffect, useMemo, useState, useCallback, useRef } from 'react';
import {
  Bell,
  BellRing,
  Check,
  CheckCheck,
  Trash2,
  X,
  Volume2,
  VolumeX,
  Smartphone,
  ArrowRight,
  Sparkles,
  Clock
} from 'lucide-react';
import { ViewportModalPortal, ViewportFixedPortal } from './ViewportModalPortal.jsx';
import {
  NOTIF_CATEGORIES,
  OPEN_NOTIF_CENTER_EVENT,
  openSystemNotificationCenter,
  getNotificationHubState,
  subscribeNotificationHub,
  subscribeLiveNotificationBanner,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
  clearReadNotifications,
  updateNotificationPrefs,
  formatRelativeNotificationTime,
  formatExactNotificationTime,
  sendTestSystemNotification,
  isNotificationPopupSuppressed
} from '../services/systemNotificationHub.js';
import { openQuickNoteAppShortcut } from './QuickNoteAppShortcut.jsx';
import { openSubscriptionUpgradeModal } from '../services/subscriptionTierEngine.js';

const PRIORITY_TONE = {
  high: {
    bar: 'bg-gradient-to-b from-amber-300 via-pink-400 to-rose-500',
    badge: 'bg-rose-500/25 border-rose-300/60 text-rose-100',
    cardUnread: 'bg-[#2a1444] border-pink-400/65 shadow-[0_6px_22px_rgba(236,72,153,0.22)]'
  },
  normal: {
    bar: 'bg-gradient-to-b from-cyan-300 via-sky-400 to-indigo-500',
    badge: 'bg-cyan-500/25 border-cyan-300/55 text-cyan-100',
    cardUnread: 'bg-[#1c1540] border-cyan-300/55 shadow-[0_6px_18px_rgba(56,189,248,0.18)]'
  },
  info: {
    bar: 'bg-gradient-to-b from-emerald-300 to-teal-500',
    badge: 'bg-emerald-500/20 border-emerald-300/50 text-emerald-100',
    cardUnread: 'bg-[#17163b] border-emerald-300/45'
  }
};

const ACTOR_LABELS = {
  teacher: '👩‍🏫 Giáo viên',
  parent: '👨‍👩‍👧 Phụ huynh',
  admin: '👑 Quản trị viên',
  student: '🎓 Học viên',
  system: '⚡ Hệ thống'
};

function getCategoryEmoji(catId) {
  const found = NOTIF_CATEGORIES.find((c) => c.id === catId);
  return found?.emoji || '🔔';
}

function executeNotificationAction(action, { onNavigateTab, onOpenHomework, onClose } = {}) {
  if (!action?.kind) return;
  onClose?.();
  if (action.kind === 'open_homework') {
    if (onOpenHomework) onOpenHomework();
    else window.dispatchEvent(new CustomEvent('kids-open-daily-homework-studio'));
  } else if (action.kind === 'open_update') {
    window.dispatchEvent(new CustomEvent('kids-open-app-update'));
  } else if (action.kind === 'open_chat') {
    window.dispatchEvent(new CustomEvent('kids-open-community-chat', { detail: { channel: action.target || 'general' } }));
  } else if (action.kind === 'open_note') {
    openQuickNoteAppShortcut();
  } else if (action.kind === 'open_upgrade') {
    openSubscriptionUpgradeModal({ tier: action.target || 'vip_pro' });
  } else if (action.kind === 'open_tab' && action.target) {
    onNavigateTab?.(action.target);
  }
}

/**
 * NotificationBellButton — Compact Live Bell Button for Desktop Header, Mobile Top Bar & Mobile Home
 */
export const NotificationBellButton = memo(function NotificationBellButton({
  compact = false,
  className = ''
}) {
  const [hub, setHub] = useState(() => getNotificationHubState());

  useEffect(() => subscribeNotificationHub(setHub), []);

  const unread = hub.unreadCount || 0;

  return (
    <button
      type="button"
      data-header-notif-bell="true"
      data-unread-count={unread}
      onClick={() => openSystemNotificationCenter('all')}
      className={`relative inline-flex items-center justify-center gap-1.5 rounded-xl sm:rounded-2xl border transition cursor-pointer active:scale-95 shrink-0 touch-manipulation whitespace-nowrap ${
        compact
          ? 'h-8 w-8 sm:h-9 sm:w-auto sm:px-2.5'
          : 'h-9 px-3'
      } ${
        unread > 0
          ? 'bg-gradient-to-r from-rose-600/40 via-pink-600/35 to-amber-500/30 border-amber-300/75 text-amber-100 shadow-[0_0_16px_rgba(251,191,36,0.28)]'
          : 'bg-[#1b1033]/75 border-pink-300/40 text-pink-100 hover:text-white hover:border-pink-300/80'
      } text-[11px] font-black ${className}`}
      title={unread > 0 ? `Bạn có ${unread} thông báo mới chưa đọc (Bài tập, thay đổi Web & cập nhật)` : 'Mở Trung Tâm Thông Báo Web'}
      aria-label={`Trung tâm thông báo (${unread} chưa đọc)`}
    >
      {unread > 0 ? (
        <BellRing className="h-3.5 w-3.5 text-amber-300 shrink-0" />
      ) : (
        <Bell className="h-3.5 w-3.5 text-pink-300 shrink-0" />
      )}
      {!compact && <span className="hidden xl:inline">Thông Báo</span>}
      {unread > 0 && (
        <span
          data-notif-unread-badge="true"
          className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-rose-500 text-white text-[9px] font-black leading-[15px] text-center border border-amber-200 shadow"
        >
          {unread > 99 ? '99+' : unread}
        </span>
      )}
    </button>
  );
});

/**
 * GlobalLiveNotificationBanner — Sleek Non-Blocking Live Alert Toast for New High/Normal Events
 * Automatically hidden during Game Fullscreen, Exam DND & Child Lock!
 */
export const GlobalLiveNotificationBanner = memo(function GlobalLiveNotificationBanner({
  onNavigateTab,
  onOpenHomework
}) {
  const [activeItem, setActiveItem] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => {
    const unsub = subscribeLiveNotificationBanner((entry) => {
      if (!entry || isNotificationPopupSuppressed()) return;
      setActiveItem(entry);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        setActiveItem((cur) => (cur?.id === entry.id ? null : cur));
      }, 6800);
    });
    return () => {
      unsub();
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  if (!activeItem || isNotificationPopupSuppressed()) return null;

  const tone = PRIORITY_TONE[activeItem.priority] || PRIORITY_TONE.normal;

  return (
    <ViewportFixedPortal>
      <div
        data-global-notif-live-banner="true"
        role="status"
        aria-live="polite"
        className="fixed top-[calc(env(safe-area-inset-top,0px)+66px)] right-3 sm:right-4 z-[99985] w-[calc(100vw-24px)] max-w-[390px] rounded-2xl border-2 border-amber-300/70 bg-gradient-to-br from-[#23103d] via-[#181034] to-[#111530] text-white shadow-[0_18px_48px_rgba(4,4,20,0.85)] overflow-hidden silk-pill-enter"
      >
        <div className="flex items-stretch">
          <div className={`w-1.5 shrink-0 ${tone.bar}`} />
          <div className="flex-1 min-w-0 p-3 space-y-1.5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                <span className="text-sm shrink-0">{getCategoryEmoji(activeItem.category)}</span>
                <span className={`px-1.5 py-0.5 rounded-md border text-[9px] font-black uppercase tracking-wide ${tone.badge}`}>
                  {activeItem.badge}
                </span>
                <span className="text-[10px] font-bold text-pink-200/85 truncate">
                  {activeItem.actorName || ACTOR_LABELS[activeItem.actorRole] || 'Hệ thống'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActiveItem(null)}
                className="p-0.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer shrink-0"
                aria-label="Đóng thông báo nổi"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="text-xs font-black text-white leading-snug">{activeItem.title}</div>
            {activeItem.detail && (
              <p className="text-[11px] text-slate-200/90 leading-relaxed line-clamp-2">{activeItem.detail}</p>
            )}

            <div className="flex items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-1.5">
                {activeItem.action && (
                  <button
                    type="button"
                    onClick={() => {
                      markNotificationRead(activeItem.id);
                      setActiveItem(null);
                      executeNotificationAction(activeItem.action, { onNavigateTab, onOpenHomework });
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gradient-to-r from-amber-300 to-pink-400 text-slate-950 text-[10.5px] font-black cursor-pointer shadow"
                  >
                    <span>{activeItem.action.label}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    markNotificationRead(activeItem.id);
                    setActiveItem(null);
                  }}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-[10px] font-bold text-emerald-200 cursor-pointer"
                >
                  <Check className="w-3 h-3" />
                  <span>Đã đọc</span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveItem(null);
                  openSystemNotificationCenter(activeItem.category || 'all');
                }}
                className="text-[10px] font-black text-cyan-300 hover:text-cyan-100 cursor-pointer whitespace-nowrap"
              >
                Hộp thư →
              </button>
            </div>
          </div>
        </div>
      </div>
    </ViewportFixedPortal>
  );
});

/**
 * GlobalNotificationCenterModal — Ultra-Detailed Categorized Live Notification Center
 */
export const GlobalNotificationCenterModal = memo(function GlobalNotificationCenterModal({
  onNavigateTab,
  onOpenHomework,
  addToast
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeCat, setActiveCat] = useState('all');
  const [hub, setHub] = useState(() => getNotificationHubState());
  const [onlyUnread, setOnlyUnread] = useState(false);

  useEffect(() => {
    const unsub = subscribeNotificationHub(setHub);
    const onOpen = (e) => {
      const cat = e?.detail?.category || 'all';
      setActiveCat(NOTIF_CATEGORIES.some((c) => c.id === cat) ? cat : 'all');
      setHub(getNotificationHubState());
      setIsOpen(true);
    };
    window.addEventListener(OPEN_NOTIF_CENTER_EVENT, onOpen);
    return () => {
      unsub();
      window.removeEventListener(OPEN_NOTIF_CENTER_EVENT, onOpen);
    };
  }, []);

  const filteredItems = useMemo(() => {
    return (hub.items || []).filter((it) => {
      if (activeCat !== 'all' && it.category !== activeCat) return false;
      if (onlyUnread && it.read) return false;
      return true;
    });
  }, [hub.items, activeCat, onlyUnread]);

  const handleToggleOsPush = useCallback(async () => {
    const cur = hub.prefs?.osPushEnabled;
    if (cur) {
      updateNotificationPrefs({ osPushEnabled: false });
      addToast?.('🔕 Đã tắt thông báo đẩy ngoài trình duyệt.', 'info');
      return;
    }
    if (typeof Notification === 'undefined') {
      addToast?.('Thiết bị/trình duyệt này không hỗ trợ Notification API — thông báo trên Web vẫn hoạt động đầy đủ!', 'warning');
      return;
    }
    if (Notification.permission === 'granted') {
      updateNotificationPrefs({ osPushEnabled: true });
      addToast?.('📲 Đã bật thông báo đẩy thiết bị cho các sự kiện quan trọng!', 'success');
      return;
    }
    try {
      const res = await Notification.requestPermission();
      if (res === 'granted') {
        updateNotificationPrefs({ osPushEnabled: true });
        addToast?.('📲 Đã cấp quyền & bật thông báo đẩy thiết bị thành công!', 'success');
      } else {
        addToast?.('Bạn chưa cấp quyền thông báo trình duyệt — thông báo trực tiếp trên Web vẫn chạy bình thường.', 'warning');
      }
    } catch {
      addToast?.('Không thể yêu cầu quyền thông báo thiết bị trên trình duyệt này.', 'warning');
    }
  }, [hub.prefs?.osPushEnabled, addToast]);

  if (!isOpen) return null;

  const prefs = hub.prefs || { soundEnabled: true, osPushEnabled: false, liveBannerEnabled: true };

  return (
    <ViewportModalPortal
      onClose={() => setIsOpen(false)}
      zIndexClass="z-[999940]"
      backdropClassName="bg-slate-950/80"
    >
      <div
        data-notification-center-modal="true"
        onClick={(e) => e.stopPropagation()}
        className="viewport-modal-panel relative w-full max-w-2xl max-h-[88dvh] flex flex-col rounded-[26px] border-2 border-pink-400/60 bg-gradient-to-b from-[#1e1038] via-[#15102f] to-[#0f1329] text-white shadow-[0_24px_70px_rgba(4,4,20,0.9)] overflow-hidden"
      >
        {/* Top Command Header */}
        <div className="px-4 py-3 border-b border-pink-300/25 bg-[#241242] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-amber-300 via-pink-400 to-rose-500 text-slate-950 flex items-center justify-center shrink-0 shadow">
              <BellRing className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-sm sm:text-base font-black text-white truncate">
                  Trung Tâm Thông Báo Trực Tiếp
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-rose-500/30 border border-rose-300/60 text-rose-100 text-[10px] font-black">
                  {hub.unreadCount} chưa đọc
                </span>
              </div>
              <p className="text-[11px] text-pink-100/80 truncate">
                Theo dõi bài tập mới, điểm chấm, thay đổi cấu hình Web, lịch học &amp; cập nhật bản mới
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white cursor-pointer shrink-0"
            aria-label="Đóng Trung tâm Thông báo"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Quick Control Toolbar */}
        <div className="px-4 py-2 border-b border-white/10 bg-[#170e30] flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => updateNotificationPrefs({ soundEnabled: !prefs.soundEnabled })}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl border font-bold cursor-pointer ${
                prefs.soundEnabled
                  ? 'bg-emerald-500/25 border-emerald-300/55 text-emerald-100'
                  : 'bg-white/5 border-white/15 text-slate-300'
              }`}
            >
              {prefs.soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span>{prefs.soundEnabled ? 'Âm báo: Bật' : 'Âm báo: Tắt'}</span>
            </button>
            <button
              type="button"
              onClick={handleToggleOsPush}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl border font-bold cursor-pointer ${
                prefs.osPushEnabled
                  ? 'bg-cyan-500/25 border-cyan-300/55 text-cyan-100'
                  : 'bg-white/5 border-white/15 text-slate-300'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>{prefs.osPushEnabled ? 'Đẩy Thiết Bị: Bật' : 'Đẩy Thiết Bị'}</span>
            </button>
            <button
              type="button"
              onClick={() => setOnlyUnread((v) => !v)}
              className={`px-2.5 py-1 rounded-xl border font-bold cursor-pointer ${
                onlyUnread
                  ? 'bg-amber-400 text-slate-950 border-amber-200'
                  : 'bg-white/5 border-white/15 text-slate-200'
              }`}
            >
              {onlyUnread ? 'Đang lọc: Chưa đọc' : 'Chỉ xem chưa đọc'}
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => markAllNotificationsRead(activeCat)}
              disabled={hub.unreadCount === 0}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-indigo-500/25 hover:bg-indigo-500/40 border border-indigo-300/50 text-indigo-100 font-bold disabled:opacity-40 cursor-pointer"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              <span>Đọc hết</span>
            </button>
            <button
              type="button"
              onClick={() => clearReadNotifications()}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-white/5 hover:bg-rose-500/25 border border-white/15 text-slate-200 hover:text-rose-100 font-bold cursor-pointer"
              title="Xóa toàn bộ thông báo đã đọc"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Dọn đã đọc</span>
            </button>
          </div>
        </div>

        {/* Category Filter Strip */}
        <div className="px-4 py-2 border-b border-white/10 flex items-center gap-1.5 overflow-x-auto dino-no-scrollbar">
          {NOTIF_CATEGORIES.map((cat) => {
            const count = hub.byCategory?.[cat.id] || 0;
            const active = activeCat === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                data-notif-cat-tab={cat.id}
                onClick={() => setActiveCat(cat.id)}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-[11px] font-black whitespace-nowrap cursor-pointer transition ${
                  active
                    ? 'bg-gradient-to-r from-pink-500 to-amber-400 text-slate-950 border-amber-100 shadow'
                    : 'bg-white/5 hover:bg-white/10 border-white/15 text-slate-200'
                }`}
              >
                <span>{cat.emoji}</span>
                <span>{cat.label}</span>
                {count > 0 && (
                  <span className={`px-1.5 py-[1px] rounded-full text-[9.5px] font-black ${
                    active ? 'bg-slate-950 text-amber-300' : 'bg-rose-500 text-white'
                  }`}>
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Detailed Notification Feed */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-3 sm:p-4 space-y-2.5">
          {filteredItems.length === 0 ? (
            <div className="rounded-2xl border border-pink-300/25 bg-[#1b1236] p-6 text-center space-y-3">
              <div className="text-3xl">✨🔔</div>
              <div className="text-sm font-black text-white">
                {onlyUnread ? 'Tuyệt vời! Bạn đã đọc hết toàn bộ thông báo.' : 'Chưa có thông báo nào trong mục này'}
              </div>
              <p className="text-xs text-slate-300 max-w-md mx-auto leading-relaxed">
                Khi Giáo viên giao/chấm bài tập, Admin thay đổi cấu hình, có phiên bản Web mới hoặc lịch học cập nhật — thông báo chi tiết sẽ hiện ngay tại đây.
              </p>
              <button
                type="button"
                data-notif-send-test-btn="true"
                onClick={() => sendTestSystemNotification()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-300 to-pink-400 text-slate-950 text-xs font-black cursor-pointer shadow"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Gửi Thông Báo Kiểm Tra Ngay</span>
              </button>
            </div>
          ) : (
            filteredItems.map((item) => {
              const tone = PRIORITY_TONE[item.priority] || PRIORITY_TONE.normal;
              return (
                <article
                  key={item.id}
                  data-notif-item="true"
                  data-notif-read={item.read ? 'true' : 'false'}
                  className={`relative rounded-2xl border overflow-hidden transition ${
                    item.read ? 'bg-[#14102c]/85 border-white/10 opacity-85' : tone.cardUnread
                  }`}
                >
                  <div className="flex items-stretch">
                    <div className={`w-1.5 shrink-0 ${item.read ? 'bg-slate-600/60' : tone.bar}`} />
                    <div className="flex-1 min-w-0 p-3 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                          {!item.read && (
                            <span className="w-2 h-2 rounded-full bg-amber-300 shrink-0" aria-label="Chưa đọc" />
                          )}
                          <span className="text-sm shrink-0">{getCategoryEmoji(item.category)}</span>
                          <span className={`px-1.5 py-0.5 rounded-md border text-[9.5px] font-black uppercase ${tone.badge}`}>
                            {item.badge}
                          </span>
                          <span className="text-[10.5px] font-bold text-pink-200/90">
                            {item.actorName || ACTOR_LABELS[item.actorRole] || 'Hệ thống'}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-300 whitespace-nowrap">
                            <Clock className="w-3 h-3 text-slate-400" />
                            <span>{formatRelativeNotificationTime(item.createdAt)}</span>
                            <span className="hidden sm:inline text-slate-400">({formatExactNotificationTime(item.createdAt)})</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => deleteNotification(item.id)}
                            className="p-1 rounded-lg text-slate-400 hover:text-rose-200 hover:bg-rose-500/20 cursor-pointer"
                            title="Xóa thông báo"
                            aria-label="Xóa thông báo"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="text-xs sm:text-[13px] font-black text-white leading-snug">
                        {item.title}
                      </div>

                      {item.detail && (
                        <p className="text-[11.5px] text-slate-200/90 leading-relaxed">
                          {item.detail}
                        </p>
                      )}

                      {Array.isArray(item.metaItems) && item.metaItems.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          {item.metaItems.map((m, idx) => (
                            <span
                              key={idx}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/8 border border-white/12 text-[10px] font-bold text-slate-200"
                            >
                              <span className="text-slate-400">{m.label}:</span>
                              <span className="text-amber-200">{m.value}</span>
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                        <div className="flex items-center gap-1.5">
                          {item.action && (
                            <button
                              type="button"
                              onClick={() => {
                                markNotificationRead(item.id);
                                executeNotificationAction(item.action, {
                                  onNavigateTab,
                                  onOpenHomework,
                                  onClose: () => setIsOpen(false)
                                });
                              }}
                              className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-gradient-to-r from-amber-300 to-pink-400 text-slate-950 text-[11px] font-black cursor-pointer shadow"
                            >
                              <span>{item.action.label}</span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          )}
                          {!item.read && (
                            <button
                              type="button"
                              onClick={() => markNotificationRead(item.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-300/45 text-emerald-100 text-[10.5px] font-bold cursor-pointer"
                            >
                              <Check className="w-3 h-3" />
                              <span>Đánh dấu đã đọc</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-2.5 border-t border-white/10 bg-[#140d29] flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-slate-300">
          <span>🛡️ Tự động tạm ẩn thông báo nổi khi đang thi (DND) hoặc chơi Game toàn màn hình.</span>
          <button
            type="button"
            onClick={() => sendTestSystemNotification()}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-amber-200 font-bold cursor-pointer"
          >
            <Sparkles className="w-3 h-3" />
            <span>Thử thông báo</span>
          </button>
        </div>
      </div>
    </ViewportModalPortal>
  );
});

export default GlobalNotificationCenterModal;
