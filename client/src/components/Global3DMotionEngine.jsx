import { useEffect } from 'react';
import { getEcoMode } from '../services/resourceLifecycleManager.js';

const TILT_SELECTOR = '.studio-card, .glass-card, .card-3d-tilt, [data-3d-tilt]';
const ICON_4D_SELECTOR = '[data-4d-icon="true"], .vocab-smart-icon, .icon-4d-nav';
const SPARKLE_COLORS = ['#f472b6', '#38bdf8', '#fde047', '#c084fc', '#34d399', '#ffffff'];

export function trigger3DSparkleBurst(x, y, count = 8) {
  if (typeof document === 'undefined' || getEcoMode() === 'eco') return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

  const container = document.createElement('div');
  container.className = 'sparkle-3d-burst';
  container.style.left = `${x}px`;
  container.style.top = `${y}px`;

  for (let i = 0; i < count; i++) {
    const p = document.createElement('span');
    p.className = 'sparkle-3d-dot';
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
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

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const isFinePointer = window.matchMedia?.('(pointer: fine)').matches;

    let activeCard = null;
    let activeIcon = null;
    let rafId = null;
    let pendingEvent = null;

    const resetCard = (el) => {
      if (!el) return;
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
      el.style.setProperty('--go', '0');
      el.removeAttribute('data-3d-active');
    };

    const resetIcon4D = (el) => {
      if (!el) return;
      el.style.setProperty('--ix', '0deg');
      el.style.setProperty('--iy', '0deg');
      el.removeAttribute('data-4d-active');
    };

    const applyTilt = () => {
      rafId = null;
      if (!pendingEvent || getEcoMode() === 'eco' || prefersReduced) return;
      const { target, clientX, clientY } = pendingEvent;

      // 1) V13.0 4D Hyper-Dimensional Icon Pointer Parallax (--ix / --iy up to ±14deg)
      const iconEl = target instanceof Element ? target.closest(ICON_4D_SELECTOR) : null;
      if (activeIcon && activeIcon !== iconEl) {
        resetIcon4D(activeIcon);
        activeIcon = null;
      }
      if (iconEl) {
        const iRect = iconEl.getBoundingClientRect();
        if (iRect.width >= 16 && iRect.height >= 16) {
          activeIcon = iconEl;
          const iRelX = Math.max(0, Math.min(1, (clientX - iRect.left) / iRect.width));
          const iRelY = Math.max(0, Math.min(1, (clientY - iRect.top) / iRect.height));
          const iy = (iRelX - 0.5) * 28;
          const ix = (0.5 - iRelY) * 24;
          iconEl.style.setProperty('--ix', `${ix.toFixed(1)}deg`);
          iconEl.style.setProperty('--iy', `${iy.toFixed(1)}deg`);
          iconEl.setAttribute('data-4d-active', 'true');
        }
      }

      // 2) System-wide 3D Card Tilt
      const card = target instanceof Element ? target.closest(TILT_SELECTOR) : null;

      if (activeCard && activeCard !== card) {
        resetCard(activeCard);
        activeCard = null;
      }

      if (!card) return;

      // Never tilt modals, dialogs, large section surfaces, or forms — keeps UI rock-steady & centered!
      if (card.closest('[data-viewport-modal], [role="dialog"], .viewport-modal-backdrop')) {
        return;
      }

      const rect = card.getBoundingClientRect();
      if (rect.width < 40 || rect.height < 40) return;
      if (rect.width > 560 || rect.height > 460) return;
      if (card.querySelector('input, textarea, select')) return;

      activeCard = card;

      const relX = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const relY = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));

      // Silky tactile 3D tilt + rainbow glare on eligible cards (zero wobble or modal drift)
      const isMedium = rect.width > 380 || rect.height > 320;
      const maxDeg = isMedium ? 2.6 : 4.2;
      const ry = (relX - 0.5) * 2 * maxDeg;
      const rx = (0.5 - relY) * 2 * maxDeg;

      card.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
      card.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
      card.style.setProperty('--gx', `${(relX * 100).toFixed(1)}%`);
      card.style.setProperty('--gy', `${(relY * 100).toFixed(1)}%`);
      card.style.setProperty('--go', '1');
      card.setAttribute('data-3d-active', 'true');
    };

    const onPointerMove = (e) => {
      if (!isFinePointer) return;
      pendingEvent = { target: e.target, clientX: e.clientX, clientY: e.clientY };
      if (rafId === null) {
        rafId = requestAnimationFrame(applyTilt);
      }
    };

    const onPointerOut = (e) => {
      if (activeCard && (!e.relatedTarget || !activeCard.contains(e.relatedTarget))) {
        resetCard(activeCard);
        activeCard = null;
      }
      if (activeIcon && (!e.relatedTarget || !activeIcon.contains(e.relatedTarget))) {
        resetIcon4D(activeIcon);
        activeIcon = null;
      }
    };

    const onClick = (e) => {
      if (getEcoMode() === 'eco' || prefersReduced) return;
      const el = e.target instanceof Element
        ? e.target.closest('.btn-3d-kawaii, [data-sparkle-click], [data-4d-icon="true"]')
        : null;
      if (el) {
        trigger3DSparkleBurst(e.clientX, e.clientY, el.hasAttribute('data-4d-icon') ? 6 : 7);
      }
    };

    const onCustomBurst = (e) => {
      const cx = e?.detail?.x ?? window.innerWidth / 2;
      const cy = e?.detail?.y ?? window.innerHeight * 0.35;
      trigger3DSparkleBurst(cx, cy, e?.detail?.count || 12);
    };

    document.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerout', onPointerOut, { passive: true });
    document.addEventListener('click', onClick, { passive: true });
    window.addEventListener('kids-sparkle-burst', onCustomBurst);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (activeCard) resetCard(activeCard);
      if (activeIcon) resetIcon4D(activeIcon);
      document.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerout', onPointerOut);
      document.removeEventListener('click', onClick);
      window.removeEventListener('kids-sparkle-burst', onCustomBurst);
    };
  }, [enabled]);

  return null;
}
