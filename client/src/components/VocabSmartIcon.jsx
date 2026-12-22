import { useMemo, useState, useEffect, memo } from 'react';
import { getVocabIconUrl } from '../constants/vocabIcons.js';
import { getFluent3DEmojiUrl } from '../data/fluent3dEmojiMap.js';
import { getSemanticFluentEmoji } from '../constants/vocabSemanticIcons.js';

/**
 * VocabSmartIcon — Static, Crisp Vocabulary Artwork, Fluent 3D, Crystal Swatch & Emoji Stage
 *
 * Resolution priority (100% unified across EN + ZH + Games + SRS):
 * 1. Bespoke / Pixar 3D WebP (`/images/vocab_3d/*.webp`, homonym-safe)
 * 2. Semantically upgraded Fluent 3D WebP (`vocabSemanticIcons.js` -> `/images/fluent3d/*.webp`)
 * 3. Exact database emoji -> local Microsoft Fluent 3D WebP (939+ EN & 1,700+ ZH words)
 * 4. Exact native Unicode emoji (preserves country flags & uniquely exact sports/items)
 * 5. Static glossy crystal color swatch sphere (`hex` / `hexColor`)
 * 6. Default static book fallback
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
  const semanticEmoji = useMemo(
    () => getSemanticFluentEmoji(item, targetWord),
    [item, targetWord]
  );
  const fallbackImage = semanticEmoji || item?.image || image;
  const hexColor = item?.hex || item?.hexColor;

  const icon3dUrl = useMemo(() => {
    if (item?.icon3dUrl) return item.icon3dUrl;
    const customUrl = getVocabIconUrl(item, targetWord);
    if (customUrl) return customUrl;
    if (semanticEmoji) {
      const semUrl = getFluent3DEmojiUrl(semanticEmoji);
      if (semUrl) return semUrl;
    }
    const rawEmoji = item?.image || image;
    if (rawEmoji) {
      const fluentUrl = getFluent3DEmojiUrl(rawEmoji);
      if (fluentUrl) return fluentUrl;
    }
    return null;
  }, [item, targetWord, semanticEmoji, image]);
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
