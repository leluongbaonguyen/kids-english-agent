import { memo, useMemo, useState } from 'react';
import { Volume2, PenTool, HelpCircle, Sparkles, ChevronDown, ChevronUp } from 'lucide-react';
import { analyzeChineseToViReading, MANDARIN_TONE_GUIDE, SANDHI_RULES_GUIDE } from '../utils/pinyinToVi.js';
import { TONE_COLOR_CLASSES } from '../utils/zhToneUtils.js';
import { speakChineseWord, speakVietnamese, speakWord } from '../services/nativeSpeechEngine.js';

const TONE_BADGE_STYLES = {
  1: 'bg-sky-500/15 text-sky-200 border-sky-400/40',
  2: 'bg-emerald-500/15 text-emerald-200 border-emerald-400/40',
  3: 'bg-fuchsia-500/15 text-fuchsia-200 border-fuchsia-400/40',
  4: 'bg-amber-500/15 text-amber-200 border-amber-400/40',
  0: 'bg-slate-700/40 text-slate-300 border-slate-500/40'
};

/**
 * ChineseViReadingCard — Ultra-Detailed, Easy-to-Learn Chinese -> Vietnamese Phonetic Reading Card
 *
 * Shows:
 * 1. Highlighted native Vietnamese reading (with automatic Tone Sandhi: 3+3, 不, 一)
 * 2. Clickable syllable-by-syllable Hanzi -> Pinyin -> Vietnamese reading pills with 5-level tone melody & mouth-shape tags
 * 3. Instant mouth-shape / articulation breakdown for any selected syllable (Thanh mẫu + Vận mẫu + Thanh điệu + Công thức ghép)
 * 4. Optional slow (0.65x), normal (1.0x) audio & 1-click Hanzi writing jump
 */
