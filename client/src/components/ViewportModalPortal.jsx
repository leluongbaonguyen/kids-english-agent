import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

function lockBodyScroll() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const count = Number(window.__kidsViewportModalCount || 0) + 1;
  window.__kidsViewportModalCount = count;
  if (count === 1) {
    window.__kidsPrevBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  }
}

function unlockBodyScroll() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const next = Math.max(0, Number(window.__kidsViewportModalCount || 1) - 1);
  window.__kidsViewportModalCount = next;
  if (next === 0) {
    document.body.style.overflow = window.__kidsPrevBodyOverflow || '';
  }
}

// Global stack tracking active modal portals so Escape & Tab trap ONLY run on the topmost modal
const ACTIVE_MODAL_STACK = [];
let nextModalSeq = 1;

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'textarea:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])'
].join(', ');

/**
 * ViewportModalPortal (V20.0 Accessible Edition)
 * Locks ANY modal dead-center in `document.body` with full WAI-ARIA dialog semantics,
 * Escape close, scroll lock, Tab/Shift+Tab keyboard focus trap, and focus restoration.
 */
export function ViewportModalPortal({
  children,
  onClose,
  closeOnBackdrop = true,
  closeOnEsc = true,
  lockScroll = true,
  trapFocus = true,
  mobileSheet = false,
  zIndexClass = 'z-[999920]',
  backdropClassName = 'bg-slate-950/85 backdrop-blur-md',
  paddingClassName = 'p-3 sm:p-5',
  className = '',
  role = 'dialog',
  ariaModal = true,
  ariaLabel
}) {
  const containerRef = useRef(null);
  const modalIdRef = useRef(null);
  if (modalIdRef.current === null) {
    modalIdRef.current = nextModalSeq++;
  }

  useEffect(() => {
    const id = modalIdRef.current;
    ACTIVE_MODAL_STACK.push(id);
    return () => {
      const idx = ACTIVE_MODAL_STACK.lastIndexOf(id);
      if (idx >= 0) ACTIVE_MODAL_STACK.splice(idx, 1);
    };
  }, []);

  useEffect(() => {
    if (!lockScroll) return undefined;
    lockBodyScroll();
    return () => unlockBodyScroll();
  }, [lockScroll]);

  useEffect(() => {
    if (!trapFocus || typeof document === 'undefined') return undefined;
    const prevActive = document.activeElement;
    const container = containerRef.current;

    const focusFirst = () => {
      if (!container) return;
      const focusables = container.querySelectorAll(FOCUSABLE_SELECTOR);
      const firstTarget = container.querySelector('[data-autofocus="true"]') || focusables[0];
      if (firstTarget && typeof firstTarget.focus === 'function') {
        firstTarget.focus({ preventScroll: true });
      }
    };
    const raf = requestAnimationFrame(focusFirst);

    return () => {
      cancelAnimationFrame(raf);
      if (prevActive && typeof prevActive.focus === 'function' && document.contains(prevActive)) {
        try {
          prevActive.focus({ preventScroll: true });
        } catch {}
      }
    };
  }, [trapFocus]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      // Only handle keyboard events when this portal is the topmost modal in the stack
      if (ACTIVE_MODAL_STACK[ACTIVE_MODAL_STACK.length - 1] !== modalIdRef.current) return;

      if (e.key === 'Escape' && closeOnEsc && typeof onClose === 'function') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
        return;
      }

      if (e.key === 'Tab' && trapFocus && containerRef.current) {
        const focusables = Array.from(containerRef.current.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
          (el) => el.offsetParent !== null
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first || !containerRef.current.contains(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last || !containerRef.current.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [closeOnEsc, onClose, trapFocus]);

  const handleBackdropClick = (e) => {
    if (closeOnBackdrop && typeof onClose === 'function' && e.target === e.currentTarget) {
      onClose();
    }
  };

  const layoutCls = mobileSheet
    ? 'items-end sm:items-center justify-center p-0 sm:p-4 pt-[max(env(safe-area-inset-top,0px),12px)] sm:pb-[max(env(safe-area-inset-bottom,0px),12px)]'
    : `items-center justify-center pt-[max(env(safe-area-inset-top,0px),12px)] pb-[max(env(safe-area-inset-bottom,0px),12px)] ${paddingClassName}`;

  const node = (
    <div
      ref={containerRef}
      role={role}
      aria-modal={ariaModal ? 'true' : undefined}
      aria-label={ariaLabel}
      data-viewport-modal="true"
      data-mobile-sheet={mobileSheet ? 'true' : undefined}
      onClick={handleBackdropClick}
      className={`viewport-modal-backdrop fixed inset-0 w-full max-w-full h-[100dvh] flex overflow-hidden ${layoutCls} ${zIndexClass} ${backdropClassName} animate-fadeIn ${className}`}
    >
      {children}
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(node, document.body) : node;
}

export function ViewportFixedPortal({ children }) {
  if (typeof document === 'undefined') return children;
  return createPortal(children, document.body);
}

export default ViewportModalPortal;
