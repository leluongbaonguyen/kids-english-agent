import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const readText = (rel) => fs.readFileSync(path.join(rootDir, rel), 'utf8');

test('v94 Graceful 10-second update & reload timeline uses calm breathing room with 0%->100% progress', () => {
  const updateSrc = readText('client/src/services/appUpdateService.js');
  const retrySrc = readText('client/src/utils/lazyWithRetry.js');
  const skelSrc = readText('client/src/components/LoadingSkeleton.jsx');
  const modalSrc = readText('client/src/components/AppUpdateModal.jsx');
  const appSrc = readText('client/src/App.jsx');
  const htmlSrc = readText('client/index.html');

  assert.ok(updateSrc.includes('export const UPDATE_GRACE_DURATION_MS = 10000;'));
  assert.ok(updateSrc.includes('finishUpdateReloadNow'));
  assert.ok(updateSrc.includes('progressPct') && updateSrc.includes('countdownSec'));
  assert.ok(updateSrc.includes('syncCloudVaultNow'));

  assert.ok(retrySrc.includes('export const SAFE_RELOAD_GRACE_MS = 10000;'));
  assert.ok(retrySrc.includes('export function triggerImmediateReload'));
  assert.ok(retrySrc.includes('durationMs: waitMs'));

  assert.ok(skelSrc.includes('data-app-loading-screen="true"'));
  assert.ok(skelSrc.includes('data-app-progress-bar="true"'));
  assert.ok(skelSrc.includes("setAttribute('aria-valuenow'") && skelSrc.includes('aria-valuenow={initialRounded}'));
  assert.ok(skelSrc.includes('/mascots/astral_moon_fox.webp'));
  assert.ok(skelSrc.includes('Vào ngay không cần chờ'));

  assert.ok(modalSrc.includes('data-update-progress-bar="true"'));
  assert.ok(modalSrc.includes('applyLatestAppUpdate'));
  assert.ok(modalSrc.includes('/mascots/astral_moon_fox.webp'));

  assert.ok(appSrc.includes('appReloadDurationMs') && appSrc.includes('finishUpdateReloadNow'));
  assert.ok(htmlSrc.includes('kidsBootBar'));
});

test('v94 GPU lag cleanup pauses resting animated borders and eliminates remaining backdrop-filter blurs', () => {
  const bordersSrc = readText('client/src/styles/animatedThemeBorders.css');
  const cloudSrc = readText('client/src/styles/cloudFrostTheme.css');
  const kawaiiSrc = readText('client/src/styles/kawaiiProDesign.css');
  const indexSrc = readText('client/src/index.css');
  const swSrc = readText('client/public/sw.js');

  assert.ok(bordersSrc.includes('@keyframes tbOrbitAngle'));
  assert.ok(bordersSrc.includes('animation-play-state: paused;'));
  assert.ok(bordersSrc.includes(':is(:hover, :focus-within)::after'));

  assert.ok(!cloudSrc.includes('var(--frost-blur-shell)'), 'cloudFrostTheme must not apply shell blur');
  assert.ok(!cloudSrc.includes('var(--frost-blur-modal)'), 'cloudFrostTheme must not apply modal blur');
  assert.ok(!cloudSrc.includes('blur(8px)') && !cloudSrc.includes('blur(6px)'));

  assert.ok(!kawaiiSrc.includes('backdrop-filter: blur(4px)'), 'kawaiiProDesign must not apply blur(4px)');
  assert.ok(!indexSrc.includes('backdrop-filter: blur(8px)'), 'index.css must not apply blur(8px)');

  assert.ok(swSrc.includes("CACHE_VERSION = 'v106'"));
});
