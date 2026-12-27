import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildBroadcastFeedItems } from '../client/src/services/broadcastHubBridge.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const readText = (rel) => fs.readFileSync(path.join(rootDir, rel), 'utf8');

test('v102 Broadcast Hub Bridge merges ad, new app updates & live chat messages cleanly without duplicates', () => {
  const items = buildBroadcastFeedItems(
    {
      announcementText: 'Thông báo học tập mới!',
      announcementIncludeUpdates: true,
      announcementLinkChat: true,
      announcementChatChannel: 'study_qa',
      communityChatAnnouncement: 'Chúc cả nhà học giỏi'
    },
    { hasUpdate: true, latestBuildId: 'b_v102', latestNotes: ['Cập nhật siêu mượt'] },
    { latestChatBroadcast: { text: 'Ai chơi PvZ không?', displayName: 'Minh Anh', channel: 'multiplayer', at: Date.now() } }
  );

  assert.equal(items.length, 4);
  assert.equal(items[0].kind, 'ad');
  assert.equal(items[1].kind, 'update');
  assert.ok(items[1].text.includes('Có bản cập nhật mới'));
  assert.ok(items[1].text.includes('Cập nhật siêu mượt'));
  assert.equal(items[2].kind, 'chat_pin');
  assert.equal(items[3].kind, 'chat_live');
  assert.ok(items[3].text.includes('Minh Anh'));

  // Deduplication check
  const dup = buildBroadcastFeedItems(
    { announcementText: 'Same', announcementIncludeUpdates: false, announcementLinkChat: false },
    { hasUpdate: true },
    null
  );
  assert.equal(dup.length, 1);
});

test('v102 2-way linking connects SystemLiveAdBanner, CommunityChatModal, Header, Admin & Worker', () => {
  const bannerSrc = readText('client/src/components/SystemLiveAdBanner.jsx');
  const chatSrc = readText('client/src/components/CommunityChatModal.jsx');
  const headerSrc = readText('client/src/components/Header.jsx');
  const adminSrc = readText('client/src/components/AdminDashboardView.jsx');
  const workerSrc = readText('worker/systemAdminDO.js');
  const swSrc = readText('client/public/sw.js');

  assert.ok(bannerSrc.includes('data-chat-linked'));
  assert.ok(bannerSrc.includes('data-banner-chat-btn="true"'));
  assert.ok(bannerSrc.includes('data-banner-update-btn="true"'));
  assert.ok(bannerSrc.includes('openChatFromBroadcast') && bannerSrc.includes('openUpdateFromBroadcast'));

  assert.ok(chatSrc.includes('data-chat-broadcast-sync="true"'));
  assert.ok(chatSrc.includes('data-chat-push-banner-btn="true"'));
  assert.ok(chatSrc.includes('recordLatestChatForTicker'));
  assert.ok(chatSrc.includes('handleBroadcastMessageToBanner'));

  assert.ok(headerSrc.includes('kids-open-app-update'));
  assert.ok(adminSrc.includes('announcementLinkChat') && adminSrc.includes('announcementSyncChatPin') && adminSrc.includes('announcementIncludeUpdates'));
  assert.ok(workerSrc.includes('merged.announcementSyncChatPin') && workerSrc.includes('merged.communityChatAnnouncement = String(merged.announcementText)'));
  assert.ok(swSrc.includes("CACHE_VERSION = 'v112'"));
});
