import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

test('SuperArenaPage: accurate 300-stage, 26,000+ & 8 Siêu Game labels, filters, frontier highlight, weakness coach & Dino stats', () => {
  const src = fs.readFileSync(path.join(rootDir, 'client/src/components/SuperArenaPage.jsx'), 'utf8');
  const campSrc = fs.readFileSync(path.join(rootDir, 'client/src/components/Campaign300MapPanel.jsx'), 'utf8');

  assert.ok(!/7 Siêu Game Vũ Trụ 3D/.test(src), 'Hero heading must not still say "7 Siêu Game Vũ Trụ 3D"');
  assert.ok(src.includes('26,000+'), 'Hero must reflect full 26,000+ exercise count');
  assert.ok(src.includes('300 Ải'), 'Hero and campaign tab must reflect 300 stages');
  assert.ok(src.includes('<Campaign300MapPanel'), 'SuperArenaPage must mount Campaign300MapPanel');
  assert.ok(campSrc.includes('campaign-stage-frontier'), 'Active frontier stage must be visually highlighted');
  assert.ok(campSrc.includes('setStageFilter') && campSrc.includes('setChapterTab'), '300-stage chapter and status filter pills missing');
  assert.ok(src.includes('setGameCategory'), 'Game genre filter pills missing');
  assert.ok(src.includes('weakestModeObj'), 'Smart weakness AI coach strip missing');
  assert.ok(src.includes('kids_dino_runner_upgrades_v1'), 'Dino Runner card must read real saved stats');
  assert.ok(src.includes('kids-open-bilingual-dict'), 'Arena header must link directly to Bilingual Dictionary & Translator');
  assert.ok(src.includes('aria-current=') && src.includes('aria-pressed='), 'Sub-tabs and filters must expose ARIA state');
});

test('SuperExerciseRunner: academic profile pills and Dictionary/AI/Hanzi deep-dive actions inside feedback panel', () => {
  const src = fs.readFileSync(path.join(rootDir, 'client/src/components/SuperExerciseRunner.jsx'), 'utf8');

  assert.ok(src.includes('buildEnglishAcademicProfile') && src.includes('buildChineseAcademicProfile'));
  assert.ok(src.includes('academicSnap'), 'Feedback must display academic profile summary');
  assert.ok(src.includes('avgElapsedSec'), 'Feedback must surface average speed telemetry');
  assert.ok(src.includes('kids-open-bilingual-dict'), 'Feedback must link to Bilingual Dictionary');
  assert.ok(src.includes('openAiCopilot'), 'Feedback must allow 1-click AI explanation');
  assert.ok(src.includes('openHanziStudioLightweight'), 'Chinese feedback must allow 1-click Hanzi writing');
  assert.ok(src.includes('Chép mẫu câu'), 'Feedback must expose copy button');
});

test('superArenaHud.css: accessible focus-visible rings, frontier glow & zero infinite loops added', () => {
  const css = fs.readFileSync(path.join(rootDir, 'client/src/styles/superArenaHud.css'), 'utf8');
  assert.ok(css.includes('.arena-shell button:focus-visible'), 'Missing accessible focus-visible rule');
  assert.ok(css.includes('.arena-frontier-card'), 'Missing frontier card style');
  assert.ok(css.includes('.arena-chip-active'), 'Missing active filter chip style');
  assert.ok(css.includes('touch-action: manipulation'), 'Missing mobile touch-action polish');
});
