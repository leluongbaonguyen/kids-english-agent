import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  DEFAULT_LAYOUT_MOTIF_ID,
  LAYOUT_MOTIF_CATEGORIES,
  LAYOUT_MOTIFS_CATALOG,
  LAYOUT_MOTIF_IDS,
  resolveLayoutMotif,
  buildMotifCssVars
} from '../client/src/constants/layoutMotifsCatalog.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

test('20 Brand-New Mystical Cute Mascots & Layout Motifs are strictly balanced 4×5 = 20 with SVG vars and zero legacy mascots', async () => {
  assert.equal(LAYOUT_MOTIFS_CATALOG.length, 20, 'Must provide exactly 20 mystical layout motifs');
  assert.equal(LAYOUT_MOTIF_IDS.length, 20);
  assert.equal(new Set(LAYOUT_MOTIF_IDS).size, 20);
  assert.equal(DEFAULT_LAYOUT_MOTIF_ID, 'astral_moon_fox');
  assert.equal(LAYOUT_MOTIF_CATEGORIES.length, 5);

  const byCat = {};
  for (let i = 0; i < LAYOUT_MOTIFS_CATALOG.length; i += 1) {
    const m = LAYOUT_MOTIFS_CATALOG[i];
    assert.equal(m.number, i + 1);
    assert.ok(m.id && m.name && m.region && m.mascotName && m.mascotEmoji && m.icon);
    assert.equal(m.swatches.length, 3);
    const vars = buildMotifCssVars(m);
    assert.ok(vars['--uni-top-cloud-ribbon'].startsWith('url("data:image/svg+xml,'));
    assert.ok(vars['--uni-cloud-crest-tl'].startsWith('url("data:image/svg+xml,'));
    assert.ok(vars['--uni-cloud-crest-br'].startsWith('url("data:image/svg+xml,'));
    byCat[m.category] = (byCat[m.category] || 0) + 1;
  }

  assert.deepEqual(byCat, {
    celestial_spirits: 5,
    arcane_guardians: 5,
    nature_mystics: 5,
    frost_mythics: 5
  });
  assert.equal(resolveLayoutMotif('celestial_jade_dragon').id, 'celestial_jade_dragon');
  assert.equal(resolveLayoutMotif('invalid_motif').id, DEFAULT_LAYOUT_MOTIF_ID);

  const doSrc = await readFile(path.join(rootDir, 'worker/systemAdminDO.js'), 'utf8');
  const mascotSrc = await readFile(path.join(rootDir, 'client/src/components/ThemeMascotArt.jsx'), 'utf8');
  assert.ok(!mascotSrc.includes('renderMascotBody'), 'Legacy hand-drawn SVG mascot code must be completely deleted');
  for (const id of LAYOUT_MOTIF_IDS) {
    assert.ok(doSrc.includes(`'${id}'`), `worker/systemAdminDO.js must allow mystical motif id "${id}"`);
  }

  for (const rel of [
    'client/src/components/Header.jsx',
    'client/src/components/SystemVerticalSidebar.jsx',
    'client/src/components/HomeHubPage.jsx',
    'client/src/components/SuperArenaPage.jsx',
    'client/src/components/PageLocationBar.jsx',
    'client/src/components/CommunityChatModal.jsx',
    'client/src/components/AdminBackdropStudioPanel.jsx'
  ]) {
    const src = await readFile(path.join(rootDir, rel), 'utf8');
    assert.ok(src.includes('ThemeMascotArt'), `${rel} must render dynamic ThemeMascotArt`);
  }
});

test('2–6 Player Co-Study & Multiplayer Room Relay supports multi-peer rosters without room-code drift', async () => {
  const [workerSrc, rtSrc, ctxSrc, hubSrc] = await Promise.all([
    readFile(path.join(rootDir, 'worker/index.js'), 'utf8'),
    readFile(path.join(rootDir, 'client/src/services/realtimeGameService.js'), 'utf8'),
    readFile(path.join(rootDir, 'client/src/contexts/CoStudyRoomContext.jsx'), 'utf8'),
    readFile(path.join(rootDir, 'client/src/components/CoStudyMultiplayerHub.jsx'), 'utf8')
  ]);

  assert.ok(workerSrc.includes('RELAY_ROOM_ROSTER') && workerSrc.includes('_broadcastRoster'));
  assert.ok(workerSrc.includes("url.pathname === '/api/v1/rooms/status'"));
  assert.ok(rtSrc.includes('this.peers = new Map()') && rtSrc.includes('applyRemoteRoster') && rtSrc.includes('getPlayersList'));
  assert.ok(!rtSrc.includes("err.type === 'unavailable-id'"), 'PeerJS unavailable-id must NEVER silently mutate roomCode');
  assert.ok(ctxSrc.includes('players: roomState.players') && ctxSrc.includes('peerCount: roomState.peerCount'));
  assert.ok(hubSrc.includes('kids-join-costudy-room') && hubSrc.includes('Mời Qua Chat Chung'));
});

