/**
 * PhoneticMasterChartsPage.jsx — Trung Tâm 2 Bảng Phiên Âm Tiếng Anh (44 Âm IPA) & Tiếng Trung (Pinyin 21×36)
 *
 * Tính năng nổi bật:
 * 1. Bảng Phiên Âm Tiếng Anh Chuẩn Quốc Tế IPA (44 Âm):
 *    - 12 Nguyên âm đơn + 8 Nguyên âm đôi + 24 Phụ âm (Vô thanh / Hữu thanh)
 *    - Chi tiết Khẩu hình miệng, Lỗi người Việt hay mắc, Spellings, Từ mẫu & Cặp tối thiểu
 *    - Quy tắc đọc đuôi -s/-es (3 cách) & -ed (3 cách) bấm nghe trực tiếp
 * 2. Bảng Phiên Âm Tiếng Trung Quốc Tế Hán Ngữ Bính Âm (Pinyin):
 *    - 21 Thanh mẫu (+ y/w) chia 6 nhóm cấu âm (Bật hơi vs Không bật hơi)
 *    - 36 Vận mẫu chia 4 nhóm (Đơn, Kép, Mũi -n/-ng, er)
 *    - Bộ Ghép Âm Tương Tác 3 bước + Ma Trận Ghép Âm Pinyin Toàn Cảnh 24×37 theo Thanh Điệu 1–4
 *    - Tra cứu tức thì Hán tự & nghĩa thật từ CSDL 2,310+ từ + Quy đổi đọc bồi Tiếng Việt tự động
 *    - 5 Thanh điệu & 4 Quy tắc Biến điệu vàng (3+3, 不, 一, 儿化)
 * 3. Phòng Luyện Cặp Âm Hay Nhầm (Minimal Pairs) & Mini-Quiz Thử Tai Nghe Song Ngữ thưởng ⭐!
 */
import { useState, useMemo, useEffect, useCallback, useRef, Suspense } from 'react';
import { lazyWithRetry } from '../utils/lazyWithRetry.js';
import {
  Volume2,
  Sparkles,
  Search,
  CheckCircle2,
  Zap,
  Sliders,
  ChevronDown,
  ChevronUp,
  Headphones,
  RotateCw,
  Play,
  Pause,
  Square
} from 'lucide-react';
import { openStudyClockStudio } from '../services/studyTimerService.js';
import FoldableSection from './FoldableSection.jsx';
import {
  ENGLISH_MONOPHTHONGS,
  ALL_ENGLISH_IPA_SOUNDS,
  ENGLISH_SUFFIX_RULES,
  ENGLISH_MINIMAL_PAIRS_LAB,
  PINYIN_INITIAL_GROUPS,
  PINYIN_INITIALS_LIST,
  PINYIN_FINALS_LIST,
  PINYIN_MATRIX_ROWS,
  PINYIN_MATRIX_COLS,
  CHINESE_SANDHI_RULES,
  buildPinyinSyllableWithTone
} from '../data/phoneticChartsData.js';
import {
  CHINESE_DICTIONARY_DATABASE,
  CHINESE_DICT_STATS,
  TONE_MARKS_GUIDE,
  normalizeForSearch
} from '../constants/chineseDictionaryDatabase.js';
import { convertPinyinSyllableToVi, PINYIN_TO_VI_RULES_GUIDE } from '../utils/pinyinToVi.js';
import { ChineseViPhoneticStudio } from './ChineseViPhoneticStudio.jsx';
import { openInChineseWritingStudio } from '../utils/hanziWritingCatalog.js';
import { speakWord, speakChineseWord, speakVietnameseDetailed } from '../services/nativeSpeechEngine.js';
import { buildPhoneticRuleVietnameseScript } from '../utils/theorySpeechBuilder.js';
import GlobalSpeechControlBar from './GlobalSpeechControlBar.jsx';
import { awardLearningStars } from '../services/learningProgressHub.js';
import { playMatchSound, playMismatchSound, playClickSound } from '../utils/gameAudio.js';
import { speakWithCuteVoice } from '../utils/alphabetSongPlayer.js';
import {
  getLocalSubscriptionState,
  subscribeSubscriptionState,
  getEffectiveUserTier,
  isAdminUnrestricted,
  evaluateCapabilityAccess,
  openSubscriptionUpgradeModal
} from '../services/subscriptionTierEngine.js';
import TierLockedGateOverlay from './TierLockedGateOverlay.jsx';
import { useLearnerStageAccess, submitTheoryUnlockRequest } from '../services/learnerStageEngine.js';

const ConnectedSpeechMasterStudio = lazyWithRetry(() => import('./ConnectedSpeechMasterStudio.jsx'));
const BilingualAlphabetMasterPanel = lazyWithRetry(() => import('./BilingualAlphabetMasterPanel.jsx'));

// Build O(1) lookup maps from 2,310+ dictionary entries & character breakdowns
// so clicking any Pinyin cell in the 24x37 matrix finds authentic Hanzi audio immediately!
const { EXACT_PINYIN_SAMPLES, PLAIN_PINYIN_SAMPLES } = (() => {
  const exactMap = new Map();
  const plainMap = new Map();

  for (const entry of CHINESE_DICTIONARY_DATABASE) {
    if (Array.isArray(entry.wordBreakdown)) {
      for (const piece of entry.wordBreakdown) {
        if (!piece.char || !piece.pinyin) continue;
        const markedKey = piece.pinyin.toLowerCase().trim();
        const plainKey = normalizeForSearch(markedKey).replace(/v/g, 'ü');
        const info = { hanzi: piece.char, pinyin: piece.pinyin, parentEntry: entry };
        if (!exactMap.has(markedKey)) exactMap.set(markedKey, info);
        if (!plainMap.has(plainKey)) plainMap.set(plainKey, info);
      }
    }
    const wordMarked = String(entry.pinyin || '').split('/')[0].trim().toLowerCase();
    const wordPlain = normalizeForSearch(wordMarked).replace(/v/g, 'ü');
    if (wordMarked && !exactMap.has(wordMarked)) {
      exactMap.set(wordMarked, { hanzi: entry.hanziClean || entry.hanzi, pinyin: entry.pinyin, parentEntry: entry });
    }
    if (wordPlain && !plainMap.has(wordPlain)) {
      plainMap.set(wordPlain, { hanzi: entry.hanziClean || entry.hanzi, pinyin: entry.pinyin, parentEntry: entry });
    }
  }
  return { EXACT_PINYIN_SAMPLES: exactMap, PLAIN_PINYIN_SAMPLES: plainMap };
})();

const TONE_BUTTONS = [
  { tone: 1, label: 'Thanh 1 (ā)', short: 'T1 ā', cls: 'text-sky-300 border-sky-400/50 bg-sky-500/15' },
  { tone: 2, label: 'Thanh 2 (á)', short: 'T2 á', cls: 'text-emerald-300 border-emerald-400/50 bg-emerald-500/15' },
  { tone: 3, label: 'Thanh 3 (ǎ)', short: 'T3 ǎ', cls: 'text-fuchsia-300 border-fuchsia-400/50 bg-fuchsia-500/15' },
  { tone: 4, label: 'Thanh 4 (à)', short: 'T4 à', cls: 'text-amber-300 border-amber-400/50 bg-amber-500/15' },
  { tone: 0, label: 'Thanh Nhẹ',   short: 'Nhẹ',  cls: 'text-slate-300 border-slate-500/50 bg-slate-500/15' }
];

function findMatchingDictEntriesForSyllable(markedSyllable, plainSyllable, limit = 6) {
  if (!markedSyllable && !plainSyllable) return [];
  const exactMatches = [];
  const partialMatches = [];
  const targetMarked = String(markedSyllable || '').toLowerCase();
  const targetPlain = normalizeForSearch(plainSyllable || targetMarked);

  for (const e of CHINESE_DICTIONARY_DATABASE) {
    const pLower = String(e.pinyin || '').toLowerCase();
    const firstCharPinyin = e.wordBreakdown?.[0]?.pinyin?.toLowerCase();
    if (pLower === targetMarked || firstCharPinyin === targetMarked) {
      exactMatches.push(e);
      if (exactMatches.length >= limit) return exactMatches;
    } else if (e.wordBreakdown?.some((b) => normalizeForSearch(b.pinyin) === targetPlain)) {
      if (partialMatches.length < limit) partialMatches.push(e);
    }
  }
  return [...exactMatches, ...partialMatches].slice(0, limit);
}

