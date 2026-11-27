import React, { useMemo, useState, useEffect, memo } from 'react';
import { getVocabIconUrl } from '../constants/vocabIcons.js';

/**
 * VocabSmartIcon - Single Unified 3D Artwork & Emoji Icon Component
 *
 * @param {Object} props
 * @param {Object} [props.item] - Vocabulary object with .id, .word, .image, .hex
 * @param {string} [props.word] - English word
 * @param {string} [props.image] - Fallback emoji
 * @param {string} [props.className] - Tailwind CSS classes for size & styling
 * @param {number} [props.size] - Explicit size in pixels (optional)
 * @param {boolean} [props.showBadge] - Whether to show indicator dot
 * @param {boolean} [props.animate] - Whether to enable physics-based bouncing (default: true)
 * @param {boolean} [props.dance] - Whether to use rhythmic dance instead of squash-hop (default: false)
 */
function VocabSmartIcon({
  item,
  word,
  image,
  className = 'w-8 h-8',
  size,
  showBadge = false,
  animate = false,
  dance = false
}) {
  const targetWord = (item?.word || word || '').trim();
  const fallbackImage = item?.image || image;
  const hexColor = item?.hex;
  const animClass = animate ? (dance ? 'icon-dance' : 'icon-bounce-playful') : '';

  const icon3dUrl = useMemo(() => getVocabIconUrl(item, targetWord), [item, targetWord]);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [icon3dUrl]);

  const styleObj = size ? { width: `${size}px`, height: `${size}px` } : {};

  // 1. Unified 3D Pixar / PBR WebP icon
  if (icon3dUrl && !imgError) {
    return (
      <div
        className={`vocab-smart-icon ${animClass} relative inline-flex items-center justify-center shrink-0 select-none ${className}`}
        style={styleObj}
        title={targetWord}
      >
        <img
          src={icon3dUrl}
          alt={targetWord}
          loading="lazy"
          decoding="async"
          draggable={false}
          onError={() => setImgError(true)}
          className="w-full h-full object-contain select-none pointer-events-none"
        />
        {showBadge && (
          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-slate-950" />
        )}
      </div>
    );
  }

  // 2. Database Unicode Emoji fallback for remaining words
  if (fallbackImage) {
    return (
      <span
        className={`vocab-smart-icon vocab-emoji ${animClass} relative inline-flex items-center justify-center shrink-0 select-none font-emoji leading-none ${className}`}
        style={styleObj}
        title={targetWord}
      >
        <span className="leading-none flex items-center justify-center text-[1.1em] transform-gpu">
          {fallbackImage}
        </span>
        {showBadge && (
          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-pink-400 ring-2 ring-slate-950" />
        )}
      </span>
    );
  }

  // 3. Clean Color Swatch Circle
  if (hexColor) {
    return (
      <span
        className={`vocab-smart-icon ${animClass} relative inline-flex items-center justify-center shrink-0 rounded-full select-none ${className}`}
        style={{
          ...styleObj,
          backgroundColor: hexColor,
          border: '1.5px solid rgba(255,255,255,0.6)'
        }}
        title={`${targetWord} (${hexColor})`}
      />
    );
  }

  // 4. Default Fallback icon
  return (
    <span
      className={`vocab-smart-icon vocab-emoji ${animClass} relative inline-flex items-center justify-center shrink-0 select-none font-emoji leading-none ${className}`}
      style={styleObj}
      title={targetWord}
    >
      <span className="leading-none flex items-center justify-center">
        📖
      </span>
    </span>
  );
}

export default memo(VocabSmartIcon);
