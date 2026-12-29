import React, { useState, useMemo, useCallback } from 'react';
import {
  Search,
  Volume2,
  CheckCircle2,
  ArrowRight,
  Crown
} from 'lucide-react';
import {
  ENGLISH_THEORY_DOMAINS,
  ENGLISH_IRREGULAR_VERBS,
  ENGLISH_PHRASAL_VERBS,
  ENGLISH_THEORY_QUIZ_BANK,
  ENGLISH_THEORY_STATS
} from '../data/englishTheoryEncyclopedia.js';
import { getUniversalTheoryQuizItems } from '../constants/universal2000ExerciseBank.js';
import {
  speakEnglishInstant,
  prefetchEnglishAudio,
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
import { playMatchSound, playMismatchSound, playClickSound } from '../utils/gameAudio.js';
import { loadUiSlice, saveUiSlice } from '../services/userStateVault.js';
import TheoryFlipBookReader from './TheoryFlipBookReader.jsx';
import FoldableSection from './FoldableSection.jsx';
import { useLearnerStageAccess, submitTheoryUnlockRequest } from '../services/learnerStageEngine.js';

const STORAGE_KEY_MASTERED_TOPICS = 'kids_en_theory_mastered_v1';

const TIER_FILTERS = [
  { id: 'all', label: '🌐 Tất Cả (A0 → C2)' },
  { id: 'basic', label: '🌱 Cơ Bản (A0–A2)' },
  { id: 'core', label: '⚡ Xương Sống (B1–B2)' },
  { id: 'advanced', label: '🚀 Nâng Cao (B2–C1)' },
  { id: 'master', label: '👑 Siêu Nâng Cao (C1–C2)' }
];

export default function EnglishTheoryMasterPage({ addToast, onNavigateTab }) {
  const stageAccess = useLearnerStageAccess();
  const [requestedKeys, setRequestedKeys] = useState(() => new Set());
  const [showLockedDrawer, setShowLockedDrawer] = useState(false);

  const allowedEnDomains = useMemo(
    () => ENGLISH_THEORY_DOMAINS.filter((d) => stageAccess.canAccessEnTheoryDomain(d.id, d.tier)),
    [stageAccess]
  );
  const lockedEnDomains = useMemo(
    () => ENGLISH_THEORY_DOMAINS.filter((d) => !stageAccess.canAccessEnTheoryDomain(d.id, d.tier)),
    [stageAccess]
  );

  const handleRequestUnlockDomain = useCallback(async (domain) => {
    if (!domain?.id) return;
    try {
      const res = await submitTheoryUnlockRequest({
        requestKind: 'theory_domain_en',
        targetKey: domain.id,
        targetLabel: `Lý Thuyết Anh: ${domain.title}`,
        reason: 'Học viên Cấp 1 xin Ba Mẹ / Admin mở thêm chuyên đề lý thuyết Tiếng Anh.'
      });
      setRequestedKeys((prev) => new Set([...prev, domain.id]));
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

  const initialUi = useMemo(() => loadUiSlice('en_theory_master', {}), []);
  const [subTab, setSubTab] = useState(() => initialUi.subTab || 'encyclopedia'); // 'encyclopedia' | 'irregular' | 'phrasal' | 'quiz'
  const [readMode, setReadMode] = useState(() => initialUi.readMode || 'book'); // 'book' | 'list'
  const [tierFilter, setTierFilter] = useState(() => initialUi.tierFilter || 'all');
  const [searchQuery, setSearchQuery] = useState(() => initialUi.searchQuery || '');
  const [selectedDomainId, setSelectedDomainId] = useState(
    () => initialUi.selectedDomainId || ENGLISH_THEORY_DOMAINS[0].id
  );
  const [slowSpeech, setSlowSpeech] = useState(() => initialUi.slowSpeech ?? false);

  const [masteredTopics, setMasteredTopics] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY_MASTERED_TOPICS) || '[]');
      return new Set(Array.isArray(saved) ? saved : []);
    } catch {
      return new Set();
    }
  });

  // Irregular Verbs & Phrasal Verbs Filters
  const [irregGroup, setIrregGroup] = useState(() => initialUi.irregGroup || 'all');
  const [irregSearch, setIrregSearch] = useState(() => initialUi.irregSearch || '');
  const [pvSearch, setPvSearch] = useState(() => initialUi.pvSearch || '');
  const [pvLevel, setPvLevel] = useState(() => initialUi.pvLevel || 'all');
  const [revealedChecks, setRevealedChecks] = useState({});
  const [activeLectureTopicId, setActiveLectureTopicId] = useState(null);
  const [lectureStepLabel, setLectureStepLabel] = useState('');

  React.useEffect(() => () => {
    stopSpeaking();
  }, []);

  // Full-System Auto-Read: automatically pronounce active domain's flagship English example when switching domains
  const autoReadMountedRef = React.useRef(false);
  React.useEffect(() => {
    if (!autoReadMountedRef.current) {
      autoReadMountedRef.current = true;
      return;
    }
    if (!isGlobalAutoReadEnabled()) return;
    const dom = ENGLISH_THEORY_DOMAINS.find((d) => d.id === selectedDomainId);
    const firstEx = dom?.topics?.[0]?.examples?.[0]?.en;
    if (firstEx) {
      triggerAutoRead(firstEx, { lang: 'en', slow: slowSpeech, delayMs: 260, source: 'en_theory' });
    }
  }, [selectedDomainId, slowSpeech]);

  // Quiz Lab State
  const [quizIdx, setQuizIdx] = useState(() => Number(initialUi.quizIdx) || 0);
  const [quizAnswer, setQuizAnswer] = useState(null);
  const [quizStats, setQuizStats] = useState(() => initialUi.quizStats || { correct: 0, total: 0 });

  React.useEffect(() => {
    saveUiSlice('en_theory_master', {
      subTab,
      readMode,
      tierFilter,
      searchQuery,
      selectedDomainId,
      slowSpeech,
      irregGroup,
      irregSearch,
      pvSearch,
      pvLevel,
      quizIdx,
      quizStats
    });
  }, [subTab, readMode, tierFilter, searchQuery, selectedDomainId, slowSpeech, irregGroup, irregSearch, pvSearch, pvLevel, quizIdx, quizStats]);

  const toggleMasteredTopic = useCallback((topicId, topicTitle) => {
    setMasteredTopics((prev) => {
      const next = new Set(prev);
      if (next.has(topicId)) {
        next.delete(topicId);
      } else {
        next.add(topicId);
        playMatchSound();
        awardLearningStars(2, 'english_theory', `Nắm vững lý thuyết: ${topicTitle}`);
        addToast?.(`⭐ +2 Sao! Đã đánh dấu nắm vững "${topicTitle}"`, 'success');
      }
      try {
        localStorage.setItem(STORAGE_KEY_MASTERED_TOPICS, JSON.stringify([...next]));
      } catch {}
      return next;
    });
  }, [addToast]);

  const speakSample = useCallback((text) => {
    if (!text) return;
    setActiveLectureTopicId(null);
    speakEnglishInstant(text, { slow: slowSpeech, delayMs: 0 });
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
    const turns = buildSuperDetailedTheoryLecture(topic, domain, 'en', {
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
    return allowedEnDomains.filter((d) => {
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
          t.examples.some((ex) => ex.en.toLowerCase().includes(q) || ex.vi.toLowerCase().includes(q)) ||
          (t.trap && t.trap.toLowerCase().includes(q))
      );
    });
  }, [allowedEnDomains, tierFilter, searchQuery]);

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
        t.examples.some((ex) => ex.en.toLowerCase().includes(q) || ex.vi.toLowerCase().includes(q)) ||
        (t.trap && t.trap.toLowerCase().includes(q))
    );
    return matches.length > 0 ? matches : activeDomain.topics;
  }, [activeDomain, searchQuery]);

  const filteredIrregular = useMemo(() => {
    const q = irregSearch.trim().toLowerCase();
    return ENGLISH_IRREGULAR_VERBS.filter((v) => {
      if (irregGroup !== 'all' && v.group !== irregGroup) return false;
      if (!q) return true;
      return (
        v.v1.toLowerCase().includes(q) ||
        v.v2.toLowerCase().includes(q) ||
        v.v3.toLowerCase().includes(q) ||
        v.vi.toLowerCase().includes(q)
      );
    });
  }, [irregGroup, irregSearch]);

  const filteredPhrasal = useMemo(() => {
    const q = pvSearch.trim().toLowerCase();
    return ENGLISH_PHRASAL_VERBS.filter((item) => {
      if (pvLevel !== 'all' && item.level !== pvLevel) return false;
      if (!q) return true;
      return (
        item.pv.toLowerCase().includes(q) ||
        item.meaning.toLowerCase().includes(q) ||
        item.ex.toLowerCase().includes(q) ||
        (item.viEx && item.viEx.toLowerCase().includes(q)) ||
        (item.type && item.type.toLowerCase().includes(q))
      );
    });
  }, [pvSearch, pvLevel]);

  const [quizBankFilter, setQuizBankFilter] = useState('all'); // 'all' | 'core' | 'daily_comm' | 'academic'
  const universalEnQuizzes = useMemo(() => getUniversalTheoryQuizItems('en'), []);
  const activeQuizBank = useMemo(() => {
    if (quizBankFilter === 'core') return ENGLISH_THEORY_QUIZ_BANK;
    if (quizBankFilter === 'daily_comm') return universalEnQuizzes.filter((q) => q.register === 'daily_comm');
    if (quizBankFilter === 'academic') return universalEnQuizzes.filter((q) => q.register === 'academic');
    return [...ENGLISH_THEORY_QUIZ_BANK, ...universalEnQuizzes];
  }, [quizBankFilter, universalEnQuizzes]);
  const totalEnTheoryQuizzes = ENGLISH_THEORY_STATS.totalQuizzes + universalEnQuizzes.length;

  const currentQuiz = activeQuizBank[quizIdx % Math.max(1, activeQuizBank.length)];

  // Lookahead prefetch English Theory Quiz sentences so post-answer & tap-to-hear play at 0ms!
  React.useEffect(() => {
    if (subTab !== 'quiz' || !activeQuizBank.length) return;
    const upcoming = [];
    for (let offset = 0; offset <= 2; offset += 1) {
      const q = activeQuizBank[(quizIdx + offset) % activeQuizBank.length];
      if (q?.sentence) upcoming.push(q.sentence);
      else if (q?.answer) upcoming.push(q.answer);
    }
    if (upcoming.length > 0) prefetchEnglishAudio(upcoming, { limit: 4, concurrency: 2 });
  }, [subTab, quizIdx, activeQuizBank]);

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
      awardLearningStars(3, 'english_theory_quiz', `Trả lời đúng lý thuyết ${currentQuiz.level}`);
      addToast?.('🎉 Chính xác tuyệt đối! +3 ⭐', 'success');
    } else {
      playMismatchSound();
      try {
        recordDetailedMistake({
          exercise: {
            uid: `en_theory:${currentQuiz.id || quizIdx}`,
            mode: 'grammar_theory',
            lang: 'en',
            level: currentQuiz.level || 'A1–C2',
            term: currentQuiz.answer || '',
            meaning: currentQuiz.explanation || '',
            prompt: currentQuiz.question || currentQuiz.prompt || '',
            subPrompt: currentQuiz.topic ? `Chuyên đề: ${currentQuiz.topic}` : (currentQuiz.domain || ''),
            sentence: currentQuiz.sentence || '',
            sentenceVi: currentQuiz.explanation || '',
            explanation: currentQuiz.explanation || '',
            answerDisplay: currentQuiz.answer || '',
            options: (currentQuiz.options || []).map((lbl, oi) => ({
              id: `ent_${oi}`,
              label: String(lbl),
              isCorrect: lbl === currentQuiz.answer
            }))
          },
          chosenAnswer: opt,
          elapsedSec: 0,
          source: 'en_theory',
          sourceLabel: `📘 Lý Thuyết Anh (${currentQuiz.level || 'A0–C2'})`
        });
      } catch {}
    }
    const enReplay = currentQuiz.sentence || currentQuiz.answer;
    if (enReplay) {
      speakEnglishInstant(enReplay, { slow: slowSpeech });
    }
  };

  return (
    <div className="w-full mx-auto space-y-4 sm:space-y-5">
      {/* Hero Banner — Symmetrically Centered & Foldable */}
      <FoldableSection
        id="en_theory_hero"
        scope="en_theory"
        title="Bách Khoa Lý Thuyết Tiếng Anh Toàn Tập (A0 → C2)"
        subtitle={`${ENGLISH_THEORY_STATS.totalDomains} chuyên đề • ${ENGLISH_THEORY_STATS.totalTopics} chủ điểm • ${ENGLISH_THEORY_STATS.totalIrregularVerbs} BQT & ${ENGLISH_THEORY_STATS.totalPhrasalVerbs} Phrasal Verbs`}
        icon="📚"
        badge={`✅ ${masteredTopics.size}/${ENGLISH_THEORY_STATS.totalTopics} Chủ Điểm`}
        accent="amber"
        compactHeader
        defaultOpen={true}
        summaryChips={[
          `Đã nắm: ${masteredTopics.size}/${ENGLISH_THEORY_STATS.totalTopics}`,
          `${ENGLISH_THEORY_STATS.totalDomains} Chuyên đề A0–C2`,
          `${ENGLISH_THEORY_STATS.totalQuizzes} Câu kiểm tra`
        ]}
      >
      <div className="space-y-4">
        <div className="flex flex-col items-center text-center gap-3.5">
          <div className="space-y-2 max-w-3xl mx-auto">
            <div className="flex flex-wrap items-center justify-center gap-2">
              <div className="inline-flex items-center justify-center gap-2 px-3.5 py-1 rounded-full bg-amber-400/15 border border-amber-400/35 text-amber-300 text-[11px] font-black uppercase tracking-wider">
                <Crown className="w-3.5 h-3.5 shrink-0" />
                <span>Bách Khoa Toàn Thư Ngữ Pháp &amp; Lý Thuyết Tiếng Anh</span>
              </div>
              {onNavigateTab && (
                <>
                  <button
                    type="button"
                    onClick={() => onNavigateTab('english_exams')}
                    className="px-3.5 py-1 rounded-full bg-gradient-to-r from-amber-400 to-rose-500 hover:brightness-110 text-slate-950 text-[11px] font-black cursor-pointer shadow"
                  >
                    🏛️ Vào Kho 1,500 Đề IELTS · TOEIC · VSTEP →
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      try { sessionStorage.setItem('kids_exam_guide_initial_tab', 'ielts'); } catch {}
                      onNavigateTab('exam_guide');
                    }}
                    className="px-3.5 py-1 rounded-full bg-slate-900 hover:bg-slate-800 border border-amber-400/60 text-amber-200 text-[11px] font-black cursor-pointer"
                  >
                    📘 Cẩm Nang Cấu Trúc Đề Thi →
                  </button>
                  <button
                    type="button"
                    data-en-theory-connected-link="true"
                    onClick={() => {
                      try {
                        sessionStorage.setItem('kids_phonetics_target_tab', 'connected');
                        sessionStorage.setItem('kids_connected_speech_lang', 'en');
                      } catch {}
                      onNavigateTab('phonetics');
                    }}
                    className="px-3.5 py-1 rounded-full bg-gradient-to-r from-pink-500/25 to-cyan-500/25 hover:brightness-110 border border-pink-300/60 text-pink-100 text-[11px] font-black cursor-pointer"
                  >
                    🔗 Nối Từ, Nuốt Âm &amp; Bỏ Từ Giao Tiếp (60 Mẫu) →
                  </button>
                </>
              )}
            </div>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-black text-white font-heading text-balance">
              Kho Lý Thuyết Tiếng Anh Toàn Tập (Cơ Bản A0 → Siêu Nâng Cao C2) 📚
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-3xl mx-auto text-pretty">
              Hệ thống hóa trọn bộ {ENGLISH_THEORY_STATS.totalDomains} chuyên đề cốt lõi ({ENGLISH_THEORY_STATS.totalTopics} chủ điểm song ngữ EN ↔ VI, {ENGLISH_THEORY_STATS.totalTables} bảng so sánh, {ENGLISH_THEORY_STATS.totalQuickChecks} bài tự kiểm tra, {ENGLISH_THEORY_STATS.totalIrregularVerbs} động từ bất quy tắc, {ENGLISH_THEORY_STATS.totalPhrasalVerbs} cụm động từ &amp; phát âm mẫu).
            </p>
          </div>

          {/* EXACT 4 EVEN HERO CONTROLS (2x2 mobile / 4x1 desktop) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 w-full max-w-3xl mx-auto">
            <div className="w-full px-3 py-2 rounded-2xl bg-emerald-500/15 border border-emerald-400/40 text-emerald-200 text-xs font-black flex items-center justify-center text-center truncate">
              ✅ Đã nắm: {masteredTopics.size}/{ENGLISH_THEORY_STATS.totalTopics}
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
            {onNavigateTab && (
              <>
                <button
                  type="button"
                  onClick={() => onNavigateTab?.('phonetics')}
                  className="child-lock-hide w-full px-3 py-2 rounded-2xl bg-indigo-500/20 hover:bg-indigo-500/35 border border-indigo-400/40 text-indigo-200 text-xs font-black cursor-pointer text-center truncate"
                >
                  🗣️ Bảng 44 Âm IPA →
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateTab?.('chinese_theory')}
                  className="child-lock-hide w-full px-3 py-2 rounded-2xl bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/40 text-rose-200 text-xs font-black cursor-pointer text-center truncate"
                >
                  🇨🇳 Lý Thuyết Trung →
                </button>
              </>
            )}
          </div>
        </div>

        {/* Top Navigation Tabs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 pt-3 border-t border-white/10">
          {[
            { id: 'encyclopedia', label: `${ENGLISH_THEORY_STATS.totalDomains} Chuyên Đề (${ENGLISH_THEORY_STATS.totalTopics})`, icon: '📖' },
            { id: 'irregular', label: `Động Từ Bất Quy Tắc (${ENGLISH_THEORY_STATS.totalIrregularVerbs})`, icon: '🔤' },
            { id: 'phrasal', label: `Cụm Động Từ Vàng (${ENGLISH_THEORY_STATS.totalPhrasalVerbs})`, icon: '🚀' },
            { id: 'quiz', label: `Kiểm Tra Lý Thuyết (${totalEnTheoryQuizzes})`, icon: '🧪' }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                playClickSound();
                setSubTab(tab.id);
              }}
              className={`px-3 py-2.5 rounded-2xl text-xs font-black transition flex items-center justify-center gap-1.5 cursor-pointer border ${
                subTab === tab.id
                  ? 'bg-gradient-to-r from-amber-400/25 via-pink-500/20 to-cyan-500/25 border-amber-400/60 text-white shadow-lg'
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

      {/* V132: 4-Stage Theory Governance Banner (100% Open for Stages 2–4; Kids-Safe + Parent/Admin Unlock for Stage 1) */}
      {stageAccess.isKidsRestrictedStage && !stageAccess.isFullTheoryOpen ? (
        <section
          data-kids-theory-guard="en"
          className="rounded-3xl border-2 border-pink-400/50 bg-gradient-to-br from-pink-950/65 via-[#1d1138] to-indigo-950/65 p-4 space-y-3 shadow-xl"
        >
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-pink-500/25 border border-pink-300/60 text-pink-100 text-[10.5px] font-black">
                <span>🧸</span>
                <span>CHẾ ĐỘ LÝ THUYẾT AN TOÀN · CẤP 1 (1 TUỔI → LỚP 5)</span>
              </div>
              <p className="text-xs text-pink-100/90 leading-relaxed">
                Bé đang được mở <strong>{allowedEnDomains.length}/{ENGLISH_THEORY_DOMAINS.length}</strong> chuyên đề nền tảng đúng độ tuổi (Ngữ âm, Từ loại, Câu đơn giản) để tránh quá tải. <strong>{lockedEnDomains.length}</strong> chuyên đề nâng cao (12 thì, Bị động, Điều kiện, IELTS C1–C2) đang được khóa an toàn — chỉ mở khi <strong>Phụ Huynh hoặc Admin</strong> cấp quyền!
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  try { sessionStorage.setItem('kids_phonetics_target_tab', 'alphabet'); } catch {}
                  onNavigateTab?.('phonetics');
                }}
                className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-pink-500 to-amber-400 text-slate-950 text-xs font-black cursor-pointer shadow"
              >
                🔤 Về Bảng Chữ Cái &amp; 7 Bài Hát Em Bé
              </button>
              <button
                type="button"
                onClick={() => setShowLockedDrawer((v) => !v)}
                className="px-3.5 py-2 rounded-xl bg-slate-900/90 border border-pink-300/45 text-pink-100 text-xs font-black cursor-pointer"
              >
                {showLockedDrawer ? '▲ Ẩn Chuyên Đề Đang Khóa' : `🔒 Xem ${lockedEnDomains.length} Chuyên Đề Cần Quyền PH/Admin`}
              </button>
            </div>
          </div>

          {showLockedDrawer && lockedEnDomains.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-2 border-t border-pink-300/20">
              {lockedEnDomains.map((dom) => {
                const alreadySent = requestedKeys.has(dom.id);
                return (
                  <div key={dom.id} className="p-2.5 rounded-2xl bg-slate-950/75 border border-pink-300/25 flex items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <div className="font-black text-white truncate">🔒 {dom.title}</div>
                      <div className="text-[10.5px] text-pink-200/80 truncate">Cấp độ: {dom.tier?.toUpperCase()} · Cần Phụ Huynh hoặc Admin duyệt mở</div>
                    </div>
                    <button
                      type="button"
                      disabled={alreadySent}
                      onClick={() => handleRequestUnlockDomain(dom)}
                      className={`px-2.5 py-1.5 rounded-xl text-[10.5px] font-black shrink-0 cursor-pointer ${
                        alreadySent
                          ? 'bg-emerald-500/20 border border-emerald-400/45 text-emerald-200 cursor-default'
                          : 'bg-pink-500/30 hover:bg-pink-500/50 border border-pink-300/60 text-white'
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
          data-full-theory-banner="en"
          className="rounded-2xl border border-emerald-400/35 bg-emerald-950/35 px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs"
        >
          <span className="font-black text-emerald-200">
            ✅ {stageAccess.meta.icon} {stageAccess.meta.shortLabel}: Đã mở khóa TOÀN BỘ {ENGLISH_THEORY_DOMAINS.length}/16 chuyên đề Lý Thuyết Tiếng Anh (A0 → C2)!
          </span>
          <span className="text-[11px] text-emerald-100/80 font-bold">Không giới hạn ngữ pháp · Bất quy tắc · Phrasal Verbs · Trắc nghiệm</span>
        </div>
      )}

      {/* ═══════════ TAB 1: ENCYCLOPEDIA (DOMAINS A0 -> C2) ═══════════ */}
      {subTab === 'encyclopedia' && (
        <div className="space-y-4">
          {/* Reader Mode Toggle: Flip-Book (Default) vs Scroll List */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <span className="text-xs font-bold text-slate-400">
              {readMode === 'book'
                ? '📖 Đang mở chế độ Sách Lật Trang 2 Mặt (bên trái: Công thức & Lý thuyết • bên phải: Ví dụ & Bẫy thi)'
                : '📋 Đang mở chế độ Danh Sách Cuộn toàn bộ'}
            </span>
            <div className="inline-flex rounded-2xl bg-slate-900 border border-white/15 p-1 gap-1">
              <button
                type="button"
                onClick={() => { playClickSound(); setReadMode('book'); }}
                className={`px-3 py-1.5 rounded-xl text-xs font-black cursor-pointer transition ${
                  readMode === 'book'
                    ? 'bg-gradient-to-r from-amber-400 to-cyan-400 text-slate-950 shadow'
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
                    ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/50'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                📋 Danh Sách Cuộn
              </button>
            </div>
          </div>

          {readMode === 'book' ? (
            <TheoryFlipBookReader
              lang="en"
              bookTitle="Cẩm Nang Ngữ Pháp & Lý Thuyết Tiếng Anh Toàn Tập"
              bookSubtitle="Học từng trang logic từ A0 Cơ Bản đến C2 Siêu Nâng Cao (IELTS 8.0+ / CPE): mỗi chủ điểm gồm 2 trang đối chiếu Công thức + Giải thích ↔ Ví dụ nghe trực tiếp + Bẫy hay sai."
              bookBadge="Ấn Bản Sách Điện Tử A0 → C2"
              accentGradient="from-amber-300 via-pink-300 to-cyan-300"
              domains={allowedEnDomains}
              masteredTopics={masteredTopics}
              onToggleMastered={toggleMasteredTopic}
              onSpeakExample={(ex) => speakSample(ex.en)}
              slowSpeech={slowSpeech}
              storageKeyPrefix="kids_en_theory_book"
            />
          ) : (
            <>
              {/* Search + Tier Filter */}
          <div className="rounded-3xl border border-white/10 bg-slate-900/85 p-3.5 sm:p-4 space-y-3">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm kiếm quy tắc, công thức, bẫy thi (VD: đảo ngữ, OSASCOMP, must have, used to, passive, -ed...)"
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-950 border border-white/15 text-xs sm:text-sm text-white focus:outline-none focus:border-cyan-400"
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
                      ? 'bg-cyan-500/25 border-cyan-400 text-cyan-200'
                      : 'bg-slate-950 border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* 2-Column Domain Browser + Deep Content */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* Left Sidebar: Domains */}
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
                          ? 'bg-gradient-to-r from-cyan-500/20 via-indigo-500/20 to-slate-900 border-cyan-400/60 shadow-lg'
                          : 'bg-slate-900/80 border-white/10 hover:bg-slate-800/80 hover:border-white/20'
                      }`}
                    >
                      <span className="text-2xl shrink-0 mt-0.5">{domain.icon}</span>
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-black uppercase text-cyan-300">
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

            {/* Right Reader: Detailed Topics */}
            <div className="lg:col-span-8 space-y-4">
              {activeDomain && (
                <>
                  <div className="rounded-3xl border border-white/10 bg-slate-900/90 p-5 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className={`px-3 py-1 rounded-full text-[11px] font-black border ${activeDomain.badgeClass}`}>
                        Chuyên đề {activeDomain.order} • Trình độ {activeDomain.levelRange}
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
                            <span className="inline-block px-2.5 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-400/40 text-indigo-200 text-[10px] font-black">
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

                        {/* Core Formulas */}
                        <div className="space-y-2">
                          <div className="text-xs font-black uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                            <span>📐</span>
                            <span>Công Thức &amp; Quy Tắc Vàng</span>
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

                        {/* Deep Explanation Details */}
                        <div className="space-y-1.5">
                          <div className="text-xs font-black uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
                            <span>🧠</span>
                            <span>Giải Thích Chuyên Sâu &amp; Ngoại Lệ</span>
                          </div>
                          <ul className="space-y-1.5">
                            {topic.details.map((dt, idx) => (
                              <li key={idx} className="text-xs sm:text-sm text-slate-200 leading-relaxed flex items-start gap-2">
                                <span className="text-cyan-400 mt-1 shrink-0">•</span>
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

                        {/* Audio Interactive Examples */}
                        <div className="space-y-2">
                          <div className="text-xs font-black uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                            <span>🔊</span>
                            <span>Ví Dụ Minh Họa (Bấm Nghe Phát Âm Chuẩn)</span>
                          </div>
                          <div className="grid grid-cols-1 gap-2">
                            {topic.examples.map((ex, idx) => (
                              <div
                                key={idx}
                                className="p-3 rounded-2xl bg-slate-950/80 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                              >
                                <div className="space-y-0.5">
                                  <div className="text-xs sm:text-sm font-bold text-white">{ex.en}</div>
                                  <div className="text-[11px] sm:text-xs text-slate-400">{ex.vi}</div>
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0 self-start sm:self-center">
                                  <button
                                    type="button"
                                    onClick={() => speakSample(ex.en)}
                                    className="px-3 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/40 text-cyan-200 text-xs font-black flex items-center gap-1.5 cursor-pointer"
                                  >
                                    <Volume2 className="w-3.5 h-3.5" />
                                    <span>Nghe</span>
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

                        {/* Common Trap Warning */}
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

      {/* ═══════════ TAB 2: IRREGULAR VERBS MASTER TABLE ═══════════ */}
      {subTab === 'irregular' && stageAccess.isKidsRestrictedStage && stageAccess.theoryMode === 'kids_alphabet_only' && (
        <div className="rounded-3xl border-2 border-pink-400/45 bg-slate-900/90 p-6 text-center space-y-3">
          <div className="text-3xl">🧸🔒</div>
          <h3 className="text-base font-black text-white">Bảng Động Từ Bất Quy Tắc (V1–V2–V3)</h3>
          <p className="text-xs text-pink-100/85 max-w-lg mx-auto">
            Chuyên mục này dành cho Cấp 2–4 hoặc bé Cấp 1 đã được <strong>Phụ Huynh / Admin</strong> mở quyền Lý Thuyết Tiểu Học / Full.
          </p>
          <button
            type="button"
            onClick={() => handleRequestUnlockDomain({ id: 'twelve_tenses', title: 'Động Từ Bất Quy Tắc & 12 Thì' })}
            className="px-4 py-2 rounded-xl bg-pink-500/30 border border-pink-300/60 text-white text-xs font-black cursor-pointer"
          >
            💌 Xin Ba Mẹ / Admin Mở Khóa Mục Này
          </button>
        </div>
      )}

      {subTab === 'irregular' && !(stageAccess.isKidsRestrictedStage && stageAccess.theoryMode === 'kids_alphabet_only') && (
        <div className="rounded-3xl border border-white/10 bg-slate-900/90 p-4 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-black text-white">
                🔤 Bảng Động Từ Bất Quy Tắc Thiết Yếu ({filteredIrregular.length} từ)
              </h2>
              <p className="text-xs text-slate-400">
                Chia theo 4 nhóm quy luật ghi nhớ nhanh (A-A-A, A-B-A, A-B-B, A-B-C) — bấm vào hàng để nghe đọc cả 3 cột V1–V2–V3!
              </p>
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              {['all', 'A-A-A', 'A-B-A', 'A-B-B', 'A-B-C'].map((grp) => (
                <button
                  key={grp}
                  type="button"
                  onClick={() => setIrregGroup(grp)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black border cursor-pointer ${
                    irregGroup === grp
                      ? 'bg-cyan-500/25 border-cyan-400 text-cyan-200'
                      : 'bg-slate-950 border-white/10 text-slate-400'
                  }`}
                >
                  {grp === 'all' ? 'Tất cả' : grp}
                </button>
              ))}
            </div>
          </div>

          <input
            type="text"
            value={irregSearch}
            onChange={(e) => setIrregSearch(e.target.value)}
            placeholder="Tìm động từ (VD: go, went, buy, nghĩa tiếng Việt...)"
            className="w-full px-4 py-2.5 rounded-2xl bg-slate-950 border border-white/15 text-xs sm:text-sm text-white focus:outline-none focus:border-cyan-400"
          />

          <div className="overflow-x-auto rounded-2xl border border-white/10">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead className="bg-slate-950 text-cyan-300 uppercase text-[11px] font-black">
                <tr>
                  <th className="p-3">V1 (Nguyên mẫu)</th>
                  <th className="p-3">V2 (Quá khứ)</th>
                  <th className="p-3">V3 (Phân từ 2)</th>
                  <th className="p-3">Nghĩa Tiếng Việt</th>
                  <th className="p-3 text-center">Nhóm</th>
                  <th className="p-3 text-right">Nghe</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 bg-slate-900/50">
                {filteredIrregular.map((item, idx) => (
                  <tr
                    key={idx}
                    onClick={() => speakSample(`${item.v1.split(' ')[0]}, ${item.v2.split(' ')[0]}, ${item.v3.split(' ')[0]}`)}
                    className="hover:bg-slate-800/70 transition cursor-pointer"
                  >
                    <td className="p-3 font-black text-white">{item.v1}</td>
                    <td className="p-3 font-bold text-amber-300">{item.v2}</td>
                    <td className="p-3 font-bold text-pink-300">{item.v3}</td>
                    <td className="p-3 text-slate-200">{item.vi}</td>
                    <td className="p-3 text-center">
                      <span className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-mono-code text-cyan-300">
                        {item.group}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <span className="inline-flex items-center justify-center p-1.5 rounded-lg bg-cyan-500/15 text-cyan-300" title="Nghe V1-V2-V3">
                          <Volume2 className="w-3.5 h-3.5" />
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            speakViTheory(item.vi);
                          }}
                          className="px-2 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/30 border border-emerald-400/35 text-emerald-200 text-[10px] font-black cursor-pointer"
                          title="Nghe nghĩa Tiếng Việt"
                        >
                          🇻🇳
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ═══════════ TAB 3: PHRASAL VERBS MATRIX ═══════════ */}
      {subTab === 'phrasal' && stageAccess.isKidsRestrictedStage && !stageAccess.isFullTheoryOpen && (
        <div className="rounded-3xl border-2 border-pink-400/45 bg-slate-900/90 p-6 text-center space-y-3">
          <div className="text-3xl">🧸🔒</div>
          <h3 className="text-base font-black text-white">Cụm Động Từ Nâng Cao (Phrasal Verbs B1–C2)</h3>
          <p className="text-xs text-pink-100/85 max-w-lg mx-auto">
            Mục này đang khóa an toàn cho bé Cấp 1 (1 Tuổi → Lớp 5) để tránh quá tải. Ba Mẹ hoặc Admin có thể mở khóa bất kỳ lúc nào.
          </p>
          <button
            type="button"
            onClick={() => handleRequestUnlockDomain({ id: 'collocations_idioms_speaking', title: 'Cụm Động Từ Vàng (Phrasal Verbs)' })}
            className="px-4 py-2 rounded-xl bg-pink-500/30 border border-pink-300/60 text-white text-xs font-black cursor-pointer"
          >
            💌 Xin Ba Mẹ / Admin Mở Khóa Mục Này
          </button>
        </div>
      )}

      {subTab === 'phrasal' && !(stageAccess.isKidsRestrictedStage && !stageAccess.isFullTheoryOpen) && (
        <div className="rounded-3xl border border-white/10 bg-slate-900/90 p-4 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-black text-white">
                🚀 Kho Cụm Động Từ Vàng A2–C2 ({filteredPhrasal.length} cụm)
              </h2>
              <p className="text-xs text-slate-400">
                Các Phrasal Verbs xuất hiện thường xuyên nhất trong giao tiếp bản xứ, TOEIC và IELTS Reading/Speaking.
              </p>
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              {['all', 'A2', 'B1', 'B2', 'C1', 'C2'].map((lv) => (
                <button
                  key={lv}
                  type="button"
                  onClick={() => setPvLevel(lv)}
                  className={`px-2.5 py-1 rounded-xl text-[11px] font-black border cursor-pointer ${
                    pvLevel === lv
                      ? 'bg-cyan-500/25 border-cyan-400 text-cyan-200'
                      : 'bg-slate-950 border-white/10 text-slate-400'
                  }`}
                >
                  {lv === 'all' ? 'Tất cả' : lv}
                </button>
              ))}
            </div>
          </div>

          <input
            type="text"
            value={pvSearch}
            onChange={(e) => setPvSearch(e.target.value)}
            placeholder="Tìm cụm động từ (VD: give up, put off, account for, separable, mang lại...)"
            className="w-full px-4 py-2.5 rounded-2xl bg-slate-950 border border-white/15 text-xs sm:text-sm text-white focus:outline-none focus:border-cyan-400"
          />

          <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {filteredPhrasal.map((pv, idx) => (
              <div
                key={idx}
                className="rounded-2xl bg-slate-950/85 border border-white/10 hover:border-cyan-400/40 p-4 flex flex-col justify-between space-y-3 transition"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-base font-black text-cyan-300">{pv.pv}</span>
                    <div className="flex items-center gap-1">
                      {pv.type && (
                        <span className="px-2 py-0.5 rounded-full bg-indigo-500/15 border border-indigo-400/30 text-indigo-200 text-[9px] font-black">
                          {pv.type}
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded-full bg-amber-400/15 border border-amber-400/35 text-amber-300 text-[10px] font-black">
                        {pv.level}
                      </span>
                    </div>
                  </div>
                  <div className="text-xs sm:text-sm font-bold text-white">{pv.meaning}</div>
                  <div className="text-xs text-slate-300 italic">"{pv.ex}"</div>
                  {pv.viEx && <div className="text-[11px] text-slate-400">→ {pv.viEx}</div>}
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => speakSample(`${pv.pv}. ${pv.ex}`)}
                    className="flex-1 py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/30 border border-cyan-400/30 text-cyan-200 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Nghe Anh</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => speakViTheory(`${pv.meaning}. ${pv.viEx || ''}`)}
                    className="px-3 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/30 border border-emerald-400/35 text-emerald-200 text-xs font-black flex items-center justify-center gap-1 cursor-pointer"
                    title="Nghe nghĩa & ví dụ Tiếng Việt"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>🇻🇳 Nghĩa</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ═══════════ TAB 4: INTERACTIVE THEORY QUIZ LAB ═══════════ */}
      {subTab === 'quiz' && currentQuiz && (
        <div className="rounded-3xl border border-purple-400/30 bg-slate-900/90 p-5 sm:p-7 max-w-3xl mx-auto space-y-5 shadow-2xl">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            {[
              { id: 'all', label: `🌐 Tất cả (${totalEnTheoryQuizzes})` },
              { id: 'core', label: `📘 Cốt lõi (${ENGLISH_THEORY_STATS.totalQuizzes})` },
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
                    ? 'bg-purple-500/30 border-purple-300 text-white'
                    : 'bg-slate-950/75 border-white/10 text-slate-400 hover:text-white'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-purple-500/20 border border-purple-400/40 text-purple-200 text-xs font-black">
                Câu {(quizIdx % Math.max(1, activeQuizBank.length)) + 1} / {activeQuizBank.length} • Trình độ {currentQuiz.level}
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
              <div className="text-[11px] font-bold text-cyan-300">
                📐 {currentQuiz.patternName}{currentQuiz.formula ? ` • ${currentQuiz.formula}` : ''}
              </div>
            )}
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-base sm:text-xl font-black text-white leading-snug">
                {currentQuiz.question}
              </h3>
              {(currentQuiz.sentence || currentQuiz.answer) && (
                <button
                  type="button"
                  onClick={() => speakEnglishInstant(quizAnswer !== null ? (currentQuiz.sentence || currentQuiz.answer) : (currentQuiz.sentence || currentQuiz.question), { slow: slowSpeech })}
                  className="px-2.5 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/40 text-cyan-200 text-xs font-black shrink-0 cursor-pointer inline-flex items-center gap-1"
                  title="Nghe phát âm Tiếng Anh chuẩn ngay lập tức"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Nghe Anh</span>
                </button>
              )}
            </div>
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
                  <span className="font-mono-code text-cyan-300 mr-2">{String.fromCharCode(65 + idx)}.</span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          {quizAnswer !== null && (
            <div className="space-y-3 pt-2">
              <div className="p-4 rounded-2xl bg-cyan-500/10 border border-cyan-400/35 text-xs sm:text-sm text-cyan-100 leading-relaxed flex items-start justify-between gap-2">
                <div>
                  <span className="font-black text-cyan-300">💡 Giải thích chi tiết: </span>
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
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-cyan-400 to-indigo-500 text-slate-950 font-black text-sm cursor-pointer flex items-center justify-center gap-2"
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
