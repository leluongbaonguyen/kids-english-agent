import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { buildStyledPlannerXlsxEntries } from '../client/src/utils/plannerExcelEngine.js';
import { buildCuteProExcelWorkbookXml } from '../client/src/utils/cuteExcelTemplateBuilder.js';
import {
  STEALTH_REMINDER_MODES,
  isWithinQuietHours,
  resolveReminderDeliveryProfile,
  claimHiddenReminderSlot,
  clearHiddenReminderFiredCache
} from '../client/src/services/hiddenReminderEngine.js';

const ROOT = process.cwd();
const readText = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('v129.1 Planner Excel (.xlsx) uses 100% Times New Roman font, full 4-side cute pastel borders, wrapText, 2 sheets & live SUM formulas', () => {
  const sampleItems = [
    {
      id: 't1',
      startTime: '06:30',
      endTime: '07:00',
      category: 'health',
      title: 'Khởi động sáng & uống nước ấm',
      detail: 'Uống 300ml nước ấm chanh mật ong, giãn cơ nhẹ nhàng 15 phút nạp năng lượng.',
      priority: 'high',
      remindBefore: 5,
      bellTone: 'morning_bird',
      calories: 0,
      waterMl: 300,
      days: ['daily']
    },
    {
      id: 't2',
      startTime: '07:15',
      endTime: '07:45',
      category: 'meal',
      title: 'Bữa sáng khoai lang + sữa đậu nành',
      detail: '200g khoai lang luộc + 350ml sữa đậu nành ít đường.',
      priority: 'medium',
      remindBefore: 5,
      bellTone: 'music_box',
      calories: 435,
      waterMl: 200,
      days: ['Mon', 'Wed', 'Fri']
    }
  ];

  const entries = buildStyledPlannerXlsxEntries(sampleItems);
  const byName = new Map(entries.map((e) => [e.name, e.content]));

  assert.ok(byName.has('xl/styles.xml'));
  assert.ok(byName.has('xl/worksheets/sheet1.xml'));
  assert.ok(byName.has('xl/worksheets/sheet2.xml'));

  const stylesXml = byName.get('xl/styles.xml');
  assert.ok(stylesXml.includes('name val="Times New Roman"'), 'Planner Excel must use Times New Roman font');
  assert.equal(stylesXml.includes('Calibri'), false, 'Planner Excel must not fall back to Calibri');
  assert.ok(stylesXml.includes('style="thin"') && stylesXml.includes('style="medium"') && stylesXml.includes('style="double"'), 'Planner Excel must include cute full cell borders & double footer border');
  assert.ok(stylesXml.includes('wrapText="1"'), 'Planner Excel must enable wrapText so long descriptions are never cut off');

  const sheet1Xml = byName.get('xl/worksheets/sheet1.xml');
  assert.ok(sheet1Xml.includes('ySplit="3"'), 'Sheet 1 must freeze title & header rows');
  assert.ok(sheet1Xml.includes('<autoFilter'), 'Sheet 1 must enable AutoFilter');
  assert.ok(sheet1Xml.includes('<f>SUM(I4:I5)</f>') && sheet1Xml.includes('<f>SUM(J4:J5)</f>'), 'Sheet 1 must compute live Calo & Water SUM formulas');
  assert.ok(sheet1Xml.includes('customHeight="1"'), 'Sheet 1 must compute explicit row heights for wrapped content');

  const sheet2Xml = byName.get('xl/worksheets/sheet2.xml');
  assert.ok(sheet2Xml.includes('HƯỚNG DẪN NHẬP KẾ HOẠCH'), 'Workbook must include Sheet 2 Visual Guide');

  // Admin 6-sheet Excel template also upgraded to Times New Roman + 4-side cute borders
  const adminExcelXml = buildCuteProExcelWorkbookXml();
  assert.ok(adminExcelXml.includes('ss:FontName="Times New Roman"'), 'Admin 6-sheet Excel template must use Times New Roman');
  assert.ok(adminExcelXml.includes('ss:Color="#D8B4CE"'), 'Admin 6-sheet Excel template must use 4-side pastel cute borders');
});

