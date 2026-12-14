import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { extractApiErrorMessage } from '../client/src/services/apiClient.js';
import { applyUiTheme, UI_THEMES } from '../client/src/services/themeEngine.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

test('apiClient error extraction handles both Express object and Worker string envelopes', () => {
  assert.equal(extractApiErrorMessage({ error: 'Sai mật khẩu' }), 'Sai mật khẩu');
  assert.equal(extractApiErrorMessage({ error: { code: 'FORBIDDEN', message: 'Yêu cầu quyền admin' } }), 'Yêu cầu quyền admin');
  assert.equal(extractApiErrorMessage({ message: 'Fallback msg' }), 'Fallback msg');
  assert.equal(extractApiErrorMessage(null, 'Default'), 'Default');
});

test('themeEngine supports dual Cosmic and Daylight themes cleanly', () => {
  assert.ok(UI_THEMES.cosmic && UI_THEMES.daylight);
  assert.equal(applyUiTheme('daylight', false), 'daylight');
  assert.equal(applyUiTheme('cosmic', false), 'cosmic');
  assert.equal(applyUiTheme('invalid_theme', false), 'cosmic');
});

test('Frontend architecture invariants: boot decoupling, no Dashboard tab-remount, Vault auth exclusion & balanced 10-slot nav', async () => {
  const appSrc = await readFile(path.join(rootDir, 'client/src/App.jsx'), 'utf8');
  assert.ok(appSrc.includes("from './utils/hanziEvents.js'"), 'App.jsx must import OPEN_HANZI_WRITING_EVENT from lightweight hanziEvents.js');
  assert.ok(!appSrc.includes("from './utils/hanziWritingCatalog.js'"), 'App.jsx must NOT statically import hanziWritingCatalog.js (1.25 MB boot regression)');
  assert.ok(!appSrc.includes('key={`${effectiveActiveTab}_${currentAccountId}`}'), 'App.jsx must NOT remount KidsEnglishDashboard on tab switch');
  assert.ok(appSrc.includes('purgeAuthKeysFromVault'), 'App.jsx handleLogout must purge auth keys from IndexedDB Vault');
  assert.ok(!appSrc.includes("password: 'admin123'"), 'App.jsx must NOT contain hardcoded admin123 password');

  const vaultSrc = await readFile(path.join(rootDir, 'client/src/services/userStateVault.js'), 'utf8');
  assert.ok(vaultSrc.includes('SENSITIVE_VAULT_EXCLUDED_KEYS'), 'Vault must exclude sensitive tokens/secrets from plaintext backups');
  assert.ok(vaultSrc.includes("'v5_auth_token'") && vaultSrc.includes("'kids_gemini_api_key_v1'"));

  const acctSrc = await readFile(path.join(rootDir, 'client/src/services/accountSessionEngine.js'), 'utf8');
  assert.ok(acctSrc.includes("'kids_earned_stars_2000'"));
  assert.ok(acctSrc.includes("'srs_offline_queue_v1'"));
  assert.ok(acctSrc.includes("'kids_hsk30_daily_review_v16'"));
  assert.ok(acctSrc.includes('cancelPendingCloudProgressSync'));

  const locSrc = await readFile(path.join(rootDir, 'client/src/components/PageLocationBar.jsx'), 'utf8');
  const navBlock = locSrc.match(/export const PRIMARY_NAV_ITEMS = \[([\s\S]*?)\];/);
  assert.ok(navBlock, 'PRIMARY_NAV_ITEMS should exist');
  const navCount = (navBlock[1].match(/\{\s*id:/g) || []).length;
  assert.equal(navCount, 10, `PRIMARY_NAV_ITEMS must have exact 10 symmetric slots (found ${navCount})`);
});
