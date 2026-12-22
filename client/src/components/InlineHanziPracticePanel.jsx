import { useState, useEffect, useRef, useMemo } from 'react';
import HanziWriter from 'hanzi-writer';
import {
  RotateCcw,
  PenTool,
  Lightbulb,
  Volume2,
  CheckCircle2,
  Maximize2,
  Grid
} from 'lucide-react';
import {
  extractAllCjkChars,
  analyzeHanziPhraseBreakdown
} from '../utils/hanziWritingCatalog.js';
import {
  loadHanziStrokeData,
  preloadHanziChars,
  buildStrokeBreakdownList,
  ensureResponsiveHanziSvg
} from '../utils/hanziStrokeLoader.js';
import { speakChineseWord } from '../services/nativeSpeechEngine.js';
import { awardLearningStars } from '../services/learningProgressHub.js';
import { recordWritingMastery, getWritingMasteryMap } from '../services/userStateVault.js';
import { playMatchSound, playMismatchSound, playClickSound } from '../utils/gameAudio.js';

const INLINE_BOARD_SIZE = 224;
const INLINE_BOARD_PADDING = 14;

/**
 * Interactive Hanzi stroke-order & guided tracing board embedded directly inside
 * vocabulary detail modals (ChineseDictionaryPage, ChineseFlipCardGame).
 * Supports Simplified/Traditional toggle, Mi/Tian/Nine-Palace grids, Guided/Animate/Memory modes,
 * Nine-Palace stroke entry zones, directional arrowheads, and Vietnamese calligraphy tips.
 */
