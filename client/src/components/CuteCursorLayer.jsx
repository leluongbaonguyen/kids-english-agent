import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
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
const CARD_DRAG_SELECTOR = '[draggable="true"], .arena-card-3d, .kawaii-kpi-card, .arena-cute-card, [data-3d-tilt], [data-cursor-card="true"], [data-cursor-sandbox="true"]';

const CHARGE_CIRCUMFERENCE = 2 * Math.PI * 22; // r = 22 -> 138.23

/**
 * CuteCursorLayer — Hardware-accelerated OS SVG Cursor + Ultra-Detailed Zero-Rerender Interaction FX
 * Portaled directly into `document.body` at max safe z-index so all 4 interaction phases stay crisp
 * ABOVE every modal, drawer & interactive sandbox, using capture-phase listeners immune to stopPropagation():
 *
 *  1. Hover (`Khi rơ chuột`):
 *     - Interactive buttons/links: rotating dashed orbital ring + 2 orbiting themed stars + soft halo
 *     - Text inputs/textareas: neon glowing vertical text-caret aura
 *     - 3D cards / draggable zones: elevated wide luminous halo
 *  2. Click (`Khi nhấn`):
 *     - Single Click: 2-layer shockwave ripple + radial themed particle burst
 *     - Double-Click: 10-way Super Starburst + dual gold/accent shockwaves
 *     - Right-Click (mouse button 2 & 2-finger touchpad contextmenu): dual rotating magic swirl + spiral burst
 *  3. Press & Hold (`Khi nhấn giữ > 140ms`):
 *     - Live SVG circular Charge Ring (0% -> 100%) with live % core + orbiting charge sparks
 *     - Release triggers Supernova Explosion (at 100% erupts with ⚡ lightning + 12-way burst + dual mega-rings)
 *  4. Operations (`Khi thao tác`):
 *     - Move: velocity-adaptive themed star trail
 *     - Drag (> 12px): luminous color Drag Comet Stream (`cute-cursor-fx-comet`) hugging drag trajectory
 *     - Scroll (wheel): themed directional pulse waves ▲ / ▼
 *
 * Zero React re-renders on pointer events, RAF-coalesced GPU transforms, Auto-Sleep compliant,
 * paused during active Dino 60fps runs, disabled on touch-only phones, and resilient on Windows
 * systems where Battery Saver sets `prefers-reduced-motion: reduce`.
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
  const chargeLabelRef = useRef(null);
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

  // 1. Apply crisp native hardware SVG cursor + data-cute-cursor-fx flag to document root
  useEffect(() => {
    applyCuteCursorToDocument(effectiveState);
  }, [effectiveState]);

  useEffect(() => () => {
    applyCuteCursorToDocument({ active: false });
  }, []);

  // 2. Imperative Zero-Rerender Hover, Click, Double-Click, Right-Click, Hold-Charge, Drag & Scroll FX Engine
  useEffect(() => {
    if (typeof window === 'undefined' || !effectiveState.active) return undefined;

    const isTouchOnly = Boolean(
      window.matchMedia &&
      window.matchMedia('(pointer: coarse)').matches &&
      !window.matchMedia('(any-pointer: fine)').matches
    );
    const systemReducedMotion = Boolean(
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
    const needsFx = Boolean(
      effectiveState.trailEnabled || effectiveState.clickBurstEnabled || effectiveState.hoverGlowEnabled
    );
    // Respect touch-only phones; on Windows where Battery Saver triggers prefers-reduced-motion,
    // allow FX whenever the user/academy actively has Cute Cursor FX enabled!
    if (isTouchOnly || !needsFx) return undefined;
    const allowMotionOverride = Boolean(
      document.documentElement?.getAttribute('data-allow-motion') === 'true' || needsFx
    );
    if (systemReducedMotion && !allowMotionOverride) return undefined;

    let lastTrailAt = 0;
    let lastDragFxAt = 0;
    let lastWheelFxAt = 0;
    let lastClickAt = 0;
    let lastClickX = 0;
    let lastClickY = 0;
    let lastRightClickAt = 0;
    let lastMoveX = 0;
    let lastMoveY = 0;
    let lastMoveAt = 0;
    let particleIdx = 0;
    let activeParticles = 0;
    const MAX_LIVE_PARTICLES = 36;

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
      { dx = 0, dy = -24, fontSize = 14, durationMs = 580, extraClass = '' } = {}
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
      }, durationMs + 50);
    };

    const spawnRing = (x, y, color, { kind = 'click', delayMs = 0, sizePx = 34 } = {}) => {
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
      ring.style.boxShadow = `0 0 18px ${color || '#f472b6'}, inset 0 0 8px ${color || '#f472b6'}`;
      if (delayMs > 0) ring.style.animationDelay = `${delayMs}ms`;
      container.appendChild(ring);
      window.setTimeout(() => ring.remove(), 680 + delayMs);
    };

    const spawnDragComet = (x, y, color, glowColor) => {
      const container = fxContainerRef.current;
      if (!container || activeParticles >= MAX_LIVE_PARTICLES) return;
      activeParticles += 1;
      const dot = document.createElement('span');
      dot.className = 'cute-cursor-fx-comet';
      dot.style.left = `${x}px`;
      dot.style.top = `${y}px`;
      dot.style.background = `radial-gradient(circle, #ffffff 10%, ${color || '#f472b6'} 65%, transparent 100%)`;
      dot.style.boxShadow = `0 0 14px ${color || '#f472b6'}, 0 0 24px ${glowColor || 'rgba(244,114,182,0.55)'}`;
      container.appendChild(dot);
      window.setTimeout(() => {
        activeParticles = Math.max(0, activeParticles - 1);
        dot.remove();
      }, 460);
    };

    const spawnScrollPulse = (x, y, directionUp, color) => {
      const container = fxContainerRef.current;
      if (!container || activeParticles >= MAX_LIVE_PARTICLES) return;
      activeParticles += 1;
      const el = document.createElement('span');
      el.className = 'cute-cursor-fx-scroll-wave';
      el.textContent = directionUp ? '▲' : '▼';
      el.style.left = `${x + 18}px`;
      el.style.top = `${y + (directionUp ? -12 : 16)}px`;
      el.style.color = color || '#38bdf8';
      el.style.borderColor = color || '#38bdf8';
      el.style.textShadow = `0 0 12px ${color || '#38bdf8'}`;
      el.style.boxShadow = `0 0 14px ${color || '#38bdf8'}`;
      el.style.setProperty('--cc-scroll-dy', directionUp ? '-28px' : '28px');
      container.appendChild(el);
      window.setTimeout(() => {
        activeParticles = Math.max(0, activeParticles - 1);
        el.remove();
      }, 520);
    };

    const spawnRadialBurst = (x, y, cursor, count = 6, minDist = 28, maxDist = 52, durationMs = 600) => {
      const pool = cursor?.particles || ['✨', '💖', '⭐'];
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.34;
        const dist = minDist + Math.random() * (maxDist - minDist);
        spawnParticle(x, y, pool[i % pool.length], {
          dx: Math.round(Math.cos(angle) * dist),
          dy: Math.round(Math.sin(angle) * dist),
          fontSize: 13 + (i % 3) * 2,
          durationMs
        });
      }
    };

    const triggerRightClickSwirl = (x, y, cursor) => {
      const now = performance.now();
      if (now - lastRightClickAt < 160) return;
      lastRightClickAt = now;
      spawnRing(x, y, cursor.accentColor, { kind: 'swirl', sizePx: 42 });
      spawnRing(x, y, '#fde047', { kind: 'inner', delayMs: 65, sizePx: 24 });
      spawnRadialBurst(x, y, cursor, 6, 26, 46, 560);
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
      if (chargeLabelRef.current) {
        chargeLabelRef.current.textContent = '';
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
        const pctInt = Math.round(ratio * 100);
        const wrap = chargeWrapRef.current;
        const arc = chargeArcRef.current;
        const core = chargeCoreRef.current;
        const lbl = chargeLabelRef.current;
        if (wrap && arc) {
          const accent = st.cursor.accentColor || '#f472b6';
          const scale = 0.9 + ratio * 0.28;
          wrap.style.opacity = '1';
          wrap.style.transform = `translate3d(${curX - 30}px, ${curY - 30}px, 0) scale(${scale.toFixed(3)})`;
          wrap.dataset.charged = ratio >= 0.95 ? 'true' : 'false';
          arc.style.stroke = ratio >= 0.95 ? '#fde047' : accent;
          arc.style.strokeDashoffset = `${(CHARGE_CIRCUMFERENCE * (1 - ratio)).toFixed(2)}`;
          if (core) {
            core.style.background = st.cursor.glowColor || 'rgba(244,114,182,0.5)';
            core.style.opacity = `${(0.32 + ratio * 0.62).toFixed(2)}`;
          }
          if (lbl) {
            lbl.textContent = pctInt >= 100 ? '⚡' : `${pctInt}%`;
            lbl.style.color = pctInt >= 100 ? '#fde047' : '#ffffff';
          }
        }

        // Emit orbiting charge sparks every 140ms while holding
        if (now - lastChargeSparkAt >= 140) {
          lastChargeSparkAt = now;
          const pool = st.cursor.particles || ['✨', '💖', '⭐'];
          const ang = (now * 0.014) % (Math.PI * 2);
          spawnParticle(
            curX + Math.cos(ang) * 24,
            curY + Math.sin(ang) * 24,
            pool[(particleIdx++) % pool.length],
            {
              dx: Math.round(Math.cos(ang) * 18),
              dy: Math.round(Math.sin(ang) * 18 - 10),
              fontSize: 12 + Math.round(ratio * 5),
              durationMs: 460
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
      const glow = st.cursor.glowColor || 'rgba(244,114,182,0.52)';
      aura.dataset.hoverKind = kind;
      aura.style.opacity = kind === 'interactive' ? '1' : kind === 'text' ? '0.96' : '0.86';
      aura.style.setProperty('--cc-accent', accent);
      aura.style.setProperty('--cc-glow', glow);
      const halfW = kind === 'text' ? 14 : kind === 'card' ? 32 : 28;
      const halfH = kind === 'text' ? 24 : kind === 'card' ? 32 : 28;
      const pressScale = isPointerDown ? 0.84 : 1;
      aura.style.transform = `translate3d(${x - halfW}px, ${y - halfH}px, 0) scale(${pressScale})`;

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
      if (document.hidden || e.pointerType === 'touch') return;
      if (fxSleepingRef.current) fxSleepingRef.current = false;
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
          if (now - lastDragFxAt >= 28) {
            lastDragFxAt = now;
            spawnDragComet(x, y, st.cursor.accentColor, st.cursor.glowColor);
            if (st.trailEnabled && particleIdx % 2 === 0) {
              const pool = st.cursor.particles || ['✨', '💖', '⭐'];
              spawnParticle(x + 6, y + 6, pool[(particleIdx++) % pool.length], {
                dx: Math.round((x - lastMoveX) * -0.4 + (Math.random() - 0.5) * 18),
                dy: Math.round(-14 - Math.random() * 14),
                fontSize: 13,
                durationMs: 500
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
      const adaptiveThrottle = speedPxPerMs > 1.0 ? Math.max(24, densityMeta.throttleMs * 0.62) : densityMeta.throttleMs;
      if (now - lastTrailAt < adaptiveThrottle) return;
      lastTrailAt = now;

      const pool = st.cursor.particles || ['✨', '💖', '⭐'];
      const count = densityMeta.maxMoveParticles || 1;
      const vxBias = Math.max(-24, Math.min(24, (x - lastMoveX) * -0.45));
      for (let i = 0; i < count; i += 1) {
        const emoji = pool[(particleIdx++) % pool.length];
        const dx = vxBias + (Math.random() - 0.5) * 22;
        const dy = -16 - Math.random() * 20;
        spawnParticle(x + 12, y + 12, emoji, {
          dx: Math.round(dx),
          dy: Math.round(dy),
          fontSize: speedPxPerMs > 0.9 ? 14 + Math.round(Math.random() * 3) : 12 + Math.round(Math.random() * 2),
          durationMs: 540 + Math.round(Math.random() * 160)
        });
      }

      lastMoveX = x;
      lastMoveY = y;
      lastMoveAt = now;
    };

    const onPointerDown = (e) => {
      if (document.hidden || e.pointerType === 'touch' || isDinoActiveNow()) return;
      if (fxSleepingRef.current) fxSleepingRef.current = false;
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
        const halfW = lastHoverKind === 'text' ? 14 : lastHoverKind === 'card' ? 32 : 28;
        const halfH = lastHoverKind === 'text' ? 24 : lastHoverKind === 'card' ? 32 : 28;
        hoverAuraRef.current.style.transform = `translate3d(${x - halfW}px, ${y - halfH}px, 0) scale(0.84)`;
      }

      if (!st.clickBurstEnabled) return;

      // Right-click magic swirl ring
      if (e.button === 2) {
        triggerRightClickSwirl(x, y, st.cursor);
        return;
      }

      // Detect rapid Double-Click 10-way Super Starburst!
      const isDoubleClick = downAt - lastClickAt <= 340 && Math.hypot(x - lastClickX, y - lastClickY) <= 32;
      lastClickAt = downAt;
      lastClickX = x;
      lastClickY = y;

      if (isDoubleClick) {
        spawnRing(x, y, st.cursor.accentColor, { kind: 'super', sizePx: 48 });
        spawnRing(x, y, '#fde047', { kind: 'inner', delayMs: 75, sizePx: 30 });
        spawnRadialBurst(x, y, st.cursor, 10, 38, 72, 680);
        spawnParticle(x, y - 6, '✨', { dx: 0, dy: -26, fontSize: 18, durationMs: 600 });
      } else {
        // Dual-layer Shockwave Click Ripple + Radial Particle Bloom
        spawnRing(x, y, st.cursor.accentColor, { kind: 'click', sizePx: 36 });
        spawnRing(x, y, st.cursor.accentColor, { kind: 'inner', delayMs: 65, sizePx: 22 });
        const burstCount = st.trailDensity === 'rich' ? 8 : 6;
        spawnRadialBurst(x, y, st.cursor, burstCount, 28, 48, 580);
      }

      // Start Press-and-Hold Charge Loop (> 140ms)
      if (chargeRafId) cancelAnimationFrame(chargeRafId);
      chargeRafId = requestAnimationFrame(runChargeLoop);
    };

    const onContextMenu = (e) => {
      if (document.hidden || isDinoActiveNow()) return;
      if (fxSleepingRef.current) fxSleepingRef.current = false;
      const st = stateRef.current;
      if (!st?.active || !st.cursor || !st.clickBurstEnabled) return;
      triggerRightClickSwirl(e.clientX || curX, e.clientY || curY, st.cursor);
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
      if (!wasDrag && heldMs >= 200) {
        const isMaxCharge = finalCharge >= 0.92;
        spawnRing(x, y, st.cursor.accentColor, { kind: 'super', sizePx: isMaxCharge ? 56 : 42 });
        spawnRing(x, y, isMaxCharge ? '#fde047' : st.cursor.accentColor, {
          kind: 'inner',
          delayMs: 70,
          sizePx: 30
        });
        spawnRadialBurst(x, y, st.cursor, isMaxCharge ? 12 : 8, 36, isMaxCharge ? 76 : 54, 700);
        if (isMaxCharge) {
          spawnParticle(x, y - 16, '⚡', { dx: 0, dy: -42, fontSize: 20, durationMs: 680 });
        }
      } else if (wasDrag) {
        // Crisp drop-finish ring on Drag release
        spawnRing(x, y, st.cursor.accentColor, { kind: 'click', sizePx: 32 });
        spawnRadialBurst(x, y, st.cursor, 5, 22, 36, 500);
      }
    };

    const onWheel = (e) => {
      if (document.hidden || isDinoActiveNow()) return;
      if (fxSleepingRef.current) fxSleepingRef.current = false;
      const st = stateRef.current;
      if (!st?.active || !st.cursor || !st.trailEnabled) return;
      const now = performance.now();
      if (now - lastWheelFxAt < 130) return;
      lastWheelFxAt = now;
      if (Math.abs(e.deltaY) < 3) return;
      spawnScrollPulse(curX || e.clientX, curY || e.clientY, e.deltaY < 0, st.cursor.accentColor);
    };

    const onPointerLeave = () => {
      isPointerDown = false;
      isDragging = false;
      hideChargeRing();
      if (hoverAuraRef.current) hoverAuraRef.current.style.opacity = '0';
    };

    // Capture phase guarantees 100% delivery even inside modals/buttons calling stopPropagation()!
    window.addEventListener('pointermove', onPointerMove, { passive: true, capture: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true, capture: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true, capture: true });
    window.addEventListener('pointercancel', onPointerLeave, { passive: true, capture: true });
    window.addEventListener('contextmenu', onContextMenu, { passive: true, capture: true });
    window.addEventListener('wheel', onWheel, { passive: true, capture: true });
    document.addEventListener('mouseleave', onPointerLeave, { passive: true });

    return () => {
      hideChargeRing();
      window.removeEventListener('pointermove', onPointerMove, { capture: true });
      window.removeEventListener('pointerdown', onPointerDown, { capture: true });
      window.removeEventListener('pointerup', onPointerUp, { capture: true });
      window.removeEventListener('pointercancel', onPointerLeave, { capture: true });
      window.removeEventListener('contextmenu', onContextMenu, { capture: true });
      window.removeEventListener('wheel', onWheel, { capture: true });
      document.removeEventListener('mouseleave', onPointerLeave);
      if (fxContainerRef.current) fxContainerRef.current.innerHTML = '';
    };
  }, [
    effectiveState.active,
    effectiveState.trailEnabled,
    effectiveState.clickBurstEnabled,
    effectiveState.hoverGlowEnabled
  ]);

  if (!effectiveState.active || typeof document === 'undefined') return null;

  const layerNode = (
    <div
      data-cute-cursor-layer="true"
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-[2147483640] overflow-hidden"
    >
      {/* 1. Context-Aware Hover Halo + Orbiting Theme Sparkles (Buttons / Text Caret / 3D Cards) */}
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
        <svg viewBox="0 0 60 60" className="w-[60px] h-[60px] -rotate-90">
          <circle
            cx="30"
            cy="30"
            r="22"
            fill="none"
            stroke="rgba(255,255,255,0.22)"
            strokeWidth="3.8"
          />
          <circle
            ref={chargeArcRef}
            cx="30"
            cy="30"
            r="22"
            fill="none"
            stroke="#f472b6"
            strokeWidth="4.4"
            strokeLinecap="round"
            strokeDasharray={CHARGE_CIRCUMFERENCE}
            strokeDashoffset={CHARGE_CIRCUMFERENCE}
          />
        </svg>
        <span ref={chargeLabelRef} className="cute-cursor-charge-label" />
      </div>

      {/* 3. Imperative GPU Pool Container for Trails, Ripples, Swirls, Comets & Scroll Pulses */}
      <div ref={fxContainerRef} className="absolute inset-0 pointer-events-none" />
    </div>
  );

  return createPortal(layerNode, document.body);
});

export default CuteCursorLayer;
