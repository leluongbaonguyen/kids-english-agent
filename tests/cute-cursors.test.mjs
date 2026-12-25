import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  CUTE_CURSORS_CATALOG,
  CUTE_CURSOR_CATEGORIES,
  DEFAULT_CUTE_CURSOR_CONFIG,
  DEFAULT_CUTE_CURSOR_ID,
  VALID_CUTE_CURSOR_IDS,
  buildCuteCursorDataUri,
  getCuteCursorSvgMarkup,
  getScaledHotspot,
  resolveCuteCursor,
  sanitizeCuteCursorConfig
} from '../client/src/constants/cuteCursorsCatalog.js';
import { resolveEffectiveCursorState } from '../client/src/services/cuteCursorEngine.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

test('Cute Cursors Catalog defines exact 30 unique crisp vector cursors across 6 themed categories (5 each)', () => {
  assert.equal(CUTE_CURSORS_CATALOG.length, 30, `Expected exactly 30 cursors, got ${CUTE_CURSORS_CATALOG.length}`);
  assert.equal(VALID_CUTE_CURSOR_IDS.size, 30, 'All 30 cursor IDs must be unique');

  const categoryCounts = new Map();
  const seenNumbers = new Set();

  for (const cursor of CUTE_CURSORS_CATALOG) {
    assert.ok(cursor.id && cursor.name && cursor.englishName && cursor.description && cursor.emoji, `Incomplete cursor metadata: ${cursor.id}`);
    assert.ok(cursor.number >= 1 && cursor.number <= 30 && !seenNumbers.has(cursor.number), `Duplicate or out-of-range number on ${cursor.id}`);
    seenNumbers.add(cursor.number);
    assert.ok(Array.isArray(cursor.hotspot) && cursor.hotspot.length === 2, `Missing hotspot on ${cursor.id}`);
    assert.ok(Array.isArray(cursor.particles) && cursor.particles.length === 3, `Cursor ${cursor.id} must have 3 themed particles`);
    categoryCounts.set(cursor.category, (categoryCounts.get(cursor.category) || 0) + 1);

    // Every cursor must generate valid inline SVG & distinct default vs pointer hover poses
    const svgDef = getCuteCursorSvgMarkup(cursor, { mode: 'default', size: 32 });
    const svgPtr = getCuteCursorSvgMarkup(cursor, { mode: 'pointer', size: 32 });
    assert.ok(svgDef.startsWith('<svg ') && svgDef.endsWith('</svg>'), `Invalid default SVG for ${cursor.id}`);
    assert.ok(svgPtr.startsWith('<svg ') && svgPtr.endsWith('</svg>'), `Invalid pointer SVG for ${cursor.id}`);
    assert.notEqual(svgDef, svgPtr, `Cursor ${cursor.id} must have a distinct hover pointer pose`);

    const uriSm = buildCuteCursorDataUri(cursor, { mode: 'default', size: 28 });
    const uriLg = buildCuteCursorDataUri(cursor, { mode: 'pointer', size: 40 });
    assert.ok(uriSm.startsWith('data:image/svg+xml,'), `Bad data URI for ${cursor.id}`);
    assert.ok(uriLg.startsWith('data:image/svg+xml,'), `Bad pointer data URI for ${cursor.id}`);

    const [hx, hy] = getScaledHotspot(cursor, 40);
    assert.ok(hx >= 0 && hx < 40 && hy >= 0 && hy < 40, `Scaled hotspot out of bounds on ${cursor.id}`);
  }

  // Exact 6 categories × 5 cursors = 30
  const nonAllCats = CUTE_CURSOR_CATEGORIES.filter((c) => c.id !== 'all');
  assert.equal(nonAllCats.length, 6);
  for (const cat of nonAllCats) {
    assert.equal(categoryCounts.get(cat.id), 5, `Category ${cat.id} must have exactly 5 cursors`);
  }

  assert.equal(resolveCuteCursor('non_existent_id').id, DEFAULT_CUTE_CURSOR_ID);
});

