import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

test('SystemVerticalSidebar covers 100% of learning routes, tools, system controls & strict Minh-Anh planner gate', async () => {
  const sidebarPath = path.join(rootDir, 'client/src/components/SystemVerticalSidebar.jsx');
  const src = await readFile(sidebarPath, 'utf8');

  // Verify every student learning route in the platform is included in the vertical sidebar
  const requiredRouteIds = [
    'home',
    'daily_planner',
    'detailed_path',
    'flashcards',
    'english_theory',
    'poster',
    'phonetics',
    'chinese_dict',
    'chinese_theory',
    'chinese_writing',
    'super_arena',
    'memory_game',
    'games',
    'co_study',
    'video_academy',
    'video_composer'
  ];
  for (const routeId of requiredRouteIds) {
    assert.ok(src.includes(`id: '${routeId}'`), `SystemVerticalSidebar must include route "${routeId}"`);
  }
  assert.ok(!src.includes("id: 'review_cycles'"), 'SystemVerticalSidebar must NOT include retired review_cycles');
  assert.ok(!src.includes("id: 'zh_flip_game'"), 'SystemVerticalSidebar must NOT include retired zh_flip_game');

  // Strict privacy/isolation rule: daily_planner MUST be gated by minhAnhOnly & canUseDailyPlanner
  assert.ok(
    src.includes("id: 'daily_planner'") && src.includes('minhAnhOnly: true'),
    'daily_planner item must declare minhAnhOnly: true'
  );
  assert.ok(
    src.includes('!item.minhAnhOnly || canUseDailyPlanner'),
    'SystemVerticalSidebar must hide daily_planner whenever canUseDailyPlanner is false'
  );

  // Verify all key system utilities & tools are exposed
  for (const requiredToken of [
    'kids-open-ai-copilot',
    'kids-open-bilingual-dict',
    'kids-open-voice-studio',
    'kids-toggle-bgm-player',
    'kids-open-app-update',
    'reclaimInactiveRouteCachesNow',
    'vocab_book',
    'avatar_pet',
    'parent_dashboard',
    'onOpenLongman',
    'onOpenHomework',
    'onOpenUserProfile',
    'onOpenVault',
    'onOpenEcoSleep',
    'onOpenSessionGuard',
    'onLogout'
  ]) {
    assert.ok(src.includes(requiredToken), `SystemVerticalSidebar must wire "${requiredToken}"`);
  }

  // Verify 3 collapsible desktop modes + floating reopen tab + mobile drawer + performance invariants
  assert.ok(src.includes('SIDEBAR_MODE_STORAGE_KEY'), 'Must persist sidebar mode in localStorage');
  assert.ok(
    src.includes("'expanded'") && src.includes("'collapsed'") && src.includes("'hidden'"),
    'Must support expanded, collapsed icon-rail, and completely hidden modes'
  );
  assert.ok(src.includes('data-sidebar-edge-trigger="true"'), 'Must render a 1-click left-edge reopen tab when hidden');
  assert.ok(src.includes('data-system-vertical-sidebar="mobile"') && src.includes('createPortal('), 'Must portal mobile/tablet vertical drawer to document.body above bottom dock and music player');
  assert.ok(src.includes('export const SystemVerticalSidebar = memo('), 'Must be memoized for 60 FPS');
  assert.ok(
    !/<canvas|requestAnimationFrame|setInterval|backdrop-blur/i.test(src),
    'SystemVerticalSidebar must stay lightweight (no canvas, RAF, intervals, or expensive backdrop-blur)'
  );
  assert.ok(
    !src.includes('kidsVocabularyDatabase.js') && !src.includes('hanziWritingCatalog.js'),
    'SystemVerticalSidebar must NOT statically import heavy vocabulary/hanzi catalogs'
  );
});

test('App.jsx, Header.jsx, KidsEnglishDashboard.jsx & index.css integrate SystemVerticalSidebar cleanly', async () => {
  const [appSrc, headerSrc, dashSrc, cssSrc] = await Promise.all([
    readFile(path.join(rootDir, 'client/src/App.jsx'), 'utf8'),
    readFile(path.join(rootDir, 'client/src/components/Header.jsx'), 'utf8'),
    readFile(path.join(rootDir, 'client/src/components/KidsEnglishDashboard.jsx'), 'utf8'),
    readFile(path.join(rootDir, 'client/src/index.css'), 'utf8')
  ]);

  assert.ok(appSrc.includes('<SystemVerticalSidebar'), 'App.jsx must mount SystemVerticalSidebar');
  assert.ok(appSrc.includes("keyLower === 'm'") && appSrc.includes('e.altKey'), 'App.jsx must bind Alt+M toggle shortcut');
  assert.ok(appSrc.includes('min-w-0 flex-1 flex flex-col items-stretch'), 'App.jsx main column must use min-w-0 flex-1 to prevent horizontal overflow');
  assert.ok(headerSrc.includes('data-sidebar-header-toggle="true"'), 'Header.jsx must render the vertical sidebar toggle button');
  assert.ok(
    !headerSrc.includes('aria-label="Điều hướng chính"') && !headerSrc.includes('visiblePrimaryNavItems'),
    'Header.jsx must NOT render the removed horizontal primary navigation bar'
  );
  assert.ok(headerSrc.includes('kids-open-voice-studio'), 'Header.jsx must handle kids-open-voice-studio event');
  assert.ok(dashSrc.includes('extraModalReq'), 'KidsEnglishDashboard.jsx must support extraModalReq for Vocab Book / Avatar Pet / Parent Report');
  assert.ok(
    cssSrc.includes('.system-vsidebar') &&
      !cssSrc.includes('html[data-theme="daylight"]') &&
      cssSrc.includes('.music-player-anchor'),
    'index.css must style SystemVerticalSidebar for Cosmic Dark-Only mode and auto-offset the music dock cleanly'
  );
});
