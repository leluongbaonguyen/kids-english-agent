import { useState, useEffect, useRef, useCallback } from 'react';

const DRAG_THRESHOLD_PX = 6;

export function clampFloatingCoords(x, y, elemWidth, elemHeight, viewportW, viewportH, margins = {}) {
  const leftM = Number(margins.left ?? 8);
  const rightM = Number(margins.right ?? 8);
  const topM = Number(margins.top ?? 8);
  const bottomM = Number(margins.bottom ?? 8);

  const safeW = Math.max(32, Number(elemWidth) || 60);
  const safeH = Math.max(32, Number(elemHeight) || 44);
  const maxX = Math.max(leftM, viewportW - safeW - rightM);
  const maxY = Math.max(topM, viewportH - safeH - bottomM);

  return {
    x: Math.round(Math.max(leftM, Math.min(maxX, Number(x) || leftM))),
    y: Math.round(Math.max(topM, Math.min(maxY, Number(y) || topM)))
  };
}

function loadSavedPos(storageKey) {
  if (!storageKey || typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage?.getItem(storageKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && Number.isFinite(Number(parsed.x)) && Number.isFinite(Number(parsed.y))) {
      return { x: Number(parsed.x), y: Number(parsed.y) };
    }
  } catch {}
  return null;
}

function persistSavedPos(storageKey, pos) {
  if (!storageKey || typeof window === 'undefined') return;
  try {
    if (!pos) {
      window.localStorage?.removeItem(storageKey);
    } else {
      window.localStorage?.setItem(storageKey, JSON.stringify({ x: Math.round(pos.x), y: Math.round(pos.y) }));
    }
  } catch {}
}

/**
 * Reusable 60 FPS Free-Floating Draggable Hook (Mouse + Touch + Pen).
 * - Uses window-level pointermove/pointerup listeners during drag so dragging works
 *   flawlessly even on native <button> orbs, iOS Safari, Android Chrome, and rapid mouse flicks.
 * - Never blocks normal clicks/taps (6px deadzone threshold)
 * - Auto-clamps inside viewport on drag, resize, and orientation change
 * - Persists user-chosen free position in localStorage
 */