test('Cute Cursor Admin Policy Governance (master toggle, force lock, per-cursor disable, role defaults & live preview)', () => {
  // 1. Sanitization guards against invalid IDs & never allows disabling the default cursor
  const sanitized = sanitizeCuteCursorConfig({
    defaultCursorId: 'kitty_mochi',
    size: 'invalid_size',
    trailDensity: 'bogus',
    disabledCursorIds: ['kitty_mochi', 'boba_milk_tea', 'does_not_exist'],
    roleDefaultCursors: { student: 'corgi_chubby', parent: 'invalid', admin: 'royal_crown' }
  });
  assert.equal(sanitized.defaultCursorId, 'kitty_mochi');
  assert.equal(sanitized.size, 'md');
  assert.equal(sanitized.trailDensity, 'soft');
  assert.ok(!sanitized.disabledCursorIds.includes('kitty_mochi'), 'Default cursor must never be disabled');
  assert.ok(sanitized.disabledCursorIds.includes('boba_milk_tea'));
  assert.equal(sanitized.roleDefaultCursors.student, 'corgi_chubby');
  assert.equal(sanitized.roleDefaultCursors.parent, 'sakura_blossom');
  assert.equal(sanitized.roleDefaultCursors.admin, 'royal_crown');

  // 2. Master OFF disables custom cursors globally
  const disabledState = resolveEffectiveCursorState({
    adminConfig: { ...DEFAULT_CUTE_CURSOR_CONFIG, enabled: false },
    userPref: { cursorId: 'kitty_mochi', enabled: true },
    role: 'student'
  });
  assert.equal(disabledState.active, false);
  assert.equal(disabledState.trailEnabled, false);

  // 3. Force Global Cursor locks everyone to Admin's event cursor (e.g. Noel Reindeer)
  const forcedState = resolveEffectiveCursorState({
    adminConfig: { ...DEFAULT_CUTE_CURSOR_CONFIG, defaultCursorId: 'reindeer_noel', forceGlobalCursor: true },
    userPref: { cursorId: 'kitty_mochi', enabled: true },
    role: 'student'
  });
  assert.equal(forcedState.active, true);
  assert.equal(forcedState.cursor.id, 'reindeer_noel');
  assert.equal(forcedState.canUserCustomize, false);
  assert.equal(forcedState.isLockedByAdmin, true);

  // 4. Hidden cursor in disabledCursorIds cannot be activated by user
  const hiddenFallback = resolveEffectiveCursorState({
    adminConfig: { ...DEFAULT_CUTE_CURSOR_CONFIG, disabledCursorIds: ['boba_milk_tea'] },
    userPref: { cursorId: 'boba_milk_tea', enabled: true },
    role: 'student'
  });
  assert.equal(hiddenFallback.cursor.id, 'unicorn_rainbow');

  // 5. Role-specific default cursors work cleanly when user hasn't picked custom one
  const parentState = resolveEffectiveCursorState({
    adminConfig: DEFAULT_CUTE_CURSOR_CONFIG,
    userPref: { cursorId: '', enabled: true },
    role: 'parent'
  });
  assert.equal(parentState.cursor.id, 'sakura_blossom');

  // 6. Admin panel opt-out respects applyOnAdminPanel: false, while live preview overrides cleanly
  const adminOff = resolveEffectiveCursorState({
    adminConfig: { ...DEFAULT_CUTE_CURSOR_CONFIG, applyOnAdminPanel: false },
    role: 'admin',
    isAdminView: true
  });
  assert.equal(adminOff.active, false);

  const adminPreview = resolveEffectiveCursorState({
    adminConfig: { ...DEFAULT_CUTE_CURSOR_CONFIG, applyOnAdminPanel: false },
    role: 'admin',
    isAdminView: true,
    previewCursorId: 'baby_dragon'
  });
  assert.equal(adminPreview.active, true);
  assert.equal(adminPreview.isPreview, true);
  assert.equal(adminPreview.cursor.id, 'baby_dragon');
});

