/**
 * zoomClassroomService.js — Live Zoom Classroom API, Teacher Notes Persistence & Utilities
 * Enforces strict RBAC matching server-side `canHostZoomClassroom` (Teacher / Admin / Nguyễn Ngọc Minh Anh ONLY).
 */

import { getStoredAuthToken } from './apiClient.js';
import { getDeviceHeaders } from './deviceIdentity.js';

export const OPEN_ZOOM_CLASSROOM_EVENT = 'kids-open-zoom-classroom';
const LOCAL_TEACHER_NOTES_KEY = 'kids_zoom_teacher_notes_local_v1';

export const ZOOM_SUBJECT_CATALOG = [
  { id: 'song_ngu', label: 'Song Ngữ Anh – Trung', icon: '🌏', badgeCls: 'bg-cyan-500/20 border-cyan-400/40 text-cyan-200' },
  { id: 'english', label: 'Tiếng Anh 3D (A0–C2)', icon: '🇬🇧', badgeCls: 'bg-indigo-500/20 border-indigo-400/40 text-indigo-200' },
  { id: 'chinese', label: 'Tiếng Trung HSK 1–9', icon: '🏮', badgeCls: 'bg-rose-500/20 border-rose-400/40 text-rose-200' },
  { id: 'homework_review', label: 'Chữa Bài & Sổ Lỗi Sai', icon: '📝', badgeCls: 'bg-amber-500/20 border-amber-400/40 text-amber-200' },
  { id: 'exam_prep', label: 'Luyện Thi & Phản Xạ', icon: '🏆', badgeCls: 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200' },
  { id: 'free_study', label: 'Kèm 1–1 & Tự Học', icon: '✨', badgeCls: 'bg-fuchsia-500/20 border-fuchsia-400/40 text-fuchsia-200' }
];

export const DEFAULT_LESSON_AGENDA_PRESETS = {
  song_ngu: [
    { id: 'ag_1', text: 'Điểm danh, khởi động & ôn nhanh 5 từ vựng buổi trước', minutes: 5, done: false },
    { id: 'ag_2', text: 'Giảng từ vựng & cấu trúc mới trực tiếp trên Bảng Trắng', minutes: 15, done: false },
    { id: 'ag_3', text: 'Luyện đọc phát âm chuẩn từng bé & sửa lỗi ngay tại lớp', minutes: 15, done: false },
    { id: 'ag_4', text: 'Thực hành bài tập / Siêu Game tương tác & giao BTVN', minutes: 10, done: false }
  ],
  english: [
    { id: 'ag_1', text: 'Warm-up Greeting & IPA Pronunciation Drill', minutes: 5, done: false },
    { id: 'ag_2', text: 'New Vocabulary & Grammar Structure on Whiteboard', minutes: 18, done: false },
    { id: 'ag_3', text: 'Speaking Roleplay & Interactive Q&A', minutes: 15, done: false },
    { id: 'ag_4', text: 'Recap Key Points & Assign Homework', minutes: 7, done: false }
  ],
  chinese: [
    { id: 'ag_1', text: 'Ôn 4 thanh điệu Pinyin & khởi động hội thoại ngắn', minutes: 5, done: false },
    { id: 'ag_2', text: 'Tập viết Hán tự trên Bảng Trắng ô chữ Mễ (米字格)', minutes: 18, done: false },
    { id: 'ag_3', text: 'Luyện đọc câu & đặt ví dụ HSK thực tế', minutes: 15, done: false },
    { id: 'ag_4', text: 'Tổng kết từ khó & giao bài tập viết Hán tự', minutes: 7, done: false }
  ],
  homework_review: [
    { id: 'ag_1', text: 'Kiểm tra tình hình hoàn thành bài tập về nhà', minutes: 5, done: false },
    { id: 'ag_2', text: 'Phân tích chi tiết các câu hay sai trong Sổ Tay Lỗi Sai', minutes: 20, done: false },
    { id: 'ag_3', text: 'Làm lại bài tương tự để học viên nắm chắc 100%', minutes: 15, done: false },
    { id: 'ag_4', text: 'Ghi nhận tiến bộ & chấm sao tuyên dương', minutes: 5, done: false }
  ]
};

export const TEACHER_QUICK_NOTE_TEMPLATES = [
  { label: '📌 Trọng tâm ngữ pháp', text: '\n📌 [TRỌNG TÂM NGỮ PHÁP]: ' },
  { label: '🗣️ Lỗi phát âm cần sửa', text: '\n🗣️ [LỖI PHÁT ÂM HAY MẮC]: ' },
  { label: '📚 Từ vựng cần nhắc lại', text: '\n📚 [TỪ VỰNG CẦN ÔN LẠI]: ' },
  { label: '⭐ Học viên nổi bật', text: '\n⭐ [KHEN NGỢI / TIẾN BỘ]: ' },
  { label: '📝 Dặn dò buổi sau', text: '\n📝 [KẾ HOẠCH BUỔI SAU]: ' }
];

export const STUDENT_EVAL_TAGS = [
  { id: 'pronunciation', label: '🗣️ Phát âm chuẩn', tone: 'emerald' },
  { id: 'focused', label: '🎯 Tập trung cao', tone: 'cyan' },
  { id: 'active', label: '🙋 Tích cực giơ tay', tone: 'amber' },
  { id: 'vocab_fast', label: '⚡ Nhớ từ nhanh', tone: 'violet' },
  { id: 'need_practice', label: '🔁 Cần ôn thêm', tone: 'rose' },
  { id: 'polite', label: '💖 Lễ phép ngoan', tone: 'pink' }
];

export function openGlobalZoomClassroom(detail = {}) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(OPEN_ZOOM_CLASSROOM_EVENT, { detail }));
}

