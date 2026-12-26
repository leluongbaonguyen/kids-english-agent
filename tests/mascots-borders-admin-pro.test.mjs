import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { LAYOUT_MOTIF_IDS } from '../client/src/constants/layoutMotifsCatalog.js';
import {
  DEFAULT_BORDER_ANIM_CONFIG,
  BORDER_ANIM_MODES,
  BORDER_ANIM_SPEEDS,
  BORDER_ANIM_THICKNESSES,
  sanitizeBorderAnimConfig
} from '../client/src/services/themeBorderEngine.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

test('All 20 hyper-realistic 3D mascot WebP assets exist, have valid WebP headers & stay ultra-lightweight', () => {
  assert.equal(LAYOUT_MOTIF_IDS.length, 20);
  let totalBytes = 0;

  for (const id of LAYOUT_MOTIF_IDS) {
    const filePath = path.join(ROOT, 'client/public/mascots', `${id}.webp`);
    assert.ok(fs.existsSync(filePath), `Missing realistic mascot WebP asset: ${filePath}`);
    const buf = fs.readFileSync(filePath);
    assert.ok(buf.length > 5000 && buf.length < 120000, `Mascot ${id}.webp size (${buf.length} B) out of optimal range`);
    assert.equal(buf.subarray(0, 4).toString('ascii'), 'RIFF', `${id}.webp must start with RIFF header`);
    assert.equal(buf.subarray(8, 12).toString('ascii'), 'WEBP', `${id}.webp must have WEBP magic bytes`);
    totalBytes += buf.length;
  }

  assert.ok(totalBytes < 750 * 1024, `All 20 mascots combined (${Math.round(totalBytes / 1024)} KB) must stay under 750 KB`);
});

