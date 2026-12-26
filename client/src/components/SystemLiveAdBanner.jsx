import React, { memo, useEffect, useMemo, useState } from 'react';
import { DownloadCloud, Lock, MessageCircle } from 'lucide-react';
import { ExclusiveBroadcastIcon } from './ExclusiveBroadcastIcons.jsx';
import { getAppUpdateState, subscribeAppUpdate } from '../services/appUpdateService.js';
import {
  buildBroadcastFeedItems,
  getBroadcastBridgeState,
  openChatFromBroadcast,
  openUpdateFromBroadcast,
  subscribeBroadcastBridge
} from '../services/broadcastHubBridge.js';

const THEME_CLASS = {
  promo: 'lb-theme-promo',
  info: 'lb-theme-info',
  success: 'lb-theme-success',
  warning: 'lb-theme-warning',
  crimson: 'lb-theme-crimson'
};

const SPEED_CLASS = {
  slow: 'lb-speed-slow',
  normal: 'lb-speed-normal',
  fast: 'lb-speed-fast'
};

const FONT_CLASS = {
  vietnam_modern: 'lb-font-vietnam',
  bricolage_luxe: 'lb-font-bricolage',
  editorial_serif: 'lb-font-serif',
  lora_royal: 'lb-font-lora',
  kawaii_rounded: 'lb-font-round',
  lexend_crystal: 'lb-font-lexend'
};

const COPIES_PER_HALF = 4;

/**
 * SystemLiveAdBanner — Ultra-Sleek Seamless Infinite Broadcast Ticker linked to
 * Community Chat (Chat Chung) & Live App Updates (v102).
 * - ZERO duplicate badges/clutter, mathematically exact -50% seam, compact Vietnamese font
 * - Never pauses/stutters on hover; ZERO dismiss/hide button for ANY user (Admin-only!)
 */
