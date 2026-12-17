/**
 * notesService.js — Ultra-Detailed iPhone-Ready Smart Notes & Notification Completion Log
 * Synced across all signed-in devices in <1s via accountSessionEngine + userStateVault.
 */

export const NOTES_STORAGE_KEY = 'kids_iphone_notes_v1';
export const NOTIF_RECEIPT_LOG_KEY = 'kids_notif_completion_log_v1';
export const NOTES_UPDATED_EVENT = 'kids-notes-updated';
export const NOTIF_RECEIPTS_UPDATED_EVENT = 'kids-notif-receipts-updated';

export const NOTE_FOLDERS = [
  { id: 'work', label: 'Việc Làm', emoji: '💼', bar: 'from-cyan-400 to-blue-500', pill: 'bg-cyan-500/20 border-cyan-400/45 text-cyan-200' },
  { id: 'study', label: 'Học Song Ngữ', emoji: '📚', bar: 'from-fuchsia-400 to-purple-500', pill: 'bg-fuchsia-500/20 border-fuchsia-400/45 text-fuchsia-200' },
  { id: 'vocab', label: 'Từ Vựng Ghim', emoji: '🀄', bar: 'from-amber-400 to-orange-500', pill: 'bg-amber-500/20 border-amber-400/45 text-amber-200' },
  { id: 'health', label: 'Sức Khỏe', emoji: '💪', bar: 'from-emerald-400 to-teal-500', pill: 'bg-emerald-500/20 border-emerald-400/45 text-emerald-200' },
  { id: 'personal', label: 'Cá Nhân & Ý Tưởng', emoji: '✨', bar: 'from-pink-400 to-rose-500', pill: 'bg-pink-500/20 border-pink-400/45 text-pink-200' }
];

export const NOTE_COLOR_THEMES = {
  gold: { id: 'gold', label: 'Vàng iPhone', card: 'from-amber-950/85 via-[#241a0d] to-slate-950 border-amber-300/60', accent: 'text-amber-300' },
  cyan: { id: 'cyan', label: 'Xanh Đại Dương', card: 'from-cyan-950/85 via-[#0f1d34] to-slate-950 border-cyan-300/55', accent: 'text-cyan-300' },
  rose: { id: 'rose', label: 'Hồng Phấn Cute', card: 'from-rose-950/85 via-[#291124] to-slate-950 border-rose-300/55', accent: 'text-rose-300' },
  emerald: { id: 'emerald', label: 'Ngọc Lục Bảo', card: 'from-emerald-950/85 via-[#0c2620] to-slate-950 border-emerald-300/55', accent: 'text-emerald-300' },
  violet: { id: 'violet', label: 'Tím Vũ Trụ', card: 'from-violet-950/85 via-[#1c1138] to-slate-950 border-violet-300/55', accent: 'text-violet-300' }
};

function getStorage() {
  if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') return window.localStorage;
  if (typeof globalThis !== 'undefined' && typeof globalThis.localStorage !== 'undefined') return globalThis.localStorage;
  return null;
}

function hasWindow() {
  return typeof window !== 'undefined';
}

