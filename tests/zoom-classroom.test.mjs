import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { canHostZoomClassroom, normalizeZoomRoomCode } from '../worker/securityHelpers.js';
import { canHostZoomClassroom as clientCanHostZoom } from '../client/src/services/accountSessionEngine.js';

const ROOT = path.resolve(import.meta.dirname, '..');
const readText = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('Zoom RBAC: strictly allows ONLY teacher, admin, and Nguyễn Ngọc Minh Anh', () => {
  const allowed = [
    { role: 'admin', username: 'bao_nguyen', email: 'baonguyen@kidsenglish.edu.vn' },
    { role: 'teacher', username: 'co_lan', displayName: 'Cô Lan Anh' },
    { role: 'student', id: 'minh_anh', username: 'minh_anh', email: 'minhanh@kidsenglish.edu.vn' },
    { role: 'student', displayName: 'Bé Nguyễn Ngọc Minh Anh' },
    { role: 'student', name: 'nguyen ngoc minh anh' }
  ];
  for (const user of allowed) {
    assert.equal(canHostZoomClassroom(user), true, `server should allow ${JSON.stringify(user)}`);
    assert.equal(clientCanHostZoom(user), true, `client should allow ${JSON.stringify(user)}`);
  }

  const denied = [
    null,
    undefined,
    {},
    { role: 'student', username: 'be_lix', email: 'lix@kidsenglish.edu.vn', displayName: 'Bé Lix' },
    { role: 'student', username: 'student_01', displayName: 'Nguyễn Minh Quân' },
    { role: 'parent', username: 'parent_user', email: 'parent@kidsenglish.edu.vn', displayName: 'Phụ Huynh' },
    { role: 'parent', username: 'minh_anh', email: 'minhanh@kidsenglish.edu.vn', displayName: 'Bé Nguyễn Ngọc Minh Anh' }
  ];
  for (const user of denied) {
    assert.equal(canHostZoomClassroom(user), false, `server should deny ${JSON.stringify(user)}`);
    assert.equal(clientCanHostZoom(user), false, `client should deny ${JSON.stringify(user)}`);
  }
});

test('Zoom room code normalization prefixes ZOOM-, extracts URLs, and strips unsafe chars', () => {
  assert.equal(normalizeZoomRoomCode('ab12'), 'ZOOM-AB12');
  assert.equal(normalizeZoomRoomCode('zoom-class_9'), 'ZOOM-CLASS_9');
  assert.equal(normalizeZoomRoomCode('  zoom_88  '), 'ZOOM-88');
  assert.equal(normalizeZoomRoomCode('https://kids-english-agent.leluongbaonguyen.workers.dev/?zoom=ZOOM-0WDZ'), 'ZOOM-0WDZ');
  assert.equal(normalizeZoomRoomCode('https://example.com/#/zoom/0wdz'), 'ZOOM-0WDZ');
  assert.equal(normalizeZoomRoomCode('a'), '');
  assert.equal(normalizeZoomRoomCode('!@'), '');
});

