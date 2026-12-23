/**
 * systemFoldEngine.js — Persistent System-Wide Collapsible / Foldable Layout Engine (V22.0)
 *
 * Powers 1-tap folding & expanding across EVERY section and page of Kids Academy Pro:
 * - Individual section collapse persistence per account (`kids_system_fold_state_v1`)
 * - Scope-wide & Global "Thu Gọn Tất Cả / Mở Rộng Tất Cả" instant broadcast
 * - Global Compact Fold Mode (`html[data-system-fold="compact"]`) for ultra-clean focus
 */

export const SYSTEM_FOLD_STORAGE_KEY = 'kids_system_fold_state_v1';
export const SYSTEM_FOLD_UPDATED_EVENT = 'kids-system-fold-updated';
export const SYSTEM_FOLD_BULK_EVENT = 'kids-system-fold-bulk';

function readRawState() {
  if (typeof window === 'undefined') {
    return { sections: {}, globalCompact: false };
  }
  try {
    const raw = window.localStorage.getItem(SYSTEM_FOLD_STORAGE_KEY);
    if (!raw) return { sections: {}, globalCompact: false };
    const parsed = JSON.parse(raw);
    return {
      sections: parsed?.sections && typeof parsed.sections === 'object' ? { ...parsed.sections } : {},
      globalCompact: Boolean(parsed?.globalCompact)
    };
  } catch {
    return { sections: {}, globalCompact: false };
  }
}

function writeRawState(next) {
  if (typeof window === 'undefined') return next;
  const safe = {
    sections: next?.sections && typeof next.sections === 'object' ? next.sections : {},
    globalCompact: Boolean(next?.globalCompact)
  };
  try {
    window.localStorage.setItem(SYSTEM_FOLD_STORAGE_KEY, JSON.stringify(safe));
  } catch {}
  try {
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.systemFold = safe.globalCompact ? 'compact' : 'full';
    }
  } catch {}
  try {
    window.dispatchEvent(new CustomEvent(SYSTEM_FOLD_UPDATED_EVENT, { detail: safe }));
  } catch {}
  return safe;
}

export function applySystemFoldDomAttribute() {
  const st = readRawState();
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.systemFold = st.globalCompact ? 'compact' : 'full';
  }
  return st;
}

export function getSystemFoldSnapshot() {
  return readRawState();
}

export function getSectionFolded(sectionId, defaultFolded = false) {
  if (!sectionId) return Boolean(defaultFolded);
  const st = readRawState();
  if (Object.prototype.hasOwnProperty.call(st.sections, sectionId)) {
    return Boolean(st.sections[sectionId]);
  }
  return Boolean(defaultFolded);
}

export function setSectionFolded(sectionId, folded) {
  if (!sectionId) return readRawState();
  const st = readRawState();
  return writeRawState({
    ...st,
    sections: {
      ...st.sections,
      [sectionId]: Boolean(folded)
    }
  });
}

export function toggleSectionFolded(sectionId, defaultFolded = false) {
  const cur = getSectionFolded(sectionId, defaultFolded);
  return setSectionFolded(sectionId, !cur);
}

export function getGlobalCompactFold() {
  return readRawState().globalCompact;
}

export function setGlobalCompactFold(compact) {
  const st = readRawState();
  const next = writeRawState({ ...st, globalCompact: Boolean(compact) });
  // Broadcast bulk fold/expand across all mounted FoldableSection components on the current view
  broadcastBulkFold('*', Boolean(compact));
  return next;
}

export function toggleGlobalCompactFold() {
  const nextCompact = !getGlobalCompactFold();
  return setGlobalCompactFold(nextCompact);
}

/**
 * Broadcasts bulk fold/expand to all mounted FoldableSection blocks matching `scope` (or '*' for ALL).
 */
export function broadcastBulkFold(scope = '*', folded = true, sectionIds = []) {
  if (typeof window === 'undefined') return;
  if (Array.isArray(sectionIds) && sectionIds.length > 0) {
    const st = readRawState();
    const nextSections = { ...st.sections };
    for (const id of sectionIds) {
      if (id) nextSections[id] = Boolean(folded);
    }
    writeRawState({ ...st, sections: nextSections });
  }
  try {
    window.dispatchEvent(
      new CustomEvent(SYSTEM_FOLD_BULK_EVENT, {
        detail: { scope: String(scope || '*'), folded: Boolean(folded), ts: Date.now() }
      })
    );
  } catch {}
}

export function subscribeSystemFold(listener) {
  if (typeof window === 'undefined' || typeof listener !== 'function') return () => {};
  const handler = (ev) => listener(ev?.detail || readRawState());
  window.addEventListener(SYSTEM_FOLD_UPDATED_EVENT, handler);
  return () => window.removeEventListener(SYSTEM_FOLD_UPDATED_EVENT, handler);
}
