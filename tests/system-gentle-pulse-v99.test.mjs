import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  JUST_UPDATED_GLOW_MS,
  acquireSystemLoadingPulse,
  getSystemPulseState
} from '../client/src/services/systemPulseState.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const readText = (rel) => fs.readFileSync(path.join(rootDir, rel), 'utf8');

test('v99 System-wide gentle pulse ref-counting & CSS cover entire app with zero backdrop-filter', () => {
  assert.equal(JUST_UPDATED_GLOW_MS, 14000);
  const r1 = acquireSystemLoadingPulse();
  const r2 = acquireSystemLoadingPulse();
  assert.equal(getSystemPulseState().isLoading, true);
  r1();
  assert.equal(getSystemPulseState().isLoading, true, 'Must stay loading while second loader is mounted');
  r2();
  assert.equal(getSystemPulseState().isLoading, false);

  const pulseCss = readText('client/src/styles/systemGentlePulse.css');
  const indexCss = readText('client/src/index.css');
  const mainSrc = readText('client/src/main.jsx');
  const retrySrc = readText('client/src/utils/lazyWithRetry.js');
  const skelSrc = readText('client/src/components/LoadingSkeleton.jsx');
  const appSrc = readText('client/src/App.jsx');
  const htmlSrc = readText('client/index.html');
  const swSrc = readText('client/public/sw.js');

  const noComments = pulseCss.replace(/\/\*[\s\S]*?\*\//g, '');
  assert.ok(!noComments.includes('backdrop-filter'), 'systemGentlePulse.css must never use backdrop-filter');
  assert.ok(indexCss.includes('@import "./styles/systemGentlePulse.css";'));
  assert.ok(pulseCss.includes('html[data-sys-loading="true"]'));
  assert.ok(pulseCss.includes('html[data-just-updated="true"]'));
  assert.ok(pulseCss.includes('sysGentleBlink') && pulseCss.includes('sysSoftRimPulse'));
  assert.ok(pulseCss.includes(':not([data-arena-game-host="true"] *)'), 'Must exclude active real-time games from extra pulse');
  assert.ok(pulseCss.includes('prefers-reduced-motion: reduce'));

  assert.ok(mainSrc.includes('initSystemPulseOnBoot'));
  assert.ok(retrySrc.includes('window.__kidsJustUpdatedReload = true;'));
  assert.ok(skelSrc.includes('acquireSystemLoadingPulse'));
  assert.ok(appSrc.includes('data-just-updated-chip="true"'));
  assert.ok(htmlSrc.includes('kidsBootSoftPulse'));
  assert.ok(swSrc.includes("CACHE_VERSION = 'v109'"));
});
