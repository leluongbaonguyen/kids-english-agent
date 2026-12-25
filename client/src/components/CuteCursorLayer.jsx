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
const TEXT_INPUT_SELECTOR = 'input:not([type="button"]):not([type="submit"]):not([type="checkbox"]):not([type="radio"]):not([type="range"]), textarea, [contenteditable="true"]';
const CARD_DRAG_SELECTOR = '[draggable="true"], .arena-card-3d, [data-3d-tilt], [data-cursor-sandbox="true"]';

const CHARGE_CIRCUMFERENCE = 2 * Math.PI * 20; // r = 20 -> 125.66

/**
 * CuteCursorLayer — Hardware-accelerated OS SVG Cursor + Ultra-Detailed Zero-Rerender Interaction FX
 * Supports all 4 rich mouse interaction phases across ALL 30 Kawaii Vector HD Cursors:
 * 1. Hover (`Khi rơ chuột`): Context-aware orbital interactive ring + orbiting sparkles / text-caret shimmer / card elevation aura
 * 2. Click (`Khi nhấn`): Dual shockwave ripple + radial themed particle bloom + double-click Super Starburst + right-click magic swirl
 * 3. Press & Hold (`Khi giữ chuột`): Live SVG circular Charge Ring (0% -> 100%) + orbiting charge sparks + Charged Supernova Release burst
 * 4. Operations (`Khi thao tác`): Velocity-scaled magic trail, Drag Comet Stream while dragging, and Scroll Pulse Wave (▲ / ▼)
 *
 * Strictly zero React re-renders on pointer events, RAF-coalesced GPU transforms, Auto-Sleep compliant,
 * paused during active Dino 60fps runs, and disabled on touch-only / reduced-motion devices.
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
  const hoverOrbitRef = useRef(null);
  const hoverSparkARef = useRef(null);
  const hoverSparkBRef = useRef(null);
  const chargeWrapRef = useRef(null);
  const chargeArcRef = useRef(null);
  const chargeCoreRef = useRef(null);
  const fxSleepingRef = useRef(false);
  const stateRef = useRef(null);

  useEffect(() => {
    const unregister = registerSubsystem({
      id: 'cute_cursor_fx_engine',
      name: 'Hiệu Ứng Vệt Sao, Nhấn Giữ & Tương Tác 30 Con Trỏ Cute',
      category: 'layout',
      estMemoryMB: 1.8,
      canHibernate: true,
      initialState: 'active',
      onIdle: () => {
        fxSleepingRef.current = true;
        if (hoverAuraRef.current) hoverAuraRef.current.style.opacity = '0';
        if (chargeWrapRef.current) chargeWrapRef.current.style.opacity = '0';
      },
      onSleep: () => {
        fxSleepingRef.current = true;
        if (hoverAuraRef.current) hoverAuraRef.current.style.opacity = '0';
        if (chargeWrapRef.current) chargeWrapRef.current.style.opacity = '0';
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

  // 2. Imperative Zero-Rerender Hover, Click, Hold-Charge, Drag & Scroll FX Engine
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
    let lastDragFxAt = 0;
    let lastWheelFxAt = 0;
    let lastClickAt = 0;
    let lastClickX = 0;
    let lastClickY = 0;
    let lastMoveX = 0;
    let lastMoveY = 0;
    let lastMoveAt = 0;
    let particleIdx = 0;
    let activeParticles = 0;
    const MAX_LIVE_PARTICLES = 28;

    // Press-and-Hold Charge & Drag State
    let isPointerDown = false;
    let downX = 0;
    let downY = 0;
    let curX = 0;
    let curY = 0;
    let downAt = 0;
    let isDragging = false;
    let chargePct = 0;
    let lastChargeSparkAt = 0;
    let chargeRafId = 0;
    let lastHoverKind = 'none';

    const isDinoActiveNow = () => document.documentElement?.dataset?.dinoActive === 'true';

    const spawnParticle = (
      x,
      y,
      emoji,
      { dx = 0, dy = -22, fontSize = 13, durationMs = 560, extraClass = '' } = {}
    ) => {
      const container = fxContainerRef.current;
      if (!container || activeParticles >= MAX_LIVE_PARTICLES) return;
      activeParticles += 1;

      const el = document.createElement('span');
      el.className = extraClass ? `cute-cursor-fx-particle ${extraClass}` : 'cute-cursor-fx-particle';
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
      }, durationMs + 45);
    };

    const spawnRing = (x, y, color, { kind = 'click', delayMs = 0, sizePx = 28 } = {}) => {
      const container = fxContainerRef.current;
      if (!container) return;
      const ring = document.createElement('span');
      ring.className =
        kind === 'super'
          ? 'cute-cursor-fx-ring cute-cursor-fx-ring-super'
          : kind === 'swirl'
            ? 'cute-cursor-fx-swirl'
            : kind === 'inner'
              ? 'cute-cursor-fx-ring cute-cursor-fx-ring-inner'
              : 'cute-cursor-fx-ring';
      ring.style.left = `${x}px`;
      ring.style.top = `${y}px`;
      ring.style.width = `${sizePx}px`;
      ring.style.height = `${sizePx}px`;
      ring.style.borderColor = color || '#f472b6';
      ring.style.boxShadow = `0 0 14px ${color || '#f472b6'}`;
      if (delayMs > 0) ring.style.animationDelay = `${delayMs}ms`;
      container.appendChild(ring);
      window.setTimeout(() => ring.remove(), 620 + delayMs);
    };

    const spawnDragComet = (x, y, color) => {
      const container = fxContainerRef.current;
      if (!container || activeParticles >= MAX_LIVE_PARTICLES) return;
      activeParticles += 1;
      const dot = document.createElement('span');
      dot.className = 'cute-cursor-fx-comet';
      dot.style.left = `${x}px`;
      dot.style.top = `${y}px`;
      dot.style.background = color || '#f472b6';
      dot.style.boxShadow = `0 0 10px ${color || '#f472b6'}`;
      container.appendChild(dot);
      window.setTimeout(() => {
        activeParticles = Math.max(0, activeParticles - 1);
        dot.remove();
      }, 420);
    };

    const spawnScrollPulse = (x, y, directionUp, color) => {
      const container = fxContainerRef.current;
      if (!container || activeParticles >= MAX_LIVE_PARTICLES) return;
      activeParticles += 1;
      const el = document.createElement('span');
      el.className = 'cute-cursor-fx-scroll-wave';
      el.textContent = directionUp ? '▲' : '▼';
      el.style.left = `${x + 14}px`;
      el.style.top = `${y + (directionUp ? -10 : 14)}px`;
      el.style.color = color || '#38bdf8';
      el.style.textShadow = `0 0 10px ${color || '#38bdf8'}`;
      el.style.setProperty('--cc-scroll-dy', directionUp ? '-22px' : '22px');
      container.appendChild(el);
      window.setTimeout(() => {
        activeParticles = Math.max(0, activeParticles - 1);
        el.remove();
      }, 480);
    };

    const spawnRadialBurst = (x, y, cursor, count = 6, minDist = 26, maxDist = 46, durationMs = 580) => {
      const pool = cursor?.particles || ['✨', '💖', '⭐'];
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.36;
        const dist = minDist + Math.random() * (maxDist - minDist);
        spawnParticle(x, y, pool[i % pool.length], {
          dx: Math.round(Math.cos(angle) * dist),
          dy: Math.round(Math.sin(angle) * dist),
          fontSize: 12 + (i % 3) * 2,
          durationMs
        });
      }
    };

    const hideChargeRing = () => {
      if (chargeRafId) {
        cancelAnimationFrame(chargeRafId);
        chargeRafId = 0;
      }
      if (chargeWrapRef.current) {
        chargeWrapRef.current.style.opacity = '0';
        chargeWrapRef.current.dataset.charged = 'false';
      }
      if (chargeArcRef.current) {
        chargeArcRef.current.style.strokeDashoffset = `${CHARGE_CIRCUMFERENCE}`;
      }
      chargePct = 0;
    };

    const runChargeLoop = (now) => {
      if (!isPointerDown || isDragging || document.hidden || fxSleepingRef.current || isDinoActiveNow()) {
        hideChargeRing();
        return;
      }
      const st = stateRef.current;
      if (!st?.active || !st.cursor || !st.clickBurstEnabled) {
        hideChargeRing();
        return;
      }

      const heldMs = now - downAt;
      if (heldMs >= 140) {
        const ratio = Math.min(1, (heldMs - 140) / 680);
        chargePct = ratio;
        const wrap = chargeWrapRef.current;
        const arc = chargeArcRef.current;
        const core = chargeCoreRef.current;
        if (wrap && arc) {
          const accent = st.cursor.accentColor || '#f472b6';
          const scale = 0.88 + ratio * 0.24;
          wrap.style.opacity = '1';
          wrap.style.transform = `translate3d(${curX - 26}px, ${curY - 26}px, 0) scale(${scale.toFixed(3)})`;
          wrap.dataset.charged = ratio >= 0.95 ? 'true' : 'false';
          arc.style.stroke = accent;
          arc.style.strokeDashoffset = `${(CHARGE_CIRCUMFERENCE * (1 - ratio)).toFixed(2)}`;
          if (core) {
            core.style.background = st.cursor.glowColor || 'rgba(244,114,182,0.45)';
            core.style.opacity = `${(0.28 + ratio * 0.65).toFixed(2)}`;
          }
        }

        // Emit subtle orbiting charge sparks every 180ms while holding
        if (now - lastChargeSparkAt >= 180) {
          lastChargeSparkAt = now;
          const pool = st.cursor.particles || ['✨', '💖', '⭐'];
          const ang = (now * 0.012) % (Math.PI * 2);
          spawnParticle(
            curX + Math.cos(ang) * 20,
            curY + Math.sin(ang) * 20,
            pool[(particleIdx++) % pool.length],
            {
              dx: Math.round(Math.cos(ang) * 14),
              dy: Math.round(Math.sin(ang) * 14 - 8),
              fontSize: 11 + Math.round(ratio * 4),
              durationMs: 440
            }
          );
        }
      }

      chargeRafId = requestAnimationFrame(runChargeLoop);
    };

    const updateHoverAura = (target, x, y, st) => {
      const aura = hoverAuraRef.current;
      if (!aura) return;
      if (!st.hoverGlowEnabled || isDinoActiveNow()) {
        aura.style.opacity = '0';
        lastHoverKind = 'none';
        return;
      }

      let kind = 'none';
      if (target && typeof target.closest === 'function') {
        if (target.closest(INTERACTIVE_SELECTOR)) kind = 'interactive';
        else if (target.closest(TEXT_INPUT_SELECTOR)) kind = 'text';
        else if (target.closest(CARD_DRAG_SELECTOR)) kind = 'card';
      }

      if (kind === 'none') {
        aura.style.opacity = '0';
        lastHoverKind = 'none';
        return;
      }

      const accent = st.cursor.accentColor || '#f472b6';
      const glow = st.cursor.glowColor || 'rgba(244,114,182,0.45)';
      aura.dataset.hoverKind = kind;
      aura.style.opacity = kind === 'interactive' ? '0.95' : kind === 'text' ? '0.88' : '0.68';
      aura.style.setProperty('--cc-accent', accent);
      aura.style.setProperty('--cc-glow', glow);
      const offset = 24;
      const pressScale = isPointerDown ? 0.86 : 1;
      aura.style.transform = `translate3d(${x - offset}px, ${y - offset}px, 0) scale(${pressScale})`;

      if (hoverOrbitRef.current) {
        hoverOrbitRef.current.style.borderColor = accent;
      }
      if (lastHoverKind !== kind) {
        lastHoverKind = kind;
        const pool = st.cursor.particles || ['✨', '💖', '⭐'];
        if (hoverSparkARef.current) hoverSparkARef.current.textContent = pool[0] || '✨';
        if (hoverSparkBRef.current) hoverSparkBRef.current.textContent = pool[1] || '⭐';
      }
    };

    const onPointerMove = (e) => {
      if (document.hidden || fxSleepingRef.current || e.pointerType === 'touch') return;
      const st = stateRef.current;
      if (!st?.active || !st.cursor) return;

      const x = e.clientX;
      const y = e.clientY;
      curX = x;
      curY = y;

      updateHoverAura(e.target, x, y, st);

      if (isDinoActiveNow()) return;
      const now = performance.now();

      // Operation State 1: DRAG COMET STREAM (holding pointer down & moving > 12px)
      if (isPointerDown) {
        const dragDist = Math.hypot(x - downX, y - downY);
        if (dragDist > 12) {
          if (!isDragging) {
            isDragging = true;
            hideChargeRing();
          }
          if (now - lastDragFxAt >= 42) {
            lastDragFxAt = now;
            spawnDragComet(x, y, st.cursor.accentColor);
            if (st.trailEnabled && particleIdx % 2 === 0) {
              const pool = st.cursor.particles || ['✨', '💖', '⭐'];
              spawnParticle(x + 6, y + 6, pool[(particleIdx++) % pool.length], {
                dx: Math.round((x - lastMoveX) * -0.35 + (Math.random() - 0.5) * 16),
                dy: Math.round(-12 - Math.random() * 14),
                fontSize: 12,
                durationMs: 480
              });
            } else {
              particleIdx += 1;
            }
          }
          lastMoveX = x;
          lastMoveY = y;
          lastMoveAt = now;
          return;
        }
      }

      // Operation State 2: VELOCITY-RESPONSIVE MAGIC SPARKLE TRAIL
      if (!st.trailEnabled) {
        lastMoveX = x;
        lastMoveY = y;
        lastMoveAt = now;
        return;
      }

      const densityMeta =
        CUTE_CURSOR_TRAIL_DENSITIES.find((d) => d.id === st.trailDensity) || CUTE_CURSOR_TRAIL_DENSITIES[0];
      const dt = Math.max(8, now - lastMoveAt);
      const speedPxPerMs = Math.hypot(x - lastMoveX, y - lastMoveY) / dt;
      const adaptiveThrottle = speedPxPerMs > 1.2 ? Math.max(26, densityMeta.throttleMs * 0.65) : densityMeta.throttleMs;
      if (now - lastTrailAt < adaptiveThrottle) return;
      lastTrailAt = now;

      const pool = st.cursor.particles || ['✨', '💖', '⭐'];
      const count = densityMeta.maxMoveParticles || 1;
      const vxBias = Math.max(-22, Math.min(22, (x - lastMoveX) * -0.45));
      for (let i = 0; i < count; i += 1) {
        const emoji = pool[(particleIdx++) % pool.length];
        const dx = vxBias + (Math.random() - 0.5) * 20;
        const dy = -14 - Math.random() * 18;
        spawnParticle(x + 10, y + 10, emoji, {
          dx: Math.round(dx),
          dy: Math.round(dy),
          fontSize: speedPxPerMs > 1.1 ? 13 + Math.round(Math.random() * 2) : 11 + Math.round(Math.random() * 2),
          durationMs: 500 + Math.round(Math.random() * 150)
        });
      }

      lastMoveX = x;
      lastMoveY = y;
      lastMoveAt = now;
    };

    const onPointerDown = (e) => {
      if (document.hidden || fxSleepingRef.current || e.pointerType === 'touch' || isDinoActiveNow()) return;
      const st = stateRef.current;
      if (!st?.active || !st.cursor) return;

      const x = e.clientX;
      const y = e.clientY;
      curX = x;
      curY = y;
      downX = x;
      downY = y;
      downAt = performance.now();
      isPointerDown = true;
      isDragging = false;
      chargePct = 0;

      // Shrink hover aura slightly for tactile click press feel
      if (hoverAuraRef.current && lastHoverKind !== 'none') {
        hoverAuraRef.current.style.transform = `translate3d(${x - 24}px, ${y - 24}px, 0) scale(0.84)`;
      }

      if (!st.clickBurstEnabled) return;

      // Right-click magic swirl ring
      if (e.button === 2) {
        spawnRing(x, y, st.cursor.accentColor, { kind: 'swirl', sizePx: 36 });
        spawnRadialBurst(x, y, st.cursor, 5, 22, 36, 520);
        return;
      }

      // Detect rapid Double-Click Super Starburst!
      const isDoubleClick = downAt - lastClickAt <= 320 && Math.hypot(x - lastClickX, y - lastClickY) <= 28;
      lastClickAt = downAt;
      lastClickX = x;
      lastClickY = y;

      if (isDoubleClick) {
        spawnRing(x, y, st.cursor.accentColor, { kind: 'super', sizePx: 40 });
        spawnRing(x, y, '#fde047', { kind: 'inner', delayMs: 80, sizePx: 26 });
        spawnRadialBurst(x, y, st.cursor, 10, 34, 62, 660);
      } else {
        // Multi-layer Shockwave Click Ripple + Radial Particle Bloom
        spawnRing(x, y, st.cursor.accentColor, { kind: 'click', sizePx: 30 });
        spawnRing(x, y, st.cursor.accentColor, { kind: 'inner', delayMs: 65, sizePx: 20 });
        const burstCount = st.trailDensity === 'rich' ? 7 : 5;
        spawnRadialBurst(x, y, st.cursor, burstCount, 24, 44, 560);
      }

      // Start Press-and-Hold Charge Loop
      if (chargeRafId) cancelAnimationFrame(chargeRafId);
      chargeRafId = requestAnimationFrame(runChargeLoop);
    };

    const onPointerUp = (e) => {
      if (!isPointerDown) return;
      const heldMs = performance.now() - downAt;
      const finalCharge = chargePct;
      const wasDrag = isDragging;
      isPointerDown = false;
      isDragging = false;
      hideChargeRing();

      const st = stateRef.current;
      if (!st?.active || !st.cursor || !st.clickBurstEnabled || isDinoActiveNow()) return;

      const x = typeof e?.clientX === 'number' ? e.clientX : curX;
      const y = typeof e?.clientY === 'number' ? e.clientY : curY;

      // Charged Hold Release Supernova Burst!
      if (!wasDrag && heldMs >= 220) {
        const isMaxCharge = finalCharge >= 0.92;
        spawnRing(x, y, st.cursor.accentColor, { kind: 'super', sizePx: isMaxCharge ? 48 : 38 });
        spawnRing(x, y, isMaxCharge ? '#fde047' : st.cursor.accentColor, {
          kind: 'inner',
          delayMs: 70,
          sizePx: 26
        });
        spawnRadialBurst(x, y, st.cursor, isMaxCharge ? 11 : 7, 32, isMaxCharge ? 68 : 50, 680);
        if (isMaxCharge) {
          spawnParticle(x, y - 16, '⚡', { dx: 0, dy: -36, fontSize: 16, durationMs: 640 });
        }
      } else if (wasDrag) {
        // Soft drop-finish ring on Drag release
        spawnRing(x, y, st.cursor.accentColor, { kind: 'click', sizePx: 26 });
        spawnRadialBurst(x, y, st.cursor, 4, 18, 30, 480);
      }
    };

    const onWheel = (e) => {
      if (document.hidden || fxSleepingRef.current || isDinoActiveNow()) return;
      const st = stateRef.current;
      if (!st?.active || !st.cursor || !st.trailEnabled) return;
      const now = performance.now();
      if (now - lastWheelFxAt < 140) return;
      lastWheelFxAt = now;
      if (Math.abs(e.deltaY) < 4) return;
      spawnScrollPulse(curX || e.clientX, curY || e.clientY, e.deltaY < 0, st.cursor.accentColor);
    };

    const onPointerLeave = () => {
      isPointerDown = false;
      isDragging = false;
      hideChargeRing();
      if (hoverAuraRef.current) hoverAuraRef.current.style.opacity = '0';
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('pointercancel', onPointerLeave, { passive: true });
    window.addEventListener('wheel', onWheel, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave, { passive: true });

    return () => {
      hideChargeRing();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerLeave);
      window.removeEventListener('wheel', onWheel);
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
      {/* 1. Context-Aware Hover Halo + Orbiting Theme Sparkles */}
      <div
        ref={hoverAuraRef}
        data-cute-hover-aura="true"
        data-hover-kind="none"
        className="cute-cursor-hover-aura"
        style={{ opacity: 0 }}
      >
        <span ref={hoverOrbitRef} className="cute-cursor-hover-orbit" />
        <span ref={hoverSparkARef} className="cute-cursor-hover-spark cute-cursor-hover-spark-a">✨</span>
        <span ref={hoverSparkBRef} className="cute-cursor-hover-spark cute-cursor-hover-spark-b">⭐</span>
      </div>

      {/* 2. Press & Hold SVG Circular Charge Ring (0% -> 100% Supernova) */}
      <div
        ref={chargeWrapRef}
        data-cute-charge-ring="true"
        data-charged="false"
        className="cute-cursor-charge-wrap"
        style={{ opacity: 0 }}
      >
        <span ref={chargeCoreRef} className="cute-cursor-charge-core" />
        <svg viewBox="0 0 52 52" className="w-[52px] h-[52px] -rotate-90">
          <circle
            cx="26"
            cy="26"
            r="20"
            fill="none"
            stroke="rgba(255,255,255,0.18)"
            strokeWidth="3.2"
          />
          <circle
            ref={chargeArcRef}
            cx="26"
            cy="26"
            r="20"
            fill="none"
            stroke="#f472b6"
            strokeWidth="3.6"
            strokeLinecap="round"
            strokeDasharray={CHARGE_CIRCUMFERENCE}
            strokeDashoffset={CHARGE_CIRCUMFERENCE}
          />
        </svg>
      </div>

      {/* 3. Imperative Pool Container for Trails, Ripples, Swirls, Comets & Scroll Pulses */}
      <div ref={fxContainerRef} className="absolute inset-0 pointer-events-none" />
    </div>
  );
});

export default CuteCursorLayer;
