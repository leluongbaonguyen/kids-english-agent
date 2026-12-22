import { memo, useMemo, useState } from 'react';
import { Volume2, Sparkles, RotateCcw, BookOpen, Copy, Check } from 'lucide-react';
import {
  transcribeAnyChineseInput,
  PINYIN_TO_VI_RULES_GUIDE,
  MANDARIN_TONE_GUIDE,
  SANDHI_RULES_GUIDE
} from '../utils/pinyinToVi.js';
import { ChineseViReadingCard } from './ChineseViReadingCard.jsx';
import { speakChineseWord } from '../services/nativeSpeechEngine.js';

const PRESET_PRACTICE_SAMPLES = [
  { label: '👋 Chào hỏi (Biến điệu 3+3)', text: '你好！我很高兴认识你。', note: 'nǐ hǎo → ní-hảo, hěn hǎo → hấn-hảo' },
  { label: '🍎 Biến điệu 不 (pú)', text: '我不去买水果，我想吃苹果。', note: 'bù qù → pú chuỵ, mǎi shuǐguǒ → mái suấy-cuổ' },
  { label: '1️⃣ Biến điệu 一 (í / ị)', text: '一个人，一天学一点中文。', note: 'yī gè → í cợ, yī tiān → ị thiên' },
  { label: '🐼 Gấu trúc & Uốn lưỡi', text: '中国的熊猫很可爱，老师教我们读书。', note: 'Zhōngguó → Trung-cuố, xióngmāo → xiúng-mao' },
  { label: '👄 Âm tròn môi ü', text: '我去学校看小鱼和绿茶。', note: 'qù → chụy, xué → xuyế, yú → uý, lǜ → luỵ' },
  { label: '🙏 Cảm ơn & Xin lỗi', text: '谢谢你！不客气，没关系，再见！', note: 'xièxie → xiệ-xiê, zàijiàn → chại-chiện' },
  { label: '⌨️ Gõ Pinyin bằng số', text: 'ni3 hao3, wo3 ai4 xue2 zhong1 wen2!', note: 'Tự đổi ni3 → nǐ → ní-hảo' }
];

/**
 * ChineseViPhoneticStudio — Interactive Chinese (Hanzi / Pinyin / Numbered Pinyin) -> Vietnamese Reading Lab
 *
 * Lets learners paste or type ANY Chinese word or sentence and immediately get:
 * - Natural Vietnamese phonetic reading with automatic Tone Sandhi
 * - Clickable syllable-by-syllable mouth-shape, aspiration, retroflex, rounded-lips & tone coach
 * - 1-click slow/normal Mandarin voice playback & full quick-reference table
 */
