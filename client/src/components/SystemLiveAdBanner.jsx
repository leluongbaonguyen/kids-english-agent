import React, { memo } from 'react';
import { Lock, Radio } from 'lucide-react';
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

/**
 * SystemLiveAdBanner — Locked System-Wide Live Advertisement & Broadcast Ticker (v98)
 * - ZERO dismiss/hide button for ANY user (strictly controlled ON/OFF by Admin only!)
 * - 8 System-Exclusive multi-layered inline SVG emblems
 * - GPU-composited seamless horizontal marquee + attention-grabbing blinking beacon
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

  const displayText = text || 'Chào mừng bạn đến với Kids Academy Pro — Hệ thống song ngữ độc quyền!';
  const themeCls = THEME_CLASS[config.announcementType] || THEME_CLASS.promo;
  const speedCls = SPEED_CLASS[config.announcementSpeed] || SPEED_CLASS.normal;
  const iconId = config.announcementIcon || 'celestial_megaphone';
  const badgeText = String(config.announcementBadge || 'ĐỘC QUYỀN • LIVE').trim().slice(0, 26);
  const useMarquee = config.announcementMarquee !== false;
  const vividBlink = config.announcementBlink !== 'gentle';

  const unitContent = (
    <span className="inline-flex items-center gap-3 pr-10 text-xs sm:text-sm font-black tracking-wide">
      <ExclusiveBroadcastIcon id={iconId} size={22} className="shrink-0" />
      <span className={vividBlink ? 'text-amber-100' : 'text-white'}>{displayText}</span>
      <span className="px-2 py-0.5 rounded-full bg-amber-300/25 border border-amber-200/55 text-[10px] font-black text-amber-200">
        {badgeText}
      </span>
      <ExclusiveBroadcastIcon id="star_trophy" size={19} className="shrink-0 opacity-90" />
    </span>
  );

  return (
    <div
      data-live-ad-banner="true"
      data-no-dismiss="true"
      role="status"
      aria-live="polite"
      className={`lb-banner-shell ${themeCls} ${speedCls} ${vividBlink ? 'lb-blink-vivid' : ''} w-full px-2.5 sm:px-3.5 py-2 flex items-center gap-2.5 shadow-lg ${className}`}
    >
      {/* Left Exclusive Flashing Emblem & LIVE Badge */}
      <div className="relative z-10 flex items-center gap-2 shrink-0">
        <div className="lb-icon-pulse shrink-0">
          <ExclusiveBroadcastIcon id={iconId} size={30} />
        </div>
        <div className="hidden sm:flex flex-col items-start leading-tight">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-500/35 border border-rose-200/65 text-[9.5px] font-black text-white uppercase tracking-wider">
            <span className="lb-beacon-dot w-2 h-2 rounded-full bg-amber-300 inline-block" />
            <Radio className="w-2.5 h-2.5" />
            <span className="lb-blink-text">{badgeText}</span>
          </span>
        </div>
      </div>

      {/* Center Scrolling Marquee OR Static Vivid Flashing Copy */}
      {useMarquee ? (
        <div className="lb-marquee-viewport relative z-10" title="Di chuột để tạm dừng đọc kỹ">
          <div className="lb-marquee-track">
            {unitContent}
            {unitContent}
          </div>
        </div>
      ) : (
        <div className="relative z-10 flex-1 min-w-0 text-center">
          <div className="lb-blink-text inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-black tracking-wide truncate max-w-full">
            <span className="truncate">{displayText}</span>
          </div>
        </div>
      )}

      {/* Right Locked Broadcast Indicator (NO Hide/Close button for ANY user!) */}
      <div
        className="relative z-10 hidden md:inline-flex items-center gap-1 px-2 py-1 rounded-full bg-slate-950/55 border border-white/20 text-[9.5px] font-black text-amber-200 shrink-0"
        title="Thông báo toàn hệ thống do Admin khóa cố định — không thể ẩn"
      >
        <span className="lb-beacon-dot w-1.5 h-1.5 rounded-full bg-emerald-300 inline-block" />
        <Lock className="w-2.5 h-2.5" />
        <span>PINNED</span>
      </div>
    </div>
  );
});

export default SystemLiveAdBanner;
