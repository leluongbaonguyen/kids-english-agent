import { useEffect } from 'react';
import { getEcoMode, registerSubsystem } from '../services/resourceLifecycleManager.js';
import { getDevicePerfSnapshot, getEffectivePerfTier } from '../services/devicePerformanceEngine.js';

const TILT_SELECTOR = '.studio-card, .glass-card, .card-3d-tilt, [data-3d-tilt]';
const ICON_4D_SELECTOR = '.icon-4d-nav';
const SPARKLE_COLORS = ['#f472b6', '#38bdf8', '#fde047', '#c084fc', '#34d399', '#ffffff'];

function isMotionActive() {
  if (typeof window === 'undefined' || getEcoMode() === 'eco') return false;
  const visualFx = document.documentElement?.dataset?.visualFx || 'vivid';
  if (visualFx === 'calm') return false;
  const snap = getDevicePerfSnapshot();
  // Allow lightweight click sparkles in 'vivid' mode even on lite devices (pure 5-dot 500ms burst, zero idle CPU!)
  if (snap.effectiveTier === 'lite') return visualFx === 'vivid';
  return Boolean(snap.allowMotion);
}

export function trigger3DSparkleBurst(x, y, count = 8) {
  if (typeof document === 'undefined' || !isMotionActive()) return;
  const tier = getEffectivePerfTier();
  const safeCount = tier === 'balanced' ? Math.min(count, 5) : count;

  const container = document.createElement('div');
  container.className = 'sparkle-3d-burst';
  container.style.left = `${x}px`;
  container.style.top = `${y}px`;

  for (let i = 0; i < safeCount; i++) {
    const p = document.createElement('span');
    p.className = 'sparkle-3d-dot';
    const angle = (Math.PI * 2 * i) / safeCount + (Math.random() - 0.5) * 0.45;
    const dist = 24 + Math.random() * 34;
    const tx = Math.cos(angle) * dist;
    const ty = Math.sin(angle) * dist - 8;
    p.style.setProperty('--tx', `${tx.toFixed(1)}px`);
    p.style.setProperty('--ty', `${ty.toFixed(1)}px`);
    p.style.background = SPARKLE_COLORS[i % SPARKLE_COLORS.length];
    p.textContent = i % 3 === 0 ? '✦' : '';
    container.appendChild(p);
  }

  document.body.appendChild(container);
  setTimeout(() => {
    container.remove();
  }, 560);
}

/**
 * Global3DMotionEngine — Zero-Rerender System-Wide 3D Interactive Tilt & Holographic Glare
 *
 * Automatically elevates EVERY `.studio-card`, `.glass-card`, and `.card-3d-tilt` across all 60+
 * components with real-time pointer 3D perspective tilt, dynamic holographic sheen tracking,
 * and kawaii 3D click sparkle bursts — with zero React state overhead.
 */
