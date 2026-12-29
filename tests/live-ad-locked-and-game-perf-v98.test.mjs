import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const readText = (rel) => fs.readFileSync(path.join(rootDir, rel), 'utf8');

test('v98 Exclusive System-Locked Live Ad Banner has 8 SVG icons, marquee blink, NO dismiss button & Worker sync', () => {
  const iconsSrc = readText('client/src/components/ExclusiveBroadcastIcons.jsx');
  const bannerSrc = readText('client/src/components/SystemLiveAdBanner.jsx');
  const cssSrc = readText('client/src/styles/liveBroadcastBanner.css');
  const appSrc = readText('client/src/App.jsx');
  const adminSrc = readText('client/src/components/AdminDashboardView.jsx');
  const workerSrc = readText('worker/systemAdminDO.js');
  const liveCfgSrc = readText('client/src/services/liveSystemConfig.js');
  const swSrc = readText('client/public/sw.js');

  for (const id of [
    'celestial_megaphone',
    'crown_lotus',
    'phoenix_crest',
    'moon_fox_seal',
    'emerald_dragon',
    'diamond_alert',
    'sakura_ribbon',
    'star_trophy'
  ]) {
    assert.ok(iconsSrc.includes(id), `Missing exclusive broadcast icon: ${id}`);
  }

  assert.ok(bannerSrc.includes('data-live-ad-banner="true"'));
  assert.ok(bannerSrc.includes('data-no-dismiss="true"'));
  assert.ok(!bannerSrc.includes('>Ẩn<') && !bannerSrc.includes('onDismiss'), 'Banner must NEVER expose dismiss button');
  assert.ok(appSrc.includes('<SystemLiveAdBanner config={liveSysCfg} />'));
  assert.ok(!appSrc.includes('setDismissedAnnouncement(liveSysCfg.announcementText)'), 'App must NOT allow hiding live banner');

  assert.ok(adminSrc.includes('EXCLUSIVE_BROADCAST_ICONS') && adminSrc.includes('<SystemLiveAdBanner previewMode'));
  assert.ok(workerSrc.includes('announcementLockedNoDismiss = true') && workerSrc.includes('announcementIcon'));
  assert.ok(liveCfgSrc.includes('announcementLockedNoDismiss = true'));

  const noCommentsCss = cssSrc.replace(/\/\*[\s\S]*?\*\//g, '');
  assert.ok(!noCommentsCss.includes('backdrop-filter'), 'liveBroadcastBanner.css must never use backdrop-filter');
  assert.ok(cssSrc.includes('lbMarqueeScroll') && cssSrc.includes('lbBeaconBlink'));
  assert.ok(swSrc.includes("CACHE_VERSION = 'v117'"));
});

test('v98 Zero-quality-loss game lag optimizations (dirty HUD, memo SVGs, off-cursor pause, arena containment)', () => {
  const pvzSrc = readText('client/src/components/games/PlantZombieDefenseGame.jsx');
  const thumbSrc = readText('client/src/components/games/PvzPlantCardThumb.jsx');
  const plotSrc = readText('client/src/components/games/GardenPlot3DSvg.jsx');
  const cursorSrc = readText('client/src/components/CuteCursorLayer.jsx');
  const cssSrc = readText('client/src/styles/liveBroadcastBanner.css');

  assert.ok(pvzSrc.includes('lastHudRef'), 'PvZ must dirty-check HUD updates before triggering React re-renders');
  assert.ok(pvzSrc.includes('desynchronized: true'), 'PvZ canvas should request low-latency desynchronized 2D context');
  assert.ok(thumbSrc.includes('React.memo(PvzPlantCardThumb)'));
  assert.ok(plotSrc.includes('React.memo(GardenPlot3DSvg)'));
  assert.ok(
    cursorSrc.includes("ds?.gameActive === 'true'") || cursorSrc.includes('[data-arena-game-host="true"]'),
    'CuteCursorLayer must skip DOM trail storms over active games'
  );
  assert.ok(cssSrc.includes('[data-arena-game-host="true"]'));
});