export default function PhoneticMasterChartsPage({ addToast, onNavigateTab }) {
  const stageAccess = useLearnerStageAccess();
  const [activeChart, setActiveChart] = useState(() => {
    try {
      const target = sessionStorage.getItem('kids_phonetics_target_tab');
      if (target) {
        sessionStorage.removeItem('kids_phonetics_target_tab');
        if (['alphabet', 'en', 'zh', 'lab', 'connected'].includes(target)) return target;
      }
    } catch {}
    return stageAccess.stage === 'stage_1_kids' ? 'alphabet' : 'en';
  });

  const [slowMode, setSlowMode] = useState(false);
  const [showAudioControls, setShowAudioControls] = useState(false);
  const [cuteVoiceOn, setCuteVoiceOn] = useState(() => stageAccess.stage === 'stage_1_kids');
  const [connectedReqSent, setConnectedReqSent] = useState(false);
  const [subState, setSubState] = useState(() => getLocalSubscriptionState());
  const currentUserObj = useMemo(() => {
    try { return JSON.parse(localStorage.getItem('v5_user_info') || 'null'); } catch { return null; }
  }, []);
  const effectiveTier = getEffectiveUserTier(currentUserObj);
  const isAdminUser = isAdminUnrestricted(currentUserObj);
  useEffect(() => subscribeSubscriptionState(setSubState), []);
  const connectedSpeechAccess = useMemo(() => {
    if (stageAccess.isKidsRestrictedStage && !stageAccess.allowConnectedSpeech) {
      return {
        allowed: false,
        kidsStageLocked: true,
        requiredTier: 'basic',
        summaryText: '🧸 Mục 97 Mẫu Nối Từ – Bỏ Từ thuộc kiến thức nâng cao dành cho Cấp 2–4. Bé Cấp 1 cần Phụ Huynh hoặc Admin mở quyền để học thêm.'
      };
    }
    return { allowed: true, kidsStageLocked: false, requiredTier: 'basic', summaryText: 'Đã mở khóa' };
  }, [stageAccess]);

  // ── Auto-Read Phonetics Chart Engine (44 English IPA + Chinese Pinyin Initials/Finals/4-Tones) ──
  const [autoReadState, setAutoReadState] = useState({ running: false, kind: '', idx: 0, total: 0, label: '' });
  const autoReadTimerRef = useRef(null);
  const stopPhoneticAutoRead = useCallback(() => {
    if (autoReadTimerRef.current) clearTimeout(autoReadTimerRef.current);
    autoReadTimerRef.current = null;
    setAutoReadState({ running: false, kind: '', idx: 0, total: 0, label: '' });
    try { window.speechSynthesis?.cancel(); } catch {}
  }, []);
  useEffect(() => () => { if (autoReadTimerRef.current) clearTimeout(autoReadTimerRef.current); }, []);

  // ── English IPA State ──
  const [enCategory, setEnCategory] = useState('all'); // 'all' | 'monophthong' | 'diphthong' | 'consonant'
  const [enVoicing, setEnVoicing] = useState('all'); // 'all' | 'unvoiced' | 'voiced'
  const [enSearch, setEnSearch] = useState(() => {
    try {
      const q = sessionStorage.getItem('kids_phonetics_search');
      if (q) {
        sessionStorage.removeItem('kids_phonetics_search');
        return q;
      }
    } catch {}
    return '';
  });
  const [selectedIpa, setSelectedIpa] = useState(ENGLISH_MONOPHTHONGS[0]);

  // ── Chinese Pinyin State ──
  const [zhSection, setZhSection] = useState('matrix'); // 'initials_finals' | 'matrix' | 'sandhi'
  const [zhInitGroup, setZhInitGroup] = useState('all');
  const [selectedInitial, setSelectedInitial] = useState(PINYIN_INITIALS_LIST[0]);
  const [selectedFinal, setSelectedFinal] = useState(PINYIN_FINALS_LIST[0]);
  const [activeTone, setActiveTone] = useState(1);
  const [builderInit, setBuilderInit] = useState('zh');
  const [builderFinal, setBuilderFinal] = useState('ong');
  const [selectedSyllableCell, setSelectedSyllableCell] = useState(() =>
    buildPinyinSyllableWithTone('zh', 'ong', 1)
  );
  const [matrixFilterInitial, setMatrixFilterInitial] = useState('all');

  // ── Sound Discrimination Quiz Lab State ──
  const [quizLang, setQuizLang] = useState('en'); // 'en' | 'zh'
  const [quizQuestion, setQuizQuestion] = useState(null);
  const [quizSelected, setQuizSelected] = useState(null);
  const [quizScore, setQuizScore] = useState({ correct: 0, total: 0 });

  useEffect(() => {
    const handler = (e) => {
      const target = e?.detail?.tab;
      if (['alphabet', 'en', 'zh', 'lab', 'connected'].includes(target)) setActiveChart(target);
      if (typeof e?.detail?.query === 'string' && e.detail.query.trim()) {
        try { sessionStorage.removeItem('kids_phonetics_search'); } catch {}
        setEnSearch(e.detail.query.trim());
      }
    };
    window.addEventListener('kids-open-phonetics-tab', handler);
    return () => window.removeEventListener('kids-open-phonetics-tab', handler);
  }, []);

  const openEnDictWord = useCallback((wordText) => {
    const q = String(wordText || '').trim();
    if (!q) return;
    try {
      sessionStorage.setItem('kids_en_search_query', q);
      window.dispatchEvent(new CustomEvent('kids-open-en-search', { detail: { query: q } }));
    } catch {}
    if (onNavigateTab) {
      onNavigateTab('flashcards');
    } else {
      window.location.hash = '#/tu-vung-toan-he-thong';
    }
  }, [onNavigateTab]);

  const openZhDictWord = useCallback((hanziText) => {
    const q = String(hanziText || '').trim();
    if (!q) return;
    try {
      sessionStorage.setItem('kids_zh_search_query', q);
      window.dispatchEvent(new CustomEvent('kids-open-zh-search', { detail: { query: q } }));
    } catch {}
    if (onNavigateTab) {
      onNavigateTab('chinese_dict');
    } else {
      window.location.hash = '#/tu-dien-tieng-trung';
    }
  }, [onNavigateTab]);

  // ── Speech Helpers ──
  const playEnSample = useCallback((wordText) => {
    if (!wordText) return;
    if (cuteVoiceOn) {
      speakWithCuteVoice(wordText, { lang: 'en', voiceStyle: 'baby_cute', slow: slowMode });
      return;
    }
    speakWord(wordText, { slow: slowMode, delayMs: 0 });
  }, [slowMode, cuteVoiceOn]);

  const playZhSyllableOrWord = useCallback((textToSpeak, fallbackLabel = '') => {
    const clean = String(textToSpeak || '').trim();
    if (!clean) return;
    if (cuteVoiceOn) {
      speakWithCuteVoice(clean, { lang: 'zh', voiceStyle: 'baby_cute', slow: slowMode });
      return;
    }
    speakChineseWord(clean, fallbackLabel, {
      slow: slowMode,
      zhMode: 'natural',
      delayMs: 0
    });
  }, [slowMode, cuteVoiceOn]);

  const startAutoReadEnglishIpa = useCallback((soundList) => {
    const list = Array.isArray(soundList) && soundList.length > 0 ? soundList : ALL_ENGLISH_IPA_SOUNDS;
    stopPhoneticAutoRead();
    let idx = 0;
    const step = () => {
      if (idx >= list.length) {
        stopPhoneticAutoRead();
        addToast?.(`🎉 Đã tự động đọc xong trọn bộ ${list.length} âm IPA Tiếng Anh!`, 'success');
        return;
      }
      const sound = list[idx];
      setSelectedIpa(sound);
      setAutoReadState({
        running: true,
        kind: 'en_ipa',
        idx: idx + 1,
        total: list.length,
        label: `${sound.symbol} — ${sound.sampleWord?.word || ''} (${sound.sampleWord?.meaning || ''})`
      });
      const sampleText = sound.examples?.length
        ? `${sound.sampleWord.word}. ${sound.examples[0].word}`
        : sound.sampleWord?.word || '';
      playEnSample(sampleText);
      idx += 1;
      autoReadTimerRef.current = setTimeout(step, slowMode ? 2800 : 2100);
    };
    step();
  }, [stopPhoneticAutoRead, playEnSample, slowMode, addToast]);

  const startAutoReadChinesePinyin = useCallback((mode = 'initials') => {
    stopPhoneticAutoRead();
    if (mode === '4tones') {
      const tones = [1, 2, 3, 4];
      let idx = 0;
      const step = () => {
        if (idx >= tones.length) {
          stopPhoneticAutoRead();
          return;
        }
        const t = tones[idx];
        setActiveTone(t);
        const built = buildPinyinSyllableWithTone(builderInit, builderFinal, t);
        if (built) {
          setSelectedSyllableCell(built);
          const hit = EXACT_PINYIN_SAMPLES.get(built.marked.toLowerCase()) || PLAIN_PINYIN_SAMPLES.get(built.plain.toLowerCase());
          playZhSyllableOrWord(hit?.hanzi || built.marked);
          setAutoReadState({ running: true, kind: 'zh_tones', idx: idx + 1, total: 4, label: `Thanh ${t}: ${built.marked}` });
        }
        idx += 1;
        autoReadTimerRef.current = setTimeout(step, slowMode ? 2200 : 1650);
      };
      step();
      return;
    }

    const list = mode === 'finals' ? PINYIN_FINALS_LIST : PINYIN_INITIALS_LIST;
    let idx = 0;
    const step = () => {
      if (idx >= list.length) {
        stopPhoneticAutoRead();
        addToast?.(`🎉 Đã tự động đọc xong ${list.length} âm Pinyin!`, 'success');
        return;
      }
      const item = list[idx];
      if (mode === 'finals') setSelectedFinal(item);
      else setSelectedInitial(item);
      setAutoReadState({
        running: true,
        kind: mode === 'finals' ? 'zh_finals' : 'zh_initials',
        idx: idx + 1,
        total: list.length,
        label: `${item.symbol} (${item.sampleHanzi || item.samplePinyin || ''})`
      });
      playZhSyllableOrWord(item.sampleHanzi || item.samplePinyin || item.symbol);
      idx += 1;
      autoReadTimerRef.current = setTimeout(step, slowMode ? 2400 : 1750);
    };
    step();
  }, [stopPhoneticAutoRead, builderInit, builderFinal, playZhSyllableOrWord, slowMode, addToast]);

  const handleSelectSyllable = useCallback((initId, finId, toneNum) => {
    const built = buildPinyinSyllableWithTone(initId, finId, toneNum);
    if (!built) {
      addToast?.(`⚠️ Tổ hợp "${initId === '_' ? '' : initId} + ${finId}" không tồn tại trong Pinyin Tiếng Trung!`, 'info');
      return;
    }
    playClickSound();
    setBuilderInit(initId);
    setBuilderFinal(finId);
    setSelectedSyllableCell(built);

    const exactHit = EXACT_PINYIN_SAMPLES.get(built.marked.toLowerCase());
    const plainHit = PLAIN_PINYIN_SAMPLES.get(built.plain.toLowerCase());
    const sampleHanzi = exactHit?.hanzi || plainHit?.hanzi || built.marked;
    playZhSyllableOrWord(sampleHanzi);
  }, [addToast, playZhSyllableOrWord]);

  // Update interactive 3-step Pinyin builder whenever initial/final/tone updates
  useEffect(() => {
    const built = buildPinyinSyllableWithTone(builderInit, builderFinal, activeTone);
    if (built) setSelectedSyllableCell(built);
  }, [builderInit, builderFinal, activeTone]);

  // Matching HSK Words for the selected syllable
  const matchedDictWords = useMemo(() => {
    if (!selectedSyllableCell) return [];
    return findMatchingDictEntriesForSyllable(selectedSyllableCell.marked, selectedSyllableCell.plain, 6);
  }, [selectedSyllableCell]);

  const selectedSyllableAnalysis = useMemo(() => {
    if (!selectedSyllableCell) return null;
    return convertPinyinSyllableToVi(selectedSyllableCell.marked);
  }, [selectedSyllableCell]);
  const selectedSyllableViReading = selectedSyllableAnalysis?.text || '';

  // ── Filter English IPA Sounds ──
  const filteredEn = useMemo(() => {
    const q = enSearch.trim().toLowerCase();
    return ALL_ENGLISH_IPA_SOUNDS.filter((s) => {
      if (enCategory !== 'all' && s.category !== enCategory) return false;
      if (s.category === 'consonant' && enVoicing !== 'all' && s.voicing !== enVoicing) return false;
      if (!q) return true;
      return (
        s.symbol.toLowerCase().includes(q) ||
        s.viApprox.toLowerCase().includes(q) ||
        s.spellings.toLowerCase().includes(q) ||
        s.sampleWord.word.toLowerCase().includes(q) ||
        s.examples.some((ex) => ex.word.toLowerCase().includes(q) || ex.meaning.toLowerCase().includes(q))
      );
    });
  }, [enCategory, enVoicing, enSearch]);

  const monophthongsVisible = useMemo(() => filteredEn.filter((s) => s.category === 'monophthong'), [filteredEn]);
  const diphthongsVisible = useMemo(() => filteredEn.filter((s) => s.category === 'diphthong'), [filteredEn]);
  const consonantsVisible = useMemo(() => filteredEn.filter((s) => s.category === 'consonant'), [filteredEn]);

  // ── Filter Chinese Initials ──
  const visibleZhInitials = useMemo(() => {
    if (zhInitGroup === 'all') return PINYIN_INITIALS_LIST;
    return PINYIN_INITIALS_LIST.filter((item) => item.group === zhInitGroup);
  }, [zhInitGroup]);

  const visibleMatrixRows = useMemo(() => {
    if (matrixFilterInitial === 'all') return PINYIN_MATRIX_ROWS;
    if (matrixFilterInitial === 'simple_main') {
      return PINYIN_MATRIX_ROWS.filter((r) => ['_', 'b', 'p', 'm', 'f', 'd', 't', 'n', 'l', 'g', 'k', 'h'].includes(r.id));
    }
    if (matrixFilterInitial === 'palatal_dental') {
      return PINYIN_MATRIX_ROWS.filter((r) => ['j', 'q', 'x', 'z', 'c', 's', 'zh', 'ch', 'sh', 'r', 'y', 'w'].includes(r.id));
    }
    return PINYIN_MATRIX_ROWS.filter((r) => r.id === matrixFilterInitial);
  }, [matrixFilterInitial]);

  // ── Build Ear Training Quiz Question ──
  const generateQuizQuestion = useCallback((targetLang = quizLang) => {
    setQuizSelected(null);
    if (targetLang === 'en') {
      const pool = ALL_ENGLISH_IPA_SOUNDS;
      const picked = pool[Math.floor(Math.random() * pool.length)];
      const distractors = pool
        .filter((x) => x.id !== picked.id)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);
      const options = [picked, ...distractors].sort(() => Math.random() - 0.5);
      setQuizQuestion({
        lang: 'en',
        promptText: `Nghe từ "${picked.sampleWord.word}" — Hãy chọn đúng ký hiệu IPA:`,
        audioWord: picked.sampleWord.word,
        answerId: picked.id,
        options: options.map((o) => ({
          id: o.id,
          title: o.symbol,
          sub: o.sampleWord.word,
          hint: o.viApprox
        }))
      });
      speakWord(picked.sampleWord.word, { slow: slowMode, delayMs: 0 });
    } else {
      const zhPool = CHINESE_DICTIONARY_DATABASE.filter((e) => e.charCount <= 2 && e.hsk <= 3);
      const picked = zhPool[Math.floor(Math.random() * zhPool.length)];
      const distractors = zhPool
        .filter((x) => x.id !== picked.id && x.pinyin !== picked.pinyin)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);
      const options = [picked, ...distractors].sort(() => Math.random() - 0.5);
      setQuizQuestion({
        lang: 'zh',
        promptText: `Nghe giọng Tiếng Trung "${picked.hanziClean || picked.hanzi}" — Chọn Pinyin & Thanh điệu đúng:`,
        audioWord: picked.hanziClean || picked.hanzi,
        answerId: picked.id,
        options: options.map((o) => ({
          id: o.id,
          title: o.pinyin,
          sub: `${o.hanziClean || o.hanzi} — ${o.meaning}`,
          hint: o.viPhonetic
        }))
      });
      speakChineseWord(picked.hanziClean || picked.hanzi, '', { slow: slowMode, delayMs: 0 });
    }
  }, [quizLang, slowMode]);

  useEffect(() => {
    if (activeChart === 'lab' && !quizQuestion) {
      generateQuizQuestion(quizLang);
    }
  }, [activeChart, quizQuestion, quizLang, generateQuizQuestion]);

  const handleAnswerQuiz = (optId) => {
    if (!quizQuestion || quizSelected !== null) return;
    setQuizSelected(optId);
    const isCorrect = optId === quizQuestion.answerId;
    setQuizScore((prev) => ({
      correct: prev.correct + (isCorrect ? 1 : 0),
      total: prev.total + 1
    }));
    if (isCorrect) {
      playMatchSound();
      awardLearningStars(2, 'phonetic_quiz', quizQuestion.promptText);
      addToast?.('🎯 Chính xác tuyệt đối! (+2 ⭐ vào Hồ sơ bé)', 'success');
    } else {
      playMismatchSound();
    }
  };

  return (
    <div className="cq-container w-full mx-auto py-2 pb-16 space-y-5 animate-fadeIn font-sans">
      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* 1. HERO & NAVIGATION BETWEEN ENGLISH IPA / CHINESE PINYIN / LAB        */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      <div className="glass-panel rounded-3xl p-4 sm:p-6 border border-cyan-400/40 bg-gradient-to-br from-slate-950 via-indigo-950/50 to-slate-950 shadow-2xl space-y-4">
        <div className="flex flex-col items-center text-center gap-3.5">
          <div className="space-y-2 max-w-3xl mx-auto">
            <div className="inline-flex items-center justify-center gap-2 px-3.5 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 text-[11px] font-black uppercase tracking-wider">
              <Sparkles className="h-3.5 w-3.5 text-amber-300 shrink-0" />
              <span>HỆ THỐNG NGỮ ÂM CHUẨN QUỐC TẾ SONG NGỮ</span>
            </div>
            <h1 className="fluid-heading-1 font-black font-heading text-white tracking-tight leading-tight text-balance">
              2 BẢNG PHIÊN ÂM{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-pink-300 to-amber-300">
                ANH (44 IPA) &amp; TRUNG (PINYIN 21×36)
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl mx-auto text-pretty">
              Chạm vào bất kỳ ký hiệu âm nào để nghe phát âm bản ngữ chuẩn, xem hướng dẫn khẩu hình Môi–Lưỡi–Hơi chi tiết, lỗi người Việt hay mắc và ghép âm trực tiếp cùng kho {CHINESE_DICT_STATS.totalEntries.toLocaleString()} từ vựng.
            </p>
          </div>

          <div className="flex items-center justify-center gap-2 flex-wrap shrink-0">
            <button
              type="button"
              onClick={() => setCuteVoiceOn((v) => !v)}
              className={`px-3.5 py-2 rounded-2xl border text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition touch-anchor-btn whitespace-nowrap ${
                cuteVoiceOn
                  ? 'rose-btn-primary'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:text-white'
              }`}
              title="Bật giọng em bé siêu cute cho bảng phiên âm"
            >
              <span>🍼</span>
              <span>{cuteVoiceOn ? 'Giọng Em Bé: BẬT' : 'Giọng Em Bé'}</span>
            </button>

            <button
              type="button"
              onClick={() => setSlowMode((s) => !s)}
              className={`px-3.5 py-2 rounded-2xl border text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition touch-anchor-btn whitespace-nowrap ${
                slowMode
                  ? 'bg-amber-500 text-slate-950 border-amber-300 shadow-lg'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:text-white'
              }`}
              title="Bật/Tắt chế độ đọc chậm từng âm 0.6x"
            >
              <span>🐢</span>
              <span>{slowMode ? 'Đọc Chậm: BẬT' : 'Tốc Độ: Chuẩn'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowAudioControls((a) => !a)}
              className={`px-3.5 py-2 rounded-2xl border text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition touch-anchor-btn whitespace-nowrap ${
                showAudioControls
                  ? 'bg-indigo-600/35 border-indigo-400 text-indigo-200'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:text-white'
              }`}
            >
              <Sliders size={14} className="shrink-0" />
              <span>Chỉnh Giọng</span>
              {showAudioControls ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
            </button>
          </div>
        </div>

        {showAudioControls && (
          <div className="pt-2 border-t border-white/10 animate-fadeIn">
            <GlobalSpeechControlBar langMode={activeChart === 'zh' ? 'zh' : 'en'} variant="compact" />
          </div>
        )}

        {/* EXACT 4 EVEN Centered Mode Switcher Cards (2x2 mobile / 4x1 desktop) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-2.5 pt-2 border-t border-white/10">
          <button
            type="button"
            onClick={() => setActiveChart('en')}
            className={`w-full p-2.5 sm:p-3.5 rounded-2xl border text-center transition cursor-pointer flex flex-col items-center justify-center gap-1 sm:gap-1.5 touch-anchor-btn ${
              activeChart === 'en'
                ? 'bg-gradient-to-r from-cyan-600/90 to-blue-600/90 border-cyan-300/60 text-white shadow-lg'
                : 'bg-slate-900/90 border-slate-800 text-slate-300 hover:border-cyan-400/50'
            }`}
          >
            <span className="text-xl sm:text-2xl shrink-0">🇬🇧</span>
            <div className="min-w-0">
              <div className="text-[11.5px] sm:text-sm font-black leading-tight">44 Âm IPA Anh</div>
              <div className="hidden sm:block text-[10.5px] opacity-85">20 Nguyên âm • 24 Phụ âm</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveChart('zh')}
            className={`w-full p-2.5 sm:p-3.5 rounded-2xl border text-center transition cursor-pointer flex flex-col items-center justify-center gap-1 sm:gap-1.5 touch-anchor-btn ${
              activeChart === 'zh'
                ? 'bg-gradient-to-r from-rose-600/90 to-amber-500/90 border-amber-300/60 text-white shadow-lg'
                : 'bg-slate-900/90 border-slate-800 text-slate-300 hover:border-rose-400/50'
            }`}
          >
            <span className="text-xl sm:text-2xl shrink-0">🇨🇳</span>
            <div className="min-w-0">
              <div className="text-[11.5px] sm:text-sm font-black leading-tight">Pinyin Trung</div>
              <div className="hidden sm:block text-[10.5px] opacity-85">21 Thanh mẫu × 36 Vận mẫu</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveChart('lab')}
            className={`w-full p-2.5 sm:p-3.5 rounded-2xl border text-center transition cursor-pointer flex flex-col items-center justify-center gap-1 sm:gap-1.5 touch-anchor-btn ${
              activeChart === 'lab'
                ? 'bg-gradient-to-r from-purple-600/90 to-pink-600/90 border-pink-300/60 text-white shadow-lg'
                : 'bg-slate-900/90 border-slate-800 text-slate-300 hover:border-purple-400/50'
            }`}
          >
            <span className="text-xl sm:text-2xl shrink-0">🎧</span>
            <div className="min-w-0">
              <div className="text-[11.5px] sm:text-sm font-black leading-tight">Quiz Tai Nghe</div>
              <div className="hidden sm:block text-[10.5px] opacity-85">Minimal Pairs • +2⭐/câu</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => openStudyClockStudio({ subjectId: 'pronunciation', tab: 'clock' })}
            className="w-full p-2.5 sm:p-3.5 rounded-2xl border text-center transition cursor-pointer flex flex-col items-center justify-center gap-1 sm:gap-1.5 touch-anchor-btn bg-gradient-to-r from-amber-500/15 to-cyan-500/15 hover:from-amber-500/30 hover:to-cyan-500/30 border-amber-400/40 text-amber-100"
          >
            <span className="text-xl sm:text-2xl shrink-0">⏱️</span>
            <div className="min-w-0">
              <div className="text-[11.5px] sm:text-sm font-black leading-tight">Đồng Hồ 3D</div>
              <div className="hidden sm:block text-[10.5px] opacity-85">Hẹn giờ luyện nói &amp; Shadowing</div>
            </div>
          </button>
        </div>

        {/* Strictly Even 2-Card Connected Speech & Scenarios Quick Dock (v104) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-white/10">
          <button
            type="button"
            data-open-connected-speech-tab="true"
            onClick={() => {
              playClickSound();
              setActiveChart('connected');
            }}
            className={`w-full p-2.5 sm:p-3 rounded-2xl border text-left transition cursor-pointer flex items-center justify-between gap-2.5 ${
              activeChart === 'connected'
                ? 'bg-gradient-to-r from-pink-600/90 via-purple-600/90 to-indigo-600/90 border-amber-300/75 text-white shadow-lg'
                : 'bg-gradient-to-r from-pink-950/55 via-indigo-950/60 to-cyan-950/55 border-pink-400/45 text-pink-100 hover:border-amber-300/75'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="text-xl sm:text-2xl shrink-0">🔗</span>
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-black leading-snug truncate">
                  Nối Từ • Nuốt Âm &amp; Bỏ Từ Giao Tiếp (97 Mẫu Anh–Trung)
                </div>
                <div className="text-[10.5px] opacity-90 truncate">
                  C+V, V+V, Elision, Flap T, Ellipsis, Nối 啊, Hợp âm 甭/别 &amp; Bỏ 的/一
                </div>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-amber-300/20 border border-amber-300/60 text-amber-200 text-[10px] font-bold shrink-0">
              {activeChart === 'connected' ? 'Đang mở' : 'Mở ngay →'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => (onNavigateTab ? onNavigateTab('daily_scenarios') : setActiveChart('lab'))}
            className="w-full p-2.5 sm:p-3 rounded-2xl border border-amber-400/35 bg-amber-950/25 hover:bg-amber-900/35 text-amber-100 text-left transition cursor-pointer flex items-center justify-between gap-2.5"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="text-xl sm:text-2xl shrink-0">🎭</span>
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-black leading-snug truncate">
                  Thực Hành 1,000 Tình Huống Giao Tiếp Đời Sống
                </div>
                <div className="text-[10.5px] text-amber-200/85 truncate">
                  Áp dụng ngay nối âm, biến điệu &amp; bỏ từ vào 20 chủ đề thực tế
                </div>
              </div>
            </div>
            <span className="text-sm font-bold text-amber-200 shrink-0">→</span>
          </button>
        </div>

        {/* Dedicated Bilingual Alphabet Studio Trigger (English A–Z + Chinese Pinyin/Zhuyin/Strokes) */}
        <button
          type="button"
          data-open-alphabet-studio-tab="true"
          onClick={() => {
            playClickSound();
            setActiveChart('alphabet');
          }}
          className={`w-full p-3 sm:p-3.5 rounded-2xl border text-left transition cursor-pointer flex items-center justify-between gap-3 ${
            activeChart === 'alphabet'
              ? 'bg-gradient-to-r from-pink-500 via-rose-500 to-fuchsia-500 border-pink-200/90 text-white shadow-xl'
              : 'bg-gradient-to-r from-pink-500/18 via-rose-500/14 to-fuchsia-500/18 border-pink-300/55 text-pink-100 hover:border-pink-200'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-white/15 border border-white/30 flex items-center justify-center text-xl shrink-0">
              🔤
            </span>
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-black leading-snug truncate">
                Bảng Chữ Cái Việt (29) · Anh (26 A–Z) · Trung (Pinyin · 37 Chú Âm · 8 Nét) &amp; 7 Bài Hát Bé Bông
              </div>
              <div className="text-[10.5px] opacity-90 truncate">
                Giọng em bé siêu cute • Karaoke theo từng chữ • 6 dấu Việt &amp; 5 thanh Trung • Quiz 3 ngôn ngữ (+2⭐)
              </div>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-white/20 border border-white/40 text-white text-[10.5px] font-black shrink-0 whitespace-nowrap">
            {activeChart === 'alphabet' ? 'Đang mở' : 'Mở ngay →'}
          </span>
        </button>
      </div>

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* TAB A: BILINGUAL ENGLISH & CHINESE ALPHABET MASTER STUDIO              */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      {activeChart === 'alphabet' && (
        <Suspense
          fallback={
            <div className="p-8 rounded-3xl bg-slate-900/90 border border-pink-300/30 text-center text-xs font-bold text-pink-200">
              ✨ Đang mở Bảng Chữ Cái Song Ngữ Anh (A–Z) &amp; Trung (Pinyin · 37 Chú Âm · 8 Nét)...
            </div>
          }
        >
          <BilingualAlphabetMasterPanel addToast={addToast} onNavigateTab={onNavigateTab} />
        </Suspense>
      )}

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* TAB 0: CONNECTED SPEECH & CONVERSATIONAL ELLIPSIS STUDIO (v104 + 3-Tier Commercial Lock) */}
      {activeChart === 'connected' && (
        connectedSpeechAccess.allowed ? (
          <Suspense
            fallback={
              <div className="p-8 rounded-3xl bg-slate-900/90 border border-white/10 text-center text-xs font-bold text-cyan-200">
                ✨ Đang mở Kho Nối Từ • Nuốt Âm &amp; Bỏ Từ Giao Tiếp (Anh–Trung)...
              </div>
            }
          >
            <ConnectedSpeechMasterStudio addToast={addToast} onNavigateTab={onNavigateTab} />
          </Suspense>
        ) : connectedSpeechAccess.kidsStageLocked ? (
          <div className="rounded-3xl border-2 border-pink-400/50 bg-gradient-to-br from-pink-950/60 via-[#1d1138] to-slate-950 p-6 text-center space-y-3 shadow-2xl">
            <div className="text-3xl">🧸🔒</div>
            <h3 className="text-base sm:text-lg font-black text-white">97 Mẫu Nối Từ – Nuốt Âm &amp; Bỏ Từ Giao Tiếp (Nâng Cao)</h3>
            <p className="text-xs text-pink-100/90 max-w-xl mx-auto leading-relaxed">
              {connectedSpeechAccess.summaryText}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setActiveChart('alphabet')}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-pink-500 to-amber-400 text-slate-950 text-xs font-black cursor-pointer shadow"
              >
                🔤 Về Bảng Chữ Cái &amp; 7 Bài Hát Em Bé
              </button>
              <button
                type="button"
                disabled={connectedReqSent}
                onClick={async () => {
                  try {
                    await submitTheoryUnlockRequest({
                      requestKind: 'connected_speech',
                      targetKey: 'connected_speech',
                      targetLabel: '97 Mẫu Nối Từ – Nuốt Âm & Bỏ Từ Giao Tiếp'
                    });
                    setConnectedReqSent(true);
                    addToast?.('💌 Đã gửi yêu cầu xin Ba Mẹ / Admin mở mục Nối Từ – Bỏ Từ!', 'success');
                  } catch (err) {
                    addToast?.(err?.message || 'Không gửi được yêu cầu.', 'error');
                  }
                }}
                className="px-4 py-2 rounded-xl bg-slate-900 border border-pink-300/55 text-pink-100 text-xs font-black cursor-pointer disabled:opacity-60"
              >
                {connectedReqSent ? '✓ Đã Gửi Xin Ba Mẹ / Admin' : '💌 Xin Ba Mẹ / Admin Mở Khóa'}
              </button>
            </div>
          </div>
        ) : (
          <TierLockedGateOverlay
            requiredTier="advanced"
            title="Kho 97 Mẫu Nối Từ · Nuốt Âm & Bỏ Từ Giao Tiếp"
            summaryText={connectedSpeechAccess.summaryText}
            currentTier={effectiveTier}
            currentUser={currentUserObj}
            onGoHome={() => setActiveChart('en')}
          />
        )
      )}

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* TAB 1: ENGLISH 44 IPA MASTER CHART                                     */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      {activeChart === 'en' && (
        <div className="space-y-5 animate-fadeIn">
          {/* Auto-Read Studio Bar for 44 IPA */}
          <div
            data-phonetic-autoread-bar="en"
            className="studio-surface rounded-3xl p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3 border border-pink-300/45"
          >
            <div className="min-w-0 space-y-0.5">
              <div className="text-xs sm:text-sm font-black text-white flex items-center gap-2">
                <span>🔊 Tự Động Đọc Trọn Bảng 44 Âm IPA</span>
                {autoReadState.running && autoReadState.kind === 'en_ipa' && (
                  <span className="px-2 py-0.5 rounded-full bg-pink-500/30 border border-pink-300 text-[10px] font-mono-code text-pink-100">
                    {autoReadState.idx}/{autoReadState.total}
                  </span>
                )}
              </div>
              <div className="text-[11px] text-pink-200/90 truncate">
                {autoReadState.running && autoReadState.kind === 'en_ipa'
                  ? `Đang đọc: ${autoReadState.label}`
                  : 'Tự đọc lần lượt từng ký hiệu IPA + từ mẫu + tự động mở thẻ khẩu hình miệng'}
              </div>
            </div>
            <div className="flex items-center gap-1.5 flex-wrap shrink-0">
              {autoReadState.running && autoReadState.kind === 'en_ipa' ? (
                <button
                  type="button"
                  onClick={stopPhoneticAutoRead}
                  className="px-3.5 py-2 rounded-xl bg-rose-500 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Square className="w-3.5 h-3.5" />
                  <span>Dừng Đọc</span>
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    data-autoread-ipa-all="true"
                    onClick={() => startAutoReadEnglishIpa(filteredEn)}
                    className="rose-btn-primary px-3.5 py-2 rounded-xl text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Đọc Tự Động ({filteredEn.length} âm)</span>
                  </button>
                </>
              )}
            </div>
          </div>
          {/* Search & Filter Toolbar */}
          <div className="rounded-3xl bg-slate-950/90 border border-slate-800 p-3.5 sm:p-4 space-y-3 shadow-lg">
            <div className="flex flex-col md:flex-row gap-2.5 items-stretch md:items-center justify-between">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-cyan-400" />
                <input
                  type="text"
                  value={enSearch}
                  onChange={(e) => setEnSearch(e.target.value)}
                  placeholder="Tìm nhanh ký hiệu IPA (/θ/, /iː/), chữ cái (ee, sh, th) hoặc từ mẫu (sheep, cat)..."
                  className="w-full pl-10 pr-4 py-2 rounded-2xl bg-slate-900 border border-slate-700 text-xs sm:text-sm text-white placeholder-slate-500 focus:border-cyan-400 outline-none font-bold"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 shrink-0">
                {[
                  { id: 'all', label: '🌐 44 Âm IPA' },
                  { id: 'monophthong', label: '🔤 12 Âm Đơn' },
                  { id: 'diphthong', label: '〰️ 8 Âm Đôi' },
                  { id: 'consonant', label: '🗣️ 24 Phụ Âm' }
                ].map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setEnCategory(c.id)}
                    className={`px-3 py-2 rounded-xl text-xs font-black border cursor-pointer transition whitespace-nowrap touch-anchor-btn ${
                      enCategory === c.id
                        ? 'bg-cyan-600 text-white border-cyan-300/60 shadow'
                        : 'bg-slate-900 text-slate-300 border-slate-800 hover:text-white'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            {(enCategory === 'all' || enCategory === 'consonant') && (
              <div className="flex flex-wrap items-center justify-center sm:justify-between gap-2 pt-2 border-t border-white/[0.06] text-xs">
                <span className="text-slate-400 font-bold">Lọc tính chất Phụ âm:</span>
                <div className="grid grid-cols-3 gap-1.5 w-full sm:w-auto">
                  {[
                    { id: 'all', label: 'Tất Cả (24)' },
                    { id: 'unvoiced', label: '🌬️ Vô Thanh' },
                    { id: 'voiced', label: '🔊 Hữu Thanh' }
                  ].map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setEnVoicing(v.id)}
                      className={`px-2 sm:px-3 py-1.5 rounded-xl text-[10.5px] sm:text-[11px] font-black border cursor-pointer transition text-center truncate ${
                        enVoicing === v.id
                          ? 'bg-amber-500 text-slate-950 border-amber-300'
                          : 'bg-slate-900 text-slate-300 border-slate-800 hover:text-white'
                      }`}
                    >
                      {v.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Selected IPA Sound Inspector Card (Sticky Detailed Spotlight) */}
          {selectedIpa && (
            <div className="rounded-[22px] sm:rounded-3xl border-2 border-cyan-400/50 bg-gradient-to-br from-slate-900 via-cyan-950/35 to-slate-950 p-3.5 sm:p-6 shadow-2xl space-y-3.5 sm:space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4 border-b border-white/10 pb-3.5 sm:pb-4">
                <div className="flex items-center gap-3 sm:gap-4">
                  <button
                    type="button"
                    onClick={() => playEnSample(selectedIpa.sampleWord.word)}
                    className="h-16 w-16 sm:h-24 sm:w-24 rounded-2xl sm:rounded-3xl bg-gradient-to-br from-cyan-500 to-blue-600 text-white font-black text-2xl sm:text-4xl font-mono-code shadow-xl border-2 border-white/30 flex items-center justify-center shrink-0 hover:scale-105 active:scale-95 transition cursor-pointer"
                    title="Bấm nghe lại từ mẫu"
                  >
                    {selectedIpa.symbol}
                  </button>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-400/40 text-[10px] font-black uppercase">
                        {selectedIpa.subType}
                      </span>
                      {selectedIpa.voicing && (
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black border uppercase ${
                          selectedIpa.voicing === 'unvoiced'
                            ? 'bg-rose-500/20 text-rose-200 border-rose-400/40'
                            : 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40'
                        }`}>
                          {selectedIpa.voicing === 'unvoiced' ? '🌬️ Vô Thanh (Không rung cổ)' : '🔊 Hữu Thanh (Rung dây thanh)'}
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded-lg bg-slate-800 text-amber-300 text-[10px] font-mono-code font-bold border border-slate-700">
                        Chữ viết: {selectedIpa.spellings}
                      </span>
                    </div>
                    <h2 className="text-lg sm:text-xl font-black text-white">{selectedIpa.viApprox}</h2>
                    <div className="text-xs text-slate-300">
                      <strong className="text-cyan-300">👄 Khẩu hình miệng:</strong> {selectedIpa.mouthShape}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => speakWord(selectedIpa.sampleWord.word, { slow: false, delayMs: 0 })}
                    className="px-4 py-2.5 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow touch-anchor-btn"
                  >
                    <Volume2 size={15} />
                    <span>Đọc "{selectedIpa.sampleWord.word}"</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => speakWord(selectedIpa.sampleWord.word, { slow: true, delayMs: 0 })}
                    className="px-4 py-2.5 rounded-2xl bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/50 text-amber-200 font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer touch-anchor-btn"
                  >
                    <span>🐢 Nghe Chậm 0.6x</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
                {/* 3 Clickable Practice Words */}
                <div className="lg:col-span-7 grid grid-cols-1 xs:grid-cols-3 gap-2">
                  {selectedIpa.examples.map((ex) => (
                    <div
                      key={ex.word}
                      className="p-3 rounded-2xl bg-slate-950/85 hover:bg-slate-900 border border-slate-800 hover:border-cyan-400/60 text-left transition flex flex-col justify-between gap-2 group"
                    >
                      <button
                        type="button"
                        onClick={() => playEnSample(ex.word)}
                        className="text-left flex-1 flex flex-col justify-between gap-1 cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-1 w-full">
                          <span className="text-sm sm:text-base font-black text-white group-hover:text-cyan-300">{ex.word}</span>
                          <Volume2 size={14} className="text-cyan-400 shrink-0" />
                        </div>
                        <div className="text-xs font-mono-code text-cyan-300">{ex.ipa}</div>
                        <div className="text-[11px] text-pink-300 font-bold">🗣️ {ex.vi}</div>
                        <div className="text-[11px] text-slate-400">{ex.meaning}</div>
                      </button>
                      <button
                        type="button"
                        onClick={() => openEnDictWord(ex.word)}
                        className="w-full py-1 px-2 rounded-lg bg-slate-900 hover:bg-cyan-500/20 border border-slate-700/80 hover:border-cyan-400/50 text-[10px] font-bold text-cyan-300 transition flex items-center justify-center gap-1 cursor-pointer"
                        title={`Mở thẻ 3D từ "${ex.word}"`}
                      >
                        <span>🔍 Tra thẻ 3D</span>
                      </button>
                    </div>
                  ))}
                </div>

                {/* Common Mistake & Minimal Pair */}
                <div className="lg:col-span-5 flex flex-col justify-between gap-2">
                  <div className="p-3 rounded-2xl bg-rose-950/35 border border-rose-500/35 text-xs space-y-1">
                    <div className="font-black text-rose-300 text-[10px] uppercase">⚠️ Lỗi Người Việt Cần Tránh</div>
                    <p className="text-slate-200 leading-relaxed">{selectedIpa.viMistake}</p>
                  </div>
                  {selectedIpa.minimalPair && (
                    <div className="p-3 rounded-2xl bg-emerald-950/30 border border-emerald-500/35 flex items-center justify-between gap-2 text-xs">
                      <div className="min-w-0">
                        <div className="text-[10px] font-black text-emerald-300 uppercase">🆚 Cặp Phân Biệt ({selectedIpa.minimalPair.note})</div>
                        <div className="font-mono-code font-bold text-white truncate">
                          {selectedIpa.minimalPair.pairA} ↔ {selectedIpa.minimalPair.pairB}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const w1 = selectedIpa.minimalPair.pairA.split(' ')[0];
                          const w2 = selectedIpa.minimalPair.pairB.split(' ')[0];
                          playEnSample(`${w1} ... ${w2}`);
                        }}
                        className="px-2.5 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500 text-emerald-200 hover:text-slate-950 font-black text-[11px] shrink-0 cursor-pointer transition"
                      >
                        🔊 Nghe Cặp
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Grid 1: Monophthongs (12 -> 2x6 / 4x3 / 6x2 STRICTLY EVEN) */}
          {monophthongsVisible.length > 0 && (
            <FoldableSection
              id="phonetics_ipa_monophthongs"
              scope="phonetics"
              title="1. 12 Nguyên Âm Đơn (Monophthongs — Âm Ngắn & Âm Dài)"
              subtitle='Mẹo: Dấu ":" (ː) báo hiệu kéo dài hơi'
              icon="🔤"
              badge="12 Âm • Chẵn"
              accent="cyan"
              compactHeader
              defaultOpen={true}
              summaryChips={['12 nguyên âm đơn IPA', 'Ngắn vs Dài (ː)', 'Chạm nghe chuẩn bản ngữ']}
            >
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2.5">
                {monophthongsVisible.map((sound) => {
                  const isActive = selectedIpa?.id === sound.id;
                  const isLong = sound.symbol.includes('ː');
                  return (
                    <button
                      key={sound.id}
                      type="button"
                      onClick={() => {
                        setSelectedIpa(sound);
                        playEnSample(sound.sampleWord.word);
                      }}
                      className={`p-3 rounded-2xl border text-center transition cursor-pointer flex flex-col items-center justify-between gap-1.5 ${
                        isActive
                          ? 'bg-gradient-to-br from-cyan-600/35 to-blue-700/40 border-cyan-300 shadow-lg scale-[1.02]'
                          : 'bg-slate-900/90 border-slate-800 hover:border-cyan-400/50 hover:bg-slate-900'
                      }`}
                    >
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase border ${
                        isLong
                          ? 'bg-amber-500/15 text-amber-300 border-amber-400/35'
                          : 'bg-cyan-500/15 text-cyan-300 border-cyan-400/30'
                      }`}>
                        {isLong ? 'Âm Dài' : 'Âm Ngắn'}
                      </span>
                      <div className="text-2xl sm:text-3xl font-black font-mono-code text-white">{sound.symbol}</div>
                      <div className="text-xs font-black text-cyan-200">{sound.sampleWord.word}</div>
                      <div className="text-[10px] text-slate-400 truncate w-full">{sound.sampleWord.meaning}</div>
                    </button>
                  );
                })}
              </div>
            </FoldableSection>
          )}

          {/* Grid 2: Diphthongs (8 -> 2x4 / 4x2 / 8x1 STRICTLY EVEN) */}
          {diphthongsVisible.length > 0 && (
            <FoldableSection
              id="phonetics_ipa_diphthongs"
              scope="phonetics"
              title="2. 8 Nguyên Âm Đôi (Diphthongs — Trượt 2 Âm Mượt Mà)"
              subtitle="Đọc âm 1 dài 70%, trượt sang âm 2 30%"
              icon="🎵"
              badge="8 Âm • Chẵn"
              accent="rose"
              compactHeader
              defaultOpen={true}
              summaryChips={['8 nguyên âm đôi IPA', 'Trượt âm 70% → 30%']}
            >
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
                {diphthongsVisible.map((sound) => {
                  const isActive = selectedIpa?.id === sound.id;
                  return (
                    <button
                      key={sound.id}
                      type="button"
                      onClick={() => {
                        setSelectedIpa(sound);
                        playEnSample(sound.sampleWord.word);
                      }}
                      className={`p-3 rounded-2xl border text-center transition cursor-pointer flex flex-col items-center justify-between gap-1.5 ${
                        isActive
                          ? 'bg-gradient-to-br from-pink-600/35 to-purple-700/40 border-pink-300 shadow-lg scale-[1.02]'
                          : 'bg-slate-900/90 border-slate-800 hover:border-pink-400/50 hover:bg-slate-900'
                      }`}
                    >
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-pink-500/15 text-pink-300 border border-pink-400/30">
                        Âm Đôi
                      </span>
                      <div className="text-2xl font-black font-mono-code text-white">{sound.symbol}</div>
                      <div className="text-xs font-black text-pink-200">{sound.sampleWord.word}</div>
                      <div className="text-[10px] text-slate-400 truncate w-full">{sound.sampleWord.meaning}</div>
                    </button>
                  );
                })}
              </div>
            </FoldableSection>
          )}

          {/* Grid 3: 24 Consonants (24 -> 2x12 / 4x6 / 6x4 STRICTLY EVEN) */}
          {consonantsVisible.length > 0 && (
            <FoldableSection
              id="phonetics_ipa_consonants"
              scope="phonetics"
              title="3. 24 Phụ Âm (Consonants — Phân Biệt Vô Thanh & Hữu Thanh)"
              subtitle="🌬️ Hồng = Vô thanh (chỉ gió) · 🔊 Xanh = Hữu thanh (sờ cổ thấy rung)"
              icon="🗣️"
              badge="24 Âm • Chẵn"
              accent="amber"
              compactHeader
              defaultOpen={true}
              summaryChips={['24 phụ âm chuẩn IPA', 'Vô thanh vs Hữu thanh']}
            >
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2.5">
                {consonantsVisible.map((sound) => {
                  const isActive = selectedIpa?.id === sound.id;
                  const isUnvoiced = sound.voicing === 'unvoiced';
                  return (
                    <button
                      key={sound.id}
                      type="button"
                      onClick={() => {
                        setSelectedIpa(sound);
                        playEnSample(sound.sampleWord.word);
                      }}
                      className={`p-3 rounded-2xl border text-center transition cursor-pointer flex flex-col items-center justify-between gap-1 ${
                        isActive
                          ? 'bg-gradient-to-br from-amber-500/30 to-orange-600/35 border-amber-300 shadow-lg scale-[1.02]'
                          : isUnvoiced
                            ? 'bg-rose-950/20 border-rose-500/30 hover:border-rose-400/70'
                            : 'bg-emerald-950/20 border-emerald-500/30 hover:border-emerald-400/70'
                      }`}
                    >
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-black border ${
                        isUnvoiced
                          ? 'bg-rose-500/15 text-rose-300 border-rose-400/35'
                          : 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35'
                      }`}>
                        {isUnvoiced ? '🌬️ Vô thanh' : '🔊 Hữu thanh'}
                      </span>
                      <div className="text-2xl sm:text-3xl font-black font-mono-code text-white">{sound.symbol}</div>
                      <div className="text-xs font-black text-amber-200">{sound.sampleWord.word}</div>
                      <div className="text-[10px] text-slate-400 truncate w-full">{sound.sampleWord.meaning}</div>
                    </button>
                  );
                })}
              </div>
            </FoldableSection>
          )}

          {/* -s/-es and -ed Ending Rules */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2">
            {ENGLISH_SUFFIX_RULES.map((block) => (
              <div key={block.id} className="rounded-3xl bg-slate-900/90 border border-slate-800 p-4 sm:p-5 space-y-3 shadow-xl">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <h4 className="text-sm sm:text-base font-black text-white flex items-center gap-2">
                    <Zap size={16} className="text-amber-400 shrink-0" />
                    <span>{block.title}</span>
                  </h4>
                  <button
                    type="button"
                    onClick={() => speakVietnameseDetailed(buildPhoneticRuleVietnameseScript(block))}
                    className="px-2.5 py-1 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 text-[11px] font-black cursor-pointer inline-flex items-center gap-1"
                    title="Nghe giảng quy tắc Tiếng Việt"
                  >
                    <Volume2 size={12} />
                    <span>🇻🇳 Nghe giảng</span>
                  </button>
                </div>
                <div className="space-y-2.5">
                  {block.cases.map((c) => (
                    <div key={c.sound} className="p-3 rounded-2xl bg-slate-950/85 border border-slate-800 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-xl bg-cyan-500/20 border border-cyan-400/40 font-mono-code text-sm font-black text-cyan-300">
                            {c.sound}
                          </span>
                          <span className="text-[11px] font-black text-amber-300">{c.badge}</span>
                        </div>
                      </div>
                      <div className="text-xs text-slate-200 font-semibold">{c.rule}</div>
                      <div className="text-[11px] text-pink-300 font-bold">💡 {c.mnemonic}</div>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {c.examples.map((exStr) => {
                          const w = exStr.split(' ')[0];
                          return (
                            <button
                              key={exStr}
                              type="button"
                              onClick={() => playEnSample(w)}
                              className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-cyan-600/30 border border-slate-700 hover:border-cyan-400 text-[11px] font-mono-code text-slate-200 cursor-pointer flex items-center gap-1 transition"
                            >
                              <Volume2 size={10} className="text-cyan-400" />
                              <span>{exStr}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </section>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* TAB 2: CHINESE PINYIN MASTER CHART (21+2 x 36 MATRIX & BUILDER)        */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      {activeChart === 'zh' && (
        <div className="space-y-5 animate-fadeIn">
          {/* Auto-Read Studio Bar for Chinese Pinyin */}
          <div
            data-phonetic-autoread-bar="zh"
            className="studio-surface rounded-3xl p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3 border border-pink-300/45"
          >
            <div className="min-w-0 space-y-0.5">
              <div className="text-xs sm:text-sm font-black text-white flex items-center gap-2">
                <span>🔊 Tự Động Đọc Bảng Pinyin Tiếng Trung</span>
                {autoReadState.running && autoReadState.kind.startsWith('zh_') && (
                  <span className="px-2 py-0.5 rounded-full bg-pink-500/30 border border-pink-300 text-[10px] font-mono-code text-pink-100">
                    {autoReadState.idx}/{autoReadState.total}
                  </span>
                )}
              </div>
              <div className="text-[11px] text-pink-200/90 truncate">
                {autoReadState.running && autoReadState.kind.startsWith('zh_')
                  ? `Đang đọc: ${autoReadState.label}`
                  : 'Chọn đọc tự động 21 Thanh mẫu, 36 Vận mẫu hoặc chạy liền 4 Thanh điệu (ā → á → ǎ → à)'}
              </div>
            </div>
            <div className="flex items-center gap-1.5 flex-wrap shrink-0">
              {autoReadState.running && autoReadState.kind.startsWith('zh_') ? (
                <button
                  type="button"
                  onClick={stopPhoneticAutoRead}
                  className="px-3.5 py-2 rounded-xl bg-rose-500 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Square className="w-3.5 h-3.5" />
                  <span>Dừng Đọc</span>
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    data-autoread-pinyin-initials="true"
                    onClick={() => { setZhSection('initials_finals'); startAutoReadChinesePinyin('initials'); }}
                    className="rose-btn-primary px-3 py-1.5 rounded-xl text-[11px] font-black inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Play className="w-3 h-3" />
                    <span>21 Thanh Mẫu</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setZhSection('initials_finals'); startAutoReadChinesePinyin('finals'); }}
                    className="rose-btn-soft px-3 py-1.5 rounded-xl text-[11px] font-black inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Play className="w-3 h-3" />
                    <span>36 Vận Mẫu</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setZhSection('matrix'); startAutoReadChinesePinyin('4tones'); }}
                    className="rose-btn-soft px-3 py-1.5 rounded-xl text-[11px] font-black inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Play className="w-3 h-3" />
                    <span>Đọc 4 Thanh Điệu</span>
                  </button>
                </>
              )}
            </div>
          </div>
          {/* Sub-section Switcher (EXACT 2×2 on mobile / 4×1 on desktop) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 p-2 rounded-[22px] sm:rounded-3xl bg-slate-950/95 border border-white/[0.08]">
            {[
              { id: 'vi_studio', label: '🇻🇳 Câu Trung → Việt' },
              { id: 'matrix', label: '🧮 Ma Trận 24×37' },
              { id: 'initials_finals', label: '🔤 21×36 Thanh/Vận' },
              { id: 'sandhi', label: '🎵 5 Thanh & Biến Điệu' }
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setZhSection(tab.id)}
                className={`py-2.5 px-2.5 sm:px-3 rounded-2xl text-[11px] sm:text-xs font-black transition cursor-pointer text-center touch-anchor-btn ${
                  zhSection === tab.id
                    ? 'bg-gradient-to-r from-rose-600 to-amber-500 text-white shadow'
                    : 'bg-slate-900 text-slate-300 border border-slate-800 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* ── SECTION 0: INTERACTIVE CHINESE -> VIETNAMESE SENTENCE PHONETIC LAB ── */}
          {zhSection === 'vi_studio' && (
            <ChineseViPhoneticStudio
              dictEntries={CHINESE_DICTIONARY_DATABASE}
              onWriteChar={(ch) => openInChineseWritingStudio(ch, ch)}
              addToast={addToast}
            />
          )}

          {/* ── SECTION A: INTERACTIVE SYLLABLE BUILDER + 24x37 MATRIX ── */}
          {zhSection === 'matrix' && (
            <div className="space-y-5">
              {/* 3-Step Interactive Combinator Card */}
              <div className="rounded-3xl border-2 border-amber-400/50 bg-gradient-to-br from-slate-900 via-rose-950/30 to-slate-950 p-4 sm:p-6 shadow-2xl space-y-4">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10 pb-4">
                  <div className="space-y-1 text-center lg:text-left">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-500/20 border border-rose-400/40 text-rose-200 text-[10px] font-black uppercase">
                      🎛️ Phòng Ghép Âm Pinyin Tương Tác Chuẩn Bắc Kinh
                    </div>
                    <h2 className="text-base sm:text-lg font-black text-white">
                      Chọn Thanh Mẫu + Vận Mẫu + Thanh Điệu Để Nghe &amp; Tra Từ Thật
                    </h2>
                  </div>

                  {/* Tone Selector Strip */}
                  <div className="grid grid-cols-5 gap-1.5 w-full lg:w-auto">
                    {TONE_BUTTONS.map((tb) => (
                      <button
                        key={tb.tone}
                        type="button"
                        onClick={() => setActiveTone(tb.tone)}
                        className={`px-2 py-2 rounded-xl border text-[11px] font-black cursor-pointer transition text-center touch-anchor-btn ${
                          activeTone === tb.tone
                            ? `${tb.cls} ring-2 ring-white/40 shadow-md scale-[1.03]`
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        {tb.short}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Result & Controls Row */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                  {/* Builder Dropdowns */}
                  <div className="lg:col-span-5 grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="text-[10px] font-black uppercase text-slate-400 block mb-1">1. Thanh Mẫu (Đầu)</label>
                      <select
                        value={builderInit}
                        onChange={(e) => setBuilderInit(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm font-black text-white outline-none focus:border-cyan-400"
                      >
                        <option value="_">∅ (Không có đầu âm)</option>
                        {PINYIN_INITIALS_LIST.map((i) => (
                          <option key={i.id} value={i.id}>
                            {i.initial} ({i.viApprox.slice(0, 26)})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] font-black uppercase text-slate-400 block mb-1">2. Vận Mẫu (Vần)</label>
                      <select
                        value={builderFinal}
                        onChange={(e) => setBuilderFinal(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm font-black text-white outline-none focus:border-amber-400"
                      >
                        {PINYIN_FINALS_LIST.map((f) => (
                          <option key={f.id} value={f.id}>
                            -{f.final} ({f.viApprox.slice(0, 24)})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Combined Syllable Output Stage */}
                  <div className="lg:col-span-7 p-3.5 rounded-2xl bg-slate-950/90 border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
                    {selectedSyllableCell ? (
                      <>
                        <div className="flex items-center gap-3.5 text-center sm:text-left">
                          <div className="px-4 py-2 rounded-2xl bg-gradient-to-br from-rose-500/20 to-amber-500/20 border border-amber-400/50 text-3xl sm:text-4xl font-black font-mono-code text-white">
                            {selectedSyllableCell.marked}
                          </div>
                          <div className="space-y-0.5">
                            <div className="text-xs text-slate-400 font-bold">
                              Viết liền chuẩn: <strong className="text-cyan-300 font-mono-code">{selectedSyllableCell.plain}</strong>
                              {selectedSyllableAnalysis?.toneLabel && (
                                <span className="ml-2 text-amber-300">• {selectedSyllableAnalysis.toneLabel}</span>
                              )}
                            </div>
                            <div className="text-sm sm:text-base font-black text-pink-300">
                              🗣️ Đọc Tiếng Việt: "{selectedSyllableViReading}"
                            </div>
                            {selectedSyllableAnalysis?.easyFormula && (
                              <div className="text-[11px] text-slate-300 font-semibold">
                                💡 {selectedSyllableAnalysis.easyFormula}
                              </div>
                            )}
                            {selectedSyllableAnalysis?.tags?.length > 0 && (
                              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1 pt-0.5">
                                {selectedSyllableAnalysis.tags.map((tag) => (
                                  <span
                                    key={tag}
                                    className="px-1.5 py-0.5 rounded-md bg-rose-500/20 border border-rose-400/35 text-[9.5px] font-black text-rose-200"
                                  >
                                    {tag}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleSelectSyllable(builderInit, builderFinal, activeTone)}
                          className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-500 to-amber-500 text-white font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-lg hover:scale-105 transition touch-anchor-btn shrink-0"
                        >
                          <Volume2 size={15} />
                          <span>Nghe Âm "{selectedSyllableCell.marked}"</span>
                        </button>
                      </>
                    ) : (
                      <div className="w-full text-center py-2 text-xs font-bold text-amber-300">
                        ⚠️ Tổ hợp thanh mẫu "{builderInit === '_' ? '∅' : builderInit}" + vận mẫu "-{builderFinal}" không tồn tại trong Tiếng Trung. Chọn cặp khác ở dưới bảng!
                      </div>
                    )}
                  </div>
                </div>

                {/* Matching Dictionary Words For Selected Syllable */}
                {matchedDictWords.length > 0 && (
                  <div className="pt-2 space-y-2">
                    <div className="text-[11px] font-black text-emerald-300 uppercase tracking-wider">
                      📖 Từ Vựng HSK Thật Mang Âm Tiết "{selectedSyllableCell?.marked}" (Bấm Để Nghe Chuẩn):
                    </div>
                    <div data-even-grid="true" className="grid grid-cols-2 lg:grid-cols-6 gap-2">
                      {matchedDictWords.map((item) => (
                        <div
                          key={item.id}
                          className="p-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 hover:border-emerald-400/60 transition flex flex-col justify-between gap-1.5"
                        >
                          <button
                            type="button"
                            onClick={() => playZhSyllableOrWord(item.hanziClean || item.hanzi)}
                            className="text-left flex items-center justify-between gap-1.5 w-full cursor-pointer"
                          >
                            <div className="min-w-0">
                              <div className="flex items-baseline gap-1.5">
                                <span className="text-base font-black text-white">{item.hanziClean || item.hanzi}</span>
                                <span className="text-[10px] font-mono-code text-cyan-300 truncate">{item.pinyin}</span>
                              </div>
                              <div className="text-[10px] text-slate-400 truncate">{item.meaning}</div>
                            </div>
                            <Volume2 size={13} className="text-emerald-400 shrink-0" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openZhDictWord(item.hanziClean || item.hanzi)}
                            className="w-full py-0.5 px-1.5 rounded-md bg-slate-950/80 hover:bg-emerald-500/20 border border-slate-800 hover:border-emerald-400/40 text-[10px] font-bold text-emerald-300 transition cursor-pointer text-center"
                            title={`Tra từ "${item.hanziClean || item.hanzi}" trong Từ Điển HSK`}
                          >
                            📖 Từ Điển
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* FULL PINYIN COMBINATION MATRIX 24x37 */}
              <div className="rounded-3xl bg-slate-950/95 border border-slate-800 p-4 space-y-3 shadow-xl">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm sm:text-base font-black text-white">
                      🧮 Ma Trận Ghép Âm Pinyin Toàn Cảnh (Thanh Mẫu × Vận Mẫu)
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      Bấm vào ô bất kỳ để nghe phát âm bản ngữ &amp; xem Hán tự thật. Dấu "·" nghĩa là tổ hợp không tồn tại trong Tiếng Trung.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5 shrink-0">
                    {[
                      { id: 'all', label: 'Tất Cả (24 hàng)' },
                      { id: 'simple_main', label: 'Nhóm b p m f d t n l g k h' },
                      { id: 'palatal_dental', label: 'Nhóm j q x z c s zh ch sh r' }
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setMatrixFilterInitial(f.id)}
                        className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border cursor-pointer transition ${
                          matrixFilterInitial === f.id
                            ? 'bg-cyan-600 text-white border-cyan-300/60'
                            : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/60 custom-scrollbar">
                  <table className="w-full border-collapse text-center text-[11px]">
                    <thead>
                      <tr className="bg-slate-950 text-amber-300 border-b border-slate-800">
                        <th className="sticky left-0 z-20 bg-slate-950 px-2.5 py-2 font-black text-left border-r border-slate-800 min-w-[78px]">
                          Đầu \ Vần
                        </th>
                        {PINYIN_MATRIX_COLS.map((col) => (
                          <th key={col.id} className="px-1.5 py-2 font-mono-code font-black whitespace-nowrap border-r border-slate-800/50 min-w-[46px]">
                            {col.label}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {visibleMatrixRows.map((row) => (
                        <tr key={row.id} className="border-b border-slate-800/60 hover:bg-slate-800/30">
                          <th className="sticky left-0 z-10 bg-slate-950/95 px-2.5 py-1.5 font-mono-code font-black text-cyan-300 text-left border-r border-slate-800 whitespace-nowrap">
                            {row.label}
                          </th>
                          {PINYIN_MATRIX_COLS.map((col) => {
                            const cell = buildPinyinSyllableWithTone(row.id, col.id, activeTone);
                            if (!cell) {
                              return (
                                <td key={col.id} className="px-1 py-1.5 text-slate-700 border-r border-slate-800/40 select-none">
                                  ·
                                </td>
                              );
                            }
                            const isSelectedCell =
                              builderInit === row.id && builderFinal === col.id;
                            return (
                              <td key={col.id} className="p-0.5 border-r border-slate-800/40">
                                <button
                                  type="button"
                                  onClick={() => handleSelectSyllable(row.id, col.id, activeTone)}
                                  className={`w-full px-1.5 py-1 rounded-lg font-mono-code font-bold transition cursor-pointer whitespace-nowrap ${
                                    isSelectedCell
                                      ? 'bg-gradient-to-r from-rose-500 to-amber-500 text-white shadow'
                                      : 'text-slate-200 hover:bg-cyan-500/25 hover:text-cyan-200'
                                  }`}
                                  title={`${cell.marked} (${convertPinyinSyllableToVi(cell.marked).text})`}
                                >
                                  {cell.marked}
                                </button>
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ── SECTION B: 21 INITIALS + 36 FINALS DETAIL CARDS ── */}
          {zhSection === 'initials_finals' && (
            <div className="space-y-6">
              {/* 1. Initials */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm sm:text-base font-black text-cyan-300 uppercase tracking-wider">
                    1. 21 Thanh Mẫu Chuẩn + Bán Âm (y, w) — Bật Hơi vs Không Bật Hơi
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {PINYIN_INITIAL_GROUPS.map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => setZhInitGroup(g.id)}
                        className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border cursor-pointer transition ${
                          zhInitGroup === g.id
                            ? 'bg-cyan-600 text-white border-cyan-300/60'
                            : 'bg-slate-900 text-slate-300 border-slate-800 hover:text-white'
                        }`}
                      >
                        {g.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Selected Initial Inspector */}
                {selectedInitial && (
                  <div className="p-4 rounded-3xl bg-slate-900/95 border border-cyan-400/45 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
                    <div className="flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => playZhSyllableOrWord(selectedInitial.exampleHanzi)}
                        className="h-16 w-16 sm:h-20 sm:w-20 rounded-2xl bg-gradient-to-br from-rose-500 to-amber-500 text-white font-black text-3xl font-mono-code shadow-lg flex items-center justify-center shrink-0 cursor-pointer hover:scale-105 transition"
                      >
                        {selectedInitial.initial}
                      </button>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-base font-black text-white">{selectedInitial.viApprox}</span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-black border ${
                            selectedInitial.aspirated
                              ? 'bg-amber-500/20 text-amber-200 border-amber-400/50'
                              : 'bg-slate-800 text-slate-300 border-slate-700'
                          }`}>
                            {selectedInitial.aspirated ? '💨 Bật Hơi Mạnh' : '🕊️ Không Bật Hơi'}
                          </span>
                        </div>
                        <div className="text-xs text-slate-300">👄 {selectedInitial.mouthShape}</div>
                        <div className="text-xs text-amber-200 font-semibold">💡 {selectedInitial.tip}</div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => playZhSyllableOrWord(selectedInitial.exampleHanzi)}
                      className="px-4 py-2.5 rounded-2xl bg-rose-500 hover:bg-rose-400 text-white font-black text-xs flex items-center justify-center gap-2 shrink-0 cursor-pointer shadow touch-anchor-btn"
                    >
                      <Volume2 size={14} />
                      <span>Nghe mẫu: {selectedInitial.exampleHanzi} ({selectedInitial.examplePinyin})</span>
                    </button>
                  </div>
                )}

                <div data-even-grid="true" className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2.5">
                  {visibleZhInitials.map((item) => {
                    const isSel = selectedInitial?.id === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setSelectedInitial(item);
                          playZhSyllableOrWord(item.exampleHanzi);
                        }}
                        className={`p-3 rounded-2xl border text-center transition cursor-pointer flex flex-col items-center gap-1 ${
                          isSel
                            ? 'bg-gradient-to-br from-rose-600/35 to-amber-600/35 border-amber-300 shadow-lg'
                            : item.aspirated
                              ? 'bg-amber-950/20 border-amber-500/35 hover:border-amber-400'
                              : 'bg-slate-900/90 border-slate-800 hover:border-cyan-400/50'
                        }`}
                      >
                        <div className="flex items-center justify-between w-full text-[9px] font-black">
                          <span className="text-slate-400 font-mono-code">{item.readSample}</span>
                          {item.aspirated && <span className="text-amber-300">💨 Hơi</span>}
                        </div>
                        <div className="text-2xl sm:text-3xl font-black font-mono-code text-white">{item.initial}</div>
                        <div className="text-[11px] font-bold text-pink-200 truncate w-full">{item.exampleHanzi} ({item.exampleVi})</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. 36 Finals */}
              <div className="space-y-3 pt-4 border-t border-white/10">
                <h3 className="text-sm sm:text-base font-black text-amber-300 uppercase tracking-wider">
                  2. 36 Vận Mẫu Chuẩn (Đơn · Kép · Mũi -n / -ng · Đặc Biệt er)
                </h3>

                {selectedFinal && (
                  <div className="p-4 rounded-3xl bg-slate-900/95 border border-amber-400/45 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
                    <div className="flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => playZhSyllableOrWord(selectedFinal.sampleHanzi)}
                        className="h-16 w-16 sm:h-20 sm:w-20 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 text-slate-950 font-black text-2xl sm:text-3xl font-mono-code shadow-lg flex items-center justify-center shrink-0 cursor-pointer hover:scale-105 transition"
                      >
                        -{selectedFinal.final.split(' ')[0]}
                      </button>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-500/20 text-amber-200 border border-amber-400/40">
                            Nhóm: {selectedFinal.group}
                          </span>
                          <span className="text-xs text-cyan-300 font-mono-code font-bold">
                            Đứng độc lập: "{selectedFinal.standalone}"
                          </span>
                        </div>
                        <div className="text-base font-black text-white">Đọc gần như: {selectedFinal.viApprox}</div>
                        <div className="text-xs text-slate-300">👄 {selectedFinal.mouthShape}</div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => playZhSyllableOrWord(selectedFinal.sampleHanzi)}
                      className="px-4 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs flex items-center justify-center gap-2 shrink-0 cursor-pointer shadow touch-anchor-btn"
                    >
                      <Volume2 size={14} />
                      <span>Nghe: {selectedFinal.sampleHanzi} ({selectedFinal.samplePinyin}) — {selectedFinal.sampleMeaning}</span>
                    </button>
                  </div>
                )}

                <div data-even-grid="true" className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2.5">
                  {PINYIN_FINALS_LIST.map((f) => {
                    const isSel = selectedFinal?.id === f.id;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => {
                          setSelectedFinal(f);
                          playZhSyllableOrWord(f.sampleHanzi);
                        }}
                        className={`p-3 rounded-2xl border text-center transition cursor-pointer flex flex-col items-center gap-1 ${
                          isSel
                            ? 'bg-gradient-to-br from-amber-500/35 to-orange-600/35 border-amber-300 shadow-lg'
                            : 'bg-slate-900/90 border-slate-800 hover:border-amber-400/50'
                        }`}
                      >
                        <span className="px-2 py-0.5 rounded-full bg-slate-800 text-[9px] font-black text-slate-300">
                          {f.group}
                        </span>
                        <div className="text-xl sm:text-2xl font-black font-mono-code text-cyan-300">{f.final}</div>
                        <div className="text-[11px] font-bold text-white truncate w-full">{f.sampleHanzi} · {f.samplePinyin}</div>
                        <div className="text-[10px] text-amber-200 truncate w-full">{f.viApprox}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ── SECTION C: 5 TONES, TONE SANDHI & VIETNAMESE PHONETIC RULES ── */}
          {zhSection === 'sandhi' && (
            <div className="space-y-5">
              {/* 5 Tones Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {TONE_MARKS_GUIDE.map((t) => (
                  <div key={t.tone} className="p-4 rounded-2xl bg-slate-900/95 border border-rose-500/30 space-y-2 shadow-lg flex flex-col justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-black text-rose-300">{t.name}</span>
                        <button
                          type="button"
                          onClick={() => playZhSyllableOrWord(t.example.split(' ')[0])}
                          className="p-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500 text-rose-200 hover:text-white cursor-pointer transition"
                          title="Nghe mẫu thanh điệu"
                        >
                          <Volume2 size={14} />
                        </button>
                      </div>
                      <div className="text-base font-mono-code font-black text-cyan-300">{t.mark}</div>
                      <div className="text-xs font-bold text-amber-300">{t.pitch}</div>
                      <div className="text-xs font-black text-white">{t.example}</div>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed">{t.desc}</p>
                  </div>
                ))}
              </div>

              {/* 4 Golden Tone Sandhi Rules */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {CHINESE_SANDHI_RULES.map((rule) => (
                  <div key={rule.id} className="rounded-3xl bg-slate-900/90 border border-slate-800 p-4 sm:p-5 space-y-3 shadow-xl">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <h4 className="text-sm sm:text-base font-black text-white">{rule.title}</h4>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 text-[10px] font-black whitespace-nowrap">
                          {rule.badge}
                        </span>
                        <button
                          type="button"
                          onClick={() => speakVietnameseDetailed(buildPhoneticRuleVietnameseScript(rule))}
                          className="px-2 py-0.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 text-[10px] font-black cursor-pointer inline-flex items-center gap-1"
                          title="Nghe giảng quy tắc Tiếng Việt"
                        >
                          <Volume2 size={11} />
                          <span>🇻🇳</span>
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">{rule.rule}</p>
                    <div className="space-y-1.5">
                      {rule.examples.map((ex) => {
                        const hanziWord = ex.raw.split(' ')[0];
                        return (
                          <button
                            key={ex.raw}
                            type="button"
                            onClick={() => playZhSyllableOrWord(hanziWord)}
                            className="w-full p-2.5 rounded-xl bg-slate-950/90 hover:bg-slate-800 border border-slate-800 hover:border-cyan-400/50 flex items-center justify-between gap-2 text-xs cursor-pointer transition"
                          >
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-slate-400">{ex.raw}</span>
                              <span className="text-emerald-300 font-mono-code font-black">➔ Đọc: {ex.spoken}</span>
                              <span className="text-amber-200">— {ex.meaning}</span>
                            </div>
                            <Volume2 size={14} className="text-cyan-400 shrink-0" />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {/* 6 Golden Vietnamese Reading Shortcuts */}
              <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PINYIN_TO_VI_RULES_GUIDE.map((r, idx) => (
                  <div key={idx} className="p-4 rounded-2xl bg-slate-950/90 border border-pink-500/30 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black font-mono-code text-cyan-300 bg-cyan-950/60 px-2.5 py-0.5 rounded-lg border border-cyan-500/30">
                        {r.group}
                      </span>
                      <span className="text-[10px] text-pink-300 font-bold">Mẹo Vàng #{idx + 1}</span>
                    </div>
                    <div className="text-xs font-bold text-white leading-relaxed">👉 {r.rule}</div>
                    <div className="text-[11px] text-amber-200 italic font-mono-code bg-slate-900/90 p-2 rounded-xl border border-slate-800">
                      Ví dụ: {r.sample}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* TAB 3: MINIMAL PAIRS TRAINER & SOUND QUIZ LAB                          */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      {activeChart === 'lab' && (
        <div className="space-y-6 animate-fadeIn">
          {/* Ear Training Quiz Box */}
          <div className="rounded-3xl border-2 border-purple-400/50 bg-gradient-to-br from-slate-900 via-purple-950/40 to-slate-950 p-5 sm:p-6 shadow-2xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-3">
              <div>
                <h2 className="fluid-heading-2 font-black text-white flex items-center gap-2">
                  <Headphones size={20} className="text-pink-400" />
                  <span>Bài Kiểm Tra Nghe &amp; Phân Biệt Phiên Âm (+2⭐ / Câu Đúng)</span>
                </h2>
                <p className="text-xs text-slate-300 mt-0.5">
                  Điểm phiên này: <strong className="text-emerald-300">{quizScore.correct}</strong> / {quizScore.total} câu đúng
                </p>
              </div>

              <div className="grid grid-cols-2 gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setQuizLang('en');
                    generateQuizQuestion('en');
                  }}
                  className={`px-3 py-2 rounded-xl text-xs font-black border cursor-pointer transition ${
                    quizLang === 'en' ? 'bg-cyan-600 text-white border-cyan-300' : 'bg-slate-900 text-slate-300 border-slate-800'
                  }`}
                >
                  🇬🇧 Quiz IPA Anh
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setQuizLang('zh');
                    generateQuizQuestion('zh');
                  }}
                  className={`px-3 py-2 rounded-xl text-xs font-black border cursor-pointer transition ${
                    quizLang === 'zh' ? 'bg-rose-600 text-white border-amber-300' : 'bg-slate-900 text-slate-300 border-slate-800'
                  }`}
                >
                  🇨🇳 Quiz Pinyin Trung
                </button>
              </div>
            </div>

            {quizQuestion && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 rounded-2xl bg-slate-950/85 border border-white/10">
                  <div className="text-sm sm:text-base font-black text-white text-center sm:text-left">
                    {quizQuestion.promptText}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      quizQuestion.lang === 'en'
                        ? playEnSample(quizQuestion.audioWord)
                        : playZhSyllableOrWord(quizQuestion.audioWord)
                    }
                    className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-pink-500 to-purple-600 text-white font-black text-xs flex items-center gap-2 shrink-0 cursor-pointer shadow-lg hover:scale-105 transition touch-anchor-btn"
                  >
                    <Volume2 size={16} />
                    <span>🔊 Nghe Lại Âm Mẫu</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 xs:grid-cols-2 gap-3">
                  {quizQuestion.options.map((opt) => {
                    const isAnswered = quizSelected !== null;
                    const isAnswer = opt.id === quizQuestion.answerId;
                    const isChosen = opt.id === quizSelected;
                    let cardStyle = 'bg-slate-900/90 border-slate-700 hover:border-purple-400 text-white';
                    if (isAnswered) {
                      if (isAnswer) cardStyle = 'bg-emerald-950/75 border-emerald-400 text-emerald-200 shadow-lg';
                      else if (isChosen) cardStyle = 'bg-rose-950/75 border-rose-400 text-rose-200';
                      else cardStyle = 'bg-slate-900/50 border-slate-800 text-slate-500 opacity-70';
                    }
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={isAnswered}
                        onClick={() => handleAnswerQuiz(opt.id)}
                        className={`p-4 rounded-2xl border-2 text-left transition cursor-pointer flex items-center justify-between gap-3 ${cardStyle}`}
                      >
                        <div className="min-w-0">
                          <div className="text-lg sm:text-xl font-black font-mono-code">{opt.title}</div>
                          <div className="text-xs text-slate-300 font-bold truncate">{opt.sub}</div>
                          {isAnswered && (
                            <div className="text-[11px] text-amber-300 mt-0.5 truncate">💡 {opt.hint}</div>
                          )}
                        </div>
                        {isAnswered && isAnswer && <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                {quizSelected !== null && (
                  <div className="flex justify-center">
                    <button
                      type="button"
                      onClick={() => generateQuizQuestion(quizLang)}
                      className="px-6 py-2.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-black text-xs flex items-center gap-2 cursor-pointer shadow-lg hover:scale-105 transition touch-anchor-btn"
                    >
                      <RotateCw size={14} />
                      <span>Câu Tiếp Theo →</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 8 Minimal Pairs Trainer (2x4 / 4x2 Equal Grid) */}
          <div className="space-y-3">
            <h3 className="text-sm sm:text-base font-black text-cyan-300 uppercase tracking-wider px-1">
              🆚 8 Cặp Âm Tiếng Anh Dễ Nhầm Nhất (Bấm So Sánh Cạnh Nhau)
            </h3>
            <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-3">
              {ENGLISH_MINIMAL_PAIRS_LAB.map((pair) => (
                <div key={pair.focus} className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2.5 shadow-lg">
                  <div className="text-[11px] font-black text-amber-300 text-center">{pair.focus}</div>
                  <div className="grid grid-cols-2 gap-2">
                    {[pair.a, pair.b].map((side) => (
                      <button
                        key={side.word}
                        type="button"
                        onClick={() => playEnSample(side.word)}
                        className="p-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 hover:border-cyan-400 text-center cursor-pointer transition space-y-0.5"
                      >
                        <div className="text-sm font-black text-white flex items-center justify-center gap-1">
                          <span>{side.word}</span>
                          <Volume2 size={11} className="text-cyan-400" />
                        </div>
                        <div className="text-[11px] font-mono-code text-cyan-300">{side.ipa}</div>
                        <div className="text-[10px] text-slate-400 truncate">{side.meaning}</div>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Cross-Links to Dictionaries & Games */}
          {onNavigateTab && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigateTab('flashcards')}
                className="p-4 rounded-2xl bg-cyan-950/40 hover:bg-cyan-900/50 border border-cyan-500/40 text-left cursor-pointer transition flex items-center justify-between gap-2"
              >
                <div>
                  <div className="text-xs font-black text-cyan-300">🇬🇧 Áp Dụng Ngay Vào</div>
                  <div className="text-sm font-black text-white">Kho 1,500 Từ Anh 3D</div>
                </div>
                <span className="text-xl">📚</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('chinese_dict')}
                className="p-4 rounded-2xl bg-rose-950/40 hover:bg-rose-900/50 border border-rose-500/40 text-left cursor-pointer transition flex items-center justify-between gap-2"
              >
                <div>
                  <div className="text-xs font-black text-rose-300">🇨🇳 Tra Cứu &amp; Ôn HSK 3.0</div>
                  <div className="text-sm font-black text-white">Từ Điển {CHINESE_DICT_STATS.totalEntries.toLocaleString()} Từ</div>
                </div>
                <span className="text-xl">🀄</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('super_arena')}
                className="p-4 rounded-2xl bg-amber-950/40 hover:bg-amber-900/50 border border-amber-500/40 text-left cursor-pointer transition flex items-center justify-between gap-2"
              >
                <div>
                  <div className="text-xs font-black text-amber-300">🧠 Luyện Phản Xạ Song Ngữ</div>
                  <div className="text-sm font-black text-white">Siêu Trí Tuệ &amp; 8 Siêu Game</div>
                </div>
                <span className="text-xl">🎮</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
