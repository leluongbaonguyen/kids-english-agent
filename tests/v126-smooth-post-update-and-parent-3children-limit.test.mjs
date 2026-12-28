import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const readText = (rel) => fs.readFileSync(path.join(rootDir, rel), 'utf8');

test('v126.1 Zero-Lag Post-Update Engine Preserves Max Quality (No Mass-DOM Animation Bomb, Font Cache Kept, Asset Pre-Warm & Idle Defer)', () => {
  const pulseCss = readText('client/src/styles/systemGentlePulse.css');
  const pulseJs = readText('client/src/services/systemPulseState.js');
  const updateSvc = readText('client/src/services/appUpdateService.js');
  const mainJsx = readText('client/src/main.jsx');

  // Must NOT mass-animate .studio-card / .kawaii-kpi-card / .glass-card on data-just-updated!
  assert.ok(!pulseCss.includes('.kawaii-kpi-card'), 'systemGentlePulse.css must not mass-animate KPI cards right after update');
  assert.ok(!pulseCss.includes('.studio-card'), 'systemGentlePulse.css must not mass-animate studio cards right after update');
  assert.ok(!/backdrop-filter\s*:/i.test(pulseCss), 'Zero backdrop-filter in systemGentlePulse.css');
  assert.ok(pulseJs.includes('JUST_UPDATED_GLOW_MS = 4200'), 'Post-update glow must stay brief (4.2s)');

  // Update engine preserves local font cache & pre-warms fresh index JS/CSS BEFORE reload
  assert.ok(updateSvc.includes('kids-academy-fonts'), 'Must preserve local Vietnamese font cache during app update');
  assert.ok(updateSvc.includes('_prewarm='), 'Must pre-warm fresh index.html + critical assets before reload');

  // Boot defers non-visual background tasks until after initial 2 painted frames
  assert.ok(mainJsx.includes('requestAnimationFrame') && mainJsx.includes('runDeferredBootTasks'));
});

test('v126.2 Strict Max-3-Students-Per-Parent Enforcement in SQLite Backend & Worker Routes', () => {
  const doSrc = readText('worker/systemAdminDO.js');
  const workerSrc = readText('worker/index.js');

  assert.ok(doSrc.includes('MAX_STUDENTS_PER_PARENT = 3'), 'SQLite must define strict MAX_STUDENTS_PER_PARENT = 3');
  assert.ok(doSrc.includes('MAX_PARENT_CHILDREN_REACHED'), 'SQLite must reject 4th child link with MAX_PARENT_CHILDREN_REACHED');
  assert.ok(doSrc.includes('parentLinkChildByCredentials') && doSrc.includes('verifyPasswordWithUpgrade'), 'Self-link must verify child real password via PBKDF2');
  assert.ok(doSrc.includes('parentUnlinkChild'));
  assert.ok(doSrc.includes('studentRows = studentRows.slice(0, 3)'));

  assert.ok(workerSrc.includes("url.pathname === '/api/v1/parent/link-child' && method === 'POST'"));
  assert.ok(workerSrc.includes("url.pathname.startsWith('/api/v1/parent/link-child/') && method === 'DELETE'"));
});

test('v126.3 Parent-Student (Max 3) Linking UI Present in Admin Users Tab, SuperAdmin Panel & Parent Console', () => {
  const adminDash = readText('client/src/components/AdminDashboardView.jsx');
  const superAdmin = readText('client/src/components/SuperAdminCommandPanel.jsx');
  const parentPortal = readText('client/src/components/ParentPortalPage.jsx');

  assert.ok(adminDash.includes('data-admin-users-parent-link-panel="true"') && adminDash.includes('/3 con'));
  assert.ok(superAdmin.includes('Tối Đa 3 Con / 1 Phụ Huynh') && superAdmin.includes('parentCnt >= 3'));
  assert.ok(parentPortal.includes('data-parent-family-links="true"') && parentPortal.includes('/api/v1/parent/link-child'));
  assert.ok(parentPortal.includes('maxChildrenLimit'));
});