export const ChineseViReadingCard = memo(function ChineseViReadingCard({
  hanzi = '',
  pinyin = '',
  meaning = '',
  showToneColors = true,
  highlightedCharIdx = -1,
  onWriteChar = null,
  showQuickRules = true,
  compact = false
}) {
  const analysis = useMemo(
    () => analyzeChineseToViReading(hanzi, pinyin),
    [hanzi, pinyin]
  );

  const [selectedIdx, setSelectedIdx] = useState(0);
  const [rulesOpen, setRulesOpen] = useState(false);

  if (!analysis.pinyin && !analysis.spokenVi) return null;

  const safeIdx = selectedIdx >= 0 && selectedIdx < analysis.items.length ? selectedIdx : 0;
  const focusedItem = analysis.items[safeIdx] || null;
  const cleanSpeakText = String(hanzi || '').split('/')[0].trim();

  return (
    <div className={`rounded-2xl border border-pink-400/35 bg-slate-900/95 space-y-3 ${compact ? 'p-3' : 'p-3.5 sm:p-4'}`}>
      {/* Top Bar: Headline Reading + Sandhi Pill + Audio Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-black uppercase tracking-wider text-pink-300 flex items-center gap-1">
              <span>🇻🇳</span>
              <span>Phiên Âm Tiếng Việt Siêu Chi Tiết</span>
            </span>
            {analysis.hasSandhi && (
              <span className="px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/45 text-amber-200 text-[10px] font-black">
                🔄 Đã áp dụng Biến điệu bản xứ
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-baseline gap-2">
            <span className="text-base sm:text-lg font-black text-pink-100 tracking-wide bg-pink-500/15 px-3 py-1 rounded-xl border border-pink-400/40">
              🗣️ {analysis.spokenVi}
            </span>
            {analysis.hasSandhi && analysis.baseVi && analysis.baseVi !== analysis.spokenVi && (
              <span className="text-[11px] text-slate-400 font-semibold">
                (Thanh gốc từng chữ: <span className="line-through opacity-80">{analysis.baseVi}</span> → Đọc tự nhiên: <strong className="text-amber-300">{analysis.spokenVi}</strong>)
              </span>
            )}
          </div>
        </div>

        {/* Audio Speed & Vietnamese Voice Buttons */}
        {(cleanSpeakText || meaning) && (
          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            {cleanSpeakText && (
              <>
                <button
                  type="button"
                  onClick={() => speakChineseWord(cleanSpeakText, meaning, { zhMode: 'natural' })}
                  className="px-2.5 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500 text-rose-200 hover:text-white border border-rose-400/45 text-[11px] font-black inline-flex items-center gap-1 cursor-pointer transition-colors"
                  title="Nghe giọng Bắc Kinh chuẩn (1.0x)"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>Nghe chuẩn</span>
                </button>
                <button
                  type="button"
                  onClick={() => speakChineseWord(cleanSpeakText, meaning, { slow: true })}
                  className="px-2.5 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500 text-amber-200 hover:text-slate-950 border border-amber-400/45 text-[11px] font-black inline-flex items-center gap-1 cursor-pointer transition-colors"
                  title="Nghe chậm 0.65x rõ từng thanh điệu"
                >
                  <span>🐢 Chậm</span>
                </button>
              </>
            )}
            {meaning && (
              <button
                type="button"
                onClick={() => speakVietnamese(meaning)}
                className="px-2.5 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500 text-emerald-200 hover:text-slate-950 border border-emerald-400/45 text-[11px] font-black inline-flex items-center gap-1 cursor-pointer transition-colors"
                title="Đọc nghĩa tiếng Việt chuẩn"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>🇻🇳 Đọc Việt</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Sandhi Callout Box (only when actual sandhi occurs, e.g. 你好, 不是, 一个) */}
      {analysis.sandhiNotes.length > 0 && (
        <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-400/35 text-[11px] text-amber-100 space-y-0.5 leading-relaxed">
          {analysis.sandhiNotes.map((note, idx) => (
            <div key={idx} className="font-bold">🔄 {note}</div>
          ))}
        </div>
      )}

      {/* Syllable-by-Syllable Interactive Pills */}
      {analysis.items.length > 0 && (
        <div className="space-y-2">
          <div className="text-[10.5px] font-bold text-slate-300 flex items-center justify-between gap-2 flex-wrap">
            <span>🧩 Bấm vào từng chữ để nghe phát âm chậm &amp; xem mẹo đặt lưỡi / khẩu hình:</span>
            {showQuickRules && (
              <button
                type="button"
                onClick={() => setRulesOpen((v) => !v)}
                className="text-cyan-300 hover:text-cyan-200 font-black inline-flex items-center gap-1 cursor-pointer"
              >
                <HelpCircle className="h-3.5 w-3.5" />
                <span>Mẹo 5 Thanh &amp; Biến điệu</span>
                {rulesOpen ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {analysis.items.map((b, i) => {
              const isSelected = safeIdx === i;
              const isGlowing = highlightedCharIdx === i;
              const activeTone = b.spokenTone ?? b.tone ?? 0;
              const toneBadgeCls = TONE_BADGE_STYLES[activeTone] || TONE_BADGE_STYLES[0];
              const toneTextCls = showToneColors ? (TONE_COLOR_CLASSES[activeTone] || 'text-white') : 'text-white';

              return (
                <div
                  key={`${b.char}_${b.pinyin}_${i}`}
                  className={`rounded-2xl border flex flex-col items-center min-w-[92px] max-w-[140px] overflow-hidden transition-colors shadow ${
                    isGlowing
                      ? 'bg-amber-500/25 border-amber-400 ring-2 ring-amber-400/60'
                      : isSelected
                        ? 'bg-slate-950 border-pink-400 ring-1 ring-pink-400/50'
                        : 'bg-slate-950/90 border-slate-800 hover:border-pink-400/60'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedIdx(i);
                      if (b.char && /[\u4E00-\u9FFF]/.test(b.char)) {
                        speakWord(b.char, { lang: 'zh-CN', slow: true });
                      }
                    }}
                    className="w-full px-2.5 pt-2 pb-1.5 flex flex-col items-center cursor-pointer text-center"
                    title={`Bấm nghe chậm & xem khẩu hình "${b.char !== '·' ? b.char : b.pinyin}"`}
                  >
                    {b.char && b.char !== '·' && (
                      <span className={`text-2xl font-black font-zh leading-none ${isGlowing ? 'text-amber-300' : toneTextCls}`}>
                        {b.char}
                      </span>
                    )}
                    <span className={`text-xs font-pinyin font-black mt-0.5 ${showToneColors ? (TONE_COLOR_CLASSES[b.tone] || 'text-cyan-300') : 'text-cyan-300'}`}>
                      {b.pinyin}
                    </span>
                    <span className="text-xs font-black text-pink-100 bg-pink-500/20 px-2 py-0.5 rounded-lg border border-pink-400/40 mt-1">
                      🗣️ {b.spokenVi}
                    </span>
                    <span className={`text-[9.5px] font-black px-1.5 py-0.5 rounded-full border mt-1 ${toneBadgeCls}`}>
                      {b.sandhiApplied ? `T${b.tone}→T${b.spokenTone}` : b.toneShortLabel} {b.spokenContour || b.toneContour}
                    </span>
                    {b.tags?.length > 0 && (
                      <div className="flex flex-wrap justify-center gap-0.5 mt-1">
                        {b.tags.slice(0, 2).map((tg) => (
                          <span
                            key={tg}
                            className="text-[8.5px] font-black px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-200 border border-cyan-400/30 whitespace-nowrap"
                          >
                            {tg}
                          </span>
                        ))}
                      </div>
                    )}
                  </button>

                  {onWriteChar && b.char && /[\u4E00-\u9FFF]/.test(b.char) && (
                    <button
                      type="button"
                      onClick={() => onWriteChar(b.char)}
                      className="w-full py-1 px-2 bg-emerald-500/15 hover:bg-emerald-500 text-emerald-300 hover:text-slate-950 border-t border-slate-800 text-[10px] font-black flex items-center justify-center gap-1 cursor-pointer transition-colors"
                      title={`Tập viết từng nét chữ "${b.char}"`}
                    >
                      <PenTool className="h-2.5 w-2.5" />
                      <span>Viết {b.char}</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Detailed Mouth-Shape & Articulation Coach for Focused Syllable */}
      {focusedItem && !focusedItem.isLiteral && (
        <div className="p-3 rounded-xl bg-slate-950/90 border border-cyan-400/30 space-y-2 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-black text-cyan-200 flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-amber-300 shrink-0" />
              <span>
                Hướng Dẫn Đọc Chữ{' '}
                {focusedItem.char && focusedItem.char !== '·' ? `"${focusedItem.char}" ` : ''}
                ({focusedItem.pinyin} → <strong className="text-pink-300">{focusedItem.spokenVi}</strong>)
              </span>
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[10.5px] font-mono-code font-black text-amber-300 bg-amber-500/15 px-2 py-0.5 rounded-lg border border-amber-400/35">
                {focusedItem.easyFormula}
              </span>
              <button
                type="button"
                onClick={() =>
                  speakVietnamese(
                    `Cách đọc chữ này gần âm tiếng Việt là ${focusedItem.spokenVi}. Thanh mẫu: ${focusedItem.initialTip}. Vận mẫu: ${focusedItem.finalTip}. Thanh điệu: ${focusedItem.sandhiApplied ? focusedItem.sandhiNote : focusedItem.toneTip}`
                  )
                }
                className="px-2 py-0.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500 text-emerald-200 hover:text-slate-950 border border-emerald-400/40 text-[10.5px] font-black inline-flex items-center gap-1 cursor-pointer transition-colors"
                title="Đọc hướng dẫn khẩu hình & thanh điệu bằng tiếng Việt"
              >
                <Volume2 className="h-3 w-3" />
                <span>🇻🇳 Nghe hướng dẫn</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
            <div className="p-2 rounded-xl bg-slate-900/90 border border-white/10 space-y-0.5">
              <div className="text-[10px] font-black uppercase text-pink-300">
                1. Thanh mẫu: {focusedItem.initial || '∅'} → {focusedItem.initialVi}
              </div>
              <div className="text-slate-200 leading-snug">{focusedItem.initialTip}</div>
            </div>

            <div className="p-2 rounded-xl bg-slate-900/90 border border-white/10 space-y-0.5">
              <div className="text-[10px] font-black uppercase text-cyan-300">
                2. Vận mẫu: -{focusedItem.final || '∅'} → {focusedItem.finalVi}
              </div>
              <div className="text-slate-200 leading-snug">{focusedItem.finalTip}</div>
            </div>

            <div className="p-2 rounded-xl bg-slate-900/90 border border-white/10 space-y-0.5">
              <div className="text-[10px] font-black uppercase text-amber-300">
                3. {focusedItem.sandhiApplied ? `Biến điệu T${focusedItem.tone} → T${focusedItem.spokenTone} (${focusedItem.spokenContour})` : focusedItem.toneLabel}
              </div>
              <div className="text-slate-200 leading-snug">
                {focusedItem.sandhiApplied ? focusedItem.sandhiNote : focusedItem.toneTip}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Optional Collapsible 5-Tone & Sandhi Cheat Sheet */}
      {rulesOpen && (
        <div className="p-3 rounded-xl bg-slate-950/95 border border-purple-400/35 space-y-2.5 text-[11px]">
          <div className="font-black text-purple-200">🎵 Bảng Nhớ Nhanh 5 Thanh Điệu Cho Người Việt:</div>
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-1.5">
            {MANDARIN_TONE_GUIDE.map((t) => (
              <div key={t.tone} className={`p-2 rounded-xl border ${TONE_BADGE_STYLES[t.tone]}`}>
                <div className="font-black text-xs">{t.shortLabel} ({t.code})</div>
                <div className="font-bold opacity-95 mt-0.5">{t.viApprox}</div>
                <div className="text-[10px] opacity-85 mt-0.5 leading-snug">{t.tip}</div>
              </div>
            ))}
          </div>
          <div className="pt-2 border-t border-white/10 space-y-1">
            <div className="font-black text-amber-300">🔄 3 Quy Tắc Biến Điệu Vàng (Đọc Như Người Bản Xứ):</div>
            {SANDHI_RULES_GUIDE.map((r) => (
              <div key={r.id} className="text-slate-200 leading-snug">
                • <strong className="text-white">{r.title}:</strong> <span className="text-pink-300 font-bold">{r.formula}</span> — <span className="text-slate-300">{r.example}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
});

export default ChineseViReadingCard;
