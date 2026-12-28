import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const readText = (rel) => fs.readFileSync(path.join(rootDir, rel), 'utf8');

test('v125.1 Dedicated Standalone Role Workspaces: Teacher & Parent Get Completely Separate Shells from Student in App.jsx', () => {
  const appSrc = readText('client/src/App.jsx');
  assert.ok(appSrc.includes("const isTeacher = Boolean(currentUser && currentUser.role === 'teacher');"));
  assert.ok(appSrc.includes("const isParent = Boolean(currentUser && currentUser.role === 'parent');"));
  assert.ok(appSrc.includes('if (isTeacher && !studentPreviewMode && !isChildLocked)'));
  assert.ok(appSrc.includes('if (isParent && !studentPreviewMode && !isChildLocked)'));
  assert.ok(appSrc.includes('standaloneShell'));
  assert.ok(appSrc.includes("userObj?.role === 'teacher'") && appSrc.includes("'cong-giao-vien'"));
  assert.ok(appSrc.includes("userObj?.role === 'parent'") && appSrc.includes("'cong-phu-huynh'"));
});

test('v125.2 Teacher Studio Features Keyword 2,000 SQLite Extractor (Basic->Advanced Bilingual) & Deep 360 Student Management', () => {
  const teacherSrc = readText('client/src/components/TeacherPortalPage.jsx');
  assert.ok(teacherSrc.includes('data-teacher-standalone-shell="true"'));
  assert.ok(teacherSrc.includes('data-role-sidebar="teacher"') && teacherSrc.includes('data-role-mobile-dock="teacher"'));
  assert.ok(teacherSrc.includes('data-teacher-keyword-portal="true"') && teacherSrc.includes('data-teacher-extract-pack-btn="true"'));
  assert.ok(teacherSrc.includes('/api/v1/teacher/exercises/extract-pack'));
  assert.ok(teacherSrc.includes('LEVEL_TIER_OPTIONS') && teacherSrc.includes('Cơ Bản') && teacherSrc.includes('Nâng Cao'));
  assert.ok(teacherSrc.includes('data-teacher-student-360="true"') && teacherSrc.includes('/api/v1/teacher/students/'));
  assert.ok(teacherSrc.includes('data-teacher-sqlite-bank="true"') && teacherSrc.includes('data-teacher-submissions-queue="true"'));
});

test('v125.3 Parent Family Console Features Dedicated Shell, Evaluation Charts, Family Praise/Stars & 2-Way Teacher Messaging', () => {
  const parentSrc = readText('client/src/components/ParentPortalPage.jsx');
  assert.ok(parentSrc.includes('data-parent-standalone-shell="true"'));
  assert.ok(parentSrc.includes('data-role-sidebar="parent"') && parentSrc.includes('data-role-mobile-dock="parent"'));
  assert.ok(parentSrc.includes('StudentEvaluationChartsPanel'));
  assert.ok(parentSrc.includes('/api/v1/parent/encourage'));
  assert.ok(parentSrc.includes('teacher_message') && parentSrc.includes('parent_praise'));
  assert.ok(parentSrc.includes('data-parent-eval-reports="true"') && parentSrc.includes('/api/v1/parent/reports/'));
});

test('v125.4 Worker SQLite Backend Supports Multi-Keyword Level-Tier Filtering, Keyword Pack Extraction & Deep Role APIs', () => {
  const doSrc = readText('worker/systemAdminDO.js');
  const workerSrc = readText('worker/index.js');
  const css = readText('client/src/styles/v125RoleWorkspaces.css');

  assert.ok(doSrc.includes('_buildExerciseBankWhereClause') && doSrc.includes('extractTeacherExercisePack'));
  assert.ok(doSrc.includes('teacherManageStudent') && doSrc.includes('parentSendMessageOrEncourage'));
  assert.ok(doSrc.includes('riskLevel') && doSrc.includes('parentMessages'));

  assert.ok(workerSrc.includes('/api/v1/teacher/exercises/extract-pack'));
  assert.ok(workerSrc.includes('/api/v1/teacher/students/') && workerSrc.includes('/manage'));
  assert.ok(workerSrc.includes('/api/v1/parent/encourage'));

  assert.ok(!/backdrop-filter\s*:/i.test(css), 'v125RoleWorkspaces.css MUST NOT use backdrop-filter');
  assert.equal((css.match(/\{/g) || []).length, (css.match(/\}/g) || []).length, 'Balanced CSS braces required');
});
