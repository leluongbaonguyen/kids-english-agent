import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

function readText(relPath) {
  return fs.readFileSync(path.resolve(relPath), 'utf8');
}

test('Universal Even & Equal-Geometry Layout CSS is globally imported, balanced, zero-lag & covers ALL device breakpoints', () => {
  const indexCss = readText('client/src/index.css');
  const evenCss = readText('client/src/styles/universalEvenLayout.css');

  assert.ok(
    indexCss.includes('@import "./styles/universalEvenLayout.css";'),
    'client/src/index.css must globally import ./styles/universalEvenLayout.css'
  );

  const noComments = evenCss.replace(/\/\*[\s\S]*?\*\//g, '');
  assert.ok(!noComments.includes('backdrop-filter'), 'universalEvenLayout.css must never add backdrop-filter overhead');
  assert.ok(!noComments.includes('infinite'), 'universalEvenLayout.css must never add infinite CSS animations');
  assert.ok(!noComments.includes(':has('), 'universalEvenLayout.css must NEVER use expensive :has() selectors that freeze Blink style recalc');
  assert.ok(!noComments.includes('[class*='), 'universalEvenLayout.css must NEVER use wildcard [class*=] attribute substring scans');

  let depth = 0;
  let minDepth = 0;
  for (const ch of noComments) {
    if (ch === '{') depth += 1;
    else if (ch === '}') {
      depth -= 1;
      if (depth < minDepth) minDepth = depth;
    }
  }
  assert.equal(minDepth, 0, 'universalEvenLayout.css must have zero unmatched closing braces');
  assert.equal(depth, 0, `universalEvenLayout.css must have balanced braces (net=${depth})`);

  // Must cover all 5 device breakpoint bands (Phone, Phablet, Tablet, Laptop, Desktop/Ultrawide)
  for (const token of [
    '@media (max-width: 639px)',
    '@media (min-width: 640px) and (max-width: 767px)',
    '@media (min-width: 768px) and (max-width: 1023px)',
    '@media (min-width: 1024px) and (max-width: 1279px)',
    '@media (min-width: 1280px)',
    'grid-auto-rows: 1fr;',
    'align-items: stretch;',
    'min-width: 0;',
    '[data-even-grid="true"]',
    '[data-equal-cards="true"]',
    ':last-child:nth-child(odd)',
    ':nth-child(4n + 1):nth-last-child(2)',
    ':nth-child(6n + 1):nth-last-child(2)',
    ':nth-child(6n + 1):nth-last-child(3)',
    '.even-grid-2',
    '.even-grid-4',
    '.even-grid-6'
  ]) {
    assert.ok(evenCss.includes(token), `universalEvenLayout.css missing required token/rule: ${token}`);
  }
});

test('Core pages, HSK suites, modals, admin panels & games enforce strictly EVEN responsive column progressions (zero odd tablet/desktop splits)', () => {
  const mustHaveEvenGrid = [
    ['client/src/components/DailyScenariosStudioPage.jsx', 'grid-cols-2 sm:grid-cols-4'],
    ['client/src/components/SuperArenaPage.jsx', 'grid-cols-2 xl:grid-cols-6'],
    ['client/src/components/ChineseDictionaryPage.jsx', 'grid-cols-2 lg:grid-cols-6'],
    ['client/src/components/FullSystemVocabularyView.jsx', 'grid-cols-2 md:grid-cols-4 lg:grid-cols-6'],
    ['client/src/components/Detailed6LevelPathPage.jsx', 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-4'],
    ['client/src/components/PhoneticMasterChartsPage.jsx', 'grid-cols-2 sm:grid-cols-4 lg:grid-cols-6'],
    ['client/src/components/Hsk30CurriculumSuite.jsx', 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-4'],
    ['client/src/components/Hsk30VocabBankPanel.jsx', 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'],
    ['client/src/components/HskExamSuite.jsx', 'grid-cols-4 sm:grid-cols-6'],
    ['client/src/components/ChineseTheoryMasterPage.jsx', 'grid-cols-2 sm:grid-cols-6'],
    ['client/src/components/EnglishTheoryMasterPage.jsx', 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'],
    ['client/src/components/LandingIntroHero.jsx', 'grid-cols-2 lg:grid-cols-6'],
    ['client/src/components/Campaign300MapPanel.jsx', 'grid-cols-2 lg:grid-cols-4'],
    ['client/src/components/KidsEnglishDashboard.jsx', 'grid-cols-2 lg:grid-cols-4'],
    ['client/src/components/AdminDashboardView.jsx', 'grid-cols-2 lg:grid-cols-6'],
    ['client/src/components/AdminBackdropStudioPanel.jsx', 'grid-cols-2 sm:grid-cols-4'],
    ['client/src/components/AdminCursorStudioPanel.jsx', 'grid-cols-2 sm:grid-cols-4 xl:grid-cols-6'],
    ['client/src/components/CuteCursorPickerModal.jsx', 'grid-cols-2 sm:grid-cols-4 lg:grid-cols-6'],
    ['client/src/components/UserProfileAuthModal.jsx', 'grid-cols-2 lg:grid-cols-6'],
    ['client/src/components/MistakeNotebookProModal.jsx', 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'],
    ['client/src/components/SmartNotesBoard.jsx', 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-4'],
    ['client/src/components/VocabBookModal.jsx', 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'],
    ['client/src/components/BilingualDictionaryModal.jsx', 'grid-cols-2 lg:grid-cols-6'],
    ['client/src/components/LoadingSkeleton.jsx', 'grid-cols-2 lg:grid-cols-4'],
    ['client/src/components/SuperArenaLeaderboard.jsx', 'grid-cols-2 lg:grid-cols-6'],
    ['client/src/components/games/DinoRunnerArenaGame.jsx', 'grid-cols-2 lg:grid-cols-6'],
    ['client/src/components/games/KnowledgeGardenGame.jsx', 'grid-cols-2 lg:grid-cols-4'],
    ['client/src/components/games/GameLevel100Bar.jsx', 'grid-cols-2 sm:grid-cols-4'],
    ['client/src/components/AvatarPetCustomizationModal.jsx', 'grid-cols-2 sm:grid-cols-4'],
    ['client/src/components/CommunityChatModal.jsx', 'grid-cols-2 sm:grid-cols-4']
  ];

  for (const [rel, expectedCls] of mustHaveEvenGrid) {
    const src = readText(rel);
    assert.ok(src.includes(expectedCls), `${rel} must use strictly even responsive class "${expectedCls}"`);
    if (!rel.endsWith('LoadingSkeleton.jsx')) {
      assert.ok(src.includes('data-even-grid="true"'), `${rel} must declare data-even-grid="true" for equal-height zero-orphan cards`);
    }
  }

  // Eliminated awkward odd-between-even intermediate breakpoints system-wide
  for (const [rel, forbidden] of [
    ['client/src/components/DailyScenariosStudioPage.jsx', 'sm:grid-cols-4 lg:grid-cols-5'],
    ['client/src/components/ChineseTheoryMasterPage.jsx', 'lg:grid-cols-9'],
    ['client/src/components/PhoneticMasterChartsPage.jsx', 'xs:grid-cols-3 sm:grid-cols-4'],
    ['client/src/components/FullSystemVocabularyView.jsx', 'sm:grid-cols-3 md:grid-cols-4'],
    ['client/src/components/Detailed6LevelPathPage.jsx', 'lg:grid-cols-3 xl:grid-cols-4'],
    ['client/src/components/HskExamSuite.jsx', 'grid-cols-6 xl:grid-cols-5'],
    ['client/src/components/CuteCursorPickerModal.jsx', 'sm:grid-cols-3 lg:grid-cols-5'],
    ['client/src/components/AdminBackdropStudioPanel.jsx', 'sm:grid-cols-3 lg:grid-cols-5'],
    ['client/src/components/AdminCursorStudioPanel.jsx', 'lg:grid-cols-3 xl:grid-cols-5']
  ]) {
    const src = readText(rel);
    assert.ok(!src.includes(forbidden), `${rel} must not contain legacy odd breakpoint "${forbidden}"`);
  }

  const swSrc = readText('client/public/sw.js');
  assert.match(swSrc, /const CACHE_VERSION = 'v(5[5-9]|[6-9]\d|\d{3,})';/, 'sw.js CACHE_VERSION must be bumped to >= v55');
});
