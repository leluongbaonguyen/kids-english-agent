import React, { useState, useMemo, useCallback, Suspense } from 'react';
import { lazyWithRetry } from '../utils/lazyWithRetry.js';
import {
  Search,
  Volume2,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Crown
} from 'lucide-react';
import {
  CHINESE_THEORY_DOMAINS,
  CHINESE_MEASURE_WORDS,
  CHINESE_CHENGYU_LIST,
  CHINESE_THEORY_QUIZ_BANK,
  CHINESE_THEORY_STATS
} from '../data/chineseTheoryEncyclopedia.js';
import { getUniversalTheoryQuizItems } from '../constants/universal2000ExerciseBank.js';
import { ALL_214_KANGXI_RADICALS, KANGXI_STROKE_GROUPS } from '../data/kangxi214Radicals.js';
import {
  speakChineseWord,
  speakChineseDetailed,
  speakVietnameseDetailed,
  speakSpeakerSequence,
  stopSpeaking
} from '../services/nativeSpeechEngine.js';
import {
  buildSuperDetailedTheoryLecture,
  cleanTheoryTextForVietnameseTts
} from '../utils/theorySpeechBuilder.js';
import {
  isGlobalAutoReadEnabled,
  triggerAutoRead
} from '../services/globalAutoReadEngine.js';
import { awardLearningStars } from '../services/learningProgressHub.js';
import { recordDetailedMistake } from '../services/mistakeNotebookService.js';
import { loadUiSlice, saveUiSlice, recordUserAction } from '../services/userStateVault.js';
import { playMatchSound, playMismatchSound, playClickSound } from '../utils/gameAudio.js';
import TheoryFlipBookReader from './TheoryFlipBookReader.jsx';
import { convertPinyinSentenceToVi } from '../utils/pinyinToVi.js';
import { openStudyClockStudio } from '../services/studyTimerService.js';
import FoldableSection from './FoldableSection.jsx';
import { useLearnerStageAccess, submitTheoryUnlockRequest } from '../services/learnerStageEngine.js';

// True Lazy Loading with automatic chunk-mismatch retry/recovery
const ChineseWritingStudio = lazyWithRetry(() => import('./ChineseWritingStudio.jsx'));

const STORAGE_KEY_ZH_MASTERED = 'kids_zh_theory_mastered_v1';

const TIER_FILTERS = [
  { id: 'all', label: '🌐 Tất Cả (HSK 1 → 9)' },
  { id: 'basic', label: '🌱 Sơ Cấp (HSK 1–3)' },
  { id: 'core', label: '⚡ Xương Sống (HSK 3–5)' },
  { id: 'advanced', label: '🚀 Nâng Cao (HSK 4–6)' },
  { id: 'master', label: '👑 Siêu Nâng Cao (HSK 6 & 7–9)' }
];

