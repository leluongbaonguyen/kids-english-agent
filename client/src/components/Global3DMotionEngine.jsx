import { useEffect } from 'react';
import { getEcoMode } from '../services/resourceLifecycleManager.js';
import { getEffectivePerfTier } from '../services/devicePerformanceEngine.js';

const TILT_SELECTOR = '.studio-card, .glass-card, .card-3d-tilt, [data-3d-tilt]';
const ICON_4D_SELECTOR = '.icon-4d-nav';
const SPARKLE_COLORS = ['#f472b6', '#38bdf8', '#fde047', '#c084fc', '#34d399', '#ffffff'];

export function trigger3DSparkleBurst(x, y, count = 8) {
  if (typeof document === 'undefined' || getEcoMode() === 'eco') return;
  const tier = getEffectivePerfTier();
  if (tier === 'lite') return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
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

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const isFinePointer = window.matchMedia?.('(pointer: fine)').matches;

    let activeCard = null;
    let activeIcon = null;
    let activeCardRect = null;
    let activeIconRect = null;
    let rafId = null;
    let pendingEvent = null;
    let isScrolling = false;
    let scrollTimer = null;
    const cardEligibilityCache = new WeakMap();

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
      if (
        !pendingEvent ||
        isScrolling ||
        getEcoMode() === 'eco' ||
        getEffectivePerfTier() === 'lite' ||
        prefersReduced
      ) {
        return;
      }
      const { target, clientX, clientY } = pendingEvent;

      // 1) V13.1 4D Hyper-Dimensional Icon Pointer Parallax (Zero layout thrash — cached rect!)
      const iconEl = target instanceof Element ? target.closest(ICON_4D_SELECTOR) : null;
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
          iconEl.style.setProperty('--ix', `${ix.toFixed(1)}deg`);
          iconEl.style.setProperty('--iy', `${iy.toFixed(1)}deg`);
          iconEl.setAttribute('data-4d-active', 'true');
        }
      }

      // 2) System-wide 3D Card Tilt (Cached rect & eligibility — zero per-frame DOM queries!)
      const card = target instanceof Element ? target.closest(TILT_SELECTOR) : null;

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
        if (rect.width < 40 || rect.height < 40 || rect.width > 560 || rect.height > 460) {
          return;
        }
        activeCard = card;
        activeCardRect = rect;
      }

      const rect = activeCardRect;
      const relX = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const relY = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));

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
      if (!isFinePointer || isScrolling) return;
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
      if (getEcoMode() === 'eco' || getEffectivePerfTier() === 'lite' || prefersReduced) return;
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

    // 3) Off-screen 4D Icon Auto-Pause Observer (0% GPU offscreen, 100% full 4D on-screen!)
    let io = null;
    let mo = null;
    let scanTimer = null;
    const observedIcons = new WeakSet();

    if (typeof IntersectionObserver !== 'undefined' && !prefersReduced) {
      io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.removeAttribute('data-offscreen');
            } else {
              entry.target.setAttribute('data-offscreen', 'true');
            }
          }
        },
        { rootMargin: '120px 0px' }
      );

      const scanIcons = () => {
        const nodes = document.querySelectorAll('.vocab-smart-icon');
        for (const el of nodes) {
          if (!observedIcons.has(el)) {
            observedIcons.add(el);
            io.observe(el);
          }
        }
      };

      scanIcons();

      if (typeof MutationObserver !== 'undefined') {
        mo = new MutationObserver(() => {
          if (scanTimer) return;
          scanTimer = setTimeout(() => {
            scanTimer = null;
            scanIcons();
          }, 260);
        });
        mo.observe(document.body, { childList: true, subtree: true });
      }
    }

    document.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerout', onPointerOut, { passive: true });
    document.addEventListener('click', onClick, { passive: true });
    window.addEventListener('scroll', onScrollOrResize, { passive: true, capture: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });
    window.addEventListener('kids-sparkle-burst', onCustomBurst);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (scrollTimer) clearTimeout(scrollTimer);
      if (scanTimer) clearTimeout(scanTimer);
      if (io) io.disconnect();
      if (mo) mo.disconnect();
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