test('v129.2 Hidden Background Reminder Engine enforces 3 stealth modes, midnight-safe quiet hours & cross-tab dedup reset', () => {
  assert.deepEqual(STEALTH_REMINDER_MODES.map((m) => m.id), ['stealth_hidden', 'gentle_whisper', 'full_alarm']);

  const quietCfg = { quietHoursEnabled: true, quietStart: '22:30', quietEnd: '06:00', reminderStealthMode: 'full_alarm', bellVolume: 0.9 };
  assert.equal(isWithinQuietHours(new Date('2026-12-29T23:15:00'), quietCfg), true);
  assert.equal(isWithinQuietHours(new Date('2026-12-29T05:45:00'), quietCfg), true);
  assert.equal(isWithinQuietHours(new Date('2026-12-29T08:00:00'), quietCfg), false);

  // During quiet hours, even full_alarm automatically softens to silent stealth mode
  const quietProfile = resolveReminderDeliveryProfile(quietCfg, new Date('2026-12-29T23:30:00'));
  assert.equal(quietProfile.mode, 'stealth_hidden');
  assert.equal(quietProfile.silentOs, true);
  assert.equal(quietProfile.showFullModal, false);
  assert.equal(quietProfile.showMicroPill, true);

  // Default stealth_hidden mode never hijacks screen with blocking modal
  const stealthProfile = resolveReminderDeliveryProfile({ reminderStealthMode: 'stealth_hidden', quietHoursEnabled: false }, new Date('2026-12-29T10:00:00'));
  assert.equal(stealthProfile.showFullModal, false);
  assert.equal(stealthProfile.showMicroPill, true);
  assert.equal(stealthProfile.silentOs, true);

  // Cross-tab dedup claims once, rejects duplicate, and resets cleanly on schedule replace
  clearHiddenReminderFiredCache();
  assert.equal(claimHiddenReminderSlot('2026-12-29:item1:exact'), true);
  assert.equal(claimHiddenReminderSlot('2026-12-29:item1:exact'), false);
  clearHiddenReminderFiredCache();
  assert.equal(claimHiddenReminderSlot('2026-12-29:item1:exact'), true);
  clearHiddenReminderFiredCache();
});

test('v129.3 Auto-Delete Old Schedule on Update is enforced by default across Client, Service, SQLite DO & WebSocket', () => {
  const plannerPage = readText('client/src/components/DailyPlannerPage.jsx');
  assert.ok(plannerPage.includes("useState('replace')"), 'Excel import must default to auto-replace old schedule');
  assert.ok(plannerPage.includes('useState(false)') && plannerPage.includes('data-compact-daily-planner="v129"'), 'Daily Planner must default to compact single-focus layout');
  assert.ok(plannerPage.includes('data-hidden-reminder-studio="true"'), 'Daily Planner must expose All-Device Hidden Reminder Studio');

  const plannerSvc = readText('client/src/services/dailyPlannerService.js');
  assert.ok(plannerSvc.includes("batchImportDailyPlan(items, mode = 'replace')"), 'batchImportDailyPlan must default to replace mode');
  assert.ok(plannerSvc.includes('clearHiddenReminderFiredCache()'), 'Replacing schedule must clear old reminder dedup cache');
  assert.ok(plannerSvc.includes("'kids-planner-schedule-replaced'"), 'Must broadcast schedule replacement locally & react to remote WS replace');

  const doSrc = readText('worker/systemAdminDO.js');
  assert.ok(doSrc.includes("batchSaveDailyPlan(ownerId = 'global', items = [], mode = 'replace')"));
  assert.ok(doSrc.includes("DELETE FROM push_sent_log WHERE sent_key LIKE ?"), 'Replacing schedule in SQLite must purge stale push dedup logs');
  assert.ok(doSrc.includes("type: 'planner_schedule_replaced'"), 'Replacing schedule must push immediate wipe-and-replace over WebSockets to all user devices');

  const swSrc = readText('client/public/sw.js');
  assert.ok(swSrc.includes("const CACHE_VERSION = 'v117';"), 'Must preserve sw.js CACHE_VERSION invariant');
  assert.ok(swSrc.includes("action: 'open_note'") && swSrc.includes('OPEN_QUICK_NOTE_SHORTCUT'), 'SW notifications must support stealth silent mode & Open Quick Note action');
});

test('v129.4 Ultra-Detailed Quick Note App Shortcut wired across Header, Mobile App, Desktop Home, Global App Drawer & PWA Manifest', () => {
  const shortcutSrc = readText('client/src/components/QuickNoteAppShortcut.jsx');
  assert.ok(shortcutSrc.includes('data-quick-note-drawer="true"') && shortcutSrc.includes('handleToggleVoiceDictation') && shortcutSrc.includes('handleExportWord'));

  const headerSrc = readText('client/src/components/Header.jsx');
  const mobileSrc = readText('client/src/components/MobileNativeHomeApp.jsx');
  const homeSrc = readText('client/src/components/HomeHubPage.jsx');
  const appSrc = readText('client/src/App.jsx');
  const manifestSrc = readText('client/public/manifest.json');

  assert.ok(headerSrc.includes('<QuickNoteShortcutButton variant="header" />'), 'Header must mount 1-tap Quick Note shortcut');
  assert.ok(mobileSrc.includes('QuickNoteShortcutButton'), 'Mobile App Home must mount 1-tap Quick Note shortcut');
  assert.ok(homeSrc.includes('data-home-quick-note-shortcut="true"'), 'Desktop Home Hub must mount 1-tap Quick Note shortcut');
  assert.ok(appSrc.includes('<QuickNoteAppShortcutDrawer'), 'App root must mount global Quick Note Slide-Over Drawer (Alt+N)');
  assert.ok(manifestSrc.includes('quick_note=1'), 'PWA manifest.json must include home-screen long-press Quick Note shortcut');
});
