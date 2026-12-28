import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { canAccessSystemOperations } from '../client/src/services/accountSessionEngine.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

function readRel(relPath) {
  return fs.readFileSync(path.join(rootDir, relPath), 'utf8');
}

test('canAccessSystemOperations allows ONLY Admin accounts and hides ALL system settings for ALL students, teachers & parents', () => {
  // Allowed: Admin accounts ONLY
  assert.equal(canAccessSystemOperations({ role: 'admin', username: 'bao_nguyen', email: 'baonguyen@kidsenglish.edu.vn' }), true);
  assert.equal(canAccessSystemOperations({ role: 'admin', username: 'ops_admin', email: 'ops@kidsenglish.edu.vn' }), true);

  // Denied: ALL student accounts (including minh_anh — system settings hidden except Update)
  assert.equal(canAccessSystemOperations({ role: 'student', username: 'minh_anh' }), false);
  assert.equal(canAccessSystemOperations({ role: 'student', email: 'minhanh@kidsenglish.edu.vn' }), false);
  assert.equal(canAccessSystemOperations({ role: 'student', displayName: 'Nguyễn Ngọc Minh Anh' }), false);
  assert.equal(canAccessSystemOperations({ role: 'student', displayName: 'Bé Nguyễn Ngọc Minh Anh' }), false);
  assert.equal(canAccessSystemOperations({ role: 'student', username: 'gia_bao', displayName: 'Gia Bảo' }), false);
  assert.equal(canAccessSystemOperations({ role: 'student', username: 'student_01', email: 'hocvien@kidsenglish.edu.vn' }), false);
  assert.equal(canAccessSystemOperations({ role: 'student', displayName: 'Minh Anh' }), false);

  // Denied: ALL teacher & parent accounts (including name spoof attempts)
  assert.equal(canAccessSystemOperations({ role: 'teacher', username: 'co_lan', email: 'teacher@kidsenglish.edu.vn' }), false);
  assert.equal(canAccessSystemOperations({ role: 'parent', username: 'parent_user', email: 'parent@kidsenglish.edu.vn' }), false);
  assert.equal(canAccessSystemOperations({ role: 'parent', displayName: 'Nguyễn Ngọc Minh Anh', username: 'minh_anh' }), false);

  // Denied: unauthenticated / invalid payloads
  assert.equal(canAccessSystemOperations(null), false);
  assert.equal(canAccessSystemOperations(undefined), false);
  assert.equal(canAccessSystemOperations({}), false);
});

