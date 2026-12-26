import { useState, useEffect, useMemo } from 'react';
import {
  Bell,
  Calendar,
  Check,
  CheckCircle2,
  ClipboardCopy,
  Edit3,
  Pin,
  Plus,
  RotateCcw,
  Search,
  Smartphone,
  Sparkles,
  StickyNote,
  Trash2,
  X
} from 'lucide-react';
import {
  NOTE_FOLDERS,
  NOTE_COLOR_THEMES,
  getLocalNotes,
  upsertNote,
  toggleNoteCompleted,
  toggleNoteChecklistItem,
  deleteNote,
  subscribeNotesUpdates,
  buildIphoneNotesShareText,
  downloadNotesIphoneIcs,
  getNotifCompletionReceipts,
  markReceiptUndone
} from '../services/notesService.js';
import { upsertDailyPlanItem, toggleDailyPlanItemDone, getTodayDateStr } from '../services/dailyPlannerService.js';
import { ViewportModalPortal } from './ViewportModalPortal.jsx';
import { awardLearningStars } from '../services/learningProgressHub.js';
import { playClickSound, playMatchSound } from '../utils/gameAudio.js';

const FILTER_TABS = [
  { id: 'all', label: 'Tất cả', emoji: '🗂️' },
  { id: 'pinned', label: 'Ghim iPhone', emoji: '📌' },
  ...NOTE_FOLDERS,
  { id: 'done', label: 'Đã xong', emoji: '✅' }
];

const EMPTY_NOTE_DRAFT = {
  id: '',
  title: '',
  folder: 'study',
  color: 'gold',
  priority: 'normal',
  content: '',
  bilingualTag: '',
  reminderTime: '',
  reminderDate: '',
  pinned: false,
  showOnIphoneSummary: true,
  checklistText: ''
};