export const ChineseViPhoneticStudio = memo(function ChineseViPhoneticStudio({
  dictEntries = [],
  initialInput = '你好！我很高兴认识你。',
  onWriteChar = null,
  addToast = null
}) {
  const [inputText, setInputText] = useState(initialInput);
  const [copied, setCopied] = useState(false);
  const [showRefGuide, setShowRefGuide] = useState(false);

  const result = useMemo(
    () => transcribeAnyChineseInput(inputText, dictEntries),
    [inputText, dictEntries]
  );

  const handleCopy = () => {
    if (!result.spokenVi) return;
    const summary = [
      result.hanzi ? `Hán tự: ${result.hanzi}` : '',
      result.pinyin ? `Pinyin: ${result.pinyin}` : '',
      `Đọc Việt: ${result.spokenVi}`
    ].filter(Boolean).join('\n');
    try {
      navigator.clipboard?.writeText(summary);
      setCopied(true);
      addToast?.('📋 Đã sao chép phiên âm tiếng Việt chi tiết!', 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch { }
  };

  return (
    <div className="studio-surface rounded-3xl p-4 sm:p-5 border border-pink-400/40 space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base sm:text-lg font-black text-white font-heading flex items-center gap-1.5">
              <span>🗣️</span>
              <span>Phòng Phiên Âm Tiếng Trung → Tiếng Việt Siêu Chi Tiết</span>
            </h3>
            <span className="px-2 py-0.5 rounded-full bg-pink-500/20 border border-pink-400/45 text-pink-200 text-[10px] font-black">
              Tự động Biến điệu 3+3 · 不 · 一
            </span>
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            Dán hoặc gõ <strong>chữ Hán bất kỳ</strong>, <strong>Pinyin có dấu</strong> hoặc <strong>Pinyin gõ số (ni3 hao3)</strong> để xem cách đọc tiếng Việt siêu dễ hiểu từng âm tiết + mẹo đặt lưỡi.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowRefGuide((v) => !v)}
          className="px-3 py-1.5 rounded-xl bg-purple-500/20 hover:bg-purple-500/35 border border-purple-400/45 text-purple-200 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer transition-colors shrink-0"
        >
          <BookOpen className="h-3.5 w-3.5" />
          <span>{showRefGuide ? 'Ẩn Bảng Quy Tắc' : '📖 Bảng Quy Tắc Đọc Nhanh'}</span>
        </button>
      </div>

      {/* Preset Practice Pills */}
      <div className="flex flex-wrap gap-1.5">
        {PRESET_PRACTICE_SAMPLES.map((sample) => {
          const active = inputText.trim() === sample.text;
          return (
            <button
              key={sample.label}
              type="button"
              onClick={() => setInputText(sample.text)}
              className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border cursor-pointer transition-colors ${
                active
                  ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white border-pink-300 shadow'
                  : 'bg-slate-950/90 hover:bg-slate-900 text-slate-200 border-white/15 hover:border-pink-400/50'
              }`}
              title={sample.note}
            >
              {sample.label}
            </button>
          );
        })}
      </div>

      {/* Input Textarea + Quick Actions */}
      <div className="space-y-2">
        <div className="relative">
          <textarea
            rows={2}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Nhập chữ Hán (ví dụ: 你好，我不去买水果) hoặc Pinyin (ví dụ: ni3 hao3, zhong1 guo2)..."
            className="w-full rounded-2xl bg-slate-950 border border-pink-400/35 focus:border-pink-400 focus:outline-none px-4 py-3 text-sm sm:text-base font-bold text-white placeholder-slate-400 resize-y"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            {result.hanzi && (
              <>
                <button
                  type="button"
                  onClick={() => speakChineseWord(result.hanzi, '', { zhMode: 'natural' })}
                  className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 text-white font-black text-xs inline-flex items-center gap-1.5 cursor-pointer shadow"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>Nghe Cả Câu (Chuẩn)</span>
                </button>
                <button
                  type="button"
                  onClick={() => speakChineseWord(result.hanzi, '', { slow: true })}
                  className="px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500 text-amber-200 hover:text-slate-950 border border-amber-400/45 font-black text-xs inline-flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <span>🐢 Nghe Chậm 0.65×</span>
                </button>
              </>
            )}
            <button
              type="button"
              onClick={handleCopy}
              disabled={!result.spokenVi}
              className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/15 text-slate-200 font-bold text-xs inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Đã chép' : 'Sao chép phiên âm'}</span>
            </button>
            <button
              type="button"
              onClick={() => setInputText('')}
              className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/10 text-slate-300 font-bold text-xs inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Xóa</span>
            </button>
          </div>

          {result.pinyin && (
            <span className="text-[11px] font-pinyin font-bold text-cyan-300">
              Pinyin chuẩn: {result.pinyin}
            </span>
          )}
        </div>
      </div>

      {/* Live Output Card */}
      {result.spokenVi ? (
        <div className="space-y-3">
          <ChineseViReadingCard
            hanzi={result.hanzi}
            pinyin={result.pinyin}
            showToneColors
            onWriteChar={onWriteChar}
            showQuickRules
          />

          {/* Summary Pronunciation Tips for this exact sentence */}
          {result.summaryTips.length > 0 && (
            <div className="p-3.5 rounded-2xl bg-cyan-950/35 border border-cyan-400/35 space-y-1.5 text-xs">
              <div className="font-black text-cyan-200 flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                <span>💡 Lưu Ý Phát Âm Quan Trọng Trong Câu Này:</span>
              </div>
              {result.summaryTips.map((tip, i) => (
                <div key={i} className="text-slate-200 leading-relaxed">{tip}</div>
              ))}
            </div>
          )}

          {result.unknownChars.length > 0 && (
            <div className="text-[11px] text-amber-200 bg-amber-950/30 border border-amber-400/35 rounded-xl px-3 py-2">
              ℹ️ Một vài chữ Hán hiếm chưa có trong bộ từ điển offline ({result.unknownChars.join(', ')}) — bạn có thể gõ thêm Pinyin tương ứng (ví dụ <code>ni3 hao3</code>) để tách khẩu hình chi tiết ngay lập tức.
            </div>
          )}
        </div>
      ) : (
        <div className="p-6 rounded-2xl bg-slate-950/70 border border-white/10 text-center text-xs text-slate-300">
          Nhập chữ Hán hoặc Pinyin ở ô trên (hoặc bấm 1 trong các mẫu câu gợi ý) để bắt đầu phiên âm sang tiếng Việt ngay!
        </div>
      )}

      {/* Full Collapsible Reference Guide for Vietnamese Learners */}
      {showRefGuide && (
        <div className="p-4 rounded-2xl bg-slate-950/95 border border-purple-400/35 space-y-4 text-xs">
          <div className="space-y-2">
            <h4 className="font-black text-pink-200 uppercase tracking-wider text-[11px]">
              📘 8 Quy Tắc Quy Đổi Pinyin → Tiếng Việt Chuẩn Ngữ Âm
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {PINYIN_TO_VI_RULES_GUIDE.map((r) => (
                <div key={r.group} className="p-2.5 rounded-xl bg-slate-900/90 border border-white/10 space-y-1">
                  <div className="font-black text-cyan-300 font-mono-code">{r.group}</div>
                  <div className="text-slate-200 leading-snug">{r.rule}</div>
                  <div className="text-[11px] font-bold text-pink-300">Ví dụ: {r.sample}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 pt-2 border-t border-white/10">
            <div className="space-y-1.5">
              <h4 className="font-black text-amber-300 uppercase tracking-wider text-[11px]">
                🎵 5 Thanh Điệu Tiếng Trung
              </h4>
              {MANDARIN_TONE_GUIDE.map((t) => (
                <div key={t.tone} className="p-2 rounded-xl bg-slate-900/80 border border-white/10">
                  <strong className="text-white">{t.label} {t.contour}</strong> — <span className="text-pink-300 font-bold">{t.viApprox}</span>
                  <div className="text-[11px] text-slate-300">{t.tip}</div>
                </div>
              ))}
            </div>
            <div className="space-y-1.5">
              <h4 className="font-black text-emerald-300 uppercase tracking-wider text-[11px]">
                🔄 3 Quy Tắc Biến Điệu Bản Xứ
              </h4>
              {SANDHI_RULES_GUIDE.map((s) => (
                <div key={s.id} className="p-2.5 rounded-xl bg-slate-900/80 border border-white/10 space-y-0.5">
                  <div className="font-black text-white">{s.title}</div>
                  <div className="text-pink-300 font-bold">{s.formula}</div>
                  <div className="text-[11px] text-cyan-200">{s.example}</div>
                  <div className="text-[11px] text-slate-300">{s.tip}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

export default ChineseViPhoneticStudio;
