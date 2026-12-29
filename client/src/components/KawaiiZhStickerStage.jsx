import { memo } from 'react';
import VocabSmartIcon from './VocabSmartIcon.jsx';
import {
  TONE_COLOR_CLASSES,
  TONE_HEX,
  getKawaiiThemeForEntry,
  detectSyllableTone,
  splitExampleHighlight
} from '../utils/zhToneUtils.js';

/**
 * ToneColoredHanzi — Renders each Chinese character in its exact pedagogical tone color
 * (matches ChineseFlipCardGame.jsx: T1 sky, T2 emerald, T3 fuchsia, T4 amber, neutral slate).
 */
export const ToneColoredHanzi = memo(function ToneColoredHanzi({
  text,
  toneList,
  enabled = true,
  className = ''
}) {
  const raw = String(text || '');
  if (!enabled || !Array.isArray(toneList) || toneList.length === 0) {
    return <span className={className}>{raw}</span>;
  }

  let cjkIdx = 0;
  return (
    <span className={className}>
      {Array.from(raw).map((ch, i) => {
        if (/[\u4e00-\u9fff]/.test(ch)) {
          const info = toneList[cjkIdx];
          cjkIdx += 1;
          const t = info?.tone ?? 0;
          return (
            <span key={i} className={TONE_COLOR_CLASSES[t] || 'text-white'}>
              {ch}
            </span>
          );
        }
        return (
          <span key={i} className="text-slate-400">
            {ch}
          </span>
        );
      })}
    </span>
  );
});

/**
 * ToneColoredPinyin — Renders each syllable of Pinyin tinted by its tone mark.
 */
export const ToneColoredPinyin = memo(function ToneColoredPinyin({
  pinyin,
  toneList,
  enabled = true,
  className = ''
}) {
  const raw = String(pinyin || '').split('/')[0].trim();
  if (!enabled) {
    return <span className={`text-cyan-200 ${className}`}>{raw}</span>;
  }
  if (Array.isArray(toneList) && toneList.length > 0 && toneList.every((t) => t.pinyin)) {
    return (
      <span className={`inline-flex items-baseline flex-wrap gap-x-0.5 ${className}`}>
        {toneList.map((t, i) => (
          <span key={i} className={TONE_COLOR_CLASSES[t.tone] || 'text-cyan-200'}>
            {t.pinyin}
          </span>
        ))}
      </span>
    );
  }
  return (
    <span className={className}>
      {raw.split(/(\s+)/).map((tok, i) => {
        if (/^\s+$/.test(tok)) return tok;
        const t = detectSyllableTone(tok);
        return (
          <span key={i} className={TONE_COLOR_CLASSES[t] || 'text-cyan-200'}>
            {tok}
          </span>
        );
      })}
    </span>
  );
});

/**
 * ToneMelodyMini — Tiny static SVG pitch contour strip showing the 5-tone melody
 * (T1 high flat, T2 rising, T3 dip-rise, T4 sharp drop, T0 soft dot). Zero animations.
 */
export const ToneMelodyMini = memo(function ToneMelodyMini({
  toneList = [],
  compact = true
}) {
  if (!Array.isArray(toneList) || toneList.length === 0 || toneList.length > 6) return null;
  const cellW = compact ? 14 : 20;
  const h = compact ? 14 : 20;
  const totalW = toneList.length * cellW;
  const padY = compact ? 3 : 4;
  const top = padY;
  const mid = h / 2;
  const bot = h - padY;

  return (
    <svg
      width={totalW}
      height={h}
      viewBox={`0 0 ${totalW} ${h}`}
      className="inline-block shrink-0 align-middle"
      aria-hidden="true"
    >
      {toneList.map((item, idx) => {
        const x0 = idx * cellW + 2.5;
        const x1 = (idx + 1) * cellW - 2.5;
        const xm = (x0 + x1) / 2;
        const t = item.tone ?? 0;
        const stroke = TONE_HEX[t] || '#cbd5e1';
        const sw = compact ? 2 : 2.5;

        if (t === 1) {
          return <line key={idx} x1={x0} y1={top + 0.5} x2={x1} y2={top + 0.5} stroke={stroke} strokeWidth={sw} strokeLinecap="round" />;
        }
        if (t === 2) {
          return <line key={idx} x1={x0} y1={bot - 1} x2={x1} y2={top + 0.5} stroke={stroke} strokeWidth={sw} strokeLinecap="round" />;
        }
        if (t === 3) {
          return <path key={idx} d={`M ${x0} ${mid} Q ${xm} ${bot + 1} ${x1} ${mid - 1}`} fill="none" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />;
        }
        if (t === 4) {
          return <line key={idx} x1={x0} y1={top + 0.5} x2={x1} y2={bot - 0.5} stroke={stroke} strokeWidth={sw} strokeLinecap="round" />;
        }
        return <circle key={idx} cx={xm} cy={mid} r={compact ? 1.8 : 2.3} fill={stroke} />;
      })}
    </svg>
  );
});

/**
 * HighlightedZhExample — Highlights occurrences of the target Chinese word inside exampleZh.
 */
export const HighlightedZhExample = memo(function HighlightedZhExample({
  exampleZh,
  hanzi,
  className = ''
}) {
  const segments = splitExampleHighlight(exampleZh, hanzi);
  return (
    <span className={className}>
      {segments.map((seg, i) =>
        seg.hit ? (
          <mark
            key={i}
            className="bg-amber-400/20 text-amber-200 font-black px-0.5 rounded underline decoration-pink-400/70 decoration-2 underline-offset-2"
          >
            {seg.text}
          </mark>
        ) : (
          <span key={i}>{seg.text}</span>
        )
      )}
    </span>
  );
});

