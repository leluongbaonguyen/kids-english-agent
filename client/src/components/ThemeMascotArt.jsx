import { memo, useState, useEffect } from 'react';
import {
  DEFAULT_LAYOUT_MOTIF_ID,
  LAYOUT_MOTIF_IDS,
  resolveLayoutMotif
} from '../constants/layoutMotifsCatalog.js';
import {
  getLiveSystemSnapshot,
  subscribeLiveSystemConfig
} from '../services/liveSystemConfig.js';
import { BORDER_ANIM_PREVIEW_EVENT } from '../services/themeBorderEngine.js';

export const MASCOT_ART_URLS = Object.freeze(
  Object.fromEntries(LAYOUT_MOTIF_IDS.map((id) => [id, `/mascots/${id}.webp`]))
);

export function getMascotArtUrl(motifId = '') {
  const motif = resolveLayoutMotif(motifId);
  return MASCOT_ART_URLS[motif.id] || `/mascots/${DEFAULT_LAYOUT_MOTIF_ID}.webp`;
}

/**
 * useActiveLayoutMotif — Subscribes any component cleanly to the live Admin-controlled
 * 20-theme Mystical Layout Motif & Matching 3D Mystical Mascot (with optional preview override).
 */
export function useActiveLayoutMotif(overrideMotifId = '') {
  const [liveMotifId, setLiveMotifId] = useState(
    () => getLiveSystemSnapshot()?.systemConfig?.layoutMotifId || DEFAULT_LAYOUT_MOTIF_ID
  );

  useEffect(() => {
    const unsub = subscribeLiveSystemConfig((snap) => {
      const nextId = snap?.systemConfig?.layoutMotifId || DEFAULT_LAYOUT_MOTIF_ID;
      setLiveMotifId(nextId);
    });
    const onPreview = (ev) => {
      const pId = ev?.detail?.motifId;
      if (typeof pId === 'string') {
        setLiveMotifId(
          pId || getLiveSystemSnapshot()?.systemConfig?.layoutMotifId || DEFAULT_LAYOUT_MOTIF_ID
        );
      }
    };
    window.addEventListener('kids-layout-motif-preview', onPreview);
    return () => {
      unsub();
      window.removeEventListener('kids-layout-motif-preview', onPreview);
    };
  }, []);

  return resolveLayoutMotif(overrideMotifId || liveMotifId);
}

/**
 * ThemeMascotArt — Renders the 20 brand-new Mystical Cute 3D Studio Mascots
 * inside a luminous porcelain-crystal medallion frame (100% WebP 512x512 assets,
 * zero legacy vector mascots).
 */
export const ThemeMascotArt = memo(function ThemeMascotArt({
  motifId = '',
  size = 44,
  className = '',
  showGlow = true,
  roundedFull = false
}) {
  const motif = resolveLayoutMotif(motifId);
  const [fallbackActive, setFallbackActive] = useState(false);
  const [mascotStyle, setMascotStyle] = useState(
    () => getLiveSystemSnapshot()?.systemConfig?.borderAnimConfig?.mascotStyle || 'realistic_3d'
  );

  useEffect(() => {
    setFallbackActive(false);
  }, [motif.id]);

  useEffect(() => {
    const unsub = subscribeLiveSystemConfig((snap) => {
      const nextStyle = snap?.systemConfig?.borderAnimConfig?.mascotStyle || 'realistic_3d';
      setMascotStyle(nextStyle);
    });
    const onPreview = (ev) => {
      const nextStyle = ev?.detail?.config?.mascotStyle;
      if (nextStyle) setMascotStyle(nextStyle);
    };
    window.addEventListener(BORDER_ANIM_PREVIEW_EVENT, onPreview);
    return () => {
      unsub();
      window.removeEventListener(BORDER_ANIM_PREVIEW_EVENT, onPreview);
    };
  }, []);

  const showLiveRing = Boolean((showGlow || mascotStyle === 'crystal_halo') && Number(size) >= 34);
  const srcUrl = fallbackActive
    ? `/mascots/${DEFAULT_LAYOUT_MOTIF_ID}.webp`
    : getMascotArtUrl(motif.id);

  return (
    <span
      className={`theme-mascot-3d-medallion shrink-0 select-none ${roundedFull ? 'is-rounded-full' : ''} ${showLiveRing ? 'has-live-ring' : ''} ${mascotStyle === 'crystal_halo' ? 'is-crystal-halo' : ''} ${className}`}
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${motif.mascotName} — ${motif.name}`}
      data-theme-mascot={motif.id}
      data-mascot-render={mascotStyle === 'crystal_halo' ? 'crystal_halo' : 'realistic_3d'}
    >
      <img
        src={srcUrl}
        alt={`${motif.mascotName} — ${motif.name}`}
        width={size}
        height={size}
        loading="eager"
        decoding="async"
        draggable={false}
        onError={() => {
          if (!fallbackActive) setFallbackActive(true);
        }}
        className="theme-mascot-3d-img"
      />
    </span>
  );
});

export default ThemeMascotArt;
