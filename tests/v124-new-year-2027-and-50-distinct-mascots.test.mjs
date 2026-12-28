import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { COSMIC_MASCOTS_50, MASCOT_50_REALMS } from '../client/src/constants/cosmicFairytaleMascots50.js';
import {
  NEW_YEAR_THEME_ID,
  NEW_YEAR_BILINGUAL_WISHES,
  getNewYearCountdownSnapshot
} from '../client/src/services/newYearThemeEngine.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const readText = (rel) => fs.readFileSync(path.join(rootDir, rel), 'utf8');

test('v124.1 Exact 50 Mascots with 50/50 Unique Visual Fingerprints (Zero Duplicates in Species+Headpiece+Wings+Relic+Markings)', () => {
  assert.equal(COSMIC_MASCOTS_50.length, 50, 'Must contain exactly 50 mascots');
  assert.equal(MASCOT_50_REALMS.length, 6, '5 realms + all');

  const ids = new Set();
  const names = new Set();
  const relics = new Set();
  const species = new Set();
  const visualFingerprints = new Set();

  for (const m of COSMIC_MASCOTS_50) {
    assert.ok(m.id && m.name && m.nameEn && m.species && m.relic && m.markings && m.expression, `Incomplete mascot: ${m.id}`);
    ids.add(m.id);
    names.add(m.name);
    relics.add(m.relic);
    species.add(m.species);
    visualFingerprints.add(`${m.species}|${m.headpiece}|${m.wings}|${m.relic}|${m.markings}|${m.expression}`);
  }

  assert.equal(ids.size, 50, 'All 50 mascot IDs must be unique');
  assert.equal(names.size, 50, 'All 50 Vietnamese mascot names must be unique');
  assert.equal(visualFingerprints.size, 50, 'All 50 mascots must have 50/50 distinct visual blueprints');
  assert.ok(species.size >= 35, `Expected at least 35 distinct species anatomies, got ${species.size}`);
  assert.ok(relics.size >= 40, `Expected at least 40 distinct magical relics, got ${relics.size}`);
});

test('v124.2 50-Mascot Showcase & Full 50-Mascot Picker Wired Prominently Across Home, Mobile, Header, Launcher, AvatarModal & Admin', () => {
  const avatarModal = readText('client/src/components/AvatarPetCustomizationModal.jsx');
  const home = readText('client/src/components/HomeHubPage.jsx');
  const mobile = readText('client/src/components/MobileNativeHomeApp.jsx');
  const header = readText('client/src/components/Header.jsx');
  const launcher = readText('client/src/components/AppLauncherDrawer.jsx');
  const adminStudio = readText('client/src/components/AdminBackdropStudioPanel.jsx');

  assert.ok(avatarModal.includes('COSMIC_MASCOTS_50') && avatarModal.includes('50 SIÊU LINH VẬT 2D ĐỘNG'));
  assert.ok(home.includes('Mascot50ShowcaseStrip'));
  assert.ok(mobile.includes('Mascot50ShowcaseStrip'));
  assert.ok(header.includes('data-header-mascot50-btn="true"'));
  assert.ok(launcher.includes('__mascot50__') && launcher.includes('Kho 50 Linh Vật 2D'));
  assert.ok(adminStudio.includes('Mascot50ShowcaseStrip'));
});

test('v124.3 System-Wide New Year 2027 Festive Theme: Countdown, Bilingual Lucky Envelopes, Overlay, CSS (0 backdrop-filter) & Full Wiring', () => {
  assert.equal(NEW_YEAR_THEME_ID, 'new_year_2027');
  assert.ok(NEW_YEAR_BILINGUAL_WISHES.length >= 6);
  for (const w of NEW_YEAR_BILINGUAL_WISHES) {
    assert.ok(w.vi && w.en && w.zh && w.pinyin && w.stars >= 88);
  }

  // Countdown before 2027-01-01 targets Giao Thừa 2027
  const beforeNy = getNewYearCountdownSnapshot(Date.parse('2026-12-29T12:00:00+07:00'));
  assert.equal(beforeNy.isCelebrating, false);
  assert.ok(beforeNy.days >= 2 && beforeNy.milestoneLabel.includes('2027'));

  // Countdown after 2027-01-01 shifts cleanly to Lunar New Year Đinh Mùi 2027
  const beforeTet = getNewYearCountdownSnapshot(Date.parse('2027-01-15T12:00:00+07:00'));
  assert.equal(beforeTet.isCelebrating, false);
  assert.ok(beforeTet.milestoneLabel.includes('Đinh Mùi'));

  const css = readText('client/src/styles/v124NewYear2027SystemTheme.css');
  assert.ok(!/backdrop-filter\s*:/i.test(css), 'v124NewYear2027SystemTheme.css MUST NOT use backdrop-filter');
  const openBraces = (css.match(/\{/g) || []).length;
  const closeBraces = (css.match(/\}/g) || []).length;
  assert.equal(openBraces, closeBraces, 'Balanced CSS braces required');
  assert.ok(css.includes('data-festive-theme="new_year_2027"'));
  assert.ok(css.includes('data-exam-dnd="true"'));

  const appSrc = readText('client/src/App.jsx');
  const authSrc = readText('client/src/components/AuthGateScreen.jsx');
  const homeSrc = readText('client/src/components/HomeHubPage.jsx');
  const mobileSrc = readText('client/src/components/MobileNativeHomeApp.jsx');
  const headerSrc = readText('client/src/components/Header.jsx');
  const indexCss = readText('client/src/index.css');

  assert.ok(appSrc.includes('NewYear2027FestiveOverlay') && appSrc.includes('applyNewYearThemeToDocument'));
  assert.ok(authSrc.includes('NewYear2027AuthBanner'));
  assert.ok(homeSrc.includes('NewYear2027GreetingCard'));
  assert.ok(mobileSrc.includes('NewYear2027GreetingCard'));
  assert.ok(headerSrc.includes('NewYearThemeTogglePill'));
  assert.ok(indexCss.includes('v124NewYear2027SystemTheme.css'));
});