export default function InlineHanziPracticePanel({
  hanziText = '',
  traditionalText = '',
  preferredChar = null,
  onOpenFullStudio,
  addToast
}) {
  const [useTraditional, setUseTraditional] = useState(false);

  const cleanTraditional = useMemo(
    () => extractAllCjkChars(traditionalText).join(''),
    [traditionalText]
  );
  const cleanSimplified = useMemo(
    () => extractAllCjkChars(hanziText).join(''),
    [hanziText]
  );
  const hasTraditionalOption = Boolean(cleanTraditional && cleanTraditional !== cleanSimplified);

  const activeWordText = useTraditional && hasTraditionalOption ? cleanTraditional : hanziText;
  const chars = useMemo(() => extractAllCjkChars(activeWordText), [activeWordText]);
  const phraseBreakdown = useMemo(
    () => analyzeHanziPhraseBreakdown(activeWordText),
    [activeWordText]
  );

  const [activeChar, setActiveChar] = useState(
    () => (preferredChar && chars.includes(preferredChar) ? preferredChar : chars[0] || '')
  );
  const [mode, setMode] = useState('guided'); // 'guided' | 'animate' | 'blind'
  const [gridType, setGridType] = useState('mi'); // 'mi' | 'nine' | 'tian'
  const [speed, setSpeed] = useState(1); // 0.6 | 1 | 1.5
  const [loadedEntry, setLoadedEntry] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [retryTick, setRetryTick] = useState(0);
  const [replayTick, setReplayTick] = useState(0);
  const [quizProgress, setQuizProgress] = useState(0);
  const [quizMistakes, setQuizMistakes] = useState(0);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [focusedStrokeIdx, setFocusedStrokeIdx] = useState(-1);
  const [masteryMap, setMasteryMap] = useState(() => getWritingMasteryMap());

  const hostRef = useRef(null);
  const writerRef = useRef(null);
  const charsRef = useRef(chars);
  charsRef.current = chars;
  const addToastRef = useRef(addToast);
  addToastRef.current = addToast;

  useEffect(() => {
    setUseTraditional(false);
  }, [hanziText, traditionalText]);

  // Sync activeChar & pre-warm all chars in multi-character words
  useEffect(() => {
    if (chars.length === 0) {
      setActiveChar('');
      return;
    }
    const next = preferredChar && chars.includes(preferredChar) ? preferredChar : chars[0];
    setActiveChar(next);
    setLoadError(false);
    if (chars.length > 1) preloadHanziChars(chars);
  }, [activeWordText, preferredChar, chars]);

  // Load stroke data reliably (same-origin edge/express cache + multi-CDN race)
  useEffect(() => {
    if (!activeChar) return undefined;
    let cancelled = false;
    setIsLoading(true);
    setLoadError(false);
    setFocusedStrokeIdx(-1);

    loadHanziStrokeData(activeChar)
      .then((data) => {
        if (cancelled) return;
        setLoadedEntry({ char: activeChar, data });
        setLoadError(false);
        setIsLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setLoadedEntry(null);
        setLoadError(true);
        setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeChar, retryTick]);

  const activeData = loadedEntry && loadedEntry.char === activeChar ? loadedEntry.data : null;

  const strokeList = useMemo(
    () => buildStrokeBreakdownList(activeData, INLINE_BOARD_SIZE, INLINE_BOARD_PADDING, 50, 5),
    [activeData]
  );

  // Synchronously mount HanziWriter once activeData is ready (zero StrictMode async races)
  useEffect(() => {
    if (typeof window === 'undefined' || !hostRef.current) return undefined;
    const target = hostRef.current;

    if (!activeChar || loadError || !activeData) {
      target.innerHTML = '';
      writerRef.current = null;
      return undefined;
    }

    target.innerHTML = '';
    setQuizProgress(0);
    setQuizMistakes(0);
    setQuizCompleted(false);

    let cancelled = false;
    let autoTimer = null;
    let localMistakes = 0;
    const totalStrokes = activeData.strokes?.length || 0;

    try {
      const writer = HanziWriter.create(target, activeChar, {
        width: INLINE_BOARD_SIZE,
        height: INLINE_BOARD_SIZE,
        padding: INLINE_BOARD_PADDING,
        renderer: 'svg',
        charDataLoader: (_c, onComplete) => onComplete(activeData),
        showOutline: mode !== 'blind',
        showCharacter: mode === 'animate',
        strokeAnimationSpeed: speed,
        delayBetweenStrokes: Math.round(280 / speed),
        strokeColor: '#38bdf8',
        radicalColor: '#f43f5e',
        outlineColor: mode === 'guided' ? 'rgba(251, 191, 36, 0.36)' : 'rgba(148, 163, 184, 0.28)',
        drawingColor: '#fbbf24',
        drawingWidth: 11,
        highlightColor: '#34d399',
        showHintAfterMisses: mode === 'guided' ? 1 : 2,
        highlightOnComplete: true,
        onLoadCharDataError: () => {
          if (!cancelled) setLoadError(true);
        }
      });

      ensureResponsiveHanziSvg(target, INLINE_BOARD_SIZE);
      writerRef.current = writer;

      if (mode === 'animate') {
        writer.animateCharacter();
      } else {
        writer.quiz({
          onMistake: () => {
            if (cancelled) return;
            localMistakes += 1;
            setQuizMistakes(localMistakes);
            playMismatchSound();
          },
          onCorrectStroke: (d) => {
            if (cancelled) return;
            setFocusedStrokeIdx(-1);
            setQuizProgress(d.strokeNum + 1);
            playClickSound();
          },
          onComplete: (summary) => {
            if (cancelled) return;
            const totalErr = summary?.totalMistakes ?? localMistakes;
            setQuizCompleted(true);
            playMatchSound();
            const updatedMap = recordWritingMastery(activeChar, totalStrokes || quizProgress + 1, totalErr, mode);
            setMasteryMap(updatedMap);
            const bonus = mode === 'blind' ? 4 : totalErr === 0 ? 3 : 2;
            awardLearningStars(bonus, 'chinese_writing', `Tập viết chữ "${activeChar}" trong Từ Điển`);
            addToastRef.current?.(`✍️ Hoàn thành nét chữ "${activeChar}"! +${bonus} ⭐`, 'success');

            const list = charsRef.current;
            if (list.length > 1) {
              const idx = list.indexOf(activeChar);
              if (idx >= 0 && idx < list.length - 1) {
                const nextCh = list[idx + 1];
                autoTimer = setTimeout(() => {
                  if (!cancelled) setActiveChar(nextCh);
                }, 900);
              }
            }
          }
        });
      }
    } catch {
      setLoadError(true);
    }

    return () => {
      cancelled = true;
      if (autoTimer) clearTimeout(autoTimer);
      try {
        writerRef.current?.cancelQuiz?.();
      } catch { }
      writerRef.current = null;
      target.innerHTML = '';
    };
  }, [activeChar, activeData, mode, speed, loadError, replayTick]);

  if (chars.length === 0) return null;

  const targetStepIdx =
    focusedStrokeIdx >= 0 && focusedStrokeIdx < strokeList.length
      ? focusedStrokeIdx
      : Math.min(quizProgress, Math.max(0, strokeList.length - 1));
  const activeStep = strokeList[targetStepIdx] || null;
  const activeCharMeta = phraseBreakdown.find((b) => b.char === activeChar) || null;
  const accuracyPct =
    quizProgress + quizMistakes > 0
      ? Math.round((quizProgress / (quizProgress + quizMistakes)) * 100)
      : 100;

  return (
    <div className="p-3.5 sm:p-4 rounded-2xl bg-slate-900/95 border border-emerald-500/35 space-y-3">
      {/* Header + Simplified/Traditional Toggle + Open Studio */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[11px] font-black uppercase text-emerald-300 flex items-center gap-1.5">
            <PenTool className="h-3.5 w-3.5" />
            <span>✍️ Tập Viết Hán Tự Từng Nét (Chuẩn Bút Thuận)</span>
          </span>
          {strokeList.length > 0 && (
            <span className="px-2 py-0.5 rounded-lg bg-cyan-500/15 border border-cyan-400/35 text-[10px] font-black text-cyan-200">
              {strokeList.length} nét
            </span>
          )}
          {activeCharMeta?.vi && (
            <span className="px-2 py-0.5 rounded-lg bg-pink-500/15 border border-pink-400/40 text-[10px] font-black text-pink-200">
              🗣️ {activeCharMeta.pinyin ? `${activeCharMeta.pinyin} → ` : ''}{activeCharMeta.vi}
            </span>
          )}
          {hasTraditionalOption && (
            <button
              type="button"
              onClick={() => setUseTraditional((v) => !v)}
              className={`px-2 py-0.5 rounded-lg border text-[10px] font-black cursor-pointer transition-colors ${useTraditional
                  ? 'bg-amber-500/25 border-amber-400 text-amber-200'
                  : 'bg-slate-800 border-white/15 text-slate-300 hover:text-white'
                }`}
              title="Chuyển đổi qua lại Giản thể / Phồn thể để luyện viết cả 2 dạng"
            >
              {useTraditional ? 'Phồn Thể' : 'Giản Thể'} ⇄
            </button>
          )}
        </div>

        {onOpenFullStudio && (
          <button
            type="button"
            onClick={() => onOpenFullStudio(activeWordText, activeChar)}
            className="px-2.5 py-1 rounded-xl bg-emerald-500/20 hover:bg-emerald-500 text-emerald-200 hover:text-slate-950 border border-emerald-400/45 text-[10.5px] font-black flex items-center gap-1 cursor-pointer transition-colors"
          >
            <Maximize2 className="h-3 w-3" />
            <span>Mở Studio Đầy Đủ</span>
          </button>
        )}
      </div>

      {/* Multi-character selector pills with Pinyin + Practiced check */}
      {chars.length > 1 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] font-bold text-slate-400 mr-0.5">Chọn chữ viết:</span>
          {chars.map((ch, idx) => {
            const meta = phraseBreakdown[idx];
            const isPracticed = Boolean(masteryMap[ch]);
            return (
              <button
                key={`${ch}_${idx}`}
                type="button"
                onClick={() => {
                  playClickSound();
                  setLoadError(false);
                  setActiveChar(ch);
                }}
                className={`px-2 py-1 rounded-xl border cursor-pointer transition-colors flex items-center gap-1 relative ${activeChar === ch
                    ? 'bg-gradient-to-br from-amber-500 to-rose-500 text-white border-amber-200 shadow'
                    : isPracticed
                      ? 'bg-emerald-950/50 border-emerald-400/45 text-emerald-200 hover:text-white'
                      : 'bg-slate-950 border-white/15 text-slate-300 hover:text-white'
                  }`}
              >
                <span className="text-base font-black leading-none">{ch}</span>
                {meta?.pinyin && (
                  <span className="text-[9.5px] font-mono-code opacity-85">{meta.pinyin}</span>
                )}
                {meta?.vi && (
                  <span className={`text-[9.5px] font-black ${activeChar === ch ? 'text-amber-100' : 'text-pink-300'}`}>
                    ({meta.vi})
                  </span>
                )}
                {isPracticed && <span className="text-[9px]">✅</span>}
              </button>
            );
          })}
        </div>
      )}

      {/* Main Board + Controls */}
      <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
        {/* Square Calligraphy Grid Canvas */}
        <div className="shrink-0 flex flex-col items-center gap-2">
          {/* Mode Switcher */}
          <div className="grid grid-cols-3 gap-1 w-full max-w-[224px]">
            {[
              { id: 'guided', label: '🧭 Dẫn Nét' },
              { id: 'animate', label: '🎬 Mẫu' },
              { id: 'blind', label: '🧠 Tự Nhớ' }
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  playClickSound();
                  setMode(m.id);
                }}
                className={`px-1.5 py-1 rounded-lg text-[10px] font-black border cursor-pointer transition-colors ${mode === m.id
                    ? 'bg-amber-500/25 border-amber-400 text-amber-200'
                    : 'bg-slate-950 border-white/10 text-slate-400 hover:text-white'
                  }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="relative w-[206px] sm:w-[224px] aspect-square rounded-2xl bg-[#0b1120] border-2 border-amber-400/55 shadow-[0_0_24px_rgba(245,158,11,0.18)] overflow-hidden select-none touch-none">
            {/* Calligraphy Grid SVG: Mi / Tian / Nine-Palace */}
            <svg
              viewBox={`0 0 ${INLINE_BOARD_SIZE} ${INLINE_BOARD_SIZE}`}
              className="absolute inset-0 w-full h-full pointer-events-none"
              aria-hidden="true"
            >
              <rect x="2" y="2" width={INLINE_BOARD_SIZE - 4} height={INLINE_BOARD_SIZE - 4} fill="none" stroke="rgba(248,113,113,0.38)" strokeWidth="1.5" />
              {gridType === 'nine' ? (
                <>
                  <line x1={INLINE_BOARD_SIZE / 3} y1="0" x2={INLINE_BOARD_SIZE / 3} y2={INLINE_BOARD_SIZE} stroke="rgba(248,113,113,0.3)" strokeDasharray="4 4" strokeWidth="1" />
                  <line x1={(INLINE_BOARD_SIZE * 2) / 3} y1="0" x2={(INLINE_BOARD_SIZE * 2) / 3} y2={INLINE_BOARD_SIZE} stroke="rgba(248,113,113,0.3)" strokeDasharray="4 4" strokeWidth="1" />
                  <line x1="0" y1={INLINE_BOARD_SIZE / 3} x2={INLINE_BOARD_SIZE} y2={INLINE_BOARD_SIZE / 3} stroke="rgba(248,113,113,0.3)" strokeDasharray="4 4" strokeWidth="1" />
                  <line x1="0" y1={(INLINE_BOARD_SIZE * 2) / 3} x2={INLINE_BOARD_SIZE} y2={(INLINE_BOARD_SIZE * 2) / 3} stroke="rgba(248,113,113,0.3)" strokeDasharray="4 4" strokeWidth="1" />
                </>
              ) : (
                <>
                  <line x1={INLINE_BOARD_SIZE / 2} y1="0" x2={INLINE_BOARD_SIZE / 2} y2={INLINE_BOARD_SIZE} stroke="rgba(248,113,113,0.3)" strokeDasharray="4 4" strokeWidth="1" />
                  <line x1="0" y1={INLINE_BOARD_SIZE / 2} x2={INLINE_BOARD_SIZE} y2={INLINE_BOARD_SIZE / 2} stroke="rgba(248,113,113,0.3)" strokeDasharray="4 4" strokeWidth="1" />
                  {gridType === 'mi' && (
                    <>
                      <line x1="0" y1="0" x2={INLINE_BOARD_SIZE} y2={INLINE_BOARD_SIZE} stroke="rgba(248,113,113,0.2)" strokeDasharray="4 4" strokeWidth="1" />
                      <line x1={INLINE_BOARD_SIZE} y1="0" x2="0" y2={INLINE_BOARD_SIZE} stroke="rgba(248,113,113,0.2)" strokeDasharray="4 4" strokeWidth="1" />
                    </>
                  )}
                </>
              )}
            </svg>

            {/* Fallback Watermark Glyph if offline/error */}
            {loadError && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <span
                  className="text-[148px] leading-none"
                  style={{
                    color: 'rgba(226, 232, 240, 0.34)',
                    fontFamily: "'KaiTi', 'STKaiti', 'Noto Serif SC', 'PingFang SC', 'Microsoft YaHei', serif"
                  }}
                >
                  {activeChar}
                </span>
              </div>
            )}

            {/* HanziWriter SVG Host */}
            <div
              ref={hostRef}
              className={`relative z-10 w-full h-full ${loadError ? 'hidden' : 'block'}`}
            />

            {/* Guided Next-Stroke Start Badge, Trajectory & Directional Arrowhead */}
            {mode === 'guided' && !loadError && activeStep?.startBoard && !quizCompleted && (
              <svg
                viewBox={`0 0 ${INLINE_BOARD_SIZE} ${INLINE_BOARD_SIZE}`}
                className="absolute inset-0 z-20 w-full h-full pointer-events-none"
                aria-hidden="true"
              >
                {activeStep.endBoard && (
                  <line
                    x1={activeStep.startBoard.x}
                    y1={activeStep.startBoard.y}
                    x2={activeStep.endBoard.x}
                    y2={activeStep.endBoard.y}
                    stroke="rgba(52, 211, 153, 0.72)"
                    strokeWidth="2"
                    strokeDasharray="4 3"
                    strokeLinecap="round"
                  />
                )}
                {activeStep.arrowPointsBoard && (
                  <polygon points={activeStep.arrowPointsBoard} fill="#34d399" />
                )}
                <circle cx={activeStep.startBoard.x} cy={activeStep.startBoard.y} r="10.5" fill="rgba(16, 185, 129, 0.25)" stroke="#34d399" strokeWidth="1.5" />
                <circle cx={activeStep.startBoard.x} cy={activeStep.startBoard.y} r="7.5" fill="#10b981" />
                <text x={activeStep.startBoard.x} y={activeStep.startBoard.y + 3} textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#020617">
                  {activeStep.num}
                </text>
              </svg>
            )}

            {/* Loading Overlay */}
            {isLoading && (
              <div className="absolute inset-0 z-30 bg-slate-950/75 flex flex-col items-center justify-center gap-1.5 text-center p-3">
                <div className="text-3xl font-black text-amber-300">{activeChar}</div>
                <div className="text-[11px] font-black text-cyan-200">⏳ Đang tải nét viết...</div>
              </div>
            )}

            {/* Completed Stamp */}
            {quizCompleted && mode !== 'animate' && (
              <div className="absolute top-1.5 right-1.5 z-30 px-2 py-0.5 rounded-full bg-emerald-500 text-slate-950 font-black text-[10px] flex items-center gap-1 shadow">
                <CheckCircle2 className="w-3 h-3" /> Chuẩn nét!
              </div>
            )}
          </div>

          {/* Action Buttons Under Board */}
          <div className="flex flex-wrap items-center justify-center gap-1">
            <button
              type="button"
              onClick={() => {
                playClickSound();
                setFocusedStrokeIdx(-1);
                if (loadError || !activeData) {
                  setLoadError(false);
                  setRetryTick((n) => n + 1);
                } else {
                  setReplayTick((n) => n + 1);
                }
              }}
              className="px-2 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/15 text-slate-200 text-[10.5px] font-black flex items-center gap-1 cursor-pointer"
              title="Viết lại từ đầu"
            >
              <RotateCcw className="w-3 h-3" />
              <span>{loadError ? 'Thử Lại' : 'Viết Lại'}</span>
            </button>

            {mode !== 'animate' && !loadError && (
              <button
                type="button"
                onClick={() => {
                  playClickSound();
                  const idx = Math.min(Math.max(0, quizProgress), Math.max(0, strokeList.length - 1));
                  setFocusedStrokeIdx(idx);
                  try {
                    writerRef.current?.highlightStroke?.(idx);
                  } catch { }
                }}
                className="px-2 py-1 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/45 text-amber-200 text-[10.5px] font-black flex items-center gap-1 cursor-pointer"
                title="Gợi ý nét tiếp theo"
              >
                <Lightbulb className="w-3 h-3" />
              </button>
            )}

            <button
              type="button"
              onClick={() => setGridType((g) => (g === 'mi' ? 'nine' : g === 'nine' ? 'tian' : 'mi'))}
              className="px-2 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/15 text-rose-200 text-[10px] font-black flex items-center gap-1 cursor-pointer"
              title="Đổi khung lưới thư pháp (Ô Mễ / Cửu Cung / Ô Điền)"
            >
              <Grid className="w-3 h-3" />
              <span>{gridType === 'mi' ? 'Mễ' : gridType === 'nine' ? '9 Cung' : 'Điền'}</span>
            </button>

            <button
              type="button"
              onClick={() => setSpeed((s) => (s === 0.6 ? 1 : s === 1 ? 1.5 : 0.6))}
              className="px-2 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/15 text-amber-200 text-[10px] font-black cursor-pointer"
              title="Tốc độ nét mẫu"
            >
              {speed}x
            </button>

            <button
              type="button"
              onClick={() => speakChineseWord(activeChar, '', { slow: true, zhMode: 'natural', delayMs: 0 })}
              className="px-2 py-1 rounded-xl bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/45 text-rose-200 text-[10.5px] font-black flex items-center gap-1 cursor-pointer"
              title={`Nghe phát âm "${activeChar}"`}
            >
              <Volume2 className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Right Side: Active Char Card + Live Calligraphy Coach + Step-by-Step Mini Diagrams */}
        <div className="flex-1 min-w-0 w-full space-y-2.5">
          {/* Active Character Linguistic Pill */}
          {activeCharMeta && (
            <div className="flex flex-wrap items-center gap-1.5 text-[10.5px] px-2.5 py-1.5 rounded-xl bg-slate-950/75 border border-white/10">
              <span className="font-black text-white text-xs">{activeCharMeta.char}</span>
              {activeCharMeta.pinyin && <span className="font-mono-code text-cyan-300 font-bold">{activeCharMeta.pinyin}</span>}
              {activeCharMeta.vi && <span className="text-pink-300 font-bold">🗣️ {activeCharMeta.vi}</span>}
              {activeCharMeta.hanViet && <span className="text-amber-300 font-bold">[{activeCharMeta.hanViet}]</span>}
              {activeCharMeta.radical && (
                <span className="text-slate-300">
                  • Bộ <strong className="text-amber-200">{activeCharMeta.radical.rad}</strong> ({activeCharMeta.radical.hv})
                </span>
              )}
            </div>
          )}

          {activeStep && !loadError ? (
            <div className="rounded-xl bg-slate-950/90 border border-emerald-400/30 p-2.5 text-xs space-y-1">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="font-black text-emerald-300">
                  {quizCompleted
                    ? `🎉 Hoàn hảo đủ ${strokeList.length} nét chữ "${activeChar}"!`
                    : `👉 Nét ${activeStep.num}/${strokeList.length}: ${activeStep.meta.symbol} ${activeStep.meta.nameVi} (${activeStep.meta.pinyin})`}
                </span>
                {mode !== 'animate' && (
                  <span className="text-[10px] font-mono-code font-black text-amber-300">
                    🎯 {accuracyPct}% • {quizProgress}/{strokeList.length} • Sai: {quizMistakes}
                  </span>
                )}
              </div>
              {!quizCompleted && (
                <>
                  <div className="text-[11px] text-slate-200 leading-snug">
                    🧭 {activeStep.meta.direction}
                    {activeStep.startZone && (
                      <span className="text-cyan-300 font-semibold">
                        {' '}• Ô {activeStep.startZone}{activeStep.endZone ? ` → ${activeStep.endZone}` : ''}
                      </span>
                    )}
                    {activeStep.isRadicalStroke ? ' • 🌸 Bộ thủ chính' : ''}
                  </div>
                  {activeStep.meta.penTipVi && (
                    <div className="text-[10.5px] text-amber-200/90 leading-snug">
                      🖌️ <strong>Kỹ thuật:</strong> {activeStep.meta.penTipVi}
                    </div>
                  )}
                </>
              )}
            </div>
          ) : loadError ? (
            <div className="rounded-xl bg-amber-950/40 border border-amber-400/40 p-2.5 text-[11px] text-amber-100">
              ⚠️ Chưa tải được dữ liệu bút thuận cho chữ "{activeChar}". Bấm <strong>Thử Lại</strong> hoặc mở Studio Đầy Đủ để luyện viết tự do!
            </div>
          ) : null}

          {/* Step-by-Step Mini Stroke Strip */}
          {strokeList.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[10px] font-bold text-slate-400">
                📐 Bấm từng ô để xem nét thứ tự (1 → {strokeList.length}):
              </div>
              <div className="grid grid-cols-5 xs:grid-cols-6 sm:grid-cols-5 md:grid-cols-6 gap-1.5 max-h-[168px] overflow-y-auto custom-scrollbar pr-0.5">
                {strokeList.map((st) => {
                  const isTarget = targetStepIdx === st.index && !quizCompleted;
                  const isDone = mode !== 'animate' && st.index < quizProgress;
                  return (
                    <button
                      key={st.num}
                      type="button"
                      onClick={() => {
                        playClickSound();
                        setFocusedStrokeIdx(st.index);
                        try {
                          if (mode === 'animate') writerRef.current?.animateStroke?.(st.index);
                          else writerRef.current?.highlightStroke?.(st.index);
                        } catch { }
                      }}
                      title={`Nét ${st.num}: ${st.meta.nameVi} (${st.meta.pinyin}) — ${st.meta.penTipVi || st.meta.direction}`}
                      className={`p-1 rounded-xl border flex flex-col items-center gap-0.5 cursor-pointer transition-colors ${isTarget
                          ? 'bg-amber-500/20 border-amber-400'
                          : isDone
                            ? 'bg-emerald-950/40 border-emerald-400/40'
                            : 'bg-slate-950/90 border-white/10 hover:border-cyan-400/50'
                        }`}
                    >
                      <span className={`text-[8.5px] font-black ${isTarget ? 'text-amber-300' : isDone ? 'text-emerald-300' : 'text-slate-400'}`}>
                        #{st.num}
                      </span>
                      <svg viewBox="0 0 50 50" className="w-9 h-9 rounded-md bg-[#090e1c] border border-white/10">
                        <line x1="25" y1="0" x2="25" y2="50" stroke="rgba(248,113,113,0.18)" strokeDasharray="2 2" strokeWidth="0.7" />
                        <line x1="0" y1="25" x2="50" y2="25" stroke="rgba(248,113,113,0.18)" strokeDasharray="2 2" strokeWidth="0.7" />
                        <g transform={st.miniTransform}>
                          {strokeList.slice(0, st.index).map((prev) => (
                            <path key={prev.num} d={prev.pathD} fill="rgba(148,163,184,0.42)" />
                          ))}
                          <path
                            d={st.pathD}
                            fill={st.isRadicalStroke ? '#fb7185' : isTarget ? '#fbbf24' : '#38bdf8'}
                          />
                        </g>
                        {st.startMini && (
                          <circle cx={st.startMini.x} cy={st.startMini.y} r="2.6" fill="#34d399" stroke="#020617" strokeWidth="0.8" />
                        )}
                      </svg>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
