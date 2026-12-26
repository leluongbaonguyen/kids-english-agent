import { useState, useMemo, useEffect, useCallback, useDeferredValue, memo } from 'react';
import {
  Search,
  Volume2,
  Star,
  Bookmark,
  PenTool,
  ChevronLeft,
  ChevronRight,
  Layers,
  Zap,
  X,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Sparkles,
  BookOpen,
  ArrowRight
} from 'lucide-react';
import {
  HSK30_LEVEL_META,
  HSK30_TOPIC_LABELS,
  HSK30_TOTAL_WORDS,
  HSK30_DUPLICATES_REMOVED,
  HSK30_PROGRESS_EVENT,
  formatPosVi,
  getTopicBadgeInfo,
  normalizeHskSearch,
  loadHsk30Manifest,
  loadHsk30Level,
  loadHsk30CharsMap,
  loadHsk30Lessons200,
  searchAllHsk30,
  hydrateHsk30ByRefs,
  loadHsk30MasteredBytes,
  isWordMasteredBit,
  countMasteredInRange,
  toggleHsk30Mastered,
  loadHsk30SrsMap,
  toggleHsk30SrsQueue,
  gradeHsk30SrsWord,
  getDueHsk30Count,
  getTodayEpochDay
} from '../services/hsk30VocabService.js';
import { buildToneProfile, TONE_COLOR_CLASSES } from '../utils/zhToneUtils.js';
import {
  ToneColoredHanzi,
  ToneColoredPinyin,
  ToneMelodyMini,
  HighlightedZhExample
} from './KawaiiZhStickerStage.jsx';
import {
  speakChineseWord,
  speakVietnamese,
  speakSpeakerSequence,
  stopSpeaking
} from '../services/nativeSpeechEngine.js';
import { convertPinyinSentenceToVi } from '../utils/pinyinToVi.js';
import { ChineseViReadingCard } from './ChineseViReadingCard.jsx';
import { openInChineseWritingStudio } from '../utils/hanziWritingCatalog.js';
import { awardLearningStars } from '../services/learningProgressHub.js';
import { ViewportModalPortal } from './ViewportModalPortal.jsx';
import { scrollToVocabCards } from '../utils/scrollHelper.js';

const UNIT_SIZE = 25;
const CARDS_PER_PAGE = 25;

const CHANGE_BADGE = {
  n: { label: 'Mới 3.0', cls: 'bg-pink-500/20 text-pink-200 border-pink-400/40' },
  u: { label: '⬆️ Tăng cấp', cls: 'bg-amber-500/15 text-amber-200 border-amber-400/35' },
  d: { label: '⬇️ Hạ cấp', cls: 'bg-emerald-500/15 text-emerald-200 border-emerald-400/35' }
};

function levelTagLabel(lv) {
  if (!lv) return '—';
  const s = String(lv);
  return s === '7' || s === '7-9' ? 'HSK 7–9' : `HSK ${s}`;
}