test('Zero-lag animatedThemeBorders.css enforces GPU-only compositing, zero backdrop-filter & 6-layer pause governor', () => {
  const indexCss = fs.readFileSync(path.join(ROOT, 'client/src/index.css'), 'utf8');
  assert.ok(
    indexCss.includes('@import "./styles/animatedThemeBorders.css";'),
    'index.css must import animatedThemeBorders.css'
  );

  const css = fs.readFileSync(path.join(ROOT, 'client/src/styles/animatedThemeBorders.css'), 'utf8');
  const noComments = css.replace(/\/\*[\s\S]*?\*\//g, '');

  assert.ok(!noComments.includes('backdrop-filter'), 'animatedThemeBorders.css must NEVER use backdrop-filter');
  assert.ok(css.includes('@property --tb-angle'), 'Must use CSS Houdini @property --tb-angle for smooth GPU orbit');
  assert.ok(css.includes('mask-composite: exclude'), 'Must use border-only mask-composite so inner content never repaints');
  // Critical Houdini regression guard: conic-gradient(from var(--tb-angle)) MUST be declared directly inside ::after (never frozen on :root!)
  assert.ok(!css.includes('--tb-border-grad: conic-gradient'), 'conic-gradient(from var(--tb-angle)) must NOT be frozen inside a :root variable');
  assert.ok(css.includes('background: conic-gradient(\n    from var(--tb-angle),') || css.includes('background: conic-gradient(\r\n    from var(--tb-angle),'), '::after must declare conic-gradient(from var(--tb-angle)) directly for true 360deg rotation');
  assert.ok(css.includes('inset: 0;'), '::after must use inset: 0 so overflow: hidden containers never clip the animated border');
  const indexSrc = fs.readFileSync(path.join(ROOT, 'client/src/index.css'), 'utf8');
  assert.ok(indexSrc.includes('html:not([data-allow-motion="true"]):not([data-border-anim-active="true"])'), 'index.css reduced-motion kill must exempt actively enabled theme borders on Windows Battery Saver');

  // Verify zero box-shadow animations inside @keyframes
  const keyframeBlock = css.slice(css.indexOf('@keyframes tbOrbitAngle'), css.indexOf('/* ===', css.indexOf('@keyframes tbOrbitAngle')));
  assert.ok(!keyframeBlock.includes('box-shadow'), '@keyframes tbOrbitAngle must not animate box-shadow');

  // Verify 6-layer zero-lag pause governor
  for (const guard of [
    'html[data-border-anim="static_eco"]',
    'html[data-page-hidden="true"]',
    'html[data-eco-mode="eco"]',
    'html[data-antilag-boost="ultra_smooth"]',
    'html[data-perf-tier="lite"]',
    '@media (prefers-reduced-motion: reduce)'
  ]) {
    assert.ok(css.includes(guard), `animatedThemeBorders.css missing zero-lag pause guard: ${guard}`);
  }

  // Verify balanced braces
  let depth = 0;
  let minDepth = 0;
  for (const ch of noComments) {
    if (ch === '{') depth += 1;
    else if (ch === '}') {
      depth -= 1;
      if (depth < minDepth) minDepth = depth;
    }
  }
  assert.equal(minDepth, 0, 'animatedThemeBorders.css must not have unmatched closing braces');
  assert.equal(depth, 0, `animatedThemeBorders.css must have balanced braces (net=${depth})`);
});

test('themeBorderEngine sanitizes Admin border & mascot configurations safely', () => {
  assert.equal(BORDER_ANIM_MODES.length, 5);
  assert.equal(BORDER_ANIM_SPEEDS.length, 3);
  assert.equal(BORDER_ANIM_THICKNESSES.length, 3);

  assert.deepEqual(sanitizeBorderAnimConfig(null), DEFAULT_BORDER_ANIM_CONFIG);
  assert.deepEqual(
    sanitizeBorderAnimConfig({ mode: 'invalid', speed: '999x', thickness: 'huge', mascotStyle: 'bad' }),
    DEFAULT_BORDER_ANIM_CONFIG
  );
  assert.deepEqual(
    sanitizeBorderAnimConfig({ mode: 'neon_prism', speed: 'vivid', thickness: 'bold', mascotStyle: 'crystal_halo' }),
    { mode: 'neon_prism', speed: 'vivid', thickness: 'bold', mascotStyle: 'crystal_halo' }
  );
});

test('Full-system wiring: ThemeMascotArt, Hero, PetModal, Admin Studio, Worker SQLite & Laptop Shortcut scripts', () => {
  const mascotSrc = fs.readFileSync(path.join(ROOT, 'client/src/components/ThemeMascotArt.jsx'), 'utf8');
  assert.ok(mascotSrc.includes('MASCOT_ART_URLS') && mascotSrc.includes('/mascots/'));
  assert.ok(mascotSrc.includes('theme-mascot-3d-medallion') && mascotSrc.includes('data-mascot-render='));
  assert.ok(!mascotSrc.includes('renderMascotBody') && !mascotSrc.includes('vector_kawaii'), 'All old vector SVG mascots must remain completely deleted from ThemeMascotArt.jsx');

  const heroSrc = fs.readFileSync(path.join(ROOT, 'client/src/components/LandingIntroHero.jsx'), 'utf8');
  assert.ok(heroSrc.includes('ThemeMascotArt') && heroSrc.includes('tb-animated-frame'));

  const petSrc = fs.readFileSync(path.join(ROOT, 'client/src/components/AvatarPetCustomizationModal.jsx'), 'utf8');
  assert.ok(petSrc.includes('ThemeMascotArt') && petSrc.includes('LAYOUT_MOTIFS_CATALOG'));

  const studioSrc = fs.readFileSync(path.join(ROOT, 'client/src/components/AdminBackdropStudioPanel.jsx'), 'utf8');
  assert.ok(studioSrc.includes('data-admin-border-anim-studio="true"') && studioSrc.includes('onPublishBorderAnimConfig'));

  const adminSrc = fs.readFileSync(path.join(ROOT, 'client/src/components/AdminDashboardView.jsx'), 'utf8');
  assert.ok(adminSrc.includes('data-admin-copy-laptop-link="true"') && adminSrc.includes('borderAnimConfig'));

  const loginSrc = fs.readFileSync(path.join(ROOT, 'client/src/components/AdminLoginPage.jsx'), 'utf8');
  assert.ok(loginSrc.includes('ThemeMascotArt') && loginSrc.includes('tb-animated-frame') && loginSrc.includes('/ops-baonguyen-9x7k'));

  const doSrc = fs.readFileSync(path.join(ROOT, 'worker/systemAdminDO.js'), 'utf8');
  assert.ok(doSrc.includes('borderAnimConfig:') && doSrc.includes("'aurora_flow'") && doSrc.includes("'realistic_3d'"));

  const ps1Path = path.join(ROOT, 'scripts/install-admin-laptop-shortcut.ps1');
  const cmdPath = path.join(ROOT, 'scripts/open-super-admin.cmd');
  const icoPath = path.join(ROOT, 'scripts/kids-admin-portal.ico');
  assert.ok(fs.existsSync(ps1Path), 'Missing Laptop Admin Shortcut PowerShell installer');
  assert.ok(fs.existsSync(cmdPath), 'Missing open-super-admin.cmd launcher');
  assert.ok(fs.existsSync(icoPath) && fs.statSync(icoPath).size > 2000, 'Missing multi-size Windows ICO icon');
  assert.ok(fs.readFileSync(ps1Path, 'utf8').includes('/ops-baonguyen-9x7k'));
});
