import React, { memo } from 'react';
import { Lock } from 'lucide-react';
import { ExclusiveBroadcastIcon } from './ExclusiveBroadcastIcons.jsx';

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
  editorial_serif: 'lb-font-serif',
  kawaii_rounded: 'lb-font-round'
};

const COPIES_PER_HALF = 4;

/**
 * SystemLiveAdBanner — Ultra-Sleek Seamless Infinite Live Broadcast Ticker (v100)
 * - ZERO duplicate badges/clutter — compact single icon + tiny LIVE beacon + pure message loop
 * - Mathematically seamless 2×4 identical half-track marquee (`-50%` exact seam, constant linear speed)
 * - Never pauses/stutters on hover; ZERO dismiss/hide button for ANY user (Admin-only!)
 */
export const SystemLiveAdBanner = memo(function SystemLiveAdBanner({
  config = {},
  previewMode = false,
  className = ''
}) {
  const text = String(config.announcementText || '').trim();
  if (!previewMode && (!config.announcementEnabled || !text)) {
    return null;
  }

  const displayText = text || 'Chào mừng bạn đến với Kids Academy Pro — Học viện song ngữ độc quyền!';
  const themeCls = THEME_CLASS[config.announcementType] || THEME_CLASS.promo;
  const speedCls = SPEED_CLASS[config.announcementSpeed] || SPEED_CLASS.normal;
  const fontCls = FONT_CLASS[config.announcementFont] || FONT_CLASS.vietnam_modern;
  const iconId = config.announcementIcon || 'celestial_megaphone';
  const badgeText = String(config.announcementBadge || '').trim().slice(0, 18);
  const useMarquee = config.announcementMarquee !== false;
  const vividBlink = config.announcementBlink !== 'gentle';

  const renderHalfTrack = (halfKey) => (
    <div className="lb-marquee-half" aria-hidden={halfKey === 'b' ? 'true' : undefined}>
      {Array.from({ length: COPIES_PER_HALF }).map((_, idx) => (
        <span key={`${halfKey}_${idx}`} className="lb-marquee-item">
          <ExclusiveBroadcastIcon id={iconId} size={15} className="shrink-0" />
          <span className="lb-marquee-text">{displayText}</span>
          <span className="lb-marquee-sep" aria-hidden="true">✦</span>
        </span>
      ))}
    </div>
  );

  return (
    <div
      data-live-ad-banner="true"
      data-no-dismiss="true"
      role="status"
      aria-live="polite"
      className={`lb-banner-shell ${themeCls} ${speedCls} ${fontCls} ${vividBlink ? 'lb-blink-vivid' : ''} w-full px-2.5 sm:px-3 py-1.5 flex items-center gap-2 shadow-md ${className}`}
    >
      {/* Compact Left Exclusive Emblem + Subtle Live Dot (zero duplicate labels) */}
      <div
        className="relative z-10 inline-flex items-center gap-1.5 shrink-0"
        title={badgeText || 'Thông báo toàn hệ thống'}
      >
        <div className="lb-icon-pulse shrink-0">
          <ExclusiveBroadcastIcon id={iconId} size={22} />
        </div>
        <span className="lb-beacon-dot w-2 h-2 rounded-full bg-amber-300 inline-block shrink-0" aria-hidden="true" />
      </div>

      {/* Seamless Endless Marquee Track (2 identical halves × 4 repeats = zero jump on 4K!) */}
      {useMarquee ? (
        <div className="lb-marquee-viewport relative z-10">
          <div className="lb-marquee-track">
            {renderHalfTrack('a')}
            {renderHalfTrack('b')}
          </div>
        </div>
      ) : (
        <div className="relative z-10 flex-1 min-w-0 text-center">
          <div className="lb-blink-text text-[11px] sm:text-xs font-extrabold tracking-wide truncate max-w-full">
            {displayText}
          </div>
        </div>
      )}

      {/* Minimal Locked Icon (NO Hide/Close button for ANY user!) */}
      <span
        className="relative z-10 inline-flex items-center justify-center w-5 h-5 rounded-full bg-black/25 border border-white/15 text-amber-200/90 shrink-0"
        title="Thông báo toàn hệ thống khóa cố định — chỉ Admin tắt được"
        aria-label="Khóa cố định bởi Admin"
      >
        <Lock className="w-2.5 h-2.5" />
      </span>
    </div>
  );
});

export default SystemLiveAdBanner;
