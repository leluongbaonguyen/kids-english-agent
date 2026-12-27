import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const readText = (rel) => fs.readFileSync(path.join(rootDir, rel), 'utf8');

test('v100 Seamless continuous marquee removes duplicate clutter, never pauses & uses compact text', () => {
  const bannerSrc = readText('client/src/components/SystemLiveAdBanner.jsx');
  const cssSrc = readText('client/src/styles/liveBroadcastBanner.css');
  const swSrc = readText('client/public/sw.js');

  assert.ok(bannerSrc.includes('COPIES_PER_HALF = 4'));
  assert.ok(bannerSrc.includes("renderHalfTrack('a')") && bannerSrc.includes("renderHalfTrack('b')"));
  assert.ok(!bannerSrc.includes('PINNED'), 'Redundant PINNED text pill must be removed');
  assert.ok(!bannerSrc.includes('star_trophy'), 'Redundant extra trophy icon inside marquee must be removed');
  assert.ok(bannerSrc.includes('data-no-dismiss="true"'));

  assert.ok(!cssSrc.includes('animation-play-state: paused'), 'Marquee must NEVER pause/stutter on hover');
  assert.ok(cssSrc.includes('font-size: 11.5px;') && cssSrc.includes('font-size: 12px;'));
  assert.ok(cssSrc.includes('translate3d(-50%, 0, 0)'));
  assert.ok(swSrc.includes("CACHE_VERSION = 'v105'"));
});
