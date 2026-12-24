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

test('20 Vietnamese Heritage, Lý Dynasty Dragon & Super Christmas Layout Motifs are strictly balanced 4×5 = 20 with SVG vars', async () => {
  assert.equal(LAYOUT_MOTIFS_CATALOG.length, 20, 'Must provide exactly 20 layout motifs');
  assert.equal(LAYOUT_MOTIF_IDS.length, 20);
  assert.equal(new Set(LAYOUT_MOTIF_IDS).size, 20);
  assert.equal(DEFAULT_LAYOUT_MOTIF_ID, 'ly_dynasty_dragon');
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

  assert.deepEqual(byCat, { dragon_north: 5, christmas: 5, central_south: 5, mascots: 5 });
  assert.equal(resolveLayoutMotif('christmas_santa_velvet').id, 'christmas_santa_velvet');
  assert.equal(resolveLayoutMotif('invalid_motif').id, DEFAULT_LAYOUT_MOTIF_ID);

  const doSrc = await readFile(path.join(rootDir, 'worker/systemAdminDO.js'), 'utf8');
  for (const id of LAYOUT_MOTIF_IDS) {
    assert.ok(doSrc.includes(`'${id}'`), `worker/systemAdminDO.js must allow motif id "${id}"`);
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
  assert.ok(workerSrc.includes('/api/v1/community-chat/messages') && workerSrc.includes('/api/v1/admin/logic-audit'));
  assert.ok(chatSrc.includes('COMMUNITY_CHAT_CHANNELS') && chatSrc.includes('kids-community-chat-event'));
  assert.ok(adminChatSrc.includes('adminApi.runLogicAudit') && adminChatSrc.includes('adminApi.broadcastChatAnnouncement'));

  // Admin 4×4 = 16 Command Modules + 20 Motifs Studio
  assert.ok(adminSrc.includes("key: 'community_chat'") && adminSrc.includes('onPublishMotif'));
  assert.ok(adminSrc.includes('1. ĐIỀU HÀNH LIVE (4)') && adminSrc.includes('4. DI SẢN, AI & OPS (4)'));

  // Matryoshka Even HomeHub + Guided Orientation + Hidden Raw URLs
  assert.ok(homeSrc.includes('data-matryoshka-hub="true"') && homeSrc.includes('data-matryoshka-door={cap.id}'));
  assert.ok(locSrc.includes('data-guided-orientation-panel="true"') && locSrc.includes('Học Viện Việt Nam'));
  assert.ok(!errSrc.includes('Đường dẫn: {attemptedPath}'), 'Error screen must hide raw URL paths');
  assert.ok(appSrc.includes('applyLayoutMotifToDocument') && appSrc.includes('CommunityChatModal'));
});