/**
 * KawaiiZhStickerStage — Cute, glossy pastel cushion stage framing every Chinese word's 3D icon.
 * Strictly static (zero infinite animations, zero backdrop-blur) for crisp readability & 60fps scrolling.
 */
const KawaiiZhStickerStage = memo(function KawaiiZhStickerStage({
  entry,
  size = 'card',
  showEnCaption = true
}) {
  const theme = getKawaiiThemeForEntry(entry);
  const pos = String(entry?.pos || '');
  const isModal = size === 'modal';

  const cornerTag = /成语|熟语|thành ngữ/i.test(pos)
    ? { label: '成', cls: 'bg-amber-400 text-slate-950', title: 'Thành ngữ (成语)' }
    : /离合|ly hợp/i.test(pos)
      ? { label: '↔', cls: 'bg-emerald-400 text-slate-950', title: 'Động từ ly hợp (离合词)' }
      : /^量词|lượng từ/i.test(pos) && !/名词/.test(pos)
        ? { label: '量', cls: 'bg-sky-400 text-slate-950', title: 'Lượng từ (量词)' }
        : null;

  const boxCls = isModal
    ? 'w-28 h-28 sm:w-32 sm:h-32 rounded-[26px] p-3'
    : 'w-[84px] h-[84px] rounded-[22px] p-2';
  const iconCls = isModal
    ? 'w-20 h-20 sm:w-24 sm:h-24 text-6xl'
    : 'w-14 h-14 text-4xl';

  return (
    <div className={`shrink-0 flex flex-col items-center ${isModal ? 'gap-1.5' : 'gap-1 w-[84px]'}`}>
      <div
        className={`relative border flex items-center justify-center shadow-inner overflow-hidden ${boxCls} ${theme.stageBg}`}
      >
        {/* Soft radial pastel glow cushion behind icon (zero blur cost) */}
        <span
          className="absolute inset-1 rounded-full pointer-events-none"
          style={{ background: theme.stageGlow }}
          aria-hidden="true"
        />

        {/* Subtle glossy candy highlight pill */}
        <span
          className="absolute top-1.5 left-2 w-5 h-2 rounded-full bg-white/15 -rotate-12 pointer-events-none"
          aria-hidden="true"
        />

        {/* Tiny static 4-point kawaii sparkles */}
        <svg
          width="10"
          height="10"
          viewBox="0 0 12 12"
          className="absolute top-1.5 right-1.5 opacity-75 pointer-events-none"
          aria-hidden="true"
        >
          <path d="M6 0.5 L7.2 4.8 L11.5 6 L7.2 7.2 L6 11.5 L4.8 7.2 L0.5 6 L4.8 4.8 Z" fill={theme.sparkle} />
        </svg>
        <svg
          width="7"
          height="7"
          viewBox="0 0 12 12"
          className="absolute bottom-2 left-2 opacity-55 pointer-events-none"
          aria-hidden="true"
        >
          <path d="M6 0.5 L7.2 4.8 L11.5 6 L7.2 7.2 L6 11.5 L4.8 7.2 L0.5 6 L4.8 4.8 Z" fill="#ffffff" />
        </svg>

        {/* Main 3D Icon (v134 Infinite-DPI 3D Vector / Remastered Pixar 3D / Semantic Fluent 3D / Flag Emoji) */}
        <div className="relative z-10 flex items-center justify-center">
          <VocabSmartIcon
            item={{
              ...(entry.vocabItem || {}),
              id: entry.vocabItem?.id || entry.id,
              zhId: entry.id,
              word: entry.vocabItem?.word || entry.enWord || '',
              hanzi: entry.hanzi || '',
              meaning: entry.meaning || '',
              topic: entry.topic || '',
              hexColor: entry.hexColor || entry.vocabItem?.hex || null,
              emoji: entry.emoji || entry.vocabItem?.image || ''
            }}
            className={iconCls}
          />
        </div>

        {/* Exact hex swatch dot for color vocabulary */}
        {entry.hexColor && (
          <span
            className="absolute bottom-1.5 left-1.5 z-20 w-3.5 h-3.5 rounded-full border-2 border-white/85 shadow-sm"
            style={{ backgroundColor: entry.hexColor }}
            title={`Mã màu ${entry.hexColor}`}
          />
        )}

        {/* Tiny semantic badge for idioms / separable verbs / measure words */}
        {cornerTag && (
          <span
            className={`absolute bottom-1 right-1 z-20 px-1 py-0 rounded-md text-[9px] font-black leading-tight shadow-sm ${cornerTag.cls}`}
            title={cornerTag.title}
          >
            {cornerTag.label}
          </span>
        )}
      </div>

      {showEnCaption && entry.enWord && (
        <span
          className={`font-bold text-slate-300/90 truncate max-w-full leading-tight text-center ${
            isModal ? 'text-xs px-2 py-0.5 rounded-full bg-white/5 border border-white/10' : 'text-[9.5px]'
          }`}
          title={`Tiếng Anh: ${entry.enWord}`}
        >
          {entry.enWord}
        </span>
      )}
    </div>
  );
});

export default KawaiiZhStickerStage;
