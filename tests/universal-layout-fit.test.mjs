import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

test('Universal Ornate Cloud-Vein Border System covers all layouts with zero lag & balanced CSS', () => {
  const indexCss = fs.readFileSync(path.resolve('client/src/index.css'), 'utf8');
  const uniCss = fs.readFileSync(path.resolve('client/src/styles/universalBorderSystem.css'), 'utf8');

  assert.ok(indexCss.includes('@import "./styles/dinoFeedbackFx.css";'), 'index.css must import dinoFeedbackFx.css globally');
  assert.ok(indexCss.includes('@import "./styles/universalBorderSystem.css";'), 'index.css must import universalBorderSystem.css globally');

  const noComments = uniCss.replace(/\/\*[\s\S]*?\*\//g, '');
  assert.ok(!noComments.includes('backdrop-filter'), 'universalBorderSystem.css must not add backdrop-filter overhead');
  assert.ok(!noComments.includes('infinite'), 'universalBorderSystem.css must not add infinite CSS animations');

  let depth = 0;
  let minDepth = 0;
  for (const ch of noComments) {
    if (ch === '{') depth += 1;
    else if (ch === '}') {
      depth -= 1;
      if (depth < minDepth) minDepth = depth;
    }
  }
  assert.equal(minDepth, 0, 'universalBorderSystem.css must not have unmatched closing braces');
  assert.equal(depth, 0, `universalBorderSystem.css must have balanced braces (net=${depth})`);

  for (const sel of [
    '.uni-ornate-frame',
    '.studio-surface',
    '.arena-panel',
    '.viewport-modal-panel',
    '[data-fold-section]',
    'header.mobile-top-header',
    '.system-vsidebar',
    '.mobile-bottom-bar > div',
    '[data-quiz-runner="true"]',
    '[data-hsk-question-card="true"]',
    '[data-lesson-modal-card="true"]',
    '--uni-top-cloud-ribbon',
    '--uni-cloud-crest-tl',
    '--uni-cloud-crest-br'
  ]) {
    assert.ok(uniCss.includes(sel), `universalBorderSystem.css missing selector/token: ${sel}`);
  }
});

test('Universal Fluid Fit-Every-Screen Quiz & Answer System covers all devices (fullscreen & normal)', () => {
  const uniCss = fs.readFileSync(path.resolve('client/src/styles/universalBorderSystem.css'), 'utf8');
  const runnerSrc = fs.readFileSync(path.resolve('client/src/components/SuperExerciseRunner.jsx'), 'utf8');
  const dinoSrc = fs.readFileSync(path.resolve('client/src/components/games/DinoRunnerArenaGame.jsx'), 'utf8');
  const monoSrc = fs.readFileSync(path.resolve('client/src/components/games/MonopolyArenaGame.jsx'), 'utf8');
  const lessonSrc = fs.readFileSync(path.resolve('client/src/components/LessonRunnerModal.jsx'), 'utf8');
  const hskSrc = fs.readFileSync(path.resolve('client/src/components/HskExamSuite.jsx'), 'utf8');

  for (const token of [
    '.quiz-fit-backdrop',
    '.quiz-fit-modal-frame',
    '.quiz-fit-shell',
    '.quiz-fit-card',
    '.quiz-fit-prompt',
    '.quiz-fit-media',
    '.quiz-fit-choices',
    '.quiz-fit-choice-btn',
    '100dvh',
    'safe-area-inset-top',
    'overflow-wrap: anywhere',
    'clamp(',
    'max-height: 760px',
    'orientation: landscape'
  ]) {
    assert.ok(uniCss.includes(token), `universalBorderSystem.css missing fluid fit token: ${token}`);
  }

  assert.ok(runnerSrc.includes('data-quiz-runner="true"') && runnerSrc.includes('uni-ornate-frame'));
  assert.ok(runnerSrc.includes('quiz-fit-shell') && runnerSrc.includes('quiz-fit-choices') && runnerSrc.includes('quiz-fit-choice-btn'));
  assert.ok(runnerSrc.includes('DinoAnswerFeedbackOverlay') && runnerSrc.includes('showAnswerFx'));

  assert.ok(dinoSrc.includes('quiz-fit-backdrop') && dinoSrc.includes('quiz-fit-modal-frame') && dinoSrc.includes('showAnswerFx={false}'));
  assert.ok(monoSrc.includes('quiz-fit-backdrop') && monoSrc.includes('quiz-fit-modal-frame') && monoSrc.includes('uni-ornate-frame'));
  assert.ok(lessonSrc.includes('quiz-fit-backdrop') && lessonSrc.includes('quiz-fit-modal-frame') && lessonSrc.includes('data-lesson-modal-card="true"'));
  assert.ok(hskSrc.includes('data-hsk-question-card="true"') && hskSrc.includes('uni-ornate-frame'));
});

test('Divided Multi-Device Split-Zone Dialogue Workspace fits Mobile Portrait/Landscape, Tablet, Laptop & Desktop', () => {
  const uniCss = fs.readFileSync(path.resolve('client/src/styles/universalBorderSystem.css'), 'utf8');
  const studioSrc = fs.readFileSync(path.resolve('client/src/components/DailyScenariosStudioPage.jsx'), 'utf8');
  const liveSrc = fs.readFileSync(path.resolve('client/src/components/LiveTopicDialoguePanel.jsx'), 'utf8');
  const widgetSrc = fs.readFileSync(path.resolve('client/src/components/GlobalAiCopilotWidget.jsx'), 'utf8');

  for (const token of [
    '.dialogue-fit-shell',
    '.dialogue-fit-grid',
    '.dialogue-fit-main',
    '.dialogue-fit-sidepane',
    '.dialogue-fit-viewport',
    '.dialogue-scene-compact',
    'minmax(0, 7fr) minmax(0, 5fr)',
    'max-height: 780px',
    'orientation: landscape'
  ]) {
    assert.ok(uniCss.includes(token), `universalBorderSystem.css missing divided dialogue layout token: ${token}`);
  }

  assert.ok(
    studioSrc.includes('data-dialogue-split-layout="true"') &&
      studioSrc.includes('data-scenario-zone="conversation"') &&
      studioSrc.includes('data-scenario-zone="interaction"') &&
      studioSrc.includes('dialogue-fit-grid') &&
      studioSrc.includes('dialogue-fit-viewport') &&
      studioSrc.includes('dialogue-fit-sidepane')
  );
  assert.ok(
    liveSrc.includes('data-dialogue-split-layout="true"') &&
      liveSrc.includes('data-live-zone="conversation"') &&
      liveSrc.includes('data-live-zone="interaction"') &&
      liveSrc.includes('dialogue-fit-grid') &&
      liveSrc.includes('dialogue-fit-viewport') &&
      liveSrc.includes('dialogue-fit-sidepane')
  );
  assert.ok(widgetSrc.includes('IMMERSIVE_QUIET_TABS') && widgetSrc.includes("'daily_scenarios'"));
});
