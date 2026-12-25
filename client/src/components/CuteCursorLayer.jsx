import { memo, useEffect, useMemo, useRef, useState } from 'react';
import {
  CUTE_CURSOR_TRAIL_DENSITIES,
  DEFAULT_CUTE_CURSOR_CONFIG
} from '../constants/cuteCursorsCatalog.js';
import {
  applyCuteCursorToDocument,
  getUserCursorPreference,
  resolveEffectiveCursorState,
  subscribeUserCursorPreference
} from '../services/cuteCursorEngine.js';
import { registerSubsystem } from '../services/resourceLifecycleManager.js';

const INTERACTIVE_SELECTOR = 'a, button, [role="button"], select, summary, label[for], .cursor-pointer';

/**
 * CuteCursorLayer — Hardware-accelerated OS SVG Cursor + Zero-Rerender Kawaii Trail & Click-Burst FX
 * - Native SVG hardware cursor has 0ms lag (composited by OS)
 * - Optional move-trail sparkles, click-burst particles & hover aura use imperative DOM pooling
 *   so `pointermove` triggers ZERO React re-renders!
 * - Automatically disables mouse FX on coarse touchscreens & prefers-reduced-motion devices.
 */
export const CuteCursorLayer = memo(function CuteCursorLayer({
  adminConfig = DEFAULT_CUTE_CURSOR_CONFIG,
  role = 'student',
  isAdminView = false,
  previewCursorId = '',
  disabled = false
}) {
  const [userPref, setUserPref] = useState(() => getUserCursorPreference());
  const fxContainerRef = useRef(null);
  const hoverAuraRef = useRef(null);
  const fxSleepingRef = useRef(false);
  const stateRef = useRef(null);

  useEffect(() => {
    const unregister = registerSubsystem({
      id: 'cute_cursor_fx_engine',
      name: 'Hiệu Ứng Vệt Sao & Bung Hạt 30 Con Trỏ Cute',
      category: 'layout',
      estMemoryMB: 1.6,
      canHibernate: true,
      initialState: 'active',
      onIdle: () => {
        fxSleepingRef.current = true;
        if (hoverAuraRef.current) hoverAuraRef.current.style.opacity = '0';
      },
      onSleep: () => {
        fxSleepingRef.current = true;
        if (hoverAuraRef.current) hoverAuraRef.current.style.opacity = '0';
        if (fxContainerRef.current) fxContainerRef.current.innerHTML = '';
      },
      onWake: () => {
        fxSleepingRef.current = false;
      }
    });
    return unregister;
  }, []);

  useEffect(() => subscribeUserCursorPreference(setUserPref), []);

  const effectiveState = useMemo(() => {
    if (disabled) {
      return {
        active: false,
        cursor: null,
        sizePx: 32,
        trailEnabled: false,
        trailDensity: 'soft',
        clickBurstEnabled: false,
        hoverGlowEnabled: false
      };
    }
    return resolveEffectiveCursorState({
      adminConfig,
      userPref,
      role,
      isAdminView,
      previewCursorId
    });
  }, [disabled, adminConfig, userPref, role, isAdminView, previewCursorId]);

  stateRef.current = effectiveState;

  // 1. Apply crisp native hardware SVG cursor to document root
  useEffect(() => {
    applyCuteCursorToDocument(effectiveState);
  }, [effectiveState]);

  useEffect(() => () => {
    applyCuteCursorToDocument({ active: false });
  }, []);

  // 2. Imperative Zero-Rerender Kawaii Trail, Click-Burst & Hover-Glow Engine
  useEffect(() => {
    if (typeof window === 'undefined' || !effectiveState.active) return undefined;

    const isTouchOnly = Boolean(
      window.matchMedia &&
      window.matchMedia('(pointer: coarse)').matches &&
      !window.matchMedia('(any-pointer: fine)').matches
    );
    const reducedMotion = Boolean(
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
    if (isTouchOnly || reducedMotion) return undefined;

    const needsFx = Boolean(
      effectiveState.trailEnabled || effectiveState.clickBurstEnabled || effectiveState.hoverGlowEnabled
    );
    if (!needsFx) return undefined;

    let lastTrailAt = 0;
    let particleIdx = 0;
    let activeParticles = 0;
    const MAX_LIVE_PARTICLES = 22;

    const spawnParticle = (x, y, emoji, { dx = 0, dy = -22, fontSize = 13, durationMs = 560 } = {}) => {
      const container = fxContainerRef.current;
      if (!container || activeParticles >= MAX_LIVE_PARTICLES) return;
      activeParticles += 1;

      const el = document.createElement('span');
      el.className = 'cute-cursor-fx-particle';
      el.textContent = emoji;
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      el.style.fontSize = `${fontSize}px`;
      el.style.setProperty('--cc-dx', `${dx}px`);
      el.style.setProperty('--cc-dy', `${dy}px`);
      el.style.animationDuration = `${durationMs}ms`;
      container.appendChild(el);

      window.setTimeout(() => {
        activeParticles = Math.max(0, activeParticles - 1);
        el.remove();
      }, durationMs + 40);
    };

    const spawnClickRing = (x, y, color) => {
      const container = fxContainerRef.current;
      if (!container) return;
      const ring = document.createElement('span');
      ring.className = 'cute-cursor-fx-ring';
      ring.style.left = `${x}px`;
      ring.style.top = `${y}px`;
      ring.style.borderColor = color || '#f472b6';
      ring.style.boxShadow = `0 0 12px ${color || '#f472b6'}`;
      container.appendChild(ring);
      window.setTimeout(() => ring.remove(), 480);
    };

    const onPointerMove = (e) => {
      if (document.hidden || fxSleepingRef.current || e.pointerType === 'touch') return;
      const st = stateRef.current;
      if (!st?.active || !st.cursor) return;

      const x = e.clientX;
      const y = e.clientY;

      // Subtle Hover Glow Halo on interactive targets
      const aura = hoverAuraRef.current;
      if (aura) {
        if (st.hoverGlowEnabled) {
          const target = e.target;
          const isInteractive = Boolean(target && typeof target.closest === 'function' && target.closest(INTERACTIVE_SELECTOR));
          if (isInteractive) {
            aura.style.opacity = '0.85';
            aura.style.background = `radial-gradient(circle, ${st.cursor.glowColor || 'rgba(244,114,182,0.45)'} 0%, transparent 72%)`;
            aura.style.transform = `translate3d(${x - 20}px, ${y - 20}px, 0) scale(1)`;
          } else {
            aura.style.opacity = '0';
          }
        } else {
          aura.style.opacity = '0';
        }
      }

      // Throttled Kawaii Sparkle Trail
      if (!st.trailEnabled) return;
      const densityMeta = CUTE_CURSOR_TRAIL_DENSITIES.find((d) => d.id === st.trailDensity) || CUTE_CURSOR_TRAIL_DENSITIES[0];
      const now = performance.now();
      if (now - lastTrailAt < densityMeta.throttleMs) return;
      lastTrailAt = now;

      const pool = st.cursor.particles || ['✨', '💖', '⭐'];
      const count = densityMeta.maxMoveParticles || 1;
      for (let i = 0; i < count; i += 1) {
        const emoji = pool[(particleIdx++) % pool.length];
        const dx = (Math.random() - 0.5) * 24;
        const dy = -14 - Math.random() * 18;
        spawnParticle(x + 10, y + 10, emoji, {
          dx: Math.round(dx),
          dy: Math.round(dy),
          fontSize: 11 + Math.round(Math.random() * 3),
          durationMs: 520 + Math.round(Math.random() * 160)
        });
      }
    };

    const onPointerDown = (e) => {
      if (document.hidden || fxSleepingRef.current || e.pointerType === 'touch') return;
      const st = stateRef.current;
      if (!st?.active || !st.clickBurstEnabled || !st.cursor) return;

      const x = e.clientX;
      const y = e.clientY;
      spawnClickRing(x, y, st.cursor.accentColor);

      const pool = st.cursor.particles || ['✨', '💖', '⭐'];
      const burstCount = st.trailDensity === 'rich' ? 6 : 4;
      for (let i = 0; i < burstCount; i += 1) {
        const angle = (Math.PI * 2 * i) / burstCount + (Math.random() - 0.5) * 0.45;
        const dist = 24 + Math.random() * 18;
        spawnParticle(x, y, pool[i % pool.length], {
          dx: Math.round(Math.cos(angle) * dist),
          dy: Math.round(Math.sin(angle) * dist),
          fontSize: 13 + (i % 2) * 2,
          durationMs: 560
        });
      }
    };

    const onPointerLeave = () => {
      if (hoverAuraRef.current) hoverAuraRef.current.style.opacity = '0';
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave, { passive: true });

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('mouseleave', onPointerLeave);
      if (fxContainerRef.current) fxContainerRef.current.innerHTML = '';
    };
  }, [
    effectiveState.active,
    effectiveState.trailEnabled,
    effectiveState.clickBurstEnabled,
    effectiveState.hoverGlowEnabled
  ]);

  if (!effectiveState.active) return null;

  return (
    <div
      data-cute-cursor-layer="true"
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-[999990] overflow-hidden"
    >
      <span
        ref={hoverAuraRef}
        className="cute-cursor-hover-aura"
        style={{ opacity: 0 }}
      />
      <div ref={fxContainerRef} className="absolute inset-0 pointer-events-none" />
    </div>
  );
});

export default CuteCursorLayer;
