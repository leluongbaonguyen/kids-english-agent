import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import HanziWriter from 'hanzi-writer';
import {
  Play, RotateCcw, PenTool, Eraser, CheckCircle2, Sparkles,
  Volume2, Search, Eye, EyeOff, Grid, HelpCircle, Award, Compass, BookOpen
} from 'lucide-react';
import { ALL_214_KANGXI_RADICALS, KANGXI_STROKE_GROUPS } from '../data/kangxi214Radicals.js';
import { speakChineseWord } from '../services/nativeSpeechEngine.js';
import { awardLearningStars } from '../services/learningProgressHub.js';
import {
  loadUiSlice,
  saveUiSlice,
  recordWritingMastery,
  getWritingMasteryMap,
  recordUserAction
} from '../services/userStateVault.js';
import { playMatchSound, playMismatchSound, playClickSound } from '../utils/gameAudio.js';
import { registerSubsystem, markSubsystemActive } from '../services/resourceLifecycleManager.js';

const STROKE_ORDER_RULES = [
  { id: 1, zh: '先横后竖', pinyin: 'Xiān héng hòu shù', vi: 'Ngang trước, Sổ sau', ex: '十, 干, 王', tip: 'Viết nét ngang trước rồi kéo nét sổ thẳng cắt qua.' },
  { id: 2, zh: '先撇后捺', pinyin: 'Xiān piě hòu nà', vi: 'Phẩy trước, Mác sau', ex: '人, 八, 大, 天', tip: 'Đưa nét phẩy sang trái trước, sau đó mới kéo nét mác sang phải.' },
  { id: 3, zh: '从上到下', pinyin: 'Cóng shàng dào xià', vi: 'Trên trước, Dưới sau', ex: '三, 言, 京, 思', tip: 'Viết từng tầng từ đỉnh chữ xuống phần đế.' },
  { id: 4, zh: '从左到右', pinyin: 'Cóng zuǒ dào yòu', vi: 'Trái trước, Phải sau', ex: '川, 你, 好, 明', tip: 'Viết bộ thủ bên trái hoàn chỉnh rồi mới viết phần bên phải.' },
  { id: 5, zh: '先外后内', pinyin: 'Xiān wài hòu nèi', vi: 'Ngoài trước, Trong sau', ex: '月, 问, 同, 风', tip: 'Viết khung bao bên ngoài trước khi điền lõi bên trong.' },
  { id: 6, zh: '先里头后封口', pinyin: 'Xiān lǐtou hòu fēngkǒu', vi: 'Vào trước, Đóng sau', ex: '日, 回, 国, 园', tip: 'Với chữ đóng kín: vẽ khung trái-trên-phải → điền ruột → đóng nét đáy cuối cùng!' },
  { id: 7, zh: '先中间后两边', pinyin: 'Xiān zhōngjiān hòu liǎngbiān', vi: 'Giữa trước, Hai bên sau', ex: '小, 水, 山, 办', tip: 'Chữ đối xứng viết trục trung tâm trước, hai cánh trái/phải sau.' }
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

export default function ChineseWritingStudio({
  addToast,
  initialChar = '好',
  onAskAiForChar,
  compact = false
}) {
  const initialSaved = useMemo(() => loadUiSlice('zh_writing_studio', {}), []);

  const [phraseInput, setPhraseInput] = useState(
    () => initialSaved.phraseInput || initialChar || '你好中国'
  );
  const [activeChar, setActiveChar] = useState(
    () => initialSaved.activeChar || extractChineseChars(initialChar)[0] || '好'
  );
  const [practiceMode, setPracticeMode] = useState(
    () => initialSaved.practiceMode || 'quiz' // 'quiz' | 'animate' | 'free'
  );
  const [gridType, setGridType] = useState(() => initialSaved.gridType || 'mi'); // 'mi' | 'tian' | 'none'
  const [showOutline, setShowOutline] = useState(() => initialSaved.showOutline ?? true);
  const [speed, setSpeed] = useState(() => initialSaved.speed || 1);
  const [showRulesPanel, setShowRulesPanel] = useState(() => initialSaved.showRulesPanel ?? false);

  // Writer & feedback telemetry
  const [charStrokeCount, setCharStrokeCount] = useState(0);
  const [quizMistakes, setQuizMistakes] = useState(0);
  const [quizProgress, setQuizProgress] = useState(0);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [writerLoadError, setWriterLoadError] = useState(false);
  const [masteryMap, setMasteryMap] = useState(() => getWritingMasteryMap());

  // 214 Radicals Catalog filters + Progressive DOM Windowing
  const [radSearch, setRadSearch] = useState(() => initialSaved.radSearch || '');
  const [strokeFilter, setStrokeFilter] = useState(() => initialSaved.strokeFilter || 'all');
  const [masteredFilter, setMasteredFilter] = useState(() => initialSaved.masteredFilter || 'all');
  const [radVisibleLimit, setRadVisibleLimit] = useState(36);
  const [studioSleeping, setStudioSleeping] = useState(false);

  const writerHostRef = useRef(null);
  const writerInstanceRef = useRef(null);
  const freeCanvasRef = useRef(null);
  const drawingRef = useRef(false);

  // Register Studio & 214 Radicals DOM with Smart Auto-Sleep Engine
  useEffect(() => {
    const unregister = registerSubsystem({
      id: 'hanzi_writing_studio',
      name: 'Studio Luyện Viết Chữ Hán & HanziWriter',
      category: 'render',
      routeScope: ['chinese_writing', 'chinese_theory'],
      estMemoryMB: 4.5,
      canHibernate: true,
      initialState: 'active',
      onSleep: () => {
        setStudioSleeping(true);
        try {
          writerInstanceRef.current?.cancelQuiz?.();
        } catch {}
        if (writerHostRef.current) writerHostRef.current.innerHTML = '';
        writerInstanceRef.current = null;
      },
      onWake: () => {
        setStudioSleeping(false);
      }
    });
    return () => unregister();
  }, []);

  // Respond when parent injects a new initialChar (e.g., from Dictionary or AI Copilot)
  useEffect(() => {
    const chars = extractChineseChars(initialChar);
    if (chars.length > 0 && initialChar !== phraseInput) {
      setPhraseInput(initialChar);
      setActiveChar(chars[0]);
    }
  }, [initialChar]);

  // Persist every single filter / slider / character selection automatically
  useEffect(() => {
    saveUiSlice('zh_writing_studio', {
      phraseInput,
      activeChar,
      practiceMode,
      gridType,
      showOutline,
      speed,
      showRulesPanel,
      radSearch,
      strokeFilter,
      masteredFilter
    });
  }, [
    phraseInput,
    activeChar,
    practiceMode,
    gridType,
    showOutline,
    speed,
    showRulesPanel,
    radSearch,
    strokeFilter,
    masteredFilter
  ]);

  const selectableChars = useMemo(() => {
    const chars = extractChineseChars(phraseInput);
    return chars.length > 0 ? chars : [activeChar || '好'];
  }, [phraseInput, activeChar]);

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
  }, []);

  // Initialize HanziWriter on character / mode / outline / speed change (pauses when sleeping)
  useEffect(() => {
    if (typeof window === 'undefined' || !writerHostRef.current) return undefined;
    if (studioSleeping || practiceMode === 'free' || writerLoadError) {
      writerHostRef.current.innerHTML = '';
      writerInstanceRef.current = null;
      return undefined;
    }
    markSubsystemActive('hanzi_writing_studio', 4.5);

    const target = writerHostRef.current;
    target.innerHTML = '';
    setQuizMistakes(0);
    setQuizProgress(0);
    setQuizCompleted(false);

    let cancelled = false;
    let mistakesLocal = 0;

    try {
      const writer = HanziWriter.create(target, activeChar, {
        width: 260,
        height: 260,
        padding: 16,
        showOutline,
        showCharacter: practiceMode === 'animate',
        strokeAnimationSpeed: speed,
        delayBetweenStrokes: Math.round(280 / speed),
        strokeColor: '#38bdf8',
        radicalColor: '#f43f5e',
        outlineColor: 'rgba(148, 163, 184, 0.28)',
        drawingColor: '#fbbf24',
        drawingWidth: 10,
        highlightColor: '#34d399',
        showHintAfterMisses: 2,
        highlightOnComplete: true,
        onLoadCharDataSuccess: (charData) => {
          if (cancelled) return;
          setWriterLoadError(false);
          setCharStrokeCount(charData?.strokes?.length || 0);
        },
        onLoadCharDataError: () => {
          if (cancelled) return;
          setWriterLoadError(true);
        }
      });

      writerInstanceRef.current = writer;

      if (practiceMode === 'animate') {
        writer.animateCharacter();
      } else if (practiceMode === 'quiz') {
        writer.quiz({
          onMistake: () => {
            if (cancelled) return;
            mistakesLocal += 1;
            setQuizMistakes(mistakesLocal);
            playMismatchSound();
          },
          onCorrectStroke: (strokeData) => {
            if (cancelled) return;
            const total = strokeData.strokesRemaining + strokeData.strokeNum + 1;
            setCharStrokeCount(total);
            setQuizProgress(strokeData.strokeNum + 1);
            playClickSound();
          },
          onComplete: (summaryData) => {
            if (cancelled) return;
            const totalMistakes = summaryData?.totalMistakes ?? mistakesLocal;
            setQuizCompleted(true);
            playMatchSound();
            const updatedMap = recordWritingMastery(activeChar, charStrokeCount || quizProgress + 1, totalMistakes, 'quiz');
            setMasteryMap(updatedMap);
            const bonus = totalMistakes === 0 ? 4 : 2;
            awardLearningStars(bonus, 'chinese_writing', `Viết đúng thứ tự nét chữ "${activeChar}"`);
            addToast?.(
              totalMistakes === 0
                ? `🌟 Hoàn hảo tuyệt đối chữ "${activeChar}"! +4 ⭐`
                : `✍️ Hoàn thành viết chữ "${activeChar}" (${totalMistakes} lần chỉnh nét)! +2 ⭐`,
              'success'
            );
          }
        });
      }
    } catch {
      setWriterLoadError(true);
    }

    return () => {
      cancelled = true;
      try {
        writerInstanceRef.current?.cancelQuiz?.();
      } catch {}
    };
  }, [activeChar, practiceMode, showOutline, speed, writerLoadError, studioSleeping]);

  const handleSelectCharacter = useCallback((char, fullWord = null) => {
    playClickSound();
    setWriterLoadError(false);
    setActiveChar(char);
    if (fullWord) setPhraseInput(fullWord);
    clearFreeCanvas();
    speakChineseWord(char, '', { slow: true, zhMode: 'natural', delayMs: 0 });
    recordUserAction('select_hanzi', `Chọn luyện viết chữ "${char}"`, { char });
  }, [clearFreeCanvas]);

  const handleReplay = () => {
    setWriterLoadError(false);
    clearFreeCanvas();
    if (practiceMode === 'free') {
      setPracticeMode('animate');
      return;
    }
    if (writerInstanceRef.current) {
      if (practiceMode === 'animate') {
        writerInstanceRef.current.animateCharacter();
      } else {
        setQuizMistakes(0);
        setQuizProgress(0);
        setQuizCompleted(false);
        writerInstanceRef.current.quiz({
          onMistake: () => setQuizMistakes((m) => m + 1),
          onCorrectStroke: (d) => setQuizProgress(d.strokeNum + 1),
          onComplete: (s) => {
            setQuizCompleted(true);
            playMatchSound();
            setMasteryMap(recordWritingMastery(activeChar, charStrokeCount, s?.totalMistakes || 0, 'quiz'));
            awardLearningStars(3, 'chinese_writing', `Luyện viết chữ "${activeChar}"`);
          }
        });
      }
    }
  };

  // Freehand Calligraphy Canvas Handlers (Mouse + Touch)
  const getCanvasPos = (e) => {
    const canvas = freeCanvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height
    };
  };

  const handleDrawStart = (e) => {
    const canvas = freeCanvasRef.current;
    if (!canvas) return;
    drawingRef.current = true;
    const ctx = canvas.getContext('2d');
    const { x, y } = getCanvasPos(e);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const handleDrawMove = (e) => {
    if (!drawingRef.current || !freeCanvasRef.current) return;
    if (e.cancelable) e.preventDefault();
    const ctx = freeCanvasRef.current.getContext('2d');
    const { x, y } = getCanvasPos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handleDrawEnd = () => {
    drawingRef.current = false;
  };

  const practicedRadicalsCount = useMemo(() => {
    return ALL_214_KANGXI_RADICALS.filter((r) => Boolean(masteryMap[r.rad])).length;
  }, [masteryMap]);

  return (
    <div className="w-full max-w-7xl mx-auto space-y-5 animate-fadeIn">
      {/* 1. STUDIO WORKSPACE HEADER */}
      <section className="rounded-3xl border border-amber-400/25 bg-gradient-to-br from-slate-900/95 via-slate-950/98 to-rose-950/45 p-4 sm:p-6 shadow-2xl space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/35 text-amber-300 text-[11px] font-black uppercase tracking-wider">
              <PenTool className="w-3.5 h-3.5" />
              <span>Phòng Luyện Viết Thư Pháp &amp; Đủ 214 Bộ Thủ Khang Hy</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white font-heading">
              ✍️ Hướng Dẫn Viết Từng Nét Chữ Hán (Bút Thuận Chuẩn) &amp; Toàn Bộ 214 Bộ Thủ
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Mô phỏng viết từng nét tương tác • Tự động chấm điểm đúng thứ tự nét • Chiết tự cấu tạo chữ • Đã tập {Object.keys(masteryMap).length} chữ ({practicedRadicalsCount}/214 bộ thủ).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowRulesPanel((v) => !v)}
              className={`px-3.5 py-2 rounded-2xl text-xs font-black border cursor-pointer transition flex items-center gap-1.5 ${
                showRulesPanel
                  ? 'bg-indigo-600/30 border-indigo-400 text-white'
                  : 'bg-slate-900 border-white/15 text-indigo-200 hover:border-indigo-400/50'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              7 Quy Tắc Bút Thuận
            </button>
            <button
              type="button"
              onClick={() => {
                const prompt = `Hãy chiết tự siêu chi tiết chữ Hán "${activeChar}" (bộ thủ, ý nghĩa từng thành phần, quy tắc bút thuận khi viết, mẹo nhớ trong 5 giây, pinyin và 3 từ ghép HSK phổ biến).`;
                if (onAskAiForChar) {
                  onAskAiForChar(prompt);
                } else if (typeof window !== 'undefined') {
                  window.dispatchEvent(new CustomEvent('kids-open-ai-copilot', { detail: { prompt, autoSend: true } }));
                }
              }}
              className="child-lock-hide px-3.5 py-2 rounded-2xl bg-gradient-to-r from-fuchsia-600/35 to-cyan-600/35 hover:from-fuchsia-500/50 hover:to-cyan-500/50 border border-fuchsia-400/45 text-white text-xs font-black cursor-pointer transition flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              AI Chiết Tự "{activeChar}"
            </button>
          </div>
        </div>

        {/* Collapsible 7 Stroke Order Golden Rules & 8 Basic Strokes */}
        {showRulesPanel && (
          <div className="rounded-2xl bg-slate-950/90 border border-indigo-400/30 p-4 space-y-4 animate-fadeIn">
            <div>
              <h3 className="text-sm font-black text-indigo-300 mb-2">
                📐 7 Quy Tắc Vàng Bút Thuận Chữ Hán (笔顺规则)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {STROKE_ORDER_RULES.map((rule) => (
                  <div
                    key={rule.id}
                    className="rounded-xl bg-slate-900/90 border border-white/10 p-3 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-black text-amber-300">
                        {rule.id}. {rule.vi}
                      </span>
                      <span className="text-[11px] font-bold text-rose-300">{rule.zh}</span>
                    </div>
                    <div className="text-[11px] text-slate-300">{rule.tip}</div>
                    <div className="flex flex-wrap gap-1 pt-1">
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

            <div>
              <h3 className="text-sm font-black text-cyan-300 mb-2">
                🖌️ 8 Nét Cơ Bản Cấu Tạo Nên Mọi Chữ Hán (永字八法)
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
                {BASIC_STROKES.map((st) => (
                  <div
                    key={st.name}
                    className="rounded-xl bg-slate-900/80 border border-white/10 p-2.5 text-center space-y-1"
                  >
                    <div className="text-2xl font-black text-amber-300">{st.symbol}</div>
                    <div className="text-[11px] font-black text-white">{st.name}</div>
                    <div className="text-[10px] text-slate-400 leading-tight">{st.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 2. INTERACTIVE CANVAS + CONTROLS GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Calligraphy Mi-Grid Canvas */}
          <div className="lg:col-span-5 flex flex-col items-center space-y-3 rounded-3xl bg-slate-950/90 border border-white/10 p-4 sm:p-5">
            {/* Character Switcher + Input */}
            <div className="w-full space-y-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={phraseInput}
                  onChange={(e) => {
                    const val = e.target.value;
                    setPhraseInput(val);
                    const chars = extractChineseChars(val);
                    if (chars.length > 0 && !chars.includes(activeChar)) {
                      setActiveChar(chars[0]);
                      setWriterLoadError(false);
                    }
                  }}
                  placeholder="Gõ bất kỳ chữ Hán nào để tập viết (VD: 你好, 爱, 学, 福...)"
                  className="flex-1 px-3.5 py-2 rounded-xl bg-slate-900 border border-white/15 text-sm text-white font-bold focus:outline-none focus:border-amber-400"
                />
                <button
                  type="button"
                  onClick={() => speakChineseWord(activeChar, '', { slow: true, zhMode: 'natural', delayMs: 0 })}
                  className="px-3 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/40 text-cyan-200 font-black text-xs cursor-pointer flex items-center gap-1"
                  title="Nghe phát âm chữ đang viết"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>

              {/* Selectable Characters Pills */}
              <div className="flex flex-wrap items-center gap-1.5">
                {selectableChars.map((ch, idx) => (
                  <button
                    key={`${ch}_${idx}`}
                    type="button"
                    onClick={() => handleSelectCharacter(ch)}
                    className={`w-10 h-10 rounded-xl text-xl font-black border cursor-pointer transition ${
                      activeChar === ch
                        ? 'bg-gradient-to-br from-amber-500 to-rose-500 text-white border-amber-200 shadow-lg scale-105'
                        : 'bg-slate-900 border-white/10 text-slate-300 hover:text-white'
                    }`}
                  >
                    {ch}
                  </button>
                ))}
              </div>
            </div>

            {/* Mode Switcher */}
            <div className="grid grid-cols-3 gap-1.5 w-full">
              {[
                { id: 'quiz', label: '✍️ Kiểm Tra Nét' },
                { id: 'animate', label: '🎬 Xem Viết Mẫu' },
                { id: 'free', label: '🖌️ Tô Tự Do' }
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    playClickSound();
                    setWriterLoadError(false);
                    setPracticeMode(m.id);
                    clearFreeCanvas();
                  }}
                  className={`px-2 py-2 rounded-xl text-[11px] font-black border cursor-pointer transition ${
                    practiceMode === m.id
                      ? 'bg-amber-500/25 border-amber-400 text-amber-200 shadow'
                      : 'bg-slate-900 border-white/10 text-slate-300 hover:text-white'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {/* Square 260x260 Calligraphy Grid Stage */}
            <div className="relative w-[260px] h-[260px] rounded-2xl bg-[#0b1120] border-2 border-amber-400/50 shadow-[0_0_30px_rgba(245,158,11,0.18)] overflow-hidden select-none touch-none">
              {/* Mi-Grid / Tian-Grid SVG */}
              {gridType !== 'none' && (
                <svg
                  viewBox="0 0 260 260"
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  aria-hidden="true"
                >
                  <rect x="2" y="2" width="256" height="256" fill="none" stroke="rgba(248,113,113,0.35)" strokeWidth="1.5" />
                  <line x1="130" y1="0" x2="130" y2="260" stroke="rgba(248,113,113,0.3)" strokeDasharray="5 5" strokeWidth="1" />
                  <line x1="0" y1="130" x2="260" y2="130" stroke="rgba(248,113,113,0.3)" strokeDasharray="5 5" strokeWidth="1" />
                  {gridType === 'mi' && (
                    <>
                      <line x1="0" y1="0" x2="260" y2="260" stroke="rgba(248,113,113,0.22)" strokeDasharray="4 4" strokeWidth="1" />
                      <line x1="260" y1="0" x2="0" y2="260" stroke="rgba(248,113,113,0.22)" strokeDasharray="4 4" strokeWidth="1" />
                    </>
                  )}
                </svg>
              )}

              {/* Watermark glyph in free-draw mode or offline fallback */}
              {(practiceMode === 'free' || writerLoadError) && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <span
                    className={`text-[185px] leading-none font-serif transition-opacity ${
                      showOutline ? 'text-slate-300/20' : 'text-transparent'
                    }`}
                  >
                    {activeChar}
                  </span>
                </div>
              )}

              {/* HanziWriter Target Div */}
              <div
                ref={writerHostRef}
                className={`relative z-10 w-full h-full ${
                  practiceMode === 'free' || writerLoadError ? 'hidden' : 'block'
                }`}
              />

              {/* Freehand Canvas Overlay */}
              {(practiceMode === 'free' || writerLoadError) && (
                <canvas
                  ref={freeCanvasRef}
                  width={260}
                  height={260}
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

              {/* Completed Stamp */}
              {quizCompleted && practiceMode === 'quiz' && (
                <div className="absolute top-2 right-2 z-30 px-2.5 py-1 rounded-full bg-emerald-500 text-slate-950 font-black text-[11px] flex items-center gap-1 shadow-lg animate-bounce">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Chuẩn Bút Thuận!
                </div>
              )}
            </div>

            {/* Canvas Bottom Toolbar */}
            <div className="flex flex-wrap items-center justify-center gap-2 w-full">
              <button
                type="button"
                onClick={handleReplay}
                className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-xs font-black cursor-pointer flex items-center gap-1.5 shadow"
              >
                {practiceMode === 'animate' ? <Play className="w-3.5 h-3.5" /> : <RotateCcw className="w-3.5 h-3.5" />}
                {practiceMode === 'animate' ? 'Chạy Lại Mẫu' : 'Viết Lại Chữ Này'}
              </button>

              {practiceMode === 'free' || writerLoadError ? (
                <button
                  type="button"
                  onClick={clearFreeCanvas}
                  className="px-3 py-1.5 rounded-xl bg-rose-500/20 border border-rose-400/40 text-rose-200 text-xs font-black cursor-pointer flex items-center gap-1"
                >
                  <Eraser className="w-3.5 h-3.5" /> Xóa Bảng
                </button>
              ) : null}

              <button
                type="button"
                onClick={() => setShowOutline((v) => !v)}
                className="px-2.5 py-1.5 rounded-xl bg-slate-900 border border-white/15 text-slate-200 text-xs font-bold cursor-pointer flex items-center gap-1"
              >
                {showOutline ? <Eye className="w-3.5 h-3.5 text-emerald-300" /> : <EyeOff className="w-3.5 h-3.5 text-slate-400" />}
                {showOutline ? 'Hiện Nét Mờ' : 'Tự Nhớ Chữ'}
              </button>

              <button
                type="button"
                onClick={() => setGridType((g) => (g === 'mi' ? 'tian' : g === 'tian' ? 'none' : 'mi'))}
                className="px-2.5 py-1.5 rounded-xl bg-slate-900 border border-white/15 text-slate-200 text-xs font-bold cursor-pointer flex items-center gap-1"
              >
                <Grid className="w-3.5 h-3.5 text-rose-300" />
                {gridType === 'mi' ? 'Ô Mễ (米)' : gridType === 'tian' ? 'Ô Điền (田)' : 'Tắt Ô'}
              </button>

              <button
                type="button"
                onClick={() => setSpeed((s) => (s === 0.6 ? 1 : s === 1 ? 1.8 : 0.6))}
                className="px-2.5 py-1.5 rounded-xl bg-slate-900 border border-white/15 text-amber-200 text-xs font-black cursor-pointer"
              >
                ⚡ {speed === 0.6 ? 'Chậm 0.6x' : speed === 1 ? 'Chuẩn 1x' : 'Nhanh 1.8x'}
              </button>
            </div>

            {/* Live Progress Status */}
            <div className="w-full rounded-xl bg-slate-900/90 border border-white/10 px-3 py-2 flex items-center justify-between text-[11px]">
              <span className="text-slate-300 font-semibold">
                {practiceMode === 'quiz' && !writerLoadError
                  ? `Tiến độ nét: ${quizProgress}/${charStrokeCount || '?'} • Sai: ${quizMistakes}`
                  : practiceMode === 'animate' && !writerLoadError
                  ? `Đang trình diễn thứ tự ${charStrokeCount || '?'} nét chuẩn`
                  : 'Chế độ tự viết tự do trên giấy ô mễ'}
              </span>
              {masteryMap[activeChar] && (
                <span className="text-emerald-300 font-black">
                  Đã luyện {masteryMap[activeChar].attempts} lần
                </span>
              )}
            </div>
          </div>

          {/* Right: Character Decomposition + Starter Pack + Variant Click */}
          <div className="lg:col-span-7 space-y-4">
            {/* Active Character Card */}
            <div className="rounded-3xl bg-slate-950/90 border border-white/10 p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-rose-500/25 to-amber-500/25 border border-amber-400/45 flex items-center justify-center text-4xl font-black text-white">
                    {activeChar}
                  </div>
                  <div>
                    <div className="text-lg font-black text-white flex items-center gap-2">
                      <span>Chữ đang luyện: {activeChar}</span>
                      {charStrokeCount > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-400/35 text-cyan-200 text-[11px] font-black">
                          {charStrokeCount} nét
                        </span>
                      )}
                    </div>
                    {matchingRadical ? (
                      <div className="text-xs text-amber-300 font-bold">
                        Bộ thủ #{matchingRadical.id}: {matchingRadical.rad}{' '}
                        {matchingRadical.variants ? `(${matchingRadical.variants}) ` : ''}
                        • {matchingRadical.hv} [{matchingRadical.pinyin}]
                      </div>
                    ) : (
                      <div className="text-xs text-slate-400">
                        Chữ Hán mở rộng — Kéo chuột/ngón tay để tập viết theo thứ tự nét!
                      </div>
                    )}
                  </div>
                </div>

                {practiceMode === 'quiz' && writerInstanceRef.current && !writerLoadError && (
                  <button
                    type="button"
                    onClick={() => writerInstanceRef.current?.animateCharacter?.()}
                    className="px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-200 text-xs font-black cursor-pointer flex items-center gap-1"
                  >
                    <HelpCircle className="w-3.5 h-3.5" /> Xem Gợi Ý Mẫu
                  </button>
                )}
              </div>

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

              {/* HSK Starter Quick Words */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-black text-slate-400 uppercase tracking-wider">
                  ⚡ Bộ chữ HSK nền tảng hay viết sai bút thuận (Bấm để viết ngay):
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {STARTER_PRACTICE_WORDS.map((item) => (
                    <button
                      key={item.word}
                      type="button"
                      onClick={() => handleSelectCharacter(item.word, item.word)}
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition ${
                        activeChar === item.word
                          ? 'bg-rose-500/25 border-rose-400 text-white'
                          : 'bg-slate-900 border-white/10 text-slate-300 hover:text-white hover:border-white/25'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Mini Mastery Summary Banner */}
            <div className="rounded-3xl bg-gradient-to-r from-emerald-950/60 via-slate-900 to-cyan-950/60 border border-emerald-400/25 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Award className="w-8 h-8 text-amber-300 shrink-0" />
                <div>
                  <div className="text-xs font-black text-white">
                    Kho Lưu Trữ Luyện Viết Vĩnh Viễn ({Object.keys(masteryMap).length} chữ đã tập)
                  </div>
                  <div className="text-[11px] text-slate-300">
                    Mỗi chữ bạn viết hoàn thành được lưu vĩnh viễn trong Vault IndexedDB &amp; cộng ⭐ ngay lập tức!
                  </div>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-black">
                {practicedRadicalsCount} / 214 Bộ Thủ
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. ALL 214 KANGXI RADICALS ENCYCLOPEDIA */}
      {!compact && (
        <section className="rounded-3xl border border-white/10 bg-slate-900/90 p-4 sm:p-6 space-y-4">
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

            <div className="grid grid-cols-3 gap-2 w-full max-w-md">
              {[
                { id: 'all', label: 'Tất cả (214)' },
                { id: 'practiced', label: `Đã viết (${practicedRadicalsCount})` },
                { id: 'unpracticed', label: `Chưa viết (${214 - practicedRadicalsCount})` }
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setMasteredFilter(f.id)}
                  className={`w-full px-2.5 py-2 rounded-xl text-[11px] font-black border cursor-pointer transition text-center ${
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

          {/* Search Bar + 18 Equal-Width Stroke Filter Pills */}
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

            <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-9 gap-1.5 w-full">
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

          {/* 214 Radicals Grid (Progressive DOM Windowing: renders 36 cards at a time) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {filteredRadicals.slice(0, radVisibleLimit).map((r) => {
              const isSelected = activeChar === r.rad;
              const isPracticed = Boolean(masteryMap[r.rad]);
              return (
                <div
                  key={r.id}
                  onClick={() => {
                    handleSelectCharacter(r.rad, r.rad);
                    window.scrollTo({ top: 120, behavior: 'smooth' });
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
        </section>
      )}
    </div>
  );
}
