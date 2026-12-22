import { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import {
  BookOpen, ChevronLeft, ChevronRight, Bookmark, CheckCircle2,
  Volume2, Sparkles, Search, List, RotateCcw, Square, Mic
} from 'lucide-react';
import { playCardFlip, playClickSound } from '../utils/gameAudio.js';
import { loadUiSlice, saveUiSlice, recordUserAction } from '../services/userStateVault.js';
import {
  speakVietnameseDetailed,
  speakSpeakerSequence,
  stopSpeaking
} from '../services/nativeSpeechEngine.js';
import {
  buildSuperDetailedTheoryLecture,
  cleanTheoryTextForVietnameseTts,
  extractVietnameseSummary
} from '../utils/theorySpeechBuilder.js';
import { convertPinyinSentenceToVi } from '../utils/pinyinToVi.js';

const TIER_SECTION_LABELS = {
  basic: { title: 'Phần I • Nền Tảng Cơ Bản', icon: '🌱', cls: 'text-emerald-300 border-emerald-400/35 bg-emerald-500/10' },
  core: { title: 'Phần II • Xương Sống Cốt Lõi', icon: '⚡', cls: 'text-cyan-300 border-cyan-400/35 bg-cyan-500/10' },
  advanced: { title: 'Phần III • Cấu Trúc Nâng Cao', icon: '🚀', cls: 'text-purple-300 border-purple-400/35 bg-purple-500/10' },
  master: { title: 'Phần IV • Siêu Nâng Cao & Học Thuật', icon: '👑', cls: 'text-amber-300 border-amber-400/35 bg-amber-500/10' }
};

export default function TheoryFlipBookReader({
  lang = 'en', // 'en' | 'zh'
  bookTitle,
  bookSubtitle,
  bookBadge,
  accentGradient = 'from-amber-400 via-pink-500 to-cyan-500',
  domains = [],
  masteredTopics = new Set(),
  onToggleMastered,
  onSpeakExample,
  onSpeakDetailed,
  slowSpeech = false,
  storageKeyPrefix = 'kids_book_en'
}) {
  // Build flat ordered pages array: index 0 is Cover + TOC; index 1..N are spreads for each topic
  const pages = useMemo(() => {
    const list = [];
    for (const domain of domains) {
      for (const topic of domain.topics) {
        list.push({
          pageNumber: list.length + 1,
          domain,
          topic
        });
      }
    }
    return list;
  }, [domains]);

  const totalTopicPages = pages.length;

  const [bookmarkPage, setBookmarkPage] = useState(() => {
    try {
      const saved = parseInt(localStorage.getItem(`${storageKeyPrefix}_bookmark`) || '0', 10);
      return Number.isFinite(saved) && saved >= 1 && saved <= totalTopicPages ? saved : 0;
    } catch {
      return 0;
    }
  });

  const savedBookUi = useMemo(
    () => loadUiSlice(`flipbook_${storageKeyPrefix}`, {}),
    [storageKeyPrefix]
  );

  // Restore exact reading page across reloads so users never lose where they stopped
  const [currentPageIndex, setCurrentPageIndex] = useState(() => {
    const idx = Number(savedBookUi.currentPageIndex);
    return Number.isFinite(idx) && idx >= 0 && idx <= totalTopicPages ? idx : 0;
  }); // 0 = Cover & TOC, 1..N = Topic Spreads
  const [flipDirection, setFlipDirection] = useState('next'); // 'next' | 'prev'
  const [flipAnimKey, setFlipAnimKey] = useState(0);
  const [searchQuery, setSearchQuery] = useState(() => savedBookUi.searchQuery || '');
  const [soundOnFlip, setSoundOnFlip] = useState(true);
  const [showQuickAnswer, setShowQuickAnswer] = useState(false);
  const [lectureState, setLectureState] = useState({ active: false, stepIdx: -1, total: 0, label: '' });
  const touchStartXRef = useRef(null);

  useEffect(() => () => {
    stopSpeaking();
  }, []);

  useEffect(() => {
    saveUiSlice(`flipbook_${storageKeyPrefix}`, {
      currentPageIndex,
      searchQuery
    });
  }, [storageKeyPrefix, currentPageIndex, searchQuery]);

  const goToPage = useCallback((targetIdx, explicitDir = null) => {
    const clamped = Math.max(0, Math.min(totalTopicPages, targetIdx));
    if (clamped === currentPageIndex) return;
    const dir = explicitDir || (clamped > currentPageIndex ? 'next' : 'prev');
    setFlipDirection(dir);
    setFlipAnimKey((k) => k + 1);
    setCurrentPageIndex(clamped);
    setShowQuickAnswer(false);
    stopSpeaking();
    setLectureState({ active: false, stepIdx: -1, total: 0, label: '' });
    const pageMeta = clamped > 0 ? pages[clamped - 1] : null;
    recordUserAction(
      'book_flip',
      pageMeta
        ? `Đọc sách ${lang.toUpperCase()} trang ${clamped}: ${pageMeta.topic.title}`
        : `Mở Bìa & Mục Lục Sách ${lang.toUpperCase()}`,
      { lang, page: clamped }
    );
    if (soundOnFlip) {
      try { playCardFlip(); } catch {}
    }
  }, [currentPageIndex, totalTopicPages, soundOnFlip, pages, lang]);

  const toggleBookmark = useCallback((pageNum) => {
    playClickSound();
    setBookmarkPage((prev) => {
      const next = prev === pageNum ? 0 : pageNum;
      try {
        if (next > 0) localStorage.setItem(`${storageKeyPrefix}_bookmark`, String(next));
        else localStorage.removeItem(`${storageKeyPrefix}_bookmark`);
      } catch {}
      return next;
    });
  }, [storageKeyPrefix]);

  // Keyboard ArrowLeft / ArrowRight navigation
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goToPage(currentPageIndex + 1, 'next');
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goToPage(currentPageIndex - 1, 'prev');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentPageIndex, goToPage]);

  // Instant Book Index Search
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return pages.filter(({ domain, topic }) => {
      if (domain.title.toLowerCase().includes(q)) return true;
      if (topic.title.toLowerCase().includes(q)) return true;
      if (topic.formulas?.some((f) => f.toLowerCase().includes(q))) return true;
      if (topic.details?.some((d) => d.toLowerCase().includes(q))) return true;
      if (topic.trap && topic.trap.toLowerCase().includes(q)) return true;
      if (topic.bilingualSummary && topic.bilingualSummary.toLowerCase().includes(q)) return true;
      if (topic.memoryTip && topic.memoryTip.toLowerCase().includes(q)) return true;
      if (topic.signalWords?.some((s) => s.toLowerCase().includes(q))) return true;
      if (topic.comparisonTable?.rows?.some((r) => r.some((cell) => String(cell).toLowerCase().includes(q)))) return true;
      return topic.examples?.some((ex) =>
        (ex.en || '').toLowerCase().includes(q) ||
        (ex.zh || '').toLowerCase().includes(q) ||
        (ex.pinyin || '').toLowerCase().includes(q) ||
        (ex.vi || '').toLowerCase().includes(q)
      );
    });
  }, [pages, searchQuery]);

  // Group domains logically into 4 progressive tiers for TOC
  const domainsByTier = useMemo(() => {
    const tiers = ['basic', 'core', 'advanced', 'master'];
    return tiers
      .map((t) => ({
        tier: t,
        meta: TIER_SECTION_LABELS[t],
        items: domains.filter((d) => d.tier === t)
      }))
      .filter((grp) => grp.items.length > 0);
  }, [domains]);

  // Helper to get first page number of a domain
  const domainStartPageMap = useMemo(() => {
    const map = {};
    for (const p of pages) {
      if (!map[p.domain.id]) map[p.domain.id] = p.pageNumber;
    }
    return map;
  }, [pages]);

  const activeSpread = currentPageIndex > 0 ? pages[currentPageIndex - 1] : null;

  const speakViSection = useCallback((rawText) => {
    const clean = cleanTheoryTextForVietnameseTts(rawText);
    if (!clean) return;
    setLectureState({ active: false, stepIdx: -1, total: 0, label: '' });
    speakVietnameseDetailed(clean, { slow: slowSpeech, delayMs: 0 });
  }, [slowSpeech]);

  const handleToggleFullLecture = useCallback(() => {
    if (lectureState.active) {
      stopSpeaking();
      setLectureState({ active: false, stepIdx: -1, total: 0, label: '' });
      return;
    }
    if (!activeSpread) return;
    const turns = buildSuperDetailedTheoryLecture(activeSpread.topic, activeSpread.domain, lang, {
      includeQuickAnswer: showQuickAnswer,
      slow: slowSpeech
    });
    if (turns.length === 0) return;
    setLectureState({ active: true, stepIdx: 0, total: turns.length, label: turns[0].label });
    speakSpeakerSequence(turns, {
      gapMs: 360,
      onStep: (idx, turn) => {
        if (idx >= 0 && turn) {
          setLectureState({ active: true, stepIdx: idx, total: turns.length, label: turn.label });
        }
      },
      onEnd: () => {
        setLectureState({ active: false, stepIdx: -1, total: 0, label: '' });
      }
    });
  }, [lectureState.active, activeSpread, lang, showQuickAnswer, slowSpeech]);
  const masteredCount = useMemo(
    () => pages.filter((p) => masteredTopics.has(p.topic.id)).length,
    [pages, masteredTopics]
  );
  const progressPct = totalTopicPages > 0 ? Math.round((masteredCount / totalTopicPages) * 100) : 0;

  return (
    <div className="space-y-4">
      {/* Top Book Control & Search Bar */}
      <div className="rounded-3xl border border-white/10 bg-slate-900/90 p-3 sm:p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              lang === 'zh'
                ? 'Tra nhanh trong sách: 把, 被, 了, 的地得, bổ ngữ, ly hợp, 书面语...'
                : 'Tra nhanh trong sách: đảo ngữ, OSASCOMP, 12 thì, bị động, must have, tag...'
            }
            className="w-full pl-10 pr-4 py-2 rounded-2xl bg-slate-950 border border-white/15 text-xs sm:text-sm text-white focus:outline-none focus:border-cyan-400"
          />
        </div>

        <div className="flex items-center justify-between md:justify-end gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => goToPage(0, 'prev')}
            className={`px-3 py-2 rounded-xl text-xs font-black border cursor-pointer flex items-center gap-1.5 transition ${
              currentPageIndex === 0
                ? 'bg-amber-400/20 border-amber-400 text-amber-200'
                : 'bg-slate-950 border-white/15 text-slate-200 hover:border-amber-400/50'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            <span>Mục Lục Sách</span>
          </button>

          {bookmarkPage > 0 && bookmarkPage !== currentPageIndex && (
            <button
              type="button"
              onClick={() => goToPage(bookmarkPage)}
              className="px-3 py-2 rounded-xl text-xs font-black bg-pink-500/20 border border-pink-400/50 text-pink-200 hover:bg-pink-500/35 cursor-pointer flex items-center gap-1.5"
            >
              <Bookmark className="w-3.5 h-3.5 fill-current" />
              <span>Trang Đánh Dấu ({bookmarkPage})</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setSoundOnFlip((v) => !v)}
            className="px-2.5 py-2 rounded-xl text-[11px] font-bold bg-slate-950 border border-white/10 text-slate-300 cursor-pointer"
            title="Bật/Tắt tiếng lật trang"
          >
            {soundOnFlip ? '🔈 Tiếng Lật Trang' : '🔇 Tắt Tiếng Lật'}
          </button>
        </div>
      </div>

      {/* Quick Search Results Strip when searching */}
      {searchQuery.trim() && (
        <div className="rounded-2xl border border-cyan-400/35 bg-slate-900/95 p-3 space-y-2">
          <div className="text-xs font-black text-cyan-300">
            🔍 Tìm thấy {searchResults.length} trang khớp "{searchQuery}" — Bấm để lật thẳng tới trang đó:
          </div>
          {searchResults.length === 0 ? (
            <div className="text-xs text-slate-400">Thử từ khóa khác ngắn gọn hơn.</div>
          ) : (
            <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto custom-scrollbar">
              {searchResults.map((res) => (
                <button
                  key={res.topic.id}
                  type="button"
                  onClick={() => {
                    goToPage(res.pageNumber);
                    setSearchQuery('');
                  }}
                  className="px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-cyan-500/20 border border-white/15 hover:border-cyan-400 text-xs font-bold text-slate-200 cursor-pointer transition text-left"
                >
                  <span className="text-amber-300 font-mono-code mr-1.5">Tr.{res.pageNumber}</span>
                  <span>{res.topic.title}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ═══════════ INTERACTIVE 3D TWO-PAGE OPEN BOOK SPREAD ═══════════ */}
      <div
        className="book-perspective relative"
        onTouchStart={(e) => {
          touchStartXRef.current = e.touches?.[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          if (touchStartXRef.current === null) return;
          const endX = e.changedTouches?.[0]?.clientX ?? touchStartXRef.current;
          const diff = touchStartXRef.current - endX;
          touchStartXRef.current = null;
          if (Math.abs(diff) > 55) {
            if (diff > 0 && currentPageIndex < totalTopicPages) goToPage(currentPageIndex + 1, 'next');
            else if (diff < 0 && currentPageIndex > 0) goToPage(currentPageIndex - 1, 'prev');
          }
        }}
      >
        {/* Outer Hardcover Leather-style Frame */}
        <div className="rounded-[28px] p-1.5 sm:p-2.5 bg-gradient-to-br from-amber-500/35 via-slate-800 to-indigo-500/35 shadow-[0_24px_70px_rgba(0,0,0,0.65)] border border-white/15">
          <div
            key={flipAnimKey}
            className={`relative rounded-[22px] bg-[#0b1120] border border-white/10 overflow-hidden ${
              flipAnimKey > 0 ? (flipDirection === 'next' ? 'animate-book-next' : 'animate-book-prev') : ''
            }`}
          >
            {/* Central 3D Book Spine Shadow (Desktop 2-page view) */}
            <div className="hidden lg:block pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-10 book-spine-gutter z-20" />
            <div className="hidden lg:block pointer-events-none absolute inset-y-4 left-1/2 -translate-x-1/2 w-[1px] bg-white/15 z-20" />

            {/* ── PAGE 0: BOOK COVER & LOGICAL TABLE OF CONTENTS ── */}
            {currentPageIndex === 0 && (
              <div className="grid grid-cols-1 lg:grid-cols-2 min-h-[540px]">
                {/* Left Cover Page */}
                <div className="p-6 sm:p-8 lg:p-10 flex flex-col justify-between bg-gradient-to-br from-slate-900 via-[#101933] to-slate-950 border-b lg:border-b-0 lg:border-r border-white/10 relative">
                  <div className="space-y-4">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/40 text-amber-300 text-[11px] font-black uppercase tracking-wider">
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>{bookBadge}</span>
                    </div>

                    <h2 className={`text-2xl sm:text-3xl lg:text-4xl font-black font-heading leading-tight bg-gradient-to-r ${accentGradient} bg-clip-text text-transparent`}>
                      {bookTitle}
                    </h2>

                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      {bookSubtitle}
                    </p>

                    {/* Logic Study Method Card */}
                    <div className="rounded-2xl bg-slate-950/80 border border-white/10 p-4 space-y-2">
                      <div className="text-xs font-black text-cyan-300">🧭 Lộ Trình Đọc Sách Khoa Học 4 Tầng:</div>
                      <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-300">
                        <div className="p-2 rounded-xl bg-white/[0.03] border border-white/5">
                          <span className="font-black text-emerald-300">1. Trang Trái:</span> Công thức &amp; Bản chất quy tắc
                        </div>
                        <div className="p-2 rounded-xl bg-white/[0.03] border border-white/5">
                          <span className="font-black text-amber-300">2. Trang Phải:</span> Nghe ví dụ chuẩn &amp; Bẫy thi
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Reading Progress + Start Reading CTA */}
                  <div className="space-y-4 pt-6">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-black">
                        <span className="text-slate-300">Tiến độ chinh phục sách</span>
                        <span className="text-emerald-300">{masteredCount}/{totalTopicPages} trang ({progressPct}%)</span>
                      </div>
                      <div className="w-full h-2.5 rounded-full bg-slate-950 border border-white/10 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-emerald-400 to-cyan-400 transition-all duration-500"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        onClick={() => goToPage(1, 'next')}
                        className="flex-1 min-w-[180px] py-3.5 px-5 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-400 to-pink-500 text-slate-950 font-black text-sm shadow-xl hover:scale-[1.02] active:scale-95 transition cursor-pointer flex items-center justify-center gap-2"
                      >
                        <BookOpen className="w-4 h-4" />
                        <span>Mở Sách Đọc Trang 1 →</span>
                      </button>

                      {bookmarkPage > 0 && (
                        <button
                          type="button"
                          onClick={() => goToPage(bookmarkPage, 'next')}
                          className="py-3.5 px-4 rounded-2xl bg-pink-500/20 hover:bg-pink-500/35 border border-pink-400/50 text-pink-200 font-black text-xs cursor-pointer flex items-center gap-1.5"
                        >
                          <Bookmark className="w-4 h-4 fill-current" />
                          <span>Đọc Tiếp Tr.{bookmarkPage}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right TOC Page */}
                <div className="p-5 sm:p-7 lg:p-8 bg-[#090e1a] space-y-4 max-h-[640px] overflow-y-auto custom-scrollbar">
                  <div className="flex items-center justify-between pb-2 border-b border-white/10">
                    <h3 className="text-sm sm:text-base font-black text-white flex items-center gap-2">
                      <span>📑</span>
                      <span>Mục Lục Logic ({domains.length} Chương • {totalTopicPages} Trang)</span>
                    </h3>
                    <span className="text-[11px] font-bold text-slate-400">Bấm mục bất kỳ để mở trang</span>
                  </div>

                  <div className="space-y-4">
                    {domainsByTier.map((grp) => (
                      <div key={grp.tier} className="space-y-2">
                        <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black border ${grp.meta.cls}`}>
                          <span>{grp.meta.icon}</span>
                          <span>{grp.meta.title}</span>
                        </div>

                        <div className="space-y-2">
                          {grp.items.map((domain) => {
                            const startPg = domainStartPageMap[domain.id] || 1;
                            const domainMastered = domain.topics.filter((t) => masteredTopics.has(t.id)).length;
                            return (
                              <div
                                key={domain.id}
                                className="rounded-2xl bg-slate-900/80 border border-white/10 p-3 space-y-2 hover:border-cyan-400/35 transition"
                              >
                                <button
                                  type="button"
                                  onClick={() => goToPage(startPg, 'next')}
                                  className="w-full flex items-center justify-between gap-2 text-left cursor-pointer group"
                                >
                                  <div className="flex items-center gap-2 min-w-0">
                                    <span className="text-lg shrink-0">{domain.icon}</span>
                                    <span className="text-xs sm:text-sm font-black text-white group-hover:text-cyan-300 transition truncate">
                                      Chương {domain.order}: {domain.title}
                                    </span>
                                  </div>
                                  <span className="text-[10px] font-mono-code text-emerald-300 shrink-0">
                                    {domainMastered}/{domain.topics.length} ✓
                                  </span>
                                </button>

                                <div className="flex flex-wrap gap-1.5 pl-6">
                                  {domain.topics.map((t) => {
                                    const pObj = pages.find((x) => x.topic.id === t.id);
                                    const pg = pObj?.pageNumber || 1;
                                    const isDone = masteredTopics.has(t.id);
                                    return (
                                      <button
                                        key={t.id}
                                        type="button"
                                        onClick={() => goToPage(pg, 'next')}
                                        className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border transition cursor-pointer flex items-center gap-1 ${
                                          isDone
                                            ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
                                            : 'bg-slate-950/90 border-white/10 text-slate-300 hover:border-cyan-400 hover:text-white'
                                        }`}
                                      >
                                        <span className="text-amber-300 font-mono-code">Tr.{pg}</span>
                                        <span className="truncate max-w-[190px]">{t.title}</span>
                                        {isDone && <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ── PAGES 1..N: TWO-PAGE OPEN STUDY SPREAD ── */}
            {activeSpread && (
              <div className="grid grid-cols-1 lg:grid-cols-2 min-h-[540px]">
                {/* LEFT PAGE: Core Formulas & Deep Logical Explanations */}
                <div className="p-5 sm:p-7 lg:p-8 bg-gradient-to-br from-[#0e1528] to-[#0a101f] border-b lg:border-b-0 lg:border-r border-white/10 flex flex-col justify-between space-y-5">
                  <div className="space-y-4">
                    {/* Top Running Header */}
                    <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/10 text-[11px] font-bold text-slate-400">
                      <span className="truncate text-cyan-300">
                        {activeSpread.domain.icon} Chương {activeSpread.domain.order}: {activeSpread.domain.title}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-400/40 text-indigo-200 text-[10px] font-black shrink-0">
                        {activeSpread.topic.level}
                      </span>
                    </div>

                    {/* Topic Heading + Full Vietnamese Lecture Button */}
                    <div className="space-y-2.5">
                      <h2 className="text-lg sm:text-xl font-black text-white leading-snug">
                        {activeSpread.topic.title}
                      </h2>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={handleToggleFullLecture}
                          className={`px-3.5 py-2 rounded-2xl text-xs font-black border cursor-pointer inline-flex items-center gap-1.5 transition shadow-md ${
                            lectureState.active
                              ? 'bg-rose-500/25 border-rose-400 text-rose-200 hover:bg-rose-500/35'
                              : 'bg-gradient-to-r from-emerald-500/25 via-cyan-500/20 to-indigo-500/25 border-emerald-400/50 text-emerald-100 hover:border-emerald-300'
                          }`}
                        >
                          {lectureState.active ? <Square className="w-3.5 h-3.5 fill-current" /> : <Mic className="w-3.5 h-3.5" />}
                          <span>
                            {lectureState.active
                              ? '⏹️ Dừng Giảng Tiếng Việt'
                              : '🎙️ Giảng Tiếng Việt Siêu Chi Tiết (Trọn Trang)'}
                          </span>
                        </button>
                        {lectureState.active && (
                          <span className="px-2.5 py-1 rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-[11px] font-bold text-emerald-200">
                            🔊 Phần {lectureState.stepIdx + 1}/{lectureState.total}: {lectureState.label}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Bilingual Summary */}
                    {activeSpread.topic.bilingualSummary && (
                      <div className="px-3.5 py-2.5 rounded-2xl bg-indigo-500/10 border border-indigo-400/30 text-[11px] sm:text-xs text-indigo-100 leading-relaxed font-semibold flex items-start justify-between gap-2">
                        <span>{activeSpread.topic.bilingualSummary}</span>
                        <button
                          type="button"
                          onClick={() => speakViSection(extractVietnameseSummary(activeSpread.topic.bilingualSummary))}
                          className="px-2 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/40 text-emerald-200 text-[10px] font-black shrink-0 cursor-pointer inline-flex items-center gap-1"
                          title="Nghe tóm tắt tiếng Việt"
                        >
                          <Volume2 className="w-3 h-3" />
                          <span>🇻🇳</span>
                        </button>
                      </div>
                    )}

                    {/* Signal Words Chips */}
                    {Array.isArray(activeSpread.topic.signalWords) && activeSpread.topic.signalWords.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 items-center">
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 mr-1">
                          🔑 Từ khóa:
                        </span>
                        {activeSpread.topic.signalWords.map((sw, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded-lg bg-slate-950 border border-white/10 text-[10px] font-mono-code text-cyan-200"
                          >
                            {sw}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Formula Box */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="text-xs font-black uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                          <span>📐</span>
                          <span>Công Thức &amp; Quy Tắc Vàng</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => speakViSection(activeSpread.topic.formulas.join('. '))}
                          className="px-2 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/30 border border-emerald-400/35 text-emerald-200 text-[10px] font-black cursor-pointer inline-flex items-center gap-1"
                        >
                          <Volume2 className="w-3 h-3" />
                          <span>🇻🇳 Nghe công thức</span>
                        </button>
                      </div>
                      <div className="space-y-1.5">
                        {activeSpread.topic.formulas.map((f, idx) => (
                          <div
                            key={idx}
                            className="px-3.5 py-2.5 rounded-2xl bg-slate-950/90 border border-amber-400/30 text-xs sm:text-sm font-bold text-amber-100 leading-relaxed"
                          >
                            {f}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Numbered Logical Explanations */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="text-xs font-black uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
                          <span>🧠</span>
                          <span>Giải Thích Logic Từng Bước</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => speakViSection(activeSpread.topic.details.join('. '))}
                          className="px-2 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/30 border border-emerald-400/35 text-emerald-200 text-[10px] font-black cursor-pointer inline-flex items-center gap-1"
                        >
                          <Volume2 className="w-3 h-3" />
                          <span>🇻🇳 Nghe giải thích</span>
                        </button>
                      </div>
                      <ol className="space-y-2">
                        {activeSpread.topic.details.map((dt, idx) => (
                          <li key={idx} className="text-xs sm:text-sm text-slate-200 leading-relaxed flex items-start gap-2.5">
                            <span className="w-5 h-5 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 text-[10px] font-black flex items-center justify-center shrink-0 mt-0.5">
                              {idx + 1}
                            </span>
                            <span>{dt}</span>
                          </li>
                        ))}
                      </ol>
                    </div>

                    {/* Comparison Matrix Table */}
                    {activeSpread.topic.comparisonTable?.headers?.length > 0 && (
                      <div className="space-y-1.5 pt-1">
                        <div className="text-[11px] font-black uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
                          <span>📊</span>
                          <span>{activeSpread.topic.comparisonTable.title || 'Bảng So Sánh Đối Chiếu'}</span>
                        </div>
                        <div className="overflow-x-auto rounded-2xl border border-purple-400/25 bg-slate-950/90">
                          <table className="w-full text-left border-collapse text-[11px] sm:text-xs">
                            <thead className="bg-purple-500/15 text-purple-200 font-black">
                              <tr>
                                {activeSpread.topic.comparisonTable.headers.map((h, i) => (
                                  <th key={i} className="px-2.5 py-2 whitespace-nowrap">{h}</th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5 text-slate-200">
                              {activeSpread.topic.comparisonTable.rows.map((row, rIdx) => (
                                <tr key={rIdx} className="hover:bg-white/[0.03]">
                                  {row.map((cell, cIdx) => (
                                    <td key={cIdx} className={`px-2.5 py-1.5 align-top ${cIdx === 0 ? 'font-bold text-white' : ''}`}>
                                      {cell}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Left Page Footer (Page No & Prev Corner Click) */}
                  <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
                    <button
                      type="button"
                      onClick={() => goToPage(currentPageIndex - 1, 'prev')}
                      className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/10 text-slate-200 font-black flex items-center gap-1 cursor-pointer transition"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>{currentPageIndex === 1 ? 'Mục Lục' : 'Trang Trước'}</span>
                    </button>
                    <span className="font-mono-code text-[11px]">Trang {activeSpread.pageNumber}A</span>
                  </div>
                </div>

                {/* RIGHT PAGE: Spoken Examples, Common Traps, Bookmark & Next Page */}
                <div className="p-5 sm:p-7 lg:p-8 bg-gradient-to-bl from-[#0e1528] to-[#080d1a] flex flex-col justify-between space-y-5">
                  <div className="space-y-4">
                    {/* Right Top Actions: Bookmark & Mastered */}
                    <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/10">
                      <button
                        type="button"
                        onClick={() => toggleBookmark(activeSpread.pageNumber)}
                        className={`px-2.5 py-1 rounded-xl text-[11px] font-black border cursor-pointer flex items-center gap-1 transition ${
                          bookmarkPage === activeSpread.pageNumber
                            ? 'bg-pink-500/25 border-pink-400 text-pink-200'
                            : 'bg-slate-900 border-white/10 text-slate-300 hover:border-pink-400/50'
                        }`}
                      >
                        <Bookmark className={`w-3.5 h-3.5 ${bookmarkPage === activeSpread.pageNumber ? 'fill-current' : ''}`} />
                        <span>{bookmarkPage === activeSpread.pageNumber ? 'Đã Kẹp Sách' : 'Kẹp Sách'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleMastered?.(activeSpread.topic.id, activeSpread.topic.title)}
                        className={`px-3 py-1 rounded-xl text-[11px] font-black border cursor-pointer flex items-center gap-1.5 transition ${
                          masteredTopics.has(activeSpread.topic.id)
                            ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                            : 'bg-slate-900 border-white/15 text-slate-200 hover:border-emerald-400/60'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{masteredTopics.has(activeSpread.topic.id) ? 'Đã Thuộc ✓' : 'Đánh Dấu Đã Hiểu (+2⭐)'}</span>
                      </button>
                    </div>

                    {/* Interactive Audio Examples */}
                    <div className="space-y-2.5">
                      <div className="text-xs font-black uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                        <span>🔊</span>
                        <span>Ví Dụ Thực Tế (Bấm Nghe Giọng Chuẩn)</span>
                      </div>
                      <div className="space-y-2.5">
                        {activeSpread.topic.examples.map((ex, idx) => (
                          <div
                            key={idx}
                            className="p-3.5 rounded-2xl bg-slate-950/85 border border-white/10 hover:border-cyan-400/35 transition space-y-2"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="space-y-0.5">
                                <div className="text-sm sm:text-base font-black text-white leading-snug">
                                  {ex.zh || ex.en}
                                </div>
                                {ex.pinyin && (
                                  <div className="space-y-0.5">
                                    <div className="text-xs font-mono-code text-cyan-300">{ex.pinyin}</div>
                                    <div className="text-[11px] font-bold text-pink-300">
                                      🗣️ Đọc Việt: {convertPinyinSentenceToVi(ex.pinyin, { hanziContext: ex.zh || '' })}
                                    </div>
                                  </div>
                                )}
                                <div className="text-xs text-slate-300">{ex.vi}</div>
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => onSpeakExample?.(ex)}
                                  className="px-3 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/45 text-cyan-200 text-xs font-black flex items-center gap-1 cursor-pointer"
                                >
                                  <Volume2 className="w-3.5 h-3.5" />
                                  <span>Nghe</span>
                                </button>
                                {ex.vi && (
                                  <button
                                    type="button"
                                    onClick={() => speakViSection(ex.vi)}
                                    className="px-2.5 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/40 text-emerald-200 text-xs font-black flex items-center gap-1 cursor-pointer"
                                    title="Nghe giải nghĩa Tiếng Việt"
                                  >
                                    <Volume2 className="w-3 h-3" />
                                    <span>🇻🇳</span>
                                  </button>
                                )}
                                {onSpeakDetailed && ex.zh && (
                                  <button
                                    type="button"
                                    onClick={() => onSpeakDetailed(ex)}
                                    className="px-2 py-1.5 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/35 border border-indigo-400/40 text-indigo-200 text-xs font-black cursor-pointer"
                                    title="Đọc chậm tách từng chữ"
                                  >
                                    <Sparkles className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Memory Tip Box */}
                    {activeSpread.topic.memoryTip && (
                      <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-400/35 text-xs sm:text-sm text-emerald-100 font-semibold leading-relaxed flex items-start justify-between gap-2">
                        <span>{activeSpread.topic.memoryTip}</span>
                        <button
                          type="button"
                          onClick={() => speakViSection(activeSpread.topic.memoryTip)}
                          className="px-2 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/40 text-emerald-200 text-[10px] font-black shrink-0 cursor-pointer"
                          title="Nghe mẹo ghi nhớ Tiếng Việt"
                        >
                          🇻🇳
                        </button>
                      </div>
                    )}

                    {/* Common Trap Alert */}
                    {activeSpread.topic.trap && (
                      <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-400/40 text-xs sm:text-sm text-rose-100 font-semibold leading-relaxed flex items-start justify-between gap-2">
                        <span>{activeSpread.topic.trap}</span>
                        <button
                          type="button"
                          onClick={() => speakViSection(activeSpread.topic.trap)}
                          className="px-2 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/40 text-rose-100 text-[10px] font-black shrink-0 cursor-pointer"
                          title="Nghe cảnh báo bẫy thi Tiếng Việt"
                        >
                          🇻🇳
                        </button>
                      </div>
                    )}

                    {/* Quick Self-Check Box */}
                    {activeSpread.topic.quickCheck && (
                      <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-400/35 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-black uppercase tracking-wider text-amber-300">
                            ⚡ Tự Kiểm Tra Nhanh
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              playClickSound();
                              setShowQuickAnswer((v) => !v);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-amber-400/20 hover:bg-amber-400/35 border border-amber-400/40 text-amber-200 text-[11px] font-black cursor-pointer"
                          >
                            {showQuickAnswer ? 'Ẩn Đáp Án' : 'Xem Đáp Án'}
                          </button>
                        </div>
                        <div className="text-xs sm:text-sm font-bold text-white leading-relaxed">
                          {activeSpread.topic.quickCheck.q}
                        </div>
                        {showQuickAnswer && (
                          <div className="pt-2 border-t border-amber-400/20 space-y-1 text-xs">
                            <div className="font-black text-emerald-300">✅ {activeSpread.topic.quickCheck.a}</div>
                            <div className="text-slate-300">{activeSpread.topic.quickCheck.explain}</div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Right Page Footer (Page No & Next Corner Click) */}
                  <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
                    <span className="font-mono-code text-[11px]">Trang {activeSpread.pageNumber}B / {totalTopicPages}</span>
                    {currentPageIndex < totalTopicPages ? (
                      <button
                        type="button"
                        onClick={() => goToPage(currentPageIndex + 1, 'next')}
                        className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 text-slate-950 font-black flex items-center gap-1 cursor-pointer shadow-lg hover:scale-[1.03] transition"
                      >
                        <span>Lật Trang Sau</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => goToPage(0, 'prev')}
                        className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-emerald-400 text-slate-950 font-black flex items-center gap-1 cursor-pointer shadow-lg"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Hết Sách! Về Mục Lục</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Book Scrubber & Quick Chapter Jump Strip */}
      <div className="rounded-3xl border border-white/10 bg-slate-900/85 p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-black text-slate-300">
            📖 {currentPageIndex === 0 ? 'Bìa Sách & Mục Lục' : `Đang đọc Trang ${currentPageIndex} / ${totalTopicPages} (Vuốt ngang hoặc phím ◀ ▶ để lật trang)`}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentPageIndex <= 0}
              onClick={() => goToPage(currentPageIndex - 1, 'prev')}
              className="px-2.5 py-1 rounded-lg bg-slate-950 border border-white/10 text-slate-200 disabled:opacity-35 cursor-pointer"
            >
              ◀ Trước
            </button>
            <input
              type="range"
              min={0}
              max={totalTopicPages}
              value={currentPageIndex}
              onChange={(e) => goToPage(Number(e.target.value))}
              className="w-28 sm:w-44 accent-cyan-400 cursor-pointer"
            />
            <button
              type="button"
              disabled={currentPageIndex >= totalTopicPages}
              onClick={() => goToPage(currentPageIndex + 1, 'next')}
              className="px-2.5 py-1 rounded-lg bg-slate-950 border border-white/10 text-slate-200 disabled:opacity-35 cursor-pointer"
            >
              Sau ▶
            </button>
          </div>
        </div>

        {/* Chapter Quick Bookmark Tabs (Evenly Divided Symmetric Grid) */}
        <div
          className={`grid gap-1.5 w-full ${
            domains.length === 14
              ? 'grid-cols-4 sm:grid-cols-7'
              : domains.length === 12
                ? 'grid-cols-4 sm:grid-cols-6'
                : 'grid-cols-5 sm:grid-cols-10'
          }`}
        >
          {domains.map((d) => {
            const startPg = domainStartPageMap[d.id] || 1;
            const isCurrentDomain = activeSpread?.domain.id === d.id;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => goToPage(startPg)}
                className={`w-full px-1.5 py-1.5 rounded-xl text-[11px] font-bold border cursor-pointer transition flex items-center justify-center gap-1 ${
                  isCurrentDomain
                    ? 'bg-cyan-500/25 border-cyan-400 text-white shadow'
                    : 'bg-slate-950/90 border-white/10 text-slate-300 hover:border-white/30'
                }`}
              >
                <span>{d.icon}</span>
                <span>Ch.{d.order}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
