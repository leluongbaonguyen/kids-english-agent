import { memo, useState, useEffect } from 'react';
import {
  DEFAULT_LAYOUT_MOTIF_ID,
  LAYOUT_MOTIF_IDS,
  resolveLayoutMotif
} from '../constants/layoutMotifsCatalog.js';
import {
  getSavedMascot50Id,
  resolveCosmicMascot50,
  subscribeMascot50
} from '../constants/cosmicFairytaleMascots50.js';
import {
  getLiveSystemSnapshot,
  subscribeLiveSystemConfig
} from '../services/liveSystemConfig.js';
import { BORDER_ANIM_PREVIEW_EVENT } from '../services/themeBorderEngine.js';
import { isNewYearThemeEnabled, subscribeNewYearTheme } from '../services/newYearThemeEngine.js';
import { CosmicMascot2DArt } from './CosmicMascot2DArt.jsx';

export const MASCOT_ART_URLS = Object.freeze(
  Object.fromEntries(LAYOUT_MOTIF_IDS.map((id) => [id, `/mascots/${id}.webp`]))
);

export function getMascotArtUrl(motifId = '') {
  const motif = resolveLayoutMotif(motifId);
  return MASCOT_ART_URLS[motif.id] || `/mascots/${DEFAULT_LAYOUT_MOTIF_ID}.webp`;
}

/**
 * useActiveLayoutMotif — Subscribes cleanly to BOTH the live Admin Layout Motif
 * AND the user's chosen 50-Mascot 2D Fairytale/Cosmic companion!
 */
export function useActiveLayoutMotif(overrideMotifId = '') {
  const [liveMotifId, setLiveMotifId] = useState(
    () => getLiveSystemSnapshot()?.systemConfig?.layoutMotifId || DEFAULT_LAYOUT_MOTIF_ID
  );
  const [userMascot50, setUserMascot50] = useState(() => resolveCosmicMascot50(getSavedMascot50Id()));

  useEffect(() => {
    const unsub = subscribeLiveSystemConfig((snap) => {
      const nextId = snap?.systemConfig?.layoutMotifId || DEFAULT_LAYOUT_MOTIF_ID;
      setLiveMotifId(nextId);
    });
    const unsub50 = subscribeMascot50((m) => {
      if (m) setUserMascot50(m);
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
      unsub50();
      window.removeEventListener('kids-layout-motif-preview', onPreview);
    };
  }, []);

  const baseMotif = resolveLayoutMotif(overrideMotifId || liveMotifId);
  if (overrideMotifId) return baseMotif;
  return {
    ...baseMotif,
    mascot50Id: userMascot50.id,
    mascotName: userMascot50.name,
    mascotGreeting: userMascot50.greeting
  };
}

/**
 * ThemeMascotArt — System-Wide Animated 2D Fairytale & Cosmic-Mystical Mascot Medallion (50 Mascots, v123).
 * Renders live animated 2D CosmicMascot2DArt everywhere across Header, Home, Mobile App, Profiles & Exams!
 */
export const ThemeMascotArt = memo(function ThemeMascotArt({
  motifId = '',
  size = 44,
  className = '',
  showGlow = true,
  roundedFull = false,
  animated = true
}) {
  const [selected50Id, setSelected50Id] = useState(() => getSavedMascot50Id());
  const [festiveOn, setFestiveOn] = useState(() => isNewYearThemeEnabled());
  const [mascotStyle, setMascotStyle] = useState(
    () => getLiveSystemSnapshot()?.systemConfig?.borderAnimConfig?.mascotStyle || 'realistic_3d'
  );

  useEffect(() => {
    const unsub50 = subscribeMascot50((m) => {
      if (m?.id) setSelected50Id(m.id);
    });
    const unsubNy = subscribeNewYearTheme(setFestiveOn);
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
      unsub50();
      unsubNy();
      unsub();
      window.removeEventListener(BORDER_ANIM_PREVIEW_EVENT, onPreview);
    };
  }, []);

  const resolvedMascot = resolveCosmicMascot50(motifId || selected50Id);
  const showLiveRing = Boolean((showGlow || mascotStyle === 'crystal_halo') && Number(size) >= 34);

  return (
    <span
      className={`theme-mascot-3d-medallion shrink-0 select-none ${roundedFull ? 'is-rounded-full' : ''} ${showLiveRing ? 'has-live-ring' : ''} ${mascotStyle === 'crystal_halo' ? 'is-crystal-halo' : ''} ${className}`}
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${resolvedMascot.name} — ${resolvedMascot.nameEn}`}
      data-theme-mascot={resolvedMascot.id}
      data-mascot-50-id={resolvedMascot.id}
      data-mascot-render={mascotStyle === 'crystal_halo' ? 'crystal_halo' : 'cosmic_2d_animated'}
    >
      <CosmicMascot2DArt
        mascotId={resolvedMascot.id}
        size={size}
        animated={animated}
        festiveAccent={Boolean(festiveOn && Number(size) >= 34)}
      />
    </span>
  );
});

export default ThemeMascotArt;
