import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  canAccessSystemOperations,
  isStrictAdminSystemSettings,
  isMinhAnhPlannerAccount
} from '../client/src/services/accountSessionEngine.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

function readRel(relPath) {
  return fs.readFileSync(path.join(rootDir, relPath), 'utf8');
}

test('v120 strict Admin-only system settings gate hides ALL system settings from ALL students (including minh_anh), teachers & parents', () => {
  // Admin ONLY
  assert.equal(canAccessSystemOperations({ role: 'admin', username: 'bao_nguyen' }), true);
  assert.equal(isStrictAdminSystemSettings({ role: 'admin', username: 'ops_admin' }), true);

  // ALL student accounts MUST be false (including minh_anh & newly created students)
  assert.equal(canAccessSystemOperations({ role: 'student', username: 'minh_anh', email: 'minhanh@kidsenglish.edu.vn' }), false);
  assert.equal(canAccessSystemOperations({ role: 'student', username: 'nguyenvanngoan', displayName: 'Ngoan' }), false);
  assert.equal(canAccessSystemOperations({ role: 'student', displayName: 'Bé Nguyễn Ngọc Minh Anh' }), false);
  assert.equal(canAccessSystemOperations({ role: 'teacher', username: 'teacher_01' }), false);
  assert.equal(canAccessSystemOperations({ role: 'parent', username: 'parent_user' }), false);
  assert.equal(canAccessSystemOperations(null), false);

  // Minh Anh personal Daily Planner remains intact
  assert.equal(isMinhAnhPlannerAccount({ role: 'student', username: 'minh_anh' }), true);
});

