import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  BookOpen,
  Search,
  Volume2,
  Pin,
  CheckCircle2,
  Trash2,
  Save,
  Sparkles,
  Brain,
  AlertTriangle,
  Play,
  StickyNote
} from 'lucide-react';
import {
  getMistakeNotebook,
  subscribeMistakeNotebook,
  computeNotebookAnalytics,
  updateMistakeNote,
  toggleMistakePin,
  markMistakeMastered,
  deleteMistakeEntry,
  updateCrashNote,
  clearCrashLogs,
  recordMistakeReviewPass,
  QUICK_NOTE_TAGS
} from '../services/mistakeNotebookService.js';
import { buildWrongBookBatch } from '../services/superArenaEngine.js';
import { speakEnglishInstant, speakChineseWord } from '../services/nativeSpeechEngine.js';
import { playClickSound, playMatchSound } from '../utils/gameAudio.js';
import SuperExerciseRunner from './SuperExerciseRunner.jsx';

const FILTER_OPTIONS = [
  { id: 'active', label: '🎯 Chưa thuộc' },
  { id: 'all', label: '📚 Tất cả' },
  { id: 'repeated', label: '🔥 Sai lặp ≥2' },
  { id: 'pinned', label: '📌 Đã ghim' },
  { id: 'noted', label: '📝 Có ghi chú' },
  { id: 'en', label: '🇬🇧 Anh' },
  { id: 'zh', label: '🇨🇳 Trung' },
  { id: 'mastered', label: '✅ Đã thuộc' }
];

function formatShortDate(iso) {
  if (!iso) return '';
  try {
    const d = new Date(iso);
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')} • ${d.getDate()}/${d.getMonth() + 1}`;
  } catch {
    return '';
  }
}

