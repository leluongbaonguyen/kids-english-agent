import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  COSMIC_MASCOTS_50,
  MASCOT_50_REALMS,
  resolveCosmicMascot50
} from '../client/src/constants/cosmicFairytaleMascots50.js';

import { generate2000SqliteExerciseTemplates } from '../worker/exerciseTemplates2000Seed.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const readText = (rel) => fs.readFileSync(path.join(rootDir, rel), 'utf8');

test('v123.1 P0 Boot Crash Fix: ZERO static nativeSpeechEngine imports in App.jsx or globalAutoReadEngine.js & ZERO circular exam audio import', () => {
  const appSrc = readText('client/src/App.jsx');
  const autoReadSrc = readText('client/src/services/globalAutoReadEngine.js');
  const examAudioSrc = readText('client/src/services/examAudioStudio.js');
  const indexHtml = readText('client/index.html');

  assert.ok(
    !appSrc.includes("from './services/nativeSpeechEngine.js'"),
    'App.jsx MUST NOT statically import nativeSpeechEngine.js (causes circular chunk ReferenceError at boot!)'
  );
  assert.ok(
    !autoReadSrc.includes("from './nativeSpeechEngine.js'"),
    'globalAutoReadEngine.js MUST lazy-load nativeSpeechEngine.js instead of static import'
  );
  assert.ok(
    !examAudioSrc.includes("from './examCrystalAudioEngine.js'"),
    'examAudioStudio.js MUST NOT import examCrystalAudioEngine.js (circular dependency)'
  );
  assert.ok(indexHtml.includes('media="print"') && indexHtml.includes("onload=\"this.media='all'\""), 'index.html must load Google Fonts non-render-blocking');
});

