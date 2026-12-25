import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import HanziWriter from 'hanzi-writer';
import {
  Play, RotateCcw, PenTool, Eraser, CheckCircle2, Sparkles,
  Volume2, Search, Eye, EyeOff, Grid, HelpCircle, Award, Compass, BookOpen,
  ChevronLeft, ChevronRight, Layers, Download, Undo2, Repeat, Lightbulb, FileSpreadsheet,
  FileText, Target, Brain, ChevronsDownUp, ChevronsUpDown, Cloud, Zap, Flame, Clock
} from 'lucide-react';
import FoldableSection from './FoldableSection.jsx';
import { broadcastBulkFold, setSectionFolded } from '../services/systemFoldEngine.js';
import {
  fetchHanziCloudProfile,
  syncHanziPracticeSession,
  requestHanziSuperAiAnalysis,
  buildLocalHanziProfileSnapshot,
  buildLocalHanziAiFallback,
  subscribeRemoteHanziSync
} from '../services/hanziCloudService.js';
import { setAiLiveContext, clearAiLiveContext, openAiCopilot } from '../services/aiCoachHub.js';
import { ALL_214_KANGXI_RADICALS, KANGXI_STROKE_GROUPS } from '../data/kangxi214Radicals.js';
import { openStudyClockStudio } from '../services/studyTimerService.js';
import { CHINESE_DICTIONARY_DATABASE } from '../constants/chineseDictionaryDatabase.js';
import { getChineseVocabMasterDirectory } from '../utils/hsk30MasterTaxonomy.js';
import {
  getAllVocabHanziCatalog,
  getHanziCharDetail,
  getVocabHanziStats,
  findVocabularyEntryByHanzi,
  analyzeHanziPhraseBreakdown,
  analyzeArbitraryChineseSentence,
  SENTENCE_WRITING_PRESETS,
  peekPendingHanziWrite,
  clearPendingHanziWrite,
  OPEN_HANZI_WRITING_EVENT
} from '../utils/hanziWritingCatalog.js';
import {
  loadHanziStrokeData,
  preloadHanziChars,
  buildStrokeBreakdownList,
  analyzeCharacterStructure,
  ensureResponsiveHanziSvg
} from '../utils/hanziStrokeLoader.js';
import { speakChineseWord, scheduleAfterSpeech } from '../services/nativeSpeechEngine.js';
import { awardLearningStars } from '../services/learningProgressHub.js';
import {
  loadUiSlice,
  saveUiSlice,
  recordWritingMastery,
  getWritingMasteryMap,
  recordUserAction
} from '../services/userStateVault.js';
import { playMatchSound, playMismatchSound, playClickSound } from '../utils/gameAudio.js';
import {
  registerSubsystem,
  markSubsystemActive,
  wakeSubsystem
} from '../services/resourceLifecycleManager.js';
import {
  getAutopilotConfig,
  subscribeAutopilot
} from '../services/systemAutopilotEngine.js';

// Exact 8 EVEN Golden Stroke-Order Rules -> balanced 2x4 / 4x2 grid (zero orphan!)
const STROKE_ORDER_RULES = [
  { id: 1, zh: '先横后竖', pinyin: 'Xiān héng hòu shù', vi: 'Ngang trước, Sổ sau', ex: '十, 干, 王', tip: 'Viết nét ngang trước rồi kéo nét sổ thẳng cắt qua.' },
  { id: 2, zh: '先撇后捺', pinyin: 'Xiān piě hòu nà', vi: 'Phẩy trước, Mác sau', ex: '人, 八, 大, 天', tip: 'Đưa nét phẩy sang trái trước, sau đó mới kéo nét mác sang phải.' },
  { id: 3, zh: '从上到下', pinyin: 'Cóng shàng dào xià', vi: 'Trên trước, Dưới sau', ex: '三, 言, 京, 思', tip: 'Viết từng tầng từ đỉnh chữ xuống phần đế.' },
  { id: 4, zh: '从左到右', pinyin: 'Cóng zuǒ dào yòu', vi: 'Trái trước, Phải sau', ex: '川, 你, 好, 明', tip: 'Viết bộ thủ bên trái hoàn chỉnh rồi mới viết phần bên phải.' },
  { id: 5, zh: '先外后内', pinyin: 'Xiān wài hòu nèi', vi: 'Ngoài trước, Trong sau', ex: '月, 问, 同, 风', tip: 'Viết khung bao bên ngoài trước khi điền lõi bên trong.' },
  { id: 6, zh: '先里头后封口', pinyin: 'Xiān lǐtou hòu fēngkǒu', vi: 'Vào trước, Đóng sau', ex: '日, 回, 国, 园', tip: 'Với chữ đóng kín: vẽ khung trái-trên-phải → điền ruột → đóng nét đáy cuối cùng!' },
  { id: 7, zh: '先中间后两边', pinyin: 'Xiān zhōngjiān hòu liǎngbiān', vi: 'Giữa trước, Hai bên sau', ex: '小, 水, 山, 办', tip: 'Chữ đối xứng viết trục trung tâm trước, hai cánh trái/phải sau.' },
  { id: 8, zh: '先主体后穿心末点', pinyin: 'Xiān zhǔtǐ hòu chuānxīn', vi: 'Thân trước, Xuyên trục & Chấm cuối', ex: '中, 串, 玉, 书', tip: 'Nét sổ xuyên tâm (中, 串) và dấu chấm góc trên-phải (玉, 书, 戈) luôn viết sau cùng để chốt dáng chữ!' }
];

const STARTER_PRACTICE_WORDS = [
  { word: '你', label: '你 (nǐ - Bạn)' },
  { word: '好', label: '好 (hǎo - Tốt)' },
  { word: '我', label: '我 (wǒ - Tôi)' },
  { word: '爱', label: '爱 (ài - Yêu)' },
  { word: '中', label: '中 (zhōng - Trung)' },
  { word: '国', label: '国 (guó - Quốc)' },
  { word: '学', label: '学 (xué - Học)' },
  { word: '汉', label: '汉 (hàn - Hán)' },
  { word: '语', label: '语 (yǔ - Ngữ)' },
  { word: '龙', label: '龙 (lóng - Rồng)' },
  { word: '福', label: '福 (fú - Phúc)' },
  { word: '永', label: '永 (yǒng - Vĩnh)' }
];

const BASIC_STROKES = [
  { symbol: '丶', name: 'Chấm (点 Diǎn)', desc: 'Nhấn nhẹ rồi thu bút gọn' },
  { symbol: '一', name: 'Ngang (横 Héng)', desc: 'Từ trái sang phải, hơi chếch nhẹ' },
  { symbol: '丨', name: 'Sổ (竖 Shù)', desc: 'Kéo thẳng đứng từ trên xuống' },
  { symbol: '丿', name: 'Phẩy (撇 Piě)', desc: 'Từ trên phải vuốt cong xuống trái' },
  { symbol: '㇏', name: 'Mác (捺 Nà)', desc: 'Từ trên trái kéo xuống phải, nhấc chân' },
  { symbol: '㇀', name: 'Hất (提 Tí)', desc: 'Từ dưới trái hất nhanh lên trên phải' },
  { symbol: '亅', name: 'Móc (钩 Gōu)', desc: 'Kéo rồi bật móc gọn ở cuối nét' },
  { symbol: '乛', name: 'Gấp (折 Zhé)', desc: 'Chuyển hướng gập góc sắc nét' }
];

function extractChineseChars(str) {
  if (!str) return [];
  return Array.from(str).filter((ch) => /[\u4e00-\u9fff\u2f00-\u2fdf]/.test(ch));
}

const BOARD_SIZE = 280;
const BOARD_PADDING = 18;
const CALLIGRAPHY_INKS = [
  { id: 'gold', color: '#fbbf24', label: 'Vàng Kim' },
  { id: 'white', color: '#f8fafc', label: 'Mực Sáng' },
  { id: 'emerald', color: '#34d399', label: 'Ngọc Bích' },
  { id: 'crimson', color: '#fb7185', label: 'Chu Sa Đỏ' }
];

