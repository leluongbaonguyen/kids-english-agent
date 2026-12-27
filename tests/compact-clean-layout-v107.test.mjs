import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import {
  DEFAULT_UI_DENSITY,
  UI_DENSITY_OPTIONS,
  sanitizeUiDensity,
  getSavedUiDensity
} from '../client/src/services/uiDensityService.js';

const ROOT = process.cwd();
const readUtf8 = (relPath) => fs.readFileSync(path.join(ROOT, relPath), 'utf8');

test('UI Density Service defaults to compact eye-friendly mode and sanitizes options cleanly', () => {
  assert.equal(DEFAULT_UI_DENSITY, 'compact');
  assert.equal(UI_DENSITY_OPTIONS.length, 2);
  assert.equal(sanitizeUiDensity('compact'), 'compact');
  assert.equal(sanitizeUiDensity('full'), 'full');
  assert.equal(sanitizeUiDensity('invalid_value'), 'compact');
  assert.equal(sanitizeUiDensity(null), 'compact');
  assert.equal(getSavedUiDensity(), 'compact');
});

test('Compact Clean Layout CSS is imported, zero-blur, and shrinks all core layouts proportionally', () => {
  const indexCss = readUtf8('client/src/index.css');
  assert.ok(indexCss.includes('@import "./styles/compactCleanLayout.css";'));

  const compactCss = readUtf8('client/src/styles/compactCleanLayout.css');
  assert.equal(/backdrop-filter\s*:(?!\s*none\b)/i.test(compactCss), false, 'compactCleanLayout.css must NOT use active backdrop-filter');
  assert.ok(compactCss.includes('html[data-ui-density="compact"]'));
  assert.ok(compactCss.includes('[data-compact-hide="true"]'));
  assert.ok(compactCss.includes('max-width: 1280px'));
  assert.ok(compactCss.includes('width: 64px'));
  assert.ok(compactCss.includes('width: 228px'));

  const mainJsx = readUtf8('client/src/main.jsx');
  assert.ok(mainJsx.includes('applyUiDensityToDocument(getSavedUiDensity()'));
});

test('App shell, Header, Sidebar, Breadcrumb, HomeHub & Floating Widgets are decluttered and folded by default', () => {
  const headerJsx = readUtf8('client/src/components/Header.jsx');
  assert.ok(headerJsx.includes('data-header-density-toggle="true"'));
  assert.ok(headerJsx.includes('data-compact-hide="true"'));

  const sidebarJsx = readUtf8('client/src/components/SystemVerticalSidebar.jsx');
  assert.match(sidebarJsx, /innerWidth >= 1024[\s\S]*?return 'collapsed';/);
  assert.ok(sidebarJsx.includes('const [showToolsSection, setShowToolsSection] = useState(false);'));
  assert.ok(sidebarJsx.includes('const [showSystemSection, setShowSystemSection] = useState(false);'));

  const locBarJsx = readUtf8('client/src/components/PageLocationBar.jsx');
  assert.ok(locBarJsx.includes('data-compact-hide="true"'));

  const homeJsx = readUtf8('client/src/components/HomeHubPage.jsx');
  assert.ok(homeJsx.includes('data-home-extras-toggle="true"'));
  assert.ok(homeJsx.includes('const [showExtrasShelf, setShowExtrasShelf] = useState(false);'));
  assert.ok(homeJsx.includes('data-matryoshka-hub="true"'));
  assert.ok(homeJsx.includes('data-exam-guide-banner="true"'));
  assert.ok(homeJsx.includes('data-error-clinic-banner="true"'));

  const bgMusicJsx = readUtf8('client/src/components/BackgroundMusicPlayer.jsx');
  assert.ok(bgMusicJsx.includes("localStorage.getItem('kids_float_hidden_music_v1') !== '0'"));

  const aiOrbJsx = readUtf8('client/src/components/GlobalAiCopilotWidget.jsx');
  assert.ok(aiOrbJsx.includes("localStorage.getItem(BUBBLE_HIDDEN_KEY) !== '0'"));

  const swJs = readUtf8('client/public/sw.js');
  assert.ok(swJs.includes("const CACHE_VERSION = 'v111';"));
});
