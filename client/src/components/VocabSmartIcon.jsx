import React, { useMemo, useState, useEffect, memo } from 'react';
import { getVocabIconUrl } from '../constants/vocabIcons.js';

/**
 * VocabSmartIcon V13.0 — Hyper-Dimensional 3D & 4D Animated Artwork, Crystal Swatch & Emoji Stage
 *
 * Every icon renders inside a GPU-accelerated 3D/4D stage:
 * - Volumetric breathing levitation + dual-axis 3D parallax (pointer & mobile tilt reactive)
 * - 4D holographic conic orbital halo ring & iridescent specular glint sweep
 * - Synchronized ambient floor shadow for genuine floating depth
 */
function VocabSmartIcon({
  item,
  word,
  image,
  className = 'w-8 h-8',
  size,
  showBadge = false,
  animate = false,
  dance = false,
  enableOrbit = true
}) {
  const targetWord = (item?.word || word || '').trim();
  const fallbackImage = item?.image || image;
  const hexColor = item?.hex;
  const animClass = animate ? (dance ? 'icon-dance' : 'icon-bounce-playful') : '';

  const icon3dUrl = useMemo(() => getVocabIconUrl(item, targetWord), [item, targetWord]);
  const [imgError, setImgError] = useState(false);

  // Determine whether icon is medium/large enough to display the full 4D holographic orbital ring
  const showFull4DOrbit = useMemo(() => {
    if (!enableOrbit) return false;
    if (size && size >= 44) return true;
    return /\b(w-12|w-14|w-16|w-20|w-24|w-28|w-32|w-36|w-40|w-44|w-48|h-12|h-14|h-16|h-20|h-24|h-28|h-32|text-4xl|text-5xl|text-6xl)\b/.test(
      String(className || '')
    );
  }, [enableOrbit, size, className]);

  useEffect(() => {
    setImgError(false);
  }, [icon3dUrl]);

  const styleObj = size ? { width: `${size}px`, height: `${size}px` } : {};

  // 1. Unified 3D Pixar / PBR WebP icon inside 4D Holographic Stage
  if (icon3dUrl && !imgError) {
    return (
      <div
        data-4d-icon="true"
        className={`vocab-smart-icon ${animClass} relative inline-flex items-center justify-center shrink-0 select-none ${className}`}
        style={styleObj}
        title={targetWord}
      >
        {showFull4DOrbit && <span className="icon-4d-floor" aria-hidden="true" />}
        {showFull4DOrbit && <span className="icon-4d-orbit" aria-hidden="true" />}
        <span className="icon-4d-body relative">
          <img
            src={icon3dUrl}
            alt={targetWord}
            loading="lazy"
            decoding="async"
            draggable={false}
            onError={() => setImgError(true)}
            className="w-full h-full object-contain select-none pointer-events-none"
          />
          {showFull4DOrbit && <span className="icon-4d-glint" aria-hidden="true" />}
        </span>
        {showBadge && (
          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-slate-950 shadow-[0_0_8px_#34d399]" />
        )}
      </div>
    );
  }

  // 2. Database Unicode Emoji with 3D/4D Levitation & Depth Shadow
  if (fallbackImage) {
    return (
      <span
        data-4d-icon="true"
        className={`vocab-smart-icon vocab-emoji ${animClass} relative inline-flex items-center justify-center shrink-0 select-none font-emoji leading-none ${className}`}
        style={styleObj}
        title={targetWord}
      >
        {showFull4DOrbit && <span className="icon-4d-floor" aria-hidden="true" />}
        {showFull4DOrbit && <span className="icon-4d-orbit" aria-hidden="true" />}
        <span className="icon-4d-body leading-none flex items-center justify-center text-[1.12em] transform-gpu">
          {fallbackImage}
        </span>
        {showBadge && (
          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-pink-400 ring-2 ring-slate-950 shadow-[0_0_8px_#f472b6]" />
        )}
      </span>
    );
  }

  // 3. 3D Glossy Crystal Color Swatch Sphere
  if (hexColor) {
    return (
      <span
        data-4d-icon="true"
        className={`vocab-smart-icon ${animClass} relative inline-flex items-center justify-center shrink-0 rounded-full select-none ${className}`}
        style={styleObj}
        title={`${targetWord} (${hexColor})`}
      >
        {showFull4DOrbit && <span className="icon-4d-orbit" aria-hidden="true" />}
        <span
          className="icon-4d-body icon-3d-swatch relative w-full h-full rounded-full overflow-hidden"
          style={{
            backgroundColor: hexColor,
            border: '1.5px solid rgba(255,255,255,0.68)'
          }}
        >
          <span
            className="absolute top-[12%] left-[18%] w-[36%] h-[22%] rounded-full bg-white/60 blur-[1px] rotate-[-25deg] pointer-events-none"
            aria-hidden="true"
          />
          <span className="icon-4d-glint" aria-hidden="true" />
        </span>
      </span>
    );
  }

  // 4. Default Fallback 3D/4D Book Icon
  return (
    <span
      data-4d-icon="true"
      className={`vocab-smart-icon vocab-emoji ${animClass} relative inline-flex items-center justify-center shrink-0 select-none font-emoji leading-none ${className}`}
      style={styleObj}
      title={targetWord}
    >
      <span className="icon-4d-body leading-none flex items-center justify-center">
        📖
      </span>
    </span>
  );
}

export default memo(VocabSmartIcon);