export default function SmartNotesBoard({ addToast }) {
  const [notes, setNotes] = useState(() => getLocalNotes());
  const [receipts, setReceipts] = useState(() => getNotifCompletionReceipts());
  const [activeFolder, setActiveFolder] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [editorOpen, setEditorOpen] = useState(false);
  const [draft, setDraft] = useState(EMPTY_NOTE_DRAFT);
  const [nowStr, setNowStr] = useState(() =>
    new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', hour12: false })
  );

  useEffect(() => {
    const unsub = subscribeNotesUpdates(({ notes: nextNotes, receipts: nextReceipts }) => {
      if (Array.isArray(nextNotes)) setNotes(nextNotes);
      if (Array.isArray(nextReceipts)) setReceipts(nextReceipts);
    });
    const clock = setInterval(() => {
      setNowStr(new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', hour12: false }));
    }, 15000);
    return () => {
      unsub();
      clearInterval(clock);
    };
  }, []);

  const openCreateModal = () => {
    playClickSound?.();
    setDraft({ ...EMPTY_NOTE_DRAFT, reminderDate: getTodayDateStr() });
    setEditorOpen(true);
  };

  const openEditModal = (note) => {
    playClickSound?.();
    setDraft({
      id: note.id,
      title: note.title,
      folder: note.folder,
      color: note.color || 'gold',
      priority: note.priority || 'normal',
      content: note.content || '',
      bilingualTag: note.bilingualTag || '',
      reminderTime: note.reminderTime || '',
      reminderDate: note.reminderDate || '',
      pinned: Boolean(note.pinned),
      showOnIphoneSummary: Boolean(note.showOnIphoneSummary),
      checklistText: (note.checklist || []).map((c) => `${c.done ? '[x] ' : ''}${c.text}`).join('\n')
    });
    setEditorOpen(true);
  };

  const handleSaveDraft = (e) => {
    e.preventDefault();
    if (!draft.title.trim()) {
      addToast?.('Vui lòng nhập tiêu đề cho ghi chú nhé!', 'info');
      return;
    }
    const checklist = draft.checklistText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line, i) => {
        const isDone = /^\[x\]\s*/i.test(line);
        const text = line.replace(/^\[[x ]\]\s*/i, '').trim();
        return { id: `ck_${Date.now()}_${i}`, text, done: isDone };
      });

    const next = upsertNote({
      id: draft.id || undefined,
      title: draft.title.trim(),
      folder: draft.folder,
      color: draft.color,
      priority: draft.priority,
      content: draft.content.trim(),
      bilingualTag: draft.bilingualTag.trim(),
      reminderTime: draft.reminderTime,
      reminderDate: draft.reminderDate,
      pinned: draft.pinned,
      showOnIphoneSummary: draft.showOnIphoneSummary,
      checklist
    });
    setNotes(next);
    setEditorOpen(false);
    playMatchSound?.();
    addToast?.('📝 Đã lưu Ghi chú & đồng bộ mọi thiết bị!', 'success');
  };

  const handleCopyIphoneWidget = async () => {
    const text = buildIphoneNotesShareText(notes);
    try {
      await navigator.clipboard.writeText(text);
      addToast?.('📋 Đã chép danh sách tóm tắt chuẩn Apple Notes / iPhone!', 'success');
    } catch {
      addToast?.('Không thể truy cập clipboard — hãy chọn text trực tiếp nhé!', 'info');
    }
  };

  const handleExportIcs = () => {
    const count = downloadNotesIphoneIcs(notes);
    if (count === 0) {
      addToast?.('Chưa có ghi chú nào đặt giờ nhắc (⏰ HH:mm) chưa hoàn thành.', 'info');
    } else {
      addToast?.(`📅 Đã tải file .ics (${count} ghi chú có hẹn giờ) cho iPhone Calendar!`, 'success');
    }
  };

  const handlePushToPlanner = async (note) => {
    const startTime = note.reminderTime || '20:00';
    await upsertDailyPlanItem({
      id: `note_plan_${note.id}`,
      startTime,
      endTime: '',
      category: note.folder === 'study' || note.folder === 'vocab' ? 'study' : note.folder === 'health' ? 'health' : note.folder === 'work' ? 'work' : 'personal',
      title: `📝 ${note.title}`,
      detail: [note.content, note.bilingualTag ? `🌐 ${note.bilingualTag}` : ''].filter(Boolean).join(' • '),
      priority: note.priority === 'high' ? 'high' : 'medium',
      days: ['daily'],
      bellTone: 'kitty_bell',
      remindBefore: 5,
      enabled: true
    });
    playMatchSound?.();
    addToast?.(`⏰ Đã đưa "${note.title}" (${startTime}) vào Kế Hoạch Ngày & Chuông iPhone!`, 'success');
  };

  const handleUndoReceipt = async (receipt) => {
    if (receipt.kind === 'note') {
      toggleNoteCompleted(receipt.itemId, false);
    } else {
      await toggleDailyPlanItemDone(receipt.itemId, receipt.dateStr || getTodayDateStr(), 'alarm_overlay');
    }
    const nextReceipts = markReceiptUndone(receipt.receiptId);
    setReceipts(nextReceipts);
    setNotes(getLocalNotes());
    addToast?.(`↩️ Đã hoàn tác "${receipt.title}"`, 'info');
  };

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...notes]
      .filter((n) => {
        if (activeFolder === 'done') return n.completed;
        if (activeFolder === 'pinned') return !n.completed && n.pinned;
        if (activeFolder !== 'all') return !n.completed && n.folder === activeFolder;
        return true;
      })
      .filter((n) => {
        if (!q) return true;
        return (
          n.title.toLowerCase().includes(q) ||
          n.content.toLowerCase().includes(q) ||
          n.bilingualTag.toLowerCase().includes(q) ||
          n.checklist.some((c) => c.text.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return String(b.updatedAt).localeCompare(String(a.updatedAt));
      });
  }, [notes, activeFolder, searchQuery]);

  const iphonePreviewNotes = useMemo(
    () =>
      notes
        .filter((n) => !n.completed && (n.showOnIphoneSummary || n.pinned))
        .slice(0, 4),
    [notes]
  );

  const stats = useMemo(() => {
    const total = notes.length;
    const active = notes.filter((n) => !n.completed).length;
    const withBell = notes.filter((n) => !n.completed && n.reminderTime).length;
    const done = total - active;
    return { total, active, withBell, done };
  }, [notes]);

  return (
    <div className="space-y-4">
      {/* 1. HERO + IPHONE LOCKSCREEN / WIDGET PREVIEW */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
        {/* Left: Controls & Summary */}
        <div className="lg:col-span-7 studio-surface rounded-3xl p-4 sm:p-5 border border-amber-400/30 bg-gradient-to-br from-[#1f172e]/90 via-[#121933]/90 to-[#0e1526]/90 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-400/15 border border-amber-300/30 text-[11px] font-black text-amber-200">
              <Smartphone className="w-3.5 h-3.5" /> APPLE NOTES &amp; iPHONE REMINDERS • SYNC &lt;1S
            </div>
            <h2 className="text-lg sm:text-xl font-black text-white font-heading leading-tight">
              📝 Bảng Note Siêu Chi Tiết &amp; Widget Màn Hình iPhone
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              Ghi chú song ngữ, checklist từng bước, đặt chuông nhắc theo phút và đánh dấu hoàn thành ngay trên thông báo đẩy iPhone mà không cần mở app.
            </p>
          </div>

          {/* 4 Compact Counters */}
          <div className="grid grid-cols-4 gap-2">
            <div className="p-2.5 rounded-2xl bg-slate-950/60 border border-white/10 text-center">
              <div className="text-base sm:text-lg font-black text-white">{stats.active}</div>
              <div className="text-[10px] font-bold text-slate-400">Đang mở</div>
            </div>
            <div className="p-2.5 rounded-2xl bg-slate-950/60 border border-amber-400/20 text-center">
              <div className="text-base sm:text-lg font-black text-amber-300">{stats.withBell}</div>
              <div className="text-[10px] font-bold text-amber-200/80">Hẹn chuông</div>
            </div>
            <div className="p-2.5 rounded-2xl bg-slate-950/60 border border-emerald-400/20 text-center">
              <div className="text-base sm:text-lg font-black text-emerald-300">{stats.done}</div>
              <div className="text-[10px] font-bold text-emerald-200/80">Hoàn thành</div>
            </div>
            <div className="p-2.5 rounded-2xl bg-slate-950/60 border border-cyan-400/20 text-center">
              <div className="text-base sm:text-lg font-black text-cyan-300">{receipts.filter((r) => !r.undone).length}</div>
              <div className="text-[10px] font-bold text-cyan-200/80">Xong từ Push</div>
            </div>
          </div>

          {/* Primary Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <button
              type="button"
              onClick={openCreateModal}
              className="min-h-[42px] px-3.5 py-2.5 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-500 to-pink-500 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 shadow-lg cursor-pointer hover:brightness-105 transition"
            >
              <Plus className="w-4 h-4" /> Tạo Note Mới
            </button>
            <button
              type="button"
              onClick={handleCopyIphoneWidget}
              className="min-h-[42px] px-3 py-2.5 rounded-2xl bg-slate-950/80 hover:bg-slate-900 border border-amber-300/35 text-amber-100 font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer transition"
            >
              <ClipboardCopy className="w-3.5 h-3.5 text-amber-300" /> Chép Apple Notes
            </button>
            <button
              type="button"
              onClick={handleExportIcs}
              className="min-h-[42px] px-3 py-2.5 rounded-2xl bg-slate-950/80 hover:bg-slate-900 border border-cyan-300/35 text-cyan-100 font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer transition"
            >
              <Calendar className="w-3.5 h-3.5 text-cyan-300" /> Nhắc Lịch iPhone (.ics)
            </button>
          </div>
        </div>

        {/* Right: Authentic iPhone Notes & Lockscreen Widget Mockup */}
        <div className="lg:col-span-5 rounded-[2rem] border-2 border-slate-700/80 bg-[#070b14] p-3.5 sm:p-4 shadow-2xl flex flex-col justify-between">
          {/* Dynamic Island Top Bar */}
          <div className="flex items-center justify-between px-2 pb-2.5 border-b border-white/10">
            <span className="text-[11px] font-black text-white">{nowStr}</span>
            <div className="w-20 h-4 rounded-full bg-black border border-slate-700 flex items-center justify-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span className="text-[9px] font-bold text-slate-300">iPhone Widget</span>
            </div>
            <span className="text-[10px] font-bold text-amber-300">5G • 100%</span>
          </div>

          <div className="py-2.5 space-y-2 flex-1">
            <div className="flex items-center justify-between px-1">
              <span className="text-[11px] font-black text-amber-300 flex items-center gap-1">
                <StickyNote className="w-3.5 h-3.5" /> Ghim Trên Màn Hình iPhone
              </span>
              <span className="text-[10px] text-slate-400">{iphonePreviewNotes.length} mục</span>
            </div>

            {iphonePreviewNotes.length === 0 ? (
              <div className="rounded-2xl bg-white/5 border border-white/10 p-4 text-center text-xs text-slate-400">
                Mọi việc ghim trên iPhone đã hoàn thành hết! 🎉
              </div>
            ) : (
              <div className="space-y-1.5">
                {iphonePreviewNotes.map((n) => {
                  const ckDone = n.checklist.filter((c) => c.done).length;
                  return (
                    <div
                      key={`iphone_${n.id}`}
                      className="rounded-2xl bg-[#131929] border border-white/10 px-3 py-2 flex items-center gap-2.5"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setNotes(toggleNoteCompleted(n.id, true));
                          awardLearningStars(5, 'iphone_notes', n.title);
                          addToast?.(`📱✅ Đã tích xong "${n.title}" (+5 ⭐)`, 'success');
                        }}
                        className="w-5 h-5 rounded-full border-2 border-amber-400/70 hover:bg-emerald-500 hover:border-emerald-400 flex items-center justify-center shrink-0 cursor-pointer transition"
                        title="Tích hoàn thành ngay từ Widget iPhone"
                      >
                        <Check className="w-3 h-3 text-transparent hover:text-white" />
                      </button>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-white truncate">{n.title}</div>
                        <div className="text-[10px] text-slate-400 truncate flex items-center gap-2">
                          {n.reminderTime && <span className="text-amber-300">⏰ {n.reminderTime}</span>}
                          {n.checklist.length > 0 && <span>☑ {ckDone}/{n.checklist.length}</span>}
                          {n.bilingualTag && <span className="text-cyan-300">{n.bilingualTag}</span>}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[10px] text-slate-400 px-1">
            <span>Cài đặt: Safari → Chia sẻ → Thêm vào MH chính</span>
            <span className="text-emerald-300 font-bold">PWA Push Ready</span>
          </div>
        </div>
      </section>

      {/* 2. FILTER BAR & SEARCH */}
      <section className="studio-surface rounded-2xl p-3 border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-2.5">
        <div className="flex items-center gap-1.5 flex-wrap">
          {FILTER_TABS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setActiveFolder(f.id)}
              className={`px-2.5 py-1.5 rounded-xl text-[11px] font-black transition cursor-pointer ${
                activeFolder === f.id
                  ? 'bg-amber-400 text-slate-950 shadow'
                  : 'bg-slate-950/70 text-slate-300 hover:text-white border border-white/10'
              }`}
            >
              {f.emoji} {f.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm ghi chú, từ vựng..."
            className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-950/80 border border-white/15 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
          />
        </div>
      </section>

      {/* 3. NOTES GRID */}
      {filteredNotes.length === 0 ? (
        <div className="studio-surface rounded-3xl p-8 text-center border border-white/10 space-y-2">
          <div className="text-3xl">🗒️</div>
          <p className="text-sm font-black text-white">Chưa có ghi chú phù hợp trong mục này</p>
          <button
            type="button"
            onClick={openCreateModal}
            className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-400 text-slate-950 font-black text-xs cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Thêm Ghi Chú Đầu Tiên
          </button>
        </div>
      ) : (
        <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          {filteredNotes.map((note) => {
            const theme = NOTE_COLOR_THEMES[note.color] || NOTE_COLOR_THEMES.gold;
            const folderMeta = NOTE_FOLDERS.find((f) => f.id === note.folder);
            const ckDone = note.checklist.filter((c) => c.done).length;
            const ckTotal = note.checklist.length;
            return (
              <article
                key={note.id}
                className={`rounded-3xl border p-4 bg-gradient-to-br ${theme.card} flex flex-col justify-between gap-3 transition ${
                  note.completed ? 'opacity-65' : ''
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className={`px-2 py-0.5 rounded-full border text-[10px] font-black ${folderMeta?.pill || 'bg-white/10 border-white/15 text-slate-200'}`}>
                        {folderMeta?.emoji || '📝'} {folderMeta?.label || 'Ghi chú'}
                      </span>
                      {note.priority === 'high' && (
                        <span className="px-2 py-0.5 rounded-full bg-rose-500/20 border border-rose-400/40 text-rose-200 text-[10px] font-black">
                          🔥 Ưu tiên
                        </span>
                      )}
                      {note.reminderTime && (
                        <span className="px-2 py-0.5 rounded-full bg-white/10 text-amber-200 text-[10px] font-bold flex items-center gap-1">
                          <Bell className="w-3 h-3" /> {note.reminderTime}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setNotes(upsertNote({ ...note, pinned: !note.pinned }))}
                      className={`p-1.5 rounded-lg cursor-pointer transition ${
                        note.pinned ? 'bg-amber-400 text-slate-950' : 'bg-white/10 text-slate-300 hover:text-white'
                      }`}
                      title={note.pinned ? 'Bỏ ghim iPhone' : 'Ghim lên đầu & Widget iPhone'}
                    >
                      <Pin className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <h3 className={`text-sm sm:text-base font-black text-white leading-snug ${note.completed ? 'line-through text-slate-400' : ''}`}>
                    {note.title}
                  </h3>

                  {note.bilingualTag && (
                    <div className="px-2.5 py-1.5 rounded-xl bg-slate-950/60 border border-cyan-400/25 text-[11px] font-bold text-cyan-200 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
                      <span className="truncate">{note.bilingualTag}</span>
                    </div>
                  )}

                  {note.content && (
                    <p className="text-xs text-slate-200/90 leading-relaxed whitespace-pre-line">
                      {note.content}
                    </p>
                  )}

                  {ckTotal > 0 && (
                    <div className="space-y-1.5 pt-1">
                      <div className="flex items-center justify-between text-[10px] font-bold text-slate-300">
                        <span>Checklist ({ckDone}/{ckTotal})</span>
                        <span>{Math.round((ckDone / ckTotal) * 100)}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-950/70 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-emerald-400 to-cyan-400 transition-all"
                          style={{ width: `${Math.round((ckDone / ckTotal) * 100)}%` }}
                        />
                      </div>
                      <div className="space-y-1 pt-0.5">
                        {note.checklist.map((ck) => (
                          <button
                            key={ck.id}
                            type="button"
                            onClick={() => setNotes(toggleNoteChecklistItem(note.id, ck.id))}
                            className="w-full text-left flex items-center gap-2 px-2 py-1 rounded-xl bg-slate-950/45 hover:bg-slate-950/75 text-xs cursor-pointer transition"
                          >
                            <span
                              className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                                ck.done
                                  ? 'bg-emerald-500 border-emerald-400 text-white'
                                  : 'border-slate-500 text-transparent'
                              }`}
                            >
                              <Check className="w-2.5 h-2.5" />
                            </span>
                            <span className={ck.done ? 'line-through text-slate-400' : 'text-slate-100'}>
                              {ck.text}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Card Footer Actions */}
                <div className="pt-2.5 border-t border-white/10 flex items-center justify-between gap-1.5 flex-wrap">
                  <button
                    type="button"
                    onClick={() => {
                      const nextDone = !note.completed;
                      setNotes(toggleNoteCompleted(note.id, nextDone));
                      if (nextDone) {
                        awardLearningStars(5, 'iphone_notes', note.title);
                        playMatchSound?.();
                        addToast?.(`✅ Đã hoàn thành "${note.title}" (+5 ⭐)`, 'success');
                      }
                    }}
                    className={`px-2.5 py-1.5 rounded-xl text-[11px] font-black flex items-center gap-1 cursor-pointer transition ${
                      note.completed
                        ? 'bg-emerald-500/20 border border-emerald-400/40 text-emerald-200'
                        : 'bg-emerald-500 text-slate-950 hover:brightness-110'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {note.completed ? 'Mở lại' : 'Hoàn thành'}
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handlePushToPlanner(note)}
                      className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-cyan-200 cursor-pointer"
                      title="Đưa vào Kế Hoạch Ngày & Chuông Push"
                    >
                      <Bell className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditModal(note)}
                      className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-amber-200 cursor-pointer"
                      title="Chỉnh sửa"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setNotes(deleteNote(note.id));
                        addToast?.('🗑️ Đã xóa ghi chú', 'info');
                      }}
                      className="p-1.5 rounded-xl bg-white/10 hover:bg-rose-500/30 text-rose-200 cursor-pointer"
                      title="Xóa ghi chú"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* 4. NOTIFICATION COMPLETION RECEIPTS (Hoàn thành ngay trên thông báo) */}
      <section className="studio-surface rounded-3xl p-4 border border-emerald-400/25 space-y-2.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-300" />
            <h3 className="text-xs sm:text-sm font-black text-white">
              Nhật Ký Đánh Dấu Hoàn Thành Từ Thông Báo (Sync Đa Thiết Bị)
            </h3>
          </div>
          <span className="text-[11px] text-slate-400">
            Hỗ trợ nút ✅ ngay trên Push Notification iPhone / Chrome &amp; Deep-Link
          </span>
        </div>

        {receipts.length === 0 ? (
          <p className="text-xs text-slate-400">
            Khi chuông nhắc hoặc Web Push bật lên và bạn bấm <strong className="text-emerald-300">✅ Đánh Dấu Hoàn Thành</strong>, lịch sử xác nhận sẽ được lưu đồng bộ tại đây.
          </p>
        ) : (
          <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {receipts.slice(0, 8).map((rc) => (
              <div
                key={rc.receiptId}
                className={`rounded-2xl border p-2.5 flex items-center justify-between gap-2 ${
                  rc.undone
                    ? 'bg-slate-950/40 border-white/10 opacity-55'
                    : 'bg-emerald-950/30 border-emerald-400/30'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white truncate">{rc.title}</div>
                  <div className="text-[10px] text-slate-400">
                    {rc.source === 'push_action'
                      ? '📲 Nút Push'
                      : rc.source === 'deeplink'
                        ? '🔗 Deep-Link'
                        : '🔔 Chuông Nổi'}{' '}
                    • {new Date(rc.completedAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                    {rc.starsAwarded > 0 && !rc.undone ? ` • +${rc.starsAwarded}⭐` : ''}
                  </div>
                </div>
                {!rc.undone && (
                  <button
                    type="button"
                    onClick={() => handleUndoReceipt(rc)}
                    className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-bold text-amber-200 flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" /> Hoàn tác
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 5. NOTE EDITOR MODAL */}
      {editorOpen && (
        <ViewportModalPortal onClose={() => setEditorOpen(false)} zIndexClass="z-[999950]">
          <form
            onSubmit={handleSaveDraft}
            onClick={(e) => e.stopPropagation()}
            className="viewport-modal-panel w-full max-w-lg rounded-3xl border border-amber-300/35 bg-[#0f1629] p-5 space-y-3.5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-white">
                {draft.id ? '✏️ Sửa Ghi Chú iPhone' : '📝 Tạo Ghi Chú Thông Minh Mới'}
              </h3>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="p-1.5 rounded-xl bg-white/10 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5">
              <input
                type="text"
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                placeholder="Tiêu đề ghi chú..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/15 text-sm font-bold text-white focus:outline-none focus:border-amber-400"
              />

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                <select
                  value={draft.folder}
                  onChange={(e) => setDraft({ ...draft, folder: e.target.value })}
                  className="px-2.5 py-2 rounded-xl bg-slate-950 border border-white/15 text-xs text-white"
                >
                  {NOTE_FOLDERS.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.emoji} {f.label}
                    </option>
                  ))}
                </select>
                <select
                  value={draft.priority}
                  onChange={(e) => setDraft({ ...draft, priority: e.target.value })}
                  className="px-2.5 py-2 rounded-xl bg-slate-950 border border-white/15 text-xs text-white"
                >
                  <option value="high">🔴 Ưu tiên cao</option>
                  <option value="normal">🟡 Bình thường</option>
                  <option value="low">🟢 Thoải mái</option>
                </select>
                <input
                  type="time"
                  value={draft.reminderTime}
                  onChange={(e) => setDraft({ ...draft, reminderTime: e.target.value })}
                  className="col-span-2 sm:col-span-1 px-2.5 py-2 rounded-xl bg-slate-950 border border-white/15 text-xs text-white"
                  title="Giờ nhắc chuông"
                />
              </div>

              <input
                type="text"
                value={draft.bilingualTag}
                onChange={(e) => setDraft({ ...draft, bilingualTag: e.target.value })}
                placeholder="Cụm từ song ngữ EN + ZH (vd: Focus 专注 zhuānzhù)"
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/15 text-xs text-cyan-200 placeholder:text-slate-500"
              />

              <textarea
                rows={2}
                value={draft.content}
                onChange={(e) => setDraft({ ...draft, content: e.target.value })}
                placeholder="Nội dung chi tiết..."
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/15 text-xs text-white"
              />

              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">
                  Checklist (mỗi dòng 1 việc, thêm [x] ở đầu nếu đã xong):
                </label>
                <textarea
                  rows={3}
                  value={draft.checklistText}
                  onChange={(e) => setDraft({ ...draft, checklistText: e.target.value })}
                  placeholder={'Ôn 10 từ vựng Anh-Trung\nHoàn thành 1 ván Cờ Tỉ Phú 4x30'}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/15 text-xs text-white"
                />
              </div>

              <div className="flex items-center justify-between gap-2 flex-wrap pt-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  {Object.values(NOTE_COLOR_THEMES).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setDraft({ ...draft, color: t.id })}
                      className={`px-2 py-1 rounded-lg text-[10px] font-bold border cursor-pointer ${
                        draft.color === t.id ? 'border-white bg-white/20 text-white' : 'border-white/15 bg-slate-950 text-slate-400'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
                <label className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.showOnIphoneSummary}
                    onChange={(e) => setDraft({ ...draft, showOnIphoneSummary: e.target.checked })}
                  />
                  Hiện trên Widget iPhone
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="px-4 py-2 rounded-xl bg-white/10 text-xs font-bold text-slate-200 cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 text-xs font-black cursor-pointer"
              >
                💾 Lưu Ghi Chú
              </button>
            </div>
          </form>
        </ViewportModalPortal>
      )}
    </div>
  );
}
