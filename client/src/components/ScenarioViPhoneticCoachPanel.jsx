import { memo, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  PenTool,
  Sparkles,
  Volume2,
  X
} from 'lucide-react';
import {
  analyzeChineseToViReading,
  MANDARIN_TONE_GUIDE,
  PINYIN_TO_VI_RULES_GUIDE,
  SANDHI_RULES_GUIDE
} from '../utils/pinyinToVi.js';
import { TONE_COLOR_CLASSES } from '../utils/zhToneUtils.js';
import { speakChineseWord, speakVietnamese, speakWord } from '../services/nativeSpeechEngine.js';

const TONE_PILL_STYLES = {
  1: 'bg-sky-500/15 text-sky-200 border-sky-400/45',
  2: 'bg-emerald-500/15 text-emerald-200 border-emerald-400/45',
  3: 'bg-fuchsia-500/15 text-fuchsia-200 border-fuchsia-400/45',
  4: 'bg-amber-500/15 text-amber-200 border-amber-400/45',
  0: 'bg-slate-700/50 text-slate-300 border-slate-500/45'
};

const TONE_STROKE_COLORS = {
  1: '#38bdf8',
  2: '#34d399',
  3: '#e879f9',
  4: '#fbbf24',
  0: '#94a3b8'
};

/**
 * Crisp inline 5-level Chao pitch contour SVG (zero lag, sharp on Retina & both dark/daylight themes).
 */
export function TonePitchCurveSvg({ tone = 0, isHalfThird = false, className = 'w-7 h-3.5' }) {
  const color = TONE_STROKE_COLORS[tone] || TONE_STROKE_COLORS[0];
  return (
    <svg
      viewBox="0 0 28 14"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {/* Faint top (5) and bottom (1) pitch reference guides */}
      <line x1="2" y1="2.5" x2="26" y2="2.5" stroke="currentColor" strokeOpacity="0.16" strokeWidth="0.7" />
      <line x1="2" y1="11.5" x2="26" y2="11.5" stroke="currentColor" strokeOpacity="0.16" strokeWidth="0.7" />
      {tone === 1 && (
        <path d="M3 3 L25 3" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
      )}
      {tone === 2 && (
        <path d="M3 9.5 Q14 7 25 2.8" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
      )}
      {tone === 3 && !isHalfThird && (
        <path d="M3 8.5 Q12 13 17 11.2 T25 5.2" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
      )}
      {tone === 3 && isHalfThird && (
        <path d="M3 8.5 Q13 12.2 25 11.5" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
      )}
      {tone === 4 && (
        <path d="M3 2.8 L25 11.5" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
      )}
      {tone === 0 && (
        <circle cx="14" cy="7.5" r="2.4" fill={color} />
      )}
    </svg>
  );
}

/**
 * ScenarioViPhoneticCoachPanel — Flagship Ultra-Detailed Chinese -> Vietnamese Reading Studio
 * embedded inside Daily Scenarios (and reusable across dialogue screens).
 *
 * Features:
 * 1. Instant target switcher: Speaker line OR Reply Choice A / B / C
 * 2. Natural spoken Vietnamese reading with automatic Tone Sandhi (3+3, 不, 一) + Half-Third (21)
 * 3. Numbered speaking-rhythm clauses with per-clause normal (1×) & slow (0.65×) playback
 * 4. Interactive syllable matrix with 5-level Chao pitch SVG curves + 3-column mouth-shape coach
 * 5. Vietnamese Learner Pitfall Radar tailored to the exact sentence + collapsible 5-Tone/8-Rule cheat sheet
 */
