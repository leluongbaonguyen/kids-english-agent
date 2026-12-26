import React, { useEffect, useRef } from 'react';
import { drawPvzPlant } from './pvzArtworkRenderer.js';

/**
 * PvzPlantCardThumb — Renders a crisp, miniature live vector portrait
 * of ANY of the 36 plants inside the selector deck using the EXACT same
 * high-craft `drawPvzPlant` routine as the battle lawn!
 */
export default function PvzPlantCardThumb({ spec, size = 46 }) {
  const ref = useRef(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv || !spec) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = size;
    const h = Math.round(size * 0.92);
    cv.width = w * dpr;
    cv.height = h * dpr;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    drawPvzPlant(ctx, spec, w * 0.5, h * 0.58, (size / 66) * 0.95, 0.8, { boosted: false, hpRatio: 1 });
  }, [spec, size]);

  return (
    <canvas
      ref={ref}
      style={{ width: size, height: Math.round(size * 0.92) }}
      className="pointer-events-none select-none shrink-0"
      aria-hidden="true"
    />
  );
}