export function normalizeZoomCodeClient(raw = '') {
  let str = String(raw || '').trim();
  if (!str) return '';
  const queryMatch = str.match(/[?&#]zoom=([A-Za-z0-9_-]+)/i);
  if (queryMatch && queryMatch[1]) {
    str = queryMatch[1];
  } else {
    const hashMatch = str.match(/#\/?zoom\/([A-Za-z0-9_-]+)/i);
    if (hashMatch && hashMatch[1]) str = hashMatch[1];
  }
  const clean = str
    .trim()
    .toUpperCase()
    .replace(/\s+/g, '-')
    .replace(/[^A-Z0-9_-]/g, '')
    .slice(0, 28);
  if (!clean || clean.length < 3) return '';
  return clean.startsWith('ZOOM-') ? clean : `ZOOM-${clean.replace(/^ZOOM_?/, '')}`;
}

export function buildZoomInviteUrl(roomCode = '') {
  const code = normalizeZoomCodeClient(roomCode);
  if (!code || typeof window === 'undefined') return '';
  return `${window.location.origin}/?zoom=${encodeURIComponent(code)}`;
}

export function buildZoomZaloInviteText(roomObj = {}) {
  const code = normalizeZoomCodeClient(roomObj.roomCode || '');
  const link = buildZoomInviteUrl(code);
  const title = roomObj.title || 'Lớp Học Zoom Song Ngữ Trực Tuyến';
  const host = roomObj.hostName || 'Giáo viên';
  const passLine = roomObj.passcode ? `\n🔑 Mật khẩu phòng: ${roomObj.passcode}` : '\n🔓 Phòng mở tự do (không cần mật khẩu)';
  return `🎥 MỜI VÀO LỚP HỌC ZOOM TRỰC TUYẾN\n📘 Buổi học: ${title}\n👩‍🏫 Giáo viên: ${host}\n🆔 Mã phòng: ${code}${passLine}\n👉 Bấm link vào học ngay: ${link}`;
}

export function formatZoomDuration(ms = 0) {
  const totalSec = Math.max(0, Math.floor(Number(ms) / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return hrs > 0 ? `${pad(hrs)}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
}

async function zoomFetch(path, options = {}) {
  const token = getStoredAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...getDeviceHeaders(),
    ...(token ? { Authorization: `Bearer ${token}`, 'X-Auth-Token': token } : {}),
    ...(options.headers || {})
  };
  const res = await fetch(path, {
    method: options.method || 'GET',
    headers,
    ...(options.body !== undefined ? { body: JSON.stringify(options.body) } : {})
  });
  let data = null;
  try {
    data = await res.json();
  } catch {
    data = { ok: false, error: `HTTP ${res.status}` };
  }
  if (!res.ok) {
    return {
      ok: false,
      status: res.status,
      code: data?.code || 'HTTP_ERROR',
      requiresPasscode: Boolean(data?.requiresPasscode),
      roomCode: data?.roomCode || '',
      roomTitle: data?.roomTitle || '',
      hostName: data?.hostName || '',
      error: data?.error || `Yêu cầu thất bại (HTTP ${res.status})`
    };
  }
  return data;
}

export const zoomApi = {
  listActiveRooms() {
    return zoomFetch('/api/v1/zoom/rooms/active');
  },
  createRoom(payload) {
    return zoomFetch('/api/v1/zoom/rooms', { method: 'POST', body: payload });
  },
  inviteRoom(roomCode, payload = {}) {
    return zoomFetch(`/api/v1/zoom/rooms/${encodeURIComponent(roomCode)}/invite`, { method: 'POST', body: payload });
  },
  getJoinInfo(roomCode, passcode = '') {
    const q = passcode ? `?passcode=${encodeURIComponent(passcode)}` : '';
    return zoomFetch(`/api/v1/zoom/rooms/${encodeURIComponent(roomCode)}/join${q}`);
  },
  updateRoom(roomCode, payload) {
    return zoomFetch(`/api/v1/zoom/rooms/${encodeURIComponent(roomCode)}`, { method: 'PATCH', body: payload });
  },
  endRoom(roomCode) {
    return zoomFetch(`/api/v1/zoom/rooms/${encodeURIComponent(roomCode)}`, { method: 'DELETE' });
  },
  getTeacherNotes(roomCode) {
    return zoomFetch(`/api/v1/zoom/rooms/${encodeURIComponent(roomCode)}/teacher-notes`);
  },
  saveTeacherNotes(roomCode, payload) {
    return zoomFetch(`/api/v1/zoom/rooms/${encodeURIComponent(roomCode)}/teacher-notes`, { method: 'PUT', body: payload });
  },
  listTeacherNotesHistory(limit = 25) {
    return zoomFetch(`/api/v1/zoom/teacher-notes/history?limit=${encodeURIComponent(limit)}`);
  }
};

export function buildZoomWebSocketUrl({ roomCode, clientId, name, avatar, intent = 'join', title = '', subject = '', passcode = '' }) {
  if (typeof window === 'undefined') return '';
  const token = getStoredAuthToken();
  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const params = new URLSearchParams();
  if (token) params.set('token', token);
  params.set('clientId', clientId);
  params.set('name', String(name || 'Học Viên').slice(0, 48));
  params.set('avatar', String(avatar || '🐼').slice(0, 12));
  params.set('intent', intent);
  if (title) params.set('title', String(title).slice(0, 120));
  if (subject) params.set('subject', String(subject).slice(0, 32));
  if (passcode) params.set('passcode', String(passcode).slice(0, 16));
  return `${proto}//${window.location.host}/ws/zoom/${encodeURIComponent(roomCode)}?${params.toString()}`;
}

// Local offline mirror for Teacher Private Notes so zero text is ever lost if network drops
export function readLocalTeacherNotesMap() {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(LOCAL_TEACHER_NOTES_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function writeLocalTeacherNote(roomCode, noteObj) {
  if (typeof window === 'undefined' || !roomCode) return;
  try {
    const map = readLocalTeacherNotesMap();
    map[roomCode] = { ...noteObj, roomCode, updatedAt: new Date().toISOString() };
    const entries = Object.entries(map)
      .sort((a, b) => String(b[1]?.updatedAt || '').localeCompare(String(a[1]?.updatedAt || '')))
      .slice(0, 30);
    window.localStorage.setItem(LOCAL_TEACHER_NOTES_KEY, JSON.stringify(Object.fromEntries(entries)));
  } catch {}
}

export function exportTeacherNoteToMarkdown(note = {}, roomInfo = {}) {
  const title = note.title || roomInfo.title || `Buổi học ${note.roomCode || roomInfo.roomCode || ''}`;
  const roomCode = note.roomCode || roomInfo.roomCode || 'ZOOM';
  const updated = note.updatedAt ? new Date(note.updatedAt).toLocaleString('vi-VN') : new Date().toLocaleString('vi-VN');
  const lines = [
    `# 📘 BIÊN BẢN & GHI CHÚ GIÁO VIÊN — ${title}`,
    '',
    `- **Mã phòng Zoom**: \`${roomCode}\``,
    `- **Chuyên đề**: ${ZOOM_SUBJECT_CATALOG.find((s) => s.id === (note.subject || roomInfo.subject))?.label || 'Song Ngữ'}`,
    `- **Cập nhật lúc**: ${updated}`,
    ''
  ];

  const agenda = Array.isArray(note.agenda) ? note.agenda : [];
  if (agenda.length > 0) {
    lines.push('## 1. Giáo Án & Tiến Độ Buổi Học');
    for (const item of agenda) {
      lines.push(`- [${item.done ? 'x' : ' '}] ${item.text} _(${item.minutes || 10} phút)_`);
    }
    lines.push('');
  }

  lines.push('## 2. Ghi Chú Riêng Của Giáo Viên');
  lines.push(note.privateNotes?.trim() ? note.privateNotes.trim() : '_(Chưa có ghi chú riêng)_');
  lines.push('');

  const evals = note.studentEvals && typeof note.studentEvals === 'object' ? Object.values(note.studentEvals) : [];
  if (evals.length > 0) {
    lines.push('## 3. Đánh Giá & Điểm Danh Từng Học Viên');
    for (const ev of evals) {
      const stars = '⭐'.repeat(Math.max(1, Math.min(5, Number(ev.stars) || 5)));
      const tags = Array.isArray(ev.tags) && ev.tags.length > 0
        ? ev.tags.map((tid) => STUDENT_EVAL_TAGS.find((t) => t.id === tid)?.label || tid).join(', ')
        : 'Chưa gắn nhãn';
      lines.push(`### ${ev.avatar || '🎓'} ${ev.name || 'Học viên'} — ${ev.attendance || 'Có mặt'} • ${stars}`);
      lines.push(`- **Nhận xét nhanh**: ${tags}`);
      if (ev.remark?.trim()) lines.push(`- **Ghi chú riêng**: ${ev.remark.trim()}`);
      lines.push('');
    }
  }

  lines.push('## 4. Tóm Tắt Bài Học & Bài Tập Về Nhà Gửi Lớp');
  lines.push(note.homeworkSummary?.trim() ? note.homeworkSummary.trim() : '_(Chưa giao tóm tắt / BTVN)_');
  lines.push('');

  return lines.join('\n');
}

export function triggerMarkdownDownload(filename, content) {
  if (typeof window === 'undefined') return;
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