export function Global3DMotionEngine({ enabled = true }) {
  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return undefined;

    const isFinePointer = window.matchMedia?.('(pointer: fine)').matches;

    let activeCard = null;
    let activeIcon = null;
    let activeCardRect = null;
    let activeIconRect = null;
    let rafId = null;
    let pendingEvent = null;
    let lastClientX = -999;
    let lastClientY = -999;
    let lastMoveAt = 0;
    let isScrolling = false;
    let isSleeping = false;
    let scrollTimer = null;
    let lastCheckedTarget = null;
    let lastCheckedIcon = null;
    let lastCheckedCard = null;
    const cardEligibilityCache = new WeakMap();

    const resetCard = (el) => {
      if (!el) return;
      el.style.transform = '';
      if (el.style.getPropertyValue('--go')) {
        el.style.removeProperty('--gx');
        el.style.removeProperty('--gy');
        el.style.removeProperty('--go');
      }
      el.removeAttribute('data-3d-active');
    };

    const resetIcon4D = (el) => {
      if (!el) return;
      el.style.transform = '';
      el.removeAttribute('data-4d-active');
    };

    const applyTilt = () => {
      rafId = null;
      if (!pendingEvent || isScrolling || !isMotionActive()) {
        return;
      }
      const { target, clientX, clientY } = pendingEvent;
      const isUltra = getEffectivePerfTier() === 'ultra';

      let iconEl = lastCheckedIcon;
      let card = lastCheckedCard;
      if (target !== lastCheckedTarget) {
        lastCheckedTarget = target;
        iconEl = target instanceof Element ? target.closest(ICON_4D_SELECTOR) : null;
        card = target instanceof Element ? target.closest(TILT_SELECTOR) : null;
        lastCheckedIcon = iconEl;
        lastCheckedCard = card;
      }

      // 1) V13.1 4D Hyper-Dimensional Icon Pointer Parallax (Direct compositor transform — zero inherited var recalc!)
      if (activeIcon && activeIcon !== iconEl) {
        resetIcon4D(activeIcon);
        activeIcon = null;
        activeIconRect = null;
      }
      if (iconEl) {
        if (iconEl !== activeIcon || !activeIconRect) {
          activeIcon = iconEl;
          activeIconRect = iconEl.getBoundingClientRect();
        }
        const iRect = activeIconRect;
        if (iRect && iRect.width >= 16 && iRect.height >= 16) {
          const iRelX = Math.max(0, Math.min(1, (clientX - iRect.left) / iRect.width));
          const iRelY = Math.max(0, Math.min(1, (clientY - iRect.top) / iRect.height));
          const iy = (iRelX - 0.5) * 28;
          const ix = (0.5 - iRelY) * 24;
          iconEl.style.transform = `perspective(420px) rotateX(${ix.toFixed(1)}deg) rotateY(${iy.toFixed(1)}deg) scale(1.12)`;
          iconEl.setAttribute('data-4d-active', 'true');
        }
      }

      // 2) System-wide 3D Card Tilt (Direct non-inherited transform -> prevents subtree style recalc!)

      if (activeCard && activeCard !== card) {
        resetCard(activeCard);
        activeCard = null;
        activeCardRect = null;
      }

      if (!card) return;

      let eligible = cardEligibilityCache.get(card);
      if (eligible === undefined) {
        const blocked =
          card.matches('.vocab-card-perf, .card-flip-item, [data-no-motion="true"]') ||
          Boolean(card.closest('[data-viewport-modal], [role="dialog"], .viewport-modal-backdrop, [data-no-motion="true"]')) ||
          Boolean(card.querySelector('input, textarea, select, .vocab-smart-icon'));
        eligible = !blocked;
        cardEligibilityCache.set(card, eligible);
      }
      if (!eligible) return;

      if (card !== activeCard || !activeCardRect) {
        const rect = card.getBoundingClientRect();
        if (rect.width < 40 || rect.height < 40 || rect.width > 540 || rect.height > 440) {
          return;
        }
        activeCard = card;
        activeCardRect = rect;
      }

      const rect = activeCardRect;
      const relX = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const relY = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));

      // Crisp GPU-composited integer elevation (ZERO subpixel text blur, ZERO paint invalidation!)
      card.style.transform = 'translate3d(0, -3px, 0)';
      if (isUltra) {
        card.style.setProperty('--gx', `${(relX * 100).toFixed(1)}%`);
        card.style.setProperty('--gy', `${(relY * 100).toFixed(1)}%`);
        card.style.setProperty('--go', '1');
      }
      card.setAttribute('data-3d-active', 'true');
    };

    const onPointerMove = (e) => {
      if (
        !isFinePointer ||
        isScrolling ||
        isSleeping ||
        document.hidden ||
        document.documentElement.hasAttribute('data-fast-scrolling') ||
        document.documentElement.hasAttribute('data-game-active') ||
        document.documentElement.hasAttribute('data-game-fullscreen') ||
        document.documentElement.hasAttribute('data-dino-active') ||
        !isMotionActive()
      ) {
        return;
      }
      const now = performance.now();
      if (now - lastMoveAt < 32) return;
      if (Math.abs(e.clientX - lastClientX) < 5 && Math.abs(e.clientY - lastClientY) < 5) {
        return;
      }
      lastMoveAt = now;
      lastClientX = e.clientX;
      lastClientY = e.clientY;
      pendingEvent = { target: e.target, clientX: e.clientX, clientY: e.clientY };
      if (rafId === null) {
        rafId = requestAnimationFrame(applyTilt);
      }
    };

    const onScrollOrResize = () => {
      activeCardRect = null;
      activeIconRect = null;
      isScrolling = true;
      if (scrollTimer) clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => {
        isScrolling = false;
      }, 120);
    };

    const onPointerOut = (e) => {
      if (activeCard && (!e.relatedTarget || !activeCard.contains(e.relatedTarget))) {
        resetCard(activeCard);
        activeCard = null;
        activeCardRect = null;
      }
      if (activeIcon && (!e.relatedTarget || !activeIcon.contains(e.relatedTarget))) {
        resetIcon4D(activeIcon);
        activeIcon = null;
        activeIconRect = null;
      }
    };

    const onClick = (e) => {
      if (
        !isMotionActive() ||
        document.documentElement.hasAttribute('data-game-active') ||
        document.documentElement.hasAttribute('data-game-fullscreen') ||
        document.documentElement.hasAttribute('data-dino-active')
      ) return;
      if (e.target instanceof Element && e.target.closest('.vocab-smart-icon, .vocab-card-perf')) return;
      const el = e.target instanceof Element
        ? e.target.closest('.btn-3d-kawaii, [data-sparkle-click]')
        : null;
      if (el) {
        trigger3DSparkleBurst(e.clientX, e.clientY, 7);
      }
    };

    const onCustomBurst = (e) => {
      const cx = e?.detail?.x ?? window.innerWidth / 2;
      const cy = e?.detail?.y ?? window.innerHeight * 0.35;
      trigger3DSparkleBurst(cx, cy, e?.detail?.count || 12);
    };

    const unregisterSleep = registerSubsystem({
      id: 'global_3d_motion_engine',
      name: 'Động Cơ Nghiêng Thẻ 3D & Hạt Lấp Lánh',
      category: 'layout',
      estMemoryMB: 2.2,
      canHibernate: true,
      initialState: 'active',
      onIdle: () => {
        isSleeping = true;
        if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null; }
        if (activeCard) { resetCard(activeCard); activeCard = null; }
        if (activeIcon) { resetIcon4D(activeIcon); activeIcon = null; }
      },
      onSleep: () => {
        isSleeping = true;
        if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null; }
        if (activeCard) { resetCard(activeCard); activeCard = null; }
        if (activeIcon) { resetIcon4D(activeIcon); activeIcon = null; }
      },
      onWake: () => {
        isSleeping = false;
      }
    });

    document.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerout', onPointerOut, { passive: true });
    document.addEventListener('click', onClick, { passive: true });
    window.addEventListener('scroll', onScrollOrResize, { passive: true, capture: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });
    window.addEventListener('kids-sparkle-burst', onCustomBurst);

    return () => {
      unregisterSleep();
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (scrollTimer) clearTimeout(scrollTimer);
      if (activeCard) resetCard(activeCard);
      if (activeIcon) resetIcon4D(activeIcon);
      document.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerout', onPointerOut);
      document.removeEventListener('click', onClick);
      window.removeEventListener('scroll', onScrollOrResize, { capture: true });
      window.removeEventListener('resize', onScrollOrResize);
      window.removeEventListener('kids-sparkle-burst', onCustomBurst);
    };
  }, [enabled]);

  return null;
}
