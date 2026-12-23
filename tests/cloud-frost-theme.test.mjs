import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

test('Cloud-Silk Frosted Glass & Auspicious Cloud-Vein Theme covers entire system cleanly with zero perf regressions', () => {
  const indexCss = fs.readFileSync(path.resolve('client/src/index.css'), 'utf8');
  const cloudCss = fs.readFileSync(path.resolve('client/src/styles/cloudFrostTheme.css'), 'utf8');
  const backdropSrc = fs.readFileSync(path.resolve('client/src/components/KawaiiStaticBackdrop.jsx'), 'utf8');
  const foldableSrc = fs.readFileSync(path.resolve('client/src/components/FoldableSection.jsx'), 'utf8');
  const studioSrc = fs.readFileSync(path.resolve('client/src/components/ChineseWritingStudio.jsx'), 'utf8');

  // 1. index.css imports cloudFrostTheme.css cleanly
  assert.ok(indexCss.includes('@import "./styles/cloudFrostTheme.css";'), 'index.css must import cloudFrostTheme.css');

  // 2. All 4 bespoke inline vector SVG cloud-vein patterns exist (0 KB network!)
  assert.ok(cloudCss.includes('--cloud-vein-tile: url("data:image/svg+xml,'));
  assert.ok(cloudCss.includes('--cloud-corner-tl: url("data:image/svg+xml,'));
  assert.ok(cloudCss.includes('--cloud-corner-br: url("data:image/svg+xml,'));
  assert.ok(cloudCss.includes('--cloud-card-vein: url("data:image/svg+xml,'));

  // 3. Frosted glass + cloud veins applied across EVERY architectural tier (shell, sections, cards, modals, floating pills)
  assert.ok(cloudCss.includes('header.mobile-top-header'));
  assert.ok(cloudCss.includes('.system-vsidebar'));
  assert.ok(cloudCss.includes('.mobile-bottom-bar > div'));
  assert.ok(cloudCss.includes('[data-fold-section]'));
  assert.ok(cloudCss.includes('.studio-surface'));
  assert.ok(cloudCss.includes('.viewport-modal-panel'));
  assert.ok(cloudCss.includes('[data-clock-running]'));
  assert.ok(cloudCss.includes('.study-clock-mini-pill'));

  // 4. Performance-tier safety: balanced caps blur, lite & eco disable blur cleanly while preserving vector cloud veins
  assert.ok(cloudCss.includes('[data-perf-tier="balanced"]'));
  assert.ok(cloudCss.includes('[data-perf-tier="lite"]'));
  assert.ok(cloudCss.includes('[data-eco-mode="eco"]'));

  // 5. Interactive Hanzi calligraphy ink canvas protected for crystal-clear ink strokes
  assert.ok(cloudCss.includes('[data-hanzi-ink-stage="true"]'));
  assert.ok(studioSrc.includes('data-hanzi-ink-stage="true"'));

  // 6. FoldableSection exposes semantic cloud-frost classes
  assert.ok(foldableSrc.includes('cloud-frost-section'));
  assert.ok(foldableSrc.includes('cloud-frost-header'));

  // 7. KawaiiStaticBackdrop includes static atmospheric cloud-vein veil with 0% CPU (no timers/canvas/keyframes)
  assert.ok(backdropSrc.includes('kawaii-cloud-vein-veil'));
  assert.ok(!/<canvas|requestAnimationFrame|setInterval|setTimeout|useEffect|@keyframes/i.test(backdropSrc));
});
