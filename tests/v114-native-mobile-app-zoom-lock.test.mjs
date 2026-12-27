import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  getMobileAppRuntimeState,
  installMobileZoomLock,
  triggerNativePwaInstall
} from '../client/src/services/mobileZoomLockEngine.js';

const ROOT = process.cwd();
const readUtf8 = (relPath) => fs.readFileSync(path.join(ROOT, relPath), 'utf8');

test('v114 Hard Zoom Lock enforces viewport meta, iOS gesture/pinch/double-tap guards & 16px input safety', () => {
  const html = readUtf8('client/index.html');
  assert.ok(html.includes('maximum-scale=1.0'), 'index.html viewport must lock maximum-scale=1.0');
  assert.ok(html.includes('minimum-scale=1.0'), 'index.html viewport must lock minimum-scale=1.0');
  assert.ok(html.includes('user-scalable=no'), 'index.html viewport must disable user-scalable zoom');
  assert.ok(html.includes('viewport-fit=cover'), 'index.html viewport must keep viewport-fit=cover');
  assert.ok(html.includes("dataset.zoomLocked = 'true'"), 'index.html pre-paint boot script must stamp zoomLocked');

  const mainSrc = readUtf8('client/src/main.jsx');
  assert.ok(mainSrc.includes('installMobileZoomLock()'), 'main.jsx must install zoom lock on frame 0');

  const zoomSrc = readUtf8('client/src/services/mobileZoomLockEngine.js');
  assert.ok(zoomSrc.includes('gesturestart') && zoomSrc.includes('gesturechange'), 'Must block iOS Safari gesture pinch');
  assert.ok(zoomSrc.includes('ev.touches.length > 1'), 'Must block multi-touch pinch zoom');
  assert.ok(zoomSrc.includes('DOUBLE_TAP_WINDOW_MS'), 'Must guard rapid double-tap zoom');
  assert.ok(zoomSrc.includes('beforeinstallprompt'), 'Must capture native PWA install prompt');

  const state = getMobileAppRuntimeState();
  assert.equal(state.zoomLocked, true);
  assert.equal(typeof installMobileZoomLock, 'function');
  assert.equal(typeof triggerNativePwaInstall, 'function');

  const mobProCss = readUtf8('client/src/styles/mobileAppPro.css');
  assert.ok(mobProCss.includes('font-size: 16px !important;'), 'mobileAppPro.css must enforce 16px input size to prevent iOS auto-zoom');
});

test('v114 Standalone Native Mobile App Shell is completely distinct from Desktop Web, minimalist, cute & synced', () => {
  const manifest = JSON.parse(readUtf8('client/public/manifest.json'));
  assert.equal(manifest.display, 'standalone');
  assert.ok(Array.isArray(manifest.display_override) && manifest.display_override.includes('standalone'));
  assert.equal(manifest.orientation, 'portrait-primary');
  assert.equal(manifest.shortcuts.length, 4);

  const homeSrc = readUtf8('client/src/components/HomeHubPage.jsx');
  assert.ok(homeSrc.includes('import MobileNativeHomeApp from'), 'HomeHubPage must import MobileNativeHomeApp');
  assert.ok(homeSrc.includes('<div className="md:hidden">') && homeSrc.includes('<MobileNativeHomeApp'), 'Mobile renders dedicated MobileNativeHomeApp');
  assert.ok(homeSrc.includes('<div className="hidden md:block space-y-2.5">'), 'Desktop web hub renders separately on md+');

  const mobHomeSrc = readUtf8('client/src/components/MobileNativeHomeApp.jsx');
  assert.ok(mobHomeSrc.includes('data-mobile-native-home="true"'));
  assert.ok(mobHomeSrc.includes('data-mobile-native-hero="true"'));
  assert.ok(mobHomeSrc.includes('data-mobile-native-resume-cta="true"'));
  assert.ok(mobHomeSrc.includes('data-mobile-native-loop="true"'));
  assert.ok(mobHomeSrc.includes('data-mobile-native-core-grid="true"'));
  assert.ok(mobHomeSrc.includes('data-mobile-native-quickbar="true"'));
  assert.ok(mobHomeSrc.includes('data-mobile-pwa-install-card="true"'));
  assert.ok(mobHomeSrc.includes('jumpToEnglishRoadmapTarget') && mobHomeSrc.includes('jumpToChineseRoadmapTarget'), 'Must deep-link directly into synced roadmap engine');
  assert.equal(mobHomeSrc.includes('backdrop-blur'), false, 'MobileNativeHomeApp must use zero backdrop-blur GPU overhead');

  const dockSrc = readUtf8('client/src/components/MobileBottomBar.jsx');
  assert.ok(dockSrc.includes('data-mobile-native-dock="true"'));
  assert.equal((dockSrc.match(/^\s+id: '/gm) || []).length, 5);
  assert.ok(dockSrc.includes("id: 'detailed_path'"), 'Native mobile dock must include 1-tap Lộ Trình tab');

  const headerSrc = readUtf8('client/src/components/Header.jsx');
  assert.match(headerSrc, /data-sidebar-header-toggle="true"[\s\S]{0,180}hidden md:inline-flex/, 'Desktop sidebar toggle must stay hidden on mobile native app bar');

  const launcherSrc = readUtf8('client/src/components/AppLauncherDrawer.jsx');
  assert.ok(launcherSrc.includes('data-launcher-install-app="true"'), 'AppLauncherDrawer must offer 1-tap native app install on mobile');
});

test('v114 mobileNativeApp.css has balanced braces, zero blur/infinite loops, Daylight harmony & loads before cloudFrostTheme.css', () => {
  const indexCss = readUtf8('client/src/index.css');
  const nativeIdx = indexCss.indexOf('@import "./styles/mobileNativeApp.css";');
  const cloudIdx = indexCss.indexOf('@import "./styles/cloudFrostTheme.css";');
  assert.ok(nativeIdx > 0, 'index.css must import mobileNativeApp.css');
  assert.ok(nativeIdx < cloudIdx, 'mobileNativeApp.css must load BEFORE cloudFrostTheme.css');

  const css = readUtf8('client/src/styles/mobileNativeApp.css');
  const noComments = css.replace(/\/\*[\s\S]*?\*\//g, '');
  assert.equal(/backdrop-filter\s*:(?!\s*none\b)/i.test(noComments), false, 'Zero active backdrop-filter');
  assert.equal(noComments.includes('infinite'), false, 'Zero infinite animations');
  assert.ok(css.includes('overscroll-behavior-y: none;'));
  assert.ok(css.includes('touch-action: pan-x pan-y;'));
  assert.ok(css.includes('html[data-theme="daylight"] .mob-app-hero'));

  let depth = 0;
  for (const ch of noComments) {
    if (ch === '{') depth += 1;
    else if (ch === '}') depth -= 1;
    assert.ok(depth >= 0, 'Unmatched closing brace in mobileNativeApp.css');
  }
  assert.equal(depth, 0, `Unbalanced braces in mobileNativeApp.css (net=${depth})`);

  const swSrc = readUtf8('client/public/sw.js');
  assert.ok(swSrc.includes("const CACHE_VERSION = 'v116';"));
});
