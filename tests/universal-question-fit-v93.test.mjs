import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

function readText(rel) {
  return fs.readFileSync(path.resolve(rel), 'utf8');
}

test('v93 Universal Zero-Scroll Single-Viewport Question Modal CSS covers all devices without blur or overflow', () => {
  const css = readText('client/src/styles/universalBorderSystem.css');
  for (const cls of ['.uni-q-backdrop', '.uni-q-frame', '.uni-q-prompt-box', '.uni-q-prompt-text', '.uni-q-options', '.uni-q-btn', '.uni-q-feedback']) {
    assert.ok(css.includes(cls), `universalBorderSystem.css must define ${cls}`);
  }
  assert.ok(css.includes('100dvh'), 'Must lock height to dynamic viewport height (100dvh) for mobile Safari/Chrome');
  assert.ok(css.includes('overflow: hidden'), 'uni-q-frame must enforce zero scrolling inside question modals');
  assert.ok(css.includes('max-height: 540px'), 'Must adapt cleanly to short landscape mobile screens');

  const garden = readText('client/src/components/games/KnowledgeGardenGame.jsx');
  assert.ok(garden.includes('uni-q-backdrop') && garden.includes('uni-q-frame') && garden.includes('uni-q-options'));

  const pvz = readText('client/src/components/games/PlantZombieDefenseGame.jsx');
  assert.ok(pvz.includes('uni-q-backdrop') && pvz.includes('uni-q-frame') && pvz.includes('uni-q-options'));

  const runner = readText('client/src/components/SuperExerciseRunner.jsx');
  assert.ok(runner.includes('quiz-fit-shell') && runner.includes('quiz-fit-choices'));

  assert.ok(readText('client/public/sw.js').includes("CACHE_VERSION = 'v116'"));
});
