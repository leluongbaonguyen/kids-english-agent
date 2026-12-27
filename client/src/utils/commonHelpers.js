/**
 * commonHelpers.js — Canonical Shared Lightweight Helpers
 * Eliminates duplicated utility snippets across services & components.
 */

export function hasWindow() {
  return typeof window !== 'undefined';
}

export function clamp(val, min, max) {
  const n = Number(val);
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, n));
}

export function normalizeViText(str = '') {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .trim();
}