test('Backend enforces Zoom host RBAC on REST, DO SQLite, and WebSocket relay', () => {
  const worker = readText('worker/index.js');
  const adminDO = readText('worker/systemAdminDO.js');

  assert.match(worker, /\/ws\/zoom\//);
  assert.match(worker, /\/api\/v1\/zoom\/rooms\/active/);
  assert.match(worker, /\/api\/v1\/zoom\/rooms/);
  assert.match(worker, /\/api\/v1\/zoom\/teacher-notes\/history/);
  assert.match(worker, /ZOOM_HOST_FORBIDDEN/);
  assert.match(worker, /ZOOM_TEACHER_NOTES_FORBIDDEN/);
  assert.match(worker, /hostOnly:\s*true/);
  assert.match(worker, /X-Zoom-Host/);
  assert.match(worker, /ZOOM_RTC_OFFER/);
  assert.match(worker, /ZOOM_WB_STROKE/);
  assert.match(worker, /ZOOM_TEACHER_NOTE_SYNC/);
  assert.match(worker, /ZOOM_NAV_FOLLOW/);

  assert.match(adminDO, /CREATE TABLE IF NOT EXISTS zoom_classrooms/);
  assert.match(adminDO, /CREATE TABLE IF NOT EXISTS zoom_teacher_notes/);
  assert.match(adminDO, /createZoomClassroom\(/);
  assert.match(adminDO, /saveZoomTeacherNotes\(/);
  assert.match(adminDO, /canHostZoomClassroom\(user\)/);
  assert.match(adminDO, /_broadcastZoomClassEvent\(/);
  assert.match(adminDO, /inviteZoomClassroom\(/);
  assert.match(adminDO, /ZOOM_PASSCODE_REQUIRED/);
  assert.match(worker, /subPath === 'invite'/);
  assert.match(worker, /_ensureZoomHydrated\(/);
});

test('Frontend Zoom Studio supports Full/Mini-PiP/Pill, Whiteboard templates, and fail-closed Teacher Notes', () => {
  const studio = readText('client/src/components/GlobalZoomClassroomStudio.jsx');
  const wb = readText('client/src/components/ZoomWhiteboardCanvas.jsx');
  const notes = readText('client/src/components/ZoomTeacherNotesPanel.jsx');
  const ctx = readText('client/src/contexts/ZoomClassroomContext.jsx');
  const app = readText('client/src/App.jsx');
  const header = readText('client/src/components/Header.jsx');
  const sidebar = readText('client/src/components/SystemVerticalSidebar.jsx');
  const admin = readText('client/src/components/AdminDashboardView.jsx');

  // View modes & minimizable PiP/Pill
  assert.match(studio, /data-zoom-studio="full"/);
  assert.match(studio, /data-zoom-studio="mini"/);
  assert.match(studio, /data-zoom-studio="pill"/);
  assert.match(studio, /data-zoom-studio="lobby"/);
  assert.match(studio, /data-zoom-host-restricted="true"/);
  assert.match(studio, /data-zoom-minimize-pip-btn="true"/);
  assert.match(studio, /data-zoom-minimize-pill-btn="true"/);

  // Interactive Whiteboard tools & templates
  for (const tpl of ['plain', 'ruled', 'grid', 'tianzige', 'chalkboard']) {
    assert.ok(wb.includes(`'${tpl}'`), `whiteboard missing template ${tpl}`);
  }
  assert.match(wb, /data-zoom-wb-student-draw-toggle="true"/);
  assert.match(wb, /laser/);
  assert.match(wb, /sticky/);
  assert.match(wb, /handleExportPng/);

  // Teacher Notes strict privacy guard
  assert.match(notes, /if\s*\(!canHost\)\s*return\s*null;/);
  assert.match(notes, /data-zoom-teacher-notes="true"/);
  assert.match(notes, /exportTeacherNoteToMarkdown/);

  // Global mounting & entry points
  assert.match(ctx, /kids-zoom-sync-context/);
  assert.match(ctx, /RTCPeerConnection/);
  assert.match(app, /ZoomClassroomProvider/);
  assert.match(app, /GlobalZoomClassroomStudio/);
  assert.match(header, /data-header-zoom-btn="true"/);
  assert.match(sidebar, /tool_zoom_classroom/);
  assert.match(admin, /data-admin-header-zoom-btn="true"/);

  // Instant Invite, Global Live Banner, Passcode Modal & Community Chat Zoom routing
  const chat = readText('client/src/components/CommunityChatModal.jsx');
  const vault = readText('client/src/services/userStateVault.js');
  assert.match(studio, /data-zoom-global-live-banner="true"/);
  assert.match(studio, /data-zoom-host-invite-btn="true"/);
  assert.match(studio, /data-zoom-invite-modal="true"/);
  assert.match(studio, /data-zoom-passcode-modal="true"/);
  assert.match(vault, /kids-zoom-class-event/);
  assert.match(chat, /openGlobalZoomClassroom/);
  assert.match(chat, /Giáo Viên/);
  assert.match(ctx, /kids_pending_zoom_join/);
});
