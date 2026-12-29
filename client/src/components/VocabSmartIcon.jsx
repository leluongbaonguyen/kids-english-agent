import { useMemo, useState, useEffect, memo } from 'react';
import { getVocabIconUrl } from '../constants/vocabIcons.js';
import { getFluent3DEmojiUrl } from '../data/fluent3dEmojiMap.js';
import { getSemanticFluentEmoji } from '../constants/vocabSemanticIcons.js';
import { resolveVocabVectorSpec } from '../constants/vocabVectorSpecs.js';
import VocabVector3DStudio from './VocabVector3DStudio.jsx';

/**
 * VocabSmartIcon — v134 Studio-Crisp Vocabulary Artwork, Infinite-DPI 3D Vectors & Fluent 3D Stage
 *
 * Resolution priority (100% unified across EN + ZH + Games + Arena + SRS):
 * 1. VocabVector3DStudio infinite-DPI 3D SVG (homonym-safe Colors, Shapes, Numbers, Ordinals, Fractions, Roman Numerals, Math & Bespoke Objects)
 * 2. Remastered zero-halo Pixar 3D WebP (`/images/vocab_3d/*.webp`, homonym-safe)
 * 3. Semantically upgraded Microsoft Fluent 3D WebP (`vocabSemanticIcons.js` -> `/images/fluent3d/*.webp`, overrides stale SQLite fluent URLs)
 * 4. Pre-baked item.icon3dUrl (valid local `/images/fluent3d/*.webp` or custom URL)
 * 5. Database emoji -> local Microsoft Fluent 3D WebP
 * 6. Exact native Unicode emoji (preserves country flags 🇻🇳 🇨🇳 🇺🇸 🇯🇵 🇰🇷 🇬🇧 🇫🇷)
 * 7. Default static book fallback
 */
function VocabSmartIcon({
  item,
  word,
  image,
  className = 'w-8 h-8',
  size,
  showBadge = false
}) {
  const targetWord = (item?.word || item?.enWord || word || '').trim();

  const vectorSpec = useMemo(
    () => resolveVocabVectorSpec(item, targetWord),
    [item, targetWord]
  );

  const semanticEmoji = useMemo(
    () => getSemanticFluentEmoji(item, targetWord),
    [item, targetWord]
  );

  const fallbackImage = semanticEmoji || item?.image || item?.emoji || image;

  const icon3dUrl = useMemo(() => {
    if (vectorSpec) return null;

    // Priority 2: Remastered zero-halo bespoke Pixar 3D WebP (/images/vocab_3d/*)
    const customUrl = getVocabIconUrl(item, targetWord);
    if (customUrl) return customUrl;
    if (item?.icon3dUrl && String(item.icon3dUrl).includes('/images/vocab_3d/')) {
      return item.icon3dUrl;
    }

    // Priority 3: Semantic accuracy override (supersedes stale pre-baked SQLite /images/fluent3d/* URLs!)
    if (semanticEmoji) {
      const semUrl = getFluent3DEmojiUrl(semanticEmoji);
      if (semUrl) return semUrl;
    }

    // Priority 4: Existing pre-baked 3D icon URL
    if (item?.icon3dUrl) return item.icon3dUrl;

    // Priority 5: Database emoji -> local Microsoft Fluent 3D WebP
    const rawEmoji = item?.image || item?.emoji || image;
    if (rawEmoji) {
      const fluentUrl = getFluent3DEmojiUrl(rawEmoji);
      if (fluentUrl) return fluentUrl;
    }
    return null;
  }, [vectorSpec, item, targetWord, semanticEmoji, image]);

  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [icon3dUrl]);

  const styleObj = size ? { width: `${size}px`, height: `${size}px` } : {};

  // 1. Infinite-DPI Studio-Lit 3D Vector SVG (Colors, Shapes, Numbers, Ordinals, Fractions, Roman, Math)
  if (vectorSpec) {
    return (
      <div
        className={`vocab-smart-icon vocab-vector-3d relative inline-flex items-center justify-center shrink-0 select-none ${className}`}
        style={styleObj}
        title={targetWord || item?.hanzi || ''}
        data-icon-engine="vector3d"
      >
        <VocabVector3DStudio spec={vectorSpec} />
        {showBadge && (
          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-slate-950" />
        )}
      </div>
    );
  }

  // 2. Remastered Zero-Halo Pixar 3D / Microsoft Fluent 3D WebP
  if (icon3dUrl && !imgError) {
    return (
      <div
        className={`vocab-smart-icon relative inline-flex items-center justify-center shrink-0 select-none ${className}`}
        style={styleObj}
        title={targetWord || item?.hanzi || ''}
        data-icon-engine={String(icon3dUrl).includes('/vocab_3d/') ? 'pixar3d' : 'fluent3d'}
      >
        <img
          src={icon3dUrl}
          alt={targetWord || item?.hanzi || 'vocab icon'}
          width={96}
          height={96}
          loading="lazy"
          decoding="async"
          draggable={false}
          onError={() => setImgError(true)}
          className="w-full h-full object-contain select-none pointer-events-none drop-shadow-[0_2px_4px_rgba(2,6,23,0.34)]"
        />
        {showBadge && (
          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-slate-950" />
        )}
      </div>
    );
  }

  // 3. Exact Native Unicode Emoji (preserves country flags 🇻🇳 🇨🇳 🇺🇸 🇯🇵 🇰🇷 🇬🇧 🇫🇷)
  if (fallbackImage) {
    return (
      <span
        className={`vocab-smart-icon vocab-emoji relative inline-flex items-center justify-center shrink-0 select-none font-emoji leading-none ${className}`}
        style={styleObj}
        title={targetWord || item?.hanzi || ''}
        data-icon-engine="emoji"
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

  // 4. Default Static Book Icon
  return (
    <span
      className={`vocab-smart-icon vocab-emoji relative inline-flex items-center justify-center shrink-0 select-none font-emoji leading-none ${className}`}
      style={styleObj}
      title={targetWord}
      data-icon-engine="fallback"
    >
      <span className="leading-none flex items-center justify-center">
        📖
      </span>
    </span>
  );
}

export default memo(VocabSmartIcon);
