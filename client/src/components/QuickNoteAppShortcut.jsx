import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  StickyNote,
  Plus,
  Pin,
  PinOff,
  CheckCircle2,
  Circle,
  Trash2,
  Search,
  X,
  Mic,
  MicOff,
  Clock,
  CalendarPlus,
  Download,
  Copy,
  Check,
  Sparkles,
  Bell
} from 'lucide-react';
import { ViewportModalPortal } from './ViewportModalPortal.jsx';
import {
  NOTE_FOLDERS,
  NOTE_COLOR_THEMES,
  getLocalNotes,
  upsertNote,
  deleteNote,
  toggleNoteCompleted,
  toggleNoteChecklistItem,
  subscribeNotesUpdates
} from '../services/notesService.js';
import { upsertDailyPlanItem, getTodayDateStr } from '../services/dailyPlannerService.js';
import { dispatchHiddenNoteOsNotification } from '../services/hiddenReminderEngine.js';

export const QUICK_NOTE_OPEN_EVENT = 'kids-open-quick-note-shortcut';

export function openQuickNoteAppShortcut(detail = {}) {
  if (typeof window === 'undefined') return;
  try {
    window.dispatchEvent(new CustomEvent(QUICK_NOTE_OPEN_EVENT, { detail }));
  } catch {}
}

/**
 * QuickNoteShortcutButton — Compact 1-Tap App Shortcut Pill for Header, Mobile Home & Desktop Hub (v129)
 */
