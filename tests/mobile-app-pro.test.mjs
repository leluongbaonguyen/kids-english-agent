import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

function readText(relPath) {
  return fs.readFileSync(path.resolve(relPath), 'utf8');
}

test('Mobile App Pro CSS system is imported, balanced, zero-lag (no backdrop-filter/infinite) & defines even-grid tokens', () => {
  const indexCss = readText('client/src/index.css');
  const mobCss = readText('client/src/styles/mobileAppPro.css');

  assert.ok(
    indexCss.includes('@import "./styles/mobileAppPro.css";'),
    'client/src/index.css must import ./styles/mobileAppPro.css'
  );

  const noComments = mobCss.replace(/\/\*[\s\S]*?\*\//g, '');
  assert.ok(!noComments.includes('backdrop-filter'), 'mobileAppPro.css must not use backdrop-filter');
  assert.ok(!noComments.includes('infinite'), 'mobileAppPro.css must not add infinite CSS animations');

  let depth = 0;
  let minDepth = 0;
  for (const ch of noComments) {
    if (ch === '{') depth += 1;
    else if (ch === '}') {
      depth -= 1;
      if (depth < minDepth) minDepth = depth;
    }
  }
  assert.equal(minDepth, 0, 'mobileAppPro.css must not have unmatched closing braces');
  assert.equal(depth, 0, `mobileAppPro.css must have balanced braces (net=${depth})`);

  for (const token of [
    '--mob-gutter',
    '--mob-header-clearance',
    '--mob-dock-clearance',
    '[data-even-mobile="true"] > :last-child:nth-child(odd)',
    '.app-fixed-header',
    '.app-main-scroll-pad',
    '.mobile-bottom-bar',
    'safe-area-inset-top',
    'safe-area-inset-bottom',
    'orientation: landscape'
  ]) {
    assert.ok(mobCss.includes(token), `mobileAppPro.css missing required token/rule: ${token}`);
  }
});

test('Mobile App Shell (Header, Bottom Dock, Breadcrumb, Launcher, Sidebar) is clean, uncluttered & even', () => {
  const headerSrc = readText('client/src/components/Header.jsx');
  const locBarSrc = readText('client/src/components/PageLocationBar.jsx');
  const launcherSrc = readText('client/src/components/AppLauncherDrawer.jsx');
  const dockSrc = readText('client/src/components/MobileBottomBar.jsx');
  const sidebarSrc = readText('client/src/components/SystemVerticalSidebar.jsx');

  // Header shows current page title on mobile, hides desktop-only autopilot/cursor/kbd clutter
  assert.ok(headerSrc.includes('data-mobile-route-title="true"'), 'Header must render mobile route title');
  assert.ok(headerSrc.includes('hidden sm:inline-flex'), 'Header must hide standalone Autopilot pill on mobile (<sm)');
  assert.ok(headerSrc.includes('data-even-mobile="true"'), 'Header tools popover must use data-even-mobile guard');

  // PageLocationBar collapses duplicate title on mobile while keeping contextual strip
  assert.ok(locBarSrc.includes('hidden md:inline'), 'PageLocationBar must hide redundant desktop breadcrumb on mobile');
  assert.ok(locBarSrc.includes('data-even-mobile="true"'), 'PageLocationBar next-steps grid must be even on mobile');

  // AppLauncherDrawer keeps even 6 EN + 4 ZH + 8 Media/Game items for all accounts
  assert.ok(launcherSrc.includes("'__longman__'"), 'AppLauncherDrawer EN group must be balanced to 6 items with __longman__');
  assert.ok(launcherSrc.includes("'__study_clock__'"), 'AppLauncherDrawer Media/Game group must stay 8 items via __study_clock__ fallback');
  assert.ok(launcherSrc.includes('data-even-mobile="true"'), 'AppLauncherDrawer grids must have data-even-mobile guard');

  // MobileBottomBar preserves 5 slots and native dock geometry
  assert.equal((dockSrc.match(/^\s+id: '/gm) || []).length, 5, 'MobileBottomBar must maintain exact 5 bottom tabs');
  assert.ok(dockSrc.includes('rounded-[22px]'), 'MobileBottomBar must use native rounded-22 floating dock');

  // Mobile sidebar drawer fits cleanly within phone viewport
  assert.ok(sidebarSrc.includes('w-[min(84vw,304px)]'), 'Mobile sidebar drawer width must stay <= 84vw/304px');
});

test('All mobile floating overlays clear the bottom dock & key modals use native mobile bottom-sheet', () => {
  const clearFiles = [
    'client/src/components/AutoSleepStatusPill.jsx',
    'client/src/components/VietnameseTtsStatusPill.jsx',
    'client/src/components/BackgroundMusicPlayer.jsx',
    'client/src/components/DailyAlarmOverlay.jsx',
    'client/src/components/GlobalZoomClassroomStudio.jsx'
  ];

  for (const file of clearFiles) {
    const src = readText(file);
    assert.ok(
      src.includes('env(safe-area-inset-bottom,0px)+8'),
      `${file} must clear the MobileBottomBar with safe-area-inset-bottom + 80px+ on <md`
    );
  }

  const chatSrc = readText('client/src/components/CommunityChatModal.jsx');
  const dictSrc = readText('client/src/components/BilingualDictionaryModal.jsx');
  const aiSrc = readText('client/src/components/GlobalAiCopilotDrawer.jsx');
  const pagSrc = readText('client/src/components/PaginationControl.jsx');

  assert.ok(chatSrc.includes('mobileSheet'), 'CommunityChatModal must use native mobileSheet');
  assert.ok(dictSrc.includes('mobileSheet'), 'BilingualDictionaryModal must use native mobileSheet');
  assert.ok(!dictSrc.includes('backdrop-blur-xl'), 'BilingualDictionaryModal must not use heavy backdrop-blur-xl');
  assert.ok(aiSrc.includes('grid-cols-2 sm:grid-cols-3'), 'GlobalAiCopilotDrawer 6 modes must use 2x3 grid on mobile');
  assert.ok(pagSrc.includes('sm:hidden'), 'PaginationControl must render compact native mobile pagination row');
});

test('All major pages enforce strictly even mobile grids with zero orphan slots & SW cache bumped', () => {
  const homeSrc = readText('client/src/components/HomeHubPage.jsx');
  const arenaSrc = readText('client/src/components/SuperArenaPage.jsx');
  const mapSrc = readText('client/src/components/Campaign300MapPanel.jsx');
  const vocabSrc = readText('client/src/components/FullSystemVocabularyView.jsx');
  const zhSrc = readText('client/src/components/ChineseDictionaryPage.jsx');
  const plannerSrc = readText('client/src/components/DailyPlannerPage.jsx');
  const pathSrc = readText('client/src/components/Detailed6LevelPathPage.jsx');
  const videoSrc = readText('client/src/components/BilingualVideoAcademyPage.jsx');
  const ipaSrc = readText('client/src/components/PhoneticMasterChartsPage.jsx');
  const swSrc = readText('client/public/sw.js');

  // HomeHubPage: exact 16 runtime quickTools for ALL accounts (15 static + 1 ternary branch = 16 rendered) & 2x2 Master Hubs on mobile
  const quickMatch = homeSrc.match(/const quickTools = \[([\s\S]*?)\];/);
  assert.ok(quickMatch, 'HomeHubPage must declare quickTools array');
  const hasPlannerSwap = quickMatch[1].includes('canUseDailyPlanner') && quickMatch[1].includes("'daily_planner'") && quickMatch[1].includes("'chinese_dict'");
  assert.ok(hasPlannerSwap, 'HomeHubPage quickTools must swap daily_planner/chinese_dict via ternary to stay strictly 16 items for all accounts');
  const literalCount = (quickMatch[1].match(/\bid:\s*'/g) || []).length;
  const runtimeCount = hasPlannerSwap ? literalCount - 1 : literalCount;
  assert.equal(runtimeCount, 16, `HomeHubPage quickTools must evaluate to exact 16 items (even 8x2 mobile / 4x4 desktop), got ${runtimeCount}`);
  assert.ok(homeSrc.includes('grid-cols-2 lg:grid-cols-4'), 'HomeHubPage 4 Master Hubs must render 2x2 on mobile');

  // Even grids across major feature pages
  assert.ok(arenaSrc.includes('data-even-mobile="true"'), 'SuperArenaPage must guard dynamic grids with data-even-mobile');
  assert.ok(mapSrc.includes('grid-cols-2 lg:grid-cols-4'), 'Campaign300MapPanel 4 realm milestones must be 2x2 on mobile');
  assert.ok(vocabSrc.includes('grid-cols-5 lg:grid-cols-10'), 'FullSystemVocabularyView 10 levels must be 5x2 on mobile');
  assert.ok(zhSrc.includes('data-even-mobile="true"'), 'ChineseDictionaryPage must use data-even-mobile guard');
  assert.ok(plannerSrc.includes('grid-cols-7'), 'DailyPlannerPage 7 weekdays must fit in 1 full-width 7-col row');
  assert.ok(pathSrc.includes('data-even-mobile="true"'), 'Detailed6LevelPathPage 5 tabs & KPIs must use data-even-mobile guard');
  assert.ok(videoSrc.includes('data-even-mobile="true"'), 'BilingualVideoAcademyPage header actions must use data-even-mobile guard');
  assert.ok(ipaSrc.includes('grid-cols-2 lg:grid-cols-4'), 'PhoneticMasterChartsPage 4 mode & Pinyin switchers must be 2x2 on mobile');

  // Service worker cache bumped (>= v41) so mobile PWAs pick up new mobile CSS immediately
  assert.match(swSrc, /const CACHE_VERSION = 'v(4[1-9]|[5-9]\d|\d{3,})';/, 'sw.js CACHE_VERSION must be >= v41');
});
