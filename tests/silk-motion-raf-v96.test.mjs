import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const readText = (rel) => fs.readFileSync(path.join(rootDir, rel), 'utf8');

test('v96 Silk Motion & Velvet Surface CSS uses GPU-only transform/opacity and zero backdrop-filter', () => {
  const indexCss = readText('client/src/index.css');
  const silkCss = readText('client/src/styles/silkMotionPolish.css');
  const noComments = silkCss.replace(/\/\*[\s\S]*?\*\//g, '');

  assert.ok(indexCss.includes('@import "./styles/silkMotionPolish.css";'));
  assert.ok(!noComments.includes('backdrop-filter'), 'silkMotionPolish.css must NEVER use backdrop-filter');
  assert.ok(silkCss.includes('.silk-wait-card'));
  assert.ok(silkCss.includes('.silk-progress-fill'));
  assert.ok(silkCss.includes('.silk-skeleton-tile'));
  assert.ok(silkCss.includes('.silk-modal-card'));
  assert.ok(silkCss.includes('.silk-pill-enter'));
  assert.ok(silkCss.includes('.silk-btn'));
  assert.ok(silkCss.includes('scaleX('));
});

test('v96 LoadingSkeleton drives 60fps requestAnimationFrame scaleX glide & velvet shimmer skeletons', () => {
  const skelSrc = readText('client/src/components/LoadingSkeleton.jsx');
  const pillSrc = readText('client/src/components/UpdateCountdownPill.jsx');
  const modalSrc = readText('client/src/components/AppUpdateModal.jsx');
  const appSrc = readText('client/src/App.jsx');
  const htmlSrc = readText('client/index.html');
  const swSrc = readText('client/public/sw.js');

  assert.ok(skelSrc.includes('requestAnimationFrame(tick)'), 'AppShellSkeleton must interpolate smoothly at 60fps');
  assert.ok(skelSrc.includes('scaleX('), 'Progress fill must animate GPU scaleX instead of width');
  assert.ok(skelSrc.includes('silk-skeleton-tile'), 'Skeletons must use velvet shimmer instead of harsh animate-pulse');
  assert.ok(!skelSrc.includes('animate-pulse'), 'No harsh flashing animate-pulse left in LoadingSkeleton');
  assert.ok(skelSrc.includes('data-app-progress-bar="true"'));

  assert.ok(pillSrc.includes('silk-pill-enter') && pillSrc.includes('silk-progress-fill'));
  assert.ok(modalSrc.includes('silk-modal-card') && modalSrc.includes('silk-progress-fill'));
  assert.ok(appSrc.includes('window.setTimeout'), 'Heavier idle sweep must defer until after tab paint');
  assert.ok(htmlSrc.includes('kidsBootBreath'), '0ms HTML boot screen must include gentle mascot breathing');
  assert.ok(swSrc.includes("CACHE_VERSION = 'v109'"));

  // v105 celestial centerpiece & animated SVG milestone icons invariants
  const showcaseSrc = readText('client/src/components/UpdateCelestialShowcase.jsx');
  const showcaseNoComments = showcaseSrc.replace(/\/\*[\s\S]*?\*\//g, '');
  assert.ok(!showcaseNoComments.includes('backdrop-filter'), 'UpdateCelestialShowcase must never use backdrop-filter');
  assert.ok(!showcaseNoComments.includes('animate-pulse'), 'UpdateCelestialShowcase must never use animate-pulse');
  assert.ok(!skelSrc.includes('w-30 h-30') && !skelSrc.includes('w-21 h-21'), 'Nonexistent Tailwind v3 w-30/w-21 classes must remain removed');
  assert.ok(skelSrc.includes('UpdateCelestialCenterpiece') && skelSrc.includes('StageMilestoneAnimatedIcon') && skelSrc.includes('AmbientCelestialBackdrop'));
  assert.ok(skelSrc.includes('data-wait-milestones="true"') && showcaseSrc.includes('data-celestial-centerpiece="true"'));
  assert.ok(showcaseSrc.includes('w-[208px] h-[208px]') && showcaseSrc.includes('w-[108px] h-[108px]'));
  assert.ok(showcaseSrc.includes('satARef') && showcaseSrc.includes('satBRef'));
});
