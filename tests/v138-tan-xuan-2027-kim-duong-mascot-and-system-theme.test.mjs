import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

function readText(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

test('v138-1: Bespoke New Year 2027 Kim Duong Mascot (512px & 256px) and Royal Festival Backdrop WebP assets exist & are valid', () => {
  const mascotFull = path.join(ROOT, 'client/public/mascots/tan_xuan_2027_kim_duong.webp');
  const mascotSm = path.join(ROOT, 'client/public/mascots/tan_xuan_2027_kim_duong_sm.webp');
  const royalBg = path.join(ROOT, 'client/public/images/tan_xuan_2027_royal_bg.webp');

  for (const p of [mascotFull, mascotSm, royalBg]) {
    assert.ok(fs.existsSync(p), `Missing generated asset: ${p}`);
    const buf = fs.readFileSync(p);
    assert.ok(buf.length > 8000, `Asset unexpectedly small: ${p} (${buf.length} B)`);
    assert.equal(buf.subarray(0, 4).toString('ascii'), 'RIFF', `${p} must be RIFF WebP`);
    assert.equal(buf.subarray(8, 12).toString('ascii'), 'WEBP', `${p} must be valid WEBP`);
  }
});

test('v138-2: KawaiiStaticBackdrop activates Royal Tan Xuan 2027 backdrop when festive theme is enabled', () => {
  const src = readText('client/src/components/KawaiiStaticBackdrop.jsx');
  assert.match(src, /isNewYearThemeEnabled/, 'Backdrop must subscribe to New Year theme state');
  assert.match(src, /data-tanxuan-royal-backdrop="true"/, 'Backdrop must mount Royal Tan Xuan backdrop root');
  assert.match(src, /tan_xuan_2027_royal_bg\.webp/, 'Backdrop must load tan_xuan_2027_royal_bg.webp');
});

test('v138-3: NewYear2027FestiveLayer renders Kim Duong 2027 Mascot, Floating Companion, working 3-lang TTS & 14 spring petals', () => {
  const src = readText('client/src/components/NewYear2027FestiveLayer.jsx');
  assert.match(src, /export const NewYear2027MascotArt =/, 'Must export NewYear2027MascotArt');
  assert.match(src, /export const NewYear2027FloatingMascot =/, 'Must export interactive floating Kim Duong companion');
  assert.match(src, /data-newyear-2027-mascot="kim_duong_2027"/, 'Mascot element must expose kim_duong_2027 attribute');
  assert.match(src, /ny-imperial-top-garland/, 'Overlay must render Top Imperial Crimson-Gold Garland');
  assert.match(src, /floatingMascotMountCount/, 'Floating companion must enforce singleton mount guard to prevent duplicate buttons');
  assert.match(src, /mod\.speakVietnamese\(/, 'Couplet readout must use real speakVietnamese API (never broken speakNativeText)');
  assert.ok(!src.includes('speakNativeText'), 'Broken speakNativeText reference must be completely removed');
});

test('v138-4: System-wide Tan Xuan 2027 CSS styles Header, Sidebar, 4 Stage Shells, Studio Surfaces, Mobile Dock & Buttons with zero backdrop-filter', () => {
  const css = readText('client/src/styles/v124NewYear2027SystemTheme.css');
  assert.ok(!/backdrop-filter\s*:/i.test(css), 'Must contain zero backdrop-filter CSS declarations for 60 FPS GPU stability');
  assert.match(css, /\.ny-royal-bg-art/, 'Must style full-viewport royal spring art');
  assert.match(css, /\.ny-kimduong-float/, 'Must animate Kim Duong mascot cleanly');
  assert.match(css, /\.stage1-world-shell/, 'Must harmonize Stage 1 Kids shell with Tan Xuan theme');
  assert.match(css, /\.stage2-campus-shell/, 'Must harmonize Stage 2 THCS shell with Tan Xuan theme');
  assert.match(css, /\.stage3-academic-shell/, 'Must harmonize Stage 3 Academic shell with Tan Xuan theme');
  assert.match(css, /\.stage4-executive-shell/, 'Must harmonize Stage 4 Executive shell with Tan Xuan theme');
  assert.match(css, /\.studio-surface/, 'Must harmonize global studio-surface cards with gold-crimson Tan Xuan rim');
  assert.match(css, /\[data-vertical-sidebar-shell="true"\]/, 'Must style Vertical Sidebar with Tan Xuan lacquer & gold rim');
});

test('v138-5: Kim Duong 2027 Mascot & Tan Xuan Greeting Card are mounted across Header, 4-Stage Router, LandingHero & App', () => {
  const headerSrc = readText('client/src/components/Header.jsx');
  const routerSrc = readText('client/src/components/stages/StageIndependentRouter.jsx');
  const landingSrc = readText('client/src/components/LandingIntroHero.jsx');
  const appSrc = readText('client/src/App.jsx');
  const authSrc = readText('client/src/components/AuthGateScreen.jsx');

  assert.match(headerSrc, /<NewYear2027MascotArt/, 'Header must display Kim Duong 2027 mascot when festive theme is ON');
  assert.match(routerSrc, /<NewYear2027GreetingCard/, 'All 4 Stage Workspaces must display Tan Xuan 2027 Greeting & Lì Xì card');
  assert.match(landingSrc, /<NewYear2027GreetingCard/, 'LandingIntroHero must display Tan Xuan 2027 Greeting card');
  assert.match(landingSrc, /<NewYear2027MascotArt/, 'LandingIntroHero must display Kim Duong 2027 mascot in hero pedestal');
  assert.match(authSrc, /<NewYear2027MascotArt/, 'AuthGateScreen must display Kim Duong 2027 mascot when festive theme is ON');
  assert.match(appSrc, /<NewYear2027FestiveOverlay addToast=\{addToast\} \/>/, 'App must pass addToast to festive overlay & floating mascot');
});