export default function ChineseWritingStudio({
  addToast,
  initialChar = '',
  onAskAiForChar,
  compact = false
}) {
  const initialSaved = useMemo(() => loadUiSlice('zh_writing_studio', {}), []);
  const pendingJumpOnBoot = useMemo(() => peekPendingHanziWrite(), []);

  const [phraseInput, setPhraseInput] = useState(
    () =>
      pendingJumpOnBoot?.text ||
      (initialChar && extractChineseChars(initialChar).length > 0 ? initialChar : '') ||
      initialSaved.phraseInput ||
      '你好中国'
  );
  const [activeChar, setActiveChar] = useState(
    () =>
      pendingJumpOnBoot?.char ||
      extractChineseChars(initialChar)[0] ||
      initialSaved.activeChar ||
      '好'
  );
  const [activeCharPos, setActiveCharPos] = useState(() => {
    const initPhrase =
      pendingJumpOnBoot?.text ||
      (initialChar && extractChineseChars(initialChar).length > 0 ? initialChar : '') ||
      initialSaved.phraseInput ||
      '你好中国';
    const initCh =
      pendingJumpOnBoot?.char ||
      extractChineseChars(initialChar)[0] ||
      initialSaved.activeChar ||
      '好';
    const chars = extractChineseChars(initPhrase);
    if (
      typeof initialSaved.activeCharPos === 'number' &&
      !pendingJumpOnBoot?.text &&
      !initialChar &&
      chars[initialSaved.activeCharPos] === initCh
    ) {
      return initialSaved.activeCharPos;
    }
    const idx = chars.indexOf(initCh);
    return idx >= 0 ? idx : 0;
  });
  const hasPendingTargetOnBoot = Boolean(pendingJumpOnBoot && !pendingJumpOnBoot.openOnly && (pendingJumpOnBoot.text || pendingJumpOnBoot.char));
  // 5 Ultra-Detailed Modes: 'quiz' | 'guided' | 'animate' | 'blind' | 'free'
  const [practiceMode, setPracticeMode] = useState(() => {
    const savedMode = initialSaved.practiceMode || 'guided';
    if (hasPendingTargetOnBoot && (savedMode === 'blind' || savedMode === 'free')) {
      return 'guided';
    }
    return savedMode;
  });
  const [gridType, setGridType] = useState(() => initialSaved.gridType || 'mi'); // 'mi' | 'tian' | 'none'
  const [showOutline, setShowOutline] = useState(() =>
    hasPendingTargetOnBoot ? true : (initialSaved.showOutline ?? true)
  );
  const [speed, setSpeed] = useState(() => initialSaved.speed || 1);
  const [loopAnimate, setLoopAnimate] = useState(false);
  const [autoAdvance, setAutoAdvance] = useState(() => {
    const ap = getAutopilotConfig();
    if (initialSaved.autoAdvance !== undefined) return Boolean(initialSaved.autoAdvance);
    return Boolean(ap.masterEnabled && ap.autoAdvance);
  });

  useEffect(() => {
    return subscribeAutopilot((cfg) => {
      setAutoAdvance(Boolean(cfg.masterEnabled && (cfg.autoAdvance || cfg.autoWriteDemo)));
    });
  }, []);
  const [showRulesPanel, setShowRulesPanel] = useState(() => initialSaved.showRulesPanel ?? false);

  // Writer, Stroke Data & Calligraphy State
  const [loadedCharEntry, setLoadedCharEntry] = useState(null);
  const [isLoadingCharData, setIsLoadingCharData] = useState(false);
  const [retryLoadTick, setRetryLoadTick] = useState(0);
  const [replayTick, setReplayTick] = useState(0);
  const [charStrokeCount, setCharStrokeCount] = useState(0);
  const [quizMistakes, setQuizMistakes] = useState(0);
  const [quizProgress, setQuizProgress] = useState(0);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [focusedStrokeIdx, setFocusedStrokeIdx] = useState(-1);
  const [writerLoadError, setWriterLoadError] = useState(false);
  const [masteryMap, setMasteryMap] = useState(() => getWritingMasteryMap());
  const [brushColor, setBrushColor] = useState('#fbbf24');
  const [brushSize, setBrushSize] = useState(11);
  const [freeStrokeHistory, setFreeStrokeHistory] = useState([]);

  // V22.0 Super-Intelligence Backend Mastery, SM-2 & Foldable Studio State
  const [cloudProfile, setCloudProfile] = useState(() => buildLocalHanziProfileSnapshot());
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [aiAnalysisLoading, setAiAnalysisLoading] = useState(false);
  const [studioAllFolded, setStudioAllFolded] = useState(false);
  const [lastSessionScore, setLastSessionScore] = useState(null);

  // V22.0 Universal 4-EVEN-Tab Library Browser ('all_hanzi' | 'vocab_words' | 'radicals' | 'ai_sm2')
  const [libraryTab, setLibraryTab] = useState(() => initialSaved.libraryTab || 'all_hanzi');
  const [hanziSearch, setHanziSearch] = useState('');
  const [hanziBandFilter, setHanziBandFilter] = useState('all'); // 'all' | '1'..'7'
  const [hanziWriteOnly, setHanziWriteOnly] = useState(false);
  const [hanziMasteredFilter, setHanziMasteredFilter] = useState('all'); // 'all' | 'due' | 'practiced' | 'unpracticed'
  const [hanziVisibleLimit, setHanziVisibleLimit] = useState(48);

  const [vocabSearch, setVocabSearch] = useState('');
  const [vocabHskFilter, setVocabHskFilter] = useState('all');
  const [vocabTopicFilter, setVocabTopicFilter] = useState('all');
  const [vocabVisibleLimit, setVocabVisibleLimit] = useState(40);

  // 214 Radicals Catalog filters + Progressive DOM Windowing (EVEN counts)
  const [radSearch, setRadSearch] = useState(() => initialSaved.radSearch || '');
  const [strokeFilter, setStrokeFilter] = useState(() => initialSaved.strokeFilter || 'all');
  const [masteredFilter, setMasteredFilter] = useState(() => initialSaved.masteredFilter || 'all'); // 'all' | 'core' | 'practiced' | 'unpracticed'
  const [radVisibleLimit, setRadVisibleLimit] = useState(36);
  const [studioSleeping, setStudioSleeping] = useState(false);

  const sessionStartAtRef = useRef(Date.now());
  const mistakeStrokeIndicesRef = useRef([]);

  const allVocabHanzi = useMemo(() => getAllVocabHanziCatalog(), []);
  const hanziStats = useMemo(() => getVocabHanziStats(), []);
  const vocabMasterDir = useMemo(() => getChineseVocabMasterDirectory(), []);

  // Consume pending jump safely AFTER mount (immune to Suspense / StrictMode double render!)
  // AND listen to live cross-app "✍️ Tập Viết Hán Tự" requests from Dictionary, HSK 3.0 & Games
  useEffect(() => {
    const applyIncomingJump = (payload, shouldScroll = false) => {
      if (!payload || payload.openOnly) return false;
      const text = payload.text;
      const ch = payload.char;
      if (!text && !ch) return false;
      const chars = extractChineseChars(text || ch);
      const nextChar = ch || chars[0];
      if (!text && !nextChar) return false;

      wakeSubsystem('hanzi_writing_studio');
      setStudioSleeping(false);
      setShowOutline(true);
      setPracticeMode((prev) => (prev === 'blind' || prev === 'free' ? 'guided' : prev));
      setWriterLoadError(false);
      if (text) setPhraseInput(text);
      const nextIdx = nextChar ? Math.max(0, chars.indexOf(nextChar)) : 0;
      setActiveCharPos(nextIdx);
      if (nextChar) setActiveChar(nextChar);
      clearPendingHanziWrite();

      if (shouldScroll) {
        requestAnimationFrame(() => {
          boardStageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });
      }
      return true;
    };

    applyIncomingJump(peekPendingHanziWrite(), false);

    const onOpenWrite = (e) => {
      applyIncomingJump(e?.detail || {}, true);
    };
    window.addEventListener(OPEN_HANZI_WRITING_EVENT, onOpenWrite);
    return () => window.removeEventListener(OPEN_HANZI_WRITING_EVENT, onOpenWrite);
  }, []);

  const boardStageRef = useRef(null);
  const writerHostRef = useRef(null);
  const writerInstanceRef = useRef(null);
  const freeCanvasRef = useRef(null);
  const drawingRef = useRef(false);
  const activeStrokePtsRef = useRef([]);
  const lastDrawPtRef = useRef(null);
  const selectableCharsRef = useRef([]);
  const activeCharPosRef = useRef(activeCharPos);
  activeCharPosRef.current = activeCharPos;
  const phraseInputRef = useRef(phraseInput);
  phraseInputRef.current = phraseInput;
  const practiceModeRef = useRef(practiceMode);
  practiceModeRef.current = practiceMode;
  const addToastRef = useRef(addToast);
  addToastRef.current = addToast;

  // Sync cloud SM-2 Hanzi profile on mount & subscribe to live WebSocket cross-device mastery sync
  useEffect(() => {
    let alive = true;
    fetchHanziCloudProfile().then((prof) => {
      if (!alive || !prof) return;
      setCloudProfile(prof);
      if (prof.masteryMap) setMasteryMap(prof.masteryMap);
    });
    const unsubRemote = subscribeRemoteHanziSync(({ mergedMasteryMap, summary }) => {
      if (!alive) return;
      if (mergedMasteryMap) setMasteryMap(mergedMasteryMap);
      setCloudProfile((prev) => ({
        ...prev,
        ...(summary ? { summary } : {}),
        masteryMap: mergedMasteryMap || prev.masteryMap
      }));
    });
    return () => {
      alive = false;
      unsubRemote();
      clearAiLiveContext('chinese_writing_studio');
    };
  }, []);

  // Register Studio metadata with Resource Lifecycle (NEVER wipe live HanziWriter DOM while mounted!)
  useEffect(() => {
    const unregister = registerSubsystem({
      id: 'hanzi_writing_studio',
      name: 'Studio Luyện Viết Chữ Hán & HanziWriter',
      category: 'render',
      routeScope: ['chinese_writing', 'chinese_theory'],
      estMemoryMB: 4.5,
      canHibernate: false,
      initialState: 'active',
      onSleep: () => {},
      onWake: () => {
        setStudioSleeping(false);
      }
    });
    return () => unregister();
  }, []);

  // Respond ONLY when parent explicitly injects a non-empty initialChar
  const prevInitialCharRef = useRef(initialChar);
  useEffect(() => {
    if (!initialChar || initialChar === prevInitialCharRef.current) return;
    prevInitialCharRef.current = initialChar;
    const chars = extractChineseChars(initialChar);
    if (chars.length > 0) {
      setPhraseInput(initialChar);
      setActiveCharPos(0);
      setActiveChar(chars[0]);
      setWriterLoadError(false);
    }
  }, [initialChar]);

  // Persist every single filter / slider / character selection automatically
  useEffect(() => {
    saveUiSlice('zh_writing_studio', {
      phraseInput,
      activeChar,
      activeCharPos,
      practiceMode,
      gridType,
      showOutline,
      speed,
      autoAdvance,
      libraryTab,
      showRulesPanel,
      radSearch,
      strokeFilter,
      masteredFilter
    });
  }, [
    phraseInput,
    activeChar,
    activeCharPos,
    practiceMode,
    gridType,
    showOutline,
    speed,
    autoAdvance,
    libraryTab,
    showRulesPanel,
    radSearch,
    strokeFilter,
    masteredFilter
  ]);

  const selectableChars = useMemo(() => {
    const chars = extractChineseChars(phraseInput);
    const resolved = chars.length > 0 ? chars : [activeChar || '好'];
    selectableCharsRef.current = resolved;
    return resolved;
  }, [phraseInput, activeChar]);

  useEffect(() => {
    if (selectableChars.length > 1) {
      preloadHanziChars(selectableChars);
    }
  }, [selectableChars]);

  const activeCharIndex = useMemo(() => {
    if (
      activeCharPos >= 0 &&
      activeCharPos < selectableChars.length &&
      selectableChars[activeCharPos] === activeChar
    ) {
      return activeCharPos;
    }
    const idx = selectableChars.indexOf(activeChar);
    return idx >= 0 ? idx : 0;
  }, [selectableChars, activeCharPos, activeChar]);

  const activeCharDetail = useMemo(() => getHanziCharDetail(activeChar), [activeChar]);
  const matchedWordEntry = useMemo(() => findVocabularyEntryByHanzi(phraseInput), [phraseInput]);
  const phraseBreakdown = useMemo(
    () => analyzeHanziPhraseBreakdown(phraseInput, matchedWordEntry),
    [phraseInput, matchedWordEntry]
  );
  const sentenceAnalysis = useMemo(
    () => analyzeArbitraryChineseSentence(phraseInput),
    [phraseInput]
  );

  const filteredVocabHanzi = useMemo(() => {
    const q = hanziSearch
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd');
    return allVocabHanzi.filter((item) => {
      if (hanziBandFilter !== 'all') {
        const targetBand = Number(hanziBandFilter);
        if (targetBand === 7) {
          if (item.hsk30Band < 7) return false;
        } else if (item.hsk30Band !== targetBand) {
          return false;
        }
      }
      if (hanziWriteOnly && !item.isHandwriteRequired) return false;
      const isPracticed = Boolean(masteryMap[item.char]);
      const isDue = Boolean(
        masteryMap[item.char]?.nextReviewAt &&
          Number(masteryMap[item.char].nextReviewAt) <= Date.now()
      );
      if (hanziMasteredFilter === 'due' && !isDue) return false;
      if (hanziMasteredFilter === 'practiced' && !isPracticed) return false;
      if (hanziMasteredFilter === 'unpracticed' && isPracticed) return false;
      if (!q) return true;
      return item.char.includes(hanziSearch.trim()) || item.searchHaystack.includes(q);
    });
  }, [allVocabHanzi, hanziSearch, hanziBandFilter, hanziWriteOnly, hanziMasteredFilter, masteryMap]);

  const filteredVocabWords = useMemo(() => {
    const q = vocabSearch.trim().toLowerCase();
    return CHINESE_DICTIONARY_DATABASE.filter((entry) => {
      if (vocabHskFilter !== 'all') {
        if (vocabHskFilter === '7') {
          if ((entry.hsk30Band || entry.hsk) < 7) return false;
        } else if (Number(entry.hsk) !== Number(vocabHskFilter)) {
          return false;
        }
      }
      if (vocabTopicFilter !== 'all') {
        const assignedTheme = vocabMasterDir.entryToThemeMap.get(entry.id);
        if (assignedTheme !== vocabTopicFilter) return false;
      }
      if (!q) return true;
      return (
        String(entry.hanzi || '').includes(vocabSearch.trim()) ||
        String(entry.pinyinNorm || entry.pinyin || '').toLowerCase().includes(q) ||
        String(entry.hanVietNorm || entry.hanViet || '').toLowerCase().includes(q) ||
        String(entry.meaningNorm || entry.meaning || '').toLowerCase().includes(q) ||
        String(entry.enWord || '').toLowerCase().includes(q)
      );
    }).sort(
      (a, b) =>
        (Number(a.hsk30Band) || a.hsk) - (Number(b.hsk30Band) || b.hsk) ||
        a.hsk - b.hsk
    );
  }, [vocabSearch, vocabHskFilter, vocabTopicFilter, vocabMasterDir]);

  const activeVocabQueueIndex = useMemo(() => {
    if (!matchedWordEntry || filteredVocabWords.length === 0) return -1;
    return filteredVocabWords.findIndex((w) => w.id === matchedWordEntry.id);
  }, [filteredVocabWords, matchedWordEntry]);

  const practicedVocabHanziCount = useMemo(() => {
    return allVocabHanzi.filter((item) => Boolean(masteryMap[item.char])).length;
  }, [allVocabHanzi, masteryMap]);

  const matchingRadical = useMemo(() => {
    const exact = ALL_214_KANGXI_RADICALS.find(
      (r) => r.rad === activeChar || (r.variants && r.variants.includes(activeChar))
    );
    if (exact) return exact;
    return ALL_214_KANGXI_RADICALS.find((r) => r.ex && r.ex.includes(activeChar)) || null;
  }, [activeChar]);

  const filteredRadicals = useMemo(() => {
    const q = radSearch.trim().toLowerCase();
    return ALL_214_KANGXI_RADICALS.filter((r) => {
      if (strokeFilter !== 'all' && r.strokes !== Number(strokeFilter)) return false;
      const isPracticed = Boolean(masteryMap[r.rad]);
      if (masteredFilter === 'core' && r.id > 60) return false;
      if (masteredFilter === 'practiced' && !isPracticed) return false;
      if (masteredFilter === 'unpracticed' && isPracticed) return false;
      if (!q) return true;
      return (
        String(r.id) === q ||
        r.rad.includes(q) ||
        (r.variants && r.variants.toLowerCase().includes(q)) ||
        r.pinyin.toLowerCase().includes(q) ||
        r.hv.toLowerCase().includes(q) ||
        r.meaning.toLowerCase().includes(q) ||
        r.ex.toLowerCase().includes(q)
      );
    });
  }, [radSearch, strokeFilter, masteredFilter, masteryMap]);

  const clearFreeCanvas = useCallback(() => {
    const canvas = freeCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    setFreeStrokeHistory([]);
  }, []);

  const redrawFreeStrokes = useCallback((strokesList) => {
    const canvas = freeCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const stroke of strokesList) {
      if (!stroke.pts || stroke.pts.length < 2) continue;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = stroke.color;
      for (let i = 1; i < stroke.pts.length; i++) {
        const p0 = stroke.pts[i - 1];
        const p1 = stroke.pts[i];
        ctx.lineWidth = p1.w || stroke.size || 10;
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();
      }
    }
  }, []);

  const handleUndoFreeStroke = useCallback(() => {
    setFreeStrokeHistory((prev) => {
      const next = prev.slice(0, -1);
      redrawFreeStrokes(next);
      return next;
    });
  }, [redrawFreeStrokes]);

  const handleExportCalligraphyPng = useCallback(() => {
    const srcCanvas = freeCanvasRef.current;
    if (!srcCanvas) return;
    const out = document.createElement('canvas');
    out.width = BOARD_SIZE * 2;
    out.height = BOARD_SIZE * 2;
    const ctx = out.getContext('2d');
    if (!ctx) return;
    ctx.scale(2, 2);
    ctx.fillStyle = '#0b1120';
    ctx.fillRect(0, 0, BOARD_SIZE, BOARD_SIZE);
    // Draw subtle Mi-Grid
    ctx.strokeStyle = 'rgba(248, 113, 113, 0.35)';
    ctx.lineWidth = 1;
    ctx.strokeRect(2, 2, BOARD_SIZE - 4, BOARD_SIZE - 4);
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(BOARD_SIZE / 2, 0);
    ctx.lineTo(BOARD_SIZE / 2, BOARD_SIZE);
    ctx.moveTo(0, BOARD_SIZE / 2);
    ctx.lineTo(BOARD_SIZE, BOARD_SIZE / 2);
    ctx.moveTo(0, 0);
    ctx.lineTo(BOARD_SIZE, BOARD_SIZE);
    ctx.moveTo(BOARD_SIZE, 0);
    ctx.lineTo(0, BOARD_SIZE);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.drawImage(srcCanvas, 0, 0, BOARD_SIZE, BOARD_SIZE);
    const link = document.createElement('a');
    link.download = `hanzi_${activeChar}_calligraphy.png`;
    link.href = out.toDataURL('image/png');
    link.click();
    addToast?.(`💾 Đã lưu ảnh luyện viết chữ "${activeChar}" về máy!`, 'success');
  }, [activeChar, addToast]);

  // Pre-load reliable stroke data for step-by-step diagrams, Vietnamese stroke classification & guided start dots!
  useEffect(() => {
    if (!activeChar) return undefined;
    let cancelled = false;
    setIsLoadingCharData(true);
    setWriterLoadError(false);
    setFocusedStrokeIdx(-1);
    loadHanziStrokeData(activeChar)
      .then((data) => {
        if (cancelled) return;
        setLoadedCharEntry({ char: activeChar, data });
        setCharStrokeCount(data?.strokes?.length || 0);
        setWriterLoadError(false);
        setIsLoadingCharData(false);
      })
      .catch(() => {
        if (cancelled) return;
        setLoadedCharEntry(null);
        setWriterLoadError(true);
        setIsLoadingCharData(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeChar, retryLoadTick]);

  const activeCharData =
    loadedCharEntry && loadedCharEntry.char === activeChar ? loadedCharEntry.data : null;

  // Pre-compute Vietnamese stroke analysis & SVG start-points for EVERY stroke of activeChar
  const strokeBreakdownList = useMemo(
    () => buildStrokeBreakdownList(activeCharData, BOARD_SIZE, BOARD_PADDING),
    [activeCharData]
  );

  // Auto-analyze geometric structure (Left-Right / Top-Bottom / Enclosure / Single), 8-stroke counts & golden rules
  const charStructureAnalysis = useMemo(
    () => analyzeCharacterStructure(activeCharData, strokeBreakdownList, matchingRadical),
    [activeCharData, strokeBreakdownList, matchingRadical]
  );

  // Sync live Hanzi context into Global AI Copilot & run 0-token Super-Intelligence Calligraphy Mentor
  const runSuperAiAnalysis = useCallback(
    async (explicitToast = false) => {
      if (!activeChar) return;
      const reqPayload = {
        char: activeChar,
        sentence: phraseInput || activeChar,
        strokes: strokeBreakdownList.length || charStrokeCount || 6,
        layoutVi: charStructureAnalysis.layoutVi,
        layoutZh: charStructureAnalysis.layoutZh,
        proportionDesc: charStructureAnalysis.proportionDesc,
        radicalLabel: matchingRadical
          ? `${matchingRadical.rad} (${matchingRadical.hv} • ${matchingRadical.meaning})`
          : charStructureAnalysis.radicalLabel,
        meaning: activeCharDetail?.meaning || matchedWordEntry?.meaning || '',
        pinyin: activeCharDetail?.pinyin || matchedWordEntry?.pinyin || '',
        hanViet: activeCharDetail?.hanViet || matchedWordEntry?.hanViet || '',
        strokeNames: strokeBreakdownList.map((s) => s.meta?.nameVi || ''),
        widthPct: charStructureAnalysis.balanceMetrics?.widthPct || 74,
        heightPct: charStructureAnalysis.balanceMetrics?.heightPct || 76
      };
      // Instant optimistic local calculation (0ms), then upgrade silently from Cloudflare Edge SQLite telemetry
      setAiAnalysis(buildLocalHanziAiFallback(reqPayload, masteryMap));
      setAiAnalysisLoading(true);
      try {
        const res = await requestHanziSuperAiAnalysis(reqPayload);
        if (res?.ok) {
          setAiAnalysis(res);
          if (explicitToast) {
            addToastRef.current?.(`🧠 Siêu AI đã phân tích chuyên sâu chữ "${activeChar}" (0 token tiêu tốn)!`, 'success');
          }
        }
      } finally {
        setAiAnalysisLoading(false);
      }
    },
    [
      activeChar,
      phraseInput,
      strokeBreakdownList,
      charStrokeCount,
      charStructureAnalysis,
      matchingRadical,
      activeCharDetail,
      matchedWordEntry,
      masteryMap
    ]
  );

  useEffect(() => {
    if (!activeChar) return;
    setAiLiveContext({
      kind: 'hanzi_writing',
      sourceId: 'chinese_writing_studio',
      title: `Tập Viết Hán Tự "${activeChar}"`,
      char: activeChar,
      sentence: phraseInput,
      strokes: strokeBreakdownList.length || charStrokeCount,
      mistakes: quizMistakes,
      mode: practiceMode,
      structure: charStructureAnalysis.layoutVi,
      pinyin: activeCharDetail?.pinyin || '',
      meaning: activeCharDetail?.meaning || ''
    });
  }, [activeChar, phraseInput, strokeBreakdownList.length, charStrokeCount, quizMistakes, practiceMode, charStructureAnalysis.layoutVi, activeCharDetail]);

  useEffect(() => {
    if (!activeChar) return;
    const t = setTimeout(() => {
      runSuperAiAnalysis(false);
    }, 180);
    return () => clearTimeout(t);
  }, [activeChar, strokeBreakdownList.length]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleExportWorksheetPng = useCallback(() => {
    if (!activeChar) return;
    const W = 1400;
    const H = 960;
    const out = document.createElement('canvas');
    out.width = W;
    out.height = H;
    const ctx = out.getContext('2d');
    if (!ctx) return;

    // Warm cream copybook paper
    ctx.fillStyle = '#fdf8ef';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 3;
    ctx.strokeRect(24, 24, W - 48, H - 48);

    // Header title bar
    ctx.fillStyle = '#1e293b';
    ctx.font = 'bold 58px "KaiTi", "STKaiti", "Noto Serif SC", "Microsoft YaHei", serif';
    ctx.fillText(activeChar, 48, 108);

    const detail = activeCharDetail || {};
    const py = detail.pinyin || matchedWordEntry?.pinyin || '';
    const hv = detail.hanViet || matchedWordEntry?.hanViet || '';
    const viPh = detail.viPhonetic || matchedWordEntry?.viPhonetic || '';
    const meaning = detail.meaning || matchedWordEntry?.meaning || '';
    const bandLabel = detail.hsk30Band >= 7 ? 'HSK 3.0 Bậc 7–9' : `HSK 3.0 Bậc ${detail.hsk30Band || 1}`;

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 26px system-ui, -apple-system, sans-serif';
    ctx.fillText(
      `Pinyin: ${py || '—'}   •   Đọc Việt: ${viPh || '—'}   •   Hán-Việt: ${hv || '—'}`,
      138,
      74
    );
    ctx.fillStyle = '#334155';
    ctx.font = 'bold 20px system-ui, -apple-system, sans-serif';
    ctx.fillText(
      `Nghĩa: ${meaning || 'Hán tự luyện viết'}   |   ${bandLabel}   |   Tổng số nét: ${strokeBreakdownList.length || '?'}   |   Từ ghép: ${phraseInput}`,
      138,
      110
    );

    // Divider
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(48, 134);
    ctx.lineTo(W - 48, 134);
    ctx.stroke();

    // Row 1: Step-by-step Stroke Order Guide (up to 16 boxes per row)
    ctx.fillStyle = '#b45309';
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.fillText('1. THỨ TỰ TỪNG NÉT CHUẨN BÚT THUẬN (Nét 1 → Hết):', 48, 164);

    const stepBox = 64;
    const stepGap = 12;
    const maxPerRow = Math.min(17, Math.floor((W - 96) / (stepBox + stepGap)));
    const stepsToShow = strokeBreakdownList.slice(0, maxPerRow * 2);

    stepsToShow.forEach((st, idx) => {
      const r = Math.floor(idx / maxPerRow);
      const c = idx % maxPerRow;
      const bx = 48 + c * (stepBox + stepGap);
      const by = 178 + r * (stepBox + 14);
      ctx.strokeStyle = '#fca5a5';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(bx, by, stepBox, stepBox);

      // Faint cross grid
      ctx.strokeStyle = 'rgba(248, 113, 113, 0.35)';
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(bx + stepBox / 2, by);
      ctx.lineTo(bx + stepBox / 2, by + stepBox);
      ctx.moveTo(bx, by + stepBox / 2);
      ctx.lineTo(bx + stepBox, by + stepBox / 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw previous + current stroke in box via Path2D
      if (typeof Path2D !== 'undefined' && st.pathD) {
        const t = HanziWriter.getScalingTransform(stepBox, stepBox, 6);
        for (let p = 0; p <= idx; p++) {
          const prevStroke = strokeBreakdownList[p];
          if (!prevStroke?.pathD) continue;
          ctx.save();
          ctx.translate(bx + t.x, by + stepBox - t.y);
          ctx.scale(t.scale, -t.scale);
          ctx.fillStyle = p === idx ? '#dc2626' : '#94a3b8';
          ctx.fill(new Path2D(prevStroke.pathD));
          ctx.restore();
        }
      }
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText(`#${st.num}`, bx + 4, by + 13);
    });

    // Row 2 & 3: Practice Mi-Grid Copybook Cells (2 rows x 7 columns = 14 cells)
    const startPracticeY = stepsToShow.length > maxPerRow ? 355 : 285;
    ctx.fillStyle = '#047857';
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.fillText('2. Ô TẬP VIẾT MẪU (Tô nét mờ ở 3 ô đầu, tự viết độc lập ở các ô sau):', 48, startPracticeY);

    const cols = 7;
    const rows = 2;
    const cellGap = 18;
    const cellSize = Math.floor((W - 96 - cellGap * (cols - 1)) / cols);
    const firstGridY = startPracticeY + 18;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cellIdx = r * cols + c;
        const cx = 48 + c * (cellSize + cellGap);
        const cy = firstGridY + r * (cellSize + 24);

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(cx, cy, cellSize, cellSize);
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2;
        ctx.strokeRect(cx, cy, cellSize, cellSize);

        // Mi-Grid inner lines
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.32)';
        ctx.lineWidth = 1;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(cx + cellSize / 2, cy);
        ctx.lineTo(cx + cellSize / 2, cy + cellSize);
        ctx.moveTo(cx, cy + cellSize / 2);
        ctx.lineTo(cx + cellSize, cy + cellSize / 2);
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + cellSize, cy + cellSize);
        ctx.moveTo(cx + cellSize, cy);
        ctx.lineTo(cx, cy + cellSize);
        ctx.stroke();
        ctx.setLineDash([]);

        // First 4 cells get ghost trace outline (dark sample on box #0, faded trace on #1..3)
        if (cellIdx <= 3) {
          ctx.save();
          ctx.fillStyle = cellIdx === 0 ? 'rgba(15, 23, 42, 0.85)' : 'rgba(148, 163, 184, 0.36)';
          ctx.font = `${Math.round(cellSize * 0.72)}px "KaiTi", "STKaiti", "Noto Serif SC", "Microsoft YaHei", serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(activeChar, cx + cellSize / 2, cy + cellSize / 2 + 4);
          ctx.restore();
        }
      }
    }

    // Footer tip
    ctx.fillStyle = '#475569';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText(
      'Kids Academy Pro • Phiếu Tập Viết Hán Tự Chuẩn Bút Thuận (Có thể in ra giấy A4 hoặc lưu tập viết trên máy bảng)',
      48,
      H - 42
    );

    try {
      const link = document.createElement('a');
      link.download = `phieu_tap_viet_${activeChar}.png`;
      link.href = out.toDataURL('image/png');
      link.click();
      addToast?.(`📄 Đã xuất Phiếu Tập Viết chuẩn "${activeChar}" (.PNG sẵn sàng in A4)!`, 'success');
    } catch {
      addToast?.('⚠️ Không thể xuất ảnh trên trình duyệt này, hãy thử lại sau!', 'warning');
    }
  }, [activeChar, activeCharDetail, matchedWordEntry, phraseInput, strokeBreakdownList, addToast]);

  const handleExportSentenceWorksheetPng = useCallback(() => {
    const seq = selectableChars.slice(0, 10);
    if (seq.length === 0) return;

    const W = 1400;
    const headerH = 190;
    const rowH = 114;
    const footerH = 60;
    const H = headerH + seq.length * rowH + footerH;
    const out = document.createElement('canvas');
    out.width = W;
    out.height = H;
    const ctx = out.getContext('2d');
    if (!ctx) return;

    // Warm cream A4-style copybook sheet
    ctx.fillStyle = '#fdf8ef';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 3;
    ctx.strokeRect(24, 24, W - 48, H - 48);

    // Header
    ctx.fillStyle = '#92400e';
    ctx.font = 'bold 17px system-ui, -apple-system, sans-serif';
    ctx.fillText(
      'PHIẾU LUYỆN VIẾT CÂU & CỤM HÁN TỰ CHUẨN BÚT THUẬN (字帖) • KIDS ACADEMY PRO',
      48,
      58
    );

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 34px "KaiTi", "STKaiti", "Noto Serif SC", "Microsoft YaHei", serif';
    const sentenceDisplay =
      sentenceAnalysis.cleanSentence.length > 26
        ? `${sentenceAnalysis.cleanSentence.slice(0, 26)}…`
        : sentenceAnalysis.cleanSentence || seq.join('');
    ctx.fillText(sentenceDisplay, 48, 100);

    ctx.fillStyle = '#0369a1';
    ctx.font = 'bold 19px system-ui, -apple-system, sans-serif';
    ctx.fillText(
      `Pinyin: ${(sentenceAnalysis.sentencePinyin || '—').slice(0, 95)}`,
      48,
      130
    );

    ctx.fillStyle = '#334155';
    ctx.font = 'bold 17px system-ui, -apple-system, sans-serif';
    ctx.fillText(
      `Nghĩa / Gợi ý: ${(sentenceAnalysis.exactTranslationVi || '—').slice(0, 88)}   |   Cấu trúc: ${sentenceAnalysis.grammarPattern?.formula || 'Chữ nối tiếp'}`,
      48,
      158
    );

    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(48, 176);
    ctx.lineTo(W - 48, 176);
    ctx.stroke();

    const cols = 10;
    const cellSize = 90;
    const cellGap = 12;
    const startGridX = 320;

    seq.forEach((ch, rowIdx) => {
      const y = headerH + rowIdx * rowH;
      const meta = phraseBreakdown[rowIdx] || getHanziCharDetail(ch) || {};

      // Row label block
      ctx.fillStyle = '#fffbeb';
      ctx.fillRect(48, y + 6, 256, cellSize);
      ctx.strokeStyle = '#fcd34d';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(48, y + 6, 256, cellSize);

      ctx.fillStyle = '#78350f';
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.fillText(`#${rowIdx + 1}`, 56, y + 24);

      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 46px "KaiTi", "STKaiti", "Noto Serif SC", "Microsoft YaHei", serif';
      ctx.fillText(ch, 78, y + 68);

      ctx.fillStyle = '#0284c7';
      ctx.font = 'bold 16px system-ui, sans-serif';
      ctx.fillText(meta.pinyin || '—', 142, y + 36);

      ctx.fillStyle = '#be185d';
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.fillText(meta.viPhonetic ? `(${meta.viPhonetic})` : '', 142, y + 57);

      ctx.fillStyle = '#334155';
      ctx.font = '13px system-ui, sans-serif';
      ctx.fillText(String(meta.meaning || '').slice(0, 18), 142, y + 79);

      // 10 Mi-Grid practice boxes per row
      for (let c = 0; c < cols; c++) {
        const cx = startGridX + c * (cellSize + cellGap);
        const cy = y + 6;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(cx, cy, cellSize, cellSize);
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 1.6;
        ctx.strokeRect(cx, cy, cellSize, cellSize);

        ctx.strokeStyle = 'rgba(239, 68, 68, 0.30)';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(cx + cellSize / 2, cy);
        ctx.lineTo(cx + cellSize / 2, cy + cellSize);
        ctx.moveTo(cx, cy + cellSize / 2);
        ctx.lineTo(cx + cellSize, cy + cellSize / 2);
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + cellSize, cy + cellSize);
        ctx.moveTo(cx + cellSize, cy);
        ctx.lineTo(cx, cy + cellSize);
        ctx.stroke();
        ctx.setLineDash([]);

        if (c <= 3) {
          ctx.save();
          ctx.fillStyle = c === 0 ? 'rgba(15, 23, 42, 0.90)' : 'rgba(148, 163, 184, 0.38)';
          ctx.font = '62px "KaiTi", "STKaiti", "Noto Serif SC", "Microsoft YaHei", serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(ch, cx + cellSize / 2, cy + cellSize / 2 + 3);
          ctx.restore();
        }
      }
    });

    ctx.fillStyle = '#475569';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillText(
      `Ghi chú: Hiểu cấu trúc & nghĩa trước khi đặt bút • Tô 3 ô mẫu nét mờ rồi tự viết đều tay ở 6 ô trống còn lại (${selectableChars.length > 10 ? `hiển thị 10/${selectableChars.length} chữ đầu` : `${seq.length} chữ trong câu`}).`,
      48,
      H - 34
    );

    try {
      const link = document.createElement('a');
      link.download = `phieu_luyen_viet_cau_${seq.slice(0, 6).join('')}.png`;
      link.href = out.toDataURL('image/png');
      link.click();
      addToast?.(`📜 Đã xuất Phiếu Tập Viết Cả Câu (${seq.length} chữ) chuẩn A4 (.PNG)!`, 'success');
    } catch {
      addToast?.('⚠️ Không thể xuất ảnh trên trình duyệt này, hãy thử lại sau!', 'warning');
    }
  }, [selectableChars, sentenceAnalysis, phraseBreakdown, addToast]);

  const isInteractiveQuizMode =
    practiceMode === 'quiz' || practiceMode === 'guided' || practiceMode === 'blind';

  const autoAdvanceRef = useRef(autoAdvance);
  autoAdvanceRef.current = autoAdvance;

  // Mount HanziWriter synchronously once activeCharData is ready (eliminates StrictMode/async race!)
  useEffect(() => {
    if (typeof window === 'undefined' || !writerHostRef.current) return undefined;
    const target = writerHostRef.current;

    if (studioSleeping || practiceMode === 'free' || writerLoadError) {
      target.innerHTML = '';
      writerInstanceRef.current = null;
      return undefined;
    }

    if (!activeCharData) {
      target.innerHTML = '';
      writerInstanceRef.current = null;
      return undefined;
    }

    markSubsystemActive('hanzi_writing_studio', 4.5);
    target.innerHTML = '';
    setQuizMistakes(0);
    setQuizProgress(0);
    setQuizCompleted(false);

    let cancelled = false;
    let autoAdvanceTimer = null;
    let mistakesLocal = 0;
    sessionStartAtRef.current = Date.now();
    mistakeStrokeIndicesRef.current = [];
    setLastSessionScore(null);

    try {
      const effectiveOutline = practiceMode === 'blind' ? false : showOutline;
      const strokeTotal = activeCharData.strokes?.length || 0;
      const writer = HanziWriter.create(target, activeChar, {
        width: BOARD_SIZE,
        height: BOARD_SIZE,
        padding: BOARD_PADDING,
        renderer: 'svg',
        charDataLoader: (_ch, onComplete) => onComplete(activeCharData),
        showOutline: effectiveOutline,
        showCharacter: practiceMode === 'animate',
        strokeAnimationSpeed: speed,
        delayBetweenStrokes: Math.round(300 / speed),
        delayBetweenLoops: 1200,
        strokeColor: '#38bdf8',
        radicalColor: '#f43f5e',
        outlineColor: practiceMode === 'guided' ? 'rgba(251, 191, 36, 0.44)' : 'rgba(148, 163, 184, 0.38)',
        drawingColor: '#fbbf24',
        drawingWidth: 13,
        highlightColor: '#34d399',
        leniency: 1.38,
        showHintAfterMisses: practiceMode === 'guided' ? 1 : 2,
        highlightOnComplete: true,
        onLoadCharDataError: () => {
          if (cancelled) return;
          setWriterLoadError(true);
        }
      });

      ensureResponsiveHanziSvg(target, BOARD_SIZE);
      writerInstanceRef.current = writer;

      if (practiceMode === 'animate') {
        if (loopAnimate) writer.loopCharacterAnimation();
        else writer.animateCharacter();
      } else if (isInteractiveQuizMode) {
        writer.quiz({
          onMistake: (strokeData) => {
            if (cancelled) return;
            mistakesLocal += 1;
            const sIdx = Number(strokeData?.strokeNum);
            if (Number.isFinite(sIdx) && sIdx >= 0) {
              mistakeStrokeIndicesRef.current.push(sIdx);
            }
            setQuizMistakes(mistakesLocal);
            playMismatchSound();
          },
          onCorrectStroke: (strokeData) => {
            if (cancelled) return;
            setFocusedStrokeIdx(-1);
            const total = strokeData.strokesRemaining + strokeData.strokeNum + 1;
            setCharStrokeCount(total);
            setQuizProgress(strokeData.strokeNum + 1);
            playClickSound();
          },
          onComplete: (summaryData) => {
            if (cancelled) return;
            const totalMistakes = summaryData?.totalMistakes ?? mistakesLocal;
            const durationMs = Math.max(800, Date.now() - (sessionStartAtRef.current || Date.now()));
            const mistakeIndices = [...mistakeStrokeIndicesRef.current];
            const finalStrokes = strokeTotal || quizProgress + 1;
            setQuizCompleted(true);
            playMatchSound();
            const updatedMap = recordWritingMastery(activeChar, finalStrokes, totalMistakes, practiceMode, {
              mistakeIndices
            });
            setMasteryMap(updatedMap);
            const localScore = updatedMap[activeChar]?.lastScore || 90;
            setLastSessionScore(localScore);
            setCloudProfile((prev) => ({
              ...buildLocalHanziProfileSnapshot(updatedMap),
              source: prev.source,
              recentSessions: prev.recentSessions
            }));
            // Sync stroke-by-stroke telemetry & SM-2 schedule to Cloudflare DO SQLite
            syncHanziPracticeSession({
              char: activeChar,
              targetText: phraseInputRef.current || activeChar,
              mode: practiceMode,
              strokes: finalStrokes,
              mistakes: totalMistakes,
              durationMs,
              mistakeIndices
            }).then((cloudRes) => {
              if (!cancelled && cloudRes?.ok) {
                const cloudScore = Number(cloudRes?.score ?? cloudRes?.data?.score);
                if (Number.isFinite(cloudScore) && cloudScore >= 0) {
                  setLastSessionScore(Math.round(cloudScore));
                }
                setCloudProfile((prev) => ({
                  ...prev,
                  source: 'cloudflare-sql',
                  summary: cloudRes.summary || prev.summary,
                  dueQueue: cloudRes.dueQueue || prev.dueQueue,
                  weakestChars: cloudRes.weakestChars || prev.weakestChars,
                  recentSessions: cloudRes.recentSessions || prev.recentSessions,
                  recommendedDrills: cloudRes.recommendedDrills || prev.recommendedDrills
                }));
              }
            });
            const bonus = practiceMode === 'blind' ? 5 : totalMistakes === 0 ? 4 : 2;
            awardLearningStars(bonus, 'chinese_writing', `Viết đúng thứ tự nét chữ "${activeChar}"`);
            addToastRef.current?.(
              totalMistakes === 0
                ? `🌟 Hoàn hảo tuyệt đối chữ "${activeChar}" (${localScore}/100)! +${bonus} ⭐`
                : `✍️ Hoàn thành viết chữ "${activeChar}" (${localScore}/100 • ${totalMistakes} lần chỉnh nét)! +${bonus} ⭐`,
              'success'
            );
            const currentChars = selectableCharsRef.current;
            const curPos = Math.min(
              Math.max(0, activeCharPosRef.current),
              Math.max(0, currentChars.length - 1)
            );
            if (autoAdvanceRef.current && currentChars.length > 1) {
              if (curPos < currentChars.length - 1) {
                const nextPos = curPos + 1;
                const nextCh = currentChars[nextPos];
                autoAdvanceTimer = scheduleAfterSpeech(
                  () => {
                    if (!cancelled) {
                      setWriterLoadError(false);
                      setActiveCharPos(nextPos);
                      setActiveChar(nextCh);
                      speakChineseWord(nextCh, '', { slow: false, zhMode: 'natural', delayMs: 0 });
                    }
                  },
                  { minDelayMs: 850, settleMs: 360 }
                );
              } else if (curPos === currentChars.length - 1) {
                addToastRef.current?.(
                  `🏆 Tuyệt vời! Hoàn thành viết cả chuỗi "${phraseInputRef.current}" (${currentChars.length}/${currentChars.length} chữ)!`,
                  'success'
                );
              }
            }
          }
        });
      }
    } catch {
      setWriterLoadError(true);
    }

    return () => {
      cancelled = true;
      if (autoAdvanceTimer) {
        if (typeof autoAdvanceTimer === 'function') autoAdvanceTimer();
        else clearTimeout(autoAdvanceTimer);
      }
      try {
        writerInstanceRef.current?.cancelQuiz?.();
      } catch {}
      writerInstanceRef.current = null;
      target.innerHTML = '';
    };
  }, [
    activeChar,
    activeCharPos,
    activeCharData,
    practiceMode,
    isInteractiveQuizMode,
    speed,
    loopAnimate,
    writerLoadError,
    studioSleeping,
    replayTick
  ]);

  // Toggle outline visibility smoothly WITHOUT resetting in-progress writing strokes!
  useEffect(() => {
    const writer = writerInstanceRef.current;
    if (!writer || practiceMode === 'free' || writerLoadError) return;
    try {
      if (practiceMode === 'blind' || !showOutline) {
        writer.hideOutline?.();
      } else {
        writer.showOutline?.();
      }
    } catch {}
  }, [showOutline, practiceMode, writerLoadError]);

  const handleSelectCharacter = useCallback((char, fullWord = null, posIndex = null) => {
    playClickSound();
    wakeSubsystem('hanzi_writing_studio');
    setStudioSleeping(false);
    setWriterLoadError(false);
    if (practiceModeRef.current !== 'blind') setShowOutline(true);
    if (fullWord !== null && fullWord !== undefined) {
      setPhraseInput(fullWord);
      const nextChars = extractChineseChars(fullWord);
      const targetPos =
        typeof posIndex === 'number' && posIndex >= 0 && posIndex < nextChars.length
          ? posIndex
          : Math.max(0, nextChars.indexOf(char));
      setActiveCharPos(targetPos);
      setActiveChar(nextChars[targetPos] || char);
    } else {
      const currentChars = selectableCharsRef.current;
      const targetPos =
        typeof posIndex === 'number' && posIndex >= 0 && posIndex < currentChars.length
          ? posIndex
          : Math.max(0, currentChars.indexOf(char));
      setActiveCharPos(targetPos);
      setActiveChar(char);
    }
    clearFreeCanvas();
    speakChineseWord(char, '', { slow: true, zhMode: 'natural', delayMs: 0 });
    recordUserAction('select_hanzi', `Chọn luyện viết chữ "${char}"`, { char });
  }, [clearFreeCanvas]);

  const handleSelectCharPos = useCallback((posIndex) => {
    const currentChars = selectableCharsRef.current;
    if (posIndex < 0 || posIndex >= currentChars.length) return;
    handleSelectCharacter(currentChars[posIndex], null, posIndex);
  }, [handleSelectCharacter]);

  const handleStepVocabQueue = useCallback((delta) => {
    if (filteredVocabWords.length === 0) return;
    const baseIdx = activeVocabQueueIndex >= 0 ? activeVocabQueueIndex : 0;
    const nextIdx = Math.max(0, Math.min(filteredVocabWords.length - 1, baseIdx + delta));
    const entry = filteredVocabWords[nextIdx];
    if (!entry) return;
    const chars = extractChineseChars(entry.hanzi);
    handleSelectCharacter(chars[0] || '好', entry.hanzi);
    speakChineseWord(entry.hanzi, entry.meaning, { slow: false, bilingual: false });
  }, [filteredVocabWords, activeVocabQueueIndex, handleSelectCharacter]);

  const handleHintNextStroke = () => {
    if (!writerInstanceRef.current || writerLoadError) return;
    playClickSound();
    const targetIdx = Math.min(Math.max(0, quizProgress), Math.max(0, charStrokeCount - 1));
    setFocusedStrokeIdx(targetIdx);
    try {
      writerInstanceRef.current.highlightStroke?.(targetIdx);
    } catch {}
  };

  const handleAnimateSingleStroke = (idx) => {
    setFocusedStrokeIdx(idx);
    playClickSound();
    if (!writerInstanceRef.current || writerLoadError || practiceMode === 'free') return;
    try {
      if (practiceMode === 'animate') {
        writerInstanceRef.current.animateStroke?.(idx);
      } else {
        writerInstanceRef.current.highlightStroke?.(idx);
      }
    } catch {}
  };

  const handleReplay = () => {
    setFocusedStrokeIdx(-1);
    clearFreeCanvas();
    if (practiceMode === 'free') {
      setWriterLoadError(false);
      setPracticeMode('animate');
      return;
    }
    if (writerLoadError || !activeCharData) {
      setWriterLoadError(false);
      setRetryLoadTick((n) => n + 1);
      return;
    }
    setReplayTick((n) => n + 1);
  };

  // Velocity-Sensitive Calligraphy Brush Canvas Handlers (Mouse + Touch + Undo History)
  const getCanvasPos = (e) => {
    const canvas = freeCanvasRef.current;
    if (!canvas) return { x: 0, y: 0, t: Date.now() };
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height,
      t: Date.now()
    };
  };

  const handleDrawStart = (e) => {
    const canvas = freeCanvasRef.current;
    if (!canvas) return;
    if (e.cancelable) e.preventDefault();
    drawingRef.current = true;
    const pos = getCanvasPos(e);
    const firstPt = { x: pos.x, y: pos.y, w: brushSize, t: pos.t };
    lastDrawPtRef.current = firstPt;
    activeStrokePtsRef.current = [firstPt];
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = brushColor;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, brushSize / 2, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const handleDrawMove = (e) => {
    if (!drawingRef.current || !freeCanvasRef.current) return;
    if (e.cancelable) e.preventDefault();
    const ctx = freeCanvasRef.current.getContext('2d');
    const pos = getCanvasPos(e);
    const prev = lastDrawPtRef.current;
    if (!ctx || !prev) return;
    const dist = Math.hypot(pos.x - prev.x, pos.y - prev.y);
    const dt = Math.max(1, pos.t - prev.t);
    const velocity = dist / dt;
    // Calligraphy effect: slower press = thicker ink, rapid flick = elegant tapered stroke!
    const targetW = Math.max(brushSize * 0.42, Math.min(brushSize * 1.28, brushSize * (1.15 - velocity * 0.42)));
    const smoothW = prev.w * 0.65 + targetW * 0.35;
    const nextPt = { x: pos.x, y: pos.y, w: smoothW, t: pos.t };

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = brushColor;
    ctx.lineWidth = smoothW;
    ctx.beginPath();
    ctx.moveTo(prev.x, prev.y);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();

    lastDrawPtRef.current = nextPt;
    activeStrokePtsRef.current.push(nextPt);
  };

  const handleDrawEnd = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    if (activeStrokePtsRef.current.length > 0) {
      const committed = {
        color: brushColor,
        size: brushSize,
        pts: [...activeStrokePtsRef.current]
      };
      setFreeStrokeHistory((prev) => [...prev.slice(-40), committed]);
    }
    activeStrokePtsRef.current = [];
    lastDrawPtRef.current = null;
  };

  const practicedRadicalsCount = useMemo(() => {
    return ALL_214_KANGXI_RADICALS.filter((r) => Boolean(masteryMap[r.rad])).length;
  }, [masteryMap]);

  const handleToggleAllStudioSections = useCallback(() => {
    const nextFolded = !studioAllFolded;
    setStudioAllFolded(nextFolded);
    broadcastBulkFold('hanzi_studio', nextFolded);
  }, [studioAllFolded]);

  const handleLaunchDrill = useCallback(
    (drill) => {
      if (!drill?.targetText) return;
      const chars = extractChineseChars(drill.targetText);
      const first = chars[0] || '好';
      setPracticeMode(drill.mode || 'guided');
      setSectionFolded('hanzi_stage', false);
      handleSelectCharacter(first, drill.targetText, 0);
      addToast?.(`${drill.emoji || '🚀'} Đã nạp bài tập AI "${drill.title}" (${chars.length} chữ)!`, 'success');
      requestAnimationFrame(() => {
        boardStageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    },
    [handleSelectCharacter, addToast]
  );

  const rankBadge = cloudProfile?.summary?.rank || { tier: 'B', label: 'Tân Bút Khai Mực', emoji: '🖌️' };
  const activeCharMastery = masteryMap[activeChar] || null;
  const localAiFallback = buildLocalHanziAiFallback({ char: activeChar, sentence: phraseInput, strokes: charStrokeCount || 6 }, masteryMap);
  const currentAi = aiAnalysis && Number.isFinite(Number(aiAnalysis.readinessScore))
    ? aiAnalysis
    : { ...localAiFallback, ...(aiAnalysis || {}), readinessScore: Number.isFinite(Number(aiAnalysis?.readinessScore)) ? Number(aiAnalysis.readinessScore) : localAiFallback.readinessScore };

  return (
    <div className="w-full mx-auto space-y-4 animate-fadeIn">
      {/* 1. SUPER-PRO EXECUTIVE HEADER (100% EVEN 4 KPIs + 4 ACTION BUTTONS) */}
      <section className="rounded-[28px] border border-amber-400/30 bg-gradient-to-br from-[#131836] via-[#0e1329] to-[#20132b] p-4 sm:p-6 shadow-2xl space-y-4">
        <div className="flex flex-col items-center text-center gap-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/35 text-amber-300 text-[10.5px] sm:text-[11px] font-black uppercase tracking-wider">
            <PenTool className="w-3.5 h-3.5 shrink-0" />
            <span>Studio Tập Viết Siêu Trí Tuệ • {hanziStats.totalUniqueChars.toLocaleString('en-US')} Hán Tự HSK 1–9 &amp; 214 Bộ Thủ</span>
          </div>
          <h2 className="text-lg sm:text-2xl font-black text-white font-heading leading-tight">
            ✍️ Tập Viết Hán Tự Chuẩn Thư Pháp • AI Chấm Nét &amp; Ôn Tập SM-2 Đám Mây
          </h2>
          <p className="fold-hide-in-compact text-xs sm:text-sm text-slate-300 max-w-4xl">
            Phân tích kết cấu Ô Mễ tự động • Lưu tiến độ từng nét trên <strong className="text-cyan-300">Cloudflare SQLite</strong> • Mọi khu vực đều <strong className="text-amber-300">gấp gọn 1 chạm</strong> &amp; chia đều số chẵn tuyệt đối.
          </p>
        </div>

        {/* EXACT 4 EVEN KPI TELEMETRY CARDS (2x2 mobile / 4x1 desktop) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          <div className="rounded-2xl bg-slate-950/85 border border-amber-400/30 p-3 text-center space-y-0.5">
            <div className="text-[10px] font-bold text-slate-400 uppercase">Hán Tự Đã Luyện</div>
            <div className="text-lg sm:text-xl font-black text-amber-300 font-mono-code">
              {practicedVocabHanziCount} / {hanziStats.totalUniqueChars.toLocaleString('en-US')}
            </div>
            <div className="text-[10px] text-slate-300 truncate">{hanziStats.handwriteCount} chữ chuẩn viết tay</div>
          </div>

          <div className="rounded-2xl bg-slate-950/85 border border-cyan-400/30 p-3 text-center space-y-0.5">
            <div className="text-[10px] font-bold text-slate-400 uppercase">Điểm &amp; Hạng Thư Pháp</div>
            <div className="text-lg sm:text-xl font-black text-cyan-300 font-mono-code">
              {cloudProfile?.summary?.avgScore || 0}/100
            </div>
            <div className="text-[10px] font-bold text-emerald-300 truncate">
              {rankBadge.emoji} {rankBadge.label}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setLibraryTab('ai_sm2');
              setSectionFolded('hanzi_library', false);
            }}
            className="rounded-2xl bg-slate-950/85 hover:bg-fuchsia-950/40 border border-fuchsia-400/35 p-3 text-center space-y-0.5 cursor-pointer transition"
          >
            <div className="text-[10px] font-bold text-slate-400 uppercase">Cần Ôn SM-2 Ngay</div>
            <div className="text-lg sm:text-xl font-black text-fuchsia-300 font-mono-code">
              {cloudProfile?.summary?.dueReviewCount || 0} chữ
            </div>
            <div className="text-[10px] text-fuchsia-200 font-bold truncate">Chạm mở lịch SM-2 →</div>
          </button>

          <div className="rounded-2xl bg-slate-950/85 border border-emerald-400/30 p-3 text-center space-y-0.5">
            <div className="text-[10px] font-bold text-slate-400 uppercase">Bộ Thủ Khang Hy</div>
            <div className="text-lg sm:text-xl font-black text-emerald-300 font-mono-code">
              {practicedRadicalsCount} / 214
            </div>
            <div className="text-[10px] text-slate-300 truncate">
              {cloudProfile?.source === 'cloudflare-sql' ? '☁️ Đồng bộ Cloud <1s' : '💾 Lưu cục bộ an toàn'}
            </div>
          </div>
        </div>

        {/* EXACT 4 EVEN MASTER STUDIO CONTROLS (2x2 mobile / 4x1 desktop — ZERO ELLIPSIS ON PHONES!) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          <button
            type="button"
            onClick={() => {
              const nextOpen = !showRulesPanel;
              setShowRulesPanel(nextOpen);
              setSectionFolded('hanzi_rules', !nextOpen);
            }}
            className="w-full px-2.5 sm:px-3 py-2.5 rounded-2xl text-xs font-black border bg-indigo-500/20 hover:bg-indigo-500/35 border-indigo-400/45 text-indigo-100 cursor-pointer transition flex items-center justify-center gap-1.5"
          >
            <BookOpen className="w-3.5 h-3.5 shrink-0" />
            <span className="sm:hidden truncate">8 Quy Tắc</span>
            <span className="hidden sm:inline truncate">8 Quy Tắc Bút Thuận</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSectionFolded('hanzi_ai_mentor', false);
              runSuperAiAnalysis(true);
            }}
            className="w-full px-2.5 sm:px-3 py-2.5 rounded-2xl bg-gradient-to-r from-fuchsia-600/35 to-cyan-600/35 hover:from-fuchsia-500/50 hover:to-cyan-500/50 border border-fuchsia-400/50 text-white text-xs font-black cursor-pointer transition flex items-center justify-center gap-1.5"
          >
            <Brain className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span className="sm:hidden truncate">Siêu AI "{activeChar}"</span>
            <span className="hidden sm:inline truncate">Siêu AI Phân Tích "{activeChar}"</span>
          </button>

          <button
            type="button"
            onClick={handleToggleAllStudioSections}
            className="w-full px-2.5 sm:px-3 py-2.5 rounded-2xl bg-slate-950/90 hover:bg-amber-500/20 border border-amber-400/40 text-amber-200 text-xs font-black cursor-pointer transition flex items-center justify-center gap-1.5"
          >
            {studioAllFolded ? (
              <ChevronsUpDown className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <ChevronsDownUp className="w-3.5 h-3.5 shrink-0" />
            )}
            <span className="sm:hidden truncate">{studioAllFolded ? 'Mở Rộng Hết' : 'Gấp Gọn Hết'}</span>
            <span className="hidden sm:inline truncate">{studioAllFolded ? 'Mở Rộng Toàn Studio' : 'Gấp Gọn Toàn Studio'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playClickSound();
              openStudyClockStudio({ subjectId: 'writing', tab: 'clock' });
            }}
            className="w-full px-2.5 sm:px-3 py-2.5 rounded-2xl bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/45 text-cyan-100 text-xs font-black cursor-pointer transition flex items-center justify-center gap-1.5"
          >
            <Clock className="w-3.5 h-3.5 shrink-0" />
            <span className="sm:hidden truncate">Đồng Hồ 3D</span>
            <span className="hidden sm:inline truncate">Đồng Hồ Tập Viết 3D</span>
          </button>
        </div>
      </section>

      {/* FOLDABLE 1: 8 GOLDEN STROKE-ORDER RULES (2x4 EVEN) + 8 BASIC STROKES (2x4 / 8x1 EVEN) */}
      <FoldableSection
        id="hanzi_rules"
        scope="hanzi_studio"
        title="8 Quy Tắc Vàng Bút Thuận (笔顺八法) & 8 Nét Cơ Bản (永字八法)"
        subtitle="Nắm chắc 8 nguyên lý vàng và 8 nét thư pháp gốc giúp viết đúng mọi chữ Hán ngay từ lần đầu"
        icon="📐"
        badge="8 Quy Tắc • 8 Nét"
        accent="indigo"
        defaultOpen={false}
        summaryChips={['8 Quy Tắc Vàng Chẵn', '8 Nét 永字八法', 'Bấm chữ mẫu để viết ngay']}
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <h4 className="text-xs sm:text-sm font-black text-indigo-300">
              📐 8 Quy Tắc Vàng Bút Thuận Chữ Hán (2×4 Cân Đối)
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {STROKE_ORDER_RULES.map((rule) => (
                <div
                  key={rule.id}
                  className="rounded-2xl bg-slate-950/90 border border-white/10 p-3 flex flex-col justify-between gap-2"
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-black text-amber-300">
                        {rule.id}. {rule.vi}
                      </span>
                      <span className="text-[11px] font-bold text-rose-300 shrink-0">{rule.zh}</span>
                    </div>
                    <div className="text-[11px] text-slate-300 leading-snug">{rule.tip}</div>
                  </div>
                  <div className="flex flex-wrap gap-1 pt-1 border-t border-white/5">
                    {rule.ex.split(',').map((c) => c.trim()).map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => handleSelectCharacter(c, c)}
                        className="px-2 py-0.5 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/40 text-white text-xs font-black cursor-pointer border border-indigo-400/30"
                      >
                        {c} ✍️
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="text-xs sm:text-sm font-black text-cyan-300">
              🖌️ 8 Nét Cơ Bản Cấu Tạo Nên Mọi Chữ Hán (永字八法)
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
              {BASIC_STROKES.map((st) => (
                <div
                  key={st.name}
                  className="rounded-2xl bg-slate-950/85 border border-white/10 p-2.5 text-center space-y-1"
                >
                  <div className="text-2xl font-black text-amber-300">{st.symbol}</div>
                  <div className="text-[11px] font-black text-white">{st.name}</div>
                  <div className="text-[10px] text-slate-400 leading-tight">{st.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </FoldableSection>

      {/* FOLDABLE 2: SMART ARBITRARY HANZI & SENTENCE COMPOSER + GRAMMAR ANALYZER */}
      <FoldableSection
        id="hanzi_composer"
        scope="hanzi_studio"
        title="Trình Soạn Bất Kỳ Hán Tự, Từ Ghép & Câu Hoàn Chỉnh"
        subtitle="Gõ bất kỳ chữ hoặc câu tiếng Trung nào để tách từ, phân tích ngữ pháp, nghe đọc bản ngữ và luyện viết tuần tự"
        icon="✍️"
        badge={`${selectableChars.length} Chữ • ${sentenceAnalysis.wordCount} Từ`}
        accent="amber"
        defaultOpen={true}
        summaryChips={[
          `Đang chọn: "${phraseInput || activeChar}"`,
          `Chữ #${activeCharIndex + 1}/${selectableChars.length}: ${activeChar}`,
          sentenceAnalysis.grammarPattern?.title || 'Chuẩn Hán Ngữ'
        ]}
      >
        <div className="space-y-4">
          {/* Input Row + EXACT 4 EVEN Action Buttons */}
          <div className="space-y-2.5">
            <div className="relative flex-1 flex items-center">
              <PenTool className="w-4 h-4 text-amber-400 absolute left-3.5 pointer-events-none" />
              <input
                type="text"
                value={phraseInput}
                onChange={(e) => {
                  const val = e.target.value;
                  setPhraseInput(val);
                  const chars = extractChineseChars(val);
                  if (chars.length > 0) {
                    const curPos = activeCharPosRef.current;
                    if (curPos >= chars.length || chars[curPos] !== activeChar) {
                      const fallbackPos = 0;
                      setActiveCharPos(fallbackPos);
                      setActiveChar(chars[fallbackPos]);
                      setWriterLoadError(false);
                    }
                  }
                }}
                placeholder="Nhập BẤT KỲ Hán tự, từ ghép, thành ngữ hoặc CẢ CÂU tiếng Trung (VD: 我每天学习汉字，天天进步！)..."
                className="w-full pl-10 pr-16 py-2.5 rounded-2xl bg-slate-950 border border-amber-400/35 text-sm sm:text-base text-white font-bold placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
              />
              {phraseInput && (
                <button
                  type="button"
                  onClick={() => setPhraseInput('')}
                  className="absolute right-2.5 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[10px] font-black text-slate-200 cursor-pointer"
                  title="Xóa ô nhập để gõ câu mới"
                >
                  Xóa
                </button>
              )}
            </div>

            {/* EXACT 4 EVEN SENTENCE ACTION BUTTONS (2x2 mobile / 4x1 desktop) */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() =>
                  speakChineseWord(sentenceAnalysis.cleanSentence || activeChar, '', {
                    slow: false,
                    zhMode: 'natural',
                    delayMs: 0
                  })
                }
                className="w-full px-3 py-2 rounded-2xl bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/45 text-cyan-200 font-black text-xs cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Volume2 className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{selectableChars.length >= 2 ? 'Đọc Cả Câu 1x' : 'Đọc Chữ 1x'}</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  speakChineseWord(sentenceAnalysis.cleanSentence || activeChar, '', {
                    slow: true,
                    zhMode: 'natural',
                    delayMs: 0
                  })
                }
                className="w-full px-3 py-2 rounded-2xl bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/45 text-amber-200 font-black text-xs cursor-pointer flex items-center justify-center gap-1.5"
              >
                <span>🐢</span>
                <span className="truncate">Đọc Chậm 0.65x</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const prompt =
                    selectableChars.length >= 2
                      ? `Hãy phân tích ngữ pháp, nghĩa, pinyin và cách luyện viết đẹp cả câu tiếng Trung "${sentenceAnalysis.cleanSentence || phraseInput}" (tách từng từ, cấu trúc câu, lưu ý khoảng cách & tỷ lệ chữ khi viết câu hoàn chỉnh).`
                      : `Hãy chiết tự siêu chi tiết chữ Hán "${activeChar}" (bộ thủ, ý nghĩa từng thành phần, quy tắc bút thuận, mẹo nhớ 5 giây và 3 từ ghép HSK).`;
                  if (onAskAiForChar) {
                    onAskAiForChar(prompt);
                  } else {
                    openAiCopilot({ mode: 'hanzi_decompose', view: 'chat', prompt, autoSend: true });
                  }
                }}
                className="child-lock-hide w-full px-3 py-2 rounded-2xl bg-fuchsia-500/20 hover:bg-fuchsia-500/35 border border-fuchsia-400/45 text-fuchsia-100 font-black text-xs cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <span className="truncate">{selectableChars.length >= 2 ? 'AI Giải Thích Câu' : `AI Chiết Tự "${activeChar}"`}</span>
              </button>

              <button
                type="button"
                onClick={selectableChars.length >= 2 ? handleExportSentenceWorksheetPng : handleExportWorksheetPng}
                className="w-full px-3 py-2 rounded-2xl bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/45 text-emerald-200 font-black text-xs cursor-pointer flex items-center justify-center gap-1.5"
                title="Tải phiếu luyện viết chuẩn A4 (.PNG)"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{selectableChars.length >= 2 ? 'Phiếu Viết Câu A4' : 'Phiếu Viết Chữ A4'}</span>
              </button>
            </div>
          </div>

          {/* EXACT 8 EVEN PRESET ARTISTIC SENTENCES & IDIOMS (2x4 tablet / 4x2 desktop) */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-black text-amber-300/90 uppercase tracking-wider">
              ✨ 8 Mẫu Câu &amp; Cổ Thi Chuẩn Bút Thuận (Chọn 1 chạm):
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              {SENTENCE_WRITING_PRESETS.map((preset) => {
                const isSelected = phraseInput.trim() === preset.zh;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      const chars = extractChineseChars(preset.zh);
                      handleSelectCharacter(chars[0] || '好', preset.zh, 0);
                      speakChineseWord(preset.zh, '', { slow: false, zhMode: 'natural', delayMs: 0 });
                    }}
                    title={`${preset.zh} — ${preset.viHint}`}
                    className={`w-full px-2.5 py-2 rounded-xl text-[11px] font-bold border cursor-pointer transition-colors text-left flex flex-col justify-between gap-0.5 ${
                      isSelected
                        ? 'bg-gradient-to-r from-amber-500/30 to-rose-500/30 border-amber-400 text-amber-100 shadow'
                        : 'bg-slate-950/85 border-white/10 text-slate-300 hover:border-amber-400/45 hover:text-white'
                    }`}
                  >
                    <span className="text-[10px] text-amber-300 font-black truncate">{preset.tag}</span>
                    <span className="text-xs font-black text-white truncate">{preset.zh}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Auto-Analyzed Sentence Blueprint (Shows whenever user types >= 2 Chinese characters) */}
          {selectableChars.length >= 2 && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-3.5 items-stretch pt-1">
              {/* Segmented Word-by-Word Cards + Translation */}
              <div className="xl:col-span-7 rounded-2xl bg-slate-900/85 border border-cyan-400/25 p-3.5 flex flex-col justify-between space-y-3">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-black text-cyan-300 uppercase tracking-wider">
                      🔍 Phân Tích Câu &amp; Tách Từ Tự Động ({sentenceAnalysis.wordCount} từ • {sentenceAnalysis.totalChars} Hán tự)
                    </span>
                    {sentenceAnalysis.exactTranslationVi && (
                      <span className="px-2.5 py-0.5 rounded-lg bg-emerald-500/15 border border-emerald-400/35 text-emerald-200 text-[11px] font-black">
                        💡 Nghĩa: {sentenceAnalysis.exactTranslationVi}
                      </span>
                    )}
                  </div>

                  <div className="rounded-xl bg-slate-950/90 border border-white/10 px-3 py-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                    <span className="font-mono-code font-bold text-cyan-300">
                      {sentenceAnalysis.sentencePinyin || '—'}
                    </span>
                    {sentenceAnalysis.sentenceViPhonetic && (
                      <span className="text-pink-300 font-semibold">
                        🗣️ Đọc Việt: {sentenceAnalysis.sentenceViPhonetic}
                      </span>
                    )}
                  </div>
                </div>

                {/* Clickable Word-by-Word Cards (Even 2/4 Uniform Grid — ZERO ragged rows!) */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
                  {sentenceAnalysis.segments.filter((seg) => !seg.isPunct).map((seg) => {
                    const segEnd = seg.startCharIndex + Math.max(1, seg.chars.length) - 1;
                    const isSegActive =
                      activeCharIndex >= seg.startCharIndex && activeCharIndex <= segEnd;
                    return (
                      <button
                        key={seg.id}
                        type="button"
                        onClick={() => {
                          handleSelectCharPos(seg.startCharIndex);
                          speakChineseWord(seg.surface, '', { slow: true, zhMode: 'natural', delayMs: 0 });
                        }}
                        title={`${seg.surface} (${seg.pinyin || '?'}) • ${seg.fullMeaning || seg.meaning || ''}`}
                        className={`w-full h-full px-2.5 py-2 rounded-xl border text-left cursor-pointer transition-colors flex flex-col justify-between ${
                          isSegActive
                            ? 'bg-amber-500/20 border-amber-400 ring-1 ring-amber-400/50'
                            : 'bg-slate-950/90 border-white/10 hover:border-cyan-400/50'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1.5 w-full mb-1">
                          <span className={`px-1.5 py-0.5 rounded text-[9px] font-black border truncate ${seg.grammarRole.cls}`}>
                            {seg.grammarRole.label}
                          </span>
                          {seg.hsk && (
                            <span className="text-[9px] font-mono-code font-bold text-slate-400 shrink-0">HSK{seg.hsk}</span>
                          )}
                        </div>
                        <div className="flex items-baseline gap-1.5 min-w-0">
                          <span className="text-lg font-black text-white leading-tight shrink-0">{seg.surface}</span>
                          {seg.pinyin && (
                            <span className="text-[10.5px] font-mono-code text-cyan-300 truncate">{seg.pinyin}</span>
                          )}
                        </div>
                        <div className="text-[10px] text-slate-300 truncate w-full mt-0.5">
                          {seg.meaning || (seg.hanViet ? `[${seg.hanViet}]` : 'Hán tự')}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Grammar Formula & Calligraphy Sentence Tips */}
              <div className="xl:col-span-5 rounded-2xl bg-slate-900/85 border border-indigo-400/25 p-3.5 flex flex-col justify-between space-y-2.5">
                <div className="space-y-1.5">
                  <div className="text-[11px] font-black text-indigo-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Target className="w-3.5 h-3.5" />
                    <span>Ngữ Pháp &amp; Nghệ Thuật Viết Thành Câu</span>
                  </div>
                  <div className="rounded-xl bg-slate-950/90 border border-indigo-400/30 p-2.5 space-y-1">
                    <div className="text-xs font-black text-amber-300">
                      {sentenceAnalysis.grammarPattern.title}
                    </div>
                    <div className="inline-block px-2 py-0.5 rounded-lg bg-indigo-500/20 border border-indigo-400/35 text-[11px] font-mono-code font-bold text-cyan-200">
                      {sentenceAnalysis.grammarPattern.formula}
                    </div>
                    <div className="text-[11px] text-slate-300 leading-snug">
                      {sentenceAnalysis.grammarPattern.explanation}
                    </div>
                  </div>
                </div>

                <ul className="space-y-1 text-[11px] text-slate-200 leading-snug">
                  {sentenceAnalysis.sentenceCalligraphyTips.map((tip, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span className="text-emerald-400 font-black shrink-0">•</span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* Sequential Character Stepper Track (Always crisp & supports repeated Hanzi!) */}
          <div className="pt-1 space-y-2 border-t border-white/10">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <div className="flex items-center gap-2">
                <span className="font-black text-amber-300 uppercase tracking-wider">
                  ✍️ Thứ Tự Viết Từng Chữ ({activeCharIndex + 1}/{selectableChars.length})
                </span>
                {selectableChars.length > 1 && (
                  <div className="w-24 sm:w-32 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all"
                      style={{ width: `${Math.round(((activeCharIndex + 1) / selectableChars.length) * 100)}%` }}
                    />
                  </div>
                )}
              </div>

              {selectableChars.length > 1 && (
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={activeCharIndex <= 0}
                      onClick={() => handleSelectCharPos(activeCharIndex - 1)}
                      className="px-2.5 py-1 rounded-lg bg-slate-900 border border-white/15 text-slate-200 hover:text-white disabled:opacity-35 cursor-pointer flex items-center gap-0.5 font-bold"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" /> Chữ Trước
                    </button>
                    <button
                      type="button"
                      disabled={activeCharIndex >= selectableChars.length - 1}
                      onClick={() => handleSelectCharPos(activeCharIndex + 1)}
                      className="px-2.5 py-1 rounded-lg bg-slate-900 border border-white/15 text-slate-200 hover:text-white disabled:opacity-35 cursor-pointer flex items-center gap-0.5 font-bold"
                    >
                      Chữ Tiếp <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <label className="flex items-center gap-1.5 text-emerald-300 font-bold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={autoAdvance}
                      onChange={(e) => setAutoAdvance(e.target.checked)}
                      className="accent-emerald-400"
                    />
                    <span>Tự động sang chữ tiếp sau khi viết đúng</span>
                  </label>
                </div>
              )}
            </div>

            <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-8 gap-2">
              {selectableChars.map((ch, idx) => {
                const charMeta = phraseBreakdown[idx] || getHanziCharDetail(ch);
                const isActivePos = idx === activeCharIndex;
                return (
                  <button
                    key={`${ch}_${idx}`}
                    type="button"
                    onClick={() => handleSelectCharPos(idx)}
                    title={`Vị trí #${idx + 1}: ${ch}${charMeta?.pinyin ? ` (${charMeta.pinyin})` : ''}${charMeta?.meaning ? ` — ${charMeta.meaning}` : ''}`}
                    className={`w-full px-2 py-2 rounded-xl border cursor-pointer transition-colors relative flex flex-col items-center justify-center ${
                      isActivePos
                        ? 'bg-gradient-to-br from-amber-500 to-rose-500 text-white border-amber-200 shadow-lg'
                        : idx < activeCharIndex && selectableChars.length > 1
                          ? 'bg-emerald-950/60 border-emerald-400/50 text-emerald-200 hover:text-white'
                          : masteryMap[ch]
                            ? 'bg-emerald-950/35 border-emerald-400/35 text-emerald-200 hover:text-white'
                            : 'bg-slate-900 border-white/10 text-slate-300 hover:text-white'
                    }`}
                  >
                    <span className="text-[8.5px] font-mono-code opacity-80 leading-none mb-0.5">
                      #{idx + 1}
                    </span>
                    <span className="text-xl font-black leading-none">{ch}</span>
                    {charMeta?.pinyin && (
                      <span className="text-[9.5px] font-mono-code opacity-90 mt-0.5 leading-none truncate max-w-full">
                        {charMeta.pinyin}
                      </span>
                    )}
                    {masteryMap[ch] && (
                      <span className="absolute -top-1 -right-1 text-[9px] leading-none">✅</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </FoldableSection>

      {/* FOLDABLE 3: INTERACTIVE CALLIGRAPHY STAGE + ANATOMY + STEP-BY-STEP STROKES */}
      <FoldableSection
        id="hanzi_stage"
        scope="hanzi_studio"
        title={`Sân Khấu Tập Viết Chữ "${activeChar}" & Giải Phẫu Bút Thuận`}
        subtitle="Bảng Ô Mễ / Cửu Cung chuẩn thư pháp • Dẫn nét thời gian thực • Phân tích tỷ lệ, bộ thủ và từng nét 1 → N"
        icon="🖌️"
        badge={`${charStrokeCount || '?'} Nét • ${charStructureAnalysis.layoutZh}`}
        accent="cyan"
        defaultOpen={true}
        summaryChips={[
          `Chữ: ${activeChar} (${activeCharDetail?.pinyin || '—'})`,
          `${charStrokeCount || '?'} nét • ${charStructureAnalysis.layoutVi}`,
          activeCharMastery ? `Điểm cao nhất: ${activeCharMastery.bestScore || 90}/100` : 'Chưa chấm điểm'
        ]}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Calligraphy Mi-Grid Canvas (Sticky on desktop so board aligns beside guides) */}
          <div className="lg:col-span-5 lg:sticky lg:top-20 flex flex-col items-center space-y-3 rounded-3xl bg-slate-950/90 border border-white/10 p-4 sm:p-5">
            {/* Compact Focused Board Stage Header */}
            <div className="w-full flex items-center justify-between gap-2 pb-2 border-b border-white/10">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500/25 to-rose-500/25 border border-amber-400/45 flex items-center justify-center text-2xl font-black text-white shrink-0">
                  {activeChar}
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-black text-amber-300 truncate">
                    Bảng Viết Chữ #{activeCharIndex + 1}/{selectableChars.length}: "{activeChar}"
                  </div>
                  <div className="text-[11px] text-slate-300 font-mono-code truncate">
                    {activeCharDetail?.pinyin || phraseBreakdown[activeCharIndex]?.pinyin || 'Hán tự'}{' '}
                    {charStrokeCount > 0 ? `• ${charStrokeCount} nét` : ''}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => speakChineseWord(activeChar, '', { slow: true, zhMode: 'natural', delayMs: 0 })}
                className="px-3 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/40 text-cyan-200 font-black text-xs cursor-pointer flex items-center gap-1 shrink-0"
                title="Nghe phát âm chữ đang viết"
              >
                <Volume2 className="w-4 h-4" /> Đọc Chữ
              </button>
            </div>

            {/* EXACT 6 EVEN Writing Modes + 3D Writing Clock (Always 2×3 or 3×2 — ZERO text truncation!) */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 w-full" data-hanzi-mode-grid="6">
              {[
                { id: 'guided', label: '🧭 Dẫn Nét', title: 'Hiện số thứ tự điểm đặt bút & chấm điểm từng nét' },
                { id: 'quiz', label: '✍️ Kiểm Tra', title: 'Chấm điểm chuẩn bút thuận từng nét' },
                { id: 'animate', label: '🎬 Viết Mẫu', title: 'Xem hoạt họa từng nét chuẩn mực' },
                { id: 'blind', label: '🧠 Tự Nhớ', title: 'Ẩn chữ mẫu để kiểm tra trí nhớ thật' },
                { id: 'free', label: '🖌️ Bút Lông', title: 'Tự viết thư pháp nét thanh nét đậm & lưu ảnh' }
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  title={m.title}
                  onClick={() => {
                    playClickSound();
                    setWriterLoadError(false);
                    setPracticeMode(m.id);
                    clearFreeCanvas();
                  }}
                  className={`w-full px-2 py-2 rounded-xl text-[11px] font-black border cursor-pointer transition text-center whitespace-nowrap ${
                    practiceMode === m.id
                      ? 'bg-gradient-to-r from-amber-500/30 to-rose-500/25 border-amber-400 text-amber-200 shadow'
                      : 'bg-slate-900 border-white/10 text-slate-300 hover:text-white'
                  }`}
                >
                  {m.label}
                </button>
              ))}
              <button
                type="button"
                title="Bật Đồng Hồ Học Tập 3D cho phiên Tập Viết Hán Tự"
                onClick={() => {
                  playClickSound();
                  openStudyClockStudio({ subjectId: 'writing', tab: 'clock' });
                }}
                className="w-full px-2 py-2 rounded-xl text-[11px] font-black border cursor-pointer transition text-center whitespace-nowrap bg-cyan-500/15 hover:bg-cyan-500/30 border-cyan-400/40 text-cyan-200"
              >
                ⏱️ Hẹn Giờ
              </button>
            </div>

            {/* Square 280x280 High-Precision Calligraphy Grid Stage */}
            <div
              ref={boardStageRef}
              data-hanzi-ink-stage="true"
              className="relative w-full max-w-[280px] aspect-square rounded-2xl bg-[#0b1120] border-2 border-amber-400/55 shadow-[0_0_32px_rgba(245,158,11,0.2)] overflow-hidden select-none touch-none"
            >
              {/* Mi-Grid / Nine-Palace / Tian-Grid SVG */}
              {gridType !== 'none' && (
                <svg
                  viewBox={`0 0 ${BOARD_SIZE} ${BOARD_SIZE}`}
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  aria-hidden="true"
                >
                  <rect x="2" y="2" width={BOARD_SIZE - 4} height={BOARD_SIZE - 4} fill="none" stroke="rgba(248,113,113,0.38)" strokeWidth="1.5" />
                  {gridType === 'nine' ? (
                    <>
                      <line x1={BOARD_SIZE / 3} y1="0" x2={BOARD_SIZE / 3} y2={BOARD_SIZE} stroke="rgba(248,113,113,0.32)" strokeDasharray="5 5" strokeWidth="1" />
                      <line x1={(BOARD_SIZE * 2) / 3} y1="0" x2={(BOARD_SIZE * 2) / 3} y2={BOARD_SIZE} stroke="rgba(248,113,113,0.32)" strokeDasharray="5 5" strokeWidth="1" />
                      <line x1="0" y1={BOARD_SIZE / 3} x2={BOARD_SIZE} y2={BOARD_SIZE / 3} stroke="rgba(248,113,113,0.32)" strokeDasharray="5 5" strokeWidth="1" />
                      <line x1="0" y1={(BOARD_SIZE * 2) / 3} x2={BOARD_SIZE} y2={(BOARD_SIZE * 2) / 3} stroke="rgba(248,113,113,0.32)" strokeDasharray="5 5" strokeWidth="1" />
                    </>
                  ) : (
                    <>
                      <line x1={BOARD_SIZE / 2} y1="0" x2={BOARD_SIZE / 2} y2={BOARD_SIZE} stroke="rgba(248,113,113,0.32)" strokeDasharray="5 5" strokeWidth="1" />
                      <line x1="0" y1={BOARD_SIZE / 2} x2={BOARD_SIZE} y2={BOARD_SIZE / 2} stroke="rgba(248,113,113,0.32)" strokeDasharray="5 5" strokeWidth="1" />
                      {gridType === 'mi' && (
                        <>
                          <line x1="0" y1="0" x2={BOARD_SIZE} y2={BOARD_SIZE} stroke="rgba(248,113,113,0.22)" strokeDasharray="4 4" strokeWidth="1" />
                          <line x1={BOARD_SIZE} y1="0" x2="0" y2={BOARD_SIZE} stroke="rgba(248,113,113,0.22)" strokeDasharray="4 4" strokeWidth="1" />
                        </>
                      )}
                    </>
                  )}
                </svg>
              )}

              {/* Watermark glyph in free-draw calligraphy mode or offline fallback */}
              {(practiceMode === 'free' || writerLoadError) && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <span
                    className="text-[190px] sm:text-[200px] leading-none transition-opacity"
                    style={{
                      color: showOutline ? 'rgba(226, 232, 240, 0.28)' : 'transparent',
                      fontFamily: "'KaiTi', 'STKaiti', 'Noto Serif SC', 'PingFang SC', 'Microsoft YaHei', serif"
                    }}
                  >
                    {activeChar}
                  </span>
                </div>
              )}

              {/* HanziWriter Interactive SVG Target Div */}
              <div
                ref={writerHostRef}
                className={`relative z-10 w-full h-full ${
                  practiceMode === 'free' || writerLoadError ? 'hidden' : 'block'
                }`}
              />

              {/* Guided Trace Mode Overlay (Also auto-assists in Quiz mode after 2 misses so learners never get stuck!) */}
              {(practiceMode === 'guided' || (practiceMode === 'quiz' && quizMistakes >= 2)) && !writerLoadError && strokeBreakdownList.length > 0 && !quizCompleted && (
                <svg
                  viewBox={`0 0 ${BOARD_SIZE} ${BOARD_SIZE}`}
                  className="absolute inset-0 z-20 w-full h-full pointer-events-none"
                  aria-hidden="true"
                >
                  {(() => {
                    const activeStep = strokeBreakdownList[Math.min(quizProgress, strokeBreakdownList.length - 1)];
                    if (!activeStep || !activeStep.startBoard) return null;
                    return (
                      <>
                        {activeStep.endBoard && (
                          <line
                            x1={activeStep.startBoard.x}
                            y1={activeStep.startBoard.y}
                            x2={activeStep.endBoard.x}
                            y2={activeStep.endBoard.y}
                            stroke="rgba(52, 211, 153, 0.72)"
                            strokeWidth="2.5"
                            strokeDasharray="5 4"
                            strokeLinecap="round"
                          />
                        )}
                        {activeStep.arrowPointsBoard && (
                          <polygon points={activeStep.arrowPointsBoard} fill="#34d399" />
                        )}
                        <circle
                          cx={activeStep.startBoard.x}
                          cy={activeStep.startBoard.y}
                          r="13"
                          fill="rgba(16, 185, 129, 0.25)"
                          stroke="#34d399"
                          strokeWidth="2"
                        />
                        <circle
                          cx={activeStep.startBoard.x}
                          cy={activeStep.startBoard.y}
                          r="9"
                          fill="#10b981"
                        />
                        <text
                          x={activeStep.startBoard.x}
                          y={activeStep.startBoard.y + 3.5}
                          textAnchor="middle"
                          fontSize="10"
                          fontWeight="900"
                          fill="#020617"
                        >
                          {activeStep.num}
                        </text>
                      </>
                    );
                  })()}
                </svg>
              )}

              {/* Freehand Calligraphy Brush Canvas Overlay */}
              {(practiceMode === 'free' || writerLoadError) && (
                <canvas
                  ref={freeCanvasRef}
                  width={BOARD_SIZE}
                  height={BOARD_SIZE}
                  onMouseDown={handleDrawStart}
                  onMouseMove={handleDrawMove}
                  onMouseUp={handleDrawEnd}
                  onMouseLeave={handleDrawEnd}
                  onTouchStart={handleDrawStart}
                  onTouchMove={handleDrawMove}
                  onTouchEnd={handleDrawEnd}
                  className="relative z-20 w-full h-full cursor-crosshair touch-none"
                />
              )}

              {/* Loading Stroke Data Indicator */}
              {isLoadingCharData && practiceMode !== 'free' && (
                <div className="absolute inset-0 z-30 bg-slate-950/75 flex flex-col items-center justify-center gap-2 text-center p-4">
                  <div className="text-4xl font-black text-amber-300 animate-pulse">{activeChar}</div>
                  <div className="text-xs font-black text-cyan-200">⏳ Đang tải nét bút thuận chuẩn...</div>
                </div>
              )}

              {/* Hidden Outline / Blind Mode Indicator Badge (always visible when outline hidden so board never looks mysteriously blank!) */}
              {(practiceMode === 'blind' || !showOutline) &&
                practiceMode !== 'free' &&
                !writerLoadError &&
                !isLoadingCharData &&
                !quizCompleted && (
                  <button
                    type="button"
                    onClick={() => {
                      playClickSound();
                      if (practiceMode === 'blind') setPracticeMode('guided');
                      setShowOutline(true);
                    }}
                    className="absolute bottom-2 left-1/2 -translate-x-1/2 z-30 px-3 py-1 rounded-full bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/50 text-[11px] font-black text-amber-200 whitespace-nowrap transition-all shadow-md"
                  >
                    {practiceMode === 'blind'
                      ? `🧠 Đang ẩn nét ("${activeChar}") • Bấm để hiện nét mẫu`
                      : `👁️ Đang tắt nét mờ ("${activeChar}") • Bấm để bật lại`}
                  </button>
                )}

              {/* Completed Stamp */}
              {quizCompleted && isInteractiveQuizMode && (
                <div className="absolute top-2 right-2 z-30 px-2.5 py-1 rounded-full bg-emerald-500 text-slate-950 font-black text-[11px] flex items-center gap-1 shadow-lg">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Chuẩn Bút Thuận!
                </div>
              )}
            </div>

            {/* Real-Time Stroke Coach Banner (Shows EXACT next stroke name, 9-Palace zone & pen technique!) */}
            {!writerLoadError && strokeBreakdownList.length > 0 && practiceMode !== 'free' && (
              <div className="w-full rounded-2xl bg-gradient-to-r from-emerald-950/50 via-slate-900 to-cyan-950/45 border border-emerald-400/35 px-3 py-2.5 text-xs space-y-1">
                {(() => {
                  const targetIdx =
                    focusedStrokeIdx >= 0 && focusedStrokeIdx < strokeBreakdownList.length
                      ? focusedStrokeIdx
                      : Math.min(quizProgress, strokeBreakdownList.length - 1);
                  const st = strokeBreakdownList[targetIdx];
                  if (!st) return null;
                  const accuracy =
                    quizProgress + quizMistakes > 0
                      ? Math.round((quizProgress / (quizProgress + quizMistakes)) * 100)
                      : 100;
                  return (
                    <>
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="font-black text-emerald-300">
                          {quizCompleted
                            ? `🎉 Hoàn hảo đủ ${strokeBreakdownList.length} nét chữ "${activeChar}"!`
                            : `👉 Nét ${st.num}/${strokeBreakdownList.length}: ${st.meta.symbol} ${st.meta.nameVi} (${st.meta.pinyin})`}
                        </span>
                        {isInteractiveQuizMode && (
                          <span className="px-2 py-0.5 rounded-lg bg-slate-950 border border-emerald-400/35 text-[10px] font-mono-code font-black text-amber-300">
                            🎯 {accuracy}% • Sai: {quizMistakes}
                          </span>
                        )}
                      </div>
                      {!quizCompleted && (
                        <>
                          <div className="text-[11px] text-slate-200 leading-snug">
                            🧭 <strong>Hướng bút:</strong> {st.meta.direction}
                            {st.startZone && (
                              <span className="text-cyan-300 font-semibold">
                                {' '}• Ô {st.startZone}{st.endZone ? ` → ${st.endZone}` : ''}
                              </span>
                            )}
                            {st.isRadicalStroke ? ' • 🌸 Thuộc Bộ Thủ chính' : ''}
                          </div>
                          {st.meta.penTipVi && (
                            <div className="text-[10.5px] text-amber-200/90 leading-snug">
                              🖌️ <strong>Kỹ thuật:</strong> {st.meta.penTipVi}
                            </div>
                          )}
                        </>
                      )}
                    </>
                  );
                })()}
              </div>
            )}

            {/* Offline / Error Recovery Strip (Allows instant retry while still letting you trace!) */}
            {writerLoadError && practiceMode !== 'free' && (
              <div className="w-full rounded-2xl bg-amber-950/45 border border-amber-400/45 p-2.5 flex items-center justify-between gap-2 text-[11px] text-amber-100">
                <span>⚠️ Chữ "{activeChar}" đang ở chế độ tô nét trực tiếp (có thể thử nạp lại bút thuận chuẩn):</span>
                <button
                  type="button"
                  onClick={() => {
                    setWriterLoadError(false);
                    setRetryLoadTick((n) => n + 1);
                  }}
                  className="px-2.5 py-1 rounded-xl bg-amber-400 text-slate-950 font-black cursor-pointer shrink-0"
                >
                  🔄 Thử Lại
                </button>
              </div>
            )}

            {/* Calligraphy Brush Settings Strip (in Freehand Brush Mode) */}
            {(practiceMode === 'free' || writerLoadError) && (
              <div className="w-full rounded-2xl bg-slate-900/95 border border-white/10 p-2.5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {CALLIGRAPHY_INKS.map((ink) => (
                      <button
                        key={ink.id}
                        type="button"
                        onClick={() => setBrushColor(ink.color)}
                        className={`w-6 h-6 rounded-full border-2 cursor-pointer transition ${
                          brushColor === ink.color ? 'border-white scale-110 shadow' : 'border-slate-700 opacity-75'
                        }`}
                        style={{ backgroundColor: ink.color }}
                        title={ink.label}
                      />
                    ))}
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-slate-300">
                    <span>Cỡ bút:</span>
                    <input
                      type="range"
                      min="5"
                      max="22"
                      value={brushSize}
                      onChange={(e) => setBrushSize(Number(e.target.value))}
                      className="w-20 accent-amber-400 cursor-pointer"
                    />
                    <span className="font-mono-code font-bold text-amber-300">{brushSize}px</span>
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  <button
                    type="button"
                    disabled={freeStrokeHistory.length === 0}
                    onClick={handleUndoFreeStroke}
                    className="px-2.5 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-black flex items-center gap-1 disabled:opacity-40 cursor-pointer"
                  >
                    <Undo2 className="w-3.5 h-3.5" /> Hoàn Tác
                  </button>
                  <button
                    type="button"
                    onClick={clearFreeCanvas}
                    className="px-2.5 py-1 rounded-xl bg-rose-500/20 border border-rose-400/40 text-rose-200 text-[11px] font-black flex items-center gap-1 cursor-pointer"
                  >
                    <Eraser className="w-3.5 h-3.5" /> Xóa Bảng
                  </button>
                  <button
                    type="button"
                    onClick={handleExportCalligraphyPng}
                    className="px-2.5 py-1 rounded-xl bg-emerald-500/20 border border-emerald-400/45 text-emerald-200 text-[11px] font-black flex items-center gap-1 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" /> Lưu Ảnh PNG
                  </button>
                </div>
              </div>
            )}

            {/* EXACT 6 EVEN Canvas Bottom Toolbar Buttons (2x3 mobile / 3x2 desktop -> zero orphan!) */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 w-full">
              <button
                type="button"
                onClick={handleReplay}
                className="w-full px-2.5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-[11px] font-black cursor-pointer flex items-center justify-center gap-1 shadow"
              >
                {practiceMode === 'animate' ? <Play className="w-3.5 h-3.5 shrink-0" /> : <RotateCcw className="w-3.5 h-3.5 shrink-0" />}
                <span className="truncate">{practiceMode === 'animate' ? 'Chạy Lại' : 'Viết Lại'}</span>
              </button>

              {practiceMode === 'animate' && !writerLoadError ? (
                <button
                  type="button"
                  onClick={() => setLoopAnimate((v) => !v)}
                  className={`w-full px-2.5 py-2 rounded-xl border text-[11px] font-black cursor-pointer flex items-center justify-center gap-1 ${
                    loopAnimate
                      ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                      : 'bg-slate-900 border-white/15 text-slate-300'
                  }`}
                >
                  <Repeat className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{loopAnimate ? 'Đang Lặp' : 'Lặp Mẫu'}</span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled={!isInteractiveQuizMode || writerLoadError}
                  onClick={handleHintNextStroke}
                  className="w-full px-2.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 disabled:opacity-40 border border-amber-400/50 text-amber-200 text-[11px] font-black cursor-pointer flex items-center justify-center gap-1"
                  title="Nhấp nháy nét tiếp theo cần viết"
                >
                  <Lightbulb className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Gợi Ý Nét</span>
                </button>
              )}

              <button
                type="button"
                disabled={practiceMode === 'blind'}
                onClick={() => setShowOutline((v) => !v)}
                className="w-full px-2.5 py-2 rounded-xl bg-slate-900 disabled:opacity-40 border border-white/15 text-slate-200 text-[11px] font-bold cursor-pointer flex items-center justify-center gap-1"
              >
                {showOutline ? <Eye className="w-3.5 h-3.5 text-emerald-300 shrink-0" /> : <EyeOff className="w-3.5 h-3.5 text-slate-400 shrink-0" />}
                <span className="truncate">{showOutline ? 'Nét Mờ' : 'Ẩn Mờ'}</span>
              </button>

              <button
                type="button"
                onClick={() => setGridType((g) => (g === 'mi' ? 'nine' : g === 'nine' ? 'tian' : g === 'tian' ? 'none' : 'mi'))}
                className="w-full px-2.5 py-2 rounded-xl bg-slate-900 border border-white/15 text-slate-200 text-[11px] font-bold cursor-pointer flex items-center justify-center gap-1"
                title="Đổi khung lưới thư pháp (Ô Mễ / Cửu Cung / Ô Điền / Tắt)"
              >
                <Grid className="w-3.5 h-3.5 text-rose-300 shrink-0" />
                <span className="truncate">
                  {gridType === 'mi'
                    ? 'Ô Mễ (米)'
                    : gridType === 'nine'
                      ? 'Cửu Cung'
                      : gridType === 'tian'
                        ? 'Ô Điền (田)'
                        : 'Tắt Ô'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setSpeed((s) => (s === 0.5 ? 1 : s === 1 ? 1.6 : 0.5))}
                className="w-full px-2.5 py-2 rounded-xl bg-slate-900 border border-white/15 text-amber-200 text-[11px] font-black cursor-pointer truncate"
              >
                ⚡ {speed === 0.5 ? '0.5x' : speed === 1 ? 'Chuẩn 1x' : 'Nhanh 1.6x'}
              </button>

              <button
                type="button"
                onClick={handleExportWorksheetPng}
                className="w-full px-2.5 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/45 text-emerald-200 text-[11px] font-black cursor-pointer flex items-center justify-center gap-1"
                title="Tải phiếu tập viết chữ Hán (gồm thứ tự nét + 14 ô tập viết mẫu sẵn sàng in A4)"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Phiếu A4</span>
              </button>
            </div>

            {/* Live Progress & Calligraphy Score Status */}
            <div className="w-full rounded-xl bg-slate-900/90 border border-white/10 px-3 py-2 flex items-center justify-between gap-2 text-[11px]">
              <span className="text-slate-300 font-semibold truncate">
                {isInteractiveQuizMode && !writerLoadError
                  ? `Tiến độ: ${quizProgress}/${charStrokeCount || '?'} nét • Sai: ${quizMistakes}`
                  : practiceMode === 'animate' && !writerLoadError
                  ? `Trình diễn chuẩn ${charStrokeCount || '?'} nét bút thuận`
                  : `Bút lông thư pháp tự do (${freeStrokeHistory.length} nét)`}
              </span>
              {(lastSessionScore !== null || masteryMap[activeChar]) && (
                <span className="text-emerald-300 font-black shrink-0">
                  {lastSessionScore !== null
                    ? `🏆 ${lastSessionScore}/100`
                    : `${masteryMap[activeChar].attempts} lượt • ${masteryMap[activeChar].bestScore || 90}đ`}
                </span>
              )}
            </div>
          </div>

          {/* Right: Matched Word Context + Character Decomposition + Stroke Sequence */}
          <div className="lg:col-span-7 space-y-4">
            {/* Super-Detailed Context Card for ANY Matched HSK Vocabulary Word */}
            {matchedWordEntry && (
              <div className="rounded-3xl bg-gradient-to-br from-cyan-950/50 via-slate-950/95 to-indigo-950/50 border border-cyan-400/35 p-4 space-y-2.5 shadow-lg">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2 py-0.5 rounded-lg bg-amber-500/20 border border-amber-400/40 text-amber-300 text-[10px] font-black">
                        HSK {matchedWordEntry.hsk} • {matchedWordEntry.topic}
                      </span>
                      <span className="text-xl sm:text-2xl font-black text-white">{matchedWordEntry.hanzi}</span>
                      {matchedWordEntry.traditional && matchedWordEntry.traditional !== matchedWordEntry.hanzi && (
                        <button
                          type="button"
                          onClick={() => {
                            const tChars = extractChineseChars(matchedWordEntry.traditional);
                            handleSelectCharacter(tChars[0] || activeChar, matchedWordEntry.traditional);
                          }}
                          className="px-2 py-0.5 rounded-lg bg-slate-900 hover:bg-amber-500/25 border border-amber-400/35 text-[11px] font-bold text-amber-200 cursor-pointer"
                          title="Chuyển sang tập viết dạng Phồn thể"
                        >
                          Phồn: {matchedWordEntry.traditional} ✍️
                        </button>
                      )}
                      {matchedWordEntry.pinyin && (
                        <span className="font-mono-code text-xs sm:text-sm font-black text-cyan-300 bg-cyan-950/75 px-2 py-0.5 rounded-lg border border-cyan-500/35">
                          {matchedWordEntry.pinyin}
                        </span>
                      )}
                      {matchedWordEntry.viPhonetic && (
                        <span className="text-[11px] font-black text-pink-200 bg-pink-950/70 px-2 py-0.5 rounded-lg border border-pink-500/35">
                          🗣️ {matchedWordEntry.viPhonetic}
                        </span>
                      )}
                      {matchedWordEntry.hanViet && (
                        <span className="text-[11px] font-black text-amber-300">[{matchedWordEntry.hanViet}]</span>
                      )}
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-slate-100">
                      💡 {matchedWordEntry.meaning}
                      {matchedWordEntry.enWord ? ` (${matchedWordEntry.enWord})` : ''}
                      {matchedWordEntry.measureWord ? ` • 📏 Lượng từ: ${matchedWordEntry.measureWord}` : ''}
                    </div>
                    {matchedWordEntry.exampleZh && (
                      <div className="text-[11px] text-slate-300">
                        💬 <span className="text-white font-bold">{matchedWordEntry.exampleZh}</span>{' '}
                        {matchedWordEntry.examplePinyin ? <span className="text-cyan-300 font-mono-code">({matchedWordEntry.examplePinyin})</span> : ''}{' '}
                        {matchedWordEntry.exampleVi ? `— ${matchedWordEntry.exampleVi}` : ''}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => speakChineseWord(matchedWordEntry.hanzi, matchedWordEntry.meaning, { slow: false })}
                      className="px-2.5 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/45 text-cyan-200 text-[11px] font-black cursor-pointer flex items-center gap-1"
                    >
                      <Volume2 className="w-3.5 h-3.5" /> Đọc Từ
                    </button>
                    <button
                      type="button"
                      onClick={() => speakChineseWord(matchedWordEntry.hanzi, '', { slow: true })}
                      className="px-2.5 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/45 text-amber-200 text-[11px] font-black cursor-pointer"
                    >
                      🐢 Chậm
                    </button>
                    {filteredVocabWords.length > 1 && (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={activeVocabQueueIndex <= 0}
                          onClick={() => handleStepVocabQueue(-1)}
                          className="p-1.5 rounded-lg bg-slate-900 border border-white/15 text-slate-200 hover:text-white disabled:opacity-35 cursor-pointer"
                          title="Từ vựng trước trong bộ lọc"
                        >
                          <ChevronLeft className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={activeVocabQueueIndex >= filteredVocabWords.length - 1}
                          onClick={() => handleStepVocabQueue(1)}
                          className="p-1.5 rounded-lg bg-slate-900 border border-white/15 text-slate-200 hover:text-white disabled:opacity-35 cursor-pointer"
                          title="Từ vựng tiếp theo trong bộ lọc"
                        >
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Active Character Card */}
            <div className="rounded-3xl bg-slate-950/90 border border-white/10 p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-rose-500/25 to-amber-500/25 border border-amber-400/45 flex items-center justify-center text-4xl font-black text-white">
                    {activeChar}
                  </div>
                  <div>
                    <div className="text-lg font-black text-white flex items-center gap-2 flex-wrap">
                      <span>Chữ đang luyện: {activeChar}</span>
                      {charStrokeCount > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-400/35 text-cyan-200 text-[11px] font-black">
                          {charStrokeCount} nét
                        </span>
                      )}
                      {activeCharDetail && (
                        <span className="px-2 py-0.5 rounded-full bg-purple-500/20 border border-purple-400/40 text-purple-200 text-[10.5px] font-black">
                          HSK 3.0 • {activeCharDetail.hsk30Band >= 7 ? 'Bậc 7–9' : `Bậc ${activeCharDetail.hsk30Band}`}
                        </span>
                      )}
                      {activeCharDetail?.isHandwriteRequired && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/45 text-emerald-200 text-[10.5px] font-black">
                          ✍️ Chuẩn Viết Tay (手写字)
                        </span>
                      )}
                      {activeCharDetail?.traditional && activeCharDetail.traditional !== activeChar && (
                        <button
                          type="button"
                          onClick={() => handleSelectCharacter(activeCharDetail.traditional, activeCharDetail.traditional)}
                          className="px-2 py-0.5 rounded-full bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/45 text-amber-200 text-[10.5px] font-black cursor-pointer"
                          title="Luyện viết dạng Phồn thể của chữ này"
                        >
                          Phồn thể: {activeCharDetail.traditional} ✍️
                        </button>
                      )}
                    </div>
                    {activeCharDetail && (activeCharDetail.pinyin || activeCharDetail.viPhonetic || activeCharDetail.hanViet || activeCharDetail.meaning) && (
                      <div className="text-xs sm:text-sm font-bold text-cyan-200 mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        {activeCharDetail.pinyin && <span className="font-mono-code text-cyan-300">{activeCharDetail.pinyin}</span>}
                        {activeCharDetail.viPhonetic && <span className="text-pink-300">• 🗣️ {activeCharDetail.viPhonetic}</span>}
                        {activeCharDetail.hanViet && <span className="text-amber-300">• [{activeCharDetail.hanViet}]</span>}
                        {activeCharDetail.meaning && <span className="text-slate-200">• {activeCharDetail.meaning}</span>}
                      </div>
                    )}
                    {matchingRadical ? (
                      <div className="text-xs text-amber-300 font-bold mt-0.5">
                        Bộ thủ #{matchingRadical.id}: {matchingRadical.rad}{' '}
                        {matchingRadical.variants ? `(${matchingRadical.variants}) ` : ''}
                        • {matchingRadical.hv} [{matchingRadical.pinyin}]
                      </div>
                    ) : (
                      <div className="text-xs text-slate-400 mt-0.5">
                        Kéo chuột hoặc ngón tay trực tiếp trên ô Mễ để tập viết từng nét chuẩn bút thuận!
                      </div>
                    )}
                  </div>
                </div>

                {isInteractiveQuizMode && activeCharData && !writerLoadError && !studioSleeping && (
                  <button
                    type="button"
                    onClick={() => {
                      writerInstanceRef.current?.animateCharacter?.({
                        onComplete: () => {
                          setReplayTick((t) => t + 1);
                        }
                      });
                    }}
                    className="px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-200 text-xs font-black cursor-pointer flex items-center gap-1"
                  >
                    <HelpCircle className="w-3.5 h-3.5" /> Xem Viết Mẫu
                  </button>
                )}
              </div>

              {/* Architectural Structure Wireframe + 8 Basic Strokes + Golden Rule Diagnostics */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 rounded-2xl bg-slate-900/85 border border-indigo-400/25 p-3.5 items-stretch">
                {/* Structural Wireframe SVG */}
                <div className="sm:col-span-5 rounded-xl bg-slate-950/95 border border-white/10 p-3 flex flex-col items-center justify-between space-y-2">
                  <div className="w-full flex items-center justify-between text-[10.5px] font-black">
                    <span className="text-indigo-300 uppercase">📐 Kết Cấu Chữ</span>
                    <span className="px-2 py-0.5 rounded bg-indigo-500/20 border border-indigo-400/35 text-amber-200">
                      {charStructureAnalysis.layoutZh}
                    </span>
                  </div>

                  <svg
                    viewBox="0 0 1024 1024"
                    className="w-32 h-32 sm:w-36 sm:h-36 rounded-xl bg-[#090e1c] border border-amber-400/30"
                    aria-label={`Sơ đồ kết cấu chữ ${activeChar}`}
                  >
                    {/* Outer calligraphy frame */}
                    <rect x="64" y="64" width="896" height="896" rx="18" fill="none" stroke="rgba(248,113,113,0.28)" strokeWidth="8" />
                    {/* Structural proportion guides based on detected layoutType */}
                    {charStructureAnalysis.layoutType === 'left_right' && (
                      <>
                        <line
                          x1={Math.round((charStructureAnalysis.splitRatio.a / 100) * 1024)}
                          y1="64"
                          x2={Math.round((charStructureAnalysis.splitRatio.a / 100) * 1024)}
                          y2="960"
                          stroke="#fbbf24"
                          strokeWidth="10"
                          strokeDasharray="24 16"
                        />
                        <rect
                          x="76"
                          y="76"
                          width={Math.max(80, Math.round((charStructureAnalysis.splitRatio.a / 100) * 1024) - 96)}
                          height="872"
                          fill="rgba(251,113,133,0.08)"
                        />
                        <rect
                          x={Math.round((charStructureAnalysis.splitRatio.a / 100) * 1024) + 18}
                          y="76"
                          width={Math.max(80, 948 - Math.round((charStructureAnalysis.splitRatio.a / 100) * 1024))}
                          height="872"
                          fill="rgba(56,189,248,0.08)"
                        />
                      </>
                    )}
                    {charStructureAnalysis.layoutType === 'top_bottom' && (
                      <>
                        <line
                          x1="64"
                          y1={Math.round((charStructureAnalysis.splitRatio.a / 100) * 1024)}
                          x2="960"
                          y2={Math.round((charStructureAnalysis.splitRatio.a / 100) * 1024)}
                          stroke="#fbbf24"
                          strokeWidth="10"
                          strokeDasharray="24 16"
                        />
                        <rect
                          x="76"
                          y="76"
                          width="872"
                          height={Math.max(80, Math.round((charStructureAnalysis.splitRatio.a / 100) * 1024) - 96)}
                          fill="rgba(251,113,133,0.08)"
                        />
                        <rect
                          x="76"
                          y={Math.round((charStructureAnalysis.splitRatio.a / 100) * 1024) + 18}
                          width="872"
                          height={Math.max(80, 948 - Math.round((charStructureAnalysis.splitRatio.a / 100) * 1024))}
                          fill="rgba(56,189,248,0.08)"
                        />
                      </>
                    )}
                    {charStructureAnalysis.layoutType === 'enclosure' && (
                      <>
                        <rect x="84" y="84" width="856" height="856" fill="rgba(251,113,133,0.07)" stroke="#fb7185" strokeWidth="8" strokeDasharray="22 14" />
                        <rect x="256" y="256" width="512" height="512" fill="rgba(56,189,248,0.09)" stroke="#38bdf8" strokeWidth="8" strokeDasharray="18 12" />
                      </>
                    )}
                    {charStructureAnalysis.layoutType === 'single' && (
                      <>
                        <line x1="512" y1="64" x2="512" y2="960" stroke="rgba(56,189,248,0.35)" strokeWidth="8" strokeDasharray="20 14" />
                        <line x1="64" y1="512" x2="960" y2="512" stroke="rgba(56,189,248,0.35)" strokeWidth="8" strokeDasharray="20 14" />
                      </>
                    )}

                    {/* Actual Hanzi vector strokes colored by Radical vs Body */}
                    {activeCharData?.strokes?.length > 0 && (
                      <g transform="translate(0, 900) scale(1, -1)">
                        {activeCharData.strokes.map((pathD, sIdx) => {
                          const isRad = Array.isArray(activeCharData.radStrokes) && activeCharData.radStrokes.includes(sIdx);
                          return (
                            <path
                              key={sIdx}
                              d={pathD}
                              fill={isRad ? 'rgba(251,113,133,0.92)' : 'rgba(56,189,248,0.90)'}
                            />
                          );
                        })}
                      </g>
                    )}
                  </svg>

                  <div className="w-full text-center space-y-1">
                    <div className="text-[11px] font-black text-amber-200 leading-tight">
                      {charStructureAnalysis.layoutVi} ({charStructureAnalysis.proportionDesc})
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-1.5 text-[10px]">
                      {charStructureAnalysis.hasRadicalSplit ? (
                        <>
                          <span className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-200 font-bold border border-rose-400/35">
                            🌸 Bộ: {charStructureAnalysis.radicalStrokesCount} nét
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-200 font-bold border border-sky-400/35">
                            ✍️ Thân: {charStructureAnalysis.bodyStrokesCount} nét
                          </span>
                        </>
                      ) : (
                        <span className="px-1.5 py-0.5 rounded bg-sky-500/15 text-sky-200 font-bold border border-sky-400/30">
                          {charStructureAnalysis.radicalLabel}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right: 8-Stroke Matrix + Applied Rules + Posture */}
                <div className="sm:col-span-7 flex flex-col justify-between space-y-2.5 text-xs">
                  {/* 8-Stroke Composition */}
                  <div className="space-y-1">
                    <div className="text-[10.5px] font-black text-cyan-300 uppercase tracking-wider">
                      🖌️ Thành Phần 8 Nét (永字八法)
                    </div>
                    {charStructureAnalysis.strokeTypeList.length > 0 ? (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                        {charStructureAnalysis.strokeTypeList.map((item) => (
                          <span
                            key={item.symbol}
                            className="w-full px-2 py-1 rounded-lg bg-slate-950 border border-white/10 text-[11px] font-black flex items-center justify-between gap-1"
                            style={{ color: item.color }}
                          >
                            <span className="truncate flex items-center gap-1">
                              <span>{item.symbol}</span>
                              <span className="text-slate-200 truncate">{item.label}</span>
                            </span>
                            <span className="text-amber-300 font-mono-code shrink-0">×{item.count}</span>
                          </span>
                        ))}
                      </div>
                    ) : (
                      <div className="text-[11px] text-slate-400">Đang phân tích thành phần nét...</div>
                    )}
                  </div>

                  {/* Matching Golden Stroke-Order Rules */}
                  <div className="space-y-1">
                    <div className="text-[10.5px] font-black text-amber-300 uppercase tracking-wider">
                      📏 Quy Tắc Bút Thuận Áp Dụng Cho Chữ "{activeChar}"
                    </div>
                    <div className="space-y-1">
                      {charStructureAnalysis.ruleMatches.map((rm) => (
                        <div
                          key={rm.id}
                          className="rounded-lg bg-slate-950/85 border border-white/10 px-2.5 py-1.5 text-[11px]"
                        >
                          <span className="font-black text-emerald-300">{rm.title}:</span>{' '}
                          <span className="text-slate-200">{rm.reason}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Proportion & Balance Tip */}
                  <div className="rounded-xl bg-amber-950/30 border border-amber-400/25 px-2.5 py-2 text-[11px] space-y-0.5">
                    <div className="flex items-center justify-between gap-2 font-black text-amber-200">
                      <span>⚖️ Dáng Chữ &amp; Tỷ Lệ Ô Mễ</span>
                      <span className="font-mono-code text-[10px] text-cyan-300">
                        Rộng {charStructureAnalysis.balanceMetrics.widthPct}% × Cao {charStructureAnalysis.balanceMetrics.heightPct}%
                      </span>
                    </div>
                    <div className="text-slate-200 leading-snug">
                      {charStructureAnalysis.balanceMetrics.postureTip}
                    </div>
                  </div>
                </div>
              </div>

              {/* V18.0 ULTRA-DETAILED STEP-BY-STEP STROKE ORDER DIAGRAM STRIP (NÉT 1 -> NÉT N) */}
              {strokeBreakdownList.length > 0 && (
                <div className="rounded-2xl bg-slate-900/90 border border-amber-400/30 p-3.5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-[11px] font-black text-amber-300 uppercase tracking-wider">
                      📐 Bảng Tách Từng Nét Chuẩn Bút Thuận ({strokeBreakdownList.length} Nét — Bấm từng nét để xem chạy mẫu):
                    </div>
                    <span className="text-[10px] text-slate-400">
                      🟢 Điểm đặt bút • 🌸 Nét Bộ Thủ
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2">
                    {strokeBreakdownList.map((st) => {
                      const isCurrentTarget =
                        focusedStrokeIdx === st.index ||
                        (focusedStrokeIdx < 0 && isInteractiveQuizMode && quizProgress === st.index && !quizCompleted);
                      const isWrittenAlready = isInteractiveQuizMode && st.index < quizProgress;
                      return (
                        <button
                          key={st.num}
                          type="button"
                          onClick={() => handleAnimateSingleStroke(st.index)}
                          title={`Nét ${st.num}: ${st.meta.nameVi} (${st.meta.pinyin}) — ${st.meta.direction}`}
                          className={`p-1.5 rounded-xl border flex flex-col items-center gap-1 cursor-pointer transition ${
                            isCurrentTarget
                              ? 'bg-amber-500/20 border-amber-400 ring-1 ring-amber-400/60 scale-[1.03]'
                              : isWrittenAlready
                                ? 'bg-emerald-950/35 border-emerald-400/40'
                                : 'bg-slate-950/90 border-white/10 hover:border-cyan-400/55'
                          }`}
                        >
                          <div className="w-full flex items-center justify-between text-[9px] font-black px-0.5">
                            <span className={isCurrentTarget ? 'text-amber-300' : isWrittenAlready ? 'text-emerald-300' : 'text-slate-400'}>
                              #{st.num}
                            </span>
                            <span className="text-[9px]">{st.isRadicalStroke ? '🌸' : st.meta.symbol}</span>
                          </div>
                          <svg viewBox="0 0 64 64" className="w-12 h-12 rounded-lg bg-[#090e1c] border border-white/10">
                            <line x1="32" y1="0" x2="32" y2="64" stroke="rgba(248,113,113,0.18)" strokeDasharray="2 2" strokeWidth="0.8" />
                            <line x1="0" y1="32" x2="64" y2="32" stroke="rgba(248,113,113,0.18)" strokeDasharray="2 2" strokeWidth="0.8" />
                            <g transform={st.miniTransform}>
                              {strokeBreakdownList.slice(0, st.index).map((prev) => (
                                <path key={prev.num} d={prev.pathD} fill="rgba(148,163,184,0.45)" />
                              ))}
                              <path
                                d={st.pathD}
                                fill={st.isRadicalStroke ? '#fb7185' : isCurrentTarget ? '#fbbf24' : '#38bdf8'}
                              />
                            </g>
                            {st.startMini && (
                              <circle cx={st.startMini.x} cy={st.startMini.y} r="3.2" fill="#34d399" stroke="#020617" strokeWidth="1" />
                            )}
                          </svg>
                          <div className="text-[9px] font-bold text-slate-200 truncate w-full text-center leading-tight">
                            {st.meta.nameVi}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {matchingRadical && (
                <div className="rounded-2xl bg-slate-900/90 border border-white/10 p-3.5 space-y-2 text-xs">
                  <div className="text-slate-200 font-semibold">
                    💡 <strong className="text-amber-300">Nghĩa &amp; Chiết Tự:</strong> {matchingRadical.meaning}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-slate-400 font-bold">Chữ tiêu biểu chứa bộ này:</span>
                    {extractChineseChars(matchingRadical.ex).map((exChar) => (
                      <button
                        key={exChar}
                        type="button"
                        onClick={() => handleSelectCharacter(exChar, exChar)}
                        className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-amber-500/25 border border-white/15 hover:border-amber-400/45 text-white font-black cursor-pointer transition"
                      >
                        {exChar}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {activeCharDetail?.words && activeCharDetail.words.length > 0 && (
                <div className="rounded-2xl bg-slate-900/85 border border-cyan-500/25 p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="text-[11px] font-black text-cyan-300 uppercase tracking-wider">
                      🔗 Từ ghép HSK 3.0 chứa chữ "{activeChar}" (Bấm để nạp cả từ ghép vào bảng tập viết):
                    </div>
                  </div>
                  {(() => {
                    const allW = activeCharDetail.words;
                    const evenCount = allW.length >= 12 ? 12 : allW.length >= 8 ? 8 : allW.length >= 4 ? 4 : allW.length >= 2 ? 2 : allW.length;
                    const displayWords = allW.slice(0, evenCount);
                    return (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2" data-hanzi-compound-grid="even">
                        {displayWords.map((w) => (
                          <button
                            key={w.id}
                            type="button"
                            onClick={() => {
                              const chars = extractChineseChars(w.hanzi);
                              handleSelectCharacter(chars[0] || activeChar, w.hanzi);
                              speakChineseWord(w.hanzi, w.meaning, { slow: false, bilingual: false });
                            }}
                            title={`${w.hanzi} (${w.pinyin}) — ${w.meaning}`}
                            className="w-full h-full px-3 py-2 rounded-xl bg-slate-950 hover:bg-cyan-950/60 border border-white/10 hover:border-cyan-400/50 text-left cursor-pointer transition flex flex-col justify-between gap-0.5"
                          >
                            <div className="text-xs font-black text-white flex items-baseline gap-1.5 min-w-0">
                              <span className="shrink-0">{w.hanzi}</span>
                              <span className="text-[10px] font-mono-code text-cyan-300 truncate">{w.pinyin}</span>
                            </div>
                            <div className="text-[10.5px] text-slate-300 truncate w-full">{w.meaning}</div>
                          </button>
                        ))}
                      </div>
                    );
                  })()}
                </div>
              )}

              {/* HSK Starter Quick Words (EXACT 12 EVEN = 2x6 / 4x3 / 6x2) */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-black text-slate-400 uppercase tracking-wider">
                  ⚡ 12 Chữ HSK Nền Tảng Hay Viết Sai Bút Thuận (Bấm để viết ngay):
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-1.5">
                  {STARTER_PRACTICE_WORDS.map((item) => (
                    <button
                      key={item.word}
                      type="button"
                      onClick={() => handleSelectCharacter(item.word, item.word)}
                      className={`w-full px-2 py-1.5 rounded-xl text-[11px] font-bold border cursor-pointer transition text-center truncate ${
                        activeChar === item.word
                          ? 'bg-rose-500/25 border-rose-400 text-white shadow'
                          : 'bg-slate-900 border-white/10 text-slate-300 hover:text-white hover:border-white/25'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </FoldableSection>

      {/* FOLDABLE 4: SUPER-INTELLIGENCE AI CALLIGRAPHY MENTOR (BACKEND CLOUDFLARE EDGE • 0 TOKEN) */}
      <FoldableSection
        id="hanzi_ai_mentor"
        scope="hanzi_studio"
        title={`Siêu Trí Tuệ AI Phân Tích Thư Pháp Chữ "${activeChar}" & Lộ Trình 4 Bước`}
        subtitle="Kết nối trực tiếp Cloudflare Edge SQLite & Gia Sư AI toàn hệ thống — chẩn đoán từng nét hay sai, không tốn token"
        icon="🧠"
        badge={aiAnalysisLoading ? 'Đang phân tích...' : `Độ Thuần Thục ${currentAi.readinessScore}/100 • 0 Token`}
        accent="fuchsia"
        defaultOpen={true}
        summaryChips={[
          `Chữ "${activeChar}" • Điểm ${currentAi.readinessScore}/100`,
          `${currentAi.engine === 'cloudflare-edge-super-linear-ai' ? '☁️ Edge Super AI' : '⚡ Local Super AI'}`,
          `Ôn lại sau ${currentAi.nextReviewInDays || 1} ngày (SM-2)`
        ]}
      >
        <div className="space-y-4">
          {/* EXACT 4 EVEN AI INTELLIGENCE CARDS (1x4 mobile / 2x2 desktop) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="rounded-2xl bg-slate-950/90 border border-fuchsia-400/35 p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-black text-fuchsia-300">🎯 1. Chẩn Đoán Cá Nhân &amp; Nét Hay Sai</span>
                <span className="px-2 py-0.5 rounded-lg bg-fuchsia-500/20 border border-fuchsia-400/40 text-[10px] font-mono-code font-black text-amber-200">
                  {currentAi.readinessScore}/100
                </span>
              </div>
              <p className="text-xs text-slate-200 leading-relaxed">{currentAi.personalDiagnosis}</p>
              {Array.isArray(currentAi.topMistakeStrokes) && currentAi.topMistakeStrokes.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {currentAi.topMistakeStrokes.map((ms) => (
                    <button
                      key={ms.strokeNum}
                      type="button"
                      onClick={() => handleAnimateSingleStroke(Math.max(0, ms.strokeNum - 1))}
                      className="px-2 py-0.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/45 text-[10.5px] font-black text-rose-200 cursor-pointer"
                    >
                      ⚠️ Nét #{ms.strokeNum} ({ms.name}) ×{ms.count}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl bg-slate-950/90 border border-cyan-400/35 p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-black text-cyan-300">📐 2. Hình Thể Thư Pháp &amp; Tỷ Lệ Ô Mễ</span>
                <span className="px-2 py-0.5 rounded-lg bg-cyan-500/15 border border-cyan-400/35 text-[10px] font-black text-cyan-200">
                  {charStructureAnalysis.layoutZh}
                </span>
              </div>
              <p className="text-xs text-slate-200 leading-relaxed">{currentAi.calligraphyArchitecture}</p>
            </div>

            <div className="rounded-2xl bg-slate-950/90 border border-amber-400/35 p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-black text-amber-300">🏮 3. Chiết Tự &amp; Mẹo Nhớ 5 Giây</span>
                <span className="px-2 py-0.5 rounded-lg bg-amber-500/15 border border-amber-400/35 text-[10px] font-black text-amber-200">
                  {activeCharDetail?.pinyin || 'Hán Tự'}
                </span>
              </div>
              <p className="text-xs text-slate-200 leading-relaxed">{currentAi.etymologyAndMemory}</p>
            </div>

            <div className="rounded-2xl bg-slate-950/90 border border-emerald-400/35 p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-black text-emerald-300">⚠️ 4. Bẫy Bút Thuận &amp; Viết Thành Câu</span>
                <span className="px-2 py-0.5 rounded-lg bg-emerald-500/15 border border-emerald-400/35 text-[10px] font-black text-emerald-200">
                  Chuẩn HSK 3.0
                </span>
              </div>
              <ul className="space-y-1 text-[11.5px] text-slate-200 leading-snug">
                {(currentAi.strokeTraps || []).map((trap, idx) => (
                  <li key={idx}>{trap}</li>
                ))}
                <li className="text-cyan-200 font-semibold pt-0.5">📜 {currentAi.sentenceCoaching}</li>
              </ul>
            </div>
          </div>

          {/* EXACT 4 EVEN 1-TAP CALLIGRAPHY SPRINT STEPS (2x2 mobile / 4x1 desktop) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {(currentAi.fourStepPlan || []).slice(0, 4).map((st) => (
              <button
                key={st.step}
                type="button"
                onClick={() => {
                  playClickSound();
                  setPracticeMode(st.mode || 'guided');
                  setSectionFolded('hanzi_stage', false);
                  boardStageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }}
                className={`p-3 rounded-2xl border text-left cursor-pointer transition space-y-1 ${
                  practiceMode === st.mode
                    ? 'bg-gradient-to-br from-fuchsia-500/25 to-cyan-500/20 border-fuchsia-400 text-white shadow'
                    : 'bg-slate-950/85 border-white/10 hover:border-cyan-400/50 text-slate-200'
                }`}
              >
                <div className="flex items-center justify-between text-[10.5px] font-black">
                  <span className="text-amber-300">BƯỚC {st.step}/4</span>
                  <span className="text-cyan-300">Chạy ngay →</span>
                </div>
                <div className="text-xs font-black text-white">{st.title}</div>
                <div className="text-[10.5px] text-slate-300 leading-snug">{st.detail}</div>
              </button>
            ))}
          </div>

          {/* EXACT 2 EVEN AI MENTOR ACTION BUTTONS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => runSuperAiAnalysis(true)}
              className="w-full py-2.5 px-4 rounded-2xl bg-gradient-to-r from-cyan-500/25 to-indigo-500/25 hover:from-cyan-500/40 hover:to-indigo-500/40 border border-cyan-400/45 text-cyan-100 text-xs font-black flex items-center justify-center gap-2 cursor-pointer transition"
            >
              <Cloud className="w-4 h-4 shrink-0" />
              <span>Cập Nhật Phân Tích Từ Backend AI (0 Token)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                const prompt = `Tôi đang luyện viết chữ "${activeChar}" trong chuỗi "${phraseInput || activeChar}" (Điểm sẵn sàng ${currentAi.readinessScore}/100, kết cấu ${charStructureAnalysis.layoutVi}, ${charStrokeCount} nét). Hãy phân tích chiết tự chuyên sâu, các lỗi hay sai và đặt 3 câu ví dụ HSK cho chữ này!`;
                if (onAskAiForChar) {
                  onAskAiForChar(prompt);
                } else {
                  openAiCopilot({ mode: 'hanzi_decompose', view: 'chat', prompt, autoSend: true });
                }
              }}
              className="child-lock-hide w-full py-2.5 px-4 rounded-2xl bg-gradient-to-r from-fuchsia-600/35 to-amber-500/30 hover:brightness-110 border border-fuchsia-400/50 text-white text-xs font-black flex items-center justify-center gap-2 cursor-pointer transition"
            >
              <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
              <span>Hỏi Sâu Với Siêu Gia Sư AI Toàn Web</span>
            </button>
          </div>
        </div>
      </FoldableSection>

      {/* FOLDABLE 5: UNIVERSAL 4-EVEN-TAB LIBRARY (ALL HANZI • VOCAB • 214 RADICALS • AI SM-2 CLOUD) */}
      {!compact && (
        <FoldableSection
          id="hanzi_library"
          scope="hanzi_studio"
          title="Thư Viện Hán Tự, Từ Vựng HSK 1–9, 214 Bộ Thủ & Lịch Ôn SM-2"
          subtitle="Kho tra cứu và chọn tập viết toàn hệ thống chia 4 khu vực chẵn đều — gấp gọn gọn nhẹ bất cứ lúc nào"
          icon="📚"
          badge={`${hanziStats.totalUniqueChars.toLocaleString('en-US')} Chữ • 4 Khu Vực`}
          accent="emerald"
          defaultOpen={true}
          summaryChips={[
            `${hanziStats.totalUniqueChars.toLocaleString('en-US')} Hán tự độc nhất`,
            `${hanziStats.totalVocabWords.toLocaleString('en-US')}+ Từ ghép HSK`,
            `214 Bộ thủ Khang Hy`,
            `${cloudProfile?.summary?.dueReviewCount || 0} chữ cần ôn SM-2`
          ]}
        >
          <div className="space-y-5">
          {/* EXACT 4 EVEN LIBRARY TABS (2x2 mobile / 4x1 desktop — ZERO ORPHAN!) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {[
              {
                id: 'all_hanzi',
                icon: '✍️',
                label: `Toàn Bộ Hán Tự (${hanziStats.totalUniqueChars.toLocaleString('en-US')})`,
                sub: `${hanziStats.handwriteCount} chữ chuẩn viết tay HSK 3.0`
              },
              {
                id: 'vocab_words',
                icon: '📚',
                label: `Bộ Từ Vựng (${hanziStats.totalVocabWords.toLocaleString('en-US')}+)`,
                sub: 'Bấm bất kỳ từ ghép nào để viết'
              },
              {
                id: 'radicals',
                icon: '🈷️',
                label: '214 Bộ Thủ Khang Hy',
                sub: `${practicedRadicalsCount}/214 bộ đã luyện`
              },
              {
                id: 'ai_sm2',
                icon: '🧠',
                label: `AI & Ôn SM-2 (${cloudProfile?.summary?.dueReviewCount || 0})`,
                sub: `${rankBadge.emoji} ${rankBadge.label} • Cloud`
              }
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setLibraryTab(tab.id)}
                className={`p-3 rounded-2xl border text-left cursor-pointer transition flex items-center gap-2.5 ${
                  libraryTab === tab.id
                    ? 'bg-gradient-to-r from-amber-500/25 via-rose-500/20 to-cyan-500/20 border-amber-400/75 text-white shadow-lg'
                    : 'bg-slate-950/80 border-white/10 text-slate-300 hover:border-white/25 hover:text-white'
                }`}
              >
                <span className="text-2xl leading-none shrink-0">{tab.icon}</span>
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-black truncate">{tab.label}</div>
                  <div className="text-[10.5px] text-slate-300/85 truncate">{tab.sub}</div>
                </div>
              </button>
            ))}
          </div>

          {/* TAB A: UNIVERSAL ALL-HANZI CHARACTERS EXTRACTED FROM ENTIRE VOCABULARY */}
          {libraryTab === 'all_hanzi' && (
            <div className="space-y-4">
              <div className="flex flex-col items-center text-center gap-2">
                <h3 className="text-lg sm:text-xl font-black text-white inline-flex items-center justify-center gap-2">
                  <Layers className="w-5 h-5 text-cyan-300 shrink-0" />
                  <span>Kho Tập Viết Toàn Bộ {hanziStats.totalUniqueChars.toLocaleString('en-US')} Hán Tự Trong Hệ Thống (HSK 3.0 Bậc 1 → 9)</span>
                </h3>
                <p className="text-xs text-slate-300 max-w-3xl">
                  Đang hiển thị <strong className="text-amber-300">{filteredVocabHanzi.length.toLocaleString('en-US')}</strong> Hán tự. Bấm vào <strong>bất kỳ chữ Hán nào</strong> để lập tức mô phỏng từng nét, chấm điểm bút thuận, nghe đọc bản ngữ và xem toàn bộ từ ghép chứa chữ đó!
                </p>
              </div>

              {/* Search + HSK 3.0 Band Filter + Handwrite Toggle */}
              <div className="space-y-2.5">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-2">
                  <div className="md:col-span-5 relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={hanziSearch}
                      onChange={(e) => {
                        setHanziSearch(e.target.value);
                        setHanziVisibleLimit(48);
                      }}
                      placeholder="Tìm mọi chữ Hán theo mặt chữ (爱, 学), Pinyin (ai, xue), Hán-Việt, nghĩa Việt hoặc Tiếng Anh..."
                      className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-950 border border-white/15 text-xs sm:text-sm text-white focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                  <div className="md:col-span-3">
                    <button
                      type="button"
                      onClick={() => {
                        setHanziWriteOnly((v) => !v);
                        setHanziVisibleLimit(48);
                      }}
                      className={`w-full h-full px-3 py-2.5 rounded-2xl border text-xs font-black cursor-pointer transition ${
                        hanziWriteOnly
                          ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200 shadow'
                          : 'bg-slate-950 border-white/15 text-slate-300 hover:text-white'
                      }`}
                    >
                      {hanziWriteOnly ? `✅ Chỉ Chữ Viết Tay (${hanziStats.handwriteCount})` : '✍️ Lọc Chữ Viết Tay HSK 3.0'}
                    </button>
                  </div>
                  <div className="md:col-span-4 grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {[
                      { id: 'all', label: 'Tất cả' },
                      { id: 'due', label: 'Ôn SM-2' },
                      { id: 'practiced', label: 'Đã tập' },
                      { id: 'unpracticed', label: 'Chưa tập' }
                    ].map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => setHanziMasteredFilter(st.id)}
                        className={`px-2 py-2 rounded-xl border text-[10.5px] font-black cursor-pointer truncate ${
                          hanziMasteredFilter === st.id
                            ? 'bg-amber-500/25 border-amber-400 text-amber-200'
                            : 'bg-slate-950 border-white/10 text-slate-400 hover:text-white'
                        }`}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* HSK 3.0 Band 1..9 Filter Pills (EXACT 8 EVEN = 2x4 / 4x2 / 8x1) */}
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-1.5">
                  {[
                    { id: 'all', label: `Tất cả (${hanziStats.totalUniqueChars})` },
                    { id: '1', label: `Bậc 1 (${hanziStats.byBand[1]})` },
                    { id: '2', label: `Bậc 2 (${hanziStats.byBand[2]})` },
                    { id: '3', label: `Bậc 3 (${hanziStats.byBand[3]})` },
                    { id: '4', label: `Bậc 4 (${hanziStats.byBand[4]})` },
                    { id: '5', label: `Bậc 5 (${hanziStats.byBand[5]})` },
                    { id: '6', label: `Bậc 6 (${hanziStats.byBand[6]})` },
                    { id: '7', label: `Bậc 7–9 (${hanziStats.byBand[7]})` }
                  ].map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => {
                        setHanziBandFilter(b.id);
                        setHanziVisibleLimit(60);
                      }}
                      className={`px-2 py-1.5 rounded-xl text-[10.5px] font-black border cursor-pointer truncate ${
                        hanziBandFilter === b.id
                          ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white border-cyan-300 shadow'
                          : 'bg-slate-950 border-white/10 text-slate-300 hover:text-white'
                      }`}
                    >
                      {b.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* High-Density All-Hanzi Cards Grid (100% EVEN columns: 2 -> 4 -> 6 -> 8) */}
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2">
                {filteredVocabHanzi.slice(0, hanziVisibleLimit).map((item) => {
                  const isSelected = activeChar === item.char;
                  const isDone = Boolean(masteryMap[item.char]);
                  return (
                    <button
                      key={item.char}
                      type="button"
                      onClick={() => {
                        const firstWord = item.words[0]?.hanzi || item.char;
                        handleSelectCharacter(item.char, firstWord);
                        boardStageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                      }}
                      title={`${item.char} (${item.pinyin}) [${item.hanViet}] — ${item.meaning}`}
                      className={`p-2 rounded-2xl border text-center cursor-pointer transition-colors flex flex-col items-center justify-between gap-0.5 relative ${
                        isSelected
                          ? 'bg-gradient-to-b from-amber-500/30 to-rose-500/25 border-amber-300 shadow-lg'
                          : isDone
                            ? 'bg-emerald-950/30 border-emerald-400/45 hover:border-emerald-300'
                            : 'bg-slate-950/90 border-white/10 hover:border-cyan-400/60 hover:bg-slate-900'
                      }`}
                    >
                      <div className="w-full flex items-center justify-between text-[8.5px] font-black">
                        <span className="text-cyan-300">B{item.hsk30Band >= 7 ? '7+' : item.hsk30Band}</span>
                        <span>{isDone ? '✅' : item.isHandwriteRequired ? '✍️' : ''}</span>
                      </div>
                      <div className="text-2xl sm:text-3xl font-black text-white leading-tight">{item.char}</div>
                      <div className="text-[10px] font-mono-code text-cyan-200 truncate w-full">{item.pinyin || '—'}</div>
                      <div className="text-[9px] text-amber-300/90 font-bold truncate w-full">{item.hanViet || item.meaning || ''}</div>
                    </button>
                  );
                })}
              </div>

              {filteredVocabHanzi.length > hanziVisibleLimit && (
                <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setHanziVisibleLimit((n) => n + 80)}
                    className="px-4 py-2 rounded-2xl bg-slate-950 hover:bg-slate-800 border border-cyan-400/45 text-cyan-200 text-xs font-black cursor-pointer"
                  >
                    👁️ Nạp Thêm (+80 / Còn {filteredVocabHanzi.length - hanziVisibleLimit} chữ)
                  </button>
                  <button
                    type="button"
                    onClick={() => setHanziVisibleLimit(filteredVocabHanzi.length)}
                    className="px-4 py-2 rounded-2xl bg-slate-950 hover:bg-slate-800 border border-white/15 text-slate-300 text-xs font-bold cursor-pointer"
                  >
                    Hiển Thị Toàn Bộ ({filteredVocabHanzi.length})
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB B: PRACTICE BY FULL 2,310+ VOCABULARY WORDS */}
          {libraryTab === 'vocab_words' && (
            <div className="space-y-4">
              <div className="flex flex-col items-center text-center gap-1.5">
                <h3 className="text-lg sm:text-xl font-black text-white">
                  📚 Tập Viết Theo Bộ Từ Vựng HSK Đầy Đủ ({filteredVocabWords.length.toLocaleString('en-US')} Từ)
                </h3>
                <p className="text-xs text-slate-300">
                  Bấm vào bất kỳ từ vựng nào để nạp trọn vẹn mọi Hán tự trong từ đó lên bảng ô Mễ &amp; tự động chuyển từng chữ nối tiếp!
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-2">
                <div className="md:col-span-6 relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={vocabSearch}
                    onChange={(e) => {
                      setVocabSearch(e.target.value);
                      setVocabVisibleLimit(40);
                    }}
                    placeholder="Tìm từ ghép theo Hán tự, Pinyin, Hán-Việt, nghĩa Việt hoặc Tiếng Anh..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-950 border border-white/15 text-xs sm:text-sm text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div className="md:col-span-3">
                  <select
                    value={vocabHskFilter}
                    onChange={(e) => {
                      setVocabHskFilter(e.target.value);
                      setVocabVisibleLimit(40);
                    }}
                    className="w-full px-3 py-2.5 rounded-2xl bg-slate-950 border border-white/15 text-xs font-bold text-white"
                  >
                    <option value="all">🌐 Mọi cấp HSK (1–9)</option>
                    <option value="1">🌱 HSK 1</option>
                    <option value="2">🐣 HSK 2</option>
                    <option value="3">🚀 HSK 3</option>
                    <option value="4">🔭 HSK 4</option>
                    <option value="5">🦖 HSK 5</option>
                    <option value="6">👑 HSK 6</option>
                    <option value="7">🏆 HSK 3.0 Bậc 7–9</option>
                  </select>
                </div>
                <div className="md:col-span-3">
                  <select
                    value={vocabTopicFilter}
                    onChange={(e) => {
                      setVocabTopicFilter(e.target.value);
                      setVocabVisibleLimit(40);
                    }}
                    className="w-full px-3 py-2.5 rounded-2xl bg-slate-950 border border-white/15 text-xs font-bold text-white"
                  >
                    <option value="all">🗂️ Mọi Chủ Đề (18 Chủ Đề Cơ Bản → Nâng Cao)</option>
                    {vocabMasterDir.tiers.map((tier) => (
                      <optgroup key={tier.id} label={`${tier.icon} ${tier.roman} — ${tier.shortLabel}`}>
                        {tier.themes.map((th) => (
                          <option key={th.id} value={th.id}>
                            {th.code}. {th.title} ({th.count} từ)
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {filteredVocabWords.slice(0, vocabVisibleLimit).map((entry) => {
                  const chars = extractChineseChars(entry.hanzi);
                  const allCharsDone = chars.length > 0 && chars.every((c) => Boolean(masteryMap[c]));
                  return (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => {
                        handleSelectCharacter(chars[0] || '好', entry.hanzi);
                        speakChineseWord(entry.hanzi, entry.meaning, { slow: false, bilingual: false });
                        boardStageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                      }}
                      className={`p-3 rounded-2xl border text-left cursor-pointer transition flex flex-col justify-between gap-1.5 ${
                        phraseInput === entry.hanzi
                          ? 'bg-gradient-to-br from-amber-500/25 to-rose-500/20 border-amber-400 shadow-lg'
                          : allCharsDone
                            ? 'bg-emerald-950/25 border-emerald-400/40 hover:border-emerald-300'
                            : 'bg-slate-950/90 border-white/10 hover:border-amber-400/50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-lg font-black text-white flex items-baseline gap-1.5 flex-wrap">
                            <span>{entry.hanzi}</span>
                            {entry.traditional && entry.traditional !== entry.hanzi && (
                              <span className="text-xs font-bold text-slate-400">({entry.traditional})</span>
                            )}
                          </div>
                          <div className="text-[11px] font-mono-code text-cyan-300 truncate">{entry.pinyin}</div>
                          {entry.viPhonetic && (
                            <div className="text-[10px] font-bold text-pink-300 truncate">🗣️ {entry.viPhonetic}</div>
                          )}
                        </div>
                        <span className="px-2 py-0.5 rounded-lg bg-slate-900 border border-white/10 text-[10px] font-black text-amber-300 shrink-0">
                          HSK {entry.hsk}
                        </span>
                      </div>
                      <div className="text-xs text-slate-200 font-semibold line-clamp-1">{entry.meaning}</div>
                      <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-white/[0.06]">
                        <span className="truncate">{entry.hanViet || entry.topic}</span>
                        <span className="text-amber-300 font-black shrink-0">
                          {allCharsDone ? '✅ Đã tập' : `Viết ${chars.length} chữ ✍️`}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {filteredVocabWords.length > vocabVisibleLimit && (
                <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setVocabVisibleLimit((n) => n + 60)}
                    className="px-4 py-2 rounded-2xl bg-slate-950 hover:bg-slate-800 border border-amber-400/45 text-amber-200 text-xs font-black cursor-pointer"
                  >
                    👁️ Nạp Thêm (+60 / Còn {filteredVocabWords.length - vocabVisibleLimit} từ)
                  </button>
                  <button
                    type="button"
                    onClick={() => setVocabVisibleLimit(Math.min(filteredVocabWords.length, vocabVisibleLimit + 400))}
                    className="px-4 py-2 rounded-2xl bg-slate-950 hover:bg-slate-800 border border-white/15 text-slate-300 text-xs font-bold cursor-pointer"
                  >
                    Nạp Nhanh (+400 từ)
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB C: ALL 214 KANGXI RADICALS ENCYCLOPEDIA */}
          {libraryTab === 'radicals' && (
          <div className="space-y-4">
          <div className="flex flex-col items-center text-center gap-3">
            <div className="space-y-1 max-w-3xl">
              <h3 className="text-lg sm:text-xl font-black text-white inline-flex items-center justify-center gap-2">
                <Compass className="w-5 h-5 text-amber-300 shrink-0" />
                <span>Trọn Bộ 214 Bộ Thủ Khang Hy Đầy Đủ Nhất (康熙 214 部首)</span>
              </h3>
              <p className="text-xs text-slate-400">
                Đang hiển thị <strong className="text-amber-300">{filteredRadicals.length}</strong> / 214 bộ thủ (Từ 1 nét đến 17 nét). Bấm vào bất kỳ bộ nào để phát âm &amp; nạp vào Studio luyện viết từng nét ở trên!
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 w-full max-w-2xl">
              {[
                { id: 'all', label: 'Tất cả (214)' },
                { id: 'core', label: '60 Bộ Hay Gặp' },
                { id: 'practiced', label: `Đã viết (${practicedRadicalsCount})` },
                { id: 'unpracticed', label: `Chưa viết (${214 - practicedRadicalsCount})` }
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setMasteredFilter(f.id)}
                  className={`w-full px-2.5 py-2 rounded-xl text-[11px] font-black border cursor-pointer transition text-center truncate ${
                    masteredFilter === f.id
                      ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                      : 'bg-slate-950 border-white/10 text-slate-300 hover:text-white'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Search Bar + 18 Equal-Width Stroke Filter Pills (EVEN: 2x9 mobile / 6x3 desktop) */}
          <div className="space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={radSearch}
                onChange={(e) => setRadSearch(e.target.value)}
                placeholder="Tìm theo số thứ tự (1–214), mặt chữ (氵, 亻), tên Hán-Việt (nhân, thủy, mộc...), Pinyin hoặc nghĩa..."
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-950 border border-white/15 text-xs sm:text-sm text-white text-center focus:outline-none focus:border-amber-400"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-6 gap-1.5 w-full">
              <button
                type="button"
                onClick={() => setStrokeFilter('all')}
                className={`w-full px-2 py-2 rounded-xl text-[11px] font-black border cursor-pointer text-center ${
                  strokeFilter === 'all'
                    ? 'bg-amber-500 text-slate-950 border-amber-300'
                    : 'bg-slate-950 border-white/10 text-slate-300 hover:text-white'
                }`}
              >
                Mọi số nét (214)
              </button>
              {KANGXI_STROKE_GROUPS.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStrokeFilter(String(st))}
                  className={`w-full px-2 py-1.5 rounded-xl text-[11px] font-black border cursor-pointer text-center ${
                    String(strokeFilter) === String(st)
                      ? 'bg-rose-500 text-white border-rose-300'
                      : 'bg-slate-950 border-white/10 text-slate-300 hover:text-white'
                  }`}
                >
                  {st} nét
                </button>
              ))}
            </div>
          </div>

          {/* 214 Radicals Grid (100% EVEN columns: 1 -> 2 -> 4) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
            {filteredRadicals.slice(0, radVisibleLimit).map((r) => {
              const isSelected = activeChar === r.rad;
              const isPracticed = Boolean(masteryMap[r.rad]);
              return (
                <div
                  key={r.id}
                  onClick={() => {
                    handleSelectCharacter(r.rad, r.rad);
                    boardStageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }}
                  className={`rounded-2xl p-3.5 border cursor-pointer transition space-y-2 ${
                    isSelected
                      ? 'bg-gradient-to-br from-amber-500/20 to-rose-500/15 border-amber-400 shadow-lg'
                      : isPracticed
                      ? 'bg-emerald-950/25 border-emerald-500/35 hover:border-emerald-400'
                      : 'bg-slate-950/90 border-white/10 hover:border-amber-400/50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-11 h-11 rounded-xl bg-gradient-to-br from-rose-500/25 to-amber-500/20 border border-amber-400/40 flex items-center justify-center text-2xl font-black text-white shrink-0">
                        {r.rad}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-mono-code text-slate-400">#{r.id}</span>
                          <span className="text-sm font-black text-amber-300 truncate">{r.hv}</span>
                          {r.variants && (
                            <span className="text-[11px] font-black text-cyan-300">({r.variants})</span>
                          )}
                        </div>
                        <div className="text-[11px] font-mono-code text-cyan-200">
                          {r.pinyin} • {r.strokes} nét
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {isPracticed && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                      <Volume2 className="w-4 h-4 text-rose-300" />
                    </div>
                  </div>

                  <div className="text-xs text-slate-200 font-semibold leading-snug">{r.meaning}</div>

                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/[0.06] text-[11px]">
                    <span className="text-slate-400 truncate">
                      Mẫu: <strong className="text-white">{r.ex}</strong>
                    </span>
                    <span className="text-amber-300 font-black shrink-0">Tập viết ✍️</span>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredRadicals.length > radVisibleLimit && (
            <div className="flex flex-wrap items-center justify-center gap-2 pt-3">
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

          {/* TAB D (4TH EVEN TAB): SUPER-INTELLIGENCE SM-2 QUEUE, WEAKEST HEATMAP & CLOUD HISTORY */}
          {libraryTab === 'ai_sm2' && (
            <div className="space-y-5">
              {/* EXACT 4 EVEN SM-2 & CALLIGRAPHY METRICS */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
                <div className="rounded-2xl bg-slate-950/90 border border-cyan-400/30 p-3.5 text-center space-y-1">
                  <div className="text-[10.5px] font-bold text-slate-400 uppercase">Tổng Lượt Viết</div>
                  <div className="text-2xl font-black text-cyan-300 font-mono-code">
                    {cloudProfile?.summary?.totalAttempts || 0}
                  </div>
                  <div className="text-[10.5px] text-slate-300">{cloudProfile?.summary?.totalChars || 0} chữ độc nhất</div>
                </div>
                <div className="rounded-2xl bg-slate-950/90 border border-emerald-400/30 p-3.5 text-center space-y-1">
                  <div className="text-[10.5px] font-bold text-slate-400 uppercase">Tỷ Lệ 0 Lỗi</div>
                  <div className="text-2xl font-black text-emerald-300 font-mono-code">
                    {cloudProfile?.summary?.perfectRatePct || 0}%
                  </div>
                  <div className="text-[10.5px] text-slate-300">{cloudProfile?.summary?.totalPerfect || 0} lượt hoàn hảo</div>
                </div>
                <div className="rounded-2xl bg-slate-950/90 border border-amber-400/30 p-3.5 text-center space-y-1">
                  <div className="text-[10.5px] font-bold text-slate-400 uppercase">Điểm Bút Pháp TB</div>
                  <div className="text-2xl font-black text-amber-300 font-mono-code">
                    {cloudProfile?.summary?.avgScore || 0}/100
                  </div>
                  <div className="text-[10.5px] text-amber-200 font-bold">{rankBadge.emoji} {rankBadge.label}</div>
                </div>
                <div className="rounded-2xl bg-slate-950/90 border border-fuchsia-400/30 p-3.5 text-center space-y-1">
                  <div className="text-[10.5px] font-bold text-slate-400 uppercase">Đến Hạn Ôn SM-2</div>
                  <div className="text-2xl font-black text-fuchsia-300 font-mono-code">
                    {cloudProfile?.summary?.dueReviewCount || 0}
                  </div>
                  <div className="text-[10.5px] text-slate-300">{cloudProfile?.summary?.weakCount || 0} chữ cần luyện thêm</div>
                </div>
              </div>

              {/* EXACT 4 EVEN AI RECOMMENDED CALLIGRAPHY DRILLS (2x2) */}
              <div className="space-y-2">
                <h4 className="text-xs sm:text-sm font-black text-fuchsia-200 uppercase tracking-wider flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-amber-300" />
                  <span>4 Bài Luyện Thông Minh Do AI Tạo Từ Dữ Liệu Thực Tế Của Bạn</span>
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {(cloudProfile?.recommendedDrills || []).slice(0, 4).map((drill) => (
                    <div
                      key={drill.id}
                      className="rounded-2xl bg-slate-950/90 border border-white/10 p-4 flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="px-2.5 py-0.5 rounded-full bg-fuchsia-500/20 border border-fuchsia-400/40 text-[10px] font-black text-fuchsia-200">
                            {drill.badge}
                          </span>
                          <span className="font-mono-code text-xs font-black text-amber-300">{drill.targetText}</span>
                        </div>
                        <div className="text-sm font-black text-white flex items-center gap-1.5">
                          <span>{drill.emoji}</span>
                          <span>{drill.title}</span>
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed">{drill.reason}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleLaunchDrill(drill)}
                        className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-cyan-500/25 to-emerald-500/25 hover:from-cyan-500/40 hover:to-emerald-500/40 border border-cyan-400/45 text-white text-xs font-black cursor-pointer transition"
                      >
                        ✍️ Nạp Lên Bảng Viết Ngay
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* SM-2 DUE QUEUE & WEAKEST CHARS HEATMAP (2 EVEN COLUMNS) */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
                <div className="rounded-2xl bg-slate-950/85 border border-fuchsia-400/25 p-4 space-y-2.5">
                  <div className="text-xs font-black text-fuchsia-300 uppercase">
                    🔔 Hàng Đợi Ôn Tập Giãn Cách SM-2 ({(cloudProfile?.dueQueue || []).length} Chữ)
                  </div>
                  {(cloudProfile?.dueQueue || []).length === 0 ? (
                    <div className="py-5 text-center text-xs text-slate-400">
                      ✨ Tuyệt vời! Chưa có chữ nào quá hạn SM-2 — hãy luyện thêm chữ mới để mở rộng kho trí nhớ!
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {cloudProfile.dueQueue.slice(0, 12).map((item) => (
                        <button
                          key={item.char}
                          type="button"
                          onClick={() => {
                            handleSelectCharacter(item.char, item.char);
                            setSectionFolded('hanzi_stage', false);
                            boardStageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                          }}
                          className="p-2.5 rounded-xl bg-fuchsia-950/35 hover:bg-fuchsia-900/45 border border-fuchsia-400/40 text-center cursor-pointer transition"
                        >
                          <div className="text-2xl font-black text-white">{item.char}</div>
                          <div className="text-[10px] font-mono-code text-amber-300 font-black">{item.lastScore}/100</div>
                          <div className="text-[9.5px] text-fuchsia-200">Ôn ngay ✍️</div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="rounded-2xl bg-slate-950/85 border border-rose-400/25 p-4 space-y-2.5">
                  <div className="text-xs font-black text-rose-300 uppercase">
                    🔥 Bản Đồ Chữ Hay Sai Nét Cần Khắc Phục ({(cloudProfile?.weakestChars || []).length} Chữ)
                  </div>
                  {(cloudProfile?.weakestChars || []).length === 0 ? (
                    <div className="py-5 text-center text-xs text-slate-400">
                      🏆 Đỉnh cao! Tất cả các chữ bạn đã luyện đều đạt độ chính xác cao!
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {cloudProfile.weakestChars.slice(0, 12).map((item) => (
                        <button
                          key={item.char}
                          type="button"
                          onClick={() => {
                            setPracticeMode('guided');
                            handleSelectCharacter(item.char, item.char);
                            setSectionFolded('hanzi_stage', false);
                            boardStageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                          }}
                          className="p-2.5 rounded-xl bg-rose-950/35 hover:bg-rose-900/45 border border-rose-400/40 text-center cursor-pointer transition"
                        >
                          <div className="text-2xl font-black text-white">{item.char}</div>
                          <div className="text-[10px] font-mono-code text-rose-200 font-black">
                            {item.lastScore}đ • {item.totalMistakes} lỗi
                          </div>
                          <div className="text-[9.5px] text-amber-300">Sửa nét 🎯</div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* RECENT CLOUD PRACTICE SESSIONS */}
              {(cloudProfile?.recentSessions || []).length > 0 && (
                <div className="rounded-2xl bg-slate-950/85 border border-white/10 p-4 space-y-2.5">
                  <div className="text-xs font-black text-cyan-300 uppercase">
                    ☁️ Nhật Ký Phiên Luyện Viết Đồng Bộ Cloudflare SQLite ({cloudProfile.recentSessions.length})
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-1">
                    {cloudProfile.recentSessions.slice(0, 12).map((ses) => (
                      <div
                        key={ses.id}
                        className="px-3 py-2 rounded-xl bg-slate-900/90 border border-white/10 flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-xl font-black text-white shrink-0">{ses.char}</span>
                          <div className="min-w-0">
                            <div className="font-bold text-slate-100 truncate">{ses.targetText}</div>
                            <div className="text-[10px] text-slate-400">
                              {ses.strokes} nét • {ses.mistakes} lỗi • {Math.max(1, Math.round(ses.durationMs / 1000))}s
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="px-2 py-0.5 rounded-lg bg-cyan-500/15 border border-cyan-400/35 font-mono-code font-black text-cyan-200">
                            {ses.score}đ
                          </span>
                          <span className="px-2 py-0.5 rounded-lg bg-amber-500/15 border border-amber-400/35 font-black text-amber-200">
                            +{ses.starsEarned}⭐
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
          </div>
        </FoldableSection>
      )}
    </div>
  );
}