export default function ChineseTheoryMasterPage({ addToast, onNavigateTab }) {
  const stageAccess = useLearnerStageAccess();
  const [requestedZhKeys, setRequestedZhKeys] = useState(() => new Set());
  const [showLockedZhDrawer, setShowLockedZhDrawer] = useState(false);

  const allowedZhDomains = useMemo(
    () => CHINESE_THEORY_DOMAINS.filter((d) => stageAccess.canAccessZhTheoryDomain(d.id, d.tier)),
    [stageAccess]
  );
  const lockedZhDomains = useMemo(
    () => CHINESE_THEORY_DOMAINS.filter((d) => !stageAccess.canAccessZhTheoryDomain(d.id, d.tier)),
    [stageAccess]
  );

  const handleRequestUnlockZhDomain = useCallback(async (domain) => {
    if (!domain?.id) return;
    try {
      const res = await submitTheoryUnlockRequest({
        requestKind: 'theory_domain_zh',
        targetKey: domain.id,
        targetLabel: `Lý Thuyết Trung: ${domain.title}`,
        reason: 'Học viên Cấp 1 xin Ba Mẹ / Admin mở thêm chuyên đề lý thuyết Tiếng Trung.'
      });
      setRequestedZhKeys((prev) => new Set([...prev, domain.id]));
      addToast?.(
        res?.alreadyPending
          ? `⏳ Yêu cầu mở "${domain.title}" đang chờ Ba Mẹ / Admin duyệt!`
          : `💌 Đã gửi yêu cầu xin Ba Mẹ & Admin mở khóa "${domain.title}"!`,
        'success'
      );
    } catch (err) {
      addToast?.(err?.message || 'Không gửi được yêu cầu mở khóa.', 'error');
    }
  }, [addToast]);

  const initialUi = useMemo(() => loadUiSlice('zh_theory_master', {}), []);
  const [subTab, setSubTab] = useState(() => initialUi.subTab || 'encyclopedia'); // 'encyclopedia' | 'measure' | 'radicals' | 'writing' | 'chengyu' | 'quiz'
  const [readMode, setReadMode] = useState(() => initialUi.readMode || 'book'); // 'book' | 'list'
  const [tierFilter, setTierFilter] = useState(() => initialUi.tierFilter || 'all');
  const [searchQuery, setSearchQuery] = useState(() => initialUi.searchQuery || '');
  const [selectedDomainId, setSelectedDomainId] = useState(
    () => initialUi.selectedDomainId || CHINESE_THEORY_DOMAINS[0].id
  );
  const [slowSpeech, setSlowSpeech] = useState(() => initialUi.slowSpeech ?? false);
  const [targetWriteChar, setTargetWriteChar] = useState(() => initialUi.targetWriteChar || '好');

  const [masteredTopics, setMasteredTopics] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY_ZH_MASTERED) || '[]');
      return new Set(Array.isArray(saved) ? saved : []);
    } catch {
      return new Set();
    }
  });

  const [mwSearch, setMwSearch] = useState(() => initialUi.mwSearch || '');
  const [radSearch, setRadSearch] = useState(() => initialUi.radSearch || '');
  const [radStrokeFilter, setRadStrokeFilter] = useState(() => initialUi.radStrokeFilter || 'all');
  const [radVisibleLimit, setRadVisibleLimit] = useState(36);
  const [cySearch, setCySearch] = useState(() => initialUi.cySearch || '');
  const [revealedChecks, setRevealedChecks] = useState({});
  const [activeLectureTopicId, setActiveLectureTopicId] = useState(null);
  const [lectureStepLabel, setLectureStepLabel] = useState('');

  React.useEffect(() => () => {
    stopSpeaking();
  }, []);

  // Full-System Auto-Read: automatically pronounce active domain's flagship Mandarin example when switching domains
  const autoReadZhMountedRef = React.useRef(false);
  React.useEffect(() => {
    if (!autoReadZhMountedRef.current) {
      autoReadZhMountedRef.current = true;
      return;
    }
    if (!isGlobalAutoReadEnabled()) return;
    const dom = CHINESE_THEORY_DOMAINS.find((d) => d.id === selectedDomainId);
    const firstEx = dom?.topics?.[0]?.examples?.[0]?.zh;
    if (firstEx) {
      triggerAutoRead(firstEx, { lang: 'zh', slow: slowSpeech, delayMs: 260, source: 'zh_theory' });
    }
  }, [selectedDomainId, slowSpeech]);

  // Quiz state
  const [quizIdx, setQuizIdx] = useState(() => Number(initialUi.quizIdx) || 0);
  const [quizAnswer, setQuizAnswer] = useState(null);
  const [quizStats, setQuizStats] = useState(() => initialUi.quizStats || { correct: 0, total: 0 });

  React.useEffect(() => {
    saveUiSlice('zh_theory_master', {
      subTab,
      readMode,
      tierFilter,
      searchQuery,
      selectedDomainId,
      slowSpeech,
      targetWriteChar,
      mwSearch,
      radSearch,
      radStrokeFilter,
      cySearch,
      quizIdx,
      quizStats
    });
  }, [
    subTab,
    readMode,
    tierFilter,
    searchQuery,
    selectedDomainId,
    slowSpeech,
    targetWriteChar,
    mwSearch,
    radSearch,
    radStrokeFilter,
    cySearch,
    quizIdx,
    quizStats
  ]);

  const toggleMasteredTopic = useCallback((topicId, topicTitle) => {
    setMasteredTopics((prev) => {
      const next = new Set(prev);
      if (next.has(topicId)) {
        next.delete(topicId);
      } else {
        next.add(topicId);
        playMatchSound();
        awardLearningStars(2, 'chinese_theory', `Nắm vững lý thuyết Tiếng Trung: ${topicTitle}`);
        addToast?.(`⭐ +2 Sao! Đã đánh dấu nắm vững "${topicTitle}"`, 'success');
      }
      try {
        localStorage.setItem(STORAGE_KEY_ZH_MASTERED, JSON.stringify([...next]));
      } catch {}
      return next;
    });
  }, [addToast]);

  const speakZh = useCallback((zhText, pinyin = '') => {
    if (!zhText) return;
    setActiveLectureTopicId(null);
    speakChineseWord(zhText, pinyin, { slow: slowSpeech, zhMode: 'natural', delayMs: 0 });
  }, [slowSpeech]);

  const speakViTheory = useCallback((text) => {
    const clean = cleanTheoryTextForVietnameseTts(text);
    if (!clean) return;
    setActiveLectureTopicId(null);
    speakVietnameseDetailed(clean, { slow: slowSpeech, delayMs: 0 });
  }, [slowSpeech]);

  const handleToggleTopicLecture = useCallback((topic, domain) => {
    if (activeLectureTopicId === topic.id) {
      stopSpeaking();
      setActiveLectureTopicId(null);
      setLectureStepLabel('');
      return;
    }
    const turns = buildSuperDetailedTheoryLecture(topic, domain, 'zh', {
      includeQuickAnswer: Boolean(revealedChecks[topic.id]),
      slow: slowSpeech
    });
    if (turns.length === 0) return;
    setActiveLectureTopicId(topic.id);
    setLectureStepLabel(`1/${turns.length}: ${turns[0].label}`);
    speakSpeakerSequence(turns, {
      gapMs: 360,
      onStep: (idx, turn) => {
        if (idx >= 0 && turn) {
          setLectureStepLabel(`${idx + 1}/${turns.length}: ${turn.label}`);
        }
      },
      onEnd: () => {
        setActiveLectureTopicId(null);
        setLectureStepLabel('');
      }
    });
  }, [activeLectureTopicId, revealedChecks, slowSpeech]);

  // Filtered Domains & Topics (strictly scoped by Stage 1 Kids age-safe policy; 100% open for Stages 2–4!)
  const visibleDomains = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allowedZhDomains.filter((d) => {
      if (tierFilter !== 'all' && d.tier !== tierFilter) return false;
      if (!q) return true;
      if (d.title.toLowerCase().includes(q) || d.summary.toLowerCase().includes(q)) return true;
      return d.topics.some(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.formulas.some((f) => f.toLowerCase().includes(q)) ||
          t.details.some((dt) => dt.toLowerCase().includes(q)) ||
          (t.bilingualSummary && t.bilingualSummary.toLowerCase().includes(q)) ||
          (t.memoryTip && t.memoryTip.toLowerCase().includes(q)) ||
          (t.signalWords && t.signalWords.some((s) => s.toLowerCase().includes(q))) ||
          (t.comparisonTable?.rows?.some((r) => r.some((cell) => String(cell).toLowerCase().includes(q)))) ||
          t.examples.some((ex) => ex.zh.toLowerCase().includes(q) || ex.pinyin.toLowerCase().includes(q) || ex.vi.toLowerCase().includes(q)) ||
          (t.trap && t.trap.toLowerCase().includes(q))
      );
    });
  }, [allowedZhDomains, tierFilter, searchQuery]);

  const activeDomain = useMemo(() => {
    return visibleDomains.find((d) => d.id === selectedDomainId) || visibleDomains[0] || null;
  }, [visibleDomains, selectedDomainId]);

  const activeTopics = useMemo(() => {
    if (!activeDomain) return [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return activeDomain.topics;
    const matches = activeDomain.topics.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.formulas.some((f) => f.toLowerCase().includes(q)) ||
        t.details.some((dt) => dt.toLowerCase().includes(q)) ||
        (t.bilingualSummary && t.bilingualSummary.toLowerCase().includes(q)) ||
        (t.memoryTip && t.memoryTip.toLowerCase().includes(q)) ||
        (t.signalWords && t.signalWords.some((s) => s.toLowerCase().includes(q))) ||
        (t.comparisonTable?.rows?.some((r) => r.some((cell) => String(cell).toLowerCase().includes(q)))) ||
        t.examples.some((ex) => ex.zh.toLowerCase().includes(q) || ex.pinyin.toLowerCase().includes(q) || ex.vi.toLowerCase().includes(q)) ||
        (t.trap && t.trap.toLowerCase().includes(q))
    );
    return matches.length > 0 ? matches : activeDomain.topics;
  }, [activeDomain, searchQuery]);

  const filteredMw = useMemo(() => {
    const q = mwSearch.trim().toLowerCase();
    if (!q) return CHINESE_MEASURE_WORDS;
    return CHINESE_MEASURE_WORDS.filter(
      (m) =>
        m.mw.toLowerCase().includes(q) ||
        (m.pinyin && m.pinyin.toLowerCase().includes(q)) ||
        (m.category && m.category.toLowerCase().includes(q)) ||
        m.usage.toLowerCase().includes(q) ||
        m.ex.toLowerCase().includes(q) ||
        (m.exVi && m.exVi.toLowerCase().includes(q))
    );
  }, [mwSearch]);

  const filteredRadicals = useMemo(() => {
    const q = radSearch.trim().toLowerCase();
    return ALL_214_KANGXI_RADICALS.filter((r) => {
      if (radStrokeFilter !== 'all' && r.strokes !== Number(radStrokeFilter)) return false;
      if (!q) return true;
      return (
        String(r.id) === q ||
        r.rad.toLowerCase().includes(q) ||
        (r.variants && r.variants.toLowerCase().includes(q)) ||
        r.hv.toLowerCase().includes(q) ||
        r.pinyin.toLowerCase().includes(q) ||
        r.meaning.toLowerCase().includes(q) ||
        r.ex.toLowerCase().includes(q)
      );
    });
  }, [radSearch, radStrokeFilter]);

  const filteredChengyu = useMemo(() => {
    const q = cySearch.trim().toLowerCase();
    if (!q) return CHINESE_CHENGYU_LIST;
    return CHINESE_CHENGYU_LIST.filter(
      (c) =>
        c.zh.toLowerCase().includes(q) ||
        c.pinyin.toLowerCase().includes(q) ||
        c.hv.toLowerCase().includes(q) ||
        c.meaning.toLowerCase().includes(q)
    );
  }, [cySearch]);

  const [quizBankFilter, setQuizBankFilter] = useState('all'); // 'all' | 'core' | 'daily_comm' | 'academic'
  const universalZhQuizzes = useMemo(() => getUniversalTheoryQuizItems('zh'), []);
  const activeQuizBank = useMemo(() => {
    if (quizBankFilter === 'core') return CHINESE_THEORY_QUIZ_BANK;
    if (quizBankFilter === 'daily_comm') return universalZhQuizzes.filter((q) => q.register === 'daily_comm');
    if (quizBankFilter === 'academic') return universalZhQuizzes.filter((q) => q.register === 'academic');
    return [...CHINESE_THEORY_QUIZ_BANK, ...universalZhQuizzes];
  }, [quizBankFilter, universalZhQuizzes]);
  const totalZhTheoryQuizzes = CHINESE_THEORY_STATS.totalQuizzes + universalZhQuizzes.length;

  const currentQuiz = activeQuizBank[quizIdx % Math.max(1, activeQuizBank.length)];

  const handleSelectQuizOption = (opt) => {
    if (quizAnswer !== null || !currentQuiz) return;
    setQuizAnswer(opt);
    const isCorrect = opt === currentQuiz.answer;
    setQuizStats((s) => ({
      correct: s.correct + (isCorrect ? 1 : 0),
      total: s.total + 1
    }));
    if (isCorrect) {
      playMatchSound();
      awardLearningStars(3, 'chinese_theory_quiz', `Trả lời đúng lý thuyết Tiếng Trung ${currentQuiz.level}`);
      addToast?.('🎉 Chính xác tuyệt đối! +3 ⭐', 'success');
    } else {
      playMismatchSound();
      try {
        recordDetailedMistake({
          exercise: {
            uid: `zh_theory:${currentQuiz.id || quizIdx}`,
            mode: 'grammar_theory',
            lang: 'zh',
            level: currentQuiz.level || 'HSK 1–9',
            term: currentQuiz.answer || '',
            phonetic: currentQuiz.pinyin || '',
            meaning: currentQuiz.explanation || '',
            prompt: currentQuiz.question || currentQuiz.prompt || '',
            subPrompt: currentQuiz.pinyin || currentQuiz.topic || '',
            sentence: currentQuiz.sentence || '',
            sentenceVi: currentQuiz.explanation || '',
            explanation: currentQuiz.explanation || '',
            answerDisplay: currentQuiz.answer || '',
            options: (currentQuiz.options || []).map((lbl, oi) => ({
              id: `zht_${oi}`,
              label: String(lbl),
              isCorrect: lbl === currentQuiz.answer
            }))
          },
          chosenAnswer: opt,
          elapsedSec: 0,
          source: 'zh_theory',
          sourceLabel: `🏮 Lý Thuyết Trung (${currentQuiz.level || 'HSK'})`
        });
      } catch {}
    }
  };

  return (
    <div className="w-full mx-auto space-y-4 sm:space-y-5">
      {/* Hero Banner — Symmetrically Centered & Foldable */}
      <FoldableSection
        id="zh_theory_hero"
        scope="zh_theory"
        title="Bách Khoa Lý Thuyết Tiếng Trung Toàn Tập (HSK 1 → 9)"
        subtitle={`${CHINESE_THEORY_STATS.totalDomains} chuyên đề • ${CHINESE_THEORY_STATS.totalTopics} chủ điểm • 214 Bộ Thủ & ${CHINESE_THEORY_STATS.totalChengyu} Thành Ngữ`}
        icon="🀄"
        badge={`✅ ${masteredTopics.size}/${CHINESE_THEORY_STATS.totalTopics} Chủ Điểm`}
        accent="rose"
        compactHeader
        defaultOpen={true}
        summaryChips={[
          `Đã nắm: ${masteredTopics.size}/${CHINESE_THEORY_STATS.totalTopics}`,
          `${CHINESE_THEORY_STATS.totalDomains} Chuyên đề`,
          `214 Bộ Thủ • ${CHINESE_THEORY_STATS.totalChengyu} Thành ngữ`
        ]}
      >
      <div className="space-y-4">
        <div className="flex flex-col items-center text-center gap-3.5">
          <div className="space-y-2 max-w-3xl mx-auto">
            <div className="flex flex-wrap items-center justify-center gap-2">
              <div className="inline-flex items-center justify-center gap-2 px-3.5 py-1 rounded-full bg-rose-500/15 border border-rose-400/35 text-rose-300 text-[11px] font-black uppercase tracking-wider">
                <Crown className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <span>Bách Khoa Toàn Thư Ngữ Pháp &amp; Lý Thuyết Tiếng Trung</span>
              </div>
              {onNavigateTab && (
                <button
                  type="button"
                  data-zh-theory-connected-link="true"
                  onClick={() => {
                    try {
                      sessionStorage.setItem('kids_phonetics_target_tab', 'connected');
                      sessionStorage.setItem('kids_connected_speech_lang', 'zh');
                    } catch {}
                    onNavigateTab('phonetics');
                  }}
                  className="px-3.5 py-1 rounded-full bg-gradient-to-r from-rose-500/25 to-amber-500/25 hover:brightness-110 border border-amber-300/60 text-amber-100 text-[11px] font-black cursor-pointer"
                >
                  🔗 Nối Âm 啊, Hợp Âm &amp; Bỏ Từ Giao Tiếp (37 Mẫu) →
                </button>
              )}
            </div>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-black text-white font-heading text-balance">
              Kho Lý Thuyết Tiếng Trung Toàn Tập (HSK 1 → HSK 6 &amp; Bậc 7–9) 🀄
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-3xl mx-auto text-pretty">
              Hệ thống hóa {CHINESE_THEORY_STATS.totalDomains} chuyên đề lõi ({CHINESE_THEORY_STATS.totalTopics} chủ điểm song ngữ ZH ↔ VI, {CHINESE_THEORY_STATS.totalTables} bảng so sánh, {CHINESE_THEORY_STATS.totalQuickChecks} bài tự kiểm tra), {CHINESE_THEORY_STATS.totalMeasureWords} Lượng từ vàng, trọn bộ <strong className="text-amber-300">214 Bộ Thủ Khang Hy</strong>, Studio Luyện Viết Nét Chữ Hán &amp; {CHINESE_THEORY_STATS.totalChengyu} Thành ngữ Tứ tự.
            </p>
          </div>

          {/* EXACT 4 EVEN HERO CONTROLS (2x2 mobile / 4x1 desktop) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 w-full max-w-3xl mx-auto">
            <div className="w-full px-3 py-2 rounded-2xl bg-emerald-500/15 border border-emerald-400/40 text-emerald-200 text-xs font-black flex items-center justify-center text-center truncate">
              ✅ Đã nắm: {masteredTopics.size}/{CHINESE_THEORY_STATS.totalTopics}
            </div>
            <button
              type="button"
              onClick={() => setSlowSpeech((s) => !s)}
              className={`w-full px-3 py-2 rounded-2xl text-xs font-black border cursor-pointer transition text-center truncate ${
                slowSpeech
                  ? 'bg-cyan-500/25 border-cyan-400 text-cyan-200'
                  : 'bg-slate-900 border-white/15 text-slate-300'
              }`}
            >
              {slowSpeech ? '🐢 Đọc Chậm: BẬT' : '🔊 Tốc Độ Chuẩn'}
            </button>
            <button
              type="button"
              onClick={() => openStudyClockStudio({ subjectId: 'chinese', tab: 'clock' })}
              className="w-full px-3 py-2 rounded-2xl bg-cyan-500/15 hover:bg-cyan-500/30 border border-cyan-400/40 text-cyan-200 text-xs font-black cursor-pointer text-center truncate"
            >
              ⏱️ Đồng Hồ 3D
            </button>
            {onNavigateTab ? (
              <div className="flex items-center gap-1.5 w-full">
                <button
                  type="button"
                  onClick={() => onNavigateTab?.('english_theory')}
                  className="child-lock-hide flex-1 px-2 py-2 rounded-2xl bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/40 text-amber-200 text-[11px] font-black cursor-pointer text-center truncate"
                >
                  🇬🇧 Lý Thuyết Anh
                </button>
                <button
                  type="button"
                  onClick={() => {
                    try { sessionStorage.setItem('kids_exam_guide_initial_tab', 'hsk'); } catch {}
                    onNavigateTab?.('exam_guide');
                  }}
                  className="flex-1 px-2 py-2 rounded-2xl bg-rose-900/50 hover:bg-rose-800/70 border border-amber-300/50 text-[#F5D38A] text-[11px] font-black cursor-pointer text-center truncate"
                >
                  📘 Cẩm Nang Đề
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setSubTab('quiz')}
                className="w-full px-3 py-2 rounded-2xl bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/40 text-amber-200 text-xs font-black cursor-pointer text-center truncate"
              >
                🧪 Kiểm Tra Ngay
              </button>
            )}
          </div>
        </div>

        {/* Sub-navigation Tabs */}
        <div data-even-grid="true" className="grid grid-cols-2 lg:grid-cols-6 gap-2 pt-3 border-t border-white/10">
          {[
            { id: 'encyclopedia', label: `${CHINESE_THEORY_STATS.totalDomains} Chuyên Đề (${CHINESE_THEORY_STATS.totalTopics})`, icon: '📖' },
            { id: 'radicals', label: 'Đủ 214 Bộ Thủ', icon: '🀄' },
            { id: 'writing', label: 'Viết Từng Nét', icon: '✍️' },
            { id: 'measure', label: `Lượng Từ (${CHINESE_THEORY_STATS.totalMeasureWords})`, icon: '📏' },
            { id: 'chengyu', label: `Thành Ngữ (${CHINESE_THEORY_STATS.totalChengyu})`, icon: '🏮' },
            { id: 'quiz', label: `Kiểm Tra (${totalZhTheoryQuizzes})`, icon: '🧪' }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                playClickSound();
                setSubTab(tab.id);
                recordUserAction('zh_theory_subtab', `Chuyển mục Lý Thuyết Trung: ${tab.label}`);
              }}
              className={`px-3 py-2.5 rounded-2xl text-xs font-black transition flex items-center justify-center gap-1.5 cursor-pointer border ${
                subTab === tab.id
                  ? 'bg-gradient-to-r from-rose-500/25 via-amber-500/20 to-pink-500/25 border-rose-400/60 text-white shadow-lg'
                  : 'bg-slate-900/75 border-white/10 text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <span>{tab.icon}</span>
              <span className="truncate">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>
      </FoldableSection>

      {/* V132: 4-Stage Chinese Theory Governance Banner */}
      {stageAccess.isKidsRestrictedStage && !stageAccess.isFullTheoryOpen ? (
        <section
          data-kids-theory-guard="zh"
          className="rounded-3xl border-2 border-rose-400/50 bg-gradient-to-br from-rose-950/65 via-[#21102d] to-amber-950/45 p-4 space-y-3 shadow-xl"
        >
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-500/25 border border-rose-300/60 text-rose-100 text-[10.5px] font-black">
                <span>🧸</span>
                <span>CHẾ ĐỘ LÝ THUYẾT HOA NGỮ AN TOÀN · CẤP 1 (1 TUỔI → LỚP 5)</span>
              </div>
              <p className="text-xs text-rose-100/90 leading-relaxed">
                Bé đang được mở <strong>{allowedZhDomains.length}/{CHINESE_THEORY_DOMAINS.length}</strong> chuyên đề phù hợp độ tuổi (Pinyin 4 thanh điệu &amp; Nét chữ nhập môn). <strong>{lockedZhDomains.length}</strong> chuyên đề ngữ pháp nâng cao (把/被, 7 Bổ ngữ, HSK 3–9, Thành ngữ) đang khóa an toàn — chỉ mở khi <strong>Phụ Huynh hoặc Admin</strong> cấp quyền!
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  try { sessionStorage.setItem('kids_phonetics_target_tab', 'alphabet'); } catch {}
                  onNavigateTab?.('phonetics');
                }}
                className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-rose-400 to-amber-300 text-slate-950 text-xs font-black cursor-pointer shadow"
              >
                🔤 Về Bảng Chữ Cái &amp; Bài Hát Pinyin
              </button>
              <button
                type="button"
                onClick={() => setShowLockedZhDrawer((v) => !v)}
                className="px-3.5 py-2 rounded-xl bg-slate-900/90 border border-rose-300/45 text-rose-100 text-xs font-black cursor-pointer"
              >
                {showLockedZhDrawer ? '▲ Ẩn Chuyên Đề Đang Khóa' : `🔒 Xem ${lockedZhDomains.length} Chuyên Đề Cần Quyền PH/Admin`}
              </button>
            </div>
          </div>

          {showLockedZhDrawer && lockedZhDomains.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-2 border-t border-rose-300/20">
              {lockedZhDomains.map((dom) => {
                const alreadySent = requestedZhKeys.has(dom.id);
                return (
                  <div key={dom.id} className="p-2.5 rounded-2xl bg-slate-950/75 border border-rose-300/25 flex items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <div className="font-black text-white truncate">🔒 {dom.title}</div>
                      <div className="text-[10.5px] text-rose-200/80 truncate">Cấp độ: {dom.tier?.toUpperCase()} · Cần Phụ Huynh hoặc Admin duyệt mở</div>
                    </div>
                    <button
                      type="button"
                      disabled={alreadySent}
                      onClick={() => handleRequestUnlockZhDomain(dom)}
                      className={`px-2.5 py-1.5 rounded-xl text-[10.5px] font-black shrink-0 cursor-pointer ${
                        alreadySent
                          ? 'bg-emerald-500/20 border border-emerald-400/45 text-emerald-200 cursor-default'
                          : 'bg-rose-500/30 hover:bg-rose-500/50 border border-rose-300/60 text-white'
                      }`}
                    >
                      {alreadySent ? '✓ Đã Gửi Xin' : '💌 Xin Ba Mẹ Mở'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      ) : (
        <div
          data-full-theory-banner="zh"
          className="rounded-2xl border border-emerald-400/35 bg-emerald-950/35 px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs"
        >
          <span className="font-black text-emerald-200">
            ✅ {stageAccess.meta.icon} {stageAccess.meta.shortLabel}: Đã mở khóa TOÀN BỘ {CHINESE_THEORY_DOMAINS.length}/16 chuyên đề Lý Thuyết Tiếng Trung (HSK 1 → 9)!
          </span>
          <span className="text-[11px] text-emerald-100/80 font-bold">Mở đủ 214 Bộ thủ · Bút thuận · Lượng từ · Thành ngữ · Trắc nghiệm</span>
        </div>
      )}

      {/* ═══════════ TAB 1: ENCYCLOPEDIA ═══════════ */}
      {subTab === 'encyclopedia' && (
        <div className="space-y-4">
          {/* Reader Mode Toggle: Flip-Book (Default) vs Scroll List */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <span className="text-xs font-bold text-slate-400">
              {readMode === 'book'
                ? '📖 Đang mở chế độ Sách Lật Trang 2 Mặt (bên trái: Cấu trúc & Giải thích • bên phải: Ví dụ Hán/Pinyin & Bẫy HSK)'
                : '📋 Đang mở chế độ Danh Sách Cuộn toàn bộ'}
            </span>
            <div className="inline-flex rounded-2xl bg-slate-900 border border-white/15 p-1 gap-1">
              <button
                type="button"
                onClick={() => { playClickSound(); setReadMode('book'); }}
                className={`px-3 py-1.5 rounded-xl text-xs font-black cursor-pointer transition ${
                  readMode === 'book'
                    ? 'bg-gradient-to-r from-rose-400 to-amber-400 text-slate-950 shadow'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                📖 Sách Lật Trang
              </button>
              <button
                type="button"
                onClick={() => { playClickSound(); setReadMode('list'); }}
                className={`px-3 py-1.5 rounded-xl text-xs font-black cursor-pointer transition ${
                  readMode === 'list'
                    ? 'bg-rose-500/25 text-rose-200 border border-rose-400/50'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                📋 Danh Sách Cuộn
              </button>
            </div>
          </div>

          {readMode === 'book' ? (
            <TheoryFlipBookReader
              lang="zh"
              bookTitle="Cẩm Nang Ngữ Pháp & Lý Thuyết Tiếng Trung Toàn Tập"
              bookSubtitle="Học từng trang logic từ HSK 1 Sơ Cấp đến HSK 6 & Bậc 7–9 Siêu Nâng Cao: mỗi trang mở đôi đối chiếu Cấu trúc + Công thức ↔ Ví dụ Hán tự/Pinyin/Âm thanh + Bẫy HSK."
              bookBadge="Ấn Bản Sách Điện Tử HSK 1 → 9"
              accentGradient="from-rose-300 via-amber-300 to-pink-300"
              domains={allowedZhDomains}
              masteredTopics={masteredTopics}
              onToggleMastered={toggleMasteredTopic}
              onSpeakExample={(ex) => speakZh(ex.zh, ex.pinyin)}
              onSpeakDetailed={(ex) => speakChineseDetailed(ex.zh.split(/[，。！]/)[0], ex.vi)}
              slowSpeech={slowSpeech}
              storageKeyPrefix="kids_zh_theory_book"
            />
          ) : (
            <>
          <div className="rounded-3xl border border-white/10 bg-slate-900/85 p-3.5 sm:p-4 space-y-3">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm kiếm ngữ pháp Tiếng Trung (VD: 把, 被, 了, 的地得, bổ ngữ, ly hợp, 才/就, 书面语...)"
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-950 border border-white/15 text-xs sm:text-sm text-white focus:outline-none focus:border-rose-400"
                />
              </div>
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="px-4 py-2 rounded-2xl bg-slate-800 text-slate-300 text-xs font-bold cursor-pointer"
                >
                  Xóa lọc
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              {TIER_FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setTierFilter(f.id)}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-black border cursor-pointer transition ${
                    tierFilter === f.id
                      ? 'bg-rose-500/25 border-rose-400 text-rose-200'
                      : 'bg-slate-950 border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <aside className="lg:col-span-4 space-y-2">
              {visibleDomains.length === 0 ? (
                <div className="rounded-3xl border border-white/10 bg-slate-900/80 p-6 text-center text-xs text-slate-400">
                  Không tìm thấy chuyên đề khớp từ khóa "{searchQuery}".
                </div>
              ) : (
                visibleDomains.map((domain) => {
                  const isActive = activeDomain?.id === domain.id;
                  const doneCount = domain.topics.filter((t) => masteredTopics.has(t.id)).length;
                  return (
                    <button
                      key={domain.id}
                      type="button"
                      onClick={() => {
                        playClickSound();
                        setSelectedDomainId(domain.id);
                      }}
                      className={`w-full text-left p-3.5 rounded-2xl border transition cursor-pointer flex items-start gap-3 ${
                        isActive
                          ? 'bg-gradient-to-r from-rose-500/20 via-amber-500/15 to-slate-900 border-rose-400/60 shadow-lg'
                          : 'bg-slate-900/80 border-white/10 hover:bg-slate-800/80 hover:border-white/20'
                      }`}
                    >
                      <span className="text-2xl shrink-0 mt-0.5">{domain.icon}</span>
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-black uppercase text-rose-300">
                            Chuyên đề {domain.order} • {domain.levelRange}
                          </span>
                          <span className="text-[10px] font-mono-code text-emerald-300">
                            {doneCount}/{domain.topics.length} ✓
                          </span>
                        </div>
                        <div className="text-xs sm:text-sm font-black text-white leading-snug">
                          {domain.title}
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </aside>

            <div className="lg:col-span-8 space-y-4">
              {activeDomain && (
                <>
                  <div className="rounded-3xl border border-white/10 bg-slate-900/90 p-5 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className={`px-3 py-1 rounded-full text-[11px] font-black border ${activeDomain.badgeClass}`}>
                        Chuyên đề {activeDomain.order} • {activeDomain.levelRange}
                      </span>
                      <span className="text-xs text-slate-400 font-bold">{activeDomain.subtitle}</span>
                    </div>
                    <h2 className="text-lg sm:text-xl font-black text-white">
                      {activeDomain.icon} {activeDomain.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{activeDomain.summary}</p>
                  </div>

                  {activeTopics.map((topic) => {
                    const isDone = masteredTopics.has(topic.id);
                    return (
                      <article
                        key={topic.id}
                        className={`rounded-3xl border p-5 space-y-4 transition ${
                          isDone
                            ? 'bg-slate-900/90 border-emerald-400/40'
                            : 'bg-slate-900/85 border-white/10'
                        }`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="space-y-1">
                            <span className="inline-block px-2.5 py-0.5 rounded-full bg-rose-500/20 border border-rose-400/40 text-rose-200 text-[10px] font-black">
                              {topic.level}
                            </span>
                            <h3 className="text-base sm:text-lg font-black text-white">{topic.title}</h3>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleToggleTopicLecture(topic, activeDomain)}
                              className={`px-3 py-1.5 rounded-xl text-xs font-black border cursor-pointer flex items-center gap-1.5 transition ${
                                activeLectureTopicId === topic.id
                                  ? 'bg-rose-500/25 border-rose-400 text-rose-200'
                                  : 'bg-emerald-500/15 border-emerald-400/45 text-emerald-200 hover:bg-emerald-500/25'
                              }`}
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                              <span>{activeLectureTopicId === topic.id ? '⏹️ Dừng Giảng' : '🎙️ Giảng Tiếng Việt'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleMasteredTopic(topic.id, topic.title)}
                              className={`px-3 py-1.5 rounded-xl text-xs font-black border cursor-pointer flex items-center gap-1.5 transition shrink-0 ${
                                isDone
                                  ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                                  : 'bg-slate-950 border-white/15 text-slate-300 hover:border-emerald-400/50 hover:text-emerald-200'
                              }`}
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>{isDone ? 'Đã Nắm Vững ✓' : 'Đánh Dấu Đã Hiểu (+2⭐)'}</span>
                            </button>
                          </div>
                        </div>

                        {activeLectureTopicId === topic.id && lectureStepLabel && (
                          <div className="px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-xs font-bold text-emerald-200">
                            🔊 Đang giảng chi tiết {lectureStepLabel}
                          </div>
                        )}

                        {topic.bilingualSummary && (
                          <div className="px-3.5 py-2.5 rounded-2xl bg-indigo-500/10 border border-indigo-400/30 text-xs text-indigo-100 font-semibold leading-relaxed">
                            {topic.bilingualSummary}
                          </div>
                        )}

                        {Array.isArray(topic.signalWords) && topic.signalWords.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 items-center">
                            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 mr-1">
                              🔑 Từ khóa:
                            </span>
                            {topic.signalWords.map((sw, idx) => (
                              <span
                                key={idx}
                                className="px-2 py-0.5 rounded-lg bg-slate-950 border border-white/10 text-[10px] font-mono-code text-cyan-200"
                              >
                                {sw}
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="space-y-2">
                          <div className="text-xs font-black uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                            <span>📐</span>
                            <span>Cấu Trúc &amp; Công Thức Vàng</span>
                          </div>
                          <div className="space-y-1.5">
                            {topic.formulas.map((f, idx) => (
                              <div
                                key={idx}
                                className="px-3.5 py-2.5 rounded-2xl bg-slate-950/90 border border-amber-400/25 text-xs sm:text-sm font-bold text-amber-100 leading-relaxed"
                              >
                                {f}
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <div className="text-xs font-black uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
                            <span>🧠</span>
                            <span>Giải Thích Chuyên Sâu &amp; Ngoại Lệ</span>
                          </div>
                          <ul className="space-y-1.5">
                            {topic.details.map((dt, idx) => (
                              <li key={idx} className="text-xs sm:text-sm text-slate-200 leading-relaxed flex items-start gap-2">
                                <span className="text-rose-400 mt-1 shrink-0">•</span>
                                <span>{dt}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {topic.comparisonTable?.headers?.length > 0 && (
                          <div className="space-y-1.5">
                            <div className="text-xs font-black uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
                              <span>📊</span>
                              <span>{topic.comparisonTable.title || 'Bảng So Sánh Đối Chiếu'}</span>
                            </div>
                            <div className="overflow-x-auto rounded-2xl border border-purple-400/25 bg-slate-950/90">
                              <table className="w-full text-left border-collapse text-xs">
                                <thead className="bg-purple-500/15 text-purple-200 font-black">
                                  <tr>
                                    {topic.comparisonTable.headers.map((h, i) => (
                                      <th key={i} className="px-3 py-2 whitespace-nowrap">{h}</th>
                                    ))}
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5 text-slate-200">
                                  {topic.comparisonTable.rows.map((row, rIdx) => (
                                    <tr key={rIdx} className="hover:bg-white/[0.03]">
                                      {row.map((cell, cIdx) => (
                                        <td key={cIdx} className={`px-3 py-2 align-top ${cIdx === 0 ? 'font-bold text-white' : ''}`}>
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

                        <div className="space-y-2">
                          <div className="text-xs font-black uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                            <span>🔊</span>
                            <span>Ví Dụ Song Ngữ (Bấm Nghe Giọng Chuẩn)</span>
                          </div>
                          <div className="grid grid-cols-1 gap-2">
                            {topic.examples.map((ex, idx) => (
                              <div
                                key={idx}
                                className="p-3 rounded-2xl bg-slate-950/80 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                              >
                                <div className="space-y-0.5">
                                  <div className="text-sm sm:text-base font-black text-white">{ex.zh}</div>
                                  <div className="text-xs font-mono-code text-cyan-300">{ex.pinyin}</div>
                                  {ex.pinyin && (
                                    <div className="text-[11px] font-bold text-pink-300">
                                      🗣️ Đọc Việt: {convertPinyinSentenceToVi(ex.pinyin, { hanziContext: ex.zh || '' })}
                                    </div>
                                  )}
                                  <div className="text-[11px] sm:text-xs text-slate-400">{ex.vi}</div>
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0 self-start sm:self-center">
                                  <button
                                    type="button"
                                    onClick={() => speakZh(ex.zh, ex.pinyin)}
                                    className="px-3 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/40 text-rose-200 text-xs font-black flex items-center gap-1 cursor-pointer"
                                  >
                                    <Volume2 className="w-3.5 h-3.5" />
                                    <span>Nghe</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => speakChineseDetailed(ex.zh.split(/[，。！]/)[0], ex.vi)}
                                    className="px-2.5 py-1.5 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/35 border border-indigo-400/40 text-indigo-200 text-xs font-black cursor-pointer"
                                    title="Đọc chậm tách chữ"
                                  >
                                    <Sparkles className="w-3.5 h-3.5" />
                                  </button>
                                  {ex.vi && (
                                    <button
                                      type="button"
                                      onClick={() => speakViTheory(ex.vi)}
                                      className="px-2.5 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/40 text-emerald-200 text-xs font-black cursor-pointer"
                                      title="Nghe giải nghĩa Tiếng Việt"
                                    >
                                      🇻🇳
                                    </button>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {topic.memoryTip && (
                          <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-400/35 text-xs sm:text-sm text-emerald-100 font-semibold leading-relaxed">
                            {topic.memoryTip}
                          </div>
                        )}

                        {topic.trap && (
                          <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-400/35 text-xs sm:text-sm text-rose-200 font-semibold leading-relaxed">
                            {topic.trap}
                          </div>
                        )}

                        {topic.quickCheck && (
                          <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-400/35 space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-black uppercase tracking-wider text-amber-300">
                                ⚡ Tự Kiểm Tra Nhanh
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  playClickSound();
                                  setRevealedChecks((prev) => ({ ...prev, [topic.id]: !prev[topic.id] }));
                                }}
                                className="px-2.5 py-1 rounded-lg bg-amber-400/20 hover:bg-amber-400/35 border border-amber-400/40 text-amber-200 text-[11px] font-black cursor-pointer"
                              >
                                {revealedChecks[topic.id] ? 'Ẩn Đáp Án' : 'Xem Đáp Án'}
                              </button>
                            </div>
                            <div className="text-xs sm:text-sm font-bold text-white leading-relaxed">
                              {topic.quickCheck.q}
                            </div>
                            {revealedChecks[topic.id] && (
                              <div className="pt-2 border-t border-amber-400/20 space-y-1 text-xs">
                                <div className="font-black text-emerald-300">✅ {topic.quickCheck.a}</div>
                                <div className="text-slate-300">{topic.quickCheck.explain}</div>
                              </div>
                            )}
                          </div>
                        )}
                      </article>
                    );
                  })}
                </>
              )}
            </div>
          </div>
            </>
          )}
        </div>
      )}

      {/* ═══════════ TAB 2: MEASURE WORDS ═══════════ */}
      {subTab === 'measure' && stageAccess.isKidsRestrictedStage && stageAccess.theoryMode === 'kids_alphabet_only' && (
        <div className="rounded-3xl border-2 border-rose-400/45 bg-slate-900/90 p-6 text-center space-y-3">
          <div className="text-3xl">🧸🔒</div>
          <h3 className="text-base font-black text-white">Bảng Lượng Từ Tiếng Trung (HSK 2–6)</h3>
          <p className="text-xs text-rose-100/85 max-w-lg mx-auto">
            Chuyên mục Lượng Từ đang được khóa an toàn cho bé Cấp 1 (1 Tuổi → Lớp 5). Phụ Huynh hoặc Admin có thể cấp quyền mở ngay.
          </p>
          <button
            type="button"
            onClick={() => handleRequestUnlockZhDomain({ id: 'zh_sentence_order', title: 'Bảng Lượng Từ Tiếng Trung' })}
            className="px-4 py-2 rounded-xl bg-rose-500/30 border border-rose-300/60 text-white text-xs font-black cursor-pointer"
          >
            💌 Xin Ba Mẹ / Admin Mở Khóa Mục Này
          </button>
        </div>
      )}

      {subTab === 'measure' && !(stageAccess.isKidsRestrictedStage && stageAccess.theoryMode === 'kids_alphabet_only') && (
        <div className="rounded-3xl border border-white/10 bg-slate-900/90 p-4 sm:p-6 space-y-4">
          <div className="text-center space-y-1">
            <h2 className="text-lg font-black text-white">
              📏 Bảng {CHINESE_THEORY_STATS.totalMeasureWords} Lượng Từ Vàng Tiếng Trung ({filteredMw.length} lượng từ)
            </h2>
            <p className="text-xs text-slate-400 max-w-2xl mx-auto">
              Lượng từ là thành phần bắt buộc giữa Số từ/Đại từ chỉ định và Danh từ. Bấm vào thẻ để nghe đọc ví dụ!
            </p>
          </div>

          <input
            type="text"
            value={mwSearch}
            onChange={(e) => setMwSearch(e.target.value)}
            placeholder="Tìm lượng từ hoặc đồ vật (VD: 个, 本, 张, sách, xe, chó mèo...)"
            className="w-full px-4 py-2.5 rounded-2xl bg-slate-950 border border-white/15 text-xs sm:text-sm text-white text-center focus:outline-none focus:border-rose-400"
          />

          <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-stretch">
            {filteredMw.map((item, idx) => (
              <div
                key={idx}
                onClick={() => speakZh(item.ex)}
                className="h-full rounded-2xl bg-slate-950/85 border border-white/10 hover:border-rose-400/45 p-4 flex flex-col items-center justify-between text-center gap-2 cursor-pointer transition"
              >
                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  <span className="text-base sm:text-lg font-black text-amber-300">{item.mw}</span>
                  <span className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-black text-cyan-300">
                    {item.level}
                  </span>
                  {item.category && (
                    <span className="px-2 py-0.5 rounded-full bg-indigo-500/15 border border-indigo-400/30 text-[10px] font-black text-indigo-200">
                      {item.category}
                    </span>
                  )}
                </div>
                <div className="text-xs text-slate-200">{item.usage}</div>
                <div className="space-y-1.5 w-full">
                  <div className="inline-flex items-center justify-center gap-1.5 text-xs font-bold text-rose-200 px-3 py-1 rounded-xl bg-rose-500/10 border border-rose-400/20">
                    <span>VD: {item.ex}</span>
                    <Volume2 className="w-3.5 h-3.5 text-rose-300 shrink-0" />
                  </div>
                  {item.exVi && <div className="text-[11px] text-slate-400">{item.exVi}</div>}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      speakViTheory(`Lượng từ ${item.mw.split(' ')[0]}. Cách dùng: ${item.usage}. ${item.exVi ? `Ví dụ: ${item.exVi}` : ''}`);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/30 border border-emerald-400/35 text-emerald-200 text-[10px] font-black cursor-pointer inline-flex items-center gap-1"
                  >
                    <Volume2 className="w-3 h-3" />
                    <span>🇻🇳 Nghe cách dùng</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ═══════════ TAB 3: FULL 214 KANGXI RADICALS ═══════════ */}
      {subTab === 'radicals' && (
        <div className="rounded-3xl border border-white/10 bg-slate-900/90 p-4 sm:p-6 space-y-4">
          <div className="flex flex-col items-center text-center gap-3">
            <div className="space-y-1 max-w-3xl">
              <h2 className="text-lg sm:text-xl font-black text-white">
                🀄 Trọn Bộ 214 Bộ Thủ Khang Hy Đầy Đủ Nhất ({filteredRadicals.length}/214 bộ)
              </h2>
              <p className="text-xs text-slate-400">
                Toàn bộ 214 bộ thủ Tiếng Trung từ 1 đến 17 nét kèm biến thể, âm Hán-Việt, Pinyin &amp; ví dụ. Bấm "Viết Từng Nét" trên bất kỳ bộ nào để tập viết ngay!
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                playClickSound();
                setSubTab('writing');
              }}
              className="px-4 py-2 rounded-2xl bg-gradient-to-r from-amber-500 to-rose-500 text-white text-xs font-black cursor-pointer shadow-lg"
            >
              ✍️ Mở Studio Luyện Viết Ngay →
            </button>
          </div>

          <input
            type="text"
            value={radSearch}
            onChange={(e) => setRadSearch(e.target.value)}
            placeholder="Tìm số thứ tự (1–214), mặt chữ (氵, 亻), tên Hán-Việt (nhân, thủy, tâm...), Pinyin hoặc nghĩa..."
            className="w-full px-4 py-2.5 rounded-2xl bg-slate-950 border border-white/15 text-xs sm:text-sm text-white text-center focus:outline-none focus:border-rose-400"
          />

          {/* 18 Equal-Width Stroke Buttons: 2x9 Mobile, 6x3 Tablet/Desktop (Strictly Even!) */}
          <div data-even-grid="true" className="grid grid-cols-2 sm:grid-cols-6 gap-1.5 w-full">
            <button
              type="button"
              onClick={() => setRadStrokeFilter('all')}
              className={`w-full px-2 py-2 rounded-xl text-[11px] font-black border cursor-pointer text-center transition ${
                radStrokeFilter === 'all'
                  ? 'bg-amber-500 text-slate-950 border-amber-300 shadow'
                  : 'bg-slate-950 border-white/10 text-slate-300 hover:text-white'
              }`}
            >
              Tất cả 214
            </button>
            {KANGXI_STROKE_GROUPS.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setRadStrokeFilter(String(st))}
                className={`w-full px-2 py-2 rounded-xl text-[11px] font-black border cursor-pointer text-center transition ${
                  String(radStrokeFilter) === String(st)
                    ? 'bg-rose-500 text-white border-rose-300 shadow'
                    : 'bg-slate-950 border-white/10 text-slate-300 hover:text-white'
                }`}
              >
                {st} nét
              </button>
            ))}
          </div>

          <div data-even-grid="true" className="grid grid-cols-2 lg:grid-cols-4 gap-3 items-stretch">
            {filteredRadicals.slice(0, radVisibleLimit).map((r) => (
              <div
                key={r.id}
                className="h-full rounded-2xl bg-slate-950/90 border border-white/10 hover:border-amber-400/45 p-3.5 space-y-2.5 transition flex flex-col items-center justify-between text-center"
              >
                <div className="w-full space-y-2 flex flex-col items-center">
                  <div className="flex items-center justify-center gap-2 w-full">
                    <button
                      type="button"
                      onClick={() => speakZh(r.rad, r.pinyin)}
                      className="w-12 h-12 rounded-2xl bg-gradient-to-br from-rose-500/20 to-amber-500/20 border border-amber-400/40 flex items-center justify-center text-2xl font-black text-white shrink-0 cursor-pointer hover:scale-105 transition"
                      title="Nghe phát âm bộ thủ"
                    >
                      {r.rad}
                    </button>
                  </div>
                  <div className="space-y-0.5 w-full">
                    <div className="text-sm font-black text-amber-300">
                      #{r.id} {r.hv} {r.variants ? `(${r.variants})` : ''}
                    </div>
                    <div className="inline-flex items-center justify-center gap-1.5 text-[11px] font-mono-code text-cyan-300">
                      <span>{r.pinyin} • {r.strokes} nét</span>
                      <button
                        type="button"
                        onClick={() => speakZh(r.rad, r.pinyin)}
                        className="p-1 rounded-lg bg-slate-900 border border-white/10 text-rose-300 hover:text-white cursor-pointer"
                        title="Nghe phát âm bộ thủ"
                      >
                        <Volume2 className="w-3 h-3" />
                      </button>
                    </div>
                    {r.pinyin && (
                      <div className="text-[10.5px] font-bold text-pink-300">
                        🗣️ {convertPinyinSentenceToVi(r.pinyin, { hanziContext: r.rad || '' })}
                      </div>
                    )}
                  </div>
                  <div className="text-xs text-slate-200 font-semibold leading-snug">{r.meaning}</div>
                  <div className="text-[11px] text-slate-400">
                    VD: <span className="text-white font-bold">{r.ex}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    playClickSound();
                    setTargetWriteChar(r.rad);
                    setSubTab('writing');
                    speakZh(r.rad, r.pinyin);
                  }}
                  className="w-full py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/30 border border-amber-400/35 text-amber-200 text-[11px] font-black cursor-pointer transition"
                >
                  ✍️ Viết Nét "{r.rad}"
                </button>
              </div>
            ))}
          </div>

          {filteredRadicals.length > radVisibleLimit && (
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRadVisibleLimit((n) => n + 48)}
                className="px-4 py-2 rounded-2xl bg-slate-950 hover:bg-slate-800 border border-amber-400/40 text-amber-200 text-xs font-black cursor-pointer"
              >
                👁️ Nạp Thêm (+48 / Còn {filteredRadicals.length - radVisibleLimit} bộ)
              </button>
              <button
                type="button"
                onClick={() => setRadVisibleLimit(filteredRadicals.length)}
                className="px-4 py-2 rounded-2xl bg-slate-950 hover:bg-slate-800 border border-white/15 text-slate-300 text-xs font-bold cursor-pointer"
              >
                Hiển Thị Toàn Bộ ({filteredRadicals.length})
              </button>
            </div>
          )}
        </div>
      )}

      {/* ═══════════ TAB 3B: STROKE ORDER WRITING STUDIO ═══════════ */}
      {subTab === 'writing' && (
        <Suspense
          fallback={
            <div className="rounded-3xl border border-amber-400/30 bg-slate-900/90 p-8 text-center text-sm font-black text-amber-200">
              ✍️ Đang đánh thức Studio Luyện Viết Chữ Hán &amp; 214 Bộ Thủ...
            </div>
          }
        >
          <ChineseWritingStudio
            addToast={addToast}
            initialChar={targetWriteChar}
          />
        </Suspense>
      )}

      {/* ═══════════ TAB 4: CHENGYU ═══════════ */}
      {subTab === 'chengyu' && stageAccess.isKidsRestrictedStage && !stageAccess.isFullTheoryOpen && (
        <div className="rounded-3xl border-2 border-rose-400/45 bg-slate-900/90 p-6 text-center space-y-3">
          <div className="text-3xl">🧸🔒</div>
          <h3 className="text-base font-black text-white">Thành Ngữ Tứ Tự Nâng Cao (成语 HSK 4–9)</h3>
          <p className="text-xs text-rose-100/85 max-w-lg mx-auto">
            Thành ngữ nâng cao HSK 4–9 đang được khóa an toàn cho độ tuổi 1 Tuổi → Lớp 5. Cần Phụ Huynh hoặc Admin mở khóa.
          </p>
          <button
            type="button"
            onClick={() => handleRequestUnlockZhDomain({ id: 'zh_hsk6_79_mastery', title: 'Kho Thành Ngữ Tứ Tự (HSK 4–9)' })}
            className="px-4 py-2 rounded-xl bg-rose-500/30 border border-rose-300/60 text-white text-xs font-black cursor-pointer"
          >
            💌 Xin Ba Mẹ / Admin Mở Khóa Mục Này
          </button>
        </div>
      )}

      {subTab === 'chengyu' && !(stageAccess.isKidsRestrictedStage && !stageAccess.isFullTheoryOpen) && (
        <div className="rounded-3xl border border-white/10 bg-slate-900/90 p-4 sm:p-6 space-y-4">
          <div className="text-center space-y-1">
            <h2 className="text-lg font-black text-white">
              🏮 Kho {CHINESE_THEORY_STATS.totalChengyu} Thành Ngữ Tứ Tự Đỉnh Cao (成语 HSK 4–9)
            </h2>
            <p className="text-xs text-slate-400 max-w-2xl mx-auto">
              Chìa khóa ghi điểm tuyệt đối phần Đọc hiểu &amp; Viết luận HSK 5–6 và HSK 3.0 bậc 7–9.
            </p>
          </div>

          <input
            type="text"
            value={cySearch}
            onChange={(e) => setCySearch(e.target.value)}
            placeholder="Tìm thành ngữ theo Hán tự, Hán-Việt hoặc nghĩa..."
            className="w-full px-4 py-2.5 rounded-2xl bg-slate-950 border border-white/15 text-xs sm:text-sm text-white text-center focus:outline-none focus:border-rose-400"
          />

          <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-stretch">
            {filteredChengyu.map((cy) => (
              <div
                key={cy.id}
                onClick={() => speakZh(cy.zh, cy.pinyin)}
                className="h-full rounded-2xl bg-slate-950/85 border border-white/10 hover:border-amber-400/50 p-4 space-y-2 cursor-pointer transition flex flex-col items-center justify-between text-center"
              >
                <div className="space-y-1.5 w-full">
                  <div className="flex flex-wrap items-center justify-center gap-1.5">
                    <span className="text-lg font-black text-amber-300">{cy.zh}</span>
                    <Volume2 className="w-4 h-4 text-rose-300 shrink-0" />
                    {cy.level && (
                      <span className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-black text-cyan-300">
                        {cy.level}
                      </span>
                    )}
                    {cy.polarity === 'cautionary' && (
                      <span className="px-1.5 py-0.5 rounded-full bg-rose-500/15 border border-rose-400/35 text-[9px] font-black text-rose-200">
                        ⚠️ Cảnh tỉnh
                      </span>
                    )}
                  </div>
                  <div className="text-xs font-mono-code text-cyan-300">{cy.pinyin}</div>
                  {cy.pinyin && (
                    <div className="text-[11px] font-bold text-pink-300">
                      🗣️ Đọc Việt: {convertPinyinSentenceToVi(cy.pinyin, { hanziContext: cy.zh || '' })}
                    </div>
                  )}
                  <div className="text-[11px] font-black text-amber-200 uppercase">Hán–Việt: {cy.hv}</div>
                  <div className="text-xs text-slate-200 font-semibold pt-1">{cy.meaning}</div>
                  {cy.exampleZh && (
                    <div className="pt-2 mt-2 border-t border-white/10 space-y-0.5 text-[11px]">
                      <div className="text-amber-100 font-bold">“{cy.exampleZh}”</div>
                      {cy.exampleVi && <div className="text-slate-400 italic">{cy.exampleVi}</div>}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      speakViTheory(`Thành ngữ ${cy.hv}. Nghĩa là: ${cy.meaning}. ${cy.exampleVi ? `Ví dụ: ${cy.exampleVi}` : ''}`);
                    }}
                    className="mt-2 px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/30 border border-emerald-400/35 text-emerald-200 text-[10px] font-black cursor-pointer inline-flex items-center gap-1"
                  >
                    <Volume2 className="w-3 h-3" />
                    <span>🇻🇳 Nghe nghĩa &amp; ví dụ</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ═══════════ TAB 5: CHINESE THEORY QUIZ LAB ═══════════ */}
      {subTab === 'quiz' && currentQuiz && (
        <div className="rounded-3xl border border-rose-400/30 bg-slate-900/90 p-5 sm:p-7 max-w-3xl mx-auto space-y-5 shadow-2xl">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            {[
              { id: 'all', label: `🌐 Tất cả (${totalZhTheoryQuizzes})` },
              { id: 'core', label: `📘 Cốt lõi (${CHINESE_THEORY_STATS.totalQuizzes})` },
              { id: 'daily_comm', label: '💬 Giao tiếp (+50)' },
              { id: 'academic', label: '🎓 Học thuật (+50)' }
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  playClickSound();
                  setQuizBankFilter(f.id);
                  setQuizIdx(0);
                  setQuizAnswer(null);
                }}
                className={`px-2.5 py-1.5 rounded-xl text-[11px] font-black border cursor-pointer transition ${
                  quizBankFilter === f.id
                    ? 'bg-rose-500/30 border-rose-300 text-white'
                    : 'bg-slate-950/75 border-white/10 text-slate-400 hover:text-white'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-rose-500/20 border border-rose-400/40 text-rose-200 text-xs font-black">
                Câu {(quizIdx % Math.max(1, activeQuizBank.length)) + 1} / {activeQuizBank.length} • {currentQuiz.level}
              </span>
              {currentQuiz.registerLabel && (
                <span className={`px-2.5 py-1 rounded-full text-[11px] font-black border ${
                  currentQuiz.register === 'academic'
                    ? 'bg-indigo-500/20 border-indigo-400/40 text-indigo-200'
                    : 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200'
                }`}>
                  {currentQuiz.registerLabel}
                </span>
              )}
            </div>
            <div className="text-xs font-black text-emerald-300">
              Điểm đúng: {quizStats.correct}/{quizStats.total}
            </div>
          </div>

          <div className="space-y-2">
            {currentQuiz.patternName && (
              <div className="text-[11px] font-bold text-amber-300">
                📐 {currentQuiz.patternName}{currentQuiz.formula ? ` • ${currentQuiz.formula}` : ''}
              </div>
            )}
            <h3 className="text-base sm:text-xl font-black text-white leading-snug">
              {currentQuiz.question}
            </h3>
            {currentQuiz.sentence && (
              <div className="flex flex-wrap items-center gap-2 text-xs text-cyan-200">
                {quizAnswer !== null && currentQuiz.sentencePinyin && (
                  <span className="font-mono-code">{currentQuiz.sentencePinyin}</span>
                )}
                {quizAnswer !== null && currentQuiz.sentenceViPhonetic && (
                  <span className="text-pink-300 font-bold">🗣️ {currentQuiz.sentenceViPhonetic}</span>
                )}
                <button
                  type="button"
                  onClick={() => speakZh(currentQuiz.sentence, currentQuiz.sentencePinyin || '')}
                  className="px-2.5 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/40 text-cyan-100 text-[11px] font-black cursor-pointer inline-flex items-center gap-1"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Nghe câu mẫu</span>
                </button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-2.5">
            {currentQuiz.options.map((opt, idx) => {
              const isChosen = quizAnswer === opt;
              const isCorrect = opt === currentQuiz.answer;
              let cls = 'bg-slate-950/90 hover:bg-slate-800 border-white/15 text-slate-100';
              if (quizAnswer !== null) {
                if (isCorrect) cls = 'bg-emerald-500/25 border-emerald-400 text-emerald-200';
                else if (isChosen) cls = 'bg-rose-500/25 border-rose-400 text-rose-200';
                else cls = 'bg-slate-950/50 border-white/5 text-slate-500';
              }
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={quizAnswer !== null}
                  onClick={() => handleSelectQuizOption(opt)}
                  className={`w-full text-left px-4 py-3.5 rounded-2xl border-2 text-xs sm:text-sm font-bold transition cursor-pointer ${cls}`}
                >
                  <span className="font-mono-code text-rose-300 mr-2">{String.fromCharCode(65 + idx)}.</span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          {quizAnswer !== null && (
            <div className="space-y-3 pt-2">
              <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-400/35 text-xs sm:text-sm text-rose-100 leading-relaxed flex items-start justify-between gap-2">
                <div>
                  <span className="font-black text-amber-300">💡 Giải thích chi tiết: </span>
                  {currentQuiz.explain}
                </div>
                <button
                  type="button"
                  onClick={() => speakViTheory(`Giải thích chi tiết: ${currentQuiz.explain}`)}
                  className="px-2.5 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/40 text-emerald-200 text-[11px] font-black shrink-0 cursor-pointer inline-flex items-center gap-1"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>🇻🇳 Nghe</span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  setQuizAnswer(null);
                  setQuizIdx((i) => i + 1);
                }}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-rose-400 to-amber-400 text-slate-950 font-black text-sm cursor-pointer flex items-center justify-center gap-2"
              >
                <span>Câu Tiếp Theo</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
