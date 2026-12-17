import { useMemo, useState, useEffect, memo } from 'react';
import { getVocabIconUrl } from '../constants/vocabIcons.js';

/**
 * VocabSmartIcon — Static, Crisp Vocabulary Artwork, Crystal Swatch & Emoji Stage
 *
 * Renders clean 3D Pixar / PBR WebP artwork, Unicode emojis, or crystal color swatches
 * without floating, spinning, pulsing, or pointer-tilt animations so vocabulary stays steady and readable.
 */
function VocabSmartIcon({
  item,
  word,
  image,
  className = 'w-8 h-8',
  size,
  showBadge = false
}) {
  const targetWord = (item?.word || word || '').trim();
  const fallbackImage = item?.image || image;
  const hexColor = item?.hex;

  const icon3dUrl = useMemo(
    () => item?.icon3dUrl || getVocabIconUrl(item, targetWord),
    [item, targetWord]
  );
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [icon3dUrl]);

  const styleObj = size ? { width: `${size}px`, height: `${size}px` } : {};

  // 1. Unified 3D Pixar / PBR WebP icon (static, crisp)
  if (icon3dUrl && !imgError) {
    return (
      <div
        className={`vocab-smart-icon relative inline-flex items-center justify-center shrink-0 select-none ${className}`}
        style={styleObj}
        title={targetWord}
      >
        <img
          src={icon3dUrl}
          alt={targetWord}
          width={64}
          height={64}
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

  // 2. Database Unicode Emoji (static, crisp)
  if (fallbackImage) {
    return (
      <span
        className={`vocab-smart-icon vocab-emoji relative inline-flex items-center justify-center shrink-0 select-none font-emoji leading-none ${className}`}
        style={styleObj}
        title={targetWord}
      >
        <span className="leading-none flex items-center justify-center text-[1.12em]">
          {fallbackImage}
        </span>
        {showBadge && (
          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-pink-400 ring-2 ring-slate-950" />
        )}
      </span>
    );
  }

  // 3. Static Glossy Crystal Color Swatch Sphere
  if (hexColor) {
    return (
      <span
        className={`vocab-smart-icon relative inline-flex items-center justify-center shrink-0 rounded-full select-none ${className}`}
        style={styleObj}
        title={`${targetWord} (${hexColor})`}
      >
        <span
          className="icon-3d-swatch relative w-full h-full rounded-full overflow-hidden"
          style={{
            backgroundColor: hexColor,
            border: '1.5px solid rgba(255,255,255,0.68)'
          }}
        >
          <span
            className="absolute top-[12%] left-[18%] w-[36%] h-[22%] rounded-full bg-white/55 blur-[1px] rotate-[-25deg] pointer-events-none"
            aria-hidden="true"
          />
        </span>
      </span>
    );
  }

  // 4. Default Static Book Icon
  return (
    <span
      className={`vocab-smart-icon vocab-emoji relative inline-flex items-center justify-center shrink-0 select-none font-emoji leading-none ${className}`}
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
