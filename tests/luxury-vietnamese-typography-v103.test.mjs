import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  BANNER_FONT_PRESETS,
  DEFAULT_SYSTEM_FONT_PRESET,
  SYSTEM_FONT_PRESETS,
  resolveBannerFontId,
  resolveSystemFontPreset
} from '../client/src/services/typographyThemeService.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const readText = (rel) => fs.readFileSync(path.join(rootDir, rel), 'utf8');

test('v103 Typography Theme Service exposes 6 distinct Vietnamese-native system & banner presets', () => {
  assert.equal(SYSTEM_FONT_PRESETS.length, 6);
  assert.equal(new Set(SYSTEM_FONT_PRESETS.map((p) => p.id)).size, 6);
  assert.equal(BANNER_FONT_PRESETS.length, 6);
  assert.equal(new Set(BANNER_FONT_PRESETS.map((p) => p.id)).size, 6);

  assert.equal(resolveSystemFontPreset('royal_editorial'), 'royal_editorial');
  assert.equal(resolveSystemFontPreset('invalid_font'), DEFAULT_SYSTEM_FONT_PRESET);
  assert.equal(resolveBannerFontId('bricolage_luxe'), 'bricolage_luxe');
  assert.equal(resolveBannerFontId('unknown'), 'vietnam_modern');
});

test('v103 Full-system Vietnamese typography eliminates Outfit/Plus Jakarta fallback, optimizeSpeed, and caches Google Fonts in SW v103', () => {
  const twSrc = readText('client/tailwind.config.js');
  const htmlSrc = readText('client/index.html');
  const indexCss = readText('client/src/index.css');
  const typoCss = readText('client/src/styles/vietnameseTypographyPro.css');
  const bannerCss = readText('client/src/styles/liveBroadcastBanner.css');
  const perfCss = readText('client/src/styles/zeroLossGpuPerf.css');
  const bannerSrc = readText('client/src/components/SystemLiveAdBanner.jsx');
  const headerSrc = readText('client/src/components/Header.jsx');
  const adminSrc = readText('client/src/components/AdminDashboardView.jsx');
  const cfgSrc = readText('client/src/services/liveSystemConfig.js');
  const workerSrc = readText('worker/systemAdminDO.js');
  const swSrc = readText('client/public/sw.js');
  const hwSrc = readText('client/src/components/HomeworkGradingStudioModal.jsx');
  const hsk30Src = readText('client/src/constants/hsk30LessonsDatabase.js');

  assert.ok(!twSrc.includes('Outfit'), 'tailwind.config.js must NOT reference non-Vietnamese Outfit');
  assert.ok(!twSrc.includes('Plus Jakarta Sans'), 'tailwind.config.js must NOT reference unloaded Plus Jakarta Sans');
  assert.ok(twSrc.includes('Be Vietnam Pro') && twSrc.includes('Playfair Display') && twSrc.includes('serif:'));

  assert.ok(!htmlSrc.includes('media="print"'), 'Google Fonts stylesheet must load reliably without media="print" delay');
  for (const fam of ['Be+Vietnam+Pro', 'Playfair+Display', 'Nunito', 'Bricolage+Grotesque', 'Lexend', 'Lora', 'Quicksand', 'Noto+Serif', 'JetBrains+Mono']) {
    assert.ok(htmlSrc.includes(fam), `index.html must load native Vietnamese font ${fam}`);
  }
  assert.ok(htmlSrc.includes('dataset.fontPreset'));

  assert.ok(indexCss.includes('./styles/vietnameseTypographyPro.css'));
  assert.ok(!perfCss.includes('text-rendering: optimizeSpeed'), 'optimizeSpeed breaks Vietnamese GPOS mark positioning');
  assert.ok(!typoCss.includes('backdrop-filter'), 'Zero backdrop-filter in vietnameseTypographyPro.css');
  for (const preset of SYSTEM_FONT_PRESETS) {
    assert.ok(typoCss.includes(`html[data-font-preset="${preset.id}"]`), `CSS must define preset ${preset.id}`);
  }

  for (const cls of ['.lb-font-vietnam', '.lb-font-bricolage', '.lb-font-serif', '.lb-font-lora', '.lb-font-round', '.lb-font-lexend']) {
    assert.ok(bannerCss.includes(cls), `liveBroadcastBanner.css must define ${cls}`);
  }
  assert.ok(bannerSrc.includes('bricolage_luxe') && bannerSrc.includes('lexend_crystal') && bannerSrc.includes('lora_royal'));
  assert.ok(headerSrc.includes('data-header-font-studio="true"'));
  assert.ok(adminSrc.includes('data-admin-font-studio="true"') && adminSrc.includes('systemFontPreset'));
  assert.ok(cfgSrc.includes('systemFontPreset'));
  assert.ok(workerSrc.includes('validSystemFonts') && workerSrc.includes('bricolage_luxe'));

  assert.ok(swSrc.includes("CACHE_VERSION = 'v112'"));
  assert.ok(swSrc.includes('https://fonts.gstatic.com') && swSrc.includes('https://fonts.googleapis.com'));

  assert.ok(!hwSrc.includes('phát âm âm /ð/'), 'HomeworkGradingStudioModal typo fixed');
  assert.ok(!hsk30Src.includes("phát âm âm 'b'"), 'HSK 3.0 lesson wording typo fixed');
});