function getTodayDateIso(now = new Date()) {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const DEFAULT_NOTES = [
  {
    id: 'note_iphone_welcome',
    title: '📌 Checklist Tập Trung Hôm Nay (iPhone Widget)',
    content: 'Nhấn trực tiếp từng dòng để tick hoàn thành ngay trên iPhone hoặc nhận thông báo đẩy tự động!',
    folder: 'study',
    color: 'gold',
    priority: 'high',
    pinned: true,
    showOnIphoneSummary: true,
    reminderDate: '',
    reminderTime: '20:00',
    bellTone: 'kitty_bell',
    bilingualTag: 'focus (tập trung) • 专注 (zhuānzhù)',
    checklist: [
      { id: 'ck_1', text: 'Ôn 10 câu Siêu Bài Tập Mẫu Giáo → Tiến Sĩ', done: false },
      { id: 'ck_2', text: 'Chinh phục 1 lượt Cờ Tỉ Phú 120 Quốc Gia', done: false },
      { id: 'ck_3', text: 'Uống đủ 2,000ml nước & kiểm tra tổng kết ngày', done: false }
    ],
    completed: false,
    completedAt: null,
    updatedAt: '2026-12-16T08:00:00.000Z'
  },
  {
    id: 'note_iphone_vocab',
    title: '🗣️ Mẫu Câu Giao Tiếp Anh – Trung Cần Nhớ',
    content: 'Ghi chú nhanh các cụm câu hay gặp khi luyện nói hằng ngày.',
    folder: 'vocab',
    color: 'cyan',
    priority: 'normal',
    pinned: true,
    showOnIphoneSummary: true,
    reminderDate: '',
    reminderTime: '',
    bellTone: 'fairy_sparkle',
    bilingualTag: 'Consistency beats intensity • 坚持就是胜利 (Jiānchí jiùshì shènglì)',
    checklist: [
      { id: 'ck_v1', text: 'Step by step (Từng bước một) — 一步一步 (Yībù yībù)', done: false },
      { id: 'ck_v2', text: 'Well begun is half done — 良好的开端是成功的一半', done: false }
    ],
    completed: false,
    completedAt: null,
    updatedAt: '2026-12-16T07:30:00.000Z'
  },
  {
    id: 'note_iphone_health',
    title: '💪 Sức Khỏe & BMI Hằng Ngày',
    content: 'Theo dõi nước uống, cân nặng buổi sáng & chế độ Eat Clean chuẩn TDEE.',
    folder: 'health',
    color: 'emerald',
    priority: 'normal',
    pinned: false,
    showOnIphoneSummary: true,
    reminderDate: '',
    reminderTime: '17:30',
    bellTone: 'music_box',
    bilingualTag: 'Healthy mind, healthy body • 身心健康 (Shēnxīn jiànkāng)',
    checklist: [
      { id: 'ck_h1', text: 'Đi bộ / giãn cơ 20 phút buổi chiều', done: false },
      { id: 'ck_h2', text: 'Cập nhật cân nặng & vòng eo lên biểu đồ 3D', done: false }
    ],
    completed: false,
    completedAt: null,
    updatedAt: '2026-12-16T07:00:00.000Z'
  }
];

function normalizeNote(raw = {}) {
  const id = String(raw?.id || `note_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`);
  const checklist = Array.isArray(raw?.checklist)
    ? raw.checklist
        .filter((c) => c && String(c.text || '').trim())
        .slice(0, 40)
        .map((c, idx) => ({
          id: String(c.id || `${id}_c${idx}`),
          text: String(c.text || '').trim().slice(0, 220),
          done: Boolean(c.done)
        }))
    : [];
  const folderOk = NOTE_FOLDERS.some((f) => f.id === raw?.folder);
  const colorOk = Object.prototype.hasOwnProperty.call(NOTE_COLOR_THEMES, raw?.color);
  return {
    id,
    title: String(raw?.title || 'Ghi chú mới').trim().slice(0, 140),
    content: String(raw?.content || '').trim().slice(0, 3000),
    folder: folderOk ? raw.folder : 'personal',
    color: colorOk ? raw.color : 'gold',
    priority: ['high', 'normal', 'low'].includes(raw?.priority) ? raw.priority : 'normal',
    pinned: Boolean(raw?.pinned),
    showOnIphoneSummary: raw?.showOnIphoneSummary !== false,
    reminderDate: String(raw?.reminderDate || '').slice(0, 10),
    reminderTime: /^\d{2}:\d{2}$/.test(String(raw?.reminderTime || '')) ? String(raw.reminderTime) : '',
    bellTone: String(raw?.bellTone || 'kitty_bell'),
    bilingualTag: String(raw?.bilingualTag || '').trim().slice(0, 200),
    checklist,
    completed: Boolean(raw?.completed),
    completedAt: raw?.completedAt || null,
    updatedAt: raw?.updatedAt || new Date().toISOString()
  };
}

function emitNotesUpdated(notes) {
  if (!hasWindow()) return;
  try {
    window.dispatchEvent(new CustomEvent(NOTES_UPDATED_EVENT, { detail: { notes } }));
  } catch {}
}

export function getLocalNotes() {
  const storage = getStorage();
  if (!storage) return DEFAULT_NOTES;
  try {
    const raw = storage.getItem(NOTES_STORAGE_KEY);
    if (raw === null) return DEFAULT_NOTES;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEFAULT_NOTES;
    return parsed.map(normalizeNote);
  } catch {
    return DEFAULT_NOTES;
  }
}

export function saveLocalNotes(notes = []) {
  const clean = (Array.isArray(notes) ? notes : []).slice(0, 150).map(normalizeNote);
  const storage = getStorage();
  if (storage) {
    try {
      storage.setItem(NOTES_STORAGE_KEY, JSON.stringify(clean));
    } catch {}
  }
  emitNotesUpdated(clean);
  return clean;
}

export function subscribeNotesUpdates(listener) {
  if (!hasWindow() || typeof listener !== 'function') return () => {};
  const onNotes = (e) => listener({ notes: e?.detail?.notes || getLocalNotes() });
  const onReceipts = (e) => listener({ receipts: e?.detail?.receipts || getNotifCompletionReceipts() });
  const onStorage = (e) => {
    if (!e || e.key === NOTES_STORAGE_KEY || e.key === NOTIF_RECEIPT_LOG_KEY || e.key === null) {
      listener({ notes: getLocalNotes(), receipts: getNotifCompletionReceipts() });
    }
  };
  window.addEventListener(NOTES_UPDATED_EVENT, onNotes);
  window.addEventListener(NOTIF_RECEIPTS_UPDATED_EVENT, onReceipts);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(NOTES_UPDATED_EVENT, onNotes);
    window.removeEventListener(NOTIF_RECEIPTS_UPDATED_EVENT, onReceipts);
    window.removeEventListener('storage', onStorage);
  };
}