export default function MistakeNotebookProModal({
  isOpen = false,
  onClose,
  initialTab = 'questions', // 'questions' | 'crashes'
  portalTarget = null,
  onPracticeMistakes = null
}) {
  const [notebook, setNotebook] = useState(() => getMistakeNotebook());
  const [tab, setTab] = useState(initialTab);
  const [filter, setFilter] = useState('active');
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [tagDraft, setTagDraft] = useState([]);
  const [savedToast, setSavedToast] = useState('');
  const [inlineDrill, setInlineDrill] = useState(null); // { title, exercises }

  useEffect(() => {
    if (isOpen) {
      setNotebook(getMistakeNotebook());
      setTab(initialTab);
    }
  }, [isOpen, initialTab]);

  useEffect(() => subscribeMistakeNotebook(setNotebook), []);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape' && !inlineDrill) onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, inlineDrill, onClose]);

  const analytics = useMemo(() => computeNotebookAnalytics(notebook), [notebook]);

  const filteredMistakes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (notebook.mistakes || [])
      .filter((m) => {
        if (filter === 'active' && m.status === 'mastered') return false;
        if (filter === 'mastered' && m.status !== 'mastered') return false;
        if (filter === 'repeated' && ((m.mistakeCount || 1) < 2 || m.status === 'mastered')) return false;
        if (filter === 'pinned' && !m.pinned) return false;
        if (filter === 'noted' && !String(m.userNote || '').trim()) return false;
        if (filter === 'en' && m.lang === 'zh') return false;
        if (filter === 'zh' && m.lang !== 'zh') return false;
        if (!q) return true;
        const hay = `${m.term} ${m.meaning} ${m.phonetic} ${m.prompt} ${m.userNote} ${(m.tags || []).join(' ')} ${m.diagnosis?.categoryLabel || ''}`.toLowerCase();
        return hay.includes(q);
      })
      .sort((a, b) => {
        if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
        if ((a.status === 'mastered') !== (b.status === 'mastered')) return a.status === 'mastered' ? 1 : -1;
        return (b.mistakeCount || 1) - (a.mistakeCount || 1) || String(b.lastAt || '').localeCompare(String(a.lastAt || ''));
      });
  }, [notebook.mistakes, filter, search]);

  if (!isOpen) return null;

  const flashMsg = (msg) => {
    setSavedToast(msg);
    setTimeout(() => setSavedToast(''), 2400);
  };

  const speakItem = (item, slow = false) => {
    playClickSound();
    const txt = item.term || item.prompt || '';
    if (!txt) return;
    if (item.lang === 'zh') {
      speakChineseWord(txt, '', { rate: slow ? 0.72 : 1.04 });
    } else {
      speakEnglishInstant(txt, { slow });
    }
  };

  const openNoteEditor = (item) => {
    playClickSound();
    setEditingId(item.id);
    setNoteDraft(item.userNote || '');
    setTagDraft(Array.isArray(item.tags) ? item.tags : []);
  };

  const handleSaveNote = (id, isCrash = false) => {
    playMatchSound();
    if (isCrash) {
      updateCrashNote(id, noteDraft);
    } else {
      updateMistakeNote(id, noteDraft, tagDraft);
    }
    setEditingId(null);
    flashMsg('💾 Đã lưu ghi chú học tập & đồng bộ đám mây!');
  };

  const startPracticeItems = (items = []) => {
    const source = items.length > 0 ? items : filteredMistakes.filter((m) => m.status !== 'mastered').slice(0, 10);
    if (!source.length) {
      flashMsg('🎉 Không có câu lỗi nào cần ôn!');
      return;
    }
    const batch = buildWrongBookBatch(
      source.map((m) => ({
        uid: m.uid,
        mode: m.mode,
        lang: m.lang,
        term: m.term,
        phonetic: m.phonetic,
        meaning: m.meaning,
        sentence: m.sentence,
        sentenceVi: m.sentenceVi,
        count: m.mistakeCount || 1
      })),
      Math.min(10, source.length),
      Date.now()
    );
    if (!batch.length) {
      flashMsg('ℹ️ Chưa tạo được bộ câu ôn từ mục này.');
      return;
    }
    playClickSound();
    if (typeof onPracticeMistakes === 'function') {
      onPracticeMistakes(batch);
      onClose?.();
      return;
    }
    setInlineDrill({
      title: `📓 Ôn Lại ${batch.length} Câu Sai Chi Tiết`,
      exercises: batch
    });
  };

  const modalContent = (
    <div
      data-mistake-notebook-modal="true"
      className="fixed inset-0 z-[99990] bg-[#060814]/94 flex items-center justify-center p-2 sm:p-4 overflow-hidden"
      onClick={(e) => {
        if (e.target === e.currentTarget && !inlineDrill) onClose?.();
      }}
    >
      <div className="w-full max-w-5xl max-h-[94dvh] rounded-2xl sm:rounded-3xl border-2 border-cyan-400/45 bg-[#0e122b] text-white shadow-2xl flex flex-col overflow-hidden">
        {/* Top Header */}
        <div className="px-3.5 sm:px-5 py-3 border-b border-white/10 bg-gradient-to-r from-[#171442] via-[#13193b] to-[#1d143d] flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-rose-500 via-fuchsia-500 to-cyan-400 flex items-center justify-center shrink-0 shadow">
              <BookOpen className="w-5 h-5 text-white" />
            </span>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-lg font-black text-white truncate leading-tight">
                📓 Sổ Tay Lỗi Sai &amp; Phân Tích Ghi Chú Siêu Chi Tiết
              </h3>
              <p className="text-[10.5px] sm:text-xs text-slate-300 truncate">
                Tự phân tích nguyên nhân sai • Mẹo nhớ nhanh • Ghi chú cá nhân đồng bộ mọi thiết bị
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {analytics.activeCount > 0 && !inlineDrill && (
              <button
                type="button"
                onClick={() => startPracticeItems()}
                className="arena-tactile-btn min-h-[36px] px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 text-slate-950 font-black text-[11px] sm:text-xs flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Ôn {Math.min(10, analytics.activeCount)} Câu</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (inlineDrill) setInlineDrill(null);
                else onClose?.();
              }}
              className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-slate-200 cursor-pointer"
              aria-label="Đóng sổ lỗi sai"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Inline Practice Runner Mode */}
        {inlineDrill ? (
          <div className="flex-1 overflow-y-auto p-3 sm:p-5">
            <SuperExerciseRunner
              exercises={inlineDrill.exercises}
              title={inlineDrill.title}
              subtitle="Trả lời đúng 2 lần sẽ tự động đánh dấu Đã Thuộc trong Sổ Tay!"
              tier={2}
              onComplete={(res) => {
                if (Array.isArray(res?.wrongBookClearedKeys)) {
                  res.wrongBookClearedKeys.forEach((k) => recordMistakeReviewPass(k));
                }
              }}
              onCancel={() => setInlineDrill(null)}
            />
          </div>
        ) : (
          <>
            {/* Compact KPI Strip + Main Mode Tabs */}
            <div className="px-3.5 sm:px-5 pt-3 pb-2.5 border-b border-white/10 bg-[#0b0f24] space-y-2.5 shrink-0">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div className="rounded-xl bg-[#161c3d] border border-rose-400/35 px-2.5 py-1.5 flex items-center justify-between">
                  <span className="text-[10.5px] font-bold text-slate-300">Chưa thuộc</span>
                  <span className="text-sm font-black text-rose-300">{analytics.activeCount}</span>
                </div>
                <div className="rounded-xl bg-[#161c3d] border border-amber-400/35 px-2.5 py-1.5 flex items-center justify-between">
                  <span className="text-[10.5px] font-bold text-slate-300">Sai lặp ≥2</span>
                  <span className="text-sm font-black text-amber-300">{analytics.repeatedCount}</span>
                </div>
                <div className="rounded-xl bg-[#161c3d] border border-cyan-400/35 px-2.5 py-1.5 flex items-center justify-between">
                  <span className="text-[10.5px] font-bold text-slate-300">Có Note</span>
                  <span className="text-sm font-black text-cyan-300">{analytics.notedCount}</span>
                </div>
                <div className="rounded-xl bg-[#161c3d] border border-emerald-400/35 px-2.5 py-1.5 flex items-center justify-between">
                  <span className="text-[10.5px] font-bold text-slate-300">Đã thuộc</span>
                  <span className="text-sm font-black text-emerald-300">{analytics.masteredCount}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => { playClickSound(); setTab('questions'); }}
                  className={`min-h-[38px] px-3 py-1.5 rounded-xl font-black text-xs border cursor-pointer transition ${
                    tab === 'questions'
                      ? 'bg-gradient-to-r from-cyan-400 to-indigo-500 text-slate-950 border-cyan-200'
                      : 'bg-white/5 text-slate-300 border-white/10 hover:text-white'
                  }`}
                >
                  🧠 Câu Sai &amp; Phân Tích AI ({analytics.totalMistakes})
                </button>
                <button
                  type="button"
                  onClick={() => { playClickSound(); setTab('crashes'); }}
                  className={`min-h-[38px] px-3 py-1.5 rounded-xl font-black text-xs border cursor-pointer transition ${
                    tab === 'crashes'
                      ? 'bg-gradient-to-r from-amber-400 to-rose-500 text-slate-950 border-amber-200'
                      : 'bg-white/5 text-slate-300 border-white/10 hover:text-white'
                  }`}
                >
                  🦖 Nhật Ký Né Chướng Ngại ({analytics.crashCount})
                </button>
              </div>

              {savedToast && (
                <div className="px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/50 text-xs font-bold text-emerald-200 text-center">
                  {savedToast}
                </div>
              )}
            </div>

            {/* Body Scroll Container */}
            <div className="flex-1 overflow-y-auto p-3.5 sm:p-5 space-y-3.5">
              {tab === 'questions' ? (
                <>
                  {/* Top AI Error Pattern Breakdown */}
                  {analytics.topCategories.length > 0 && (
                    <div className="rounded-2xl border border-indigo-400/30 bg-[#141838] p-3 space-y-2">
                      <div className="text-[11px] font-black text-cyan-200 flex items-center gap-1.5">
                        <Brain className="w-3.5 h-3.5" />
                        <span>NHÓM LỖI HAY GẶP NHẤT CỦA BẠN</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {analytics.topCategories.map((c) => (
                          <span key={c.id} className={`px-2.5 py-1 rounded-xl border text-[10.5px] font-black ${c.badgeCls}`}>
                            {c.emoji} {c.label}: {c.count} lượt
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Search + Responsive Filter Pills */}
                  <div className="flex flex-col sm:flex-row gap-2">
                    <div className="relative flex-1 min-w-0">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Tìm từ vựng, nghĩa, lỗi sai hoặc nội dung ghi chú..."
                        className="w-full min-h-[38px] pl-9 pr-3 py-1.5 rounded-xl bg-[#090d1f] border border-white/15 focus:border-cyan-400 text-xs text-white placeholder-slate-400 outline-none"
                      />
                    </div>
                  </div>
                  <div className="arena-touch-rail gap-1.5 pb-0.5">
                    {FILTER_OPTIONS.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => { playClickSound(); setFilter(f.id); }}
                        className={`px-2.5 py-1.5 rounded-xl text-[11px] font-black border cursor-pointer whitespace-nowrap ${
                          filter === f.id
                            ? 'bg-cyan-400 text-slate-950 border-cyan-200'
                            : 'bg-white/5 text-slate-300 border-white/10 hover:text-white'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>

                  {/* Detailed Mistake Cards */}
                  {filteredMistakes.length === 0 ? (
                    <div className="rounded-2xl border border-emerald-400/30 bg-emerald-950/20 p-8 text-center space-y-1.5">
                      <div className="text-3xl">✨</div>
                      <div className="text-sm font-black text-emerald-200">
                        {analytics.totalMistakes === 0
                          ? 'Chưa có lỗi sai nào được ghi nhận!'
                          : 'Không có lỗi nào khớp bộ lọc hiện tại!'}
                      </div>
                      <p className="text-xs text-slate-400">
                        Mỗi khi bạn trả lời sai ở Khủng Long, 300 Ải hay 6 Dạng Bài Tập, hệ thống sẽ tự ghi và phân tích siêu chi tiết tại đây.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {filteredMistakes.map((item) => {
                        const diag = item.diagnosis || {};
                        const isEditing = editingId === item.id;
                        const isMastered = item.status === 'mastered';
                        return (
                          <div
                            key={item.id}
                            data-mistake-card="true"
                            className={`rounded-2xl border p-3.5 sm:p-4 space-y-2.5 ${
                              isMastered
                                ? 'bg-emerald-950/25 border-emerald-400/35'
                                : item.pinned
                                  ? 'bg-[#1a1540] border-amber-400/60'
                                  : 'bg-[#141836] border-white/15'
                            }`}
                          >
                            {/* Card Header */}
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div className="min-w-0 flex-1 space-y-1">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="px-2 py-0.5 rounded-md bg-white/10 text-[10px] font-black text-white">
                                    {item.lang === 'zh' ? '🇨🇳 Trung' : '🇬🇧 Anh'}
                                  </span>
                                  {diag.categoryLabel && (
                                    <span className={`px-2 py-0.5 rounded-md border text-[10px] font-black ${diag.categoryBadgeCls || 'bg-cyan-500/20 border-cyan-400/40 text-cyan-200'}`}>
                                      {diag.categoryEmoji} {diag.categoryLabel}
                                    </span>
                                  )}
                                  <span className="px-2 py-0.5 rounded-md bg-rose-500/20 border border-rose-400/40 text-[10px] font-black text-rose-200">
                                    Sai {item.mistakeCount || 1} lần
                                  </span>
                                  {isMastered && (
                                    <span className="px-2 py-0.5 rounded-md bg-emerald-500/25 border border-emerald-400/50 text-[10px] font-black text-emerald-200">
                                      ✅ Đã thuộc
                                    </span>
                                  )}
                                  <span className="text-[10px] text-slate-400">{formatShortDate(item.lastAt)}</span>
                                </div>
                                <div className="text-sm sm:text-base font-black text-white break-words">
                                  {item.term}{' '}
                                  {item.phonetic && <span className="text-cyan-300 font-semibold text-xs sm:text-sm">({item.phonetic})</span>}
                                  {item.viPhonetic && item.lang === 'zh' && (
                                    <span className="text-pink-300 text-xs font-bold ml-1.5">🗣️ {item.viPhonetic}</span>
                                  )}
                                  {' — '}
                                  <span className="text-amber-300">{item.meaning}</span>
                                </div>
                              </div>

                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => speakItem(item, false)}
                                  className="px-2.5 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/40 text-cyan-200 text-xs font-black cursor-pointer"
                                  title="Nghe phát âm chuẩn bản xứ"
                                >
                                  <Volume2 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => speakItem(item, true)}
                                  className="px-2 py-1.5 rounded-xl bg-sky-500/20 hover:bg-sky-500/35 border border-sky-400/35 text-sky-200 text-[10.5px] font-black cursor-pointer"
                                  title="Nghe chậm 0.7x"
                                >
                                  0.7x
                                </button>
                                <button
                                  type="button"
                                  onClick={() => { playClickSound(); toggleMistakePin(item.id); }}
                                  className={`p-1.5 rounded-xl border cursor-pointer ${item.pinned ? 'bg-amber-400 text-slate-950 border-amber-200' : 'bg-white/5 text-slate-300 border-white/10'}`}
                                  title={item.pinned ? 'Bỏ ghim' : 'Ghim lên đầu'}
                                >
                                  <Pin className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => { playMatchSound(); markMistakeMastered(item.id, !isMastered); }}
                                  className={`p-1.5 rounded-xl border cursor-pointer ${isMastered ? 'bg-emerald-400 text-slate-950 border-emerald-200' : 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35'}`}
                                  title={isMastered ? 'Đánh dấu cần ôn lại' : 'Đánh dấu đã thuộc'}
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => { playClickSound(); deleteMistakeEntry(item.id); }}
                                  className="p-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/30 border border-rose-400/30 text-rose-300 cursor-pointer"
                                  title="Xóa khỏi sổ"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            {/* Wrong vs Right Contrast */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                              <div className="rounded-xl bg-rose-950/55 border border-rose-400/40 px-3 py-2">
                                <div className="text-[10px] font-black text-rose-300 uppercase">❌ Bạn đã chọn</div>
                                <div className="font-bold text-rose-100 mt-0.5 break-words">{item.chosenAnswer || '(Bỏ trống)'}</div>
                              </div>
                              <div className="rounded-xl bg-emerald-950/55 border border-emerald-400/40 px-3 py-2">
                                <div className="text-[10px] font-black text-emerald-300 uppercase">✅ Đáp án chuẩn xác</div>
                                <div className="font-bold text-emerald-100 mt-0.5 break-words">{item.correctAnswer}</div>
                              </div>
                            </div>

                            {/* Super-Detailed AI Error Analysis */}
                            <div className="rounded-xl bg-[#0c1026] border border-indigo-400/25 p-3 space-y-1.5 text-xs">
                              <div className="text-slate-200 leading-relaxed">
                                <strong className="text-rose-300">🔍 Phân tích nguyên nhân:</strong> {diag.whyWrong}
                              </div>
                              {diag.grammarRule && (
                                <div className="text-cyan-200 leading-relaxed">
                                  <strong className="text-cyan-300">📐 Cấu trúc &amp; đặc điểm:</strong> {diag.grammarRule}
                                </div>
                              )}
                              {diag.memoryTrick && (
                                <div className="text-amber-200 leading-relaxed">
                                  <strong className="text-amber-300">💡 Mẹo nhớ nhanh:</strong> {diag.memoryTrick}
                                </div>
                              )}
                              {item.sentence && (
                                <div className="pt-1 border-t border-white/10 text-[11.5px] text-slate-300">
                                  <strong className="text-white">💬 Ví dụ chuẩn:</strong> {item.sentence} → <em className="text-emerald-200">{item.sentenceVi}</em>
                                </div>
                              )}
                            </div>

                            {/* Personal Study Notes Section */}
                            {isEditing ? (
                              <div className="rounded-xl bg-[#0b1026] border border-cyan-400/45 p-3 space-y-2">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="text-[10.5px] font-black text-cyan-200">🏷️ Gắn thẻ nhanh:</span>
                                  {QUICK_NOTE_TAGS.map((tg) => {
                                    const on = tagDraft.includes(tg);
                                    return (
                                      <button
                                        key={tg}
                                        type="button"
                                        onClick={() => setTagDraft((prev) => (on ? prev.filter((x) => x !== tg) : [...prev, tg]))}
                                        className={`px-2 py-0.5 rounded-lg text-[10px] font-black border cursor-pointer ${
                                          on ? 'bg-amber-400 text-slate-950 border-amber-200' : 'bg-white/5 text-slate-300 border-white/15'
                                        }`}
                                      >
                                        {tg}
                                      </button>
                                    );
                                  })}
                                </div>
                                <textarea
                                  rows={3}
                                  value={noteDraft}
                                  onChange={(e) => setNoteDraft(e.target.value)}
                                  placeholder="Ghi chú mẹo nhớ riêng, cách phát âm hoặc lỗi cần tránh cho câu này..."
                                  className="w-full rounded-xl bg-slate-950 border border-white/15 focus:border-cyan-400 p-2.5 text-xs text-white placeholder-slate-400 outline-none resize-y"
                                />
                                <div className="flex items-center justify-end gap-2">
                                  <button
                                    type="button"
                                    onClick={() => setEditingId(null)}
                                    className="px-3 py-1.5 rounded-xl bg-white/10 text-xs font-bold text-slate-300 cursor-pointer"
                                  >
                                    Hủy
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleSaveNote(item.id, false)}
                                    className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 text-slate-950 text-xs font-black flex items-center gap-1 cursor-pointer"
                                  >
                                    <Save className="w-3.5 h-3.5" /> Lưu Ghi Chú
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                                <div className="min-w-0 flex-1">
                                  {item.userNote ? (
                                    <div className="rounded-xl bg-amber-500/10 border border-amber-400/30 px-3 py-1.5 text-xs text-amber-100">
                                      <span className="font-black text-amber-300">📝 Note:</span> {item.userNote}
                                      {Array.isArray(item.tags) && item.tags.length > 0 && (
                                        <span className="ml-2 text-[10px] font-black text-cyan-300">{item.tags.join(' ')}</span>
                                      )}
                                    </div>
                                  ) : (
                                    <span className="text-[11px] text-slate-400">Chưa có ghi chú cá nhân — bấm để tự note lại mẹo nhớ!</span>
                                  )}
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => openNoteEditor(item)}
                                    className="px-2.5 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/40 text-amber-200 text-[11px] font-black flex items-center gap-1 cursor-pointer"
                                  >
                                    <StickyNote className="w-3.5 h-3.5" />
                                    <span>{item.userNote ? 'Sửa Note' : 'Viết Note'}</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => startPracticeItems([item])}
                                    className="px-2.5 py-1.5 rounded-xl bg-indigo-500/25 hover:bg-indigo-500/40 border border-indigo-400/45 text-indigo-100 text-[11px] font-black flex items-center gap-1 cursor-pointer"
                                  >
                                    <Sparkles className="w-3.5 h-3.5" />
                                    <span>Ôn Câu Này</span>
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </>
              ) : (
                /* TAB 2: DINO OBSTACLE CRASH ANALYTICS & DODGE JOURNAL */
                <div className="space-y-3.5">
                  {analytics.topFatalObstacles.length > 0 && (
                    <div className="rounded-2xl border border-rose-400/35 bg-[#1a1333] p-3.5 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-black text-rose-200 flex items-center gap-1.5">
                          <AlertTriangle className="w-4 h-4 text-amber-300" />
                          TOP CHƯỚNG NGẠI HAY LÀM MẤT MẠNG NHẤT
                        </span>
                        <button
                          type="button"
                          onClick={() => { playClickSound(); clearCrashLogs(); flashMsg('🧹 Đã làm sạch nhật ký va chạm!'); }}
                          className="text-[10.5px] font-bold text-slate-400 hover:text-rose-300 cursor-pointer"
                        >
                          Xóa nhật ký
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                        {analytics.topFatalObstacles.map((ob) => (
                          <div key={ob.obstacleId} className="rounded-xl bg-[#0d1126] border border-white/10 p-2.5 space-y-1">
                            <div className="flex items-center justify-between gap-1 text-xs font-black">
                              <span className="text-white truncate">{ob.icon} {ob.name}</span>
                              <span className="px-1.5 py-0.5 rounded bg-rose-500/25 text-rose-200 text-[10px] shrink-0">
                                {ob.count} lần
                              </span>
                            </div>
                            <div className="text-[10.5px] text-cyan-200">TB gặp tại: {ob.avgDist.toLocaleString()}m</div>
                            <div className="text-[10.5px] text-amber-200 leading-snug">💡 {ob.dodgeTip}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {(notebook.crashLogs || []).length === 0 ? (
                    <div className="rounded-2xl border border-cyan-400/30 bg-cyan-950/20 p-8 text-center text-xs text-slate-300">
                      🦖 Nhật ký va chạm đang sạch bong! Khi va chướng ngại trong Đường Chạy Khủng Long, hệ thống sẽ ghi lại mốc mét, tốc độ và cách né tối ưu tại đây.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {(notebook.crashLogs || []).map((c) => {
                        const isEditing = editingId === c.id;
                        return (
                          <div key={c.id} className="rounded-2xl border border-white/15 bg-[#141836] p-3 space-y-2 text-xs">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="font-black text-white">
                                {c.obstacleIcon} Va <span className="text-rose-300">{c.obstacleName}</span> tại{' '}
                                <span className="text-cyan-300">{c.distM.toLocaleString()}m</span> (Lv{c.level100}/100 • {c.speed} px/s)
                              </div>
                              <span className="text-[10px] text-slate-400">{formatShortDate(c.at)}</span>
                            </div>
                            <div className="text-[11px] text-emerald-200">
                              🛡️ <strong>Cách né chuẩn:</strong> {c.dodgeTip}
                            </div>
                            {isEditing ? (
                              <div className="flex flex-col sm:flex-row gap-2">
                                <input
                                  type="text"
                                  value={noteDraft}
                                  onChange={(e) => setNoteDraft(e.target.value)}
                                  placeholder="Ghi chú nhịp nhảy / lúc nào nên bấm Lướt ⚡..."
                                  className="flex-1 px-3 py-1.5 rounded-xl bg-slate-950 border border-cyan-400/50 text-xs text-white outline-none"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleSaveNote(c.id, true)}
                                  className="px-3 py-1.5 rounded-xl bg-emerald-400 text-slate-950 font-black text-xs cursor-pointer"
                                >
                                  Lưu Note
                                </button>
                              </div>
                            ) : (
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[11px] text-amber-200 truncate">
                                  {c.userNote ? `📝 Note: ${c.userNote}` : 'Chưa ghi chú cách khắc phục'}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => { setEditingId(c.id); setNoteDraft(c.userNote || ''); }}
                                  className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[10.5px] font-bold text-cyan-200 cursor-pointer shrink-0"
                                >
                                  📝 Note
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, portalTarget || document.body) : modalContent;
}
