import { lazy } from 'react';

const RELOAD_GUARD_KEY = 'kids_chunk_reload_ts_v1';
const RELOAD_COOLDOWN_MS = 12000;
export const APP_RELOADING_EVENT = 'kids-app-reloading';

export function isChunkLoadError(err) {
  const msg = String(err?.message || err || '').toLowerCase();
  return (
    msg.includes('failed to fetch dynamically imported module') ||
    msg.includes('importing a module script failed') ||
    msg.includes('error loading dynamically imported module') ||
    msg.includes('loading chunk') ||
    msg.includes('loading css chunk') ||
    msg.includes('expected a javascript module') ||
    msg.includes('mime type')
  );
}

/**
 * Safely cache-busts the HTML shell while preserving exact `#/route` hash & localStorage/Vault state.
 * Emits APP_RELOADING_EVENT so the app shows ONLY a sleek Loading screen (never kicks out to Intro).
 * Guarded by a 12-second session cooldown so true offline loss never loops.
 */
export function safeReloadForNewVersion(reason = 'chunk_mismatch') {
  if (typeof window === 'undefined') return false;
  try {
    const now = Date.now();
    const last = Number(window.sessionStorage.getItem(RELOAD_GUARD_KEY) || '0');
    if (last && now - last < RELOAD_COOLDOWN_MS) {
      return false;
    }
    window.sessionStorage.setItem(RELOAD_GUARD_KEY, String(now));
    try {
      window.dispatchEvent(new CustomEvent(APP_RELOADING_EVENT, { detail: { reason, at: now } }));
    } catch {}
    const url = new URL(window.location.href);
    url.searchParams.set('_v', String(now));
    console.info(`[lazyWithRetry] Reloading app to sync new deployed chunks (${reason})`);
    setTimeout(() => {
      try {
        window.location.replace(`${url.pathname}${url.search}${url.hash}`);
      } catch {
        window.location.reload();
      }
    }, 90);
    return true;
  } catch {
    try {
      window.location.reload();
      return true;
    } catch {
      return false;
    }
  }
}

/**
 * Drop-in replacement for React.lazy that retries transient failures once,
 * and seamlessly recovers from stale deployed chunk hashes without showing a broken screen.
 */
export function lazyWithRetry(importFn) {
  return lazy(async () => {
    try {
      return await importFn();
    } catch (firstErr) {
      await new Promise((r) => setTimeout(r, 280));
      try {
        return await importFn();
      } catch (secondErr) {
        if (isChunkLoadError(secondErr) && safeReloadForNewVersion('lazyWithRetry')) {
          return new Promise(() => {});
        }
        throw secondErr;
      }
    }
  });
}

export function installVitePreloadErrorGuard() {
  if (typeof window === 'undefined') return;
  // Clean cache-busting query string from URL bar once fresh version has booted
  try {
    const url = new URL(window.location.href);
    if (url.searchParams.has('_v')) {
      url.searchParams.delete('_v');
      window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
    }
  } catch {}

  window.addEventListener('vite:preloadError', (event) => {
    event.preventDefault();
    safeReloadForNewVersion('vite_preloadError');
  });
}
