import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';

export const GameFullscreenContext = createContext({
  isFullscreen: false,
  isNative: false,
  portalTarget: null,
  toggleFullscreen: () => {},
  enterFullscreen: () => {},
  exitFullscreen: () => {}
});

export function useActiveGameFullscreen() {
  return useContext(GameFullscreenContext);
}

export function getNativeFullscreenElement() {
  if (typeof document === 'undefined') return null;
  return (
    document.fullscreenElement ||
    document.webkitFullscreenElement ||
    document.mozFullScreenElement ||
    document.msFullscreenElement ||
    null
  );
}

/**
 * Always returns a portal container guaranteed to sit INSIDE the browser's Top Layer
 * when Native Fullscreen is active, or document.body otherwise.
 */
export function getFullscreenPortalContainer() {
  if (typeof document === 'undefined') return null;
  return getNativeFullscreenElement() || document.body;
}

async function requestNativeFullscreen(el) {
  if (!el) return false;
  const fn =
    el.requestFullscreen ||
    el.webkitRequestFullscreen ||
    el.mozRequestFullScreen ||
    el.msRequestFullscreen;
  if (typeof fn !== 'function') return false;
  try {
    const res = fn.call(el);
    if (res && typeof res.then === 'function') await res;
    return Boolean(getNativeFullscreenElement());
  } catch {
    return false;
  }
}

async function exitNativeFullscreen() {
  if (typeof document === 'undefined') return;
  const fn =
    document.exitFullscreen ||
    document.webkitExitFullscreen ||
    document.mozCancelFullScreen ||
    document.msExitFullscreen;
  if (typeof fn !== 'function') return;
  try {
    if (getNativeFullscreenElement()) {
      const res = fn.call(document);
      if (res && typeof res.then === 'function') await res;
    }
  } catch {}
}

/**
 * Universal Cross-Device Game Fullscreen Hook (Desktop, Laptop, Tablet, Android & iPhone iOS Safari/PWA).
 * Uses native Fullscreen API on document.documentElement (NOT a nested div!) so ALL createPortal(..., document.body)
 * modals — Dino Runner quiz gates, Monopoly challenges, AI Copilot, Dictionary, alerts — stay INSIDE the Top Layer
 * and remain 100% visible & interactive in fullscreen! Also applies 100vw × 100dvh safe-area CSS fullscreen everywhere
 * (essential on iPhone Safari where div/element fullscreen API is unsupported).
 */
export function useGameFullscreen(containerRef, { active = true } = {}) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isNative, setIsNative] = useState(false);
  const [portalTarget, setPortalTarget] = useState(null);

  const exitFullscreen = useCallback(() => {
    setIsFullscreen(false);
    setIsNative(false);
    setPortalTarget(null);
    exitNativeFullscreen();
  }, []);

  const enterFullscreen = useCallback(async () => {
    setIsFullscreen(true);
    // Request fullscreen on documentElement so document.body portals (quiz modals!) stay visible inside #top-layer!
    const rootEl = typeof document !== 'undefined' ? document.documentElement : containerRef?.current;
    const ok = await requestNativeFullscreen(rootEl);
    setIsNative(ok);
    setPortalTarget(getFullscreenPortalContainer());
  }, [containerRef]);

  const toggleFullscreen = useCallback(() => {
    if (isFullscreen) exitFullscreen();
    else enterFullscreen();
  }, [isFullscreen, enterFullscreen, exitFullscreen]);

  // Sync DOM global flag (scroll lock + hide outer floating chrome)
  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    if (isFullscreen) {
      document.documentElement.dataset.gameFullscreen = 'true';
      setPortalTarget(getFullscreenPortalContainer());
    } else {
      delete document.documentElement.dataset.gameFullscreen;
      setPortalTarget(null);
    }
    return () => {
      delete document.documentElement.dataset.gameFullscreen;
    };
  }, [isFullscreen]);

  // Sync when user exits native fullscreen via browser Esc / OS swipe gesture
  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const onFsChange = () => {
      const fsEl = getNativeFullscreenElement();
      setPortalTarget(fsEl || document.body);
      if (!fsEl && isNative) {
        setIsNative(false);
        setIsFullscreen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && isFullscreen) {
        exitFullscreen();
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('webkitfullscreenchange', onFsChange);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      document.removeEventListener('webkitfullscreenchange', onFsChange);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isFullscreen, isNative, exitFullscreen]);

  // Auto-exit when the game closes / unmounts so user is never trapped in fullscreen
  useEffect(() => {
    if (!active && isFullscreen) {
      exitFullscreen();
    }
  }, [active, isFullscreen, exitFullscreen]);

  useEffect(() => {
    return () => {
      if (typeof document !== 'undefined') {
        delete document.documentElement.dataset.gameFullscreen;
      }
      exitNativeFullscreen();
    };
  }, []);

  return useMemo(
    () => ({ isFullscreen, isNative, portalTarget, toggleFullscreen, enterFullscreen, exitFullscreen }),
    [isFullscreen, isNative, portalTarget, toggleFullscreen, enterFullscreen, exitFullscreen]
  );
}