export const ScenarioViPhoneticCoachPanel = memo(function ScenarioViPhoneticCoachPanel({
  speakerName = 'Nhân vật',
  speakerVoice = null,
  userVoice = null,
  turnZh = '',
  turnPinyin = '',
  turnVi = '',
  choices = [],
  initialTargetKey = 'turn',
  onWriteChar = null,
  onClose = null,
  addToast = null
}) {
  const [targetKey, setTargetKey] = useState(initialTargetKey || 'turn');
  const [selectedSylIdx, setSelectedSylIdx] = useState(0);
  const [showCheatSheet, setShowCheatSheet] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setTargetKey(initialTargetKey || 'turn');
    setSelectedSylIdx(0);
  }, [initialTargetKey, turnZh]);

  const targetOptions = useMemo(() => {
    const list = [
      {
        key: 'turn',
        shortLabel: `🎭 ${speakerName || 'Nhân vật'}`,
        zh: turnZh,
        pinyin: turnPinyin,
        vi: turnVi,
        voice: speakerVoice
      }
    ];
    for (const ch of Array.isArray(choices) ? choices : []) {
      if (!ch?.zh) continue;
      list.push({
        key: ch.key,
        shortLabel: `Đáp án ${ch.key}`,
        zh: ch.zh,
        pinyin: ch.pinyin || '',
        vi: ch.vi || '',
        voice: userVoice
      });
    }
    return list;
  }, [speakerName, speakerVoice, userVoice, turnZh, turnPinyin, turnVi, choices]);

  const activeTarget = useMemo(
    () => targetOptions.find((t) => t.key === targetKey) || targetOptions[0],
    [targetOptions, targetKey]
  );

  const analysis = useMemo(
    () => analyzeChineseToViReading(activeTarget?.zh || '', activeTarget?.pinyin || ''),
    [activeTarget?.zh, activeTarget?.pinyin]
  );

  const safeIdx = selectedSylIdx >= 0 && selectedSylIdx < analysis.items.length ? selectedSylIdx : 0;
  const focused = analysis.items[safeIdx] || null;

  const speakSentence = (text, { slow = false } = {}) => {
    if (!text) return;
    const opts = activeTarget?.voice?.speechOptions || { bilingual: false };
    speakChineseWord(text, '', { ...opts, slow, speedMultiplier: slow ? 0.68 : 1.0 });
  };

  const handleCopyFullNote = () => {
    if (!analysis.spokenVi) return;
    const lines = [
      activeTarget?.zh ? `🇨🇳 Hán tự: ${activeTarget.zh}` : '',
      analysis.pinyin ? `🔤 Pinyin: ${analysis.pinyin}` : '',
      `🇻🇳 Đọc Việt chuẩn: ${analysis.spokenVi}`,
      activeTarget?.vi ? `💬 Nghĩa: ${activeTarget.vi}` : ''
    ].filter(Boolean);
    try {
      navigator.clipboard?.writeText(lines.join('\n'));
      setCopied(true);
      addToast?.('📋 Đã sao chép trọn bộ Hán tự + Pinyin + Phiên âm Việt!', 'success');
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  };

  if (!activeTarget?.zh && !analysis.spokenVi) return null;

  return (
    <div
      data-scenario-phonetic-coach="true"
      className="relative z-10 rounded-2xl border border-pink-400/50 bg-[#0d132e]/98 p-3 space-y-2.5 shadow-2xl animate-fadeIn text-xs"
    >
      {/* 1. HEADER & TARGET SWITCHER (Speaker vs Choice A / B / C) */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="font-black text-pink-200 inline-flex items-center gap-1">
            <span>🇻🇳</span>
            <span>Phiên Âm Tiếng Việt Siêu Chi Tiết</span>
          </span>
          {analysis.hasSandhi && (
            <span className="px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-200 text-[10px] font-black">
              🔄 Có biến điệu bản xứ
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 flex-wrap">
          {targetOptions.map((opt) => {
            const isAct = opt.key === activeTarget.key;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => {
                  setTargetKey(opt.key);
                  setSelectedSylIdx(0);
                }}
                className={`px-2 py-0.5 rounded-lg border text-[10.5px] font-black cursor-pointer transition ${
                  isAct
                    ? 'bg-pink-500 text-white border-pink-300 shadow'
                    : 'bg-slate-900 text-slate-300 border-white/15 hover:border-pink-400/50 hover:text-white'
                }`}
              >
                {opt.shortLabel}
              </button>
            );
          })}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-1 ml-0.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white cursor-pointer"
              aria-label="Đóng bảng phiên âm chi tiết"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* 2. MASTER VIETNAMESE READING BANNER + AUDIO & COPY CONTROLS */}
      <div className="rounded-xl bg-gradient-to-r from-pink-950/50 via-[#151538] to-indigo-950/50 border border-pink-400/40 p-2.5 space-y-2">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 flex-1 space-y-1">
            <div className="text-sm sm:text-[15px] font-black text-white leading-snug">
              {activeTarget.zh}
            </div>
            {analysis.pinyin && (
              <div className="text-[11px] font-pinyin font-bold text-cyan-300 leading-snug">
                {analysis.pinyin}
              </div>
            )}
            <div
              data-phonetic-spoken-vi="true"
              className="text-sm sm:text-[15px] font-black text-pink-100 bg-pink-500/15 border border-pink-400/40 rounded-xl px-2.5 py-1.5 leading-relaxed tracking-wide"
            >
              🗣️ {analysis.spokenVi}
            </div>
            {analysis.hasSandhi && analysis.baseVi && analysis.baseVi !== analysis.spokenVi && (
              <div className="text-[10.5px] text-amber-200/95 leading-snug">
                🔄 <strong>Biến điệu bản xứ:</strong>{' '}
                <span className="line-through text-slate-400">{analysis.baseVi}</span> →{' '}
                <strong className="text-amber-300">{analysis.spokenVi}</strong>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => speakSentence(activeTarget.zh, { slow: false })}
              className="px-2.5 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500 text-rose-100 hover:text-white border border-rose-400/45 text-[10.5px] font-black inline-flex items-center gap-1 cursor-pointer transition"
              title="Nghe cả câu tốc độ chuẩn 1×"
            >
              <Volume2 className="w-3 h-3" />
              <span>Chuẩn</span>
            </button>
            <button
              type="button"
              onClick={() => speakSentence(activeTarget.zh, { slow: true })}
              className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-400 text-amber-200 hover:text-slate-950 border border-amber-400/45 text-[10.5px] font-black inline-flex items-center gap-1 cursor-pointer transition"
              title="Nghe chậm 0.68× để nghe rõ từng âm tiết & thanh điệu"
            >
              <span>🐢 Chậm</span>
            </button>
            <button
              type="button"
              onClick={handleCopyFullNote}
              className="px-2 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-white/15 text-slate-200 text-[10.5px] font-black inline-flex items-center gap-1 cursor-pointer transition"
              title="Sao chép Hán tự + Pinyin + Phiên âm Việt"
            >
              {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              <span>{copied ? 'Đã chép' : 'Chép'}</span>
            </button>
          </div>
        </div>

        {/* Sandhi Notes Callout */}
        {analysis.sandhiNotes.length > 0 && (
          <div className="rounded-lg bg-amber-500/12 border border-amber-400/35 px-2.5 py-1.5 space-y-0.5 text-[11px] text-amber-100">
            {analysis.sandhiNotes.map((note, idx) => (
              <div key={idx} className="font-bold leading-snug">🔄 {note}</div>
            ))}
          </div>
        )}
      </div>

      {/* 3. SPEAKING RHYTHM CLAUSES (NGẮT NHỊP ĐỌC THEO VẾ) */}
      {analysis.clauses.length >= 2 && (
        <div className="space-y-1.5">
          <div className="text-[10.5px] font-black text-cyan-200 flex items-center justify-between gap-2">
            <span>🎯 Ngắt nhịp đọc từng vế cho dễ trôi chảy ({analysis.clauses.length} vế):</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {analysis.clauses.map((cl, cIdx) => (
              <div
                key={`${cl.zh}_${cIdx}`}
                data-phonetic-clause-card="true"
                className="rounded-xl bg-slate-950/90 border border-white/12 px-2.5 py-2 flex items-start justify-between gap-2"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="w-4 h-4 rounded-full bg-cyan-500/25 border border-cyan-400/50 text-cyan-200 text-[9.5px] font-black flex items-center justify-center shrink-0">
                      {cIdx + 1}
                    </span>
                    <span className="font-black text-white text-xs">{cl.zh}</span>
                    <span className="text-[10px] font-mono-code text-slate-400">{cl.pinyin}</span>
                  </div>
                  <div className="text-[11.5px] font-black text-pink-200 pl-5 leading-snug">
                    🗣️ {cl.spokenVi}
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => speakSentence(cl.zh, { slow: false })}
                    className="p-1 rounded-md bg-cyan-500/20 hover:bg-cyan-400 hover:text-slate-950 text-cyan-200 cursor-pointer transition"
                    title={`Nghe vế ${cIdx + 1}`}
                  >
                    <Volume2 className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => speakSentence(cl.zh, { slow: true })}
                    className="px-1.5 py-0.5 rounded-md bg-amber-500/15 hover:bg-amber-400 hover:text-slate-950 text-amber-200 text-[10px] font-black cursor-pointer transition"
                    title={`Nghe chậm vế ${cIdx + 1}`}
                  >
                    🐢
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. INTERACTIVE SYLLABLE-BY-SYLLABLE MATRIX WITH 5-LEVEL CHAO PITCH CURVES */}
      {analysis.items.length > 0 && (
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px]">
            <span className="font-bold text-slate-300">
              🧩 Bấm từng chữ để nghe chậm &amp; soi khẩu hình môi–lưỡi–cao độ:
            </span>
            <button
              type="button"
              onClick={() => setShowCheatSheet((v) => !v)}
              className="text-purple-200 hover:text-purple-100 font-black inline-flex items-center gap-1 cursor-pointer"
            >
              <BookOpen className="w-3 h-3" />
              <span>Bảng 5 thanh &amp; 8 quy tắc</span>
              {showCheatSheet ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {analysis.items.map((it, idx) => {
              const isSelected = safeIdx === idx;
              const activeTone = it.spokenTone ?? it.tone ?? 0;
              const tonePillCls = TONE_PILL_STYLES[activeTone] || TONE_PILL_STYLES[0];
              const hanziToneCls = TONE_COLOR_CLASSES[activeTone] || 'text-white';
              const shortTag = it.sandhiApplied
                ? '🔄'
                : it.tags?.includes('💨 Bật hơi')
                ? '💨'
                : it.tags?.includes('👅 Uốn lưỡi')
                ? '👅'
                : it.tags?.includes('👄 Tròn môi ü')
                ? '👄'
                : it.tags?.includes('🔊 Đọc là "ư"')
                ? '🔊ư'
                : it.tags?.includes('🦷 Chạm răng')
                ? '🦷'
                : '';

              return (
                <button
                  key={`${it.char}_${it.pinyin}_${idx}`}
                  type="button"
                  data-phonetic-syllable-pill="true"
                  onClick={() => {
                    setSelectedSylIdx(idx);
                    if (it.char && /[\u4E00-\u9FFF]/.test(it.char)) {
                      speakWord(it.char, { lang: 'zh-CN', slow: true });
                    }
                  }}
                  className={`min-w-[74px] max-w-[110px] px-2 py-1.5 rounded-xl border flex flex-col items-center text-center cursor-pointer transition ${
                    isSelected
                      ? 'bg-[#17123a] border-pink-400 ring-1 ring-pink-300/70 shadow-lg'
                      : it.sandhiApplied
                      ? 'bg-amber-950/35 border-amber-400/50 hover:border-amber-300'
                      : 'bg-slate-950/90 border-white/12 hover:border-pink-400/60'
                  }`}
                  title={`${it.char !== '·' ? it.char : ''} (${it.pinyin}) → "${it.spokenVi}" — Bấm nghe chậm & xem khẩu hình`}
                >
                  <div className="flex items-center gap-1">
                    {it.char && it.char !== '·' && (
                      <span className={`text-lg font-black font-zh leading-none ${hanziToneCls}`}>
                        {it.char}
                      </span>
                    )}
                    {shortTag && <span className="text-[10px] leading-none">{shortTag}</span>}
                  </div>
                  <span className="text-[10px] font-pinyin font-bold text-cyan-300 mt-0.5 leading-tight">
                    {it.pinyin}
                  </span>
                  <span className="text-[11px] font-black text-pink-100 bg-pink-500/20 border border-pink-400/35 rounded-md px-1.5 py-[1px] mt-0.5 leading-tight">
                    {it.spokenVi}
                  </span>
                  <div className="flex items-center gap-1 mt-1">
                    <TonePitchCurveSvg tone={activeTone} isHalfThird={it.isHalfThird && !it.sandhiApplied} className="w-6 h-3 text-slate-300" />
                    <span className={`text-[9px] font-black px-1 rounded border leading-tight ${tonePillCls}`}>
                      {it.sandhiApplied
                        ? `T${it.tone}→${it.spokenTone}`
                        : it.isHalfThird
                        ? '½T3'
                        : activeTone === 0
                        ? 'Nhẹ'
                        : `T${activeTone}`}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 5. 3-COLUMN MOUTH-SHAPE & ARTICULATION COACH FOR SELECTED SYLLABLE */}
      {focused && !focused.isLiteral && (
        <div
          data-phonetic-mouth-coach="true"
          className="rounded-xl bg-slate-950/95 border border-cyan-400/35 p-2.5 space-y-2"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-black text-cyan-200 inline-flex items-center gap-1.5 flex-wrap">
              <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span>
                Soi khẩu hình chữ{' '}
                {focused.char && focused.char !== '·' ? `"${focused.char}" ` : ''}
                ({focused.pinyin} → <strong className="text-pink-300">{focused.spokenVi}</strong>)
              </span>
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[10px] font-mono-code font-black text-amber-200 bg-amber-500/15 border border-amber-400/35 px-2 py-0.5 rounded-lg">
                {focused.easyFormula}
              </span>
              <button
                type="button"
                onClick={() =>
                  speakVietnamese(
                    `Chữ này đọc gần âm tiếng Việt là ${focused.spokenVi}. Thanh mẫu: ${focused.initialTip}. Vận mẫu: ${focused.finalTip}. Thanh điệu: ${
                      focused.sandhiApplied
                        ? focused.sandhiNote
                        : focused.isHalfThird
                        ? focused.halfThirdNote
                        : focused.toneTip
                    }`
                  )
                }
                className="px-2 py-0.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-400 text-emerald-200 hover:text-slate-950 border border-emerald-400/45 text-[10px] font-black inline-flex items-center gap-1 cursor-pointer transition"
              >
                <Volume2 className="w-3 h-3" />
                <span>🇻🇳 Nghe mẹo</span>
              </button>
              {onWriteChar && focused.char && /[\u4E00-\u9FFF]/.test(focused.char) && (
                <button
                  type="button"
                  onClick={() => onWriteChar(focused.char)}
                  className="px-2 py-0.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-400 text-cyan-200 hover:text-slate-950 border border-cyan-400/45 text-[10px] font-black inline-flex items-center gap-1 cursor-pointer transition"
                >
                  <PenTool className="w-3 h-3" />
                  <span>Viết {focused.char}</span>
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 text-[11px]">
            <div className="rounded-lg bg-slate-900/90 border border-white/10 p-2 space-y-0.5">
              <div className="text-[10px] font-black uppercase text-pink-300">
                1. Thanh mẫu: {focused.initial || '∅'} → {focused.initialVi}
              </div>
              <div className="text-slate-200 leading-snug">{focused.initialTip}</div>
            </div>

            <div className="rounded-lg bg-slate-900/90 border border-white/10 p-2 space-y-0.5">
              <div className="text-[10px] font-black uppercase text-cyan-300">
                2. Vận mẫu: -{focused.final || '∅'} → {focused.finalVi}
              </div>
              <div className="text-slate-200 leading-snug">{focused.finalTip}</div>
            </div>

            <div className="rounded-lg bg-slate-900/90 border border-white/10 p-2 space-y-0.5">
              <div className="text-[10px] font-black uppercase text-amber-300 flex items-center gap-1.5">
                <span>
                  3.{' '}
                  {focused.sandhiApplied
                    ? `Biến điệu T${focused.tone}→T${focused.spokenTone}`
                    : focused.isHalfThird
                    ? 'Nửa Thanh 3 (21)'
                    : focused.toneLabel}
                </span>
                <TonePitchCurveSvg
                  tone={focused.spokenTone ?? focused.tone ?? 0}
                  isHalfThird={focused.isHalfThird && !focused.sandhiApplied}
                  className="w-6 h-3 text-slate-300 shrink-0"
                />
              </div>
              <div className="text-slate-200 leading-snug">
                {focused.sandhiApplied
                  ? focused.sandhiNote
                  : focused.isHalfThird
                  ? focused.halfThirdNote
                  : focused.toneTip}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 6. VIETNAMESE LEARNER PITFALL RADAR FOR THIS EXACT SENTENCE */}
      {analysis.pitfallRadar.length > 0 && (
        <div
          data-phonetic-pitfall-radar="true"
          className="rounded-xl bg-slate-950/85 border border-white/12 p-2.5 space-y-1.5"
        >
          <div className="text-[10.5px] font-black text-amber-200">
            🎯 Radar lỗi người Việt hay gặp trong câu này:
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {analysis.pitfallRadar.map((group) => (
              <div
                key={group.id}
                className="rounded-lg bg-slate-900/85 border border-white/10 px-2 py-1.5 space-y-0.5 text-[10.5px]"
              >
                <div className="flex items-center justify-between gap-1.5 flex-wrap">
                  <span className={`px-1.5 py-0.5 rounded border text-[10px] font-black ${group.badgeCls}`}>
                    {group.icon} {group.title}
                  </span>
                  <span className="font-mono-code font-bold text-pink-200 text-[10px]">
                    {group.samples
                      .slice(0, 5)
                      .map((s) => `${s.char || ''}${s.pinyin}(${s.spokenVi})`)
                      .join(' · ')}
                  </span>
                </div>
                <div className="text-slate-300 leading-snug">{group.advice}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 7. COLLAPSIBLE 5-TONE & 8-RULE QUICK REFERENCE SHEET */}
      {showCheatSheet && (
        <div className="rounded-xl bg-slate-950/98 border border-purple-400/40 p-2.5 space-y-2.5 text-[10.5px] animate-fadeIn">
          <div className="space-y-1.5">
            <div className="font-black text-purple-200">🎵 5 Thanh Điệu Phổ Thông &amp; Biểu Đồ Cao Độ:</div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
              {MANDARIN_TONE_GUIDE.map((t) => (
                <div key={t.tone} className={`rounded-lg border p-1.5 space-y-0.5 ${TONE_PILL_STYLES[t.tone]}`}>
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-black text-[10.5px]">{t.shortLabel}</span>
                    <TonePitchCurveSvg tone={t.tone} className="w-6 h-3" />
                  </div>
                  <div className="font-bold leading-tight">{t.viApprox}</div>
                  <div className="text-[9.5px] opacity-85 leading-snug">{t.tip}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-white/10 space-y-1">
            <div className="font-black text-amber-300">🔄 3 Quy Tắc Biến Điệu Vàng:</div>
            {SANDHI_RULES_GUIDE.map((r) => (
              <div key={r.id} className="text-slate-200 leading-snug">
                • <strong className="text-white">{r.title}:</strong>{' '}
                <span className="text-pink-300 font-bold">{r.formula}</span> —{' '}
                <span className="text-slate-300">{r.example}</span>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-white/10 space-y-1.5">
            <div className="font-black text-cyan-300">📘 8 Quy Tắc Quy Đổi Pinyin → Đọc Tiếng Việt:</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {PINYIN_TO_VI_RULES_GUIDE.map((r) => (
                <div key={r.group} className="rounded-lg bg-slate-900/90 border border-white/10 p-1.5 space-y-0.5">
                  <div className="font-black text-cyan-200 font-mono-code text-[10px]">{r.group}</div>
                  <div className="text-slate-200 leading-snug">{r.rule}</div>
                  <div className="text-pink-300 font-bold text-[10px]">VD: {r.sample}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

export default ScenarioViPhoneticCoachPanel;