test('Full-system 30 Cute Cursors wiring across Worker DO, Express Store, Admin Studio, Header & App', async () => {
  const [workerSrc, storeSrc, liveCfgSrc, appSrc, headerSrc, adminSrc, backdropStudioSrc, studioSrc, pickerSrc, layerSrc, viteSrc] = await Promise.all([
    readFile(path.join(rootDir, 'worker/systemAdminDO.js'), 'utf8'),
    readFile(path.join(rootDir, 'server/src/store.js'), 'utf8'),
    readFile(path.join(rootDir, 'client/src/services/liveSystemConfig.js'), 'utf8'),
    readFile(path.join(rootDir, 'client/src/App.jsx'), 'utf8'),
    readFile(path.join(rootDir, 'client/src/components/Header.jsx'), 'utf8'),
    readFile(path.join(rootDir, 'client/src/components/AdminDashboardView.jsx'), 'utf8'),
    readFile(path.join(rootDir, 'client/src/components/AdminBackdropStudioPanel.jsx'), 'utf8'),
    readFile(path.join(rootDir, 'client/src/components/AdminCursorStudioPanel.jsx'), 'utf8'),
    readFile(path.join(rootDir, 'client/src/components/CuteCursorPickerModal.jsx'), 'utf8'),
    readFile(path.join(rootDir, 'client/src/components/CuteCursorLayer.jsx'), 'utf8'),
    readFile(path.join(rootDir, 'client/vite.config.js'), 'utf8')
  ]);

  // Every single one of the 30 cursor IDs must be whitelisted in Cloudflare Worker Durable Object
  for (const c of CUTE_CURSORS_CATALOG) {
    assert.ok(workerSrc.includes(`'${c.id}'`), `Worker VALID_CUTE_CURSOR_IDS missing cursor ID: ${c.id}`);
  }
  assert.ok(workerSrc.includes('sanitizeCuteCursorConfigServer'), 'Worker DO must sanitize cuteCursorConfig');
  assert.ok(storeSrc.includes('cuteCursorConfig'), 'Express store must support cuteCursorConfig parity');
  assert.ok(liveCfgSrc.includes('sanitizeCuteCursorConfig'), 'liveSystemConfig must sanitize cuteCursorConfig');
  assert.ok(appSrc.includes('<CuteCursorLayer') && appSrc.includes('<CuteCursorPickerModal'), 'App.jsx must mount CuteCursorLayer & CuteCursorPickerModal');
  assert.ok(headerSrc.includes('data-header-cursor-picker-btn="true"') && headerSrc.includes('openCuteCursorPicker'), 'Header must expose 1-click user cursor picker');
  assert.ok(adminSrc.includes('onPublishCursorConfig') && adminSrc.includes('30 Con Trỏ'), 'AdminDashboardView must wire live 30 Cute Cursors publishing');
  assert.ok(backdropStudioSrc.includes('data-admin-cursor-studio-tab="true"') && backdropStudioSrc.includes('<AdminCursorStudioPanel'), 'AdminBackdropStudioPanel must embed 30 Con Trỏ Cute studio tab cleanly');
  assert.ok(studioSrc.includes('data-admin-cursor-studio="true"') && studioSrc.includes('roleDefaultCursors') && studioSrc.includes('forceGlobalCursor'), 'AdminCursorStudioPanel must expose full policy, role & per-cursor controls');
  assert.ok(pickerSrc.includes('data-cute-cursor-picker="true"'), 'CuteCursorPickerModal must be cleanly wired');
  assert.ok(layerSrc.includes('data-cute-cursor-layer="true"') && layerSrc.includes('prefers-reduced-motion'), 'CuteCursorLayer must guard touch/reduced-motion');
  assert.ok(viteSrc.includes('cuteCursorsCatalog') && viteSrc.includes('cuteCursorEngine'), 'Vite config must isolate cursor assets in theme-studio chunk');
});
