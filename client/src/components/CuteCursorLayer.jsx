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
        if (fxContainerRef.current) {
          try {
            const anims = fxContainerRef.current.getAnimations?.({ subtree: true }) || [];
            for (let i = 0; i < anims.length; i += 1) anims[i].cancel();
          } catch {}
        }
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

    // Zero-Layout-Churn Pre-Allocated DOM Pools driven by GPU-composited Web Animations API (WAAPI)
    // Eliminates 100% of runtime createElement/appendChild/remove() & 460KB CSS style-recalc storms!
    const container = fxContainerRef.current;
    const createPool = (size, baseClass, baseStyle = {}) => {
      const items = [];
      if (!container) return items;
      const frag = document.createDocumentFragment();
      for (let i = 0; i < size; i += 1) {
        const el = document.createElement('span');
        el.className = baseClass;
        el.style.left = '0px';
        el.style.top = '0px';
        el.style.opacity = '0';
        el.style.animation = 'none';
        el.style.transform = 'translate3d(-9999px, -9999px, 0)';
        for (const [k, v] of Object.entries(baseStyle)) {
          el.style[k] = v;
        }
        frag.appendChild(el);
        items.push({ el, anim: null, text: '', fontSize: 0, color: '', cls: baseClass, sizePx: 0 });
      }
      container.appendChild(frag);
      return items;
    };

    const particlePool = createPool(28, 'cute-cursor-fx-particle', { fontSize: '14px' });
    const ringPool = createPool(8, 'cute-cursor-fx-ring');
    const cometPool = createPool(12, 'cute-cursor-fx-comet');
    const scrollPool = createPool(6, 'cute-cursor-fx-scroll-wave');
    const initParticles = effectiveState.cursor?.particles || ['✨', '💖', '⭐'];
    for (let i = 0; i < particlePool.length; i += 1) {
      const em = initParticles[i % initParticles.length];
      particlePool[i].el.textContent = em;
      particlePool[i].text = em;
      particlePool[i].fontSize = 14;
    }
    let particlePoolPtr = 0;
    let ringPoolPtr = 0;
    let cometPoolPtr = 0;
    let scrollPoolPtr = 0;
    const supportsWaapi = typeof Element !== 'undefined' && typeof Element.prototype.animate === 'function';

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
    let moveRafId = 0;
    let pendingMove = null;
    let lastHoverTarget = null;
    let lastHoverKind = 'none';
    let lastAuraOpacity = '0';
    let lastAppliedAccent = '';
    let lastAppliedGlow = '';
    let lastAppliedPoolKey = '';

    const isDinoActiveNow = () => {
      const ds = document.documentElement?.dataset;
      return (
        ds?.dinoActive === 'true' ||
        ds?.gameActive === 'true' ||
        ds?.gameFullscreen === 'true' ||
        document.documentElement?.getAttribute('data-perf-tier') === 'lite'
      );
    };

    const spawnParticle = (
      x,
      y,
      emoji,
      { dx = 0, dy = -24, fontSize = 14, durationMs = 580 } = {}
    ) => {
      if (!supportsWaapi || particlePool.length === 0) return;
      const slot = particlePool[particlePoolPtr++ % particlePool.length];
      const { el } = slot;
      if (slot.anim) {
        try { slot.anim.cancel(); } catch {}
      }
      if (emoji && slot.text !== emoji) {
        el.textContent = emoji;
        slot.text = emoji;
      }
      // Express fontSize variation purely via GPU-composited scale() — ZERO Layout passes on mousemove!
      const sMult = fontSize / 14;
      const s0 = (0.75 * sMult).toFixed(3);
      const s1 = (1.12 * sMult).toFixed(3);
      const s2 = (0.45 * sMult).toFixed(3);
      const x0 = Math.round(x);
      const y0 = Math.round(y);
      const xm = Math.round(x0 + dx * 0.45);
      const ym = Math.round(y0 + dy * 0.45);
      const x1 = Math.round(x0 + dx);
      const y1 = Math.round(y0 + dy);
      slot.anim = el.animate(
        [
          { opacity: 0.96, transform: `translate3d(${x0}px, ${y0}px, 0) translate(-50%, -50%) scale(${s0}) rotate(0deg)` },
          { opacity: 1, offset: 0.3, transform: `translate3d(${xm}px, ${ym}px, 0) translate(-50%, -50%) scale(${s1}) rotate(10deg)` },
          { opacity: 0, transform: `translate3d(${x1}px, ${y1}px, 0) translate(-50%, -50%) scale(${s2}) rotate(24deg)` }
        ],
        { duration: durationMs, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'none' }
      );
    };

    const spawnRing = (x, y, color, { kind = 'click', delayMs = 0, sizePx = 34 } = {}) => {
      if (!supportsWaapi || ringPool.length === 0) return;
      const slot = ringPool[ringPoolPtr++ % ringPool.length];
      const { el } = slot;
      if (slot.anim) {
        try { slot.anim.cancel(); } catch {}
      }
      const nextCls =
        kind === 'super'
          ? 'cute-cursor-fx-ring cute-cursor-fx-ring-super'
          : kind === 'swirl'
            ? 'cute-cursor-fx-swirl'
            : kind === 'inner'
              ? 'cute-cursor-fx-ring cute-cursor-fx-ring-inner'
              : 'cute-cursor-fx-ring';
      if (slot.cls !== nextCls) {
        el.className = nextCls;
        el.style.animation = 'none';
        slot.cls = nextCls;
      }
      if (slot.sizePx !== sizePx) {
        el.style.width = `${sizePx}px`;
        el.style.height = `${sizePx}px`;
        slot.sizePx = sizePx;
      }
      const c = color || '#f472b6';
      if (slot.color !== c) {
        el.style.borderColor = c;
        el.style.boxShadow = `0 0 18px ${c}, inset 0 0 8px ${c}`;
        slot.color = c;
      }
      const rx = Math.round(x);
      const ry = Math.round(y);
      const keyframes =
        kind === 'super'
          ? [
              { opacity: 1, transform: `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%) scale(0.28)` },
              { opacity: 0.72, offset: 0.65, transform: `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%) scale(1.85)` },
              { opacity: 0, transform: `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%) scale(2.65)` }
            ]
          : kind === 'swirl'
            ? [
                { opacity: 0.95, transform: `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%) scale(0.35) rotate(0deg)` },
                { opacity: 0, transform: `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%) scale(2.0) rotate(220deg)` }
              ]
            : [
                { opacity: 0.92, transform: `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%) scale(0.24)` },
                { opacity: 0, transform: `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%) scale(2.05)` }
              ];
      const dur = kind === 'super' ? 620 : kind === 'swirl' ? 560 : kind === 'inner' ? 400 : 480;
      slot.anim = el.animate(keyframes, {
        duration: dur,
        delay: delayMs,
        easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
        fill: 'none'
      });
    };

    const spawnDragComet = (x, y, color, glowColor) => {
      if (!supportsWaapi || cometPool.length === 0) return;
      const slot = cometPool[cometPoolPtr++ % cometPool.length];
      const { el } = slot;
      if (slot.anim) {
        try { slot.anim.cancel(); } catch {}
      }
      const c = color || '#f472b6';
      if (slot.color !== c) {
        el.style.background = `radial-gradient(circle, #ffffff 10%, ${c} 65%, transparent 100%)`;
        el.style.boxShadow = `0 0 14px ${c}, 0 0 24px ${glowColor || 'rgba(244,114,182,0.55)'}`;
        slot.color = c;
      }
      const cx = Math.round(x);
      const cy = Math.round(y);
      slot.anim = el.animate(
        [
          { opacity: 0.9, transform: `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%) scale(1)` },
          { opacity: 0, transform: `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%) scale(0.18)` }
        ],
        { duration: 440, easing: 'ease-out', fill: 'none' }
      );
    };

    const spawnScrollPulse = (x, y, directionUp, color) => {
      if (!supportsWaapi || scrollPool.length === 0) return;
      const slot = scrollPool[scrollPoolPtr++ % scrollPool.length];
      const { el } = slot;
      if (slot.anim) {
        try { slot.anim.cancel(); } catch {}
      }
      const sym = directionUp ? '▲' : '▼';
      if (slot.text !== sym) {
        el.textContent = sym;
        slot.text = sym;
      }
      const c = color || '#38bdf8';
      if (slot.color !== c) {
        el.style.color = c;
        el.style.borderColor = c;
        el.style.textShadow = `0 0 12px ${c}`;
        el.style.boxShadow = `0 0 14px ${c}`;
        slot.color = c;
      }
      const sx = Math.round(x + 18);
      const sy = Math.round(y + (directionUp ? -12 : 16));
      const syEnd = sy + (directionUp ? -28 : 28);
      slot.anim = el.animate(
        [
          { opacity: 0.92, transform: `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -50%) scale(0.8)` },
          { opacity: 0, transform: `translate3d(${sx}px, ${syEnd}px, 0) translate(-50%, -50%) scale(1.2)` }
        ],
        { duration: 500, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'none' }
      );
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
        if (lastAuraOpacity !== '0') {
          aura.style.opacity = '0';
          lastAuraOpacity = '0';
        }
        lastHoverKind = 'none';
        lastHoverTarget = null;
        return;
      }

      let kind = lastHoverKind;
      if (target !== lastHoverTarget) {
        lastHoverTarget = target;
        kind = 'none';
        if (target && typeof target.closest === 'function') {
          if (target.closest(INTERACTIVE_SELECTOR)) kind = 'interactive';
          else if (target.closest(TEXT_INPUT_SELECTOR)) kind = 'text';
          else if (target.closest(CARD_DRAG_SELECTOR)) kind = 'card';
        }
      }

      if (kind === 'none') {
        if (lastAuraOpacity !== '0') {
          aura.style.opacity = '0';
          lastAuraOpacity = '0';
        }
        lastHoverKind = 'none';
        return;
      }

      const accent = st.cursor.accentColor || '#f472b6';
      const glow = st.cursor.glowColor || 'rgba(244,114,182,0.52)';
      const nextOpacity = kind === 'interactive' ? '1' : kind === 'text' ? '0.96' : '0.86';

      if (lastHoverKind !== kind) {
        aura.dataset.hoverKind = kind;
        lastHoverKind = kind;
      }
      if (lastAuraOpacity !== nextOpacity) {
        aura.style.opacity = nextOpacity;
        lastAuraOpacity = nextOpacity;
      }
      if (lastAppliedAccent !== accent) {
        aura.style.setProperty('--cc-accent', accent);
        if (hoverOrbitRef.current) {
          hoverOrbitRef.current.style.borderColor = accent;
        }
        lastAppliedAccent = accent;
      }
      if (lastAppliedGlow !== glow) {
        aura.style.setProperty('--cc-glow', glow);
        lastAppliedGlow = glow;
      }

      const halfW = kind === 'text' ? 14 : kind === 'card' ? 32 : 28;
      const halfH = kind === 'text' ? 24 : kind === 'card' ? 32 : 28;
      const pressScale = isPointerDown ? 0.84 : 1;
      aura.style.transform = `translate3d(${x - halfW}px, ${y - halfH}px, 0) scale(${pressScale})`;

      const pool = st.cursor.particles || ['✨', '💖', '⭐'];
      const poolKey = `${pool[0] || '✨'}|${pool[1] || '⭐'}`;
      if (lastAppliedPoolKey !== poolKey) {
        lastAppliedPoolKey = poolKey;
        if (hoverSparkARef.current) hoverSparkARef.current.textContent = pool[0] || '✨';
        if (hoverSparkBRef.current) hoverSparkBRef.current.textContent = pool[1] || '⭐';
      }
    };

    const flushPointerMove = () => {
      moveRafId = 0;
      const ev = pendingMove;
      pendingMove = null;
      if (!ev || document.hidden) return;
      const st = stateRef.current;
      if (!st?.active || !st.cursor) return;

      const { target, x, y } = ev;
      curX = x;
      curY = y;

      if (!document.documentElement.hasAttribute('data-fast-scrolling')) {
        updateHoverAura(target, x, y, st);
      }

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
        // Reuse pre-populated pool emoji when pool matches cursor -> 0 DOM text mutations during mousemove!
        const nextIdx = particlePoolPtr % particlePool.length;
        const emoji = pool[nextIdx % pool.length];
        const dx = vxBias + (Math.random() - 0.5) * 22;
        const dy = -16 - Math.random() * 20;
        spawnParticle(x + 12, y + 12, emoji, {
          dx: Math.round(dx),
          dy: Math.round(dy),
          fontSize: speedPxPerMs > 0.9 ? 15 : 13,
          durationMs: 540 + Math.round(Math.random() * 140)
        });
      }

      lastMoveX = x;
      lastMoveY = y;
      lastMoveAt = now;
    };

    const onPointerMove = (e) => {
      if (document.hidden || e.pointerType === 'touch') return;
      if (fxSleepingRef.current) fxSleepingRef.current = false;
      pendingMove = { target: e.target, x: e.clientX, y: e.clientY };
      if (!moveRafId) {
        moveRafId = requestAnimationFrame(flushPointerMove);
      }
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
      pendingMove = null;
      lastHoverTarget = null;
      lastHoverKind = 'none';
      if (moveRafId) {
        cancelAnimationFrame(moveRafId);
        moveRafId = 0;
      }
      hideChargeRing();
      if (hoverAuraRef.current) {
        hoverAuraRef.current.style.opacity = '0';
        lastAuraOpacity = '0';
      }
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
      if (moveRafId) {
        cancelAnimationFrame(moveRafId);
        moveRafId = 0;
      }
      hideChargeRing();
      for (const pool of [particlePool, ringPool, cometPool, scrollPool]) {
        for (let i = 0; i < pool.length; i += 1) {
          try { pool[i].anim?.cancel(); } catch {}
        }
      }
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
      className="cute-cursor-fx-layer fixed inset-0 pointer-events-none z-[2147483640] overflow-hidden"
      style={{ contain: 'strict' }}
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
      <div ref={fxContainerRef} className="absolute inset-0 pointer-events-none" style={{ contain: 'strict' }} />
    </div>
  );

  return createPortal(layerNode, document.body);
});

export default CuteCursorLayer;
