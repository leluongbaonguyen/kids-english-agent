import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X, Volume2, Download, Star, Sparkles, Filter, Search, RotateCw, CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react';
import PaginationControl from './PaginationControl.jsx';
import VocabSmartIcon from './VocabSmartIcon.jsx';
import CopyVocabButton from './CopyVocabButton.jsx';
import FunnyExampleCard from './FunnyExampleCard.jsx';
import { VocabGridSkeleton } from './LoadingSkeleton.jsx';
import { getSuperDetailedVocabInfo } from '../constants/kidsVocabularyDatabase.js';
import { speakWord } from '../services/nativeSpeechEngine.js';

export default function VocabBookModal({
  isOpen,
  onClose,
  vocabList = [],
  voiceGender = 'female',
  masteredCards = [],
  addToast
}) {
  if (!isOpen) return null;

  const [activeStateFilter, setActiveStateFilter] = useState('all'); // all, mastered, weak, review, new
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(18);
  const contentRef = useRef(null);

  useEffect(() => {
    setIsLoading(true);
    setCurrentPage(1);
    const timer = setTimeout(() => setIsLoading(false), 250);
    return () => clearTimeout(timer);
  }, [activeStateFilter, searchQuery, isOpen]);

  // Scroll modal container to top when page changes
  useEffect(() => {
    if (contentRef.current) {
      try {
        contentRef.current.scrollTo({ top: 0, behavior: 'smooth' });
      } catch (e) {
        contentRef.current.scrollTop = 0;
      }
    }
  }, [currentPage]);

  const [vocabSpeed, setVocabSpeed] = useState(1.0);

  const playAudio = (text, slow = false, customRate = null) => {
    if (!text) return;
    speakWord(text, {
      slow,
      rate: customRate ?? undefined
    });
  };

  const filteredVocab = vocabList.filter((item) => {
    if (!item) return false;
    const matchesSearch = item.word?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.meaning?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const isMastered = masteredCards.includes(item.id || item.word);
    if (activeStateFilter === 'mastered') return matchesSearch && isMastered;
    if (activeStateFilter === 'weak') return matchesSearch && !isMastered;
    return matchesSearch;
  });

  const totalPages = Math.ceil(filteredVocab.length / pageSize) || 1;
  const paginatedVocab = filteredVocab.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return createPortal(
    <div className="fixed inset-0 z-[999999] flex items-center justify-center bg-slate-950/95 backdrop-blur-md p-2 sm:p-4 animate-fadeIn cursor-pointer" onClick={onClose}>
      <div className="relative w-full max-w-4xl max-h-[92dvh] flex flex-col overflow-hidden my-auto rounded-3xl border-2 border-indigo-500/50 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 text-white shadow-2xl cursor-default" onClick={(e) => e.stopPropagation()}>
        
        {/* PINNED HEADER */}
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-2.5 px-3.5 sm:px-6 py-3 bg-slate-950/90 border-b border-slate-800">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-2 rounded-2xl bg-emerald-600/20 border border-emerald-500/40 text-emerald-400 text-2xl shrink-0">
              <span className="vocab-emoji">📖</span>
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-xl font-black font-heading text-white truncate">
                SỔ TỪ VỰNG THÔNG MINH
              </h2>
              <p className="text-[11px] text-slate-300 truncate">Quản lý từ mới, từ đã nhớ, từ yếu</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <CopyVocabButton
              list={filteredVocab}
              label={`Chép (${filteredVocab.length})`}
              addToast={addToast}
              className="px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl sm:rounded-2xl bg-cyan-600/30 text-cyan-200 border border-cyan-500/50 hover:bg-cyan-600/50 text-xs font-black flex items-center gap-1 transition cursor-pointer"
              iconClassName="h-3.5 w-3.5"
            />
            <a
              href="/Kids_English_Vocabulary_Full_Database.xlsx"
              download="Kids_English_Vocabulary_Full_Database.xlsx"
              className="hidden sm:flex px-3 py-2 rounded-2xl bg-emerald-600/30 text-emerald-300 border border-emerald-500/50 hover:bg-emerald-600/50 text-xs font-black items-center gap-1.5 transition"
            >
              <Download className="h-4 w-4" />
              <span>Xuất Excel</span>
            </a>
            <button
              onClick={onClose}
              className="px-2.5 py-1.5 rounded-xl bg-rose-950 border border-rose-500/40 text-rose-200 hover:bg-rose-600 hover:text-white text-xs font-bold flex items-center gap-1 transition cursor-pointer"
            >
              <span>Đóng</span>
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div ref={contentRef} className="flex-1 overflow-y-auto custom-scrollbar p-3.5 sm:p-5 space-y-3.5">

        {/* SEARCH BAR, SPEED SELECTOR & MASTERY STATE FILTERS */}
        <div className="space-y-2.5">
          {/* Search Input */}
          <div className="relative w-full">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm kiếm từ vựng hoặc nghĩa tiếng Việt..."
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-700 bg-slate-950 text-xs text-white focus:border-emerald-400 focus:outline-none"
            />
          </div>

          {/* Speed Selector (Wrap-safe) */}
          <div className="flex flex-wrap items-center justify-between gap-1.5 bg-slate-950 p-1.5 rounded-2xl border border-slate-800">
            <span className="text-[11px] font-black text-amber-300 px-1.5">⚡ Tốc độ:</span>
            <div className="flex flex-wrap items-center gap-1">
            {[
              { rate: 0.5, label: '0.5x 🐢' },
              { rate: 0.75, label: '0.75x 🐢' },
              { rate: 1.0, label: '1.0x ⚡' },
              { rate: 1.25, label: '1.25x 🚀' },
              { rate: 1.5, label: '1.5x 🏎️' }
            ].map((sp) => (
              <button
                key={sp.rate}
                onClick={() => setVocabSpeed(sp.rate)}
                className={`px-2 py-1 rounded-xl text-[10px] font-black transition cursor-pointer ${
                  vocabSpeed === sp.rate
                    ? 'bg-amber-400 text-slate-950 shadow border border-amber-200'
                    : 'bg-slate-900 text-slate-400 hover:text-white'
                }`}
              >
                {sp.label}
              </button>
            ))}
            </div>
          </div>

          {/* Filter Pills (Even 3-Column Grid) */}
          <div className="grid grid-cols-3 gap-1.5 w-full">
            {[
              { id: 'all', label: '🌈 Tất Cả (' + vocabList.length + ')' },
              { id: 'mastered', label: '👑 Đã Thuộc (' + masteredCards.length + ')' },
              { id: 'weak', label: '⚠️ Cần Ôn' }
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setActiveStateFilter(f.id)}
                className={`w-full px-2 py-2 rounded-2xl text-[11px] sm:text-xs font-black transition cursor-pointer text-center truncate ${
                  activeStateFilter === f.id
                    ? 'bg-emerald-600 text-white shadow'
                    : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* VOCABULARY CARDS GRID */}
        {isLoading ? (
          <div className="my-2">
            <VocabGridSkeleton count={6} compact />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[46vh] overflow-y-auto custom-scrollbar p-1">
              {paginatedVocab.map((w) => {
                const isMastered = masteredCards.includes(w.id || w.word);

                return (
                  <div
                    key={w.id || w.word}
                    className="p-4 rounded-3xl border border-slate-800 bg-slate-900/90 space-y-2 hover:border-emerald-400 transition shadow min-w-0 overflow-hidden vocab-card-perf"
                  >
                    <div className="flex items-center justify-between">
                      <VocabSmartIcon item={w} className="w-10 h-10 text-3xl" />
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-black border ${
                        isMastered
                          ? 'bg-emerald-950 text-emerald-300 border-emerald-500/40'
                          : 'bg-amber-950 text-amber-300 border-amber-500/40'
                      }`}>
                        {isMastered ? '👑 Mastered' : '📖 Learning'}
                      </span>
                    </div>

                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 min-w-0">
                        <div className="text-lg font-black text-white font-heading safe-text-wrap min-w-0">{w.word}</div>
                        <div className="flex items-center gap-1 shrink-0">
                          <CopyVocabButton item={w} addToast={addToast} iconClassName="h-3.5 w-3.5" />
                          <CopyVocabButton
                            item={w}
                            mode="full"
                            label="Đầy đủ"
                            addToast={addToast}
                            className="px-2 py-1 rounded-xl bg-slate-800 hover:bg-cyan-600/30 border border-slate-700 hover:border-cyan-400/50 text-[10px] font-bold text-slate-300 hover:text-cyan-200 transition inline-flex items-center gap-1 cursor-pointer"
                            iconClassName="h-3 w-3"
                          />
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-mono-code text-cyan-300 font-bold">{w.ipa}</span>
                        {w.vietnamesePhonetic && (
                          <span className="text-[10px] font-bold text-pink-300 bg-pink-950/60 px-1.5 py-0.5 rounded border border-pink-500/30">
                            Đọc: "{w.vietnamesePhonetic}"
                          </span>
                        )}
                        {w.level && (
                          <span className="text-[10px] font-black text-amber-300 bg-amber-950/60 px-1.5 py-0.5 rounded border border-amber-500/30">
                            {w.level}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-amber-300 font-bold">"{w.meaning}"</div>
                      {w.example && (
                        <div className="text-[11px] text-slate-300 bg-slate-950/70 p-2 rounded-xl border border-slate-800 space-y-0.5">
                          <div className="font-semibold text-slate-200">"{w.example}"</div>
                          {w.exampleVi && <div className="text-slate-400 italic text-[10px]">({w.exampleVi})</div>}
                        </div>
                      )}
                      <FunnyExampleCard
                        item={w}
                        info={getSuperDetailedVocabInfo(w)}
                        compact
                        addToast={addToast}
                      />
                    </div>

                    <div className="pt-2 border-t border-slate-800/80 flex justify-between gap-1.5">
                      <button
                        onClick={() => playAudio(w.word, false)}
                        className="flex-1 py-1.5 px-2 rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white border-t-white/30 border-blue-400/40 text-[10px] font-black flex items-center justify-center gap-1 shadow-[0_3px_12px_rgba(37,99,235,0.35)] active:scale-95 transition-all cursor-pointer"
                        title="Nghe chuẩn bản ngữ"
                      >
                        <Volume2 className="h-3 w-3 shrink-0" />
                        <span className="truncate">Chuẩn ({vocabSpeed}x)</span>
                      </button>

                      <button
                        onClick={() => playAudio(w.word, true, 0.5)}
                        className="flex-1 py-1.5 px-2 rounded-full bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-white border-t-white/30 border-amber-400/40 text-[10px] font-black flex items-center justify-center gap-1 shadow-[0_3px_12px_rgba(245,158,11,0.35)] active:scale-95 transition-all cursor-pointer"
                        title="Nghe siêu chậm 0.5x"
                      >
                        <span className="animate-turtle-bob shrink-0 text-xs">🐢</span>
                        <span className="truncate">Chậm 0.5x</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* PAGINATION CONTROL */}
            <PaginationControl
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={filteredVocab.length}
              pageSize={pageSize}
              onPageChange={(pg) => setCurrentPage(pg)}
              onPageSizeChange={(sz) => {
                setPageSize(sz);
                setCurrentPage(1);
              }}
              pageSizeOptions={[12, 18, 36, 72]}
              itemLabel="từ vựng"
            />
          </>
        )}
        </div>
      </div>
    </div>,
    document.body
  );
}
