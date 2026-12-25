import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

test('No automatic exit to LandingIntroHero: root/reload stays in Loading & exact active tab', () => {
  const appSrc = fs.readFileSync(path.join(rootDir, 'client/src/App.jsx'), 'utf8');
  const htmlSrc = fs.readFileSync(path.join(rootDir, 'client/index.html'), 'utf8');
  const skelSrc = fs.readFileSync(path.join(rootDir, 'client/src/components/LoadingSkeleton.jsx'), 'utf8');
  const retrySrc = fs.readFileSync(path.join(rootDir, 'client/src/utils/lazyWithRetry.js'), 'utf8');
  const updateSrc = fs.readFileSync(path.join(rootDir, 'client/src/services/appUpdateService.js'), 'utf8');

  // 1. Instant 0ms Loading screen in index.html & sleek AppShellSkeleton
  assert.ok(htmlSrc.includes('data-boot-loading="true"'), 'index.html must show an instant 0ms Loading screen before React mounts');
  assert.ok(skelSrc.includes('data-app-loading-screen="true"'), 'AppShellSkeleton must render unified branded Loading screen');

  // 2. getTabFromHash must NEVER require guardOn to keep authenticated users out of Intro, and root `/` must NOT default to Intro
  const hashFnStart = appSrc.indexOf('const getTabFromHash = () =>');
  const hashFnEnd = appSrc.indexOf('function MainAppContent(');
  assert.ok(hashFnStart !== -1 && hashFnEnd > hashFnStart);
  const hashFnSrc = appSrc.slice(hashFnStart, hashFnEnd);
  assert.ok(!hashFnSrc.includes('if (authed && guardOn)'), 'Authenticated root/reload must NEVER depend on sessionLock toggle to avoid Intro bounce');
  assert.ok(hashFnSrc.includes('getLastValidSavedTab()'), 'Authenticated reload must restore exact saved active tab');
  assert.ok(
    hashFnSrc.includes("return hash === 'intro' || hash === 'gioi-thieu' ? 'intro' : 'auth';"),
    'Root `/` without auth must go directly to Login (auth), never auto-dump to Intro'
  );

  // 3. Authenticated users can ONLY render LandingIntroHero when manualIntroOpen is explicitly true
  assert.ok(appSrc.includes('const [manualIntroOpen, setManualIntroOpen] = useState(false);'));
  assert.ok(appSrc.includes("if (activeTab === 'intro' && (!isAuthenticated || manualIntroOpen) && !isChildLocked)"));
  assert.ok(
    appSrc.includes("if (isAuthenticated && activeTab === 'intro' && !manualIntroOpen && !allowIntroPeekRef.current)"),
    'Authenticated user stranded on intro must render Loading while recovering saved tab'
  );

  // 4. Reload / SW Update triggers Loading screen via APP_RELOADING_EVENT (never jumps to Intro)
  assert.ok(retrySrc.includes("export const APP_RELOADING_EVENT = 'kids-app-reloading';"));
  assert.ok(appSrc.includes('APP_RELOADING_EVENT') && appSrc.includes('if (appReloadingReason)'));
  assert.ok(updateSrc.includes('APP_RELOADING_EVENT'));

  // 5. handleHashChange must unconditionally block auto-bounce to intro while authenticated
  const hashChangeStart = appSrc.indexOf('const handleHashChange = () =>');
  const hashChangeEnd = appSrc.indexOf('const renderSessionGuardModal =');
  const hashChangeSrc = appSrc.slice(hashChangeStart, hashChangeEnd);
  assert.ok(
    hashChangeSrc.includes('if (isAuthenticated && wantsIntroOrAuth && !allowIntroPeekRef.current)'),
    'hashchange must block accidental intro bounce for all authenticated users'
  );
});