test('v123.2 Solid Opaque Bigger Mobile Header & Bottom Menu + Pinned Admin Menu + Balanced Zero-Blur CSS', () => {
  const indexCss = readText('client/src/index.css');
  const v123Css = readText('client/src/styles/v123SolidAppChromeAndMascots.css');
  const headerSrc = readText('client/src/components/Header.jsx');
  const dockSrc = readText('client/src/components/MobileBottomBar.jsx');
  const adminSrc = readText('client/src/components/AdminDashboardView.jsx');

  assert.ok(indexCss.includes('@import "./styles/v123SolidAppChromeAndMascots.css";'));

  const noComments = v123Css.replace(/\/\*[\s\S]*?\*\//g, '');
  assert.ok(!noComments.includes('backdrop-filter'), 'v123 CSS must never use backdrop-filter');
  assert.ok(!noComments.includes('backdrop-blur'), 'v123 CSS must never use backdrop-blur');

  let depth = 0;
  let minDepth = 0;
  for (const ch of noComments) {
    if (ch === '{') depth += 1;
    else if (ch === '}') {
      depth -= 1;
      if (depth < minDepth) minDepth = depth;
    }
  }
  assert.equal(minDepth, 0);
  assert.equal(depth, 0, 'v123 CSS must have balanced braces');

  assert.ok(headerSrc.includes('data-solid-mobile-header="true"'));
  assert.ok(dockSrc.includes('data-solid-mobile-dock="true"'));
  assert.ok(adminSrc.includes('data-admin-pinned-sidebar="true"') && adminSrc.includes('sticky top-[76px]'));
  assert.ok(adminSrc.includes('data-admin-pinned-mobile-nav="true"'));
});

test('v123.3 Exact 50 Unique Animated 2D Fairytale & Cosmic-Mystical Mascots across 5 Realms', () => {
  assert.equal(COSMIC_MASCOTS_50.length, 50, 'Must have EXACT 50 2D mascots');
  assert.equal(MASCOT_50_REALMS.length, 6, 'Must expose All + 5 distinct realms');

  const ids = new Set();
  const names = new Set();
  const realmCounts = {};
  for (const m of COSMIC_MASCOTS_50) {
    assert.ok(m.id && m.name && m.nameEn && m.species && m.palette.length === 3 && m.greeting);
    assert.ok(!ids.has(m.id), `Duplicate mascot ID: ${m.id}`);
    assert.ok(!names.has(m.name), `Duplicate mascot name: ${m.name}`);
    ids.add(m.id);
    names.add(m.name);
    realmCounts[m.realm] = (realmCounts[m.realm] || 0) + 1;
  }
  assert.deepEqual(realmCounts, {
    fairytale: 10,
    cosmic: 10,
    elemental: 10,
    academy: 10,
    mythic: 10
  });

  // Legacy motif IDs map gracefully onto matching animated 2D mascots
  assert.equal(resolveCosmicMascot50('celestial_unicorn').id, 'crystal_unicorn');
  assert.equal(resolveCosmicMascot50('nebula_whale').id, 'milky_way_whale');

  const artSrc = readText('client/src/components/ThemeMascotArt.jsx');
  const gallerySrc = readText('client/src/components/Mascot50GalleryModal.jsx');
  assert.ok(artSrc.includes('CosmicMascot2DArt') && artSrc.includes('data-mascot-50-id'));
  assert.ok(gallerySrc.includes('COSMIC_MASCOTS_50') && gallerySrc.includes('data-mascot50-gallery-modal'));
});

test('v123.4 Exact 2,000 Unique Bilingual Sample Exercises for SQLite (1,000 EN + 1,000 ZH) & Worker SQLite APIs', () => {
  const rows = generate2000SqliteExerciseTemplates();
  assert.equal(rows.length, 2000, `Expected EXACT 2000 SQLite exercises, got ${rows.length}`);

  const enCount = rows.filter((r) => r.lang === 'en').length;
  const zhCount = rows.filter((r) => r.lang === 'zh').length;
  assert.equal(enCount, 1000, 'Must have exact 1000 English exercises');
  assert.equal(zhCount, 1000, 'Must have exact 1000 Chinese HSK exercises');

  const ids = new Set();
  const codes = new Set();
  const prompts = new Set();
  for (const r of rows) {
    assert.ok(!ids.has(r.id), `Duplicate exercise ID: ${r.id}`);
    assert.ok(!codes.has(r.code), `Duplicate exercise code: ${r.code}`);
    assert.ok(!prompts.has(r.prompt), `Duplicate prompt: ${r.prompt}`);
    assert.equal(r.options.length, 4, `Exercise ${r.code} must have 4 options`);
    assert.ok(r.correctIndex >= 0 && r.correctIndex < 4);
    assert.ok(r.explanationVi && r.explanationVi.length > 10);
    ids.add(r.id);
    codes.add(r.code);
    prompts.add(r.prompt);
  }

  const doSrc = readText('worker/systemAdminDO.js');
  const workerSrc = readText('worker/index.js');
  for (const tbl of ['exercise_templates_2000', 'homework_submissions', 'parent_progress_reports']) {
    assert.ok(doSrc.includes(`CREATE TABLE IF NOT EXISTS ${tbl}`), `SystemAdminDO missing SQLite table ${tbl}`);
  }
  for (const route of [
    '/api/v1/exercises/bank',
    '/api/v1/exercises/bank/stats',
    '/api/v1/student/homework',
    '/api/v1/teacher/submissions/',
    '/api/v1/teacher/reports/parent',
    '/api/v1/parent/reports/'
  ]) {
    assert.ok(workerSrc.includes(route), `worker/index.js missing route ${route}`);
  }
});

test('v123.5 Upgraded Teacher Portal, Parent Portal Evaluation Charts & Daily Homework Studio Wiring', () => {
  const teacherSrc = readText('client/src/components/TeacherPortalPage.jsx');
  const parentSrc = readText('client/src/components/ParentPortalPage.jsx');
  const chartsSrc = readText('client/src/components/StudentEvaluationChartsPanel.jsx');
  const hwSrc = readText('client/src/components/DailyHomeworkStudioModal.jsx');
  const homeSrc = readText('client/src/components/HomeHubPage.jsx');
  const appSrc = readText('client/src/App.jsx');

  assert.ok(teacherSrc.includes('data-teacher-sqlite-bank="true"') && teacherSrc.includes('data-teacher-submissions-queue="true"'));
  assert.ok(teacherSrc.includes('StudentEvaluationChartsPanel') && teacherSrc.includes('/api/v1/teacher/reports/parent'));
  assert.ok(parentSrc.includes('StudentEvaluationChartsPanel') && parentSrc.includes('data-parent-eval-reports="true"') && parentSrc.includes('/api/v1/parent/reports/'));
  assert.ok(chartsSrc.includes('data-student-eval-charts="true"') && chartsSrc.includes('Radar 6 Kỹ Năng'));
  assert.ok(hwSrc.includes('data-daily-homework-reminder="true"') && hwSrc.includes('data-daily-homework-studio-modal'));
  assert.ok(homeSrc.includes('DailyHomeworkReminderBanner'));
  assert.ok(appSrc.includes('Mascot50GalleryModal') && appSrc.includes('DailyHomeworkStudioModal'));
});

test('v123.6 Every adminApi.<method>() call across client/src resolves to a real exported method on adminApi', () => {
  const adminApiSrc = readText('client/src/services/adminApi.js');
  const objIdx = adminApiSrc.indexOf('export const adminApi');
  assert.ok(objIdx >= 0, 'adminApi export must exist');
  const objSrc = adminApiSrc.slice(objIdx);
  const methods = new Set([...objSrc.matchAll(/^\s*(?:async\s+)?([A-Za-z0-9_]+)\s*(?:\(|:)/gm)].map((m) => m[1]));
  assert.ok(methods.has('updateConfig'), 'adminApi.updateConfig must exist');
  assert.ok(methods.has('updateSystemConfig'), 'adminApi.updateSystemConfig alias must exist');

  const walk = (dir, acc = []) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full, acc);
      else if (/\.(js|jsx)$/.test(entry.name)) acc.push(full);
    }
    return acc;
  };
  const missing = [];
  for (const file of walk(path.join(rootDir, 'client', 'src'))) {
    const src = fs.readFileSync(file, 'utf8');
    for (const m of src.matchAll(/\badminApi\.([A-Za-z0-9_]+)\s*\(/g)) {
      if (!methods.has(m[1])) {
        missing.push(`${path.relative(rootDir, file)} -> adminApi.${m[1]}()`);
      }
    }
  }
  assert.deepEqual(missing, [], `Found undefined adminApi method calls: ${missing.join(', ')}`);
});
