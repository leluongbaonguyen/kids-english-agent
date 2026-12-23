import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';

export const GameFullscreenContext = createContext({
  isFullscreen: false,
  isNative: false,
  toggleFullscreen: () => {},
  enterFullscreen: () => {},
  exitFullscreen: () => {}
});

export function useActiveGameFullscreen() {
  return useContext(GameFullscreenContext);
}

function getNativeFullscreenElement() {
  if (typeof document === 'undefined') return null;
  return (
    document.fullscreenElement ||
    document.webkitFullscreenElement ||
    document.mozFullScreenElement ||
    document.msFullscreenElement ||
    null
  );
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
 * Uses native Fullscreen API when supported, AND seamlessly applies a 100vw × 100dvh safe-area CSS
 * immersive fullscreen layer everywhere (essential on iPhone Safari where div fullscreen API is unavailable).
 */
export function useGameFullscreen(containerRef, { active = true } = {}) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isNative, setIsNative] = useState(false);

  const exitFullscreen = useCallback(() => {
    setIsFullscreen(false);
    setIsNative(false);
    exitNativeFullscreen();
  }, []);

  const enterFullscreen = useCallback(async () => {
    setIsFullscreen(true);
    const el = containerRef?.current || document.documentElement;
    const ok = await requestNativeFullscreen(el);
    setIsNative(ok);
  }, [containerRef]);

  const toggleFullscreen = useCallback(() => {
    if (isFullscreen) exitFullscreen();
    else enterFullscreen();
  }, [isFullscreen, enterFullscreen, exitFullscreen]);

  // Sync DOM global flag (scroll lock + hide outer floating chrome) & Escape key exit
  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    if (isFullscreen) {
      document.documentElement.dataset.gameFullscreen = 'true';
    } else {
      delete document.documentElement.dataset.gameFullscreen;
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
    () => ({ isFullscreen, isNative, toggleFullscreen, enterFullscreen, exitFullscreen }),
    [isFullscreen, isNative, toggleFullscreen, enterFullscreen, exitFullscreen]
  );
}
