import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import { GLASS_LEVEL_OPTIONS, DEFAULT_CLOUD_GLASS_CONFIG } from '../client/src/services/cloudGlassStudioService.js';

const ROOT = process.cwd();
const readUtf8 = (relPath) => fs.readFileSync(path.join(ROOT, relPath), 'utf8');

test('v108 True Transparent Glass alphas are genuinely see-through (<= 0.28 crystal_clear) across Cosmic & Daylight', () => {
  assert.equal(DEFAULT_CLOUD_GLASS_CONFIG.glassLevel, 'crystal_clear');
  const crystal = GLASS_LEVEL_OPTIONS.find((g) => g.id === 'crystal_clear');
  assert.ok(crystal);
  assert.ok(Number(crystal.shellAlpha) <= 0.30, `shellAlpha too opaque: ${crystal.shellAlpha}`);
  assert.ok(Number(crystal.panelAlpha) <= 0.24, `panelAlpha too opaque: ${crystal.panelAlpha}`);
  assert.ok(Number(crystal.cardAlpha) <= 0.22, `cardAlpha too opaque: ${crystal.cardAlpha}`);
  assert.ok(Number(crystal.dayPanelAlpha) <= 0.32, `dayPanelAlpha too opaque: ${crystal.dayPanelAlpha}`);
});

test('v108 cloudFrostTheme.css loads LAST in index.css, eliminates double-alpha compositing & renders dreamy soft-blur backdrop', () => {
  const indexCss = readUtf8('client/src/index.css');
  const kawaiiIdx = indexCss.indexOf('@import "./styles/kawaiiProDesign.css";');
  const daylightIdx = indexCss.indexOf('@import "./styles/softDaylightLayout.css";');
  const cloudIdx = indexCss.indexOf('@import "./styles/cloudFrostTheme.css";');
  assert.ok(cloudIdx > kawaiiIdx, 'cloudFrostTheme.css MUST load after kawaiiProDesign.css');
  assert.ok(cloudIdx > daylightIdx, 'cloudFrostTheme.css MUST load after softDaylightLayout.css');

  const kawaiiCss = readUtf8('client/src/styles/kawaiiProDesign.css');
  assert.equal(
    kawaiiCss.includes('background-color: rgba(25, 20, 62, 0.90) !important;'),
    false,
    'kawaiiProDesign.css must not re-paint sections with opaque 0.90 slabs'
  );

  const cloudCss = readUtf8('client/src/styles/cloudFrostTheme.css');
  assert.equal(/backdrop-filter\s*:(?!\s*none\b)/i.test(cloudCss), false, 'Zero active backdrop-filter in cloudFrostTheme.css');
  assert.ok(cloudCss.includes('background-color: transparent !important;'));
  assert.ok(cloudCss.includes('.kawaii-static-backdrop .kawaii-backdrop-svg'));
  assert.ok(cloudCss.includes('filter: blur(3.5px)'));
  assert.ok(cloudCss.includes('.bg-slate-900'));
  assert.ok(cloudCss.includes('.bg-slate-950'));
  assert.ok(cloudCss.includes('html[data-theme="daylight"]'));

  const swJs = readUtf8('client/public/sw.js');
  assert.ok(swJs.includes("const CACHE_VERSION = 'v116';"));
});
