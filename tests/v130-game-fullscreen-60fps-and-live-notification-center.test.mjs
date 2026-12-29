import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

function createStorageMock() {
  const store = new Map();
  return {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => { store.set(k, String(v)); },
    removeItem: (k) => { store.delete(k); },
    clear: () => { store.clear(); }
  };
}

test('v130-1: Game Fullscreen CSS eliminates ancestor containing-block offsets, hides ALL festive/marquee/backdrop chrome & loads LAST in index.css', () => {
  const indexCss = read('client/src/index.css');
  const fsCss = read('client/src/styles/gameFullscreen.css');
  const roseCss = read('client/src/styles/rosePinkLuxuryDesign.css');
  const lbCss = read('client/src/styles/liveBroadcastBanner.css');
  const nyCss = read('client/src/styles/v124NewYear2027SystemTheme.css');

  // 1. gameFullscreen.css MUST be imported AFTER rosePinkLuxuryDesign, compactCleanLayout, v124NewYear2027SystemTheme
  const idxFs = indexCss.indexOf('@import "./styles/gameFullscreen.css";');
  const idxRose = indexCss.indexOf('@import "./styles/rosePinkLuxuryDesign.css";');
  const idxNy = indexCss.indexOf('@import "./styles/v124NewYear2027SystemTheme.css";');
  assert.ok(idxFs > idxRose && idxFs > idxNy, 'gameFullscreen.css must be imported LAST in index.css');

  // 2. rosePinkLuxuryDesign keyframes MUST end in transform: none (NOT translate3d(0,0,0) scale(1) which traps position: fixed!)
  assert.ok(roseCss.includes('transform: none;'), 'kidsLuxuryEnter/kidsGreetingBloom must release transform to none at 100%');
  assert.ok(
    !/@keyframes kidsLuxuryEnter[\s\S]*?100%\s*\{[\s\S]*?translate3d\(0,\s*0,\s*0\)/.test(roseCss),
    'kidsLuxuryEnter must NOT retain translate3d(0,0,0) at 100%'
  );

  // 3. Fullscreen neutralizes ancestor containing blocks, padding-left & max-width
  assert.ok(fsCss.includes('html[data-game-fullscreen="true"] .app-main-col'), 'Fullscreen resets .app-main-col padding');
  assert.ok(fsCss.includes('html[data-game-fullscreen="true"] main.app-main-scroll-pad'), 'Fullscreen resets main padding/max-width');
  assert.ok(fsCss.includes('contain: none !important;'), 'Fullscreen clears contain on ancestors and host');

  // 4. Fullscreen completely hides marquee banner, New Year 2027 overlay, static backdrop & live notification popups
  for (const sel of [
    '[data-live-ad-banner="true"]',
    '.ny-2027-festive-overlay',
    '.kawaii-static-backdrop',
    '[data-global-notif-live-banner="true"]',
    '[data-arena-slim-topbar="true"]'
  ]) {
    assert.ok(fsCss.includes(sel), `gameFullscreen.css must hide ${sel} during fullscreen`);
  }

  // 5. Neither index.css nor liveBroadcastBanner.css may apply contain: layout to fullscreen hosts
  assert.ok(indexCss.includes('[data-arena-game-host="true"]:not(.is-fullscreen)'));
  assert.ok(lbCss.includes('[data-arena-game-host="true"]:not(.is-fullscreen)'));
  assert.ok(nyCss.includes('html[data-game-fullscreen="true"] .ny-2027-festive-overlay'));

  // 6. Zero backdrop-filter in gameFullscreen.css (60 FPS invariant)
  assert.ok(!fsCss.includes('backdrop-filter'), 'gameFullscreen.css must contain zero backdrop-filter');
});

test('v130-2: 60FPS Game Anti-Lag Engine caps backing pixels cleanly, caches scenery gradients & pauses outer animations during gameplay', () => {
  const dinoCanvas = read('client/src/components/games/dinoCanvasRenderer.js');
  const dinoScenery = read('client/src/components/games/dinoSceneryRenderer.js');
  const dinoGame = read('client/src/components/games/DinoRunnerArenaGame.jsx');
  const pvzGame = read('client/src/components/games/PlantZombieDefenseGame.jsx');
  const arenaPage = read('client/src/components/SuperArenaPage.jsx');
  const memGame = read('client/src/components/MemoryMatchGame.jsx');
  const motion3d = read('client/src/components/Global3DMotionEngine.jsx');
  const cursorLayer = read('client/src/components/CuteCursorLayer.jsx');

  // 1. Dino DPR must NOT enforce the broken 1.5x minimum floor or double-multiply cssScale
  assert.ok(!dinoCanvas.includes('Math.max(1.5, rawDpr'), 'Broken 1.5x DPR floor must be removed');
  assert.ok(dinoCanvas.includes('maxPixels = isFullscreen ? 1450000 : 1100000'), 'Dino canvas enforces crisp backing pixel budget');
  assert.ok(dinoCanvas.includes('canvas.__dinoCtx2d'), 'Dino caches 2d canvas context');

  // 2. Scenery caches gradients instead of allocating every frame
  assert.ok(dinoScenery.includes('getCachedSceneryGrad'), 'dinoSceneryRenderer must cache gradients');
  assert.ok(dinoScenery.includes('lowBudget = false'), 'dinoSceneryRenderer supports lowBudget fast path');

  // 3. Dino Runner listens to fullscreenchange + resize & allows adaptive DPR down to 0.78
  assert.ok(dinoGame.includes("addEventListener('fullscreenchange', syncSize)"));
  assert.ok(dinoGame.includes('adaptiveDprRef.current > 0.78'));

  // 4. PvZ caps DPR at 1.35, uses zero-GC compaction & exposes fullscreen toggle
  assert.ok(pvzGame.includes('Math.min(1.35, Math.max(1, window.devicePixelRatio || 1))'));
  assert.ok(pvzGame.includes('compactPvzInPlace'));
  assert.ok(pvzGame.includes('data-pvz-fullscreen-btn="true"'));

  // 5. SuperArenaPage & MemoryMatchGame set data-game-active="true", and 3D motion / cursor skip work during games
  assert.ok(arenaPage.includes("document.documentElement.dataset.gameActive = 'true'"));
  assert.ok(memGame.includes("document.documentElement.dataset.gameActive = 'true'"));
  assert.ok(motion3d.includes("hasAttribute('data-game-active')"));
  assert.ok(!cursorLayer.includes("querySelector('[data-arena-game-host=\"true\"]')"), 'CuteCursorLayer must not run querySelector per pointer event');
});

test('v130-3: Ultra-Detailed Live Web Notification Hub tracks homework, system config diffs, app updates, schedule changes & suppresses popups in fullscreen/exam DND', async () => {
  const prevWindow = globalThis.window;
  const prevDocument = globalThis.document;
  const prevLocalStorage = globalThis.localStorage;

  const ls = createStorageMock();
  ls.setItem('v5_user_info', JSON.stringify({ id: 'stu_v130', role: 'student', username: 'minh_anh' }));
  const listeners = new Map();
  const dispatched = [];

  globalThis.localStorage = ls;
  globalThis.document = { documentElement: { dataset: {} } };
  globalThis.window = {
    localStorage: ls,
    addEventListener: (name, fn) => {
      if (!listeners.has(name)) listeners.set(name, new Set());
      listeners.get(name).add(fn);
    },
    removeEventListener: (name, fn) => listeners.get(name)?.delete(fn),
    dispatchEvent: (ev) => {
      dispatched.push({ type: ev.type, detail: ev.detail });
      const set = listeners.get(ev.type);
      if (set) {
        for (const fn of set) fn(ev);
      }
      return true;
    }
  };
  globalThis.CustomEvent = class CustomEvent {
    constructor(type, init = {}) {
      this.type = type;
      this.detail = init.detail;
    }
  };

  try {
    const hub = await import(`../client/src/services/systemNotificationHub.js?t=${Date.now()}`);

    // 1. Live config diff detection captures Admin announcement & Arena unlock changes accurately
    const diffs = hub.detectLiveConfigChanges(
      {
        systemConfig: { announcementText: 'Cũ', uiThemeMode: 'cosmic', kawaiiBackdropId: 'bg_1', maintenanceMode: false },
        arenaConfig: { unlockAllArenaStages: false }
      },
      {
        systemConfig: { announcementText: 'Lịch thi HSK tuần này!', uiThemeMode: 'daylight', kawaiiBackdropId: 'bg_2', maintenanceMode: false },
        arenaConfig: { unlockAllArenaStages: true }
      }
    );
    assert.equal(diffs.length, 4, 'Should detect announcement, theme, backdrop & arena unlock changes');
    assert.ok(diffs.some((d) => d.key === 'announcement' && d.priority === 'high'));
    assert.ok(diffs.some((d) => d.key === 'arena_unlock' && d.action?.target === 'super_arena'));

    // 2. Role sync event maps Teacher Homework Assignment with structured metadata & deep-link
    const hwNotif = hub.mapRoleSyncEventToNotification({
      eventId: 'ev_hw_1',
      eventKind: 'homework_assigned',
      actorRole: 'teacher',
      actorName: 'Cô Lan',
      summaryVi: 'Cô Lan vừa giao bài tập HSK 2 gồm 15 câu.',
      payload: { homeworkId: 'hw_99', title: 'Ôn tập HSK 2 Tuần 5', questionCount: 15, dueDate: '20:00 hôm nay' }
    });
    assert.equal(hwNotif.category, 'homework');
    assert.equal(hwNotif.priority, 'high');
    assert.equal(hwNotif.action?.kind, 'open_homework');
    assert.ok(hwNotif.metaItems.some((m) => m.label === 'Số câu' && m.value === '15 câu'));

    // 3. Push, dedup, read, unread counters & live banner emission
    const pushed1 = hub.pushSystemNotification(hwNotif);
    assert.ok(pushed1?.id);
    const dup = hub.pushSystemNotification(hwNotif);
    assert.equal(dup, null, 'Duplicate notification inside dedup window must be ignored');
    assert.equal(hub.getNotificationHubState().unreadCount, 1);
    assert.ok(dispatched.some((d) => d.type === hub.NOTIF_LIVE_BANNER_EVENT), 'Live banner fires when not suppressed');

    // 4. Fullscreen game & Exam DND automatically suppress live floating popups while still storing inbox items!
    dispatched.length = 0;
    globalThis.document.documentElement.dataset.gameFullscreen = 'true';
    assert.equal(hub.isNotificationPopupSuppressed(), true);
    const pushedDuringFs = hub.pushSystemNotification({
      fingerprint: 'sys_update_fs_test',
      category: 'system',
      priority: 'high',
      badge: 'CẬP NHẬT WEB',
      title: 'Phiên bản mới đã sẵn sàng',
      detail: 'Cập nhật v130'
    });
    assert.ok(pushedDuringFs?.id, 'Notification still recorded in inbox during fullscreen');
    assert.equal(
      dispatched.some((d) => d.type === hub.NOTIF_LIVE_BANNER_EVENT),
      false,
      'Live banner popup MUST be suppressed during fullscreen game'
    );
    assert.equal(hub.getNotificationHubState().unreadCount, 2);

    // 5. Mark read & mark all read update counters accurately
    hub.markNotificationRead(pushed1.id);
    assert.equal(hub.getNotificationHubState().unreadCount, 1);
    hub.markAllNotificationsRead('all');
    assert.equal(hub.getNotificationHubState().unreadCount, 0);
  } finally {
    globalThis.window = prevWindow;
    globalThis.document = prevDocument;
    globalThis.localStorage = prevLocalStorage;
  }
});

test('v130-4: Notification Bell & Center Modal are wired across Header, Teacher, Parent, Homework & App', () => {
  const header = read('client/src/components/Header.jsx');
  const app = read('client/src/App.jsx');
  const hw = read('client/src/components/DailyHomeworkStudioModal.jsx');
  const modal = read('client/src/components/GlobalNotificationCenter.jsx');

  assert.ok(header.includes('<NotificationBellButton'), 'Header mounts NotificationBellButton');
  assert.ok(app.includes('installSystemNotificationCollectors()'), 'App installs live notification collectors');
  assert.ok(app.includes('<GlobalLiveNotificationBanner'), 'App renders GlobalLiveNotificationBanner');
  assert.ok(app.includes('<GlobalNotificationCenterModal'), 'App renders GlobalNotificationCenterModal');
  assert.ok(hw.includes('HOMEWORK_SUMMARY_SYNC_EVENT'), 'DailyHomeworkReminderBanner feeds notification hub');
  assert.ok(!modal.includes('backdrop-blur'), 'GlobalNotificationCenter must have zero backdrop-blur');
});
