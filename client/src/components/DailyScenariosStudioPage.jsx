import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Database,
  Heart,
  Loader2,
  Mic,
  MicOff,
  PenTool,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Volume2,
  VolumeX,
  X
} from 'lucide-react';
import {
  fetchScenarioThemes,
  fetchScenariosPage,
  fetchScenarioDetail,
  saveScenarioProgress,
  toggleScenarioSavedWord
} from '../services/dailyScenariosApi.js';
import { speakChineseWord, speakWord, stopSpeaking } from '../services/nativeSpeechEngine.js';
import { loadHanziStrokeData } from '../utils/hanziStrokeLoader.js';
import { openInChineseWritingStudio } from '../utils/hanziWritingCatalog.js';
import { awardLearningStars } from '../services/learningProgressHub.js';

const SPEED_LIST = [
  { label: '0.7×', rate: 0.7 },
  { label: '1×', rate: 0.95 },
  { label: '1.2×', rate: 1.18 }
];

function extractFirstHanziChars(str) {
  const matches = String(str || '').match(/[\u4e00-\u9fff]/g);
  return matches ? Array.from(new Set(matches)) : [];
}

function scoreSpokenOverlap(expectedZh, spokenRaw) {
  const cleanExp = String(expectedZh || '').replace(/[^\u4e00-\u9fff]/g, '');
  const cleanSpk = String(spokenRaw || '').replace(/[^\u4e00-\u9fff]/g, '');
  if (!cleanExp || !cleanSpk) return 0;
  let hits = 0;
  const pool = cleanSpk.split('');
  for (const ch of cleanExp) {
    const idx = pool.indexOf(ch);
    if (idx >= 0) {
      hits += 1;
      pool.splice(idx, 1);
    }
  }
  return Math.min(100, Math.round((hits / cleanExp.length) * 100));
}

/**
 * Crisp lightweight illustrated SVG scene fallback whenever an external photo fails or loads slowly.
 */