export const SystemLiveAdBanner = memo(function SystemLiveAdBanner({
  config = {},
  previewMode = false,
  className = ''
}) {
  const [updateState, setUpdateState] = useState(() => (previewMode ? null : getAppUpdateState()));
  const [bridgeState, setBridgeState] = useState(() => (previewMode ? null : getBroadcastBridgeState()));

  useEffect(() => {
    if (previewMode) return undefined;
    const u1 = subscribeAppUpdate(setUpdateState);
    const u2 = subscribeBroadcastBridge(setBridgeState);
    return () => {
      u1();
      u2();
    };
  }, [previewMode]);

  const feedItems = useMemo(() => {
    const built = buildBroadcastFeedItems(config, previewMode ? null : updateState, previewMode ? null : bridgeState);
    if (built.length > 0) return built;
    return [{ kind: 'ad', text: 'Chào mừng bạn đến với Kids Academy Pro — Học viện song ngữ độc quyền!' }];
  }, [config, previewMode, updateState, bridgeState]);

  const hasText = Boolean(String(config.announcementText || '').trim());
  const hasExtraFeed = feedItems.length > 1 && config.announcementIncludeUpdates !== false;
  if (!previewMode && !config.announcementEnabled && !hasExtraFeed) {
    return null;
  }
  if (!previewMode && config.announcementEnabled && !hasText && !hasExtraFeed) {
    return null;
  }

  const themeCls = THEME_CLASS[config.announcementType] || THEME_CLASS.promo;
  const speedCls = SPEED_CLASS[config.announcementSpeed] || SPEED_CLASS.normal;
  const fontCls = FONT_CLASS[config.announcementFont] || FONT_CLASS.vietnam_modern;
  const iconId = config.announcementIcon || 'celestial_megaphone';
  const badgeText = String(config.announcementBadge || '').trim().slice(0, 18);
  const useMarquee = config.announcementMarquee !== false;
  const vividBlink = config.announcementBlink !== 'gentle';
  const linkChat = config.announcementLinkChat !== false;
  const chatChannel = config.announcementChatChannel || 'general';
  const hasUpdate = Boolean(!previewMode && updateState?.hasUpdate);

  const renderHalfTrack = (halfKey) => (
    <div className="lb-marquee-half" aria-hidden={halfKey === 'b' ? 'true' : undefined}>
      {Array.from({ length: COPIES_PER_HALF }).map((_, repIdx) =>
        feedItems.map((item, itemIdx) => (
          <span key={`${halfKey}_${repIdx}_${itemIdx}`} className="lb-marquee-item">
            <ExclusiveBroadcastIcon id={item.kind === 'update' ? 'diamond_alert' : iconId} size={15} className="shrink-0" />
            <span className="lb-marquee-text">{item.text}</span>
            <span className="lb-marquee-sep" aria-hidden="true">✦</span>
          </span>
        ))
      )}
    </div>
  );

  return (
    <div
      data-live-ad-banner="true"
      data-no-dismiss="true"
      data-chat-linked={linkChat ? 'true' : 'false'}
      role="status"
      aria-live="polite"
      className={`lb-banner-shell ${themeCls} ${speedCls} ${fontCls} ${vividBlink ? 'lb-blink-vivid' : ''} w-full px-2.5 sm:px-3 py-1.5 flex items-center gap-2 shadow-md ${className}`}
    >
      {/* Compact Left Exclusive Emblem + Subtle Live Dot */}
      <div
        className="relative z-10 inline-flex items-center gap-1.5 shrink-0"
        title={badgeText || 'Thông báo toàn hệ thống'}
      >
        <div className="lb-icon-pulse shrink-0">
          <ExclusiveBroadcastIcon id={iconId} size={22} />
        </div>
        <span className="lb-beacon-dot w-2 h-2 rounded-full bg-amber-300 inline-block shrink-0" aria-hidden="true" />
      </div>

      {/* Seamless Endless Marquee Track linked directly to Chat Chung when enabled */}
      {useMarquee ? (
        <div
          className={`lb-marquee-viewport relative z-10 ${linkChat && !previewMode ? 'cursor-pointer' : ''}`}
          onClick={linkChat && !previewMode ? () => openChatFromBroadcast(chatChannel) : undefined}
          title={linkChat && !previewMode ? 'Bấm để mở ngay Kênh Chat Chung' : undefined}
        >
          <div className="lb-marquee-track">
            {renderHalfTrack('a')}
            {renderHalfTrack('b')}
          </div>
        </div>
      ) : (
        <div
          className={`relative z-10 flex-1 min-w-0 text-center ${linkChat && !previewMode ? 'cursor-pointer' : ''}`}
          onClick={linkChat && !previewMode ? () => openChatFromBroadcast(chatChannel) : undefined}
        >
          <div className="lb-blink-text lb-marquee-text truncate max-w-full">
            {feedItems[0].text}
          </div>
        </div>
      )}

      {/* Minimal Right Linked Icons (Chat Chung + Update Alert + Lock — NO dismiss button!) */}
      <div className="relative z-10 inline-flex items-center gap-1 shrink-0">
        {hasUpdate && (
          <button
            type="button"
            data-banner-update-btn="true"
            onClick={() => openUpdateFromBroadcast()}
            className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-emerald-400/25 border border-emerald-300/60 text-emerald-200 cursor-pointer"
            title="Có bản cập nhật mới — bấm để cập nhật ngay"
            aria-label="Mở cập nhật phiên bản mới"
          >
            <DownloadCloud className="w-3 h-3" />
          </button>
        )}
        {linkChat && !previewMode && (
          <button
            type="button"
            data-banner-chat-btn="true"
            onClick={() => openChatFromBroadcast(chatChannel)}
            className="relative inline-flex items-center justify-center w-6 h-6 rounded-full bg-pink-400/20 hover:bg-pink-400/35 border border-pink-200/45 text-pink-100 cursor-pointer"
            title="Mở Kênh Chat Chung liên kết"
            aria-label="Mở Kênh Chat Chung"
          >
            <MessageCircle className="w-3 h-3" />
            {bridgeState?.unreadChatPulse && (
              <span className="lb-beacon-dot absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-amber-300" />
            )}
          </button>
        )}
        <span
          className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-black/25 border border-white/15 text-amber-200/90 shrink-0"
          title="Thông báo toàn hệ thống khóa cố định — chỉ Admin tắt được"
          aria-label="Khóa cố định bởi Admin"
        >
          <Lock className="w-2.5 h-2.5" />
        </span>
      </div>
    </div>
  );
});

export default SystemLiveAdBanner;
