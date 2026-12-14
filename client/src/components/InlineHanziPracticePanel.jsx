import React, { useState, useEffect, useRef, useMemo } from 'react';
import HanziWriter from 'hanzi-writer';
import {
  Play,
  RotateCcw,
  PenTool,
  Lightbulb,
  Volume2,
  CheckCircle2,
  Maximize2
} from 'lucide-react';
import { extractAllCjkChars } from '../utils/hanziWritingCatalog.js';
import {
  loadHanziStrokeData,
  buildStrokeBreakdownList,
  ensureResponsiveHanziSvg
} from '../utils/hanziStrokeLoader.js';
import { speakChineseWord } from '../services/nativeSpeechEngine.js';
import { awardLearningStars } from '../services/learningProgressHub.js';
import { recordWritingMastery } from '../services/userStateVault.js';
import { playMatchSound, playMismatchSound, playClickSound } from '../utils/gameAudio.js';

const INLINE_BOARD_SIZE = 216;
const INLINE_BOARD_PADDING = 14;

/**
 * Compact interactive Hanzi stroke-order & guided tracing board embedded directly
 * inside super-detailed vocabulary modals (ChineseDictionaryPage & ChineseFlipCardGame).
 */
export default function InlineHanziPracticePanel({
  hanziText = '',
  preferredChar = null,
  onOpenFullStudio,
  addToast
}) {
  const chars = useMemo(() => extractAllCjkChars(hanziText), [hanziText]);
  const [activeChar, setActiveChar] = useState(
    () => (preferredChar && chars.includes(preferredChar) ? preferredChar : chars[0] || '')
  );
  const [mode, setMode] = useState('guided'); // 'guided' | 'animate'
  const [loadedEntry, setLoadedEntry] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [retryTick, setRetryTick] = useState(0);
  const [replayTick, setReplayTick] = useState(0);
  const [quizProgress, setQuizProgress] = useState(0);
  const [quizMistakes, setQuizMistakes] = useState(0);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [focusedStrokeIdx, setFocusedStrokeIdx] = useState(-1);

  const hostRef = useRef(null);
  const writerRef = useRef(null);
  const charsRef = useRef(chars);
  charsRef.current = chars;
  const addToastRef = useRef(addToast);
  addToastRef.current = addToast;

  // Sync activeChar whenever the modal switches to another vocabulary entry or preferredChar
  useEffect(() => {
    if (chars.length === 0) {
      setActiveChar('');
      return;
    }
    const next = preferredChar && chars.includes(preferredChar) ? preferredChar : chars[0];
    setActiveChar(next);
    setLoadError(false);
  }, [hanziText, preferredChar, chars]);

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
    () => buildStrokeBreakdownList(activeData, INLINE_BOARD_SIZE, INLINE_BOARD_PADDING, 48, 4),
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
        showOutline: true,
        showCharacter: mode === 'animate',
        strokeAnimationSpeed: 1,
        delayBetweenStrokes: 280,
        strokeColor: '#38bdf8',
        radicalColor: '#f43f5e',
        outlineColor: 'rgba(251, 191, 36, 0.34)',
        drawingColor: '#fbbf24',
        drawingWidth: 11,
        highlightColor: '#34d399',
        showHintAfterMisses: 1,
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
            recordWritingMastery(activeChar, totalStrokes || quizProgress + 1, totalErr, 'guided');
            const bonus = totalErr === 0 ? 3 : 2;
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
      } catch {}
      writerRef.current = null;
      target.innerHTML = '';
    };
  }, [activeChar, activeData, mode, loadError, replayTick]);

  if (chars.length === 0) return null;

  const targetStepIdx =
    focusedStrokeIdx >= 0 && focusedStrokeIdx < strokeList.length
      ? focusedStrokeIdx
      : Math.min(quizProgress, Math.max(0, strokeList.length - 1));
  const activeStep = strokeList[targetStepIdx] || null;

  return (
    <div className="p-3.5 sm:p-4 rounded-2xl bg-slate-900/95 border border-emerald-500/35 space-y-3">
      {/* Header + Character Switcher Pills */}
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
        </div>

        {onOpenFullStudio && (
          <button
            type="button"
            onClick={() => onOpenFullStudio(hanziText, activeChar)}
            className="px-2.5 py-1 rounded-xl bg-emerald-500/20 hover:bg-emerald-500 text-emerald-200 hover:text-slate-950 border border-emerald-400/45 text-[10.5px] font-black flex items-center gap-1 cursor-pointer transition"
          >
            <Maximize2 className="h-3 w-3" />
            <span>Mở Studio Đầy Đủ</span>
          </button>
        )}
      </div>

      {/* Multi-character selector pills */}
      {chars.length > 1 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] font-bold text-slate-400 mr-1">Chọn chữ viết:</span>
          {chars.map((ch, idx) => (
            <button
              key={`${ch}_${idx}`}
              type="button"
              onClick={() => {
                playClickSound();
                setLoadError(false);
                setActiveChar(ch);
              }}
              className={`w-8 h-8 rounded-xl text-base font-black border cursor-pointer transition ${
                activeChar === ch
                  ? 'bg-gradient-to-br from-amber-500 to-rose-500 text-white border-amber-200 shadow scale-105'
                  : 'bg-slate-950 border-white/15 text-slate-300 hover:text-white'
              }`}
            >
              {ch}
            </button>
          ))}
        </div>
      )}

      {/* Main Board + Controls */}
      <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
        {/* Square Mi-Grid Canvas */}
        <div className="shrink-0 flex flex-col items-center gap-2">
          <div className="relative w-[200px] sm:w-[216px] aspect-square rounded-2xl bg-[#0b1120] border-2 border-amber-400/55 shadow-[0_0_24px_rgba(245,158,11,0.18)] overflow-hidden select-none touch-none">
            {/* Mi-Grid SVG */}
            <svg
              viewBox={`0 0 ${INLINE_BOARD_SIZE} ${INLINE_BOARD_SIZE}`}
              className="absolute inset-0 w-full h-full pointer-events-none"
              aria-hidden="true"
            >
              <rect x="2" y="2" width={INLINE_BOARD_SIZE - 4} height={INLINE_BOARD_SIZE - 4} fill="none" stroke="rgba(248,113,113,0.36)" strokeWidth="1.5" />
              <line x1={INLINE_BOARD_SIZE / 2} y1="0" x2={INLINE_BOARD_SIZE / 2} y2={INLINE_BOARD_SIZE} stroke="rgba(248,113,113,0.3)" strokeDasharray="4 4" strokeWidth="1" />
              <line x1="0" y1={INLINE_BOARD_SIZE / 2} x2={INLINE_BOARD_SIZE} y2={INLINE_BOARD_SIZE / 2} stroke="rgba(248,113,113,0.3)" strokeDasharray="4 4" strokeWidth="1" />
              <line x1="0" y1="0" x2={INLINE_BOARD_SIZE} y2={INLINE_BOARD_SIZE} stroke="rgba(248,113,113,0.2)" strokeDasharray="4 4" strokeWidth="1" />
              <line x1={INLINE_BOARD_SIZE} y1="0" x2="0" y2={INLINE_BOARD_SIZE} stroke="rgba(248,113,113,0.2)" strokeDasharray="4 4" strokeWidth="1" />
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

            {/* Guided Next-Stroke Dot & Direction Vector */}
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
                <circle cx={activeStep.startBoard.x} cy={activeStep.startBoard.y} r="10" fill="rgba(16, 185, 129, 0.25)" stroke="#34d399" strokeWidth="1.5" />
                <circle cx={activeStep.startBoard.x} cy={activeStep.startBoard.y} r="7" fill="#10b981" />
                <text x={activeStep.startBoard.x} y={activeStep.startBoard.y + 3} textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#020617">
                  {activeStep.num}
                </text>
              </svg>
            )}

            {/* Loading Overlay */}
            {isLoading && (
              <div className="absolute inset-0 z-30 bg-slate-950/75 flex flex-col items-center justify-center gap-1.5 text-center p-3">
                <div className="text-3xl font-black text-amber-300 animate-pulse">{activeChar}</div>
                <div className="text-[11px] font-black text-cyan-200">⏳ Đang tải nét viết...</div>
              </div>
            )}

            {/* Completed Stamp */}
            {quizCompleted && mode === 'guided' && (
              <div className="absolute top-1.5 right-1.5 z-30 px-2 py-0.5 rounded-full bg-emerald-500 text-slate-950 font-black text-[10px] flex items-center gap-1 shadow">
                <CheckCircle2 className="w-3 h-3" /> Chuẩn nét!
              </div>
            )}
          </div>

          {/* Action Buttons Under Board */}
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                playClickSound();
                setMode((m) => (m === 'animate' ? 'guided' : 'animate'));
              }}
              className={`px-2.5 py-1 rounded-xl text-[11px] font-black border cursor-pointer flex items-center gap-1 transition ${
                mode === 'animate'
                  ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                  : 'bg-cyan-500/20 hover:bg-cyan-500/35 text-cyan-200 border-cyan-400/45'
              }`}
            >
              <Play className="w-3 h-3" />
              <span>{mode === 'animate' ? 'Tô Nét Ngay' : 'Xem Mẫu'}</span>
            </button>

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
              className="px-2.5 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/15 text-slate-200 text-[11px] font-black flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>{loadError ? 'Thử Lại' : 'Viết Lại'}</span>
            </button>

            {mode === 'guided' && !loadError && (
              <button
                type="button"
                onClick={() => {
                  playClickSound();
                  const idx = Math.min(Math.max(0, quizProgress), Math.max(0, strokeList.length - 1));
                  setFocusedStrokeIdx(idx);
                  try {
                    writerRef.current?.highlightStroke?.(idx);
                  } catch {}
                }}
                className="px-2 py-1 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/45 text-amber-200 text-[11px] font-black flex items-center gap-1 cursor-pointer"
                title="Gợi ý nét tiếp theo"
              >
                <Lightbulb className="w-3 h-3" />
              </button>
            )}

            <button
              type="button"
              onClick={() => speakChineseWord(activeChar, '', { slow: true, zhMode: 'natural', delayMs: 0 })}
              className="px-2 py-1 rounded-xl bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/45 text-rose-200 text-[11px] font-black flex items-center gap-1 cursor-pointer"
              title={`Nghe phát âm "${activeChar}"`}
            >
              <Volume2 className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Right Side: Live Stroke Coach + Step-by-Step Mini Diagrams */}
        <div className="flex-1 min-w-0 w-full space-y-2.5">
          {activeStep && !loadError ? (
            <div className="rounded-xl bg-slate-950/90 border border-emerald-400/30 p-2.5 text-xs space-y-1">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="font-black text-emerald-300">
                  {quizCompleted
                    ? `🎉 Hoàn hảo đủ ${strokeList.length} nét chữ "${activeChar}"!`
                    : `👉 Nét ${activeStep.num}/${strokeList.length}: ${activeStep.meta.symbol} ${activeStep.meta.nameVi} (${activeStep.meta.pinyin})`}
                </span>
                {mode === 'guided' && (
                  <span className="text-[10px] font-mono-code font-black text-amber-300">
                    Tiến độ: {quizProgress}/{strokeList.length} • Sai: {quizMistakes}
                  </span>
                )}
              </div>
              {!quizCompleted && (
                <div className="text-[11px] text-slate-300 leading-snug">
                  🧭 {activeStep.meta.direction}
                  {activeStep.isRadicalStroke ? ' • 🌸 Bộ thủ chính' : ''}
                </div>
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
                  const isDone = mode === 'guided' && st.index < quizProgress;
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
                        } catch {}
                      }}
                      title={`Nét ${st.num}: ${st.meta.nameVi}`}
                      className={`p-1 rounded-xl border flex flex-col items-center gap-0.5 cursor-pointer transition ${
                        isTarget
                          ? 'bg-amber-500/20 border-amber-400'
                          : isDone
                            ? 'bg-emerald-950/40 border-emerald-400/40'
                            : 'bg-slate-950/90 border-white/10 hover:border-cyan-400/50'
                      }`}
                    >
                      <span className={`text-[8.5px] font-black ${isTarget ? 'text-amber-300' : isDone ? 'text-emerald-300' : 'text-slate-400'}`}>
                        #{st.num}
                      </span>
                      <svg viewBox="0 0 48 48" className="w-9 h-9 rounded-md bg-[#090e1c] border border-white/10">
                        <line x1="24" y1="0" x2="24" y2="48" stroke="rgba(248,113,113,0.18)" strokeDasharray="2 2" strokeWidth="0.7" />
                        <line x1="0" y1="24" x2="48" y2="24" stroke="rgba(248,113,113,0.18)" strokeDasharray="2 2" strokeWidth="0.7" />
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