const Hsk30WordCard = memo(function Hsk30WordCard({
  item,
  mastered,
  inSrs,
  toneColors,
  onOpenDetail,
  onToggleMaster,
  onToggleSrs
}) {
  const toneProfile = useMemo(
    () => (toneColors ? buildToneProfile(item.s, item.p) : null),
    [item.s, item.p, toneColors]
  );
  const topicInfo = useMemo(() => getTopicBadgeInfo(item.tp), [item.tp]);
  const changeMeta = item.ch ? CHANGE_BADGE[item.ch] : null;
  const lvMeta = HSK30_LEVEL_META[(item.lv || 1) - 1] || HSK30_LEVEL_META[0];
  const primaryVi = useMemo(() => String(item.vi || '').split(';').slice(0, 2).join('; '), [item.vi]);
  const viPhoneticReading = useMemo(
    () => item.vp || (item.p ? convertPinyinSentenceToVi(item.p, { hanziContext: item.s || '' }) : ''),
    [item.vp, item.p, item.s]
  );
  const iconSrc = item.ic || topicInfo.icon3d;
  const lessonLabel = item.ls ? `Bài ${String(item.ls).padStart(3, '0')}` : '';

  return (
    <div
      onClick={() => onOpenDetail(item)}
      className={`rounded-3xl border p-3.5 flex flex-col justify-between gap-2.5 cursor-pointer transition-colors shadow-md ${
        mastered
          ? 'bg-[#102420] border-emerald-400/50 hover:border-emerald-300'
          : 'bg-[#171326] border-white/10 hover:border-pink-400/55'
      }`}
    >
      <div className="space-y-2">
        {/* Top Row: Badges */}
        <div className="flex items-center justify-between gap-1.5 flex-wrap">
          <div className="flex items-center gap-1 flex-wrap">
            <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black border ${lvMeta.pill}`}>
              {lvMeta.code}
            </span>
            <span className="text-[10px] font-mono-code text-slate-400">#{item.n}</span>
            {lessonLabel && (
              <span className="px-1.5 py-0.5 rounded-md text-[9.5px] font-black bg-indigo-500/20 text-indigo-200 border border-indigo-400/40">
                📖 {lessonLabel}
              </span>
            )}
            {item.senses?.length > 1 && (
              <span className="px-1.5 py-0.5 rounded-md text-[9.5px] font-black bg-fuchsia-500/20 text-fuchsia-200 border border-fuchsia-400/40" title="Đã gộp các nghĩa/cách đọc khác nhau, không trùng từ">
                🔀 {item.senses.length} nghĩa
              </span>
            )}
            {changeMeta && (
              <span className={`px-1.5 py-0.5 rounded-md text-[9.5px] font-bold border ${changeMeta.cls}`}>
                {changeMeta.label}
              </span>
            )}
            {item.hw === 1 && (
              <span
                className="px-1.5 py-0.5 rounded-md text-[9.5px] font-bold bg-cyan-500/15 text-cyan-200 border border-cyan-400/35"
                title="Thuộc bảng chữ Hán bắt buộc viết tay ở cấp này (认写分离)"
              >
                ✍️ Viết
              </span>
            )}
          </div>
          {mastered && (
            <span className="px-1.5 py-0.5 rounded-md text-[9.5px] font-black bg-emerald-500/25 text-emerald-200 border border-emerald-400/45">
              ✓ Thuộc
            </span>
          )}
        </div>

        {/* Center Row: Icon + Hanzi + Pinyin */}
        <div className="flex items-start gap-2.5">
          <div
            className={`w-12 h-12 rounded-2xl shrink-0 border flex items-center justify-center ${
              item.ic
                ? 'bg-pink-400/15 border-pink-300/35'
                : 'bg-slate-900/90 border-white/10'
            }`}
          >
            {iconSrc ? (
              <img
                src={iconSrc}
                alt={item.s}
                loading="lazy"
                decoding="async"
                className="w-9 h-9 object-contain"
              />
            ) : (
              <span className="text-xl">{topicInfo.emoji}</span>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-baseline gap-1.5 flex-wrap">
              <ToneColoredHanzi
                text={item.s}
                toneList={toneProfile?.items}
                enabled={toneColors}
                className="text-xl sm:text-2xl font-black tracking-tight leading-none text-white"
              />
              {item.t && (
                <span className="text-xs text-slate-400 font-semibold" title="Phồn thể">
                  ({item.t})
                </span>
              )}
              {toneProfile && toneProfile.items.length <= 4 && (
                <ToneMelodyMini toneList={toneProfile.items} compact />
              )}
            </div>

            <div className="flex items-center gap-1.5 flex-wrap mt-0.5">
              <ToneColoredPinyin
                pinyin={item.p}
                toneList={toneProfile?.items}
                enabled={toneColors}
                className="text-xs font-pinyin font-bold"
              />
              {item.ap?.length > 0 && (
                <span className="text-[10.5px] font-pinyin font-bold text-amber-300/90">
                  / {item.ap.join(' / ')}
                </span>
              )}
              {item.sd === 1 && (
                <span className="px-1 py-0 rounded text-[9px] font-black bg-fuchsia-500/20 text-fuchsia-200 border border-fuchsia-400/35">
                  🎵 Biến điệu
                </span>
              )}
            </div>

            {viPhoneticReading && (
              <div className="text-[10.5px] font-black text-pink-300 mt-0.5 truncate" title={`Đọc tiếng Việt: ${viPhoneticReading}`}>
                🗣️ {viPhoneticReading}
              </div>
            )}

            {item.hv && (
              <div className="text-[10.5px] font-black tracking-wide text-amber-300/95 mt-0.5 truncate">
                {item.hv}
              </div>
            )}
          </div>
        </div>

        {/* Meaning (Vietnamese + compact EN) */}
        <div className="space-y-0.5">
          <div className="text-xs sm:text-[13px] font-bold text-slate-100 leading-snug line-clamp-2">
            {primaryVi}
          </div>
          {item.en && (
            <div className="text-[10.5px] text-slate-400 line-clamp-1">{item.en}</div>
          )}
        </div>

        {/* Metadata line */}
        <div className="flex items-center gap-1.5 flex-wrap text-[10px] text-slate-400">
          {item.pos && (
            <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-cyan-200/90 font-semibold">
              {formatPosVi(item.pos)}
            </span>
          )}
          {item.st > 0 && <span>{item.st} nét</span>}
          {item.r && <span>· Bộ {item.r}</span>}
          {item.g21 && <span>· 2021: {levelTagLabel(item.g21).replace('HSK ', 'B')}</span>}
          {item.h2 && <span>· 2.0: {levelTagLabel(item.h2).replace('HSK ', 'B')}</span>}
        </div>
      </div>

      {/* Action Buttons */}
      <div
        className="pt-2 border-t border-white/10 flex items-center justify-between gap-1 flex-wrap"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-1 flex-wrap">
          <button
            type="button"
            onClick={() => speakChineseWord(item.s, '', { zhMode: 'natural' })}
            className="px-2 py-1 rounded-xl bg-rose-500/20 hover:bg-rose-500 text-rose-200 hover:text-white border border-rose-400/35 text-[10.5px] font-black flex items-center gap-1 cursor-pointer transition-colors"
            title="Nghe phát âm tiếng Trung chuẩn"
          >
            <Volume2 className="h-3 w-3" />
            <span>Trung</span>
          </button>
          <button
            type="button"
            onClick={() => speakChineseWord(item.s, '', { slow: true })}
            className="px-1.5 py-1 rounded-xl bg-amber-500/15 hover:bg-amber-500 text-amber-200 hover:text-slate-950 border border-amber-400/30 text-[10.5px] font-black cursor-pointer transition-colors"
            title="Nghe tiếng Trung chậm 0.65x"
          >
            🐢
          </button>
          <button
            type="button"
            onClick={() => speakVietnamese(primaryVi || item.vi)}
            className="px-2 py-1 rounded-xl bg-emerald-500/20 hover:bg-emerald-500 text-emerald-200 hover:text-slate-950 border border-emerald-400/35 text-[10.5px] font-black cursor-pointer transition-colors"
            title="Đọc nghĩa tiếng Việt siêu rõ"
          >
            🇻🇳 Việt
          </button>
          <button
            type="button"
            onClick={() => speakChineseWord(item.s, primaryVi || item.vi, { bilingual: true })}
            className="px-1.5 py-1 rounded-xl bg-cyan-500/15 hover:bg-cyan-500 text-cyan-200 hover:text-slate-950 border border-cyan-400/35 text-[10.5px] font-black cursor-pointer transition-colors"
            title="Đọc song ngữ Trung → Việt"
          >
            🇨🇳🇻🇳
          </button>
          <button
            type="button"
            onClick={() => openInChineseWritingStudio(item.s)}
            className="px-1.5 py-1 rounded-xl bg-purple-500/15 hover:bg-purple-500 text-purple-200 hover:text-white border border-purple-400/30 text-[10.5px] font-black cursor-pointer transition-colors"
            title="Tập viết chữ Hán"
          >
            <PenTool className="h-3 w-3" />
          </button>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onToggleSrs(item.n)}
            className={`px-2 py-1 rounded-xl text-[10px] font-black border cursor-pointer transition-colors ${
              inSrs
                ? 'bg-cyan-500/25 text-cyan-100 border-cyan-400/50'
                : 'bg-slate-900 text-slate-400 border-slate-700 hover:text-cyan-200'
            }`}
            title={inSrs ? 'Đang trong hàng đợi ôn SRS' : 'Thêm vào lịch ôn tập SRS'}
          >
            <Bookmark className="h-3 w-3 inline -mt-0.5 mr-0.5" />
            SRS
          </button>
          <button
            type="button"
            onClick={() => onToggleMaster(item)}
            className={`px-2 py-1 rounded-xl text-[10px] font-black border cursor-pointer transition-colors ${
              mastered
                ? 'bg-emerald-500 text-slate-950 border-emerald-300'
                : 'bg-slate-900 text-amber-200 border-slate-700 hover:border-amber-400'
            }`}
            title={mastered ? 'Bỏ đánh dấu đã thuộc' : 'Đánh dấu đã thuộc'}
          >
            <Star className="h-3 w-3 inline -mt-0.5" />
          </button>
        </div>
      </div>
    </div>
  );
});

export default function Hsk30VocabBankPanel({
  initialLevel = 1,
  initialQuery = '',
  onOpenExamForLevel,
  addToast
}) {
  const [selectedLevel, setSelectedLevel] = useState(Math.min(7, Math.max(1, Number(initialLevel) || 1)));
  const [selectedUnit, setSelectedUnit] = useState(0); // 0 = all, 1..N = 25-word unit
  const [selectedDocxLesson, setSelectedDocxLesson] = useState(0); // 0 = off, 1..200 = exact 200-lesson curriculum from docx
  const [searchQuery, setSearchQuery] = useState(initialQuery || '');
  const deferredQuery = useDeferredValue(searchQuery);
  const [globalSearch, setGlobalSearch] = useState(Boolean(initialQuery));
  const [lessons200, setLessons200] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all'); // all | todo | mastered | srs_due | new30 | handwrite | icon3d | sandhi
  const [topicFilter, setTopicFilter] = useState('all');
  const [sortBy, setSortBy] = useState('order'); // order | freq | strokes
  const [toneColors, setToneColors] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);

  const [manifest, setManifest] = useState(null);
  const [levelWords, setLevelWords] = useState([]);
  const [globalResults, setGlobalResults] = useState([]);
  const [charsMap, setCharsMap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [masteredBytes, setMasteredBytes] = useState(() => loadHsk30MasteredBytes());
  const [srsMap, setSrsMap] = useState(() => loadHsk30SrsMap());

  const [detailItem, setDetailItem] = useState(null);
  const [flashcardState, setFlashcardState] = useState(null); // { items, idx, flipped, done, showPinyin }
  const [quizState, setQuizState] = useState(null); // { questions, idx, chosen, score, done }

  // Sync external level / query change
  useEffect(() => {
    const lv = Math.min(7, Math.max(1, Number(initialLevel) || 1));
    setSelectedLevel(lv);
    setSelectedUnit(0);
    setSelectedDocxLesson(0);
  }, [initialLevel]);

  useEffect(() => {
    if (initialQuery) {
      setSearchQuery(initialQuery);
      setGlobalSearch(true);
    }
  }, [initialQuery]);

  // Listen for progress changes (e.g. from cloud vault sync or other tab)
  useEffect(() => {
    const onSync = () => {
      setMasteredBytes(loadHsk30MasteredBytes());
      setSrsMap(loadHsk30SrsMap());
    };
    window.addEventListener(HSK30_PROGRESS_EVENT, onSync);
    window.addEventListener('kids-vault-restored', onSync);
    return () => {
      window.removeEventListener(HSK30_PROGRESS_EVENT, onSync);
      window.removeEventListener('kids-vault-restored', onSync);
      stopSpeaking();
    };
  }, []);

  // Load manifest + 200 lessons + current level shard
  useEffect(() => {
    let alive = true;
    setLoading(true);
    setLoadError('');
    Promise.all([
      loadHsk30Manifest(),
      loadHsk30Level(selectedLevel),
      loadHsk30Lessons200().catch(() => [])
    ])
      .then(([m, words, lesList]) => {
        if (!alive) return;
        setManifest(m);
        setLevelWords(words);
        if (Array.isArray(lesList) && lesList.length) setLessons200(lesList);
      })
      .catch((err) => {
        if (!alive) return;
        setLoadError(err?.message || 'Không thể tải dữ liệu từ vựng HSK 3.0.');
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => { alive = false; };
  }, [selectedLevel]);

  // Load chars map lazily when detail modal opens
  useEffect(() => {
    if (!detailItem || charsMap) return;
    loadHsk30CharsMap().then((m) => setCharsMap(m)).catch(() => {});
  }, [detailItem, charsMap]);

  // Global cross-level search (11,000 words)
  useEffect(() => {
    const q = deferredQuery.trim();
    if (!globalSearch || !q) {
      setGlobalResults([]);
      return;
    }
    let alive = true;
    setLoading(true);
    searchAllHsk30(q, 150)
      .then((refs) => hydrateHsk30ByRefs(refs))
      .then((items) => {
        if (alive) setGlobalResults(items);
      })
      .catch(() => {
        if (alive) setGlobalResults([]);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => { alive = false; };
  }, [globalSearch, deferredQuery]);

  // Reset pagination when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedLevel, selectedUnit, selectedDocxLesson, deferredQuery, globalSearch, statusFilter, topicFilter, sortBy]);

  const totalMastered = useMemo(() => countMasteredInRange(masteredBytes, 1, HSK30_TOTAL_WORDS), [masteredBytes]);
  const dueSrsCount = useMemo(() => getDueHsk30Count(srsMap), [srsMap]);
  const levelMasteredCounts = useMemo(
    () => HSK30_LEVEL_META.map((m) => countMasteredInRange(masteredBytes, m.startNo, m.endNo)),
    [masteredBytes]
  );

  const unitCount = useMemo(() => Math.ceil(levelWords.length / UNIT_SIZE), [levelWords.length]);
  const activeLvMeta = HSK30_LEVEL_META[selectedLevel - 1] || HSK30_LEVEL_META[0];
  const levelDocxLessons = useMemo(
    () => lessons200.filter((l) => l.lv === selectedLevel),
    [lessons200, selectedLevel]
  );
  const activeDocxLessonObj = useMemo(
    () => (selectedDocxLesson > 0 ? lessons200.find((l) => l.lesson === selectedDocxLesson) || null : null),
    [lessons200, selectedDocxLesson]
  );
  const isShowingGlobal = globalSearch && deferredQuery.trim().length > 0;

  const filteredWords = useMemo(() => {
    let base = isShowingGlobal ? globalResults : levelWords;
    if (!isShowingGlobal && selectedDocxLesson > 0) {
      const nosSet = new Set(activeDocxLessonObj?.nos || []);
      base = base.filter((w) => w.ls === selectedDocxLesson || nosSet.has(w.n));
    } else if (!isShowingGlobal && selectedUnit > 0) {
      const start = (selectedUnit - 1) * UNIT_SIZE;
      base = base.slice(start, start + UNIT_SIZE);
    }
    const qRaw = isShowingGlobal ? '' : deferredQuery.trim();
    const qNorm = normalizeHskSearch(qRaw);
    const qNoSpace = qNorm.replace(/\s+/g, '');
    const today = getTodayEpochDay();

    const list = base.filter((w) => {
      if (statusFilter === 'mastered' && !isWordMasteredBit(masteredBytes, w.n)) return false;
      if (statusFilter === 'todo' && isWordMasteredBit(masteredBytes, w.n)) return false;
      if (statusFilter === 'srs_due') {
        const entry = srsMap[String(w.n)];
        if (!Array.isArray(entry) || Number(entry[1]) > today) return false;
      }
      if (statusFilter === 'new30' && w.ch !== 'n') return false;
      if (statusFilter === 'handwrite' && w.hw !== 1) return false;
      if (statusFilter === 'icon3d' && !w.ic) return false;
      if (statusFilter === 'sandhi' && w.sd !== 1) return false;
      if (statusFilter === 'multisense' && !(w.senses?.length > 1)) return false;
      if (topicFilter !== 'all' && !(w.tp || []).includes(topicFilter)) return false;
      if (qRaw) {
        if (w.s.includes(qRaw) || (w.t && w.t.includes(qRaw))) return true;
        if (normalizeHskSearch(w.p).replace(/\s+/g, '').includes(qNoSpace)) return true;
        if (w.ap?.some((ap) => normalizeHskSearch(ap).replace(/\s+/g, '').includes(qNoSpace))) return true;
        if (normalizeHskSearch(w.vp || '').includes(qNorm)) return true;
        if (normalizeHskSearch(w.hv || '').includes(qNorm)) return true;
        if (normalizeHskSearch(w.vi || '').includes(qNorm)) return true;
        if (normalizeHskSearch(w.en || '').includes(qNorm)) return true;
        return false;
      }
      return true;
    });

    if (sortBy === 'freq') {
      return [...list].sort((a, b) => (a.q || 999999) - (b.q || 999999) || a.n - b.n);
    }
    if (sortBy === 'strokes') {
      return [...list].sort((a, b) => (a.st || 99) - (b.st || 99) || a.n - b.n);
    }
    return list;
  }, [isShowingGlobal, globalResults, levelWords, selectedUnit, selectedDocxLesson, activeDocxLessonObj, deferredQuery, statusFilter, topicFilter, sortBy, masteredBytes, srsMap]);

  const totalPages = Math.max(1, Math.ceil(filteredWords.length / CARDS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const visibleWords = useMemo(() => {
    const start = (safePage - 1) * CARDS_PER_PAGE;
    return filteredWords.slice(start, start + CARDS_PER_PAGE);
  }, [filteredWords, safePage]);

  const handleToggleMaster = useCallback((item) => {
    const res = toggleHsk30Mastered(item.n, `${item.s} (${item.vi?.split(';')[0] || ''})`);
    setMasteredBytes(res.bytes);
  }, []);

  const handleToggleSrs = useCallback((no) => {
    const res = toggleHsk30SrsQueue(no);
    setSrsMap(res.map);
  }, []);

  // Launch Flashcard SRS on current filtered list (up to 30 words)
  const startFlashcards = useCallback(() => {
    const deck = filteredWords.slice(0, 30);
    if (!deck.length) {
      addToast?.('Không có từ nào khớp bộ lọc hiện tại để lật thẻ.', 'info');
      return;
    }
    stopSpeaking();
    setFlashcardState({ items: deck, idx: 0, flipped: false, done: false, showPinyin: selectedLevel <= 2 });
  }, [filteredWords, selectedLevel, addToast]);

  const handleGradeFlashcard = useCallback((quality) => {
    setFlashcardState((prev) => {
      if (!prev || prev.done) return prev;
      const cur = prev.items[prev.idx];
      if (cur) {
        const nextMap = gradeHsk30SrsWord(cur.n, quality);
        setSrsMap(nextMap);
        setMasteredBytes(loadHsk30MasteredBytes());
      }
      const nextIdx = prev.idx + 1;
      if (nextIdx >= prev.items.length) {
        try { awardLearningStars(5, 'hsk30_srs_deck', `Ôn ${prev.items.length} thẻ ${activeLvMeta.code}`); } catch {}
        return { ...prev, done: true };
      }
      return { ...prev, idx: nextIdx, flipped: false };
    });
  }, [activeLvMeta.code]);

  // Launch Quick 10-question Unit Quiz
  const startQuickQuiz = useCallback(() => {
    const source = filteredWords.length >= 4 ? filteredWords : levelWords;
    if (source.length < 4) {
      addToast?.('Cần ít nhất 4 từ để tạo quiz nhanh.', 'info');
      return;
    }
    const shuffled = [...source].sort(() => Math.random() - 0.5).slice(0, Math.min(10, source.length));
    const pool = levelWords.length >= 10 ? levelWords : source;
    const questions = shuffled.map((word) => {
      const distractors = pool
        .filter((w) => w.n !== word.n && w.s !== word.s && w.vi && w.vi !== word.vi)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);
      const opts = [word, ...distractors].sort(() => Math.random() - 0.5);
      return { word, opts, correctIdx: opts.findIndex((o) => o.n === word.n) };
    });
    stopSpeaking();
    setQuizState({ questions, idx: 0, chosen: null, score: 0, done: false });
  }, [filteredWords, levelWords, addToast]);

  const detailToneProfile = useMemo(
    () => (detailItem ? buildToneProfile(detailItem.s, detailItem.p) : null),
    [detailItem]
  );

  const detailChars = useMemo(() => {
    if (!detailItem) return [];
    const list = Array.from(detailItem.s).filter((c) => /[\u4e00-\u9fff]/.test(c));
    return list.map((ch) => {
      const info = charsMap?.[ch];
      return {
        char: ch,
        readLv: info?.[0] || 0,
        writeLv: info?.[1] || 0,
        radical: info?.[2] || '',
        strokes: info?.[3] || 0,
        hv: info?.[4] || '',
        pinyin: info?.[5] ? String(info[5]).replace(/\|/g, ' / ') : ''
      };
    });
  }, [detailItem, charsMap]);

  const speakSuperDetailedWord = useCallback((w) => {
    if (!w) return;
    const cleanMeaning = String(w.vi || '').replace(/\s*;\s*/g, ', ');
    const turns = [
      { label: w.s, text: w.s, options: { lang: 'zh', rate: 0.95 } },
      { label: `${w.s} (chậm)`, text: w.s, options: { lang: 'zh', rate: 0.68 } },
      {
        label: 'Nghĩa tiếng Việt',
        text: `${w.hv ? `Hán Việt: ${w.hv}. ` : ''}Nghĩa tiếng Việt là: ${cleanMeaning}.`,
        options: { lang: 'vi' }
      }
    ];
    if (w.ex?.[0]) {
      turns.push({ label: 'Ví dụ Trung', text: w.ex[0], options: { lang: 'zh', rate: 0.92 } });
      if (w.ex?.[2]) {
        turns.push({ label: 'Nghĩa ví dụ', text: w.ex[2], options: { lang: 'vi' } });
      }
    }
    speakSpeakerSequence(turns, { gapMs: 360 });
  }, []);

  return (
    <div className="space-y-4">
      {/* 1. HERO SUMMARY BANNER */}
      <div className="rounded-[26px] p-4 sm:p-5 border border-cyan-400/35 bg-gradient-to-r from-[#121c33] via-[#1c1330] to-[#261228] shadow-lg">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-cyan-500/20 text-cyan-200 border border-cyan-400/40">
                🏛️ HSK 1–9 Chuẩn 11/2025 · 0 Từ Trùng Lặp
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/20 text-emerald-200 border border-emerald-400/40">
                100% Icon · 100% Phiên Âm &amp; Đọc Tiếng Việt
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white font-heading leading-tight">
              📚 Kho Từ Vựng Đầy Đủ HSK 1–9 ({HSK30_TOTAL_WORDS.toLocaleString('en-US')} Từ Duy Nhất · 200 Bài Học)
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Đã lọc sạch <strong className="text-pink-300">{HSK30_DUPLICATES_REMOVED} từ trùng lặp</strong> (từ 11,000 mục gốc gộp trọn đa nghĩa &amp; đa âm đọc vào thẻ duy nhất). Đủ <strong className="text-cyan-300">200 Bài + 200 câu Luyện đọc</strong>, <strong className="text-amber-300">100% icon minh họa WebP</strong>, <strong className="text-emerald-300">100% phiên âm tiếng Việt &amp; giọng đọc Việt–Trung</strong> siêu chi tiết.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 shrink-0">
            <div className="px-3 py-2.5 rounded-2xl bg-slate-950/85 border border-cyan-400/30 text-center">
              <div className="text-lg sm:text-xl font-black text-cyan-300 font-mono-code">
                {HSK30_TOTAL_WORDS.toLocaleString('en-US')}
              </div>
              <div className="text-[10px] font-bold text-slate-400 uppercase">Từ Duy Nhất</div>
            </div>
            <div className="px-3 py-2.5 rounded-2xl bg-slate-950/85 border border-indigo-400/30 text-center">
              <div className="text-lg sm:text-xl font-black text-indigo-300 font-mono-code">
                200
              </div>
              <div className="text-[10px] font-bold text-slate-400 uppercase">Bài Luyện Đọc</div>
            </div>
            <div className="px-3 py-2.5 rounded-2xl bg-slate-950/85 border border-emerald-400/30 text-center">
              <div className="text-lg sm:text-xl font-black text-emerald-300 font-mono-code">
                {totalMastered.toLocaleString('en-US')}
              </div>
              <div className="text-[10px] font-bold text-slate-400 uppercase">Đã Thuộc</div>
            </div>
            <div className="px-3 py-2.5 rounded-2xl bg-slate-950/85 border border-pink-400/30 text-center">
              <div className="text-lg sm:text-xl font-black text-pink-300 font-mono-code">
                {dueSrsCount}
              </div>
              <div className="text-[10px] font-bold text-slate-400 uppercase">Cần Ôn SRS</div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. EXACT 8 EVEN HSK 1–9 LADDER (4x2 desktop / 2x4 mobile — ZERO ORPHAN) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {HSK30_LEVEL_META.map((m, idx) => {
          const active = !isShowingGlobal && selectedLevel === m.level;
          const done = levelMasteredCounts[idx] || 0;
          const pct = Math.min(100, Math.round((done / m.count) * 100));
          return (
            <button
              key={m.level}
              type="button"
              onClick={() => {
                setSelectedLevel(m.level);
                setSelectedUnit(0);
                setSelectedDocxLesson(0);
                setGlobalSearch(false);
              }}
              className={`p-2.5 rounded-2xl border text-left cursor-pointer transition-colors ${
                active
                  ? `bg-gradient-to-br ${m.accent} text-slate-950 border-white/70 shadow-lg`
                  : 'bg-[#151224] text-slate-200 border-white/10 hover:border-cyan-400/50'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs font-black">{m.emoji} {m.code}</span>
                <span className={`text-[9.5px] font-mono-code font-bold ${active ? 'text-slate-900' : 'text-slate-400'}`}>
                  {m.cefr}
                </span>
              </div>
              <div className={`text-[11px] font-black mt-0.5 font-mono-code ${active ? 'text-slate-950' : 'text-white'}`}>
                {m.count.toLocaleString('en-US')} từ
                <span className={`text-[9.5px] font-semibold ml-1 ${active ? 'text-slate-800' : 'text-slate-400'}`}>
                  (tổng {m.cumulative.toLocaleString('en-US')})
                </span>
              </div>
              <div className={`mt-1.5 h-1.5 rounded-full overflow-hidden ${active ? 'bg-black/20' : 'bg-slate-800'}`}>
                <div
                  className={`h-full rounded-full ${active ? 'bg-slate-950' : 'bg-emerald-400'}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <div className={`text-[9px] font-bold mt-0.5 ${active ? 'text-slate-900' : 'text-slate-400'}`}>
                {done}/{m.count} ({pct}%)
              </div>
            </button>
          );
        })}

        {/* 8th EVEN Card: Global Cross-Level Search (10,896 Unique Words) */}
        <button
          type="button"
          onClick={() => setGlobalSearch((v) => !v)}
          className={`p-2.5 rounded-2xl border text-left cursor-pointer transition-colors ${
            globalSearch
              ? 'bg-gradient-to-br from-cyan-400 via-sky-400 to-indigo-400 text-slate-950 border-white/70 shadow-lg'
              : 'bg-[#151224] text-slate-200 border-cyan-400/35 hover:border-cyan-400'
          }`}
        >
          <div className="flex items-center justify-between gap-1">
            <span className="text-xs font-black">🌐 Toàn Kho</span>
            <span className={`text-[9.5px] font-mono-code font-bold ${globalSearch ? 'text-slate-900' : 'text-cyan-300'}`}>
              HSK 1–9
            </span>
          </div>
          <div className={`text-[11px] font-black mt-0.5 font-mono-code ${globalSearch ? 'text-slate-950' : 'text-white'}`}>
            {HSK30_TOTAL_WORDS.toLocaleString('en-US')} từ
            <span className={`text-[9.5px] font-semibold ml-1 ${globalSearch ? 'text-slate-800' : 'text-slate-400'}`}>
              (0 trùng)
            </span>
          </div>
          <div className={`mt-1.5 h-1.5 rounded-full overflow-hidden ${globalSearch ? 'bg-black/20' : 'bg-slate-800'}`}>
            <div
              className={`h-full rounded-full ${globalSearch ? 'bg-slate-950' : 'bg-cyan-400'}`}
              style={{ width: `${Math.min(100, Math.round((totalMastered / HSK30_TOTAL_WORDS) * 100))}%` }}
            />
          </div>
          <div className={`text-[9px] font-bold mt-0.5 ${globalSearch ? 'text-slate-900' : 'text-slate-400'}`}>
            {globalSearch ? 'Đang tìm xuyên 9 cấp ✓' : 'Bấm tìm xuyên 9 cấp'}
          </div>
        </button>
      </div>

      {/* 3. FILTER, SEARCH & STUDY ACTIONS */}
      <div className="rounded-3xl border border-white/10 bg-[#131020] p-3.5 sm:p-4 space-y-3 shadow-lg">
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-2.5">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                globalSearch
                  ? `Tìm trong TOÀN BỘ ${HSK30_TOTAL_WORDS.toLocaleString('en-US')} từ HSK 1–9 (Hán tự, Pinyin, Phiên âm Việt, Hán-Việt, nghĩa)...`
                  : `Tìm trong ${activeLvMeta.code} (${activeLvMeta.count.toLocaleString('en-US')} từ)...`
              }
              className="w-full pl-10 pr-9 py-2.5 rounded-2xl bg-slate-950 border border-slate-700 focus:border-pink-400 focus:outline-none text-xs sm:text-sm text-white placeholder-slate-400"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                aria-label="Xóa từ khóa"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <label className="inline-flex items-center gap-2 px-3 py-2 rounded-2xl bg-slate-950 border border-slate-700 text-xs font-bold text-cyan-200 cursor-pointer shrink-0 select-none">
            <input
              type="checkbox"
              checked={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.checked)}
              className="accent-pink-500 w-3.5 h-3.5"
            />
            <span>🌐 Toàn kho {HSK30_TOTAL_WORDS.toLocaleString('en-US')}</span>
          </label>

          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={startFlashcards}
              className="px-3 py-2 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-500 hover:brightness-110 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer shadow"
            >
              <Layers className="h-3.5 w-3.5" />
              <span>Lật Thẻ SRS</span>
            </button>
            <button
              type="button"
              onClick={startQuickQuiz}
              className="px-3 py-2 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-110 text-slate-950 text-xs font-black flex items-center gap-1.5 cursor-pointer shadow"
            >
              <Zap className="h-3.5 w-3.5" />
              <span>Quiz 10 Câu</span>
            </button>
            {onOpenExamForLevel && (
              <button
                type="button"
                onClick={() => onOpenExamForLevel(selectedLevel)}
                className="px-3 py-2 rounded-2xl bg-cyan-500/20 hover:bg-cyan-500 text-cyan-200 hover:text-slate-950 border border-cyan-400/45 text-xs font-black flex items-center gap-1 cursor-pointer transition-colors"
              >
                <span>📝 Thi {activeLvMeta.code}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Secondary filter controls */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-xs font-bold text-white cursor-pointer"
          >
            <option value="all">📋 Mọi trạng thái</option>
            <option value="todo">🆕 Chưa thuộc</option>
            <option value="mastered">✅ Đã thuộc</option>
            <option value="srs_due">⏰ Đến hạn ôn SRS</option>
            <option value="new30">✨ Mới ở HSK 3.0 (không có ở 2.0)</option>
            <option value="handwrite">✍️ Phải viết tay (认写分离)</option>
            <option value="icon3d">🧸 Có Icon Minh Họa (100%)</option>
            <option value="sandhi">🎵 Có biến điệu (Sandhi)</option>
            <option value="multisense">🔀 Từ đa nghĩa / đa âm đọc (đã gộp)</option>
          </select>

          <select
            value={topicFilter}
            onChange={(e) => setTopicFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-xs font-bold text-white cursor-pointer"
          >
            <option value="all">🏷️ Mọi chủ đề (22)</option>
            {Object.entries(HSK30_TOPIC_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v.emoji} {v.vi}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-xs font-bold text-white cursor-pointer"
          >
            <option value="order">🔢 Thứ tự giáo trình CTI</option>
            <option value="freq">🔥 Phổ biến nhất trước</option>
            <option value="strokes">✍️ Ít nét → nhiều nét</option>
          </select>

          <button
            type="button"
            onClick={() => setToneColors((v) => !v)}
            className={`px-3 py-1.5 rounded-xl text-xs font-black border cursor-pointer transition-colors ${
              toneColors
                ? 'bg-fuchsia-500/20 text-fuchsia-200 border-fuchsia-400/45'
                : 'bg-slate-950 text-slate-400 border-slate-700'
            }`}
          >
            🎨 Màu Thanh: {toneColors ? 'Bật' : 'Tắt'}
          </button>

          {toneColors && (
            <div className="flex items-center gap-2 text-[10.5px] font-bold ml-auto flex-wrap">
              <span className={TONE_COLOR_CLASSES[1]}>1̄ Ngang</span>
              <span className={TONE_COLOR_CLASSES[2]}>2́ Lên</span>
              <span className={TONE_COLOR_CLASSES[3]}>3̌ Hỏi</span>
              <span className={TONE_COLOR_CLASSES[4]}>4̀ Nặng</span>
              <span className={TONE_COLOR_CLASSES[0]}>0 Nhẹ</span>
            </div>
          )}
        </div>

        {/* 200-Lesson Selector from HSK 1–9 Syllabus (with Luyện đọc!) */}
        {!isShowingGlobal && levelDocxLessons.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
              <span className="text-[10.5px] font-black text-indigo-300 shrink-0 mr-1">📖 200 Bài (Có Luyện Đọc):</span>
              <button
                type="button"
                onClick={() => { setSelectedDocxLesson(0); setSelectedUnit(0); }}
                className={`px-2.5 py-1 rounded-xl text-[11px] font-black border shrink-0 cursor-pointer ${
                  selectedDocxLesson === 0 && selectedUnit === 0
                    ? 'bg-pink-500 text-white border-pink-300'
                    : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-pink-400/50'
                }`}
              >
                Tất cả ({levelWords.length})
              </button>
              {levelDocxLessons.map((les) => (
                <button
                  key={les.lesson}
                  type="button"
                  onClick={() => { setSelectedDocxLesson(les.lesson); setSelectedUnit(0); }}
                  className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border shrink-0 cursor-pointer ${
                    selectedDocxLesson === les.lesson
                      ? 'bg-indigo-500 text-white border-indigo-300 font-black'
                      : 'bg-slate-950 text-indigo-200/80 border-slate-800 hover:text-white hover:border-indigo-400/50'
                  }`}
                >
                  Bài {String(les.lesson).padStart(3, '0')}
                </button>
              ))}
            </div>

            {activeDocxLessonObj && (
              <div className="rounded-2xl border border-indigo-400/40 bg-gradient-to-r from-[#1a1634] via-[#1b142d] to-[#23142a] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2 py-0.5 rounded-lg bg-indigo-500/25 border border-indigo-400/45 text-[10.5px] font-black text-indigo-200">
                      📖 Luyện Đọc · HSK {activeDocxLessonObj.hsk} — Bài {String(activeDocxLessonObj.lesson).padStart(3, '0')}
                    </span>
                    <span className="text-[11px] text-slate-400 font-semibold">({activeDocxLessonObj.nos.length} từ duy nhất)</span>
                  </div>
                  <div className="text-base sm:text-lg font-black text-white">{activeDocxLessonObj.zh}</div>
                  <div className="text-xs font-pinyin font-bold text-cyan-300">{activeDocxLessonObj.py}</div>
                  {activeDocxLessonObj.vp && (
                    <div className="text-xs font-black text-pink-300">🗣️ Đọc Việt: {activeDocxLessonObj.vp}</div>
                  )}
                  <div className="text-xs font-bold text-emerald-200">🇻🇳 {activeDocxLessonObj.vi}</div>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap shrink-0">
                  <button
                    type="button"
                    onClick={() => speakChineseWord(activeDocxLessonObj.zh, '', { zhMode: 'natural' })}
                    className="px-3 py-1.5 rounded-xl bg-rose-500/25 hover:bg-rose-500 text-rose-100 hover:text-white border border-rose-400/40 text-xs font-black inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>🇨🇳 Nghe câu</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => speakVietnamese(activeDocxLessonObj.vi)}
                    className="px-3 py-1.5 rounded-xl bg-emerald-500/25 hover:bg-emerald-500 text-emerald-100 hover:text-slate-950 border border-emerald-400/40 text-xs font-black inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>🇻🇳 Đọc Việt</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => speakChineseWord(activeDocxLessonObj.zh, activeDocxLessonObj.vi, { bilingual: true })}
                    className="px-3 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500 text-cyan-100 hover:text-slate-950 border border-cyan-400/40 text-xs font-black cursor-pointer"
                  >
                    🇨🇳🇻🇳 Song ngữ
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Unit Chunker (25 words per unit for quick-appendix & full browse) */}
        {!isShowingGlobal && unitCount > 1 && selectedDocxLesson === 0 && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
            <span className="text-[10.5px] font-black text-slate-400 shrink-0 mr-1">📦 Nhóm 25 từ:</span>
            {Array.from({ length: Math.min(unitCount, 240) }, (_, i) => i + 1).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => { setSelectedUnit(selectedUnit === u ? 0 : u); setSelectedDocxLesson(0); }}
                className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border shrink-0 cursor-pointer ${
                  selectedUnit === u
                    ? 'bg-cyan-500 text-slate-950 border-cyan-300 font-black'
                    : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white hover:border-cyan-400/40'
                }`}
              >
                Nhóm {u}
              </button>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
          <span>
            {isShowingGlobal ? 'Kết quả toàn kho: ' : `${activeLvMeta.code} · `}
            <strong className="text-amber-300">{filteredWords.length.toLocaleString('en-US')}</strong> từ
            {' '}· Trang <strong className="text-white">{safePage}/{totalPages}</strong>
          </span>
          {manifest?.version && (
            <span className="text-[10.5px] text-slate-500 hidden sm:inline">
              Nguồn mở: CTI 2025-11 · CVDICT (CC-BY-SA) · hanviet-pinyin (MIT)
            </span>
          )}
        </div>
      </div>

      {/* 4. LOADING / ERROR / CARDS GRID */}
      {loadError && (
        <div className="rounded-3xl border border-rose-500/45 bg-rose-950/35 p-6 text-center text-sm font-bold text-rose-200">
          ⚠️ {loadError}
        </div>
      )}

      {loading ? (
        <div className="rounded-3xl border border-white/10 bg-[#131020] p-10 text-center text-cyan-300 font-black">
          ⏳ Đang nạp shard từ vựng {activeLvMeta.code} ({activeLvMeta.count.toLocaleString('en-US')} từ)...
        </div>
      ) : visibleWords.length === 0 ? (
        <div className="rounded-3xl border border-white/10 bg-[#131020] p-10 text-center space-y-2">
          <div className="text-3xl">🔍</div>
          <div className="text-sm font-black text-white">Không tìm thấy từ nào khớp bộ lọc</div>
          <p className="text-xs text-slate-400">
            Thử bật <strong>🌐 Toàn kho 11k</strong> hoặc đặt lại bộ lọc trạng thái / chủ đề.
          </p>
        </div>
      ) : (
        <div id="hsk30-vocab-cards-top" data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {visibleWords.map((item) => (
            <Hsk30WordCard
              key={item.n}
              item={item}
              mastered={isWordMasteredBit(masteredBytes, item.n)}
              inSrs={Boolean(srsMap[String(item.n)])}
              toneColors={toneColors}
              onOpenDetail={setDetailItem}
              onToggleMaster={handleToggleMaster}
              onToggleSrs={handleToggleSrs}
            />
          ))}
        </div>
      )}

      {/* 5. PAGINATION */}
      {!loading && totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-center gap-2 pt-2 pb-4">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => { setCurrentPage((p) => Math.max(1, p - 1)); scrollToVocabCards('hsk30-vocab-cards-top', 88); }}
            className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-black text-white disabled:opacity-40 cursor-pointer flex items-center gap-1 hover:border-pink-400"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Trang Trước</span>
          </button>
          <span className="px-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-black text-amber-300 font-mono-code">
            Trang {safePage} / {totalPages}
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => { setCurrentPage((p) => Math.min(totalPages, p + 1)); scrollToVocabCards('hsk30-vocab-cards-top', 88); }}
            className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-black text-white disabled:opacity-40 cursor-pointer flex items-center gap-1 hover:border-pink-400"
          >
            <span>Trang Sau</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* 6. WORD DETAIL MODAL */}
      {detailItem && (
        <ViewportModalPortal onClose={() => setDetailItem(null)} ariaLabel={`Chi tiết từ ${detailItem.s}`}>
          <div className="w-full max-w-2xl max-h-[88vh] overflow-y-auto custom-scrollbar rounded-[28px] border border-pink-400/40 bg-[#141022] p-5 sm:p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                {detailItem.ic && (
                  <div className="w-16 h-16 rounded-2xl shrink-0 bg-pink-400/15 border border-pink-300/35 flex items-center justify-center">
                    <img src={detailItem.ic} alt={detailItem.s} className="w-12 h-12 object-contain" />
                  </div>
                )}
                <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className={`px-2.5 py-0.5 rounded-lg text-[10.5px] font-black border ${(HSK30_LEVEL_META[(detailItem.lv || 1) - 1] || HSK30_LEVEL_META[0]).pill}`}>
                    {(HSK30_LEVEL_META[(detailItem.lv || 1) - 1] || HSK30_LEVEL_META[0]).code} (CTI 2025)
                  </span>
                  <span className="text-xs font-mono-code text-slate-400">#{detailItem.n}</span>
                  {detailItem.ls > 0 && (
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-indigo-500/20 text-indigo-200 border border-indigo-400/40">
                      📖 Bài {String(detailItem.ls).padStart(3, '0')}
                    </span>
                  )}
                  {detailItem.rg === 's' && <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-sky-500/20 text-sky-200 border border-sky-400/35">Khẩu ngữ</span>}
                  {detailItem.rg === 'w' && <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-purple-500/20 text-purple-200 border border-purple-400/35">Văn viết</span>}
                  {detailItem.eh === 1 && <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-500/20 text-amber-200 border border-amber-400/35">Âm cuốn lưỡi (儿化)</span>}
                </div>
                <div className="flex items-baseline gap-2.5 flex-wrap pt-1">
                  <ToneColoredHanzi
                    text={detailItem.s}
                    toneList={detailToneProfile?.items}
                    enabled={toneColors}
                    className="text-3xl sm:text-4xl font-black text-white"
                  />
                  {detailItem.t && <span className="text-base text-slate-400 font-bold">Phồn: {detailItem.t}</span>}
                  {detailToneProfile && <ToneMelodyMini toneList={detailToneProfile.items} compact={false} />}
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <ToneColoredPinyin
                    pinyin={detailItem.p}
                    toneList={detailToneProfile?.items}
                    enabled={toneColors}
                    className="text-base font-pinyin font-bold"
                  />
                  {detailItem.ap?.length > 0 && (
                    <span className="text-sm font-pinyin font-bold text-amber-300">
                      / {detailItem.ap.join(' / ')}
                    </span>
                  )}
                  {detailItem.hv && (
                    <span className="px-2 py-0.5 rounded-lg bg-amber-500/15 border border-amber-400/35 text-xs font-black text-amber-200">
                      Hán–Việt: {detailItem.hv}
                    </span>
                  )}
                </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDetailItem(null)}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                aria-label="Đóng"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Meaning Box with Vietnamese TTS */}
            <div className="p-4 rounded-2xl bg-slate-950/90 border border-white/10 space-y-2">
              <div className="flex items-start justify-between gap-2 flex-wrap">
                <div className="text-base font-black text-pink-100 flex-1">{detailItem.vi}</div>
                <button
                  type="button"
                  onClick={() => speakVietnamese(detailItem.vi)}
                  className="px-2.5 py-1 rounded-xl bg-emerald-500/20 hover:bg-emerald-500 text-emerald-200 hover:text-slate-950 border border-emerald-400/40 text-[11px] font-black inline-flex items-center gap-1 cursor-pointer shrink-0 transition-colors"
                  title="Đọc nghĩa tiếng Việt rõ ràng"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>🇻🇳 Đọc Nghĩa Việt</span>
                </button>
              </div>
              {detailItem.en && <div className="text-xs text-slate-300">🇬🇧 {detailItem.en}</div>}
              <div className="flex flex-wrap gap-2 pt-1 text-[11px] text-slate-300">
                {detailItem.pos && <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800">Từ loại: <strong className="text-cyan-200">{formatPosVi(detailItem.pos)}</strong></span>}
                {detailItem.st > 0 && <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800">Tổng: <strong className="text-white">{detailItem.st} nét</strong></span>}
                {detailItem.mw && <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800">Lượng từ: <strong className="text-emerald-300">{detailItem.mw}</strong></span>}
                {detailItem.q > 0 && <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800">Tần suất: <strong className="text-amber-300">#{detailItem.q.toLocaleString('en-US')}</strong></span>}
              </div>
            </div>

            {/* Merged Multi-Sense / Polyphone Breakdown (Zero Duplicate Hanzi) */}
            {detailItem.senses?.length > 1 && (
              <div className="p-3.5 rounded-2xl bg-fuchsia-950/25 border border-fuchsia-400/35 space-y-2">
                <div className="text-xs font-black text-fuchsia-200 uppercase">
                  🔀 Các Nghĩa &amp; Cách Đọc Khác Nhau Của “{detailItem.s}” (Đã Gộp Không Trùng Từ)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {detailItem.senses.map((sn, sIdx) => (
                    <div key={`${sn.p}-${sIdx}`} className="p-2.5 rounded-xl bg-slate-950/90 border border-white/10 flex items-center gap-2.5">
                      {sn.ic && (
                        <img src={sn.ic} alt={sn.vi} className="w-8 h-8 object-contain shrink-0" />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs font-pinyin font-black text-cyan-300">{sn.p}</span>
                          {sn.vp && <span className="text-[11px] font-black text-pink-300">🗣️ {sn.vp}</span>}
                          {sn.hv && <span className="text-[10px] font-black text-amber-300">({sn.hv})</span>}
                        </div>
                        <div className="text-xs font-bold text-slate-100 leading-snug">{sn.vi}</div>
                        <div className="text-[10px] text-slate-400">
                          {levelTagLabel(sn.lv)}{sn.pos ? ` · ${formatPosVi(sn.pos)}` : ''}{sn.ls ? ` · Bài ${String(sn.ls).padStart(3, '0')}` : ''}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakVietnamese(sn.vi)}
                        className="p-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500 text-emerald-200 hover:text-slate-950 cursor-pointer shrink-0"
                        title="Đọc nghĩa tiếng Việt"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Ultra-Detailed Chinese -> Vietnamese Phonetic Reading & Mouth-Shape Coach */}
            {detailItem.p && (
              <ChineseViReadingCard
                hanzi={detailItem.s}
                pinyin={detailItem.p}
                meaning={detailItem.vi}
                showToneColors={toneColors}
                onWriteChar={(ch) => openInChineseWritingStudio(ch)}
                compact
              />
            )}

            {/* Cross-reference 3 syllabus versions */}
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-2.5 rounded-xl bg-slate-950 border border-cyan-500/30">
                <div className="text-[10px] text-slate-400 font-bold">CTI 11/2025</div>
                <div className="text-xs font-black text-cyan-200 mt-0.5">{levelTagLabel(detailItem.lv)}</div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-950 border border-purple-500/30">
                <div className="text-[10px] text-slate-400 font-bold">GF0025-2021</div>
                <div className="text-xs font-black text-purple-200 mt-0.5">{levelTagLabel(detailItem.g21)}</div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-950 border border-amber-500/30">
                <div className="text-[10px] text-slate-400 font-bold">HSK 2.0 (2012)</div>
                <div className="text-xs font-black text-amber-200 mt-0.5">{levelTagLabel(detailItem.h2)}</div>
              </div>
            </div>

            {/* Character-by-character breakdown (认写分离) */}
            {detailChars.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-black uppercase text-emerald-300 flex items-center gap-1.5">
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Phân Tích Từng Chữ Hán (认写分离 — bấm để tập viết)</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {detailChars.map((dc, i) => (
                    <button
                      key={`${dc.char}-${i}`}
                      type="button"
                      onClick={() => openInChineseWritingStudio(dc.char)}
                      className="p-2.5 rounded-2xl bg-slate-950 border border-white/10 hover:border-emerald-400 text-center cursor-pointer transition-colors"
                    >
                      <div className="text-2xl font-black text-white">{dc.char}</div>
                      {dc.hv && <div className="text-[10.5px] font-black text-amber-300">{dc.hv}</div>}
                      {dc.pinyin && <div className="text-[10px] font-pinyin text-cyan-300">{dc.pinyin}</div>}
                      <div className="text-[9.5px] text-slate-400 mt-0.5">
                        {dc.strokes > 0 ? `${dc.strokes} nét` : ''}{dc.radical ? ` · Bộ ${dc.radical}` : ''}
                      </div>
                      <div className="text-[9px] font-bold mt-1 flex items-center justify-center gap-1 flex-wrap">
                        {dc.readLv > 0 && <span className="px-1 rounded bg-sky-500/15 text-sky-200">Đọc B{dc.readLv === 7 ? '7-9' : dc.readLv}</span>}
                        {dc.writeLv > 0 && <span className="px-1 rounded bg-emerald-500/15 text-emerald-200">Viết B{dc.writeLv === 7 ? '7-9' : dc.writeLv}</span>}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Official Example */}
            {detailItem.ex?.[0] && (
              <div className="p-4 rounded-2xl bg-[#1a1530] border border-pink-400/25 space-y-1.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-[11px] font-black uppercase text-pink-300">💬 Câu Ví Dụ Ngữ Cảnh</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => speakChineseWord(detailItem.ex[0], '', { zhMode: 'natural' })}
                      className="px-2.5 py-1 rounded-xl bg-rose-500/20 hover:bg-rose-500 text-rose-200 hover:text-white text-[11px] font-black flex items-center gap-1 cursor-pointer"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      <span>🇨🇳 Nghe Câu</span>
                    </button>
                    {detailItem.ex[2] && (
                      <button
                        type="button"
                        onClick={() => speakVietnamese(detailItem.ex[2])}
                        className="px-2.5 py-1 rounded-xl bg-emerald-500/20 hover:bg-emerald-500 text-emerald-200 hover:text-slate-950 text-[11px] font-black flex items-center gap-1 cursor-pointer"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        <span>🇻🇳 Đọc Việt</span>
                      </button>
                    )}
                  </div>
                </div>
                <div className="text-base sm:text-lg font-bold text-white leading-relaxed">
                  <HighlightedZhExample exampleZh={detailItem.ex[0]} hanzi={detailItem.s} />
                </div>
                {detailItem.ex[1] && (
                  <div className="space-y-0.5">
                    <div className="text-xs font-pinyin text-cyan-300">{detailItem.ex[1]}</div>
                    <div className="text-xs font-bold text-pink-300">
                      🗣️ Đọc Việt: {convertPinyinSentenceToVi(detailItem.ex[1], { hanziContext: detailItem.ex[0] || '' })}
                    </div>
                  </div>
                )}
                {detailItem.ex[2] && <div className="text-xs text-emerald-200 font-semibold">🇻🇳 {detailItem.ex[2]}</div>}
                {detailItem.ex[3] && <div className="text-xs text-slate-300">🇬🇧 {detailItem.ex[3]}</div>}
              </div>
            )}

            {detailItem.cf?.length > 0 && (
              <div className="text-xs text-amber-200 bg-amber-950/30 border border-amber-500/30 rounded-xl p-2.5">
                ⚠️ <strong>Dễ nhầm với:</strong> {detailItem.cf.join(' · ')}
              </div>
            )}

            {/* Modal Footer */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10">
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => speakChineseWord(detailItem.s, '', { zhMode: 'natural' })}
                  className="px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
                >
                  <Volume2 className="h-4 w-4" />
                  <span>🇨🇳 Đọc Từ</span>
                </button>
                <button
                  type="button"
                  onClick={() => speakVietnamese(detailItem.vi)}
                  className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
                >
                  <Volume2 className="h-4 w-4" />
                  <span>🇻🇳 Đọc Việt</span>
                </button>
                <button
                  type="button"
                  onClick={() => speakSuperDetailedWord(detailItem)}
                  className="px-3 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 hover:brightness-110 text-slate-950 text-xs font-black flex items-center gap-1.5 cursor-pointer"
                  title="Đọc trọn gói: Trung chuẩn → Trung chậm → Hán–Việt & Nghĩa Việt → Ví dụ Trung–Việt"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>🔊 Siêu Chi Tiết</span>
                </button>
                <button
                  type="button"
                  onClick={() => openInChineseWritingStudio(detailItem.s)}
                  className="px-3 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
                >
                  <PenTool className="h-4 w-4" />
                  <span>Tập Viết</span>
                </button>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleToggleSrs(detailItem.n)}
                  className={`px-3 py-2 rounded-xl text-xs font-black border cursor-pointer ${
                    srsMap[String(detailItem.n)]
                      ? 'bg-cyan-500/25 text-cyan-100 border-cyan-400'
                      : 'bg-slate-900 text-slate-300 border-slate-700'
                  }`}
                >
                  {srsMap[String(detailItem.n)] ? '✓ Đang ôn SRS' : '+ Thêm SRS'}
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleMaster(detailItem)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-black cursor-pointer ${
                    isWordMasteredBit(masteredBytes, detailItem.n)
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-amber-400 text-slate-950'
                  }`}
                >
                  {isWordMasteredBit(masteredBytes, detailItem.n) ? '✅ Đã Thuộc' : '⭐ Đánh Dấu Thuộc'}
                </button>
              </div>
            </div>
          </div>
        </ViewportModalPortal>
      )}

      {/* 7. BUILT-IN SRS FLASHCARD MODAL */}
      {flashcardState && (
        <ViewportModalPortal onClose={() => setFlashcardState(null)} ariaLabel="Ôn tập Flashcard SRS HSK 3.0">
          <div className="w-full max-w-lg rounded-[28px] border border-pink-400/45 bg-[#151024] p-5 sm:p-6 shadow-2xl space-y-4 text-center">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-pink-300">
                <Sparkles className="h-3.5 w-3.5 inline mr-1" />
                Lật Thẻ SRS · {flashcardState.done ? flashcardState.items.length : flashcardState.idx + 1}/{flashcardState.items.length}
              </span>
              <button type="button" onClick={() => setFlashcardState(null)} className="p-1.5 rounded-lg bg-slate-800 text-slate-200 cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>

            {flashcardState.done ? (
              <div className="py-8 space-y-3">
                <div className="text-5xl">🎉</div>
                <h3 className="text-xl font-black text-white">Hoàn thành phiên ôn {flashcardState.items.length} thẻ!</h3>
                <p className="text-xs text-slate-300">Lịch ôn SRS (D1/D3/D7/D14/D30) đã được lưu &amp; cộng +5 ⭐.</p>
                <button
                  type="button"
                  onClick={() => setFlashcardState(null)}
                  className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 text-xs font-black cursor-pointer"
                >
                  Quay Lại Kho Từ
                </button>
              </div>
            ) : (() => {
              const w = flashcardState.items[flashcardState.idx];
              return (
                <>
                  <div
                    onClick={() => setFlashcardState((p) => ({ ...p, flipped: !p.flipped }))}
                    className="min-h-[240px] rounded-3xl border border-white/15 bg-slate-950/90 p-6 flex flex-col items-center justify-center gap-3 cursor-pointer"
                  >
                    {w.ic && (
                      <img src={w.ic} alt={w.s} className="w-14 h-14 object-contain" />
                    )}
                    <div className="text-5xl font-black text-white">{w.s}</div>
                    {w.t && <div className="text-sm text-slate-400">Phồn: {w.t}</div>}
                    {(flashcardState.flipped || flashcardState.showPinyin) && (
                      <div className="space-y-0.5">
                        <div className="text-lg font-pinyin font-bold text-cyan-300">{w.p}</div>
                        {w.vp && <div className="text-xs font-black text-pink-300">🗣️ {w.vp}</div>}
                      </div>
                    )}
                    <div className="flex items-center gap-1.5 flex-wrap justify-center">
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); speakChineseWord(w.s); }}
                        className="px-3 py-1.5 rounded-xl bg-rose-500/20 text-rose-200 border border-rose-400/40 text-xs font-black cursor-pointer"
                      >
                        <Volume2 className="h-3.5 w-3.5 inline mr-1" /> 🇨🇳 Trung
                      </button>
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); speakVietnamese(w.vi); }}
                        className="px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-200 border border-emerald-400/40 text-xs font-black cursor-pointer"
                      >
                        <Volume2 className="h-3.5 w-3.5 inline mr-1" /> 🇻🇳 Việt
                      </button>
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); speakChineseWord(w.s, w.vi, { bilingual: true }); }}
                        className="px-3 py-1.5 rounded-xl bg-cyan-500/20 text-cyan-200 border border-cyan-400/40 text-xs font-black cursor-pointer"
                      >
                        🇨🇳🇻🇳 Song ngữ
                      </button>
                    </div>

                    {flashcardState.flipped ? (
                      <div className="pt-3 border-t border-white/10 w-full space-y-1.5">
                        {w.hv && <div className="text-xs font-black text-amber-300">{w.hv}</div>}
                        <div className="text-base font-black text-emerald-200">{w.vi}</div>
                        {w.en && <div className="text-xs text-slate-400">{w.en}</div>}
                        {w.ex?.[0] && (
                          <div className="text-xs text-slate-200 pt-1">
                            “{w.ex[0]}”
                            {(w.ex[2] || w.ex[3]) && <div className="text-[11px] text-slate-400">{w.ex[2] || w.ex[3]}</div>}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="text-xs text-slate-400 pt-2">👆 Bấm vào thẻ để lật xem nghĩa &amp; chấm mức nhớ</div>
                    )}
                  </div>

                  {flashcardState.flipped ? (
                    <div className="grid grid-cols-4 gap-2">
                      <button type="button" onClick={() => handleGradeFlashcard('again')} className="py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500 text-rose-200 hover:text-white border border-rose-400/40 text-xs font-black cursor-pointer">Quên</button>
                      <button type="button" onClick={() => handleGradeFlashcard('hard')} className="py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500 text-amber-200 hover:text-slate-950 border border-amber-400/40 text-xs font-black cursor-pointer">Khó</button>
                      <button type="button" onClick={() => handleGradeFlashcard('good')} className="py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500 text-emerald-200 hover:text-slate-950 border border-emerald-400/40 text-xs font-black cursor-pointer">Tốt</button>
                      <button type="button" onClick={() => handleGradeFlashcard('easy')} className="py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500 text-cyan-200 hover:text-slate-950 border border-cyan-400/40 text-xs font-black cursor-pointer">Dễ</button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setFlashcardState((p) => ({ ...p, showPinyin: !p.showPinyin }))}
                      className="text-xs font-bold text-cyan-300 underline cursor-pointer"
                    >
                      {flashcardState.showPinyin ? 'Ẩn Pinyin gợi ý' : 'Hiện Pinyin gợi ý'}
                    </button>
                  )}
                </>
              );
            })()}
          </div>
        </ViewportModalPortal>
      )}

      {/* 8. BUILT-IN QUICK 10-QUESTION QUIZ MODAL */}
      {quizState && (
        <ViewportModalPortal onClose={() => setQuizState(null)} ariaLabel="Quiz nhanh từ vựng HSK 3.0">
          <div className="w-full max-w-lg rounded-[28px] border border-amber-400/45 bg-[#151024] p-5 sm:p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-amber-300">
                ⚡ Quiz Nhanh · {quizState.done ? quizState.questions.length : quizState.idx + 1}/{quizState.questions.length} · Điểm: {quizState.score}
              </span>
              <button type="button" onClick={() => setQuizState(null)} className="p-1.5 rounded-lg bg-slate-800 text-slate-200 cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>

            {quizState.done ? (
              <div className="py-6 text-center space-y-3">
                <div className="text-5xl">{quizState.score >= 7 ? '🏆' : '💪'}</div>
                <h3 className="text-xl font-black text-white">Kết quả: {quizState.score}/{quizState.questions.length}</h3>
                <div className="flex items-center justify-center gap-2">
                  <button type="button" onClick={startQuickQuiz} className="px-4 py-2 rounded-xl bg-amber-400 text-slate-950 text-xs font-black cursor-pointer flex items-center gap-1">
                    <RotateCcw className="h-3.5 w-3.5" /> Chơi Lại
                  </button>
                  <button type="button" onClick={() => setQuizState(null)} className="px-4 py-2 rounded-xl bg-slate-800 text-white text-xs font-black cursor-pointer">
                    Đóng
                  </button>
                </div>
              </div>
            ) : (() => {
              const q = quizState.questions[quizState.idx];
              return (
                <div className="space-y-3">
                  <div className="p-5 rounded-2xl bg-slate-950 border border-white/10 text-center space-y-1.5">
                    <div className="text-4xl font-black text-white">{q.word.s}</div>
                    <div className="text-sm font-pinyin text-cyan-300">{q.word.p}</div>
                    <button type="button" onClick={() => speakChineseWord(q.word.s)} className="px-2.5 py-1 rounded-lg bg-rose-500/20 text-rose-200 text-xs font-black cursor-pointer">
                      <Volume2 className="h-3.5 w-3.5 inline mr-1" /> Nghe
                    </button>
                  </div>
                  <div className="space-y-2">
                    {q.opts.map((opt, oIdx) => {
                      const answered = quizState.chosen !== null;
                      const isSel = quizState.chosen === oIdx;
                      const isOk = oIdx === q.correctIdx;
                      let cls = 'bg-slate-950 border-slate-800 hover:border-amber-400 text-white';
                      if (answered && isOk) cls = 'bg-emerald-950/70 border-emerald-400 text-emerald-100';
                      else if (answered && isSel && !isOk) cls = 'bg-rose-950/70 border-rose-500 text-rose-100';
                      return (
                        <button
                          key={opt.n}
                          type="button"
                          disabled={answered}
                          onClick={() => setQuizState((p) => ({
                            ...p,
                            chosen: oIdx,
                            score: oIdx === q.correctIdx ? p.score + 1 : p.score
                          }))}
                          className={`w-full p-3 rounded-xl border text-left text-xs sm:text-sm font-bold flex items-center justify-between gap-2 cursor-pointer ${cls}`}
                        >
                          <span>{opt.vi.split(';').slice(0, 2).join('; ')}</span>
                          {answered && isOk && <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />}
                          {answered && isSel && !isOk && <XCircle className="h-4 w-4 text-rose-400 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                  {quizState.chosen !== null && (
                    <button
                      type="button"
                      onClick={() => setQuizState((p) => {
                        const next = p.idx + 1;
                        if (next >= p.questions.length) {
                          if (p.score >= 6) { try { awardLearningStars(4, 'hsk30_quick_quiz', `${p.score}/${p.questions.length}`); } catch {} }
                          return { ...p, done: true };
                        }
                        return { ...p, idx: next, chosen: null };
                      })}
                      className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 text-xs font-black cursor-pointer"
                    >
                      {quizState.idx + 1 >= quizState.questions.length ? 'Xem Kết Quả' : 'Câu Tiếp Theo →'}
                    </button>
                  )}
                </div>
              );
            })()}
          </div>
        </ViewportModalPortal>
      )}
    </div>
  );
}
