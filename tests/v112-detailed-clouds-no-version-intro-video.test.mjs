import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const readUtf8 = (relPath) => fs.readFileSync(path.join(ROOT, relPath), 'utf8');

test('v112 Sparse Ultra-Detailed Ornamental Ruyi Cloud Veins cover Cosmic Dark & Soft Daylight cleanly without tiling or blur', () => {
  const cloudCss = readUtf8('client/src/styles/cloudFrostTheme.css');
  const backdropJsx = readUtf8('client/src/components/KawaiiStaticBackdrop.jsx');

  // Detailed multi-path Ruyi cloud corner SVGs (both TL & BR + card corner scroll)
  assert.ok(cloudCss.includes('--cloud-corner-tl: url("data:image/svg+xml,'));
  assert.ok(cloudCss.includes('--cloud-corner-br: url("data:image/svg+xml,'));
  assert.ok(cloudCss.includes('--cloud-card-vein: url("data:image/svg+xml,'));
  // Dedicated Daylight jewel-tinted cloud vein tokens
  assert.match(cloudCss, /html\[data-theme="daylight"\][\s\S]{0,400}--cloud-corner-tl-gentle: url\("data:image\/svg\+xml,/);
  assert.match(cloudCss, /html\[data-theme="daylight"\][\s\S]{0,5000}--cloud-corner-br-gentle: url\("data:image\/svg\+xml,/);

  // Panels use strictly 2 opposite corners (left top + right bottom, no-repeat) — zero tiled grid behind text!
  assert.ok(cloudCss.includes('background-position: left top, right bottom, center !important;'));
  assert.ok(cloudCss.includes('background-repeat: no-repeat, no-repeat, no-repeat !important;'));
  assert.equal(/background-image:[^;]*var\(--cloud-vein-tile/.test(cloudCss), false, 'Must not apply repeating cloud tile grid over content');

  // Zero active backdrop-filter across cloudFrostTheme.css
  assert.equal(/backdrop-filter\s*:(?!\s*none\b)/i.test(cloudCss), false);

  // Global static backdrop has 2 calm detailed Ruyi cloud scrolls with 0% CPU
  assert.ok(backdropJsx.includes('Upper-Left Detailed Ruyi Silk Cloud Scroll'));
  assert.ok(backdropJsx.includes('Mid-Right Mirrored Detailed Ruyi Silk Cloud Scroll'));
});

test('v112 Visible version labels are completely removed across system UI & manifest', () => {
  const manifest = readUtf8('client/public/manifest.json');
  assert.equal(/\bV20\.0\b/i.test(manifest), false, 'manifest.json must not display V20.0');

  const uiFiles = [
    'client/src/components/LandingIntroHero.jsx',
    'client/src/components/SystemVerticalSidebar.jsx',
    'client/src/components/AppLauncherDrawer.jsx',
    'client/src/components/PageLocationBar.jsx',
    'client/src/components/GlobalCommandPalette.jsx',
    'client/src/components/GlobalAiCopilotDrawer.jsx',
    'client/src/components/GlobalAiCopilotWidget.jsx',
    'client/src/components/SuperArenaPage.jsx',
    'client/src/components/ExamRulesGuidePage.jsx',
    'client/src/components/PhoneticMasterChartsPage.jsx',
    'client/src/components/UserVaultStatusModal.jsx',
    'client/src/components/AdminSuperCrudStudioModal.jsx',
    'client/src/components/ExcelImportWizardModal.jsx'
  ];

  for (const rel of uiFiles) {
    const src = readUtf8(rel)
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/^\s*\/\/.*$/gm, '');
    assert.equal(src.includes('{APP_VERSION}'), false, `${rel} must not render {APP_VERSION}`);
    assert.equal(/\bV20\.0\b|\bV21\.0\b|\bV14\.0\b|\bV9\.0\b|\bV86\b|\bv71\b/.test(src), false, `${rel} must not display legacy version labels`);
  }

  const updateModal = readUtf8('client/src/components/AppUpdateModal.jsx');
  assert.equal(updateModal.includes('{state.appVersion}'), false, 'AppUpdateModal must not show raw appVersion badge');
  assert.equal(updateModal.includes('{state.currentBuildId}'), false, 'AppUpdateModal must not display raw currentBuildId');

  const liveCfg = readUtf8('client/src/services/liveSystemConfig.js');
  assert.equal(liveCfg.includes("versionLabel: 'V20.0"), false);
  assert.equal(liveCfg.includes('Học Viện Song Ngữ V20.0'), false);
});

test('v112 First marketing intro video is web-optimized (<25 MiB), auto-plays on Intro page with instant Skip & SW Range bypass', () => {
  const videoPath = path.join(ROOT, 'client/public/media/kids-academy-intro-commercial.mp4');
  const posterPath = path.join(ROOT, 'client/public/media/kids-academy-intro-poster.jpg');
  const vttPath = path.join(ROOT, 'client/public/media/kids-academy-intro-commercial.vtt');

  assert.ok(fs.existsSync(videoPath), 'Intro marketing MP4 must exist in client/public/media/');
  assert.ok(fs.existsSync(posterPath), 'Intro marketing poster JPG must exist in client/public/media/');
  assert.ok(fs.existsSync(vttPath), 'Intro marketing Vietnamese VTT must exist in client/public/media/');

  const videoSize = fs.statSync(videoPath).size;
  assert.ok(videoSize > 5_000_000, `Video file looks unexpectedly small (${videoSize} bytes)`);
  assert.ok(videoSize < 25 * 1024 * 1024, `Video exceeds Cloudflare 25 MiB asset limit (${videoSize} bytes)`);

  const vttSrc = fs.readFileSync(vttPath, 'utf8');
  assert.ok(vttSrc.startsWith('WEBVTT'));
  assert.equal(vttSrc.includes('V20.0'), false, 'Subtitles must not display V20.0');

  const modalSrc = readUtf8('client/src/components/IntroMarketingVideoModal.jsx');
  assert.ok(modalSrc.includes('/media/kids-academy-intro-commercial.mp4'));
  assert.ok(modalSrc.includes('data-intro-video-overlay="true"'));
  assert.ok(modalSrc.includes('data-intro-video-skip="true"'));
  assert.ok(modalSrc.includes('data-intro-video-unmute="true"'));
  assert.ok(modalSrc.includes('Bỏ qua'));

  const landingSrc = readUtf8('client/src/components/LandingIntroHero.jsx');
  assert.ok(landingSrc.includes('IntroMarketingVideoModal'));
  assert.ok(landingSrc.includes('useState(true)'), 'Intro video modal must auto-open when entering Trang Giới Thiệu');
  assert.ok(landingSrc.includes('data-intro-replay-video-btn="true"'));
  assert.ok(landingSrc.includes('data-intro-video-showcase-card="true"'));

  const swJs = readUtf8('client/public/sw.js');
  assert.ok(swJs.includes("const CACHE_VERSION = 'v112';"));
  assert.ok(swJs.includes("url.pathname.startsWith('/media/')"), 'Service Worker must bypass /media/ for HTTP 206 video streaming');

  const wranglerToml = readUtf8('wrangler.toml');
  assert.ok(wranglerToml.includes('run_worker_first = ["/media/*"]'), 'wrangler.toml must route /media/* through Worker for iOS Safari HTTP 206 Range streaming');

  const workerIdx = readUtf8('worker/index.js');
  assert.ok(workerIdx.includes("url.pathname.startsWith('/media/')"));
  assert.ok(workerIdx.includes('status: 206'));
  assert.ok(workerIdx.includes("'Accept-Ranges', 'bytes'"));
});
