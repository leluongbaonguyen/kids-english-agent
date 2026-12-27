import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const readUtf8 = (relPath) => fs.readFileSync(path.join(ROOT, relPath), 'utf8');

test('v109 Ultra-Slim Mobile CSS enforces slim chrome (<=40px header, <=46px dock), crystal transparency & zero blur', () => {
  const mobCss = readUtf8('client/src/styles/mobileAppPro.css');
  assert.ok(mobCss.includes('--mob-header-h: 38px;'));
  assert.ok(mobCss.includes('--mob-dock-h: 44px;'));
  assert.ok(mobCss.includes('--mob-gutter: 8px;'));
  assert.equal(mobCss.includes('rgba(32, 22, 68, 0.96)'), false, 'mobileAppPro.css must not re-paint opaque 0.96 slabs on mobile');
  assert.equal(mobCss.includes('rgba(32, 20, 74, 0.97)'), false, 'mobileAppPro.css must not re-paint opaque 0.97 dock on mobile');
  assert.equal(/backdrop-filter\s*:(?!\s*none\b)/i.test(mobCss), false);
});

test('v109 Mobile Shell (Header, Bottom Dock, Breadcrumb & HomeHub) is maximally decluttered on phones', () => {
  const headerJsx = readUtf8('client/src/components/Header.jsx');
  assert.match(headerJsx, /data-header-zoom-btn="true"[\s\S]{0,220}hidden sm:inline-flex/);
  assert.match(headerJsx, /data-header-community-chat-btn="true"[\s\S]{0,260}hidden sm:inline-flex/);
  assert.ok(headerJsx.includes('grid grid-cols-2 sm:hidden gap-1.5'));

  const dockJsx = readUtf8('client/src/components/MobileBottomBar.jsx');
  assert.ok(dockJsx.includes('min-h-[38px]'));
  assert.ok(dockJsx.includes('text-[9px]'));

  const locBarJsx = readUtf8('client/src/components/PageLocationBar.jsx');
  assert.ok(locBarJsx.includes('hidden md:block w-full'));

  const homeJsx = readUtf8('client/src/components/HomeHubPage.jsx');
  assert.ok(homeJsx.includes('hidden sm:grid grid-cols-2 sm:grid-cols-4'));
  assert.ok(homeJsx.includes('grid-cols-4 gap-1 sm:gap-1.5'));

  const swJs = readUtf8('client/public/sw.js');
  assert.ok(swJs.includes("const CACHE_VERSION = 'v109';"));
});