test('Global Real-Time Community Chat, Matryoshka Even HomeHub, Hidden Raw URLs & 4×4 Admin Command Center', async () => {
  const [doSrc, workerSrc, chatSrc, adminChatSrc, adminSrc, homeSrc, locSrc, errSrc, appSrc] = await Promise.all([
    readFile(path.join(rootDir, 'worker/systemAdminDO.js'), 'utf8'),
    readFile(path.join(rootDir, 'worker/index.js'), 'utf8'),
    readFile(path.join(rootDir, 'client/src/components/CommunityChatModal.jsx'), 'utf8'),
    readFile(path.join(rootDir, 'client/src/components/AdminCommunityChatPanel.jsx'), 'utf8'),
    readFile(path.join(rootDir, 'client/src/components/AdminDashboardView.jsx'), 'utf8'),
    readFile(path.join(rootDir, 'client/src/components/HomeHubPage.jsx'), 'utf8'),
    readFile(path.join(rootDir, 'client/src/components/PageLocationBar.jsx'), 'utf8'),
    readFile(path.join(rootDir, 'client/src/components/SystemStatusErrorScreen.jsx'), 'utf8'),
    readFile(path.join(rootDir, 'client/src/App.jsx'), 'utf8')
  ]);

  // Community Chat SQLite + WS + Worker API + UI
  assert.ok(doSrc.includes('CREATE TABLE IF NOT EXISTS community_chat_messages'));
  assert.ok(doSrc.includes('CREATE TABLE IF NOT EXISTS community_chat_mutes'));
  assert.ok(doSrc.includes('_broadcastCommunityChatEvent') && doSrc.includes('runDeepSystemLogicAudit'));
  assert.ok(!doSrc.includes('FROM error_groups'), 'runDeepSystemLogicAudit must query telemetry_errors, not nonexistent error_groups');
  assert.ok(workerSrc.includes('/api/v1/community-chat/messages'));

  // Regression guard: ALL Admin chat & logic-audit subPaths MUST sit BEFORE the 404 Unknown admin endpoint catch-all!
  const catchAllIdx = workerSrc.indexOf('Unknown admin endpoint');
  assert.ok(catchAllIdx > 0, 'Worker admin catch-all must exist');
  for (const subRoute of [
    "subPath === 'logic-audit'",
    "subPath === 'community-chat/mutes'",
    "subPath === 'community-chat/mute'",
    "subPath === 'community-chat/broadcast'",
    "subPath.startsWith('community-chat/pin/')"
  ]) {
    const routeIdx = workerSrc.indexOf(subRoute);
    assert.ok(routeIdx > 0 && routeIdx < catchAllIdx, `${subRoute} must be reachable before Unknown admin endpoint 404`);
  }
  assert.ok(workerSrc.includes("url.searchParams.get('fresh') === '1'"), 'Bootstrap endpoint must support ?fresh=1 edge cache bypass');
  assert.ok(workerSrc.includes('} finally {') && workerSrc.includes('if (isMutation)'), 'Worker must invalidate edge caches AFTER admin mutation RPCs complete');

  const [liveCfgSrc, headerSrc, sidebarSrc, arenaSrc] = await Promise.all([
    readFile(path.join(rootDir, 'client/src/services/liveSystemConfig.js'), 'utf8'),
    readFile(path.join(rootDir, 'client/src/components/Header.jsx'), 'utf8'),
    readFile(path.join(rootDir, 'client/src/components/SystemVerticalSidebar.jsx'), 'utf8'),
    readFile(path.join(rootDir, 'client/src/components/SuperArenaPage.jsx'), 'utf8')
  ]);
  assert.ok(liveCfgSrc.includes('export function applyAuthoritativeAdminSnapshot'), 'liveSystemConfig must commit Admin sync snapshots immediately');
  assert.ok(liveCfgSrc.includes('fresh=1'), 'refreshLiveSystemSnapshot(true) must pass fresh=1');
  assert.ok(headerSrc.includes('data-header-tools-folder="true"'), 'Header must collapse utilities into a clean popover');
  assert.ok(!sidebarSrc.includes('collapsedGroups') && sidebarSrc.includes('data-sidebar-group='), 'Sidebar must keep all inner menu groups permanently expanded without inner collapse toggles');
  assert.ok(arenaSrc.includes('data-arena-folder-btn="filters"') && arenaSrc.includes('data-arena-folder-btn="tools"'), 'SuperArenaPage must group filters & utilities cleanly');

  assert.ok(chatSrc.includes('COMMUNITY_CHAT_CHANNELS') && chatSrc.includes('kids-community-chat-event'));
  assert.ok(adminChatSrc.includes('adminApi.runLogicAudit') && adminChatSrc.includes('adminApi.broadcastChatAnnouncement'));

  // Admin 4×4 = 16 Command Modules (Always Expanded) + 20 Motifs Studio
  assert.ok(adminSrc.includes("key: 'community_chat'") && adminSrc.includes('onPublishMotif'));
  assert.ok(adminSrc.includes('1. ĐIỀU HÀNH LIVE (4)') && adminSrc.includes('4. DI SẢN, AI & OPS (4)'));
  assert.ok(adminSrc.includes('applyAuthoritativeAdminSnapshot'));

  // Matryoshka Even HomeHub + Guided Orientation + Hidden Raw URLs
  assert.ok(homeSrc.includes('data-matryoshka-hub="true"') && homeSrc.includes('data-matryoshka-door={cap.id}'));
  assert.ok(locSrc.includes('data-guided-orientation-panel="true"') && locSrc.includes('Học Viện Việt Nam'));
  assert.ok(!errSrc.includes('Đường dẫn: {attemptedPath}'), 'Error screen must hide raw URL paths');
  assert.ok(appSrc.includes('applyLayoutMotifToDocument') && appSrc.includes('CommunityChatModal'));

  // Regression guard: AdminSecurityAndVaultPanels must import Smartphone icon from lucide-react
  const secPanelSrc = await readFile(path.join(rootDir, 'client/src/components/AdminSecurityAndVaultPanels.jsx'), 'utf8');
  assert.ok(/\bSmartphone\b[\s\S]*from 'lucide-react'/.test(secPanelSrc), 'AdminSecurityAndVaultPanels must import Smartphone from lucide-react');
});
