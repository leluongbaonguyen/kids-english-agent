import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  DEFAULT_KAWAII_BACKDROP_ID,
  KAWAII_BACKDROP_CATEGORIES,
  KAWAII_BACKDROPS_CATALOG,
  KAWAII_BACKDROP_IDS,
  resolveKawaiiBackdrop
} from '../client/src/constants/kawaiiBackdropsCatalog.js';
import { getSavedUiTheme, applyUiTheme, toggleUiTheme, UI_THEMES } from '../client/src/services/themeEngine.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

function hexLuminance(hex) {
  const clean = String(hex || '').replace('#', '');
  assert.equal(clean.length, 6, `Expected 6-digit hex color, got ${hex}`);
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

test('KAWAII_BACKDROPS_CATALOG exports exactly 20 unique, dark-calibrated, bespoke art-scene backdrops', () => {
  assert.equal(KAWAII_BACKDROPS_CATALOG.length, 20, 'Must provide exactly 20 kawaii dark backdrops');
  assert.equal(KAWAII_BACKDROP_IDS.length, 20);
  assert.equal(new Set(KAWAII_BACKDROP_IDS).size, 20, 'Every backdrop id must be unique');

  const artScenes = new Set();
  const byCategory = {};

  for (let i = 0; i < KAWAII_BACKDROPS_CATALOG.length; i += 1) {
    const item = KAWAII_BACKDROPS_CATALOG[i];
    assert.equal(item.number, i + 1, `Backdrop #${i + 1} must have sequential number`);
    assert.ok(item.id && item.name && item.subtitle && item.description && item.icon);
    assert.ok(item.meshBg.includes('radial-gradient') && item.meshBg.includes('linear-gradient'));
    assert.equal(item.swatches.length, 3, `${item.id} must provide 3 preview swatches`);
    assert.ok(hexLuminance(item.baseColor) < 0.14, `${item.id} baseColor ${item.baseColor} must stay dark velvet for crisp contrast`);
    assert.ok(hexLuminance(item.themeColor) < 0.14, `${item.id} themeColor ${item.themeColor} must stay dark`);
    assert.ok(item.palette && item.palette.frontTop && item.palette.frontBot && item.palette.haloLeft && item.palette.haloRight);
    assert.equal(resolveKawaiiBackdrop(item.id).id, item.id);
    artScenes.add(item.artScene);
    byCategory[item.category] = (byCategory[item.category] || 0) + 1;
  }

  assert.equal(artScenes.size, 20, 'All 20 backdrops must have 20 distinct bespoke artScene illustrations');
  assert.deepEqual(byCategory, { cosmos: 5, nature: 5, sweets: 5, wonder: 5 }, '4 categories must be balanced 5×4 = 20');
  assert.equal(KAWAII_BACKDROP_CATEGORIES.length, 5, 'Should expose All + 4 category filters');
  assert.equal(resolveKawaiiBackdrop('nonexistent_id').id, DEFAULT_KAWAII_BACKDROP_ID);
  assert.equal(resolveKawaiiBackdrop('').id, DEFAULT_KAWAII_BACKDROP_ID);
});

test('Light/Daylight theme is completely removed across client themeEngine, CSS, and navigation chrome', async () => {
  assert.equal(UI_THEMES.daylight, undefined);
  assert.equal(getSavedUiTheme(), 'cosmic');
  assert.equal(applyUiTheme('daylight', false), 'cosmic');
  assert.equal(toggleUiTheme(), 'cosmic');

  for (const rel of [
    'client/src/index.css',
    'client/src/components/Header.jsx',
    'client/src/components/SystemVerticalSidebar.jsx',
    'client/src/components/AppLauncherDrawer.jsx',
    'client/src/components/GlobalCommandPalette.jsx',
    'client/src/App.jsx'
  ]) {
    const src = await readFile(path.join(rootDir, rel), 'utf8');
    assert.equal(/data-theme="daylight"|uiTheme === 'daylight'|Nền Sáng|Daylight Paper|toggleUiTheme/i.test(src), false, `${rel} must not contain removed Daylight light theme UI or rules`);
  }
});

test('KawaiiStaticBackdrop, AdminBackdropStudioPanel, Worker DO & Express backend wire all 20 backdrops cleanly', async () => {
  const [backdropSrc, studioSrc, adminSrc, workerSrc, storeSrc, serverSrc, liveCfgSrc] = await Promise.all([
    readFile(path.join(rootDir, 'client/src/components/KawaiiStaticBackdrop.jsx'), 'utf8'),
    readFile(path.join(rootDir, 'client/src/components/AdminBackdropStudioPanel.jsx'), 'utf8'),
    readFile(path.join(rootDir, 'client/src/components/AdminDashboardView.jsx'), 'utf8'),
    readFile(path.join(rootDir, 'worker/systemAdminDO.js'), 'utf8'),
    readFile(path.join(rootDir, 'server/src/store.js'), 'utf8'),
    readFile(path.join(rootDir, 'server/src/index.js'), 'utf8'),
    readFile(path.join(rootDir, 'client/src/services/liveSystemConfig.js'), 'utf8')
  ]);

  // Static zero-lag guarantee
  assert.ok(backdropSrc.includes('export const KawaiiStaticBackdrop = memo('));
  assert.ok(backdropSrc.includes('export const KawaiiBackdropMiniPreview = memo('));
  assert.ok(
    !/<canvas|requestAnimationFrame|setInterval|setTimeout|useEffect|@keyframes/i.test(backdropSrc),
    'KawaiiStaticBackdrop must stay 100% static (0% CPU, 0 animations, 0 canvas)'
  );

  // Every single bespoke artScene is implemented in KawaiiStaticBackdrop.jsx
  for (const item of KAWAII_BACKDROPS_CATALOG) {
    assert.ok(backdropSrc.includes(`case '${item.artScene}':`), `KawaiiStaticBackdrop must render bespoke artScene "${item.artScene}"`);
    assert.ok(workerSrc.includes(`'${item.id}'`), `worker/systemAdminDO.js must allow backdrop id "${item.id}"`);
    assert.ok(storeSrc.includes(`'${item.id}'`), `server/src/store.js must allow backdrop id "${item.id}"`);
  }

  // Admin Studio + live wiring checks
  const appSrc = await readFile(path.join(rootDir, 'client/src/App.jsx'), 'utf8');
  assert.equal(/<KawaiiStaticBackdrop\s+variant="(?:studio|admin)"\s*\/>/.test(appSrc), false, 'Every KawaiiStaticBackdrop in App.jsx must receive dynamic backdropId');
  assert.ok(studioSrc.includes('data-admin-backdrop-studio="true"') && studioSrc.includes('KawaiiBackdropMiniPreview'));
  assert.ok(adminSrc.includes("key: 'backdrops'") && adminSrc.includes('<AdminBackdropStudioPanel'));
  assert.ok(workerSrc.includes("kawaiiBackdropId: 'cosmic_velvet_dream'"));
  assert.ok(storeSrc.includes("kawaiiBackdropId: 'cosmic_velvet_dream'"));
  assert.ok(serverSrc.includes('kawaiiBackdropId:'));
  assert.ok(liveCfgSrc.includes('kawaiiBackdropId:'));
});
