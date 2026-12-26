import React, { useState, useMemo, useCallback, useEffect } from 'react';
import {
  Volume2,
  CheckCircle2,
  Search,
  Sparkles,
  RotateCw,
  Headphones,
  MessageSquareText
} from 'lucide-react';
import {
  ENGLISH_CONNECTED_SPEECH_CATEGORIES,
  CHINESE_CONNECTED_SPEECH_CATEGORIES,
  CONNECTED_SPEECH_DIALOGUES,
  CONNECTED_SPEECH_QUIZ_BANK,
  CONNECTED_SPEECH_STATS
} from '../data/connectedSpeechDatabase.js';
import {
  speakEnglishInstant,
  speakChineseWord,
  speakVietnameseDetailed,
  stopSpeaking
} from '../services/nativeSpeechEngine.js';
import { awardLearningStars } from '../services/learningProgressHub.js';
import { recordDetailedMistake } from '../services/mistakeNotebookService.js';
import { playClickSound, playMatchSound, playMismatchSound } from '../utils/gameAudio.js';

const STORAGE_MASTERED_KEY = 'kids_connected_speech_mastered_v104';

const KIND_FILTERS = [
  { id: 'all', label: '🌐 Tất Cả Quy Tắc' },
  { id: 'linking', label: '🔗 Nối Âm / Nối Từ' },
  { id: 'dropping', label: '👻 Nuốt Âm / Nhi Hóa' },
  { id: 'assimilation', label: '🔥 Đồng Hóa / Biến Điệu' },
  { id: 'reduction', label: '💨 Rút Gọn / Hợp Âm' },
  { id: 'ellipsis', label: '✂️ Bỏ Từ Giao Tiếp' }
];

function MarkedBreakdownChips({ parts = [] }) {
  if (!Array.isArray(parts) || parts.length === 0) return null;
  return (
    <div className="flex flex-wrap items-center gap-1 pt-0.5">
      {parts.map((part, idx) => {
        if (part.role === 'drop') {
          return (
            <span
              key={idx}
              className="px-1.5 py-0.5 rounded-md bg-rose-500/20 border border-rose-400/50 text-rose-200 line-through decoration-rose-300 text-[11px] font-bold"
              title="Phần bị nuốt âm hoặc lược bỏ khi nói tự nhiên"
            >
              {part.text}
            </span>
          );
        }
        if (part.role === 'link') {
          return (
            <span
              key={idx}
              className="px-1.5 py-0.5 rounded-md bg-cyan-500/22 border border-cyan-300/55 text-cyan-100 text-[11px] font-bold"
              title="Điểm nối âm liên kết giữa 2 từ"
            >
              {part.text}
            </span>
          );
        }
        if (part.role === 'insert') {
          return (
            <span
              key={idx}
              className="px-1.5 py-0.5 rounded-md bg-sky-500/22 border border-sky-300/55 text-sky-100 text-[11px] font-bold"
              title="Bán âm cầu nối (/w/, /j/) tự động chèn giữa 2 nguyên âm"
            >
              {part.text}
            </span>
          );
        }
        if (part.role === 'blend') {
          return (
            <span
              key={idx}
              className="px-1.5 py-0.5 rounded-md bg-amber-500/22 border border-amber-300/55 text-amber-100 text-[11px] font-bold"
              title="Âm đồng hóa / biến điệu / rút gọn bản xứ"
            >
              {part.text}
            </span>
          );
        }
        return (
          <span key={idx} className="text-[11.5px] font-semibold text-slate-200">
            {part.text}
          </span>
        );
      })}
    </div>
  );
}