export function useFreeFloatingPosition({
  storageKey,
  margins = { left: 8, right: 8, top: 8, bottom: 8 },
  ignoreInteractiveTargets = false
} = {}) {
  const [pos, setPos] = useState(() => loadSavedPos(storageKey));
  const [isDragging, setIsDragging] = useState(false);

  const containerRef = useRef(null);
  const posRef = useRef(pos);
  posRef.current = pos;

  const marginsRef = useRef(margins);
  marginsRef.current = margins;

  const dragMetaRef = useRef({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
    elemW: 60,
    elemH: 44,
    moved: false,
    lastDragEndAt: 0
  });
  const rafRef = useRef(null);
  const pendingCoordsRef = useRef(null);
  const cleanupListenersRef = useRef(null);

  const clampCurrentToViewport = useCallback(() => {
    const cur = posRef.current;
    if (!cur || typeof window === 'undefined') return;
    const rect = containerRef.current?.getBoundingClientRect();
    const next = clampFloatingCoords(
      cur.x,
      cur.y,
      rect?.width || 60,
      rect?.height || 44,
      window.innerWidth,
      window.innerHeight,
      marginsRef.current
    );
    if (next.x !== cur.x || next.y !== cur.y) {
      setPos(next);
      persistSavedPos(storageKey, next);
    }
  }, [storageKey]);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    clampCurrentToViewport();
    const rafClamp = window.requestAnimationFrame(() => clampCurrentToViewport());
    const onResize = () => clampCurrentToViewport();
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('orientationchange', onResize, { passive: true });

    let ro = null;
    const el = containerRef.current;
    if (el && typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => clampCurrentToViewport());
      ro.observe(el);
    }

    return () => {
      window.cancelAnimationFrame(rafClamp);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
      if (ro) ro.disconnect();
      if (cleanupListenersRef.current) cleanupListenersRef.current();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [clampCurrentToViewport, pos]);

  const onPointerDown = useCallback(
    (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (ignoreInteractiveTargets && e.target?.closest?.('button, input, select, textarea, a, [data-no-drag="true"]')) {
        return;
      }
      if (e.target?.closest?.('[data-no-drag="true"], input[type="range"]')) {
        return;
      }
      const el = containerRef.current;
      if (!el) return;
      if (cleanupListenersRef.current) cleanupListenersRef.current();

      const rect = el.getBoundingClientRect();
      dragMetaRef.current = {
        active: true,
        pointerId: e.pointerId ?? null,
        startX: e.clientX,
        startY: e.clientY,
        originX: rect.left,
        originY: rect.top,
        elemW: rect.width || el.offsetWidth || 60,
        elemH: rect.height || el.offsetHeight || 44,
        moved: false,
        lastDragEndAt: dragMetaRef.current.lastDragEndAt
      };
      setIsDragging(true);

      const handleMove = (ev) => {
        const m = dragMetaRef.current;
        if (!m.active) return;
        if (m.pointerId !== null && ev.pointerId !== undefined && ev.pointerId !== m.pointerId) return;
        const dx = ev.clientX - m.startX;
        const dy = ev.clientY - m.startY;
        if (!m.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD_PX) return;
        m.moved = true;

        pendingCoordsRef.current = clampFloatingCoords(
          m.originX + dx,
          m.originY + dy,
          m.elemW,
          m.elemH,
          window.innerWidth,
          window.innerHeight,
          marginsRef.current
        );

        if (!rafRef.current) {
          rafRef.current = requestAnimationFrame(() => {
            rafRef.current = null;
            if (pendingCoordsRef.current) {
              setPos(pendingCoordsRef.current);
            }
          });
        }
      };

      const handleEnd = (ev) => {
        const m = dragMetaRef.current;
        if (!m.active) return;
        if (m.pointerId !== null && ev?.pointerId !== undefined && ev.pointerId !== m.pointerId) return;
        m.active = false;
        setIsDragging(false);
        if (cleanupListenersRef.current) {
          cleanupListenersRef.current();
          cleanupListenersRef.current = null;
        }
        if (rafRef.current) {
          cancelAnimationFrame(rafRef.current);
          rafRef.current = null;
        }
        if (m.moved) {
          m.lastDragEndAt = Date.now();
          const finalPos = pendingCoordsRef.current || posRef.current;
          if (finalPos) {
            setPos(finalPos);
            persistSavedPos(storageKey, finalPos);
          }
        }
        pendingCoordsRef.current = null;
      };

      window.addEventListener('pointermove', handleMove, { passive: true });
      window.addEventListener('pointerup', handleEnd);
      window.addEventListener('pointercancel', handleEnd);
      window.addEventListener('blur', handleEnd);

      cleanupListenersRef.current = () => {
        window.removeEventListener('pointermove', handleMove);
        window.removeEventListener('pointerup', handleEnd);
        window.removeEventListener('pointercancel', handleEnd);
        window.removeEventListener('blur', handleEnd);
      };
    },
    [ignoreInteractiveTargets, storageKey]
  );

  const consumeWasDragged = useCallback(() => {
    const m = dragMetaRef.current;
    if (m.moved || Date.now() - m.lastDragEndAt < 220) {
      m.moved = false;
      return true;
    }
    return false;
  }, []);

  const resetPosition = useCallback(() => {
    setPos(null);
    persistSavedPos(storageKey, null);
  }, [storageKey]);

  const floatingStyle = pos
    ? {
        position: 'fixed',
        left: `${pos.x}px`,
        top: `${pos.y}px`,
        right: 'auto',
        bottom: 'auto',
        touchAction: 'none'
      }
    : { touchAction: 'none' };

  return {
    containerRef,
    pos,
    isDragging,
    hasCustomPos: Boolean(pos),
    floatingStyle,
    dragHandlers: {
      onPointerDown
    },
    consumeWasDragged,
    resetPosition
  };
}
