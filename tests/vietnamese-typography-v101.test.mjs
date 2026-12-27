import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const readText = (rel) => fs.readFileSync(path.join(rootDir, rel), 'utf8');

test('v101 Native Vietnamese fonts (Be Vietnam Pro 900, Playfair Display, Nunito) eliminate mid-word fallback', () => {
  const htmlSrc = readText('client/index.html');
  const indexCss = readText('client/src/index.css');
  const bannerCss = readText('client/src/styles/liveBroadcastBanner.css');
  const bannerSrc = readText('client/src/components/SystemLiveAdBanner.jsx');
  const adminSrc = readText('client/src/components/AdminDashboardView.jsx');
  const workerSrc = readText('worker/systemAdminDO.js');
  const swSrc = readText('client/public/sw.js');

  assert.ok(htmlSrc.includes('Be+Vietnam+Pro:wght@400;500;600;700;800;900'), 'Must load true 900 weight for Be Vietnam Pro');
  assert.ok(htmlSrc.includes('Playfair+Display:wght@600;700;800;900'));
  assert.ok(htmlSrc.includes('Nunito:wght@600;700;800;900'));

  assert.ok(indexCss.includes("--font-display: 'Be Vietnam Pro'"), 'Display font must lead with Be Vietnam Pro');
  assert.ok(indexCss.includes("--font-heading: 'Be Vietnam Pro'"), 'Heading font must lead with Be Vietnam Pro');
  assert.ok(indexCss.includes('-webkit-font-smoothing: antialiased;'));

  assert.ok(bannerCss.includes('.lb-font-vietnam') && bannerCss.includes('.lb-font-serif') && bannerCss.includes('.lb-font-round'));
  assert.ok(bannerSrc.includes('announcementFont'));
  assert.ok(adminSrc.includes('announcementFont'));
  assert.ok(workerSrc.includes('validAnnFonts'));
  assert.ok(swSrc.includes("CACHE_VERSION = 'v109'"));
});