export function QuickNoteShortcutButton({ variant = 'header', className = '' }) {
  const [activeCount, setActiveCount] = useState(() => {
    try {
      return getLocalNotes().filter((n) => !n.completed).length;
    } catch {
      return 0;
    }
  });

  useEffect(() => {
    const sync = () => {
      try {
        setActiveCount(getLocalNotes().filter((n) => !n.completed).length);
      } catch {}
    };
    return subscribeNotesUpdates(sync);
  }, []);

  if (variant === 'mobile_tile') {
    return (
      <button
        type="button"
        data-quick-note-shortcut="mobile"
        onClick={() => openQuickNoteAppShortcut({ source: 'mobile_home' })}
        className={`relative rounded-2xl p-2.5 bg-gradient-to-br from-amber-500/20 via-orange-500/15 to-rose-500/20 border border-amber-300/55 hover:border-amber-200 flex flex-col items-center justify-center gap-1 text-amber-100 active:scale-95 transition cursor-pointer ${className}`}
        title="Lối tắt Note Nhanh Siêu Chi Tiết (Alt+N)"
      >
        <StickyNote className="w-4 h-4 text-amber-300" />
        <span className="text-[10px] font-black truncate max-w-full">Note Nhanh</span>
        {activeCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-amber-400 text-slate-950 text-[9.5px] font-black flex items-center justify-center border border-slate-950 shadow">
            {activeCount > 99 ? '99+' : activeCount}
          </span>
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      data-quick-note-shortcut={variant}
      onClick={() => openQuickNoteAppShortcut({ source: variant })}
      className={`relative inline-flex h-8 sm:h-9 px-2.5 rounded-xl sm:rounded-2xl text-[10.5px] font-black border items-center gap-1.5 cursor-pointer active:scale-95 transition shrink-0 whitespace-nowrap bg-gradient-to-r from-amber-500/25 via-orange-500/20 to-rose-500/25 border-amber-300/65 text-amber-100 hover:border-amber-200 ${className}`}
      title="Lối Tắt Note Nhanh Siêu Chi Tiết (phím tắt Alt+N)"
    >
      <StickyNote className="w-3.5 h-3.5 text-amber-300 shrink-0" />
      <span className="hidden md:inline">Note</span>
      {activeCount > 0 && (
        <span className="min-w-[16px] h-[16px] px-1 rounded-full bg-amber-400 text-slate-950 text-[9px] font-black flex items-center justify-center">
          {activeCount > 99 ? '99+' : activeCount}
        </span>
      )}
    </button>
  );
}

/**
 * QuickNoteAppShortcutDrawer — Global Slide-Over Ultra-Detailed Quick Note Studio (v129)
 * Accessible from ANY screen via 1-tap App Shortcut or `Alt+N`:
 *  - Instant capture with folder, pastel color, priority, bilingual tag & hidden reminder time
 *  - Interactive checklist builder & 1-tap tick
 *  - Voice-to-Text dictation (`🎤 Nói để ghi`)
 *  - 1-tap send directly into Daily Planner & Hidden All-Device Reminder
 *  - Export notes cleanly to Word (.doc) or Copy
 *  - Live-synced across all signed-in devices via notesService + Cloud Vault!
 */
export default function QuickNoteAppShortcutDrawer({ canUseDailyPlanner = false, addToast }) {
  const [open, setOpen] = useState(false);
  const [notes, setNotes] = useState(() => getLocalNotes());
  const [search, setSearch] = useState('');
  const [folderFilter, setFolderFilter] = useState('all');
  const [editingId, setEditingId] = useState('');
  const [draft, setDraft] = useState({
    title: '',
    content: '',
    folder: 'study',
    color: 'gold',
    priority: 'normal',
    pinned: true,
    reminderTime: '',
    bilingualTag: '',
    checklistText: ''
  });
  const [dictating, setDictating] = useState(false);
  const [copiedId, setCopiedId] = useState('');
  const recognitionRef = useRef(null);

  useEffect(() => {
    const refresh = () => setNotes(getLocalNotes());
    const unsubNotes = subscribeNotesUpdates(refresh);

    const onOpenEvt = (ev) => {
      const detail = ev?.detail || {};
      refresh();
      if (detail.presetTitle) {
        setDraft((p) => ({ ...p, title: String(detail.presetTitle).slice(0, 120) }));
      }
      setOpen(true);
    };

    const onKeyDown = (e) => {
      if (e.altKey && !e.ctrlKey && !e.metaKey && String(e.key || '').toLowerCase() === 'n') {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };

    // Deep-link URL support from PWA Home Screen Shortcut (?quick_note=1)
    try {
      const fullUrl = `${window.location.search}${window.location.hash}`;
      if (fullUrl.includes('quick_note=1')) {
        setOpen(true);
      }
    } catch {}

    window.addEventListener(QUICK_NOTE_OPEN_EVENT, onOpenEvt);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      unsubNotes();
      window.removeEventListener(QUICK_NOTE_OPEN_EVENT, onOpenEvt);
      window.removeEventListener('keydown', onKeyDown);
      try { recognitionRef.current?.stop?.(); } catch {}
    };
  }, []);

  const resetDraft = useCallback(() => {
    setEditingId('');
    setDraft({
      title: '',
      content: '',
      folder: 'study',
      color: 'gold',
      priority: 'normal',
      pinned: true,
      reminderTime: '',
      bilingualTag: '',
      checklistText: ''
    });
  }, []);

  const handleSaveNote = (e) => {
    e?.preventDefault?.();
    const cleanTitle = draft.title.trim() || draft.content.trim().slice(0, 50);
    if (!cleanTitle) {
      addToast?.('⚠️ Nhập tiêu đề hoặc nội dung ghi chú nhanh nhé!', 'warning');
      return;
    }
    const existing = editingId ? notes.find((n) => n.id === editingId) : null;
    const checklistLines = draft.checklistText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((text, idx) => ({
        id: existing?.checklist?.[idx]?.id || `qck_${Date.now()}_${idx}`,
        text,
        done: Boolean(existing?.checklist?.[idx]?.done)
      }));

    const saved = upsertNote({
      ...(existing || {}),
      id: editingId || undefined,
      title: cleanTitle,
      content: draft.content.trim(),
      folder: draft.folder,
      color: draft.color,
      priority: draft.priority,
      pinned: draft.pinned,
      reminderTime: draft.reminderTime,
      bilingualTag: draft.bilingualTag.trim(),
      checklist: checklistLines,
      showOnIphoneSummary: true
    });
    setNotes(getLocalNotes());
    resetDraft();
    addToast?.(
      saved?.reminderTime
        ? `📝 Đã lưu Note & hẹn nhắc ẩn lúc ${saved.reminderTime} trên mọi thiết bị!`
        : '📝 Đã lưu Note nhanh & đồng bộ toàn thiết bị!',
      'success'
    );
  };

  const handleEditNote = (n) => {
    setEditingId(n.id);
    setDraft({
      title: n.title || '',
      content: n.content || '',
      folder: n.folder || 'study',
      color: n.color || 'gold',
      priority: n.priority || 'normal',
      pinned: Boolean(n.pinned),
      reminderTime: n.reminderTime || '',
      bilingualTag: n.bilingualTag || '',
      checklistText: (n.checklist || []).map((c) => c.text).join('\n')
    });
  };

  const handleToggleVoiceDictation = () => {
    if (dictating) {
      try { recognitionRef.current?.stop?.(); } catch {}
      setDictating(false);
      return;
    }
    const SR = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);
    if (!SR) {
      addToast?.('⚠️ Trình duyệt hiện tại chưa hỗ trợ nhập giọng nói trực tiếp.', 'warning');
      return;
    }
    try {
      const rec = new SR();
      rec.lang = 'vi-VN';
      rec.continuous = false;
      rec.interimResults = false;
      rec.onresult = (event) => {
        const transcript = event?.results?.[0]?.[0]?.transcript || '';
        if (transcript) {
          setDraft((p) => ({
            ...p,
            content: p.content ? `${p.content}\n${transcript}` : transcript
          }));
        }
      };
      rec.onerror = () => setDictating(false);
      rec.onend = () => setDictating(false);
      recognitionRef.current = rec;
      setDictating(true);
      rec.start();
    } catch {
      setDictating(false);
    }
  };

  const handleSendNoteToPlanner = async (note) => {
    if (!canUseDailyPlanner) {
      await dispatchHiddenNoteOsNotification(note, { silent: true });
      addToast?.('🔇 Đã bắn thử nhắc ẩn nền cho Note này trên thiết bị!', 'success');
      return;
    }
    await upsertDailyPlanItem({
      startTime: note.reminderTime || '20:00',
      category: note.folder === 'health' ? 'health' : note.folder === 'work' ? 'work' : 'study',
      title: note.title,
      detail: [note.content, note.bilingualTag].filter(Boolean).join(' • '),
      priority: note.priority === 'high' ? 'high' : 'medium',
      remindBefore: 5,
      days: ['daily'],
      enabled: true
    });
    addToast?.(`📅 Đã chuyển "${note.title}" vào Kế Hoạch & Nhắc Ẩn lúc ${note.reminderTime || '20:00'}!`, 'success');
  };

  const handleExportWord = () => {
    const htmlRows = notes
      .map(
        (n, idx) =>
          `<tr><td style="border:1px solid #d8b4ce;padding:6px;text-align:center;">${idx + 1}</td>` +
          `<td style="border:1px solid #d8b4ce;padding:6px;font-weight:bold;">${n.title}</td>` +
          `<td style="border:1px solid #d8b4ce;padding:6px;">${(n.content || '').replace(/\n/g, '<br/>')}${
            n.checklist?.length
              ? '<br/>' + n.checklist.map((c) => `${c.done ? '☑' : '☐'} ${c.text}`).join('<br/>')
              : ''
          }</td>` +
          `<td style="border:1px solid #d8b4ce;padding:6px;text-align:center;">${n.reminderTime || '—'}</td></tr>`
      )
      .join('');
    const docHtml = `<html><head><meta charset="utf-8"><style>body{font-family:"Times New Roman",serif;font-size:12pt;}table{border-collapse:collapse;width:100%;}th{background:#881337;color:#fff;padding:8px;border:1px solid #881337;}</style></head><body><h2 style="text-align:center;color:#881337;">SỔ GHI CHÚ NHANH • KIDS ACADEMY PRO (${getTodayDateStr()})</h2><table><thead><tr><th>#</th><th>Tiêu đề Note</th><th>Nội dung &amp; Checklist</th><th>Giờ nhắc ẩn</th></tr></thead><tbody>${htmlRows}</tbody></table></body></html>`;
    const blob = new Blob(['\uFEFF', docHtml], { type: 'application/msword;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `So_Ghi_Chu_Nhanh_KidsAcademy_${getTodayDateStr()}.doc`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    addToast?.('📄 Đã xuất Sổ Note (Font Times New Roman) ra file Word!', 'success');
  };

  const filteredNotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return notes.filter((n) => {
      if (folderFilter !== 'all' && n.folder !== folderFilter) return false;
      if (!q) return true;
      return `${n.title} ${n.content} ${n.bilingualTag} ${(n.checklist || []).map((c) => c.text).join(' ')}`
        .toLowerCase()
        .includes(q);
    });
  }, [notes, search, folderFilter]);

  if (!open) return null;

  return (
    <ViewportModalPortal onClose={() => setOpen(false)} zIndexClass="z-[999960]">
      <div
        data-quick-note-drawer="true"
        onClick={(e) => e.stopPropagation()}
        className="viewport-modal-panel w-full max-w-2xl max-h-[92dvh] overflow-y-auto custom-scrollbar rounded-3xl border-2 border-amber-300/65 bg-gradient-to-br from-[#260c1f] via-[#170e2e] to-[#0c0a1d] p-4 sm:p-5 text-white shadow-2xl space-y-4"
      >
        {/* HEADER */}
        <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-300 via-orange-400 to-rose-500 text-slate-950 flex items-center justify-center shrink-0 shadow">
              <StickyNote className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-black font-heading text-white truncate">
                📝 Lối Tắt Note Nhanh Siêu Chi Tiết
              </h2>
              <p className="text-[11px] text-amber-200/90 truncate">
                Mở tức thì mọi nơi (phím <kbd className="px-1 rounded bg-white/15 font-mono text-[10px]">Alt+N</kbd>) • Đồng bộ toàn thiết bị &amp; Nhắc ẩn nền
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleExportWord}
              className="px-2.5 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-300/45 text-amber-100 text-[10.5px] font-black inline-flex items-center gap-1 cursor-pointer"
              title="Xuất toàn bộ Note ra Word (Font Times New Roman)"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Word</span>
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white cursor-pointer"
              aria-label="Đóng Lối Tắt Note"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* INSTANT QUICK CAPTURE COMPOSER */}
        <form onSubmit={handleSaveNote} className="rounded-2xl bg-slate-950/80 border border-amber-300/35 p-3 space-y-2.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-black text-amber-200 inline-flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{editingId ? 'Đang sửa Note' : 'Tạo Note Siêu Tốc'}</span>
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleToggleVoiceDictation}
                className={`px-2 py-1 rounded-lg border text-[10.5px] font-black inline-flex items-center gap-1 cursor-pointer ${
                  dictating
                    ? 'bg-rose-500/30 border-rose-400 text-rose-100'
                    : 'bg-white/10 border-white/15 text-cyan-200 hover:bg-white/15'
                }`}
              >
                {dictating ? <MicOff className="w-3 h-3" /> : <Mic className="w-3 h-3" />}
                <span>{dictating ? 'Đang nghe...' : 'Nói để ghi'}</span>
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={resetDraft}
                  className="px-2 py-1 rounded-lg bg-slate-800 text-slate-300 text-[10.5px] font-bold cursor-pointer"
                >
                  Hủy sửa
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-[1fr_130px] gap-2">
            <input
              type="text"
              value={draft.title}
              onChange={(e) => setDraft((p) => ({ ...p, title: e.target.value }))}
              placeholder="Tiêu đề ghi chú nhanh (vd: 5 cấu trúc IELTS cần thuộc, việc cần làm chiều nay)..."
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/15 text-white font-bold focus:outline-none focus:border-amber-300"
            />
            <div className="relative">
              <Clock className="w-3.5 h-3.5 text-amber-300 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="time"
                value={draft.reminderTime}
                onChange={(e) => setDraft((p) => ({ ...p, reminderTime: e.target.value }))}
                title="Hẹn giờ nhắc ẩn cho Note này"
                className="w-full pl-8 pr-2 py-2 rounded-xl bg-slate-900 border border-white/15 text-amber-200 font-mono font-bold focus:outline-none focus:border-amber-300"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <textarea
              rows={2}
              value={draft.content}
              onChange={(e) => setDraft((p) => ({ ...p, content: e.target.value }))}
              placeholder="Nội dung chi tiết / ý tưởng / ghi chép bài học..."
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/15 text-slate-100 focus:outline-none focus:border-amber-300 resize-none"
            />
            <textarea
              rows={2}
              value={draft.checklistText}
              onChange={(e) => setDraft((p) => ({ ...p, checklistText: e.target.value }))}
              placeholder="Checklist việc cần tick (mỗi dòng 1 đầu việc)..."
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/15 text-slate-100 focus:outline-none focus:border-amber-300 resize-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <select
                value={draft.folder}
                onChange={(e) => setDraft((p) => ({ ...p, folder: e.target.value }))}
                className="px-2.5 py-1.5 rounded-xl bg-slate-900 border border-white/15 text-[11px] font-bold text-white"
              >
                {NOTE_FOLDERS.map((f) => (
                  <option key={f.id} value={f.id}>{f.emoji} {f.label}</option>
                ))}
              </select>
              <div className="flex items-center gap-1">
                {Object.values(NOTE_COLOR_THEMES).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setDraft((p) => ({ ...p, color: c.id }))}
                    className={`w-5 h-5 rounded-full border-2 cursor-pointer ${
                      draft.color === c.id ? 'border-white scale-110' : 'border-white/25 opacity-75'
                    } ${
                      c.id === 'gold'
                        ? 'bg-amber-400'
                        : c.id === 'cyan'
                          ? 'bg-cyan-400'
                          : c.id === 'rose'
                            ? 'bg-rose-400'
                            : c.id === 'emerald'
                              ? 'bg-emerald-400'
                              : 'bg-violet-400'
                    }`}
                    title={c.label}
                  />
                ))}
              </div>
              <label className="inline-flex items-center gap-1 text-[10.5px] font-bold text-amber-200 cursor-pointer ml-1">
                <input
                  type="checkbox"
                  checked={draft.pinned}
                  onChange={(e) => setDraft((p) => ({ ...p, pinned: e.target.checked }))}
                  className="accent-amber-400"
                />
                <span>Ghim đầu</span>
              </label>
            </div>

            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 via-orange-400 to-rose-500 text-slate-950 font-black text-xs inline-flex items-center gap-1 cursor-pointer shadow"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{editingId ? 'Lưu Thay Đổi' : 'Lưu Note Nhanh'}</span>
            </button>
          </div>
        </form>

        {/* FILTER & SEARCH STRIP */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="relative flex-1 min-w-[180px]">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm nhanh trong sổ Note..."
              className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-950/85 border border-white/15 text-white text-xs focus:outline-none focus:border-amber-300"
            />
          </div>
          <div className="flex flex-wrap items-center gap-1">
            <button
              type="button"
              onClick={() => setFolderFilter('all')}
              className={`px-2 py-1 rounded-lg text-[10.5px] font-black border cursor-pointer ${
                folderFilter === 'all' ? 'bg-amber-400/25 border-amber-300 text-amber-100' : 'bg-slate-950/70 border-white/10 text-slate-300'
              }`}
            >
              Tất cả ({notes.length})
            </button>
            {NOTE_FOLDERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFolderFilter(f.id)}
                className={`px-2 py-1 rounded-lg text-[10.5px] font-bold border cursor-pointer ${
                  folderFilter === f.id ? f.pill : 'bg-slate-950/70 border-white/10 text-slate-300'
                }`}
              >
                {f.emoji}
              </button>
            ))}
          </div>
        </div>

        {/* NOTES LIST */}
        <div className="space-y-2 max-h-[38dvh] overflow-y-auto custom-scrollbar pr-0.5">
          {filteredNotes.length === 0 ? (
            <div className="p-6 rounded-2xl bg-slate-950/70 border border-white/10 text-center text-xs text-slate-400">
              Chưa có Note nào khớp bộ lọc — tạo ngay ghi chú đầu tiên ở trên nhé ✨
            </div>
          ) : (
            filteredNotes.map((n) => {
              const theme = NOTE_COLOR_THEMES[n.color] || NOTE_COLOR_THEMES.gold;
              const folder = NOTE_FOLDERS.find((f) => f.id === n.folder) || NOTE_FOLDERS[0];
              return (
                <div
                  key={n.id}
                  className={`rounded-2xl border bg-gradient-to-br ${theme.card} p-3 space-y-2`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2 min-w-0">
                      <button
                        type="button"
                        onClick={() => {
                          toggleNoteCompleted(n.id);
                          setNotes(getLocalNotes());
                        }}
                        className={`mt-0.5 cursor-pointer shrink-0 ${n.completed ? 'text-emerald-400' : 'text-slate-300 hover:text-amber-300'}`}
                        title="Đánh dấu hoàn thành Note"
                      >
                        {n.completed ? <CheckCircle2 className="w-4 h-4" /> : <Circle className="w-4 h-4" />}
                      </button>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className={`text-xs font-black ${n.completed ? 'line-through text-slate-400' : 'text-white'}`}>
                            {n.title}
                          </span>
                          <span className={`px-1.5 py-0.2 rounded-full border text-[9.5px] font-bold ${folder.pill}`}>
                            {folder.emoji} {folder.label}
                          </span>
                          {n.reminderTime && (
                            <span className="px-1.5 py-0.2 rounded-full bg-amber-400/20 border border-amber-300/45 text-amber-200 font-mono text-[9.5px] font-black inline-flex items-center gap-0.5">
                              <Bell className="w-2.5 h-2.5" /> {n.reminderTime}
                            </span>
                          )}
                        </div>
                        {n.content && (
                          <p className="text-[11px] text-slate-200/90 mt-1 whitespace-pre-line">{n.content}</p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          upsertNote({ ...n, pinned: !n.pinned });
                          setNotes(getLocalNotes());
                        }}
                        className={`p-1 rounded-lg cursor-pointer ${n.pinned ? 'text-amber-300 bg-amber-500/20' : 'text-slate-400 hover:text-white'}`}
                        title={n.pinned ? 'Bỏ ghim' : 'Ghim lên đầu'}
                      >
                        {n.pinned ? <Pin className="w-3.5 h-3.5" /> : <PinOff className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSendNoteToPlanner(n)}
                        className="p-1 rounded-lg text-cyan-300 hover:bg-cyan-500/20 cursor-pointer"
                        title={canUseDailyPlanner ? 'Gắn vào Kế Hoạch & Nhắc Ẩn' : 'Bắn nhắc ẩn nền cho Note này'}
                      >
                        <CalendarPlus className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          try {
                            navigator.clipboard?.writeText(`${n.title}\n${n.content || ''}`.trim());
                            setCopiedId(n.id);
                            setTimeout(() => setCopiedId(''), 1800);
                          } catch {}
                        }}
                        className="p-1 rounded-lg text-slate-300 hover:bg-white/10 cursor-pointer"
                        title="Sao chép Note"
                      >
                        {copiedId === n.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleEditNote(n)}
                        className="px-2 py-0.5 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-black text-amber-100 cursor-pointer"
                      >
                        Sửa
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          deleteNote(n.id);
                          setNotes(getLocalNotes());
                        }}
                        className="p-1 rounded-lg text-slate-400 hover:text-rose-300 hover:bg-rose-500/15 cursor-pointer"
                        title="Xóa Note"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Interactive Checklist inside Note */}
                  {Array.isArray(n.checklist) && n.checklist.length > 0 && (
                    <div className="pl-6 space-y-1 pt-1 border-t border-white/10">
                      {n.checklist.map((ck) => (
                        <button
                          key={ck.id}
                          type="button"
                          onClick={() => {
                            toggleNoteChecklistItem(n.id, ck.id);
                            setNotes(getLocalNotes());
                          }}
                          className="w-full text-left flex items-center gap-1.5 text-[11px] cursor-pointer group"
                        >
                          {ck.done ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          ) : (
                            <Circle className="w-3.5 h-3.5 text-slate-400 group-hover:text-amber-300 shrink-0" />
                          )}
                          <span className={ck.done ? 'line-through text-slate-400' : 'text-slate-100'}>{ck.text}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </ViewportModalPortal>
  );
}
