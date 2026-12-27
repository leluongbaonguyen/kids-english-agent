import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ALL_GAME_100_IDS,
  getGame100Actions,
  getGame100Meta,
  getRequiredGateQuestions
} from '../client/src/services/game100ActionsEngine.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const readText = (rel) => fs.readFileSync(path.join(rootDir, rel), 'utf8');

test('v97 All 10 games have EXACTLY 100 unique domain-specific actions (1,000 total, 0 duplicates)', () => {
  const expected = [
    'dino_runner',
    'pvz_defense',
    'garden',
    'tower',
    'maze',
    'treasure',
    'pet',
    'brain_sprint',
    'monopoly',
    'memory_match'
  ];
  assert.deepEqual([...ALL_GAME_100_IDS].sort(), [...expected].sort());

  const globalIds = new Set();
  for (const gameId of expected) {
    const meta = getGame100Meta(gameId);
    const actions = getGame100Actions(gameId);
    assert.equal(meta.categories.length, 10, `${gameId} must have 10 categories`);
    assert.equal(actions.length, 100, `${gameId} must have exactly 100 actions`);

    const localNames = new Set();
    for (const act of actions) {
      assert.ok(!globalIds.has(act.id), `Duplicate global action id: ${act.id}`);
      globalIds.add(act.id);
      assert.ok(!localNames.has(act.name), `Duplicate action name in ${gameId}: ${act.name}`);
      localNames.add(act.name);
      assert.equal(act.requiresQuiz, true, `Action ${act.id} must require solving an exercise`);
      assert.ok(act.xpReward > 0 && act.coinReward > 0);
    }
  }
  assert.equal(globalIds.size, 1000);
  assert.equal(getRequiredGateQuestions(1), 3);
  assert.equal(getRequiredGateQuestions(25), 4);
  assert.equal(getRequiredGateQuestions(60), 5);
  assert.equal(getRequiredGateQuestions(95), 6);
});

test('v97 Mandatory Quiz Gate UI portals to document.body across all 10 games with zero Vietnamese TTS or blur', () => {
  const engineSrc = readText('client/src/services/game100ActionsEngine.js');
  const studioSrc = readText('client/src/components/games/Game100ActionsStudio.jsx');
  const cssSrc = readText('client/src/styles/gameActions100.css');
  const arenaSrc = readText('client/src/components/SuperArenaPage.jsx');
  const memSrc = readText('client/src/components/MemoryMatchGame.jsx');
  const indexCss = readText('client/src/index.css');
  const swSrc = readText('client/public/sw.js');

  assert.ok(studioSrc.includes("import { createPortal } from 'react-dom';"));
  assert.ok(studioSrc.includes('data-game-100-bar="true"'));
  assert.ok(studioSrc.includes('data-game-100-studio="true"'));
  assert.ok(studioSrc.includes('data-game-action-quiz="true"'));
  assert.ok(studioSrc.includes('data-game-levelup-modal="true"'));
  assert.ok(studioSrc.includes('document.body'));
  assert.ok(!studioSrc.includes('speakVietnamese') && !studioSrc.includes("'vi-VN'"));
  assert.ok(!engineSrc.includes('speakVietnamese') && !engineSrc.includes("'vi-VN'"));
  assert.ok(engineSrc.includes("reason: 'gate_locked'"));

  const noCommentsCss = cssSrc.replace(/\/\*[\s\S]*?\*\//g, '');
  assert.ok(!noCommentsCss.includes('backdrop-filter'), 'gameActions100.css must never use backdrop-filter');
  assert.ok(indexCss.includes('@import "./styles/gameActions100.css";'));

  assert.ok(arenaSrc.includes('<Game100ActionsStudio'));
  assert.ok(memSrc.includes('<Game100ActionsStudio'));
  assert.ok(swSrc.includes("CACHE_VERSION = 'v112'"));
});