test('System-operations controls are gated by canAccessSystemOps across App, Header, Sidebar, Launcher, CommandPalette, Arena & LocationBar', () => {
  const appSrc = readRel('client/src/App.jsx');
  assert.match(appSrc, /canAccessSystemOperations/);
  assert.match(appSrc, /const canAccessSystemOps =/);
  assert.match(appSrc, /canAccessSystemOps && <AutoSleepStatusPill/);
  assert.match(appSrc, /canAccessSystemOps && \(\s*<SmartErrorAlertBanner/);
  assert.match(appSrc, /canAccessSystemOps={canAccessSystemOps}/);

  const headerSrc = readRel('client/src/components/Header.jsx');
  assert.match(headerSrc, /canAccessSystemOps = false/);
  assert.match(headerSrc, /\{canAccessSystemOps && \(\s*<button[\s\S]*?data-header-autopilot-btn="true"/);
  assert.match(headerSrc, /\{canAccessSystemOps && \(\s*<div[\s\S]*?data-header-autopilot-panel="true"/);
  assert.match(headerSrc, /data-header-autosleep-btn="true"/);

  const sidebarSrc = readRel('client/src/components/SystemVerticalSidebar.jsx');
  assert.match(sidebarSrc, /canAccessSystemOps = false/);
  assert.match(sidebarSrc, /systemOpsOnly: true/);
  assert.match(sidebarSrc, /!item\.systemOpsOnly \|\| canAccessSystemOps/);

  const launcherSrc = readRel('client/src/components/AppLauncherDrawer.jsx');
  assert.match(launcherSrc, /canAccessSystemOps = false/);
  assert.match(launcherSrc, /canAccessSystemOps && onOpenEcoSleep/);
  assert.match(launcherSrc, /canAccessSystemOps && onOpenVault/);
  assert.match(launcherSrc, /canAccessSystemOps && onOpenSessionGuard/);

  const paletteSrc = readRel('client/src/components/GlobalCommandPalette.jsx');
  assert.match(paletteSrc, /canAccessSystemOps = false/);
  assert.match(paletteSrc, /a\.systemOpsOnly && !canAccessSystemOps/);

  const arenaSrc = readRel('client/src/components/SuperArenaPage.jsx');
  assert.match(arenaSrc, /isCurrentUserSystemOpsAllowed/);
  assert.match(arenaSrc, /const canAccessSystemOps =/);

  const locBarSrc = readRel('client/src/components/PageLocationBar.jsx');
  assert.match(locBarSrc, /isCurrentUserSystemOpsAllowed/);
});

test('Universal real-time online multiplayer (Co-Play, Co-Watch Spectator & Co-Study) is wired end-to-end from Worker DO to ALL games & exercises', () => {
  const workerSrc = readRel('worker/index.js');
  assert.match(workerSrc, /COPLAY_SESSION_START/);
  assert.match(workerSrc, /COPLAY_TELEMETRY/);
  assert.match(workerSrc, /COPLAY_SPECTATE_MODE/);
  assert.match(workerSrc, /COPLAY_EXERCISE_ANSWER/);
  assert.match(workerSrc, /COPLAY_CHEER/);
  assert.match(workerSrc, /COPLAY_ROOM_SNAPSHOT/);
  assert.match(workerSrc, /const MAX_ROOM_PEERS = 12;/);

  const rtSrc = readRel('client/src/services/realtimeGameService.js');
  for (const fn of [
    'startCoPlaySession(',
    'endCoPlaySession(',
    'sendCoPlayTelemetry(',
    'sendCoPlaySpectateMode(',
    'sendCoPlayExerciseAnswer(',
    'sendCoPlayCheer(',
    'requestCoPlaySnapshot('
  ]) {
    assert.ok(rtSrc.includes(fn), `realtimeGameService.js missing ${fn}`);
  }

  const ctxSrc = readRel('client/src/contexts/CoStudyRoomContext.jsx');
  assert.match(ctxSrc, /COPLAY_ROOM_SNAPSHOT/);
  assert.match(ctxSrc, /publishCoPlayTelemetry/);
  assert.match(ctxSrc, /publishExerciseAnswer/);
  assert.match(ctxSrc, /toggleCoPlayMode/);
  assert.match(ctxSrc, /livePlayers/);

  const dockSrc = readRel('client/src/components/OnlineCoPlayDock.jsx');
  assert.match(dockSrc, /data-online-coplay-dock/);
  assert.match(dockSrc, /data-coplay-spectator-panel="true"/);
  assert.match(dockSrc, /Xem Trực Tiếp/);
  assert.match(dockSrc, /Cùng Chơi/);
  assert.doesNotMatch(dockSrc, /backdrop-blur/, 'OnlineCoPlayDock must stay zero-lag without backdrop-blur');

  const arenaSrc = readRel('client/src/components/SuperArenaPage.jsx');
  assert.match(arenaSrc, /<OnlineCoPlayDock/);
  assert.match(arenaSrc, /handleJoinSharedSession/);

  const runnerSrc = readRel('client/src/components/SuperExerciseRunner.jsx');
  assert.match(runnerSrc, /data-coplay-exercise-strip="true"/);
  assert.match(runnerSrc, /publishExerciseAnswer/);

  const dinoSrc = readRel('client/src/components/games/DinoRunnerArenaGame.jsx');
  assert.match(dinoSrc, /sendCoPlayTelemetry/);
  assert.doesNotMatch(dinoSrc, /backdrop-blur/);

  const hudSrc = readRel('client/src/components/games/GameStudioHud.jsx');
  assert.match(hudSrc, /data-game-topbar-online="true"/);

  const dashSrc = readRel('client/src/components/KidsEnglishDashboard.jsx');
  assert.match(dashSrc, /<OnlineCoPlayDock/);

  // Real-time interactive shared state, co-op actions, choice voting & global invite across ALL 8 Super Games!
  assert.match(workerSrc, /COPLAY_GAME_STATE/);
  assert.match(workerSrc, /COPLAY_GAME_ACTION/);
  assert.match(workerSrc, /COPLAY_CHOICE_PROPOSAL/);
  assert.match(workerSrc, /COPLAY_CHOICE_VOTE/);
  assert.match(workerSrc, /COPLAY_JOIN_ACK/);

  const overlaySrc = readRel('client/src/components/GlobalCoPlayInviteOverlay.jsx');
  assert.match(overlaySrc, /data-global-coplay-overlay="true"/);
  assert.match(overlaySrc, /data-coplay-choice-card="true"/);
  assert.match(readRel('client/src/App.jsx'), /<GlobalCoPlayInviteOverlay/);
  assert.match(dockSrc, /data-coplay-choice-builder-btn="true"/);

  // Verify Monopoly PvP replaces AI Bot when online opponent is connected & all 8 games embed CoPlayLiveActionBar
  const monoSrc = readRel('client/src/components/games/MonopolyArenaGame.jsx');
  assert.match(monoSrc, /if \(isOnlinePvp\) return undefined;/, 'Monopoly AI loop must yield to real online PvP opponent');
  assert.match(monoSrc, /broadcastMonopolyState/);
  for (const gameFile of [
    'client/src/components/games/MonopolyArenaGame.jsx',
    'client/src/components/games/TowerArenaGame.jsx',
    'client/src/components/games/MazeArenaGame.jsx',
    'client/src/components/games/TreasureArenaGame.jsx',
    'client/src/components/games/PetSanctuaryGame.jsx',
    'client/src/components/games/KnowledgeGardenGame.jsx',
    'client/src/components/games/SuperBrainShowGame.jsx',
    'client/src/components/games/DinoRunnerArenaGame.jsx'
  ]) {
    const src = readRel(gameFile);
    assert.match(src, /<CoPlayLiveActionBar/, `${gameFile} must mount CoPlayLiveActionBar for live online play & choices`);
    assert.match(src, /subscribeCoPlayGameEvents/, `${gameFile} must subscribe to live online room game events`);
  }
});

test('30 Cute Vector HD Cursors deliver full 4-state interaction FX (Hover, Click/Dbl/Right, Hold-Charge Supernova, Drag & Scroll) with zero-lag guards', () => {
  const layerSrc = readRel('client/src/components/CuteCursorLayer.jsx');
  assert.match(layerSrc, /cute_cursor_fx_engine/);
  assert.match(layerSrc, /createPortal\(layerNode,\s*document\.body\)/);
  assert.match(layerSrc, /capture:\s*true/);
  assert.match(layerSrc, /addEventListener\('contextmenu'/);
  assert.match(layerSrc, /data-cute-hover-aura="true"/);
  assert.match(layerSrc, /data-cute-charge-ring="true"/);
  assert.match(layerSrc, /runChargeLoop/);
  assert.match(layerSrc, /spawnDragComet/);
  assert.match(layerSrc, /spawnScrollPulse/);
  assert.match(layerSrc, /isDoubleClick/);
  assert.match(layerSrc, /cute-cursor-fx-swirl/);
  assert.match(layerSrc, /addEventListener\('wheel'/);
  assert.match(layerSrc, /addEventListener\('pointerup'/);
  assert.match(layerSrc, /isDinoActiveNow/);

  const engineSrc = readRel('client/src/services/cuteCursorEngine.js');
  assert.match(engineSrc, /data-cute-cursor-fx/);
  assert.match(engineSrc, /trailDensity/);

  const pickerSrc = readRel('client/src/components/CuteCursorPickerModal.jsx');
  assert.match(pickerSrc, /data-cursor-sandbox="true"/);
  assert.match(pickerSrc, /data-cursor-card="true"/);
  assert.match(pickerSrc, /hoverGlowEnabled/);

  const cssSrc = readRel('client/src/index.css');
  assert.match(cssSrc, /data-cute-cursor-fx="on"/, 'index.css must exempt active Cute Cursor FX from Windows prefers-reduced-motion hide');
  assert.match(cssSrc, /:not\(\[data-cute-cursor-layer="true"\]\)/, 'index.css reduced-motion 0.01ms rule must not zero out CuteCursorLayer animations');
  for (const keyframe of [
    '@keyframes cuteCursorSuperRing',
    '@keyframes cuteCursorSwirlRing',
    '@keyframes cuteCursorOrbitSpin',
    '@keyframes cuteCursorCometFade',
    '@keyframes cuteCursorScrollWave',
    '@keyframes cuteCursorChargePulse',
    '.cute-cursor-charge-wrap',
    '.cute-cursor-charge-label',
    '.cute-cursor-fx-comet',
    '.cute-cursor-fx-scroll-wave'
  ]) {
    assert.ok(cssSrc.includes(keyframe), `index.css missing ${keyframe}`);
  }
});