function FallbackSceneBackdrop({ themeId, titleZh }) {
  const palettes = {
    delivery_rider: ['#1e1b4b', '#312e81', '#f59e0b'],
    cafe_boba: ['#3b0764', '#701a75', '#f472b6'],
    restaurant_food: ['#450a0a', '#7f1d1d', '#fb923c'],
    supermarket_market: ['#064e3b', '#065f46', '#34d399'],
    transport_metro: ['#083344', '#155e75', '#22d3ee'],
    hospital_health: ['#042f2e', '#115e59', '#2dd4bf'],
    festivals_culture: ['#450a0a', '#7c2d12', '#fbbf24']
  };
  const [c1, c2, accent] = palettes[themeId] || ['#17133a', '#2e1065', '#38bdf8'];
  return (
    <svg viewBox="0 0 960 420" className="w-full h-full object-cover" aria-hidden="true">
      <defs>
        <linearGradient id={`scnBg_${themeId}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={c1} />
          <stop offset="100%" stopColor={c2} />
        </linearGradient>
      </defs>
      <rect width="960" height="420" fill={`url(#scnBg_${themeId})`} />
      <circle cx="820" cy="86" r="52" fill={accent} opacity="0.24" />
      <rect x="64" y="130" width="160" height="210" rx="14" fill="#0f172a" opacity="0.55" />
      <rect x="250" y="96" width="190" height="244" rx="14" fill="#0f172a" opacity="0.45" />
      <rect x="470" y="142" width="170" height="198" rx="14" fill="#0f172a" opacity="0.52" />
      <rect x="670" y="114" width="210" height="226" rx="14" fill="#0f172a" opacity="0.4" />
      <rect x="0" y="330" width="960" height="90" fill="#090d1f" opacity="0.72" />
      <text x="480" y="210" textAnchor="middle" fill="#f8fafc" opacity="0.18" fontSize="42" fontWeight="900">
        {titleZh || '日常情景'}
      </text>
    </svg>
  );
}

/**
 * Embedded mini Hanzi Stroke Animator Box inside the right-hand Dictionary Drawer ("NÉT VIẾT").
 */
function MiniStrokePreviewBox({ wordZh, onOpenFullWriting }) {
  const chars = useMemo(() => extractFirstHanziChars(wordZh), [wordZh]);
  const [selectedChar, setSelectedChar] = useState(() => chars[0] || '');
  const [strokeCount, setStrokeCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const hostRef = useRef(null);
  const writerRef = useRef(null);

  useEffect(() => {
    setSelectedChar(chars[0] || '');
  }, [chars]);

  useEffect(() => {
    let cancelled = false;
    if (!selectedChar || !hostRef.current) return undefined;
    setLoading(true);
    hostRef.current.innerHTML = '';
    writerRef.current = null;

    Promise.all([
      import('hanzi-writer'),
      loadHanziStrokeData(selectedChar).catch(() => null)
    ])
      .then(([hwMod, charData]) => {
        if (cancelled || !hostRef.current) return;
        const HanziWriter = hwMod?.default || hwMod;
        if (!HanziWriter || !charData) {
          setStrokeCount(0);
          setLoading(false);
          return;
        }
        setStrokeCount(Array.isArray(charData.strokes) ? charData.strokes.length : 0);
        const writer = HanziWriter.create(hostRef.current, selectedChar, {
          width: 112,
          height: 112,
          padding: 8,
          showOutline: true,
          showCharacter: true,
          strokeColor: '#f8fafc',
          outlineColor: 'rgba(148, 163, 184, 0.35)',
          radicalColor: '#fbbf24',
          strokeAnimationSpeed: 1.15,
          delayBetweenStrokes: 160,
          charDataLoader: async () => charData
        });
        writerRef.current = writer;
        setLoading(false);
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedChar]);

  const handleAnimate = () => {
    try {
      writerRef.current?.animateCharacter();
    } catch {}
  };

  if (chars.length === 0) return null;

  return (
    <div className="rounded-2xl border border-emerald-400/30 bg-[#101831] p-3 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10.5px] font-black uppercase tracking-wider text-emerald-300">
          NÉT VIẾT {strokeCount > 0 ? `• ${strokeCount} NÉT` : ''}
        </span>
        {chars.length > 1 && (
          <div className="flex items-center gap-1">
            {chars.slice(0, 4).map((ch) => (
              <button
                key={ch}
                type="button"
                onClick={() => setSelectedChar(ch)}
                className={`w-6 h-6 rounded-lg text-xs font-black border cursor-pointer transition ${
                  selectedChar === ch
                    ? 'bg-amber-400 text-slate-950 border-amber-300'
                    : 'bg-slate-900 text-slate-200 border-white/15 hover:border-amber-300/60'
                }`}
              >
                {ch}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center gap-3">
        <div className="relative w-[116px] h-[116px] shrink-0 rounded-xl border border-amber-400/45 bg-[#090e21] flex items-center justify-center overflow-hidden">
          <svg viewBox="0 0 116 116" className="absolute inset-0 w-full h-full pointer-events-none opacity-35">
            <line x1="58" y1="0" x2="58" y2="116" stroke="#f59e0b" strokeDasharray="3 3" />
            <line x1="0" y1="58" x2="116" y2="58" stroke="#f59e0b" strokeDasharray="3 3" />
            <line x1="0" y1="0" x2="116" y2="116" stroke="#f59e0b" strokeDasharray="3 3" />
            <line x1="116" y1="0" x2="0" y2="116" stroke="#f59e0b" strokeDasharray="3 3" />
          </svg>
          <div ref={hostRef} className="relative z-10 w-[112px] h-[112px]" />
          {loading && (
            <Loader2 className="w-5 h-5 text-amber-300 animate-spin absolute z-20" />
          )}
          {strokeCount > 0 && (
            <span className="absolute bottom-1 right-1 z-20 px-1.5 py-0.5 rounded bg-slate-950/90 border border-white/15 text-[9px] font-black text-amber-200">
              {strokeCount} nét
            </span>
          )}
        </div>

        <div className="flex-1 grid grid-cols-1 gap-2">
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={handleAnimate}
              className="px-2.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black flex items-center justify-center gap-1 cursor-pointer shadow"
            >
              <Play className="w-3 h-3 fill-current" />
              <span>Vẽ</span>
            </button>
            <button
              type="button"
              onClick={handleAnimate}
              className="px-2 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/15 text-slate-200 text-xs font-black flex items-center justify-center cursor-pointer"
              title="Vẽ lại thứ tự nét"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
          <button
            type="button"
            onClick={() => onOpenFullWriting?.(wordZh)}
            className="w-full px-2.5 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/45 text-cyan-100 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <PenTool className="w-3.5 h-3.5" />
            <span>✍️ Tập viết</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default function DailyScenariosStudioPage({ addToast, onNavigateTab }) {
  // Lobby state (strictly loaded from SQLite API!)
  const [themesMeta, setThemesMeta] = useState({
    totalScenarios: 0,
    themeCount: 0,
    totalCompleted: 0,
    totalFavorites: 0,
    savedWordsCount: 0,
    themes: []
  });
  const [selectedTheme, setSelectedTheme] = useState('all');
  const [selectedHsk, setSelectedHsk] = useState(0);
  const [searchInput, setSearchInput] = useState('');
  const [appliedQuery, setAppliedQuery] = useState('');
  const [favoriteOnly, setFavoriteOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [listData, setListData] = useState({ total: 0, totalPages: 1, items: [] });
  const [loadingLobby, setLoadingLobby] = useState(true);
  const [lobbyError, setLobbyError] = useState('');

  // Active Story Player state
  const [activeScenario, setActiveScenario] = useState(null);
  const [loadingScenario, setLoadingScenario] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [selectedChoices, setSelectedChoices] = useState({});
  const [showPinyin, setShowPinyin] = useState(true);
  const [showTranslation, setShowTranslation] = useState(true);
  const [showDictDrawer, setShowDictDrawer] = useState(true);
  const [autoAudio, setAutoAudio] = useState(false);
  const [showGrammarTip, setShowGrammarTip] = useState(false);
  const [speedIdx, setSpeedIdx] = useState(1);
  const [brokenImages, setBrokenImages] = useState({});

  // Right Dictionary Drawer state
  const [selectedToken, setSelectedToken] = useState(null);
  const [dictSearchInput, setDictSearchInput] = useState('');
  const [dictSearchResult, setDictSearchResult] = useState(null);
  const [savedWordsMap, setSavedWordsMap] = useState({});

  // Shadowing / Voice recognition state
  const [isRecording, setIsRecording] = useState(false);
  const [spokenResult, setSpokenResult] = useState(null);
  const recognitionRef = useRef(null);

  const loadThemes = useCallback(async () => {
    try {
      const res = await fetchScenarioThemes();
      if (res?.ok) {
        setThemesMeta({
          totalScenarios: Number(res.totalScenarios) || 0,
          themeCount: Number(res.themeCount) || 0,
          totalCompleted: Number(res.totalCompleted) || 0,
          totalFavorites: Number(res.totalFavorites) || 0,
          savedWordsCount: Number(res.savedWordsCount) || 0,
          themes: Array.isArray(res.themes) ? res.themes : []
        });
      }
    } catch {}
  }, []);

  const loadScenarios = useCallback(async () => {
    setLoadingLobby(true);
    setLobbyError('');
    try {
      const res = await fetchScenariosPage({
        theme: selectedTheme,
        hsk: selectedHsk,
        q: appliedQuery,
        favoriteOnly,
        page,
        limit: 16
      });
      if (res?.ok) {
        setListData({
          total: Number(res.total) || 0,
          totalPages: Number(res.totalPages) || 1,
          items: Array.isArray(res.items) ? res.items : []
        });
      } else {
        setLobbyError(res?.error || 'Không thể tải danh sách tình huống từ CSDL.');
      }
    } catch (err) {
      setLobbyError(err?.message || 'Lỗi kết nối CSDL tình huống SQLite.');
    } finally {
      setLoadingLobby(false);
    }
  }, [selectedTheme, selectedHsk, appliedQuery, favoriteOnly, page]);

  useEffect(() => {
    loadThemes();
  }, [loadThemes]);

  useEffect(() => {
    loadScenarios();
  }, [loadScenarios]);

  useEffect(() => {
    return () => {
      stopSpeaking();
      try {
        recognitionRef.current?.stop();
      } catch {}
    };
  }, []);

  const openScenario = useCallback(async (scenarioId) => {
    setLoadingScenario(true);
    setSpokenResult(null);
    setDictSearchResult(null);
    try {
      const res = await fetchScenarioDetail(scenarioId);
      if (!res?.ok || !res.scenario) {
        addToast?.(`⚠️ ${res?.error || 'Không tìm thấy bài tình huống này.'}`, 'error');
        return;
      }
      setActiveScenario(res.scenario);
      setStepIdx(0);
      setSelectedChoices({});
      const nextSaved = {};
      (res.savedWords || []).forEach((w) => {
        if (w?.zh) nextSaved[w.zh] = true;
      });
      setSavedWordsMap(nextSaved);

      // Auto-select first rich Chinese word in Turn 1 (e.g. "骂" in Flagship #1) for instant right-hand Dictionary view!
      const firstTurns = res.scenario.turns || [];
      const t0Tokens = firstTurns[0]?.tokens || [];
      const richHit =
        t0Tokens.find((tk) => tk.zh === '骂') ||
        t0Tokens.find((tk) => tk.defs && tk.defs.length > 0 && /[\u4e00-\u9fff]/.test(tk.zh)) ||
        t0Tokens.find((tk) => /[\u4e00-\u9fff]/.test(tk.zh)) ||
        null;
      setSelectedToken(richHit);
    } catch (err) {
      addToast?.(`⚠️ ${err?.message || 'Không thể tải bài tình huống.'}`, 'error');
    } finally {
      setLoadingScenario(false);
    }
  }, [addToast]);

  const currentTurn = useMemo(() => {
    if (!activeScenario || !Array.isArray(activeScenario.turns)) return null;
    return activeScenario.turns[stepIdx] || activeScenario.turns[0] || null;
  }, [activeScenario, stepIdx]);

  const activeDictEntry = dictSearchResult || selectedToken;

  // Auto-read dialogue when autoAudio is enabled
  useEffect(() => {
    if (autoAudio && currentTurn?.zh) {
      speakChineseWord(currentTurn.zh, '', { bilingual: false, slow: speedIdx === 0 });
    }
  }, [autoAudio, currentTurn?.zh, speedIdx]);

  const speakZh = (text) => {
    if (!text) return;
    speakChineseWord(String(text), '', { bilingual: false, slow: speedIdx === 0 });
  };

  const handleToggleFavorite = async () => {
    if (!activeScenario) return;
    const nextFav = !activeScenario.isFavorite;
    setActiveScenario((prev) => (prev ? { ...prev, isFavorite: nextFav } : prev));
    try {
      await saveScenarioProgress(activeScenario.id, { isFavorite: nextFav });
      loadThemes();
      addToast?.(nextFav ? '❤️ Đã lưu vào mục Yêu thích (SQLite)!' : '🤍 Đã bỏ khỏi Yêu thích.', 'info');
    } catch {}
  };

  const handlePickChoice = async (choice) => {
    if (!activeScenario || !currentTurn) return;
    setSelectedChoices((prev) => ({ ...prev, [stepIdx]: choice.key }));
    speakZh(choice.zh);

    if (choice.isBest) {
      const nextMap = { ...selectedChoices, [stepIdx]: choice.key };
      const bestCount = activeScenario.turns.reduce((acc, t, idx) => {
        const pickedKey = nextMap[idx];
        const hit = t.choices?.find((c) => c.key === pickedKey);
        return acc + (hit?.isBest ? 1 : hit?.isAcceptable ? 0.6 : 0);
      }, 0);
      const pct = Math.min(100, Math.round((bestCount / Math.max(1, activeScenario.turns.length)) * 100));
      const isFinalTurn = stepIdx >= activeScenario.turns.length - 1;

      try {
        await saveScenarioProgress(activeScenario.id, {
          step: stepIdx + 1,
          score: pct,
          completed: isFinalTurn
        });
      } catch {}

      if (isFinalTurn) {
        awardLearningStars(5, 'daily_scenarios', `Hoàn thành tình huống ${activeScenario.code}: ${activeScenario.titleVi}`);
        setActiveScenario((prev) => (prev ? { ...prev, completed: true, bestScore: Math.max(prev.bestScore || 0, pct) } : prev));
        loadThemes();
        addToast?.(`🎉 Xuất sắc! Hoàn thành tình huống "${activeScenario.titleVi}" (${pct}%)! +5 ⭐`, 'success');
      }
    }
  };

  const handleToggleSaveWord = async (entry) => {
    if (!entry?.zh) return;
    try {
      const res = await toggleScenarioSavedWord({
        zh: entry.zh,
        pinyin: entry.pinyin || '',
        vi: entry.vi || entry.defs?.[0] || '',
        hsk: entry.hsk || 3,
        scenarioId: activeScenario?.id || ''
      });
      if (res?.ok) {
        setSavedWordsMap((prev) => ({ ...prev, [entry.zh]: Boolean(res.saved) }));
        loadThemes();
        addToast?.(
          res.saved ? `❤️ Đã lưu từ "${entry.zh}" vào sổ từ SQLite!` : `Đã gỡ từ "${entry.zh}" khỏi sổ lưu.`,
          res.saved ? 'success' : 'info'
        );
      }
    } catch (err) {
      addToast?.(`⚠️ ${err?.message || 'Không thể lưu từ.'}`, 'error');
    }
  };

  const handleQuickDictSearch = async () => {
    const q = dictSearchInput.trim();
    if (!q) return;
    // 1. Check current scenario's tokens first
    for (const turn of activeScenario?.turns || []) {
      const hit = (turn.tokens || []).find((t) => t.zh === q || t.zh.includes(q));
      if (hit) {
        setDictSearchResult(hit);
        return;
      }
    }
    // 2. Lazy-load full Chinese dictionary on demand (zero initial boot cost!)
    try {
      const mod = await import('../constants/chineseDictionaryDatabase.js');
      const list = mod.CHINESE_DICTIONARY_DATABASE || mod.default || [];
      const low = q.toLowerCase();
      const found = list.find(
        (w) =>
          w.hanzi === q ||
          w.traditional === q ||
          (w.pinyin || '').toLowerCase() === low ||
          (w.meaning || '').toLowerCase().includes(low)
      );
      if (found) {
        setDictSearchResult({
          zh: found.hanzi,
          traditional: found.traditional || found.hanzi,
          pinyin: found.pinyin || '',
          vi: found.meaning || '',
          pos: found.partOfSpeech || found.topic || 'từ vựng',
          hsk: Number(found.hsk) || 3,
          hanViet: found.hanViet || '',
          freqRank: found.id || 0,
          defs: String(found.meaning || '').split(/[;,]/).map((s) => s.trim()).filter(Boolean),
          extraExample: found.exampleZh
            ? { zh: found.exampleZh, pinyin: found.examplePinyin || '', vi: found.exampleVi || '' }
            : null
        });
        return;
      }
    } catch {}
    addToast?.(`ℹ️ Không tìm thấy từ "${q}". Hãy bấm trực tiếp vào bất kỳ chữ Hán nào trong lời thoại!`, 'info');
  };

  const handleVoiceShadowing = () => {
    if (isRecording) {
      try {
        recognitionRef.current?.stop();
      } catch {}
      setIsRecording(false);
      return;
    }
    const Ctor = typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null;
    if (!Ctor) {
      addToast?.('⚠️ Trình duyệt chưa hỗ trợ Web Speech API. Hãy dùng Chrome/Edge để chấm điểm phát âm!', 'warning');
      return;
    }
    try {
      stopSpeaking();
      const rec = new Ctor();
      rec.lang = 'zh-CN';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onresult = (ev) => {
        const transcript = ev.results?.[0]?.[0]?.transcript || '';
        const pickedKey = selectedChoices[stepIdx];
        const targetChoice = currentTurn?.choices?.find((c) => c.key === pickedKey);
        const expected = targetChoice?.zh || currentTurn?.zh || '';
        const score = scoreSpokenOverlap(expected, transcript);
        setSpokenResult({ transcript, score });
        if (score >= 70) {
          addToast?.(`🎤 Phát âm chuẩn ${score}%! ("${transcript}")`, 'success');
        } else {
          addToast?.(`🎤 Hệ thống nghe: "${transcript}" (${score}%) — thử đọc chậm rõ thanh điệu nhé!`, 'info');
        }
      };
      rec.onerror = () => setIsRecording(false);
      rec.onend = () => setIsRecording(false);
      recognitionRef.current = rec;
      rec.start();
      setIsRecording(true);
    } catch {
      setIsRecording(false);
    }
  };

  const handleJumpToFullWriting = (wordZh) => {
    const clean = String(wordZh || '').trim();
    if (!clean) return;
    openInChineseWritingStudio(clean);
    if (onNavigateTab) {
      onNavigateTab('chinese_writing');
    }
    addToast?.(`✍️ Đã chuyển chữ "${clean}" sang Studio Tập Viết Hán Tự!`, 'success');
  };

  // =========================================================================
  // VIEW 2: VISUAL-NOVEL INTERACTIVE STORY PLAYER (MATCHES REFERENCE LAYOUT!)
  // =========================================================================
  if (activeScenario && currentTurn) {
    const totalSteps = activeScenario.turns.length;
    const pickedKey = selectedChoices[stepIdx];
    const pickedChoice = currentTurn.choices?.find((c) => c.key === pickedKey) || null;
    const imgBroken = Boolean(brokenImages[activeScenario.id]);

    return (
      <div
        data-daily-scenarios-player="true"
        className="w-full mx-auto space-y-3 animate-fadeIn"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-start">
          {/* LEFT STAGE: VISUAL NOVEL + CHOICES + BOTTOM VOICE BAR */}
          <div className={`${showDictDrawer ? 'lg:col-span-8' : 'lg:col-span-12'} space-y-3`}>
            {/* Top HUD Bar matching screenshot */}
            <div className="rounded-2xl border border-amber-400/35 bg-[#121735]/95 px-3 py-2 flex flex-wrap items-center justify-between gap-2 shadow-lg">
              <div className="flex items-center gap-2 min-w-0">
                <button
                  type="button"
                  onClick={() => {
                    stopSpeaking();
                    setActiveScenario(null);
                  }}
                  className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/15 text-slate-200 hover:text-white cursor-pointer shrink-0"
                  title="Quay lại danh sách 1,000 tình huống"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="px-2 py-0.5 rounded-lg bg-amber-400/20 border border-amber-300/45 text-amber-200 text-[10.5px] font-black font-mono-code">
                      #{activeScenario.seq} • {stepIdx + 1}/{totalSteps}
                    </span>
                    <span className="px-2 py-0.5 rounded-lg bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 text-[10px] font-black">
                      HSK {activeScenario.hskLevel} • {activeScenario.cefrLevel}
                    </span>
                    <h1 className="text-sm sm:text-base font-black text-white truncate">
                      {activeScenario.titleZh}
                    </h1>
                  </div>
                  <div className="text-[11px] text-slate-300 truncate">{activeScenario.titleVi}</div>
                </div>
              </div>

              {/* Exact 4 Quick Toggles (拼 / 译 / 📖 / 🔊) */}
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowPinyin((v) => !v)}
                  className={`w-9 h-9 rounded-xl border text-xs font-black cursor-pointer transition ${
                    showPinyin
                      ? 'bg-amber-400 text-slate-950 border-amber-300 shadow'
                      : 'bg-slate-900 text-slate-300 border-white/15'
                  }`}
                  title="Bật/tắt Pinyin trên đầu chữ Hán"
                >
                  拼
                </button>
                <button
                  type="button"
                  onClick={() => setShowTranslation((v) => !v)}
                  className={`w-9 h-9 rounded-xl border text-xs font-black cursor-pointer transition ${
                    showTranslation
                      ? 'bg-emerald-400 text-slate-950 border-emerald-300 shadow'
                      : 'bg-slate-900 text-slate-300 border-white/15'
                  }`}
                  title="Bật/tắt dịch tiếng Việt & Anh"
                >
                  译
                </button>
                <button
                  type="button"
                  onClick={() => setShowDictDrawer((v) => !v)}
                  className={`w-9 h-9 rounded-xl border flex items-center justify-center cursor-pointer transition ${
                    showDictDrawer
                      ? 'bg-cyan-400 text-slate-950 border-cyan-300 shadow'
                      : 'bg-slate-900 text-slate-300 border-white/15'
                  }`}
                  title="Mở/đóng Từ điển & Nét viết"
                >
                  <BookOpen className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setAutoAudio((v) => !v)}
                  className={`w-9 h-9 rounded-xl border flex items-center justify-center cursor-pointer transition ${
                    autoAudio
                      ? 'bg-pink-400 text-slate-950 border-pink-300 shadow'
                      : 'bg-slate-900 text-slate-300 border-white/15'
                  }`}
                  title="Tự động đọc khi sang bước mới"
                >
                  {autoAudio ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* VISUAL SCENE STAGE + CHARACTER TAG + DIALOGUE OVERLAY */}
            <div className="relative rounded-3xl border border-amber-300/35 bg-[#0b1026] overflow-hidden shadow-2xl">
              <div className="relative min-h-[280px] sm:min-h-[340px] flex flex-col justify-between">
                {/* Scene Artwork Backdrop */}
                <div className="absolute inset-0">
                  {!imgBroken && activeScenario.imageUrl ? (
                    <img
                      src={activeScenario.imageUrl}
                      alt={activeScenario.titleVi}
                      onError={() => setBrokenImages((prev) => ({ ...prev, [activeScenario.id]: true }))}
                      className="w-full h-full object-cover opacity-70"
                    />
                  ) : (
                    <FallbackSceneBackdrop themeId={activeScenario.themeId} titleZh={activeScenario.titleZh} />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#090d1f] via-[#090d1f]/55 to-[#090d1f]/35" />
                </div>

                {/* Top Floating Scene Context & Character Glossary Callout (matching "新骑手 · Xīn qí shǒu · tài xế mới") */}
                <div className="relative z-10 p-3.5 sm:p-4 flex flex-wrap items-start justify-between gap-2">
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950/85 border border-white/20 text-[11px] font-bold text-slate-100 shadow-lg">
                    <span>📍</span>
                    <span>{activeScenario.settingVi}</span>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => speakZh(activeScenario.characterTagZh)}
                      className="px-3 py-1.5 rounded-xl bg-slate-950/90 border border-amber-300/60 text-xs font-black text-white shadow-lg flex items-center gap-1.5 cursor-pointer hover:border-amber-200"
                      title="Bấm để nghe phát âm nhân vật"
                    >
                      <span className="text-amber-300">{activeScenario.characterTagZh}</span>
                      <span className="text-slate-400">·</span>
                      <span className="text-cyan-200 font-mono-code text-[11px]">{activeScenario.characterTagPinyin}</span>
                      <span className="text-slate-400">·</span>
                      <span className="text-emerald-200">{activeScenario.characterTagVi}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowGrammarTip((v) => !v)}
                      className="px-2.5 py-1.5 rounded-xl bg-indigo-500/35 border border-indigo-300/45 text-[11px] font-black text-indigo-100 cursor-pointer hover:bg-indigo-500/50"
                    >
                      💡 Ngữ pháp
                    </button>
                  </div>
                </div>

                {showGrammarTip && activeScenario.grammarNote && (
                  <div className="relative z-10 mx-4 rounded-xl bg-indigo-950/95 border border-indigo-400/45 px-3.5 py-2 text-xs text-indigo-100 shadow-lg">
                    💡 <strong>Mẹo giao tiếp:</strong> {activeScenario.grammarNote}
                  </div>
                )}

                {/* Left / Right Step Navigation Arrows */}
                <button
                  type="button"
                  disabled={stepIdx === 0}
                  onClick={() => {
                    setStepIdx((i) => Math.max(0, i - 1));
                    setSpokenResult(null);
                  }}
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-slate-950/85 hover:bg-amber-400 hover:text-slate-950 border border-white/25 text-white flex items-center justify-center shadow-lg cursor-pointer disabled:opacity-30 transition"
                  aria-label="Lượt hội thoại trước"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  disabled={stepIdx >= totalSteps - 1}
                  onClick={() => {
                    setStepIdx((i) => Math.min(totalSteps - 1, i + 1));
                    setSpokenResult(null);
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-slate-950/85 hover:bg-amber-400 hover:text-slate-950 border border-white/25 text-white flex items-center justify-center shadow-lg cursor-pointer disabled:opacity-30 transition"
                  aria-label="Lượt hội thoại tiếp theo"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>

                {/* DIALOGUE SPEECH BOX (Word-Segmented Clickable Hanzi + Ruby Pinyin) */}
                <div className="relative z-10 mx-3 sm:mx-14 mb-3.5 rounded-2xl bg-[#111630]/95 border border-amber-300/45 p-3.5 sm:p-4 shadow-2xl space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-lg bg-rose-500 text-white text-xs font-black shadow">
                        {currentTurn.speaker}
                      </span>
                      <span className="text-[11px] font-bold text-slate-300">{currentTurn.speakerRole}</span>
                      <span className="text-[10px] text-cyan-300 font-bold">(Bấm từng chữ Hán để tra từ điển &amp; nét viết)</span>
                    </div>

                    {/* Speaker + Speed + Favorite Controls */}
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => speakZh(currentTurn.zh)}
                        className="p-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500 hover:text-slate-950 border border-cyan-400/45 text-cyan-200 cursor-pointer transition"
                        title="Nghe câu thoại này"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setSpeedIdx((i) => (i + 1) % SPEED_LIST.length)}
                        className="px-2.5 py-1.5 rounded-xl bg-slate-900 border border-white/15 text-xs font-black text-amber-200 cursor-pointer"
                        title="Đổi tốc độ đọc"
                      >
                        {SPEED_LIST[speedIdx].label}
                      </button>
                      <button
                        type="button"
                        onClick={handleToggleFavorite}
                        className={`p-2 rounded-xl border cursor-pointer transition ${
                          activeScenario.isFavorite
                            ? 'bg-rose-500/25 border-rose-400 text-rose-300'
                            : 'bg-slate-900 border-white/15 text-slate-300 hover:text-rose-300'
                        }`}
                        title="Lưu tình huống yêu thích"
                      >
                        <Heart className={`w-4 h-4 ${activeScenario.isFavorite ? 'fill-current' : ''}`} />
                      </button>
                    </div>
                  </div>

                  {/* Word-Segmented Ruby Dialogue Line */}
                  <div
                    data-scenario-dialogue-tokens="true"
                    className="flex flex-wrap items-end gap-x-1 gap-y-2 leading-none pt-1"
                  >
                    {(currentTurn.tokens || []).map((tk, idx) => {
                      const isHanzi = /[\u4e00-\u9fff]/.test(tk.zh);
                      const isSelected = activeDictEntry?.zh === tk.zh;
                      if (!isHanzi) {
                        return (
                          <span key={`${tk.zh}_${idx}`} className="text-xl sm:text-2xl font-black text-slate-300 pb-0.5">
                            {tk.zh}
                          </span>
                        );
                      }
                      return (
                        <button
                          key={`${tk.zh}_${idx}`}
                          type="button"
                          onClick={() => {
                            setDictSearchResult(null);
                            setSelectedToken(tk);
                            setShowDictDrawer(true);
                            speakZh(tk.zh);
                          }}
                          className={`group flex flex-col items-center px-1.5 py-1 rounded-xl border transition cursor-pointer ${
                            isSelected
                              ? 'bg-rose-500/25 border-rose-400 text-white shadow'
                              : 'bg-transparent border-transparent hover:bg-amber-400/15 hover:border-amber-300/45 text-white'
                          }`}
                        >
                          {showPinyin && (
                            <span className="text-[10.5px] font-mono-code font-bold text-rose-300 mb-0.5">
                              {tk.pinyin || '\u00A0'}
                            </span>
                          )}
                          <span className="text-xl sm:text-2xl font-black tracking-wide">{tk.zh}</span>
                        </button>
                      );
                    })}
                  </div>

                  {showTranslation && (
                    <div className="pt-1 border-t border-white/10 space-y-0.5">
                      <div className="text-sm font-bold text-emerald-200">{currentTurn.vi}</div>
                      {currentTurn.en && (
                        <div className="text-xs text-slate-400 flex items-center justify-between gap-2">
                          <span>🇬🇧 {currentTurn.en}</span>
                          <button
                            type="button"
                            onClick={() => speakWord(currentTurn.en, { repeat: 1 })}
                            className="text-cyan-300 hover:text-cyan-200 font-bold text-[11px] shrink-0 cursor-pointer"
                          >
                            🔊 EN
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* INTERACTIVE RESPONSE CHOICE CARDS (A / B / C — EXACT REFERENCE STYLE!) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
              {(currentTurn.choices || []).map((ch) => {
                const isPicked = pickedKey === ch.key;
                let cardCls = 'bg-[#121836]/95 border-white/15 hover:border-amber-300/65';
                if (isPicked) {
                  cardCls = ch.isBest
                    ? 'bg-emerald-950/75 border-emerald-400 shadow-lg'
                    : ch.isAcceptable
                    ? 'bg-amber-950/65 border-amber-400 shadow-lg'
                    : 'bg-rose-950/70 border-rose-400 shadow-lg';
                }
                return (
                  <div
                    key={ch.key}
                    onClick={() => handlePickChoice(ch)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handlePickChoice(ch);
                      }
                    }}
                    className={`rounded-2xl border p-3.5 flex flex-col justify-between gap-2 transition cursor-pointer ${cardCls}`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`w-6 h-6 rounded-lg text-xs font-black flex items-center justify-center border ${
                            isPicked && ch.isBest
                              ? 'bg-emerald-400 text-slate-950 border-emerald-300'
                              : 'bg-slate-900 text-amber-300 border-amber-300/40'
                          }`}
                        >
                          {ch.key}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            speakZh(ch.zh);
                          }}
                          className="p-1 rounded-lg bg-slate-900/80 text-cyan-300 hover:bg-cyan-500 hover:text-slate-950 cursor-pointer"
                          title="Nghe thử đáp án này"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      {showPinyin && (
                        <div className="text-[11px] font-mono-code font-bold text-rose-300 leading-snug">
                          {ch.pinyin}
                        </div>
                      )}
                      <div className="text-sm sm:text-base font-black text-white leading-snug">{ch.zh}</div>
                      {showTranslation && (
                        <div className="text-xs text-slate-300 leading-relaxed">{ch.vi}</div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Cultural Feedback Banner when a choice is clicked */}
            {pickedChoice && (
              <div
                className={`rounded-2xl border px-4 py-3 flex flex-wrap items-center justify-between gap-3 ${
                  pickedChoice.isBest
                    ? 'bg-emerald-950/60 border-emerald-400/60 text-emerald-100'
                    : pickedChoice.isAcceptable
                    ? 'bg-amber-950/55 border-amber-400/60 text-amber-100'
                    : 'bg-rose-950/60 border-rose-400/60 text-rose-100'
                }`}
              >
                <div className="text-xs sm:text-sm font-bold leading-relaxed flex-1">
                  {pickedChoice.feedback}
                </div>
                {stepIdx < totalSteps - 1 ? (
                  <button
                    type="button"
                    onClick={() => {
                      setStepIdx((i) => Math.min(totalSteps - 1, i + 1));
                      setSpokenResult(null);
                    }}
                    className="px-4 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-xs font-black shrink-0 cursor-pointer shadow"
                  >
                    Bước tiếp theo ({stepIdx + 2}/{totalSteps}) →
                  </button>
                ) : (
                  <div className="flex items-center gap-2 shrink-0">
                    {activeScenario.nextId && (
                      <button
                        type="button"
                        onClick={() => openScenario(activeScenario.nextId)}
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-pink-500 text-slate-950 text-xs font-black cursor-pointer shadow"
                      >
                        Bài tình huống tiếp theo →
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* BOTTOM ACTION BAR (▶ Nghe mẫu | 🎤 Nói | Trạng thái & Chuyển bài) */}
            <div className="rounded-2xl border border-white/15 bg-[#121735]/95 p-3 flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-2 flex-1 min-w-[240px]">
                <button
                  type="button"
                  onClick={() => speakZh(pickedChoice?.zh || currentTurn.zh)}
                  className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/15 text-xs font-black text-white flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <Play className="w-3.5 h-3.5 fill-current text-cyan-300" />
                  <span>Nghe mẫu</span>
                </button>
                <button
                  type="button"
                  onClick={handleVoiceShadowing}
                  className={`flex-1 px-5 py-2.5 rounded-xl text-xs font-black flex items-center justify-center gap-2 cursor-pointer transition shadow-lg ${
                    isRecording
                      ? 'bg-rose-500 text-white animate-pulse'
                      : 'bg-gradient-to-r from-rose-500 to-pink-500 hover:brightness-110 text-white'
                  }`}
                >
                  {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  <span>{isRecording ? 'Đang nghe giọng bạn... Bấm dừng' : 'Nói luyện phát âm'}</span>
                </button>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-300">
                {spokenResult ? (
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 font-black">
                    🎤 {spokenResult.score}% • {spokenResult.transcript}
                  </span>
                ) : (
                  <span className="font-bold text-slate-400">Chọn câu trả lời phù hợp (A / B / C)</span>
                )}
                {activeScenario.prevId && (
                  <button
                    type="button"
                    onClick={() => openScenario(activeScenario.prevId)}
                    className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/15 text-slate-200 font-bold cursor-pointer"
                  >
                    ← Trước
                  </button>
                )}
                {activeScenario.nextId && (
                  <button
                    type="button"
                    onClick={() => openScenario(activeScenario.nextId)}
                    className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/15 text-slate-200 font-bold cursor-pointer"
                  >
                    Sau →
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT DRAWER: INTERACTIVE DICTIONARY & STROKE ORDER ("📖 Từ điển") */}
          {showDictDrawer && (
            <aside
              data-scenario-dictionary-drawer="true"
              className="lg:col-span-4 rounded-3xl border border-amber-300/35 bg-[#121836]/95 p-4 shadow-2xl space-y-3.5"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                <div className="flex items-center gap-2 text-sm font-black text-amber-200">
                  <BookOpen className="w-4 h-4 text-cyan-300" />
                  <span>Từ điển &amp; Nét viết</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowDictDrawer(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-white cursor-pointer"
                  aria-label="Đóng bảng từ điển"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Quick Lookup Bar */}
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={dictSearchInput}
                  onChange={(e) => setDictSearchInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleQuickDictSearch();
                  }}
                  placeholder="Tra nhanh: 你好, 骂, 保安..."
                  className="flex-1 rounded-xl bg-slate-950 border border-slate-700 px-3 py-1.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleQuickDictSearch}
                  className="px-3.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black cursor-pointer"
                >
                  Tra
                </button>
              </div>

              {activeDictEntry ? (
                <div className="space-y-3">
                  {/* Word Hero */}
                  <div className="space-y-2">
                    <div className="flex items-baseline justify-between gap-2">
                      <div className="flex items-baseline gap-2">
                        <span className="text-3xl font-black text-white">{activeDictEntry.zh}</span>
                        {activeDictEntry.traditional && activeDictEntry.traditional !== activeDictEntry.zh && (
                          <span className="text-lg font-bold text-slate-400">{activeDictEntry.traditional}</span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleToggleSaveWord(activeDictEntry)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer transition ${
                          savedWordsMap[activeDictEntry.zh]
                            ? 'bg-emerald-500 text-slate-950'
                            : 'bg-rose-500 hover:bg-rose-400 text-white'
                        }`}
                      >
                        <Heart className="w-3.5 h-3.5 fill-current" />
                        <span>{savedWordsMap[activeDictEntry.zh] ? 'Đã lưu' : 'Lưu từ'}</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-sm font-mono-code font-black text-rose-300">
                        {activeDictEntry.pinyin || '—'}
                      </span>
                      <button
                        type="button"
                        onClick={() => speakZh(activeDictEntry.zh)}
                        className="p-1.5 rounded-lg bg-rose-500/20 text-rose-200 hover:bg-rose-500 hover:text-white cursor-pointer"
                        title="Nghe phát âm từ này"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Metadata Badges ([HSK N], POS, Hán-Việt, #Rank) */}
                    <div className="flex flex-wrap gap-1.5 text-[10.5px] font-black">
                      <span className="px-2 py-0.5 rounded-lg bg-amber-500/20 border border-amber-400/45 text-amber-200">
                        [HSK {activeDictEntry.hsk || 3}]
                      </span>
                      {activeDictEntry.pos && (
                        <span className="px-2 py-0.5 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-200">
                          {activeDictEntry.pos}
                        </span>
                      )}
                      {activeDictEntry.hanViet && (
                        <span className="px-2 py-0.5 rounded-lg bg-cyan-500/20 border border-cyan-400/40 text-cyan-200">
                          Hán-Việt: {activeDictEntry.hanViet}
                        </span>
                      )}
                      {activeDictEntry.freqRank > 0 && (
                        <span className="px-2 py-0.5 rounded-lg bg-slate-800 border border-white/15 text-slate-300 font-mono-code">
                          #{activeDictEntry.freqRank.toLocaleString('vi-VN')}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Live Stroke Animator Box ("NÉT VIẾT") */}
                  <MiniStrokePreviewBox
                    wordZh={activeDictEntry.zh}
                    onOpenFullWriting={handleJumpToFullWriting}
                  />

                  {/* Numbered Definitions */}
                  <div className="space-y-1">
                    {(activeDictEntry.defs && activeDictEntry.defs.length > 0
                      ? activeDictEntry.defs
                      : [activeDictEntry.vi || 'Từ giao tiếp trong tình huống']
                    ).map((def, i) => (
                      <div key={i} className="text-xs text-slate-100 leading-relaxed flex gap-2">
                        <span className="text-amber-300 font-black">{i + 1}.</span>
                        <span>{def}</span>
                      </div>
                    ))}
                  </div>

                  {/* Example Inside Current Lesson ("VÍ DỤ TRONG BÀI") */}
                  <div className="rounded-2xl border border-amber-400/30 bg-amber-950/25 p-3 space-y-1">
                    <div className="text-[10px] font-black uppercase tracking-wider text-amber-300">
                      VÍ DỤ TRONG BÀI
                    </div>
                    <div className="text-xs sm:text-sm font-black text-white leading-snug">
                      {currentTurn.zh}
                    </div>
                    <div className="text-[11px] text-emerald-200">{currentTurn.vi}</div>
                  </div>

                  {/* Extra Tatoeba-Style Example ("VÍ DỤ MỞ RỘNG") */}
                  {activeDictEntry.extraExample && (
                    <div className="rounded-2xl border border-cyan-400/30 bg-cyan-950/25 p-3 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black uppercase tracking-wider text-cyan-300">
                          VÍ DỤ MỞ RỘNG
                        </span>
                        <button
                          type="button"
                          onClick={() => speakZh(activeDictEntry.extraExample.zh)}
                          className="p-1 rounded-lg bg-cyan-500/20 text-cyan-200 hover:bg-cyan-500 hover:text-slate-950 cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="text-xs font-black text-white">{activeDictEntry.extraExample.zh}</div>
                      <div className="text-[10.5px] font-mono-code text-rose-300">
                        {activeDictEntry.extraExample.py || activeDictEntry.extraExample.pinyin}
                      </div>
                      <div className="text-[11px] text-slate-300">{activeDictEntry.extraExample.vi}</div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-xs text-slate-400 text-center py-8">
                  Bấm vào bất kỳ từ tiếng Trung nào trong lời thoại bên trái để xem nghĩa, Hán-Việt và hướng dẫn nét viết!
                </div>
              )}
            </aside>
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // VIEW 1: 1,000 DAILY SCENARIOS LOBBY (20 EVEN THEMES × 50 STORIES IN SQLITE)
  // =========================================================================
  return (
    <div data-daily-scenarios-lobby="true" className="w-full mx-auto space-y-4 animate-fadeIn">
      {/* Hero Banner with 4 EVEN KPIs */}
      <section className="rounded-3xl border border-amber-400/35 bg-gradient-to-br from-[#14193a] via-[#1a133d] to-[#0f172a] p-4 sm:p-5 shadow-2xl space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="space-y-1 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-300/40 text-amber-200 text-[11px] font-black">
              <Database className="w-3.5 h-3.5" />
              <span>CSDL SQLITE THẬT • 20 CHỦ ĐỀ × 50 TÌNH HUỐNG = 1,000 BÀI</span>
            </div>
            <h1 className="text-lg sm:text-2xl font-black text-white font-heading">
              🎭 1,000 Tình Huống Giao Tiếp Đời Sống Hằng Ngày (Kèm Từ Điển &amp; Nét Viết)
            </h1>
            <p className="text-xs text-slate-300">
              Nhập vai xử lý 1,000 tình huống thực tế (shipper, trà sữa, nhà hàng, siêu thị, sân bay, bệnh viện, phỏng vấn…) — bấm từng chữ tra từ điển &amp; xem nét viết, luyện nói chấm điểm!
            </p>
          </div>

          <button
            type="button"
            disabled={loadingScenario}
            onClick={() => openScenario('scn_0001')}
            className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-amber-400 via-pink-500 to-fuchsia-500 text-slate-950 text-xs font-black flex items-center justify-center gap-2 shadow-xl hover:brightness-110 cursor-pointer shrink-0"
          >
            {loadingScenario ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>▶ Mở Mẫu #1: Tài xế &amp; Khách hàng</span>
          </button>
        </div>

        {/* Strictly EVEN 4-Card KPI Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          {[
            { label: 'Tổng bài trong CSDL SQLite', val: `${themesMeta.totalScenarios.toLocaleString('vi-VN')} bài`, tone: 'text-amber-300 border-amber-400/35' },
            { label: 'Chủ đề đời sống hằng ngày', val: `${themesMeta.themeCount || 20} chủ đề`, tone: 'text-cyan-300 border-cyan-400/35' },
            { label: 'Tình huống bạn đã hoàn thành', val: `${themesMeta.totalCompleted} bài`, tone: 'text-emerald-300 border-emerald-400/35' },
            { label: 'Từ vựng đã lưu từ hội thoại', val: `${themesMeta.savedWordsCount} từ ♥`, tone: 'text-rose-300 border-rose-400/35' }
          ].map((k) => (
            <div key={k.label} className={`rounded-2xl bg-slate-950/75 border p-3 text-center ${k.tone}`}>
              <div className="text-[10.5px] font-bold text-slate-400">{k.label}</div>
              <div className="text-lg sm:text-xl font-black mt-0.5">{k.val}</div>
            </div>
          ))}
        </div>
      </section>

      {/* 20 REAL-LIFE THEMES GRID (Strictly EVEN 4×5 / 5×4 Grid — ZERO Orphan Row!) */}
      <section className="rounded-3xl border border-white/10 bg-[#111630]/95 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xs sm:text-sm font-black text-white uppercase tracking-wider">
            🗂️ 20 Chủ Đề Đời Sống Hằng Ngày (Chọn Chủ Đề Để Truy Xuất SQL)
          </h2>
          {selectedTheme !== 'all' && (
            <button
              type="button"
              onClick={() => {
                setSelectedTheme('all');
                setPage(1);
              }}
              className="px-3 py-1 rounded-xl bg-cyan-500/20 border border-cyan-400/45 text-cyan-200 text-xs font-black cursor-pointer"
            >
              Xem tất cả 1,000 bài
            </button>
          )}
        </div>

        <div
          data-scenario-themes-grid="even"
          className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-2.5"
        >
          {themesMeta.themes.map((t) => {
            const active = selectedTheme === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setSelectedTheme(active ? 'all' : t.id);
                  setPage(1);
                }}
                className={`group relative rounded-2xl border overflow-hidden text-left transition cursor-pointer ${
                  active
                    ? 'border-amber-400 ring-2 ring-amber-400/50 bg-amber-950/40'
                    : 'border-white/12 bg-slate-950/85 hover:border-cyan-400/55'
                }`}
              >
                <div className="relative h-16 w-full overflow-hidden bg-slate-900">
                  <img
                    src={t.coverImage}
                    alt={t.nameVi}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                    className="w-full h-full object-cover opacity-70 group-hover:scale-105 transition"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/45 to-transparent" />
                  <span className="absolute top-1.5 left-2 text-base">{t.icon}</span>
                  <span className="absolute top-1.5 right-2 px-1.5 py-0.5 rounded-md bg-slate-950/85 border border-white/15 text-[9.5px] font-black text-amber-200">
                    {t.count} bài
                  </span>
                </div>
                <div className="p-2.5 space-y-0.5">
                  <div className="text-xs font-black text-white truncate">{t.nameVi}</div>
                  <div className="text-[10.5px] text-cyan-300 truncate">{t.nameZh}</div>
                  <div className="text-[9.5px] text-slate-400">
                    Đã học: {t.completedCount}/{t.count}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* FILTER & PAGINATED SQLITE RESULTS (Strictly EVEN 4-Column Grid) */}
      <section className="rounded-3xl border border-white/10 bg-[#111630]/95 p-4 space-y-3.5">
        <div className="flex flex-col md:flex-row gap-2.5 items-stretch md:items-center justify-between">
          <div className="flex gap-2 flex-1">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    setAppliedQuery(searchInput);
                    setPage(1);
                  }
                }}
                placeholder="Tìm tình huống (VD: shipper, trà sữa, bệnh viện, 骂, T01-01...)"
                className="w-full rounded-xl bg-slate-950 border border-slate-700 pl-9 pr-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={() => {
                setAppliedQuery(searchInput);
                setPage(1);
              }}
              className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-black cursor-pointer shrink-0"
            >
              Truy vấn SQL
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {[0, 1, 2, 3, 4, 5, 6].map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => {
                  setSelectedHsk(lvl);
                  setPage(1);
                }}
                className={`px-2.5 py-1.5 rounded-xl text-[11px] font-black border cursor-pointer ${
                  selectedHsk === lvl
                    ? 'bg-amber-400 text-slate-950 border-amber-300'
                    : 'bg-slate-950 text-slate-300 border-white/15 hover:text-white'
                }`}
              >
                {lvl === 0 ? 'Mọi HSK' : `HSK ${lvl}`}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setFavoriteOnly((v) => !v);
                setPage(1);
              }}
              className={`px-2.5 py-1.5 rounded-xl text-[11px] font-black border cursor-pointer flex items-center gap-1 ${
                favoriteOnly
                  ? 'bg-rose-500 text-white border-rose-400'
                  : 'bg-slate-950 text-rose-200 border-white/15'
              }`}
            >
              <Heart className="w-3 h-3 fill-current" />
              <span>Yêu thích</span>
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>
            Kết quả truy xuất CSDL SQLite: <strong className="text-white">{listData.total.toLocaleString('vi-VN')}</strong> tình huống (Trang {page}/{listData.totalPages})
          </span>
          <span className="hidden sm:inline font-mono-code text-[10.5px] text-cyan-300">
            CLI: npm run db:scenarios -- list
          </span>
        </div>

        {lobbyError && (
          <div className="rounded-2xl bg-rose-950/60 border border-rose-400/45 p-4 text-xs text-rose-100">
            ⚠️ {lobbyError}
          </div>
        )}

        {loadingLobby ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div key={idx} className="h-52 rounded-2xl bg-slate-900/80 border border-white/10 animate-pulse" />
            ))}
          </div>
        ) : listData.items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 p-10 text-center text-xs text-slate-400">
            Không có bài tình huống nào khớp bộ lọc. Hãy thử xóa từ khóa hoặc chọn "Mọi HSK".
          </div>
        ) : (
          <div
            data-scenario-cards-grid="even"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
          >
            {listData.items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => openScenario(item.id)}
                className="group rounded-2xl border border-white/12 bg-slate-950/90 hover:border-amber-300/65 overflow-hidden text-left flex flex-col justify-between transition cursor-pointer shadow-lg"
              >
                <div className="relative h-28 w-full bg-slate-900 overflow-hidden">
                  {!brokenImages[item.id] && item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.titleVi}
                      loading="lazy"
                      onError={() => setBrokenImages((prev) => ({ ...prev, [item.id]: true }))}
                      className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition"
                    />
                  ) : (
                    <FallbackSceneBackdrop themeId={item.themeId} titleZh={item.titleZh} />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/35 to-transparent" />
                  <div className="absolute top-2 left-2 flex items-center gap-1">
                    <span className="px-2 py-0.5 rounded-lg bg-slate-950/90 border border-white/20 text-[10px] font-black font-mono-code text-amber-200">
                      #{item.seq} • {item.code}
                    </span>
                    <span className="px-1.5 py-0.5 rounded-lg bg-cyan-500/85 text-slate-950 text-[10px] font-black">
                      HSK {item.hskLevel}
                    </span>
                  </div>
                  <div className="absolute top-2 right-2 flex items-center gap-1">
                    {item.completed && <CheckCircle2 className="w-4 h-4 text-emerald-400 drop-shadow" />}
                    {item.isFavorite && <Heart className="w-4 h-4 text-rose-400 fill-current drop-shadow" />}
                  </div>
                  <div className="absolute bottom-2 left-2.5 right-2.5 text-[10.5px] font-black text-amber-200 truncate">
                    {item.themeLabel}
                  </div>
                </div>

                <div className="p-3 space-y-1 flex-1 flex flex-col justify-between">
                  <div className="space-y-0.5">
                    <div className="text-sm font-black text-white line-clamp-1 group-hover:text-amber-200 transition">
                      {item.titleZh}
                    </div>
                    <div className="text-xs font-bold text-slate-300 line-clamp-2">{item.titleVi}</div>
                  </div>
                  <div className="pt-2 flex items-center justify-between text-[10.5px] text-slate-400 border-t border-white/5">
                    <span className="truncate">{item.characterTagZh} · {item.characterTagVi}</span>
                    <span className="text-cyan-300 font-black shrink-0 ml-2">Vào vai →</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Pagination Bar */}
        {listData.totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 pt-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3.5 py-1.5 rounded-xl bg-slate-900 border border-white/15 text-xs font-black text-white disabled:opacity-40 cursor-pointer"
            >
              ← Trang trước
            </button>
            <span className="px-3 py-1.5 rounded-xl bg-amber-400/20 border border-amber-300/40 text-xs font-black text-amber-200">
              Trang {page} / {listData.totalPages}
            </span>
            <button
              type="button"
              disabled={page >= listData.totalPages}
              onClick={() => setPage((p) => Math.min(listData.totalPages, p + 1))}
              className="px-3.5 py-1.5 rounded-xl bg-slate-900 border border-white/15 text-xs font-black text-white disabled:opacity-40 cursor-pointer"
            >
              Trang sau →
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
