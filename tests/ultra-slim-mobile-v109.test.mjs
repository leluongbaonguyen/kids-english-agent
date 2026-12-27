import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const readUtf8 = (relPath) => fs.readFileSync(path.join(ROOT, relPath), 'utf8');

test('v111 Ultra-Slim Mobile CSS enforces micro chrome (34px header, 40px dock, 6px gutter), crystal transparency & zero blur', () => {
  const mobCss = readUtf8('client/src/styles/mobileAppPro.css');
  assert.ok(mobCss.includes('--mob-header-h: 34px;'));
  assert.ok(mobCss.includes('--mob-dock-h: 40px;'));
  assert.ok(mobCss.includes('--mob-gutter: 6px;'));
  assert.equal(mobCss.includes('rgba(32, 22, 68, 0.96)'), false, 'mobileAppPro.css must not re-paint opaque 0.96 slabs on mobile');
  assert.equal(mobCss.includes('rgba(32, 20, 74, 0.97)'), false, 'mobileAppPro.css must not re-paint opaque 0.97 dock on mobile');
  assert.equal(/backdrop-filter\s*:(?!\s*none\b)/i.test(mobCss), false);
});

test('v111 Mobile Shell & Core Pages merge headers into 1-row core bars + collapsed hidden tabs by default', () => {
  const headerJsx = readUtf8('client/src/components/Header.jsx');
  assert.match(headerJsx, /data-header-zoom-btn="true"[\s\S]{0,220}hidden sm:inline-flex/);
  assert.match(headerJsx, /data-header-community-chat-btn="true"[\s\S]{0,260}hidden sm:inline-flex/);
  assert.ok(headerJsx.includes('grid grid-cols-2 sm:hidden gap-1.5'));

  const dockJsx = readUtf8('client/src/components/MobileBottomBar.jsx');
  assert.ok(dockJsx.includes('min-h-[34px]'));
  assert.ok(dockJsx.includes('text-[8.5px]'));

  const locBarJsx = readUtf8('client/src/components/PageLocationBar.jsx');
  assert.ok(locBarJsx.includes('hidden md:block w-full'));

  const homeJsx = readUtf8('client/src/components/HomeHubPage.jsx');
  assert.ok(homeJsx.includes('hidden sm:grid grid-cols-2 sm:grid-cols-4'));
  assert.ok(homeJsx.includes('hidden sm:grid grid-cols-4 gap-1 sm:gap-1.5'));
  assert.ok(homeJsx.includes('mobileExamDrawerOpen'));

  // All 5 core subpages collapse secondary navigation/heroes into hidden mobile tabs by default
  assert.ok(readUtf8('client/src/components/ChineseDictionaryPage.jsx').includes('data-mobile-zh-more-tabs="true"'));
  assert.ok(readUtf8('client/src/components/FullSystemVocabularyView.jsx').includes('data-mobile-vocab-more-tabs="true"'));
  assert.ok(readUtf8('client/src/components/SuperArenaPage.jsx').includes('data-mobile-arena-more-tabs="true"'));
  assert.ok(readUtf8('client/src/components/EnglishProExamSuite.jsx').includes('data-mobile-exam-more-tabs="true"'));
  assert.ok(readUtf8('client/src/components/DailyScenariosStudioPage.jsx').includes('data-mobile-scenarios-more-tabs="true"'));

  const swJs = readUtf8('client/public/sw.js');
  assert.ok(swJs.includes("const CACHE_VERSION = 'v115';"));
});