export function upsertNote(noteInput = {}) {
  const list = getLocalNotes();
  const normalized = normalizeNote({ ...noteInput, updatedAt: new Date().toISOString() });
  const idx = list.findIndex((n) => n.id === normalized.id);
  const next = idx >= 0
    ? list.map((n, i) => (i === idx ? normalized : n))
    : [normalized, ...list];
  return saveLocalNotes(next);
}

export function toggleNoteCompleted(noteId, forceDone = null) {
  const list = getLocalNotes();
  const nowIso = new Date().toISOString();
  const next = list.map((n) => {
    if (n.id !== noteId) return n;
    const targetDone = forceDone !== null ? Boolean(forceDone) : !n.completed;
    return {
      ...n,
      completed: targetDone,
      completedAt: targetDone ? nowIso : null,
      updatedAt: nowIso
    };
  });
  return saveLocalNotes(next);
}

export function toggleNoteChecklistItem(noteId, checkId) {
  const list = getLocalNotes();
  const nowIso = new Date().toISOString();
  const next = list.map((n) => {
    if (n.id !== noteId) return n;
    const nextList = n.checklist.map((c) => (c.id === checkId ? { ...c, done: !c.done } : c));
    const allDone = nextList.length > 0 && nextList.every((c) => c.done);
    return {
      ...n,
      checklist: nextList,
      completed: nextList.length > 0 ? allDone : n.completed,
      completedAt: allDone ? nowIso : (n.checklist.length > 0 ? null : n.completedAt),
      updatedAt: nowIso
    };
  });
  return saveLocalNotes(next);
}

export function deleteNote(noteId) {
  const next = getLocalNotes().filter((n) => n.id !== noteId);
  return saveLocalNotes(next);
}

export function getDueNotesAtTime(hhmm = '', dateStr = getTodayDateIso()) {
  if (!/^\d{2}:\d{2}$/.test(hhmm)) return [];
  return getLocalNotes().filter((n) => {
    if (n.completed || !n.reminderTime) return false;
    if (n.reminderDate && n.reminderDate !== dateStr) return false;
    return n.reminderTime === hhmm;
  });
}

export function buildIphoneNotesShareText(notes = getLocalNotes()) {
  const pinnedOrSummary = notes.filter((n) => !n.completed && (n.pinned || n.showOnIphoneSummary));
  const target = pinnedOrSummary.length > 0 ? pinnedOrSummary : notes.filter((n) => !n.completed).slice(0, 5);
  const header = `📱 GHI CHÚ iPHONE • ${getTodayDateIso()} (${target.length} mục)\n` + '─'.repeat(28);
  const lines = target.map((n, idx) => {
    const ckDone = n.checklist.filter((c) => c.done).length;
    const ckMeta = n.checklist.length ? ` [${ckDone}/${n.checklist.length}]` : '';
    const rem = n.reminderTime ? ` ⏰ ${n.reminderTime}` : '';
    const sub = n.checklist.slice(0, 4).map((c) => `   ${c.done ? '☑' : '☐'} ${c.text}`).join('\n');
    return `${idx + 1}. ${n.priority === 'high' ? '🔴 ' : ''}${n.title}${rem}${ckMeta}${n.bilingualTag ? `\n   🌐 ${n.bilingualTag}` : ''}${sub ? `\n${sub}` : ''}`;
  });
  return `${header}\n${lines.join('\n\n')}`;
}

