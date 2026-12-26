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
  StickyNote,
  Copy,
  Check,
  Clock,
  Bot,
  FileText,
  History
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
  buildPlayableExercisesFromMistakes,
  formatNotebookStudySheetText,
  MISTAKE_SOURCE_META,
  QUICK_NOTE_TAGS
} from '../services/mistakeNotebookService.js';
import { buildWrongBookBatch } from '../services/superArenaEngine.js';
import { speakEnglishInstant, speakChineseWord } from '../services/nativeSpeechEngine.js';
import { openAiCopilot } from '../services/aiCoachHub.js';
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
  initialSource = 'all',
  portalTarget = null,
  onPracticeMistakes = null
}) {
  const [notebook, setNotebook] = useState(() => getMistakeNotebook());
  const [tab, setTab] = useState(initialTab);
  const [filter, setFilter] = useState('active');
  const [sourceFilter, setSourceFilter] = useState(initialSource);
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [tagDraft, setTagDraft] = useState([]);
  const [expandedHistoryId, setExpandedHistoryId] = useState(null);
  const [copiedSheet, setCopiedSheet] = useState(false);
  const [savedToast, setSavedToast] = useState('');
  const [inlineDrill, setInlineDrill] = useState(null); // { title, exercises }

  useEffect(() => {
    if (isOpen) {
      setNotebook(getMistakeNotebook());
      setTab(initialTab);
      if (initialSource) setSourceFilter(initialSource);
    }
  }, [isOpen, initialTab, initialSource]);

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
        if (sourceFilter !== 'all' && (m.source || 'super_arena') !== sourceFilter) return false;
        if (filter === 'active' && m.status === 'mastered') return false;
        if (filter === 'mastered' && m.status !== 'mastered') return false;
        if (filter === 'repeated' && ((m.mistakeCount || 1) < 2 || m.status === 'mastered')) return false;
        if (filter === 'pinned' && !m.pinned) return false;
        if (filter === 'noted' && !String(m.userNote || '').trim()) return false;
        if (filter === 'en' && m.lang === 'zh') return false;
        if (filter === 'zh' && m.lang !== 'zh') return false;
        if (!q) return true;
        const optTexts = (m.questionSnapshot?.options || []).map((o) => o.label).join(' ');
        const hay = `${m.term} ${m.meaning} ${m.phonetic} ${m.prompt} ${m.subPrompt || ''} ${m.sentence || ''} ${optTexts} ${m.chosenAnswer || ''} ${m.correctAnswer || ''} ${m.userNote} ${(m.tags || []).join(' ')} ${m.diagnosis?.categoryLabel || ''} ${m.sourceLabel || ''}`.toLowerCase();
        return hay.includes(q);
      })
      .sort((a, b) => {
        if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
        if ((a.status === 'mastered') !== (b.status === 'mastered')) return a.status === 'mastered' ? 1 : -1;
        return (b.mistakeCount || 1) - (a.mistakeCount || 1) || String(b.lastAt || '').localeCompare(String(a.lastAt || ''));
      });
  }, [notebook.mistakes, filter, sourceFilter, search]);

  if (!isOpen) return null;

  const flashMsg = (msg) => {
    setSavedToast(msg);
    setTimeout(() => setSavedToast(''), 2600);
  };

  const speakItem = (text, lang = 'en', slow = false) => {
    playClickSound();
    const txt = String(text || '').trim();
    if (!txt) return;
    if (lang === 'zh') {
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
    flashMsg('💾 Đã lưu ghi chú cá nhân & đồng bộ đám mây!');
  };

  const handleCopyStudySheet = () => {
    const targetList = filteredMistakes.length > 0 ? filteredMistakes : (notebook.mistakes || []);
    const md = formatNotebookStudySheetText(targetList);
    try {
      navigator.clipboard?.writeText(md);
    } catch {}
    setCopiedSheet(true);
    flashMsg(`📋 Đã copy Phiếu Ôn Tập chi tiết (${targetList.length} câu hỏi + phân tích)!`);
    setTimeout(() => setCopiedSheet(false), 2400);
  };

  const handleAskAiDeepDive = (item) => {
    playClickSound();
    const snap = item.questionSnapshot || {};
    const opts = (snap.options || []).map((o) => `${o.letter}. ${o.label}`).join(' | ');
    const prompt = `Giải thích siêu chi tiết câu hỏi tôi vừa làm sai:\n- Đề bài: ${snap.prompt || item.prompt || item.term}\n${opts ? `- Các phương án: ${opts}\n` : ''}- Tôi đã chọn: ${item.chosenAnswer}\n- Đáp án đúng: ${item.correctAnswer}\nHãy phân tích vì sao sai, quy tắc ngữ pháp/từ vựng và cho 2 ví dụ tương tự để tôi nhớ mãi!`;
    onClose?.();
    openAiCopilot({ mode: 'tutor', prefillPrompt: prompt });
  };

  const startPracticeItems = (items = []) => {
    const source = items.length > 0 ? items : filteredMistakes.filter((m) => m.status !== 'mastered').slice(0, 10);
    if (!source.length) {
      flashMsg('🎉 Không có câu lỗi nào cần ôn!');
      return;
    }
    // 1. Prefer full preserved question snapshots so HSK/Theory/Quiz/Arena questions replay verbatim!
    const directPlayable = buildPlayableExercisesFromMistakes(source);
    const fallbackPool = source.filter((m) => !directPlayable.some((d) => d._wrongBookKey === m.id));
    const generatedFallback = fallbackPool.length
      ? buildWrongBookBatch(
          fallbackPool.map((m) => ({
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
          Math.min(10, fallbackPool.length),
          Date.now()
        )
      : [];
    const batch = [...directPlayable, ...generatedFallback].slice(0, 12);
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
      title: `📓 Ôn Luyện ${batch.length} Câu Sai Chi Tiết Toàn Hệ Thống`,
      exercises: batch
    });
  };

  const modalContent = (
    <div
      data-mistake-notebook-modal="true"
      className="fixed inset-0 z-[99990] bg-[#060814]/95 flex items-center justify-center p-2 sm:p-4 overflow-hidden"
      onClick={(e) => {
        if (e.target === e.currentTarget && !inlineDrill) onClose?.();
      }}
    >
      <div className="w-full max-w-6xl max-h-[94dvh] rounded-2xl sm:rounded-3xl border-2 border-cyan-400/45 bg-[#0c1028] text-white shadow-2xl flex flex-col overflow-hidden">
        {/* Top Studio Header */}
        <div className="px-3 sm:px-5 py-2.5 sm:py-3 border-b border-white/10 bg-gradient-to-r from-[#181446] via-[#13193e] to-[#201342] flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
            <span className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-gradient-to-br from-rose-500 via-fuchsia-500 to-cyan-400 flex items-center justify-center shrink-0 shadow-lg">
              <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <h3 className="text-xs sm:text-lg font-black text-white truncate leading-tight">
                  📓 Sổ Tay Lỗi Sai Pro
                </h3>
                <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-400/45 text-[10px] font-black text-cyan-200">
                  Full Câu Hỏi • 6 Tầng Phân Tích AI
                </span>
              </div>
              <p className="hidden sm:block text-xs text-slate-300 truncate">
                Hiển thị nguyên văn câu hỏi &amp; tất cả đáp án • So sánh sai lệch • Bẫy người Việt • Lộ trình ôn SRS mọi phân hệ
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {analytics.totalMistakes > 0 && !inlineDrill && (
              <button
                type="button"
                onClick={handleCopyStudySheet}
                className="min-h-[36px] px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-cyan-200 font-black text-[11px] hidden sm:flex items-center gap-1 cursor-pointer whitespace-nowrap"
                title="Sao chép phiếu ôn tập đầy đủ câu hỏi + phân tích dạng Markdown"
              >
                {copiedSheet ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedSheet ? 'Đã Copy' : 'Xuất Phiếu Ôn'}</span>
              </button>
            )}
            {analytics.activeCount > 0 && !inlineDrill && (
              <button
                type="button"
                onClick={() => startPracticeItems()}
                className="arena-tactile-btn min-h-[36px] px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 text-slate-950 font-black text-[11px] sm:text-xs flex items-center gap-1 cursor-pointer whitespace-nowrap shadow"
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
              className="w-9 h-9 rounded-xl bg-white/10 hover:bg-rose-500/30 border border-white/15 flex items-center justify-center text-slate-200 cursor-pointer"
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
              subtitle="Trả lời đúng 2 lần sẽ tự động nâng cấp lên Đã Thuộc (100% SRS) trong Sổ Tay!"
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
            <div className="px-3.5 sm:px-5 pt-3 pb-2.5 border-b border-white/10 bg-[#0a0e22] space-y-2.5 shrink-0">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
                <div className="rounded-xl bg-[#151b3b] border border-rose-400/35 px-3 py-2 flex items-center justify-between">
                  <div>
                    <div className="text-[10px] font-bold text-slate-400 uppercase">Chưa thuộc</div>
                    <div className="text-[10.5px] text-rose-200">Cần xử lý ngay</div>
                  </div>
                  <span className="text-lg font-black text-rose-300">{analytics.activeCount}</span>
                </div>
                <div className="rounded-xl bg-[#151b3b] border border-amber-400/35 px-3 py-2 flex items-center justify-between">
                  <div>
                    <div className="text-[10px] font-bold text-slate-400 uppercase">Sai lặp ≥ 2 lần</div>
                    <div className="text-[10.5px] text-amber-200">Ưu tiên số 1</div>
                  </div>
                  <span className="text-lg font-black text-amber-300">{analytics.repeatedCount}</span>
                </div>
                <div className="rounded-xl bg-[#151b3b] border border-cyan-400/35 px-3 py-2 flex items-center justify-between">
                  <div>
                    <div className="text-[10px] font-bold text-slate-400 uppercase">Có Ghi Chú / TB Giây</div>
                    <div className="text-[10.5px] text-cyan-200">{analytics.avgElapsedSec > 0 ? `⚡ TB ${analytics.avgElapsedSec}s/câu` : 'Ghi chú riêng'}</div>
                  </div>
                  <span className="text-lg font-black text-cyan-300">{analytics.notedCount}</span>
                </div>
                <div className="rounded-xl bg-[#151b3b] border border-emerald-400/35 px-3 py-2 flex items-center justify-between">
                  <div>
                    <div className="text-[10px] font-bold text-slate-400 uppercase">Đã thuộc / Khắc phục</div>
                    <div className="text-[10.5px] text-emerald-200">Tỷ lệ {analytics.masteryRatePct}%</div>
                  </div>
                  <span className="text-lg font-black text-emerald-300">{analytics.masteredCount}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => { playClickSound(); setTab('questions'); }}
                  className={`min-h-[38px] px-3 py-1.5 rounded-xl font-black text-xs border cursor-pointer transition ${
                    tab === 'questions'
                      ? 'bg-gradient-to-r from-cyan-400 to-indigo-500 text-slate-950 border-cyan-200 shadow'
                      : 'bg-white/5 text-slate-300 border-white/10 hover:text-white'
                  }`}
                >
                  🧠 Toàn Bộ Câu Sai &amp; Phân Tích 6 Tầng ({analytics.totalMistakes})
                </button>
                <button
                  type="button"
                  onClick={() => { playClickSound(); setTab('crashes'); }}
                  className={`min-h-[38px] px-3 py-1.5 rounded-xl font-black text-xs border cursor-pointer transition ${
                    tab === 'crashes'
                      ? 'bg-gradient-to-r from-amber-400 to-rose-500 text-slate-950 border-amber-200 shadow'
                      : 'bg-white/5 text-slate-300 border-white/10 hover:text-white'
                  }`}
                >
                  🦖 Nhật Ký Né Chướng Ngại Dino ({analytics.crashCount})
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
                  {/* Top AI Error Pattern Breakdown + System-Wide Source Coverage */}
                  {(analytics.topCategories.length > 0 || analytics.sourceBreakdown.length > 0) && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5">
                      {analytics.topCategories.length > 0 && (
                        <div className="rounded-2xl border border-indigo-400/30 bg-[#131838] p-3 space-y-2">
                          <div className="text-[11px] font-black text-cyan-200 flex items-center gap-1.5">
                            <Brain className="w-3.5 h-3.5" />
                            <span>NHÓM LỖI HAY GẶP NHẤT</span>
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

                      {analytics.sourceBreakdown.length > 0 && (
                        <div className="rounded-2xl border border-fuchsia-400/30 bg-[#131838] p-3 space-y-2">
                          <div className="text-[11px] font-black text-fuchsia-200 flex items-center gap-1.5">
                            <FileText className="w-3.5 h-3.5" />
                            <span>LỌC THEO PHÂN HỆ TOÀN WEB</span>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            <button
                              type="button"
                              onClick={() => { playClickSound(); setSourceFilter('all'); }}
                              className={`px-2.5 py-1 rounded-xl border text-[10.5px] font-black cursor-pointer ${
                                sourceFilter === 'all'
                                  ? 'bg-fuchsia-400 text-slate-950 border-fuchsia-200'
                                  : 'bg-white/5 text-slate-300 border-white/15 hover:text-white'
                              }`}
                            >
                              🌐 Tất cả ({analytics.totalMistakes})
                            </button>
                            {analytics.sourceBreakdown.map((src) => (
                              <button
                                key={src.id}
                                type="button"
                                onClick={() => { playClickSound(); setSourceFilter(src.id); }}
                                className={`px-2.5 py-1 rounded-xl border text-[10.5px] font-black cursor-pointer ${
                                  sourceFilter === src.id
                                    ? 'bg-cyan-400 text-slate-950 border-cyan-200'
                                    : `${src.badgeCls} hover:brightness-110`
                                }`}
                              >
                                {src.emoji} {src.label}: {src.count}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Search + Status Filter Pills */}
                  <div className="flex flex-col sm:flex-row gap-2">
                    <div className="relative flex-1 min-w-0">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Tìm theo đề bài, đáp án A/B/C/D, từ vựng, lỗi sai hoặc ghi chú..."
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

                  {/* ULTRA-DETAILED FULL-QUESTION + 6-LAYER ANALYSIS CARDS */}
                  {filteredMistakes.length === 0 ? (
                    <div className="rounded-2xl border border-emerald-400/30 bg-emerald-950/20 p-8 text-center space-y-1.5">
                      <div className="text-3xl">✨</div>
                      <div className="text-sm font-black text-emerald-200">
                        {analytics.totalMistakes === 0
                          ? 'Chưa có lỗi sai nào được ghi nhận trên toàn hệ thống!'
                          : 'Không có câu sai nào khớp bộ lọc hiện tại!'}
                      </div>
                      <p className="text-xs text-slate-400">
                        Mọi câu làm sai ở Đấu Trường 300 Ải, Khủng Long, 100 Trắc Nghiệm, Đề Thi HSK 1–9, Lý Thuyết Anh/Trung đều tự động lưu trọn vẹn đề bài + phân tích 6 tầng tại đây.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {filteredMistakes.map((item, cardIdx) => {
                        const diag = item.diagnosis || {};
                        const snap = item.questionSnapshot || {};
                        const srcMeta = MISTAKE_SOURCE_META[item.source] || MISTAKE_SOURCE_META.super_arena;
                        const isEditing = editingId === item.id;
                        const isMastered = item.status === 'mastered';
                        const hasOptions = Array.isArray(snap.options) && snap.options.length > 0;
                        const hasTiles = Array.isArray(snap.shuffledTiles) && snap.shuffledTiles.length > 0;
                        const hasWordDiff = item.wordDiff?.kind === 'tokens' && Array.isArray(item.wordDiff.items) && item.wordDiff.items.length > 0;
                        const showHistory = expandedHistoryId === item.id;
                        const masteryPct = Number(item.masteryPct) || (isMastered ? 100 : Math.min(55, (item.reviewCorrectCount || 0) * 50));

                        return (
                          <div
                            key={item.id}
                            data-mistake-card="true"
                            className={`rounded-2xl border-2 p-3.5 sm:p-4 space-y-3 shadow-lg ${
                              isMastered
                                ? 'bg-emerald-950/25 border-emerald-400/40'
                                : item.pinned
                                  ? 'bg-[#1a1542] border-amber-400/65'
                                  : 'bg-[#131836] border-indigo-400/30'
                            }`}
                          >
                            {/* 1. Card Metadata & Audio / Action Toolbar */}
                            <div className="flex flex-wrap items-start justify-between gap-2 pb-2 border-b border-white/10">
                              <div className="min-w-0 flex-1 space-y-1.5">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="px-2 py-0.5 rounded-md bg-slate-950 border border-white/15 text-[10px] font-mono font-black text-cyan-300">
                                    #{cardIdx + 1}
                                  </span>
                                  <span className="px-2 py-0.5 rounded-md bg-white/10 text-[10px] font-black text-white">
                                    {item.lang === 'zh' ? '🇨🇳 Tiếng Trung' : '🇬🇧 Tiếng Anh'}
                                  </span>
                                  <span className={`px-2 py-0.5 rounded-md border text-[10px] font-black ${srcMeta.badgeCls}`}>
                                    {item.sourceLabel || `${srcMeta.emoji} ${srcMeta.label}`}
                                  </span>
                                  {diag.categoryLabel && (
                                    <span className={`px-2 py-0.5 rounded-md border text-[10px] font-black ${diag.categoryBadgeCls || 'bg-cyan-500/20 border-cyan-400/40 text-cyan-200'}`}>
                                      {diag.categoryEmoji} {diag.categoryLabel}
                                    </span>
                                  )}
                                  <span className="px-2 py-0.5 rounded-md bg-rose-500/20 border border-rose-400/40 text-[10px] font-black text-rose-200">
                                    Sai {item.mistakeCount || 1} lần
                                  </span>
                                  <span className={`px-2 py-0.5 rounded-md border text-[10px] font-black ${isMastered ? 'bg-emerald-500/25 border-emerald-400/50 text-emerald-200' : 'bg-indigo-500/20 border-indigo-400/40 text-indigo-200'}`}>
                                    SRS {masteryPct}%
                                  </span>
                                  <span className="text-[10px] text-slate-400 inline-flex items-center gap-1">
                                    <Clock className="w-3 h-3" /> {formatShortDate(item.lastAt)}
                                  </span>
                                </div>

                                {(item.term || item.meaning) && (
                                  <div className="text-sm sm:text-base font-black text-white break-words">
                                    {item.term && <span>{item.term}</span>}{' '}
                                    {item.phonetic && <span className="text-cyan-300 font-semibold text-xs sm:text-sm">({item.phonetic})</span>}
                                    {item.viPhonetic && item.lang === 'zh' && (
                                      <span className="text-pink-300 text-xs font-bold ml-1.5">🗣️ {item.viPhonetic}</span>
                                    )}
                                    {item.hanViet && item.lang === 'zh' && (
                                      <span className="text-amber-200 text-xs font-bold ml-1.5">[{item.hanViet}]</span>
                                    )}
                                    {item.meaning && item.meaning !== item.term && (
                                      <>
                                        {' — '}
                                        <span className="text-amber-300">{item.meaning}</span>
                                      </>
                                    )}
                                  </div>
                                )}
                              </div>

                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => speakItem(item.term || item.sentence || item.correctAnswer, item.lang, false)}
                                  className="px-2.5 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/40 text-cyan-200 text-xs font-black cursor-pointer"
                                  title="Nghe phát âm chuẩn bản xứ"
                                >
                                  <Volume2 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => speakItem(item.term || item.sentence || item.correctAnswer, item.lang, true)}
                                  className="px-2.5 py-1.5 rounded-xl bg-sky-500/20 hover:bg-sky-500/35 border border-sky-400/35 text-sky-200 text-[10.5px] font-black cursor-pointer"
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

                            {/* 2. FULL ORIGINAL QUESTION REPLAY BLOCK (Shows Complete Stem + ALL Options A/B/C/D or Tiles!) */}
                            <div
                              data-full-question-box="true"
                              className="rounded-2xl bg-[#0b0f26] border border-cyan-400/35 p-3 sm:p-3.5 space-y-2.5"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-1.5">
                                <span className="text-[10.5px] font-black uppercase tracking-wider text-cyan-300">
                                  📋 TOÀN BỘ CÂU HỎI GỐC {snap.badge ? `• ${snap.badge}` : ''}
                                </span>
                                {item.history?.[0]?.elapsedSec > 0 && (
                                  <span className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[10px] font-bold text-slate-300">
                                    ⏱️ Trả lời trong {item.history[0].elapsedSec}s
                                  </span>
                                )}
                              </div>

                              <div className="space-y-1">
                                <div className="text-sm sm:text-[15px] font-black text-white leading-relaxed break-words">
                                  {snap.imageEmoji && <span className="mr-1.5 text-lg">{snap.imageEmoji}</span>}
                                  {snap.prompt || item.prompt || item.term}
                                </div>
                                {(snap.subPrompt || item.subPrompt) && (
                                  <div className="text-xs text-slate-300 leading-snug">
                                    💡 {snap.subPrompt || item.subPrompt}
                                  </div>
                                )}
                              </div>

                              {/* Render ALL Original Multiple-Choice Options A / B / C / D */}
                              {hasOptions && (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                                  {snap.options.map((opt) => {
                                    const boxCls = opt.isCorrect
                                      ? 'bg-emerald-950/70 border-emerald-400 text-emerald-100 ring-1 ring-emerald-400/50'
                                      : opt.isChosen
                                        ? 'bg-rose-950/70 border-rose-400 text-rose-100 ring-1 ring-rose-400/50'
                                        : 'bg-slate-950/75 border-white/10 text-slate-300 opacity-85';
                                    return (
                                      <div
                                        key={`${item.id}_${opt.letter}_${opt.id}`}
                                        className={`rounded-xl border px-3 py-2 text-xs flex items-start justify-between gap-2 ${boxCls}`}
                                      >
                                        <div className="min-w-0 flex items-start gap-2">
                                          <span className={`w-5 h-5 rounded-md flex items-center justify-center text-[10.5px] font-black shrink-0 ${
                                            opt.isCorrect ? 'bg-emerald-400 text-slate-950' : opt.isChosen ? 'bg-rose-400 text-slate-950' : 'bg-white/10 text-slate-200'
                                          }`}>
                                            {opt.letter}
                                          </span>
                                          <div className="min-w-0">
                                            <div className="font-bold break-words">{opt.label}</div>
                                            {opt.sub && <div className="text-[10px] opacity-80">{opt.sub}</div>}
                                          </div>
                                        </div>
                                        {opt.isCorrect && (
                                          <span className="px-1.5 py-0.5 rounded bg-emerald-400/25 text-emerald-200 text-[9.5px] font-black shrink-0">
                                            ✅ ĐÚNG
                                          </span>
                                        )}
                                        {opt.isChosen && !opt.isCorrect && (
                                          <span className="px-1.5 py-0.5 rounded bg-rose-400/25 text-rose-200 text-[9.5px] font-black shrink-0">
                                            ❌ ĐÃ CHỌN
                                          </span>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                              )}

                              {/* Render Shuffled Tiles / Tokens for Scramble & Build Exercises */}
                              {hasTiles && (
                                <div className="space-y-1 pt-1">
                                  <div className="text-[10px] font-black text-fuchsia-300 uppercase">🧩 Các mảnh ghép trong đề:</div>
                                  <div className="flex flex-wrap gap-1.5">
                                    {snap.shuffledTiles.map((tk, tIdx) => (
                                      <span key={tIdx} className="px-2 py-0.5 rounded-lg bg-fuchsia-500/15 border border-fuchsia-400/35 text-xs font-bold text-fuchsia-100">
                                        {tk}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* Word-by-Word Comparison Diff when comparing sentences */}
                              {hasWordDiff && (
                                <div className="space-y-1 pt-1 border-t border-white/10">
                                  <div className="text-[10px] font-black text-amber-300 uppercase">🔬 Đối chiếu từng từ / ký tự:</div>
                                  <div className="flex flex-wrap gap-1.5">
                                    {item.wordDiff.items.map((w, wi) => (
                                      <span
                                        key={wi}
                                        className={`px-2 py-0.5 rounded-lg border text-[11px] font-bold ${
                                          w.status === 'match'
                                            ? 'bg-emerald-500/20 border-emerald-400/45 text-emerald-200'
                                            : w.status === 'misplaced'
                                              ? 'bg-amber-500/20 border-amber-400/45 text-amber-200'
                                              : 'bg-rose-500/20 border-rose-400/45 text-rose-200'
                                        }`}
                                        title={w.status === 'match' ? 'Đúng vị trí' : `Bạn ghép: ${w.picked} → Đúng: ${w.expected}`}
                                      >
                                        {w.status === 'match' ? `✓ ${w.expected}` : `${w.picked} → ${w.expected}`}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* 3. Direct Wrong vs Right Contrast */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                              <div className="rounded-xl bg-rose-950/60 border border-rose-400/45 px-3 py-2">
                                <div className="text-[10px] font-black text-rose-300 uppercase">❌ Bạn đã chọn / trả lời</div>
                                <div className="font-bold text-rose-100 mt-0.5 break-words">{item.chosenAnswer || '(Bỏ trống)'}</div>
                              </div>
                              <div className="rounded-xl bg-emerald-950/60 border border-emerald-400/45 px-3 py-2">
                                <div className="text-[10px] font-black text-emerald-300 uppercase">✅ Đáp án chuẩn xác</div>
                                <div className="font-bold text-emerald-100 mt-0.5 break-words">{item.correctAnswer}</div>
                              </div>
                            </div>

                            {/* 4. SUPER-DETAILED 6-LAYER AI ANALYSIS PANEL */}
                            <div
                              data-deep-analysis-box="true"
                              className="rounded-2xl bg-[#0c112a] border border-indigo-400/30 p-3.5 space-y-2 text-xs"
                            >
                              <div className="text-[10.5px] font-black uppercase tracking-wider text-indigo-300 flex items-center justify-between gap-2">
                                <span>🧠 PHÂN TÍCH CHUYÊN SÂU 6 TẦNG</span>
                                {Array.isArray(item.history) && item.history.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() => setExpandedHistoryId(showHistory ? null : item.id)}
                                    className="text-[10px] font-black text-cyan-300 hover:underline flex items-center gap-1 cursor-pointer"
                                  >
                                    <History className="w-3 h-3" />
                                    <span>{showHistory ? 'Ẩn lịch sử' : `Xem ${item.history.length} lần làm`}</span>
                                  </button>
                                )}
                              </div>

                              <div className="text-slate-100 leading-relaxed">
                                <strong className="text-rose-300">1. 🔍 Nguyên nhân gốc rễ:</strong> {diag.whyWrong}
                              </div>

                              {diag.optionBreakdown && (
                                <div className="text-emerald-100 leading-relaxed">
                                  <strong className="text-emerald-300">2. ⚖️ Bóc tách từng phương án:</strong> {diag.optionBreakdown}
                                </div>
                              )}

                              {diag.grammarRule && (
                                <div className="text-cyan-100 leading-relaxed">
                                  <strong className="text-cyan-300">3. 📐 Cấu trúc, Từ loại &amp; Phiên âm:</strong> {diag.grammarRule}
                                </div>
                              )}

                              {diag.viTrapWarning && (
                                <div className="text-orange-100 leading-relaxed">
                                  <strong className="text-orange-300">4. ⚠️ Bẫy người Việt hay mắc:</strong> {diag.viTrapWarning}
                                </div>
                              )}

                              {diag.memoryTrick && (
                                <div className="text-amber-100 leading-relaxed">
                                  <strong className="text-amber-300">5. 💡 Mẹo nhớ siêu tốc:</strong> {diag.memoryTrick}
                                </div>
                              )}

                              <div className="text-indigo-100 leading-relaxed">
                                <strong className="text-indigo-300">6. 🧭 Tốc độ &amp; Bước khắc phục SRS:</strong> {diag.speedNote} {diag.actionStep}
                              </div>

                              {item.sentence && (
                                <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-slate-200">
                                  <div className="min-w-0 flex-1">
                                    <strong className="text-white">💬 Ví dụ ngữ cảnh chuẩn:</strong> {item.sentence}
                                    {item.sentenceVi && <> → <em className="text-emerald-200">{item.sentenceVi}</em></>}
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => speakItem(item.sentence, item.lang, false)}
                                    className="px-2 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/35 text-[10.5px] font-black text-cyan-200 cursor-pointer shrink-0"
                                  >
                                    🔊 Nghe câu
                                  </button>
                                </div>
                              )}

                              {showHistory && Array.isArray(item.history) && (
                                <div className="pt-2 border-t border-white/10 space-y-1">
                                  <div className="text-[10px] font-black text-slate-400 uppercase">📜 Lịch sử các lần trả lời sai:</div>
                                  {item.history.map((h, hIdx) => (
                                    <div key={hIdx} className="text-[11px] text-slate-300 flex flex-wrap items-center justify-between gap-1 bg-slate-950/60 px-2.5 py-1 rounded-lg">
                                      <span>Lần {item.history.length - hIdx}: Chọn <strong className="text-rose-300">{h.chosen}</strong> ({h.elapsedSec}s)</span>
                                      <span className="text-[10px] text-slate-400">{formatShortDate(h.at)}</span>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>

                            {/* 5. Personal Study Notes Section & Instant Practice / AI Deep-Dive Actions */}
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
                                  placeholder="Ghi chú mẹo nhớ riêng, cách phát âm hoặc lỗi cần tránh cho câu hỏi này..."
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
                                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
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
                                    onClick={() => handleAskAiDeepDive(item)}
                                    className="px-2.5 py-1.5 rounded-xl bg-fuchsia-500/20 hover:bg-fuchsia-500/35 border border-fuchsia-400/40 text-fuchsia-200 text-[11px] font-black flex items-center gap-1 cursor-pointer"
                                  >
                                    <Bot className="w-3.5 h-3.5" />
                                    <span>Hỏi AI</span>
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
                      <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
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
