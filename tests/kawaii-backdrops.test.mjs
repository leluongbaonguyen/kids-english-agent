import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  DEFAULT_KAWAII_BACKDROP_ID,
  KAWAII_BACKDROP_CATEGORIES,
  KAWAII_BACKDROPS_CATALOG,
  KAWAII_BACKDROPS_DARK_CATALOG,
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

test('KAWAII_BACKDROPS_CATALOG exports exactly 20 unique, eye-comfort soft daylight pastel backdrops', () => {
  assert.equal(KAWAII_BACKDROPS_CATALOG.length, 20, 'Must provide exactly 20 soft daylight backdrops');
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
    const baseLum = hexLuminance(item.baseColor);
    const themeLum = hexLuminance(item.themeColor);
    assert.ok(baseLum >= 0.84 && baseLum <= 0.98, `${item.id} baseColor ${item.baseColor} (L=${baseLum.toFixed(3)}) must stay in soft anti-glare daylight range [0.84..0.98]`);
    assert.ok(themeLum >= 0.84 && themeLum <= 0.98, `${item.id} themeColor ${item.themeColor} must stay soft anti-glare daylight`);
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

test('Dual-Mode themeEngine & toggle support Cosmic Dark default (20 dark) and Soft Daylight Pearl (20 light)', async () => {
  assert.ok(UI_THEMES.daylight && UI_THEMES.cosmic, 'Both Soft Daylight Pearl and Cosmic Dark themes must be registered');
  assert.equal(getSavedUiTheme(), 'cosmic');
  assert.equal(applyUiTheme('cosmic', false), 'cosmic');
  assert.equal(applyUiTheme('daylight', false), 'daylight');
  assert.equal(toggleUiTheme(), 'daylight');

  // Verify all 20 restored Cosmic Dark backdrops stay authentic dark velvet (luminance < 0.14)
  assert.equal(KAWAII_BACKDROPS_DARK_CATALOG.length, 20, 'Must preserve all 20 original Cosmic Dark backdrops');
  for (const darkItem of KAWAII_BACKDROPS_DARK_CATALOG) {
    const lum = hexLuminance(darkItem.baseColor);
    assert.ok(lum < 0.14, `Cosmic dark backdrop ${darkItem.id} (${darkItem.baseColor}, L=${lum.toFixed(3)}) must stay true dark velvet`);
    assert.equal(resolveKawaiiBackdrop(darkItem.id, 'cosmic').baseColor, darkItem.baseColor);
  }

  const [htmlSrc, indexCss, daylightCss, appSrc, headerSrc, introSrc, authSrc, adminLoginSrc] = await Promise.all([
    readFile(path.join(rootDir, 'client/index.html'), 'utf8'),
    readFile(path.join(rootDir, 'client/src/index.css'), 'utf8'),
    readFile(path.join(rootDir, 'client/src/styles/softDaylightLayout.css'), 'utf8'),
    readFile(path.join(rootDir, 'client/src/App.jsx'), 'utf8'),
    readFile(path.join(rootDir, 'client/src/components/Header.jsx'), 'utf8'),
    readFile(path.join(rootDir, 'client/src/components/LandingIntroHero.jsx'), 'utf8'),
    readFile(path.join(rootDir, 'client/src/components/AuthGateScreen.jsx'), 'utf8'),
    readFile(path.join(rootDir, 'client/src/components/AdminLoginPage.jsx'), 'utf8')
  ]);
  assert.ok(htmlSrc.includes('data-theme="cosmic"') && htmlSrc.includes('kids_ui_theme_v41'), 'index.html must default to cosmic dark and hydrate saved theme before paint');
  assert.ok(indexCss.includes('@import "./styles/softDaylightLayout.css";') && indexCss.includes('#0b071c'), 'index.css must retain cosmic dark base & load softDaylightLayout.css');
  assert.ok(daylightCss.includes('html[data-theme="daylight"]') && !daylightCss.includes(':root,\nhtml[data-theme="daylight"]'), 'softDaylightLayout.css must scope strictly to html[data-theme="daylight"]');
  assert.ok(appSrc.includes('applyUiTheme(getSavedUiTheme(), false)'), 'App.jsx must initialize saved dual-mode theme');
  assert.ok(headerSrc.includes('<ThemeModeToggle'), 'Header must include 1-click theme toggle');
  assert.ok(introSrc.includes('<ThemeModeToggle'), 'LandingIntroHero must include 1-click theme toggle');
  assert.ok(authSrc.includes('<ThemeModeToggle'), 'AuthGateScreen must include 1-click theme toggle');
  assert.ok(adminLoginSrc.includes('<ThemeModeToggle'), 'AdminLoginPage must include 1-click theme toggle');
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
  assert.ok(workerSrc.includes('!stored?.darkDefaultMigratedV61') && !workerSrc.includes('parsed?.darkDefaultMigratedV61'), 'SystemAdminDO.getGlobalSettings must reference stored (never undeclared parsed)');
  assert.ok(workerSrc.includes('!stored?.autoPerfMigratedV62'), 'SystemAdminDO.getGlobalSettings must migrate legacy performanceOptimizeMode to Auto (standard)');
  assert.ok(storeSrc.includes("kawaiiBackdropId: 'cosmic_velvet_dream'"));
  assert.ok(serverSrc.includes('kawaiiBackdropId:'));
  assert.ok(liveCfgSrc.includes('kawaiiBackdropId:'));
});