export function buildNotesIcsContent(notes = getLocalNotes()) {
  const withReminders = notes.filter((n) => !n.completed && n.reminderTime);
  const todayCompact = getTodayDateIso().replace(/-/g, '');
  const events = withReminders.map((n) => {
    const [hh, mm] = n.reminderTime.split(':');
    const dateCompact = (n.reminderDate ? n.reminderDate.replace(/-/g, '') : todayCompact);
    const dtStart = `${dateCompact}T${hh}${mm}00`;
    const desc = [
      n.content,
      n.bilingualTag ? `Từ vựng: ${n.bilingualTag}` : '',
      ...n.checklist.map((c) => `${c.done ? '[x]' : '[ ]'} ${c.text}`),
      `Đánh dấu xong: /#/ke-hoach-ngay?mark_note=${encodeURIComponent(n.id)}`
    ]
      .filter(Boolean)
      .join('\\n');
    return [
      'BEGIN:VEVENT',
      `UID:note-${n.id}@kidsacademy.app`,
      `DTSTAMP:${todayCompact}T000000Z`,
      `DTSTART:${dtStart}`,
      'DURATION:PT15M',
      `SUMMARY:📝 ${n.title}`,
      `DESCRIPTION:${desc}`,
      'BEGIN:VALARM',
      'TRIGGER:PT0M',
      'ACTION:DISPLAY',
      `DESCRIPTION:${n.title}`,
      'END:VALARM',
      'END:VEVENT'
    ].join('\r\n');
  });

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Kids Academy Pro//iPhone Notes Reminders//VI',
    'CALSCALE:GREGORIAN',
    ...events,
    'END:VCALENDAR'
  ].join('\r\n');
}

export function downloadNotesIphoneIcs(notes = getLocalNotes()) {
  if (!hasWindow()) return 0;
  const count = notes.filter((n) => !n.completed && n.reminderTime).length;
  if (count === 0) return 0;
  const content = buildNotesIcsContent(notes);
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `KidsAcademy_iPhone_Notes_${getTodayDateIso()}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return count;
}

// ============================================================================
// NOTIFICATION COMPLETION RECEIPT LEDGER (Syncs across devices)
// ============================================================================

export function getNotifCompletionReceipts() {
  const storage = getStorage();
  if (!storage) return [];
  try {
    const raw = storage.getItem(NOTIF_RECEIPT_LOG_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function recordNotifCompletionReceipt({
  itemId = '',
  kind = 'planner', // 'planner' | 'note'
  title = '',
  source = 'alarm_overlay', // 'push_action' | 'alarm_overlay' | 'deeplink' | 'banner'
  dateStr = getTodayDateIso(),
  starsAwarded = 10
} = {}) {
  const entry = {
    receiptId: `rcpt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    itemId: String(itemId || ''),
    kind,
    title: String(title || 'Mục nhắc nhở').slice(0, 140),
    source,
    dateStr,
    starsAwarded: Number(starsAwarded) || 0,
    completedAt: new Date().toISOString(),
    undone: false
  };
  const next = [entry, ...getNotifCompletionReceipts()].slice(0, 60);
  const storage = getStorage();
  if (storage) {
    try {
      storage.setItem(NOTIF_RECEIPT_LOG_KEY, JSON.stringify(next));
    } catch {}
  }
  if (hasWindow()) {
    try {
      window.dispatchEvent(new CustomEvent(NOTIF_RECEIPTS_UPDATED_EVENT, { detail: { receipts: next, latest: entry } }));
    } catch {}
  }
  return entry;
}

export function markReceiptUndone(receiptId) {
  const next = getNotifCompletionReceipts().map((r) =>
    r.receiptId === receiptId ? { ...r, undone: true } : r
  );
  const storage = getStorage();
  if (storage) {
    try {
      storage.setItem(NOTIF_RECEIPT_LOG_KEY, JSON.stringify(next));
    } catch {}
  }
  if (hasWindow()) {
    try {
      window.dispatchEvent(new CustomEvent(NOTIF_RECEIPTS_UPDATED_EVENT, { detail: { receipts: next } }));
    } catch {}
  }
  return next;
}
