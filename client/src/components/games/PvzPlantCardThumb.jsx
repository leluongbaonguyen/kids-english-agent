import React, { useEffect, useRef } from 'react';
import { drawPvzPlant } from './pvzArtworkRenderer.js';

/**
 * PvzPlantCardThumb — Unclipped centered miniature portrait of EVERY plant species.
 * Scaled carefully (`size / 84`) with vertical anchor centered at `h * 0.56` so even
 * tall crowns, horns, halos & gatling barrels fit completely inside the card!
 */
function PvzPlantCardThumb({ spec, size = 40 }) {
  const ref = useRef(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv || !spec) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = size;
    const h = size;
    cv.width = w * dpr;
    cv.height = h * dpr;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    drawPvzPlant(ctx, spec, w * 0.48, h * 0.58, size / 84, 0.7, { boosted: false, hpRatio: 1 });
  }, [spec, size]);

  return (
    <canvas
      ref={ref}
      style={{ width: size, height: size }}
      className="pointer-events-none select-none shrink-0"
      aria-hidden="true"
    />
  );
}

export default React.memo(PvzPlantCardThumb);