test('v120 Header hides ALL system settings for students (20 Backdrops, Theme, Autopilot, Fold, ChildLock, 30 Cursors, Eco, Density, Cloud-Glass, Fonts) EXCEPT Update', () => {
  const headerSrc = readRel('client/src/components/Header.jsx');

  // 1. Live Update pill & Update button in Tiện Ích MUST remain accessible to ALL students (NOT inside canAccessSystemOps!)
  assert.match(headerSrc, /\{updateState\.hasUpdate && \(\s*<button[\s\S]*?data-header-live-update-pill="true"/);
  assert.match(headerSrc, /data-header-update-btn="true"/);
  assert.match(headerSrc, /const openUpdate = \(\) => setIsUpdateModalOpen\(true\);/);
  // Ensure data-header-update-btn appears BEFORE the Admin-only fold/childlock block in Tiện Ích
  const updateBtnPos = headerSrc.indexOf('data-header-update-btn="true"');
  const foldBtnPos = headerSrc.indexOf('data-system-fold-toggle="true"', updateBtnPos);
  assert.ok(updateBtnPos > 0 && foldBtnPos > updateBtnPos, 'Update button must stay outside Admin-only system-ops block');

  // 2. Backdrop popover & global event strictly gated to Admin
  assert.match(headerSrc, /const openBackdropStudio = \(\) => \{\s*if \(!canAccessSystemOps\) return;/);
  assert.match(headerSrc, /\{canAccessSystemOps && \(\s*<div className="relative">\s*<button[\s\S]*?data-header-quick-backdrop-btn="true"/);

  // 3. ThemeModeToggle strictly gated to Admin (desktop + mobile)
  const themeMatches = [...headerSrc.matchAll(/<ThemeModeToggle/g)];
  assert.ok(themeMatches.length >= 2, 'Header keeps ThemeModeToggle for Admin desktop + mobile');
  for (const m of themeMatches) {
    const before = headerSrc.slice(Math.max(0, m.index - 220), m.index);
    assert.match(before, /canAccessSystemOps/, 'Every ThemeModeToggle in Header must be gated by canAccessSystemOps');
  }

  // 4. Density, Cloud-Glass, 20 Backdrops Studio, Vietnamese Font Studio, Autopilot, Eco Sleep, 30 Cursors all strictly gated to Admin
  for (const marker of [
    'data-header-autopilot-btn="true"',
    'data-header-autopilot-panel="true"',
    'data-header-autosleep-btn="true"',
    'data-header-cursor-picker-btn="true"',
    'data-header-density-toggle="true"',
    'data-header-cloud-glass-studio="true"',
    'data-header-20-backdrops-studio="true"',
    'data-header-font-studio="true"'
  ]) {
    const idx = headerSrc.indexOf(marker);
    assert.ok(idx > 0, `Header must contain ${marker} for Admin`);
  }
  assert.doesNotMatch(headerSrc, /\{!canAccessSystemOps && \(\s*<>[\s\S]*?data-header-cursor-picker-btn/, 'Students must NOT see 30 Cursors picker');
  assert.match(headerSrc, /\{canAccessSystemOps && \(\s*<>\s*\{\/\* Eye-Friendly Compact vs Full Layout Density Switcher \*\/\}[\s\S]*?data-header-density-toggle="true"[\s\S]*?data-header-cloud-glass-studio="true"[\s\S]*?data-header-20-backdrops-studio="true"/);
  assert.match(headerSrc, /\{canAccessSystemOps && \(\s*<div\s+data-header-font-studio="true"/);
});

test('v120 Sidebar, AppLauncher, CommandPalette, HomeHub, MobileHome, AI Drawer & App hide ALL system settings on students EXCEPT App Update', () => {
  // SystemVerticalSidebar: sys_update is NOT systemOpsOnly; sys_vault/sys_eco/sys_session_guard/sys_child_lock/sys_fullscreen/sys_intro ARE systemOpsOnly
  const sidebarSrc = readRel('client/src/components/SystemVerticalSidebar.jsx');
  const sysUpdateBlock = sidebarSrc.slice(sidebarSrc.indexOf("id: 'sys_update'"), sidebarSrc.indexOf("id: 'sys_session_guard'"));
  assert.ok(sysUpdateBlock.length > 40);
  assert.doesNotMatch(sysUpdateBlock, /systemOpsOnly:\s*true/, 'sys_update MUST stay visible to ALL students');
  for (const sysId of ['sys_vault', 'sys_eco', 'sys_session_guard', 'sys_child_lock', 'sys_fullscreen', 'sys_intro']) {
    const start = sidebarSrc.indexOf(`id: '${sysId}'`);
    assert.ok(start > 0, `Sidebar missing ${sysId}`);
    const chunk = sidebarSrc.slice(start, start + 420);
    assert.match(chunk, /systemOpsOnly:\s*true/, `Sidebar ${sysId} must be hidden from students`);
  }

  // AppLauncherDrawer: Update button always visible when onOpenAppUpdate passed; system tools strictly Admin-only
  const launcherSrc = readRel('client/src/components/AppLauncherDrawer.jsx');
  assert.match(launcherSrc, /\{onOpenAppUpdate && \(\s*<button[\s\S]*?data-launcher-update-btn="true"/);
  assert.doesNotMatch(launcherSrc, /canAccessSystemOps && onOpenAppUpdate/, 'AppLauncher Update button must NOT be hidden behind canAccessSystemOps');
  assert.match(launcherSrc, /canAccessSystemOps && onOpenEcoSleep/);
  assert.match(launcherSrc, /canAccessSystemOps && onOpenVault/);
  assert.match(launcherSrc, /canAccessSystemOps && onOpenSessionGuard/);

  // GlobalCommandPalette: includes act_update for ALL users; Vault & Eco stay systemOpsOnly
  const paletteSrc = readRel('client/src/components/GlobalCommandPalette.jsx');
  const actUpdateBlock = paletteSrc.slice(paletteSrc.indexOf("id: 'act_update'"), paletteSrc.indexOf("id: 'act_vault'"));
  assert.ok(actUpdateBlock.includes("kids-open-app-update"), 'CommandPalette must expose App Update to ALL students');
  assert.doesNotMatch(actUpdateBlock, /systemOpsOnly:\s*true/);

  // HomeHubPage & MobileNativeHomeApp: 20 Backdrops button strictly gated to Admin
  const homeSrc = readRel('client/src/components/HomeHubPage.jsx');
  assert.match(homeSrc, /\{canAccessSystemOps && \(\s*<button[\s\S]*?data-home-quick-backdrop-btn="true"/);
  const mobileHomeSrc = readRel('client/src/components/MobileNativeHomeApp.jsx');
  assert.match(mobileHomeSrc, /\{canAccessSystemOps && \(\s*<button[\s\S]*?kids-open-backdrop-studio/);

  // GlobalAiCopilotDrawer: Gemini API Key Settings, admin_ops mode, and 10-layer Root Governance/RAM panel strictly Admin-only
  const aiSrc = readRel('client/src/components/GlobalAiCopilotDrawer.jsx');
  assert.match(aiSrc, /\{isAdminUser && showSettings && \(/);
  assert.match(aiSrc, /AI_MODES\.filter\(\(m\) => isAdminUser \|\| m\.id !== 'admin_ops'\)/);
  assert.match(aiSrc, /\{isAdminUser && \(\s*<div\s+data-ai-root-governance-panel="true"/);

  // App.jsx: AutoSleep, SmartError, Vault, Eco, CursorPicker gated by canAccessSystemOps; UpdateCountdownPill ALWAYS visible
  const appSrc = readRel('client/src/App.jsx');
  assert.match(appSrc, /\{canAccessSystemOps && <AutoSleepStatusPill/);
  assert.match(appSrc, /\{canAccessSystemOps && cursorPickerOpen && \(\s*<CuteCursorPickerModal/);
  assert.match(appSrc, /<UpdateCountdownPill \/>/);
});
