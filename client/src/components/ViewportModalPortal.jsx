import React, { useEffect } from 'react';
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

/**
 * ViewportModalPortal — Locks ANY modal dead-center in the visible viewport (`document.body`),
 * immune to ancestor transforms, scroll offsets, Header overlap, or mobile safe-area clipping.
 */
export function ViewportModalPortal({
  children,
  onClose,
  closeOnBackdrop = true,
  closeOnEsc = true,
  lockScroll = true,
  zIndexClass = 'z-[999920]',
  backdropClassName = 'bg-slate-950/85 backdrop-blur-md',
  paddingClassName = 'p-3 sm:p-5',
  className = '',
  role = 'dialog',
  ariaModal = true,
}) {
  useEffect(() => {
    if (!lockScroll) return undefined;
    lockBodyScroll();
    return () => unlockBodyScroll();
  }, [lockScroll]);

  useEffect(() => {
    if (!closeOnEsc || typeof onClose !== 'function') return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [closeOnEsc, onClose]);

  const handleBackdropClick = (e) => {
    if (closeOnBackdrop && typeof onClose === 'function' && e.target === e.currentTarget) {
      onClose();
    }
  };

  const node = (
    <div
      role={role}
      aria-modal={ariaModal ? 'true' : undefined}
      data-viewport-modal="true"
      onClick={handleBackdropClick}
      className={`viewport-modal-backdrop fixed inset-0 w-screen h-[100dvh] flex items-center justify-center overflow-hidden pt-[max(env(safe-area-inset-top,0px),12px)] pb-[max(env(safe-area-inset-bottom,0px),12px)] ${paddingClassName} ${zIndexClass} ${backdropClassName} animate-fadeIn ${className}`}
    >
      {children}
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(node, document.body) : node;
}

/**
 * ViewportFixedPortal — Mounts fixed overlays (confetti canvas, floating emotes, banners, toasts)
 * directly on `document.body` so they never get trapped or clipped by scrolling containers.
 */
export function ViewportFixedPortal({ children }) {
  if (typeof document === 'undefined') return children;
  return createPortal(children, document.body);
}

export default ViewportModalPortal;