export default function ConnectedSpeechMasterStudio({
  initialLang = 'en',
  addToast,
  onNavigateTab
}) {
  const [viewMode, setViewMode] = useState(() => {
    try {
      const saved = sessionStorage.getItem('kids_connected_speech_lang');
      if (saved) {
        sessionStorage.removeItem('kids_connected_speech_lang');
        if (['en', 'zh', 'dialogues', 'quiz'].includes(saved)) return saved;
      }
    } catch {}
    return initialLang === 'zh' ? 'zh' : 'en';
  });

  const [selectedEnCatId, setSelectedEnCatId] = useState(ENGLISH_CONNECTED_SPEECH_CATEGORIES[0].id);
  const [selectedZhCatId, setSelectedZhCatId] = useState(CHINESE_CONNECTED_SPEECH_CATEGORIES[0].id);
  const [kindFilter, setKindFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [dlgLangFilter, setDlgLangFilter] = useState('all');

  // Quiz state
  const [quizLangFilter, setQuizLangFilter] = useState('all');
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizSelected, setQuizSelected] = useState(null);
  const [quizStats, setQuizStats] = useState({ correct: 0, total: 0 });

  const [masteredIds, setMasteredIds] = useState(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_MASTERED_KEY) || '[]');
      return new Set(Array.isArray(parsed) ? parsed : []);
    } catch {
      return new Set();
    }
  });

  useEffect(() => () => stopSpeaking(), []);

  const totalPracticeItems = CONNECTED_SPEECH_STATS.enItems + CONNECTED_SPEECH_STATS.zhItems;

  const toggleMastered = useCallback(
    (itemId, label) => {
      setMasteredIds((prev) => {
        const next = new Set(prev);
        if (next.has(itemId)) {
          next.delete(itemId);
        } else {
          next.add(itemId);
          playMatchSound();
          awardLearningStars(1, 'connected_speech', `Nắm vững mẫu nối/bỏ từ: ${label}`);
          addToast?.(`⭐ +1 Sao! Đã luyện xong mẫu "${label}"`, 'success');
        }
        try {
          localStorage.setItem(STORAGE_MASTERED_KEY, JSON.stringify([...next]));
        } catch {}
        return next;
      });
    },
    [addToast]
  );

  const playPhrase = useCallback((lang, text, slow = false) => {
    if (!text) return;
    stopSpeaking();
    if (lang === 'zh') {
      speakChineseWord(text, '', { slow, zhMode: 'natural', delayMs: 0 });
    } else {
      speakEnglishInstant(text, { slow, delayMs: 0 });
    }
  }, []);

  const playViRuleExplain = useCallback((cat) => {
    if (!cat) return;
    stopSpeaking();
    const script = `${cat.title}. ${cat.mechanism} Quy tắc vàng: ${cat.goldenRule}`;
    speakVietnameseDetailed(script, { slow: false, delayMs: 0 });
  }, []);

  const activeCategories = viewMode === 'zh' ? CHINESE_CONNECTED_SPEECH_CATEGORIES : ENGLISH_CONNECTED_SPEECH_CATEGORIES;
  const filteredCategories = useMemo(() => {
    if (kindFilter === 'all') return activeCategories;
    return activeCategories.filter((c) => c.kind === kindFilter);
  }, [activeCategories, kindFilter]);

  const activeCategory = useMemo(() => {
    const selectedId = viewMode === 'zh' ? selectedZhCatId : selectedEnCatId;
    return (
      filteredCategories.find((c) => c.id === selectedId) ||
      filteredCategories[0] ||
      activeCategories[0]
    );
  }, [viewMode, selectedEnCatId, selectedZhCatId, filteredCategories, activeCategories]);

  const visibleItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return activeCategory?.items || [];
    // Search across ALL categories of the active language when user types a query!
    const allInLang = activeCategories.flatMap((cat) =>
      cat.items.map((it) => ({ ...it, _catTitle: cat.title, _catIcon: cat.icon }))
    );
    return allInLang.filter(
      (it) =>
        it.written.toLowerCase().includes(q) ||
        it.spoken.toLowerCase().includes(q) ||
        it.ipa.toLowerCase().includes(q) ||
        it.viRead.toLowerCase().includes(q) ||
        it.meaning.toLowerCase().includes(q) ||
        it.explain.toLowerCase().includes(q) ||
        it._catTitle.toLowerCase().includes(q)
    );
  }, [searchQuery, activeCategory, activeCategories]);

  const visibleDialogues = useMemo(() => {
    if (dlgLangFilter === 'all') return CONNECTED_SPEECH_DIALOGUES;
    return CONNECTED_SPEECH_DIALOGUES.filter((d) => d.lang === dlgLangFilter);
  }, [dlgLangFilter]);

  const activeQuizPool = useMemo(() => {
    if (quizLangFilter === 'all') return CONNECTED_SPEECH_QUIZ_BANK;
    return CONNECTED_SPEECH_QUIZ_BANK.filter((q) => q.lang === quizLangFilter);
  }, [quizLangFilter]);

  const currentQuiz = activeQuizPool[quizIdx % Math.max(1, activeQuizPool.length)];

  const handleSelectQuiz = (opt) => {
    if (quizSelected !== null || !currentQuiz) return;
    setQuizSelected(opt);
    const isCorrect = opt === currentQuiz.answer;
    setQuizStats((s) => ({
      correct: s.correct + (isCorrect ? 1 : 0),
      total: s.total + 1
    }));
    if (isCorrect) {
      playMatchSound();
      awardLearningStars(3, 'connected_speech_quiz', `Giải mã nối/bỏ từ (${currentQuiz.type})`);
      addToast?.('🎉 Chuẩn bản xứ! +3 ⭐', 'success');
    } else {
      playMismatchSound();
      try {
        recordDetailedMistake({
          exercise: {
            uid: `connected_speech:${currentQuiz.id}`,
            mode: 'connected_speech',
            lang: currentQuiz.lang,
            level: currentQuiz.level,
            term: currentQuiz.answer,
            meaning: currentQuiz.explain,
            prompt: currentQuiz.prompt,
            subPrompt: `Kỹ thuật: ${currentQuiz.type}`,
            sentence: currentQuiz.audioText,
            sentenceVi: currentQuiz.explain,
            explanation: currentQuiz.explain,
            answerDisplay: currentQuiz.answer,
            options: currentQuiz.options.map((lbl, oi) => ({
              id: `cs_${oi}`,
              label: lbl,
              isCorrect: lbl === currentQuiz.answer
            }))
          },
          chosenAnswer: opt,
          elapsedSec: 0,
          source: 'connected_speech',
          sourceLabel: '🔗 Nối Từ & Bỏ Từ Giao Tiếp'
        });
      } catch {}
    }
    if (currentQuiz.audioText) {
      playPhrase(currentQuiz.lang, currentQuiz.audioText, false);
    }
  };

  return (
    <div data-connected-speech-studio="true" className="w-full space-y-4 sm:space-y-5 animate-fadeIn">
      {/* Studio Hero Header */}
      <div className="rounded-3xl border border-pink-400/35 bg-gradient-to-br from-slate-900/95 via-indigo-950/90 to-slate-950/95 p-4 sm:p-5 space-y-4 shadow-xl">
        <div className="flex flex-col items-center text-center gap-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-pink-500/15 border border-pink-400/40 text-pink-200 text-[11px] font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span>Bí Quyết Nghe Hiểu &amp; Nói Tự Nhiên Như Người Bản Xứ</span>
          </div>
          <h2 className="text-lg sm:text-2xl font-black font-heading text-white text-balance">
            NỐI TỪ • NUỐT ÂM • ĐỒNG HÓA &amp; BỎ TỪ TRONG GIAO TIẾP (ANH ↔ TRUNG)
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-3xl text-pretty">
            Tổng hợp siêu chi tiết <strong className="text-cyan-300">{CONNECTED_SPEECH_STATS.enItems} mẫu Tiếng Anh</strong> (8 quy tắc C+V, V+V, C+C, Elision, Assimilation, Flap T, Weak Forms, Bỏ Từ Ellipsis) và{' '}
            <strong className="text-amber-300">{CONNECTED_SPEECH_STATS.zhItems} mẫu Tiếng Trung</strong> (5 quy tắc Nối 啊, Biến điệu liên hoàn, Hợp âm 甭/别/啥, Nhi hóa, Bỏ Từ 口语省略) — bấm nghe so sánh <strong>🐢 Chậm</strong> vs <strong>⚡ Bản xứ</strong> trực tiếp từng câu!
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            <span className="px-2.5 py-1 rounded-full bg-cyan-500/15 border border-cyan-300/40 text-cyan-200 text-[11px] font-bold">
              🔗 Nối âm
            </span>
            <span className="px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-300/40 text-amber-200 text-[11px] font-bold">
              🔥 Đồng hóa / Rút gọn
            </span>
            <span className="px-2.5 py-1 rounded-full bg-rose-500/15 border border-rose-400/45 text-rose-200 text-[11px] font-bold line-through">
              ✂️ Nuốt âm / Bỏ từ
            </span>
            <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/45 text-emerald-200 text-[11px] font-bold">
              ✅ Đã luyện: {masteredIds.size}/{totalPracticeItems}
            </span>
          </div>
        </div>

        {/* Strictly Even 4-Tab Mode Switcher (2x2 mobile / 4x1 desktop) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 pt-2 border-t border-white/10">
          {[
            {
              id: 'en',
              icon: '🇬🇧',
              title: `Tiếng Anh (${CONNECTED_SPEECH_STATS.enItems} mẫu)`,
              sub: '8 Quy tắc nối & bỏ từ',
              activeCls: 'from-cyan-600/90 to-blue-600/90 border-cyan-300/60'
            },
            {
              id: 'zh',
              icon: '🇨🇳',
              title: `Tiếng Trung (${CONNECTED_SPEECH_STATS.zhItems} mẫu)`,
              sub: '5 Quy tắc nối, hợp âm & bỏ từ',
              activeCls: 'from-rose-600/90 to-amber-500/90 border-amber-300/60'
            },
            {
              id: 'dialogues',
              icon: '💬',
              title: `Hội Thoại (${CONNECTED_SPEECH_STATS.totalDialogues} bài)`,
              sub: 'Sách giáo khoa ↔ Bản xứ',
              activeCls: 'from-emerald-600/90 to-teal-600/90 border-emerald-300/60'
            },
            {
              id: 'quiz',
              icon: '🧪',
              title: `Quiz Tai Nghe (${CONNECTED_SPEECH_STATS.totalQuizzes})`,
              sub: 'Giải mã nối/bỏ từ • +3⭐',
              activeCls: 'from-fuchsia-600/90 to-purple-600/90 border-pink-300/60'
            }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                playClickSound();
                setViewMode(tab.id);
              }}
              className={`p-2.5 sm:p-3 rounded-2xl border text-center transition cursor-pointer flex flex-col items-center justify-center gap-0.5 ${
                viewMode === tab.id
                  ? `bg-gradient-to-r ${tab.activeCls} text-white shadow-lg`
                  : 'bg-slate-900/90 border-white/10 text-slate-300 hover:border-pink-300/45 hover:text-white'
              }`}
            >
              <span className="text-lg sm:text-xl">{tab.icon}</span>
              <span className="text-[11.5px] sm:text-xs font-bold leading-snug">{tab.title}</span>
              <span className="hidden sm:block text-[10px] opacity-85">{tab.sub}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ══════════════════ VIEW 1 & 2: ENGLISH / CHINESE RULES & CARDS ══════════════════ */}
      {(viewMode === 'en' || viewMode === 'zh') && (
        <div className="space-y-4">
          {/* Search + Kind Filter Bar */}
          <div className="rounded-2xl border border-white/10 bg-slate-900/85 p-3 sm:p-3.5 space-y-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  viewMode === 'en'
                    ? 'Tìm nhanh: gonna, turn it off, tell him, shoulda, bỏ chủ ngữ, flap t...'
                    : 'Tìm nhanh: 吃了吗, 甭客气, 哪儿, 啊, bỏ 的, bỏ 一, thanh nhẹ...'
                }
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 outline-none"
              />
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {KIND_FILTERS.map((kf) => (
                <button
                  key={kf.id}
                  type="button"
                  onClick={() => {
                    playClickSound();
                    setKindFilter(kf.id);
                    setSearchQuery('');
                  }}
                  className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border transition cursor-pointer ${
                    kindFilter === kf.id
                      ? 'bg-cyan-500/25 border-cyan-300/65 text-cyan-100'
                      : 'bg-slate-950 border-white/10 text-slate-300 hover:border-white/30'
                  }`}
                >
                  {kf.label}
                </button>
              ))}
            </div>
          </div>

          {/* Category Selector Grid */}
          {!searchQuery.trim() && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
              {filteredCategories.map((cat) => {
                const isSelected = activeCategory?.id === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      playClickSound();
                      if (viewMode === 'zh') setSelectedZhCatId(cat.id);
                      else setSelectedEnCatId(cat.id);
                    }}
                    className={`p-2.5 sm:p-3 rounded-2xl border text-left transition cursor-pointer space-y-1 ${
                      isSelected
                        ? `bg-gradient-to-br ${cat.color} text-white border-white/50 shadow-lg`
                        : `bg-slate-900/90 ${cat.accentBorder} text-slate-200 hover:bg-slate-800/90`
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-base sm:text-lg">{cat.icon}</span>
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-black/25">
                        {cat.items.length} mẫu
                      </span>
                    </div>
                    <div className="text-[11.5px] sm:text-xs font-bold leading-snug line-clamp-2">
                      {cat.title}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Active Category Mechanism & Golden Rule Banner */}
          {!searchQuery.trim() && activeCategory && (
            <div className={`rounded-3xl border ${activeCategory.accentBorder} bg-slate-900/92 p-4 sm:p-5 space-y-3 shadow-lg`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-white/10 pb-3">
                <div className="space-y-1 min-w-0">
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-300">
                    <span>{activeCategory.icon}</span>
                    <span>{activeCategory.badge}</span>
                  </div>
                  <h3 className="text-base sm:text-lg font-black font-heading text-white">
                    {activeCategory.title}
                  </h3>
                  <p className="text-xs text-slate-300">{activeCategory.subtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => playViRuleExplain(activeCategory)}
                  className="px-3.5 py-2 rounded-2xl bg-indigo-500/25 hover:bg-indigo-500/40 border border-indigo-300/50 text-indigo-100 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Nghe Giảng Tiếng Việt</span>
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5 text-xs">
                <div className="p-3 rounded-2xl bg-slate-950/90 border border-cyan-400/25 space-y-1">
                  <div className="font-bold text-cyan-300">🔬 Cơ chế khẩu hình &amp; bản chất</div>
                  <p className="text-slate-200 leading-relaxed">{activeCategory.mechanism}</p>
                </div>
                <div className="p-3 rounded-2xl bg-slate-950/90 border border-amber-400/25 space-y-1.5">
                  <div className="font-bold text-amber-300">⚡ Công thức nhớ nhanh &amp; Ngữ cảnh dùng</div>
                  <p className="text-amber-100 font-semibold leading-relaxed">{activeCategory.goldenRule}</p>
                  <p className="text-[11px] text-slate-300 leading-relaxed">{activeCategory.registerNote}</p>
                </div>
              </div>
            </div>
          )}

          {/* Strictly Even 2-Column Detailed Breakdown Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {visibleItems.map((item) => {
              const isMastered = masteredIds.has(item.id);
              const lang = viewMode === 'zh' ? 'zh' : 'en';
              return (
                <div
                  key={item.id}
                  data-cs-item-card={item.id}
                  className={`rounded-2xl border p-3.5 sm:p-4 space-y-2.5 transition flex flex-col justify-between ${
                    isMastered
                      ? 'bg-emerald-950/25 border-emerald-400/45'
                      : 'bg-slate-900/92 border-white/12 hover:border-cyan-400/45'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 space-y-0.5">
                        {item._catTitle && (
                          <div className="text-[10px] font-bold text-pink-300 truncate">
                            {item._catIcon} {item._catTitle}
                          </div>
                        )}
                        <div className="text-[11px] text-slate-400 font-semibold">
                          ✍️ Viết đầy đủ: <span className="text-slate-200">{item.written}</span>
                        </div>
                        <div className="text-base sm:text-lg font-black text-white leading-snug">
                          ⚡ {item.spoken}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleMastered(item.id, item.written)}
                        className={`px-2.5 py-1 rounded-xl text-[10.5px] font-bold border cursor-pointer shrink-0 flex items-center gap-1 ${
                          isMastered
                            ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                            : 'bg-slate-950 border-white/15 text-slate-300 hover:border-emerald-400/50'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{isMastered ? 'Đã nắm' : 'Đánh dấu'}</span>
                      </button>
                    </div>

                    {/* Visual Color-Coded Link/Drop Chips */}
                    <MarkedBreakdownChips parts={item.markedParts} />

                    {/* Phonetic + Vietnamese Reading + Meaning */}
                    <div className="rounded-xl bg-slate-950/90 border border-white/10 p-2.5 space-y-1 text-xs">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <span className="font-mono-code text-cyan-300 font-semibold">{item.ipa}</span>
                        <span className="text-amber-200 font-bold">🗣️ {item.viRead}</span>
                      </div>
                      <div className="text-emerald-200 font-semibold">👉 Nghĩa: {item.meaning}</div>
                    </div>

                    {/* Mechanism & Common Trap */}
                    <div className="space-y-1 text-[11.5px] leading-relaxed">
                      <p className="text-slate-200">
                        <strong className="text-sky-300">Cách nối/bỏ:</strong> {item.explain}
                      </p>
                      <p className="text-rose-200/95">
                        <strong className="text-rose-300">⚠️ Lưu ý:</strong> {item.trap}
                      </p>
                    </div>
                  </div>

                  {/* Dual Speed Comparison Audio Buttons */}
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/10">
                    <button
                      type="button"
                      onClick={() => playPhrase(lang, item.audioText, true)}
                      className="py-2 px-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-amber-400/40 text-amber-200 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <span>🐢</span>
                      <span>Nghe Chậm Rõ</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => playPhrase(lang, item.audioText, false)}
                      className="py-2 px-2.5 rounded-xl bg-gradient-to-r from-cyan-600/85 to-indigo-600/85 hover:brightness-110 border border-cyan-300/50 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Nghe Nối Bản Xứ</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {visibleItems.length === 0 && (
            <div className="p-6 rounded-2xl bg-slate-900/90 border border-white/10 text-center text-xs text-slate-400">
              Không tìm thấy mẫu phù hợp với "{searchQuery}". Hãy thử từ khóa khác như "gonna", "turn", "bỏ", "吃了吗"!
            </div>
          )}
        </div>
      )}

      {/* ══════════════════ VIEW 3: SIDE-BY-SIDE CONNECTED DIALOGUES ══════════════════ */}
      {viewMode === 'dialogues' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-center gap-2">
            {[
              { id: 'all', label: `🌐 Tất Cả (${CONNECTED_SPEECH_DIALOGUES.length} Hội Thoại)` },
              { id: 'en', label: '🇬🇧 Tiếng Anh (4 Hội Thoại)' },
              { id: 'zh', label: '🇨🇳 Tiếng Trung (4 Hội Thoại)' }
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  playClickSound();
                  setDlgLangFilter(f.id);
                }}
                className={`px-3.5 py-2 rounded-2xl text-xs font-bold border cursor-pointer transition ${
                  dlgLangFilter === f.id
                    ? 'bg-emerald-500/25 border-emerald-300/65 text-emerald-100'
                    : 'bg-slate-900 border-white/10 text-slate-300 hover:border-white/30'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
            {visibleDialogues.map((dlg) => (
              <div
                key={dlg.id}
                className="rounded-3xl border border-white/12 bg-slate-900/92 p-4 space-y-3 shadow-lg"
              >
                <div className="flex items-start justify-between gap-2 border-b border-white/10 pb-2.5">
                  <div>
                    <div className="text-[11px] font-bold text-amber-300">
                      {dlg.lang === 'en' ? '🇬🇧 Tiếng Anh' : '🇨🇳 Tiếng Trung'} • {dlg.level}
                    </div>
                    <h3 className="text-sm sm:text-base font-black text-white flex items-center gap-1.5 mt-0.5">
                      <span>{dlg.icon}</span>
                      <span>{dlg.title}</span>
                    </h3>
                  </div>
                  <MessageSquareText className="w-4 h-4 text-cyan-300 shrink-0 mt-1" />
                </div>

                <div className="flex flex-wrap gap-1">
                  {dlg.tags.map((tg) => (
                    <span
                      key={tg}
                      className="px-2 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-300/35 text-indigo-200 text-[10px] font-bold"
                    >
                      {tg}
                    </span>
                  ))}
                </div>

                <div className="space-y-2.5">
                  {dlg.turns.map((turn, ti) => (
                    <div key={ti} className="rounded-2xl bg-slate-950/90 border border-white/10 p-3 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-pink-300">{turn.speaker}</span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => playPhrase(dlg.lang, turn.audioText, true)}
                            className="px-2 py-1 rounded-lg bg-slate-900 border border-amber-400/40 text-amber-200 text-[10.5px] font-bold cursor-pointer"
                            title="Nghe chậm từng từ"
                          >
                            🐢 Chậm
                          </button>
                          <button
                            type="button"
                            onClick={() => playPhrase(dlg.lang, turn.audioText, false)}
                            className="px-2 py-1 rounded-lg bg-cyan-600/80 border border-cyan-300/50 text-white text-[10.5px] font-bold cursor-pointer"
                            title="Nghe tốc độ bản xứ"
                          >
                            ⚡ Bản xứ
                          </button>
                        </div>
                      </div>
                      <div className="text-[11px] text-slate-400">
                        📘 Đầy đủ: <span className="text-slate-300">{turn.written}</span>
                      </div>
                      <div className="text-xs sm:text-sm font-bold text-white">
                        ⚡ Nói thật: <span className="text-amber-200">{turn.spoken}</span>
                      </div>
                      <div className="text-[11px] font-mono-code text-cyan-300">{turn.phonetic}</div>
                      <div className="text-[11px] text-pink-200 font-semibold">🗣️ {turn.viRead}</div>
                      <div className="text-[11.5px] text-emerald-200">👉 {turn.viMeaning}</div>
                      <div className="flex flex-wrap gap-1 pt-0.5">
                        {turn.techniques.map((tech) => (
                          <span
                            key={tech}
                            className="px-1.5 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-400/35 text-emerald-200 text-[10px] font-semibold"
                          >
                            ✓ {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ══════════════════ VIEW 4: INTERACTIVE DECODING & EAR QUIZ ══════════════════ */}
      {viewMode === 'quiz' && currentQuiz && (
        <div className="rounded-3xl border border-pink-400/35 bg-slate-900/92 p-4 sm:p-6 space-y-4 shadow-xl max-w-3xl mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <Headphones className="w-5 h-5 text-pink-300" />
              <h3 className="text-sm sm:text-base font-black text-white">
                Quiz Giải Mã Nối Từ &amp; Bỏ Từ ({(quizIdx % activeQuizPool.length) + 1}/{activeQuizPool.length})
              </h3>
            </div>
            <div className="flex items-center gap-1.5">
              {[
                { id: 'all', label: 'Song Ngữ' },
                { id: 'en', label: '🇬🇧 Anh' },
                { id: 'zh', label: '🇨🇳 Trung' }
              ].map((ql) => (
                <button
                  key={ql.id}
                  type="button"
                  onClick={() => {
                    playClickSound();
                    setQuizLangFilter(ql.id);
                    setQuizIdx(0);
                    setQuizSelected(null);
                  }}
                  className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border cursor-pointer ${
                    quizLangFilter === ql.id
                      ? 'bg-pink-500/25 border-pink-300 text-white'
                      : 'bg-slate-950 border-white/10 text-slate-300'
                  }`}
                >
                  {ql.label}
                </button>
              ))}
              <span className="px-2.5 py-1 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-[11px] font-bold">
                Đúng: {quizStats.correct}/{quizStats.total}
              </span>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="px-2.5 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/40 text-cyan-200 text-[11px] font-bold">
                {currentQuiz.lang === 'en' ? '🇬🇧 Tiếng Anh' : '🇨🇳 Tiếng Trung'} • {currentQuiz.type} • {currentQuiz.level}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => playPhrase(currentQuiz.lang, currentQuiz.audioText, true)}
                  className="px-3 py-1.5 rounded-xl bg-slate-950 border border-amber-400/45 text-amber-200 text-xs font-bold cursor-pointer"
                >
                  🐢 Nghe Chậm
                </button>
                <button
                  type="button"
                  onClick={() => playPhrase(currentQuiz.lang, currentQuiz.audioText, false)}
                  className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-cyan-600 to-indigo-600 border border-cyan-300/50 text-white text-xs font-bold cursor-pointer flex items-center gap-1"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Nghe Bản Xứ</span>
                </button>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-950/90 border border-white/10 text-sm sm:text-base font-bold text-white leading-relaxed">
              {currentQuiz.prompt}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {currentQuiz.options.map((opt, oi) => {
                const isPicked = quizSelected === opt;
                const isAnswer = opt === currentQuiz.answer;
                let cls = 'bg-slate-950 border-white/15 text-slate-100 hover:border-cyan-400/60';
                if (quizSelected !== null) {
                  if (isAnswer) cls = 'bg-emerald-500/25 border-emerald-400 text-emerald-100';
                  else if (isPicked) cls = 'bg-rose-500/25 border-rose-400 text-rose-100';
                  else cls = 'bg-slate-950/60 border-white/5 text-slate-400';
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={quizSelected !== null}
                    onClick={() => handleSelectQuiz(opt)}
                    className={`p-3 rounded-2xl border text-left text-xs sm:text-sm font-semibold transition cursor-pointer disabled:cursor-default ${cls}`}
                  >
                    <span className="font-bold text-amber-300 mr-1.5">
                      {String.fromCharCode(65 + oi)}.
                    </span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>

            {quizSelected !== null && (
              <div className="rounded-2xl bg-indigo-950/60 border border-indigo-400/40 p-3.5 space-y-2.5">
                <div className="text-xs sm:text-sm text-indigo-100 leading-relaxed">
                  <strong className="text-amber-300">💡 Giải thích chi tiết:</strong> {currentQuiz.explain}
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      playClickSound();
                      setQuizSelected(null);
                      setQuizIdx((i) => (i + 1) % activeQuizPool.length);
                    }}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                    <span>Câu Tiếp Theo →</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Cross-Link Footer (Strictly Even 2-Column) */}
      {onNavigateTab && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => onNavigateTab('daily_scenarios')}
            className="p-3.5 rounded-2xl bg-amber-950/35 hover:bg-amber-900/45 border border-amber-400/40 text-left cursor-pointer transition flex items-center justify-between gap-2"
          >
            <div>
              <div className="text-[11px] font-bold text-amber-300">🎭 Thực Hành Hội Thoại Thật</div>
              <div className="text-xs sm:text-sm font-bold text-white">1,000 Tình Huống Giao Tiếp Đời Sống →</div>
            </div>
            <span className="text-xl">🗣️</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab(viewMode === 'zh' ? 'chinese_theory' : 'english_theory')}
            className="p-3.5 rounded-2xl bg-indigo-950/40 hover:bg-indigo-900/50 border border-indigo-400/40 text-left cursor-pointer transition flex items-center justify-between gap-2"
          >
            <div>
              <div className="text-[11px] font-bold text-cyan-300">📚 Kết Hợp Ngữ Pháp Toàn Tập</div>
              <div className="text-xs sm:text-sm font-bold text-white">
                {viewMode === 'zh' ? 'Bách Khoa Lý Thuyết Tiếng Trung →' : 'Bách Khoa Lý Thuyết Tiếng Anh →'}
              </div>
            </div>
            <span className="text-xl">📖</span>
          </button>
        </div>
      )}
    </div>
  );
}
