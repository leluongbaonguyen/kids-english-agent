/**
 * ChineseFlipCardGame.jsx — Siêu Game Lật Thẻ Tiếng Trung HSK 1–6 (V8.0)
 * Tính năng hoàn chỉnh & đồng bộ toàn hệ thống:
 * - 4 Chế độ ghép: Hán Tự ↔ Nghĩa Việt, Hán Tự ↔ Pinyin, Pinyin ↔ Nghĩa Việt, Icon 3D ↔ Hán Tự
 * - 6 Cấp HSK 1–6 + HSK 3.0 Bậc 1–9 + Chủ đề thực từ CSDL + Lọc Từ chưa thuộc
 * - Chống trùng lặp nghĩa/âm trong cùng 1 bàn chơi (Zero-Ambiguity Deck Builder)
 * - Chế độ Thư Giãn (Không giới hạn mạng) & Chế độ Thử Thách (5 Tim + Giới hạn thời gian)
 * - Kết nối GlobalSpeechControlBar (Tốc độ, Âm lượng, Giọng Bắc Kinh/Đài Loan) + Đọc tức thì khi lật thẻ
 * - Chạm thẻ đã nối để mở Popup Siêu Chi Tiết (Pinyin, Hán-Việt, Bộ thủ, Số nét, Câu ví dụ, Ghi chú)
 * - Đồng bộ Sao thưởng + Đánh dấu Đã Thuộc trực tiếp vào Từ Điển Tiếng Trung & Hồ Sơ Bé
 */
import React, {
  useState, useEffect, useCallback, useMemo, useRef, memo
} from 'react';
import {
  Trophy, RotateCw, Play, Star, Zap, Clock, Target, Volume2, VolumeX,
  Shuffle, ChevronDown, ChevronUp, CheckCircle2, BookOpen, Flame,
  X, ArrowRight, Settings, Heart, Layers, Sparkles, Sliders
} from 'lucide-react';
import {
  CHINESE_DICTIONARY_DATABASE,
  CHINESE_TOPICS,
  CHINESE_DICT_STATS
} from '../constants/chineseDictionaryDatabase.js';
import VocabSmartIcon from './VocabSmartIcon.jsx';
import GlobalSpeechControlBar from './GlobalSpeechControlBar.jsx';
import {
  speakChineseWord,
  speakChineseDetailed,
  stopSpeaking
} from '../services/nativeSpeechEngine.js';
import {
  getZhMasteredIds,
  toggleZhMasteredId,
  addZhMasteredIds,
  awardLearningStars,
  subscribeLearningProgress
} from '../services/learningProgressHub.js';
import { playCardFlip, playMatchSound, playMismatchSound, playVictorySound } from '../utils/gameAudio.js';

// ─── CONSTANTS ────────────────────────────────────────────────────────────────

const GAME_MODES = [
  {
    id: 'hanzi_vi',
    label: '🀄 Hán Tự ↔ Nghĩa Việt',
    desc: 'Nhận diện mặt chữ Hán & nghĩa tiếng Việt',
    color: 'from-rose-500 to-pink-600',
    frontKey: 'hanzi',
    backKey: 'meaning',
    frontLabel: 'Hán Tự',
    backLabel: 'Nghĩa Việt'
  },
  {
    id: 'hanzi_pinyin',
    label: '🔤 Hán Tự ↔ Pinyin',
    desc: 'Luyện đọc phiên âm thanh điệu Pinyin chuẩn',
    color: 'from-cyan-500 to-blue-600',
    frontKey: 'hanzi',
    backKey: 'pinyin',
    frontLabel: 'Hán Tự',
    backLabel: 'Pinyin'
  },
  {
    id: 'pinyin_vi',
    label: '🎵 Pinyin ↔ Nghĩa Việt',
    desc: 'Phản xạ nghe & phiên âm với nghĩa Việt',
    color: 'from-purple-500 to-indigo-600',
    frontKey: 'pinyin',
    backKey: 'meaning',
    frontLabel: 'Pinyin',
    backLabel: 'Nghĩa Việt'
  },
  {
    id: 'icon_hanzi',
    label: '🖼️ Icon 3D ↔ Hán Tự',
    desc: 'Nối hình ảnh 3D Pixar trực quan với chữ Hán',
    color: 'from-amber-500 to-orange-600',
    frontKey: 'icon',
    backKey: 'hanzi',
    frontLabel: 'Icon 3D',
    backLabel: 'Hán Tự'
  }
];

const GRID_SIZES = [
  { pairs: 6,  label: '6 cặp (12 thẻ) • Dễ',          stars: 1 },
  { pairs: 8,  label: '8 cặp (16 thẻ) • Trung Bình',  stars: 2 },
  { pairs: 10, label: '10 cặp (20 thẻ) • Khó',        stars: 3 },
  { pairs: 12, label: '12 cặp (24 thẻ) • Siêu Khó',   stars: 4 },
  { pairs: 15, label: '15 cặp (30 thẻ) • Chuyên Gia', stars: 5 },
  { pairs: 18, label: '18 cặp (36 thẻ) • Huyền Thoại', stars: 6 }
];

const HSK_FILTER_OPTIONS = [
  { id: 'all', label: '🌐 Tất Cả HSK', color: 'from-slate-600 to-slate-700' },
  { id: 1,     label: '🌱 HSK 1',      color: 'from-emerald-500 to-teal-600' },
  { id: 2,     label: '🐣 HSK 2',      color: 'from-cyan-500 to-blue-600' },
  { id: 3,     label: '🚀 HSK 3',      color: 'from-amber-500 to-orange-600' },
  { id: 4,     label: '🔭 HSK 4',      color: 'from-purple-500 to-pink-600' },
  { id: 5,     label: '🦖 HSK 5',      color: 'from-rose-500 to-red-600' },
  { id: 6,     label: '👑 HSK 6',      color: 'from-yellow-400 to-amber-600' }
];

const CARD_BACKS = [
  { id: 'dragon',  emoji: '🐉', label: 'Rồng Vàng' },
  { id: 'panda',   emoji: '🐼', label: 'Gấu Trúc' },
  { id: 'lantern', emoji: '🏮', label: 'Đèn Lồng' },
  { id: 'flower',  emoji: '🌸', label: 'Hoa Mai' }
];

const PLAY_RULES = [
  { id: 'relaxed',   label: '🧘 Thư Giãn',  desc: 'Không giới hạn mạng, đếm xuôi thời gian', maxLives: null },
  { id: 'challenge', label: '🔥 Thử Thách', desc: '5 Tim • Hết tim là thua, thưởng sao cao!', maxLives: 5 }
];

const STORAGE_KEY = 'zh_flip_game_stats_v1';

// ─── HELPERS ──────────────────────────────────────────────────────────────────

function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function formatTime(secs) {
  const safe = Math.max(0, Math.floor(secs));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function calcScore(pairs, moves, timeElapsed, hintUsed, maxCombo, ruleId) {
  const base = pairs * 120;
  const comboBonus = maxCombo * 35;
  const movePenalty = Math.max(0, (moves - pairs) * 8);
  const timePenalty = Math.floor(timeElapsed / 6) * 5;
  const hintPenalty = hintUsed * 45;
  const modeMult = ruleId === 'challenge' ? 1.25 : 1.0;
  return Math.max(50, Math.round((base + comboBonus - movePenalty - timePenalty - hintPenalty) * modeMult));
}

function calcStarRating(pairs, moves, timeElapsed) {
  const safeMoves = Math.max(1, moves);
  const efficiency = pairs / safeMoves;
  if (efficiency >= 0.72 && timeElapsed <= pairs * 7) return 3;
  if (efficiency >= 0.5 && timeElapsed <= pairs * 14) return 2;
  return 1;
}

// ─── FLIP CARD SUBCOMPONENT ───────────────────────────────────────────────────

const FlipCard = memo(function FlipCard({
  card,
  isFlipped,
  isMatched,
  isMismatch,
  onClick,
  onInspectMatched,
  mode,
  cardBackEmoji,
  isHinted,
  showPinyinAssist
}) {
  const isFront = card.type === 'front';
  const activeKey = isFront ? mode.frontKey : mode.backKey;
  const showIcon = activeKey === 'icon';

  const outerClasses = `
    relative select-none transition-all duration-300 ease-out
    ${isMatched
      ? 'cursor-pointer scale-95 opacity-90 hover:opacity-100 hover:scale-100'
      : isFlipped
        ? 'scale-[1.03]'
        : 'cursor-pointer hover:-translate-y-0.5 hover:scale-[1.02]'
    }
    ${isHinted && !isFlipped && !isMatched ? 'ring-2 ring-amber-400 ring-offset-2 ring-offset-slate-950 rounded-2xl animate-pulse' : ''}
  `.trim();

  const handleCardPress = () => {
    if (isMatched) {
      onInspectMatched?.(card.entry);
      return;
    }
    if (!isFlipped) {
      onClick(card.id);
    }
  };

  return (
    <div
      className={outerClasses}
      style={{ perspective: '900px', height: 'clamp(88px, 14vw, 114px)' }}
      onClick={handleCardPress}
      title={isMatched ? 'Bấm để xem chi tiết & phát âm lại' : 'Bấm để lật thẻ'}
    >
      <div
        className="relative w-full h-full transition-transform duration-500"
        style={{
          transformStyle: 'preserve-3d',
          transform: (isFlipped || isMatched) ? 'rotateY(180deg)' : 'rotateY(0deg)'
        }}
      >
        {/* Face-down Back */}
        <div
          className="absolute inset-0 rounded-2xl flex flex-col items-center justify-center
            bg-gradient-to-br from-slate-800 via-slate-900 to-slate-950
            border border-slate-700/80 shadow-lg hover:border-amber-400/50 transition-colors"
          style={{ backfaceVisibility: 'hidden' }}
        >
          <span className="text-2xl sm:text-3xl drop-shadow">{cardBackEmoji}</span>
          <div className="mt-1 w-6 h-0.5 rounded-full bg-amber-400/40" />
          <div className="absolute top-1.5 left-1.5 w-1.5 h-1.5 rounded-full bg-amber-400/30" />
          <div className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-amber-400/30" />
          <div className="absolute bottom-1.5 left-1.5 w-1.5 h-1.5 rounded-full bg-amber-400/30" />
          <div className="absolute bottom-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-amber-400/30" />
        </div>

        {/* Face-up Content */}
        <div
          className={`absolute inset-0 rounded-2xl flex flex-col items-center justify-center px-1.5 py-2
            border-2 shadow-xl overflow-hidden transition-colors
            ${isMatched
              ? 'bg-gradient-to-br from-emerald-950/90 to-teal-900/90 border-emerald-400/75'
              : isMismatch
                ? 'bg-gradient-to-br from-rose-950/95 to-red-900/90 border-rose-400'
                : isFront
                  ? 'bg-gradient-to-br from-slate-800 to-indigo-950/90 border-indigo-400/70'
                  : 'bg-gradient-to-br from-slate-800 to-cyan-950/90 border-cyan-400/70'
            }
          `}
          style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
        >
          {isMatched && (
            <CheckCircle2
              size={14}
              className="absolute top-1.5 right-1.5 text-emerald-400"
            />
          )}

          {showIcon ? (
            <div className="w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center">
              <VocabSmartIcon
                word={card.enWord || ''}
                image={card.emoji}
                className="w-12 h-12 text-3xl"
              />
            </div>
          ) : activeKey === 'hanzi' ? (
            <div className="text-center leading-tight px-1">
              <div
                className={`font-black text-white tracking-wider leading-tight ${
                  String(card.value || '').length >= 4
                    ? 'text-base sm:text-lg'
                    : String(card.value || '').length === 3
                      ? 'text-lg sm:text-xl'
                      : 'text-xl sm:text-2xl'
                }`}
              >
                {card.value}
              </div>
              {showPinyinAssist && (
                <div className="text-[10px] font-mono-code text-cyan-300/90 truncate max-w-[110px] mt-0.5">
                  {card.pinyin}
                </div>
              )}
            </div>
          ) : activeKey === 'pinyin' ? (
            <div className="text-center px-1">
              <div className="text-xs sm:text-sm font-black font-mono-code text-cyan-300 leading-tight break-words">
                {card.value}
              </div>
              {card.hanViet && (
                <div className="text-[9px] font-bold text-amber-300/80 uppercase mt-0.5 truncate max-w-[110px]">
                  {card.hanViet}
                </div>
              )}
            </div>
          ) : (
            <div className="text-center px-1">
              <div className="text-[11px] sm:text-xs font-bold text-amber-100 leading-snug line-clamp-3">
                {card.value}
              </div>
            </div>
          )}

          <div
            className={`absolute bottom-1 text-[8px] font-black tracking-widest uppercase opacity-65 ${
              isMatched ? 'text-emerald-300' : 'text-slate-400'
            }`}
          >
            {isFront ? mode.frontLabel : mode.backLabel}
          </div>
        </div>
      </div>
    </div>
  );
});

// ─── WORD DETAIL POPUP ────────────────────────────────────────────────────────

function WordDetailModal({ entry, isMastered, onToggleMaster, onSpeak, onClose }) {
  if (!entry) return null;
  const cleanZh = String(entry.hanzi || '').split('/')[0].trim();

  return (
    <div
      className="fixed inset-0 z-[9990] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="max-w-md w-full rounded-3xl bg-slate-900 border-2 border-cyan-400/50 p-5 sm:p-6 shadow-2xl space-y-4 text-left"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            {(entry.enWord || entry.emoji) && (
              <div className="w-14 h-14 rounded-2xl bg-slate-950 border border-white/10 flex items-center justify-center p-1.5 shrink-0">
                <VocabSmartIcon word={entry.enWord || ''} image={entry.emoji} className="w-11 h-11 text-3xl" />
              </div>
            )}
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-3xl font-black text-white">{cleanZh}</span>
                {entry.traditional && entry.traditional !== cleanZh && (
                  <span className="text-xs text-slate-400">(繁: {entry.traditional})</span>
                )}
              </div>
              <div className="text-sm font-mono-code font-bold text-cyan-300">{entry.pinyin}</div>
              {entry.viPhonetic && (
                <div className="text-[11px] text-pink-300 font-semibold">🗣️ Đọc bồi: {entry.viPhonetic}</div>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-950/90 border border-amber-500/30 space-y-1">
          <div className="text-[10px] font-black uppercase text-amber-400 tracking-wider">Nghĩa Tiếng Việt & Hán–Việt</div>
          <div className="text-base font-black text-white">{entry.meaning}</div>
          <div className="flex flex-wrap gap-2 text-[11px] text-slate-300 pt-1">
            {entry.hanViet && <span className="text-amber-300 font-bold">Hán–Việt: {entry.hanViet}</span>}
            {entry.hsk && <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-200 border border-indigo-400/30 font-bold">HSK {entry.hsk}</span>}
            {entry.strokes && <span className="text-slate-400">{entry.strokes} nét</span>}
            {entry.radical && <span className="text-emerald-300">{entry.radical}</span>}
          </div>
        </div>

        {entry.exampleZh && (
          <div className="p-3 rounded-2xl bg-slate-950/80 border border-white/10 space-y-1 text-xs">
            <div className="text-[10px] font-black uppercase text-cyan-400 tracking-wider">💬 Câu Ví Dụ</div>
            <div className="text-sm font-bold text-white">{entry.exampleZh}</div>
            <div className="text-cyan-300 font-mono-code text-[11px]">{entry.examplePinyin}</div>
            <div className="text-slate-300 italic">{entry.exampleVi}</div>
          </div>
        )}

        {entry.usageNote && (
          <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-400/30 text-[11px] text-amber-200 leading-relaxed">
            {entry.usageNote}
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
          <button
            type="button"
            onClick={() => onSpeak(cleanZh, false)}
            className="py-2.5 px-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Volume2 size={14} /> Nghe Chuẩn
          </button>
          <button
            type="button"
            onClick={() => speakChineseDetailed(cleanZh, entry.meaning, { includeMeaning: true })}
            className="py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Sparkles size={14} /> Tách Chữ
          </button>
          <button
            type="button"
            onClick={() => onToggleMaster(entry.id)}
            className={`col-span-2 sm:col-span-1 py-2.5 px-3 rounded-xl font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer border transition ${
              isMastered
                ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                : 'bg-slate-800 hover:bg-emerald-600 border-slate-600 text-slate-200 hover:text-white'
            }`}
          >
            <CheckCircle2 size={14} />
            {isMastered ? 'Đã Thuộc ✓' : 'Đánh Dấu Thuộc'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── VICTORY / GAMEOVER MODAL ─────────────────────────────────────────────────

function EndGameModal({
  isGameOver,
  score,
  stars,
  starsAwarded,
  moves,
  timeElapsed,
  hintsUsed,
  roundEntries,
  masteredSet,
  onMarkAllMastered,
  onSpeakWord,
  onRestart,
  onNewSetup
}) {
  return (
    <div className="fixed inset-0 z-[9980] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn">
      <div className="relative max-w-lg w-full max-h-[90vh] overflow-y-auto bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 border-2 border-yellow-400/60 rounded-3xl shadow-2xl p-6 flex flex-col items-center gap-4 text-center">
        <div className="text-5xl animate-bounce">{isGameOver ? '💔' : '🎉'}</div>
        <div>
          <h2 className="text-2xl font-black text-yellow-300 uppercase tracking-wide">
            {isGameOver ? 'Hết Mạng Thử Thách!' : 'Xuất Sắc! Phá Đảo Rồi!'}
          </h2>
          {!isGameOver && starsAwarded > 0 && (
            <p className="text-xs font-black text-emerald-300 mt-1">
              ⭐ Đã cộng +{starsAwarded} Sao thưởng vào hồ sơ học tập!
            </p>
          )}
        </div>

        {!isGameOver && (
          <div className="flex gap-1.5">
            {[1, 2, 3].map((s) => (
              <Star
                key={s}
                size={32}
                fill={s <= stars ? '#f59e0b' : 'transparent'}
                className={s <= stars ? 'text-amber-400' : 'text-slate-600'}
              />
            ))}
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 w-full">
          {[
            { label: '🏆 Điểm', value: score },
            { label: '🎯 Lượt Lật', value: `${moves}` },
            { label: '⏱️ Thời Gian', value: formatTime(timeElapsed) },
            { label: '💡 Gợi Ý', value: `${hintsUsed}` }
          ].map(({ label, value }) => (
            <div key={label} className="bg-slate-800/80 rounded-xl p-2.5 border border-slate-700">
              <div className="text-[10px] text-slate-400">{label}</div>
              <div className="text-base font-black text-white font-mono-code">{value}</div>
            </div>
          ))}
        </div>

        {roundEntries.length > 0 && (
          <div className="w-full bg-slate-950/80 border border-slate-700/80 rounded-2xl p-3 space-y-2 text-left">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-black text-cyan-300">
                📚 {roundEntries.length} Từ Vựng Trong Ván Vừa Rồi
              </span>
              {!isGameOver && (
                <button
                  type="button"
                  onClick={onMarkAllMastered}
                  className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500 text-emerald-200 hover:text-slate-950 border border-emerald-400/40 text-[10px] font-black cursor-pointer transition"
                >
                  ✓ Đánh Dấu Thuộc Hết
                </button>
              )}
            </div>
            <div className="max-h-40 overflow-y-auto space-y-1.5 pr-1">
              {roundEntries.map((item) => {
                const isDone = masteredSet.has(item.id);
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-slate-900 border border-white/[0.06] text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-black text-white text-sm">{item.hanzi}</span>
                      <span className="text-cyan-300 font-mono-code text-[11px]">{item.pinyin}</span>
                      <span className="text-slate-400 truncate">— {item.meaning}</span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {isDone && <span className="text-[10px] text-emerald-400 font-bold">✓ Thuộc</span>}
                      <button
                        type="button"
                        onClick={() => onSpeakWord(item.hanzi)}
                        className="p-1 rounded-lg bg-slate-800 hover:bg-cyan-600 text-cyan-300 hover:text-white cursor-pointer"
                        title="Nghe lại"
                      >
                        <Volume2 size={12} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex gap-3 w-full pt-1">
          <button
            type="button"
            onClick={onRestart}
            className="flex-1 py-3 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-700 text-white font-black text-sm hover:scale-[1.02] transition cursor-pointer shadow-lg flex items-center justify-center gap-1.5"
          >
            <RotateCw size={15} /> Chơi Lại
          </button>
          <button
            type="button"
            onClick={onNewSetup}
            className="flex-1 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-black text-sm hover:scale-[1.02] transition cursor-pointer shadow-lg flex items-center justify-center gap-1.5"
          >
            <Shuffle size={15} /> Đổi Bộ Mới
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── MAIN GAME COMPONENT ──────────────────────────────────────────────────────

export default function ChineseFlipCardGame({ addToast, onNavigateTab }) {
  // ── Settings & Presets ──
  const [mode, setMode] = useState(GAME_MODES[0]);
  const [hskFilter, setHskFilter] = useState(() => {
    try {
      const preset = sessionStorage.getItem('kids_zh_flip_preset');
      if (preset) {
        sessionStorage.removeItem('kids_zh_flip_preset');
        const parsed = JSON.parse(preset);
        return parsed.hsk || 'all';
      }
    } catch {}
    return 'all';
  });
  const [topicFilter, setTopicFilter] = useState('all');
  const [onlyUnmastered, setOnlyUnmastered] = useState(false);
  const [gridSize, setGridSize] = useState(GRID_SIZES[1]); // 8 pairs default
  const [cardBack, setCardBack] = useState(CARD_BACKS[0]);
  const [playRule, setPlayRule] = useState(PLAY_RULES[0]);
  const [showSettings, setShowSettings] = useState(false);
  const [showAudioControls, setShowAudioControls] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [instantFlipAudio, setInstantFlipAudio] = useState(true);
  const [showPinyinAssist, setShowPinyinAssist] = useState(true);

  // ── Mastered Sync ──
  const [masteredIds, setMasteredIds] = useState(() => new Set(getZhMasteredIds()));
  useEffect(() => {
    return subscribeLearningProgress((snap) => {
      setMasteredIds(new Set(snap.zhMasteredIds || []));
    });
  }, []);

  // ── Game state ──
  const [cards, setCards] = useState([]);
  const [roundEntries, setRoundEntries] = useState([]);
  const [flippedIds, setFlippedIds] = useState([]);
  const [matchedIds, setMatchedIds] = useState(new Set());
  const [mismatchIds, setMismatchIds] = useState(new Set());
  const [moves, setMoves] = useState(0);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isWon, setIsWon] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [starsAwarded, setStarsAwarded] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [hintIds, setHintIds] = useState(new Set());
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [lives, setLives] = useState(5);
  const [lastMatchedInfo, setLastMatchedInfo] = useState(null);
  const [inspectEntry, setInspectEntry] = useState(null);

  const [totalGamesPlayed, setTotalGamesPlayed] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [bestComboAllTime, setBestComboAllTime] = useState(0);

  // ── Refs for timer-safe closures ──
  const timerRef = useRef(null);
  const mismatchTimerRef = useRef(null);
  const matchTimerRef = useRef(null);
  const lockRef = useRef(false);
  const timeRef = useRef(0);
  const movesRef = useRef(0);
  const maxComboRef = useRef(0);
  const hintsRef = useRef(0);

  useEffect(() => { timeRef.current = timeElapsed; }, [timeElapsed]);
  useEffect(() => { movesRef.current = moves; }, [moves]);
  useEffect(() => { maxComboRef.current = maxCombo; }, [maxCombo]);
  useEffect(() => { hintsRef.current = hintsUsed; }, [hintsUsed]);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      setTotalGamesPlayed(saved.totalGamesPlayed || 0);
      setBestScore(saved.bestScore || 0);
      setBestComboAllTime(saved.bestCombo || 0);
    } catch {}
    return () => {
      clearInterval(timerRef.current);
      clearTimeout(mismatchTimerRef.current);
      clearTimeout(matchTimerRef.current);
      stopSpeaking();
    };
  }, []);

  // ── Filtered vocab pool (supports HSK + Topic + Unmastered + Zero-duplicate key check) ──
  const vocabPool = useMemo(() => {
    return CHINESE_DICTIONARY_DATABASE.filter((e) => {
      if (hskFilter !== 'all' && Number(e.hsk) !== Number(hskFilter)) return false;
      if (topicFilter !== 'all' && e.topic !== topicFilter) return false;
      if (onlyUnmastered && masteredIds.has(e.id)) return false;
      if (!e.hanzi || !e.pinyin || !e.meaning) return false;
      if (mode.id === 'icon_hanzi' && !e.has3DIcon) return false;
      return true;
    });
  }, [hskFilter, topicFilter, onlyUnmastered, masteredIds, mode.id]);

  // ── Build Non-Ambiguous Card Deck ──
  const buildDeck = useCallback((modeOverride, pairsOverride, poolOverride) => {
    const activeMode = modeOverride || mode;
    const targetPairs = pairsOverride || gridSize.pairs;
    const pool = poolOverride || CHINESE_DICTIONARY_DATABASE.filter((e) => {
      if (hskFilter !== 'all' && Number(e.hsk) !== Number(hskFilter)) return false;
      if (topicFilter !== 'all' && e.topic !== topicFilter) return false;
      if (onlyUnmastered && masteredIds.has(e.id)) return false;
      if (!e.hanzi || !e.pinyin || !e.meaning) return false;
      if (activeMode.id === 'icon_hanzi' && !e.has3DIcon) return false;
      return true;
    });

    // Ensure unique front AND back display values in the same board so players never hit ambiguous pairs
    const shuffled = shuffleArray(pool);
    const chosen = [];
    const seenFront = new Set();
    const seenBack = new Set();

    for (const entry of shuffled) {
      const fVal = activeMode.frontKey === 'icon'
        ? (entry.icon3dUrl || entry.enWord || entry.emoji || entry.id)
        : String(entry[activeMode.frontKey] || '').trim().toLowerCase();
      const bVal = activeMode.backKey === 'icon'
        ? (entry.icon3dUrl || entry.enWord || entry.emoji || entry.id)
        : String(entry[activeMode.backKey] || '').trim().toLowerCase();

      if (!fVal || !bVal || seenFront.has(fVal) || seenBack.has(bVal)) continue;
      seenFront.add(fVal);
      seenBack.add(bVal);
      chosen.push(entry);
      if (chosen.length >= targetPairs) break;
    }

    if (chosen.length < targetPairs) {
      addToast?.(
        `⚠️ Chỉ tìm thấy ${chosen.length} cặp không trùng lặp (yêu cầu ${targetPairs}). Hãy mở rộng bộ lọc hoặc giảm số cặp!`,
        'warning'
      );
      return { deck: [], entries: [] };
    }

    const deck = [];
    chosen.forEach((entry, i) => {
      const pairId = `pair-${i}`;
      const frontVal = activeMode.frontKey === 'icon' ? null : entry[activeMode.frontKey];
      const backVal = activeMode.backKey === 'icon' ? null : entry[activeMode.backKey];
      const baseFields = {
        pairId,
        enWord: entry.enWord || '',
        emoji: entry.emoji || '',
        hanzi: entry.hanzi,
        pinyin: entry.pinyin,
        meaning: entry.meaning,
        hanViet: entry.hanViet,
        entry
      };
      deck.push({ id: `${pairId}-front`, type: 'front', value: frontVal, ...baseFields });
      deck.push({ id: `${pairId}-back`, type: 'back', value: backVal, ...baseFields });
    });

    return { deck: shuffleArray(deck), entries: chosen };
  }, [mode, gridSize.pairs, hskFilter, topicFilter, onlyUnmastered, masteredIds, addToast]);

  // ── Start / Restart Game ──
  const startGame = useCallback((customMode = null, customPairs = null) => {
    stopSpeaking();
    clearInterval(timerRef.current);
    clearTimeout(mismatchTimerRef.current);
    clearTimeout(matchTimerRef.current);

    const activeMode = customMode || mode;
    const { deck, entries } = buildDeck(activeMode, customPairs);
    if (!deck.length) return;

    if (customMode) setMode(customMode);
    setCards(deck);
    setRoundEntries(entries);
    setFlippedIds([]);
    setMatchedIds(new Set());
    setMismatchIds(new Set());
    setMoves(0);
    setTimeElapsed(0);
    setIsRunning(true);
    setIsWon(false);
    setIsGameOver(false);
    setStarsAwarded(0);
    setHintsUsed(0);
    setHintIds(new Set());
    setCombo(0);
    setMaxCombo(0);
    setLives(playRule.maxLives ?? 5);
    setLastMatchedInfo(null);
    setInspectEntry(null);
    lockRef.current = false;
  }, [mode, buildDeck, playRule]);

  const hasStarted = cards.length > 0;

  // ── Timer ──
  useEffect(() => {
    if (isRunning && !isWon && !isGameOver) {
      timerRef.current = setInterval(() => setTimeElapsed((t) => t + 1), 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [isRunning, isWon, isGameOver]);

  const speakCardChinese = useCallback((text) => {
    if (!soundEnabled || !text) return;
    const cleanZh = String(text).split('/')[0].trim();
    speakChineseWord(cleanZh, '', {
      zhMode: 'natural',
      delayMs: instantFlipAudio ? 0 : undefined
    });
  }, [soundEnabled, instantFlipAudio]);

  // ── Handle Card Click ──
  const handleCardClick = useCallback((cardId) => {
    if (lockRef.current || isWon || isGameOver) return;
    if (matchedIds.has(cardId)) return;
    if (flippedIds.length >= 2 || flippedIds.includes(cardId)) return;

    if (!isRunning) setIsRunning(true);
    playCardFlip();

    const card = cards.find((c) => c.id === cardId);
    const newFlipped = [...flippedIds, cardId];
    setFlippedIds(newFlipped);

    // Speak Hanzi only if the flipped side displays Hanzi/Pinyin/Icon (avoid giving away meaning-only flips)
    if (card) {
      const cardModeKey = card.type === 'front' ? mode.frontKey : mode.backKey;
      if (cardModeKey === 'hanzi' || cardModeKey === 'pinyin') {
        speakCardChinese(card.hanzi);
      }
    }

    if (newFlipped.length === 2) {
      const nextMoves = movesRef.current + 1;
      setMoves(nextMoves);
      const [id1, id2] = newFlipped;
      const c1 = cards.find((c) => c.id === id1);
      const c2 = cards.find((c) => c.id === id2);
      lockRef.current = true;

      if (c1 && c2 && c1.pairId === c2.pairId && c1.type !== c2.type) {
        // ✅ Match
        const newMatched = new Set(matchedIds);
        newMatched.add(id1);
        newMatched.add(id2);
        const nextCombo = combo + 1;
        const nextMaxCombo = Math.max(maxComboRef.current, nextCombo);

        matchTimerRef.current = setTimeout(() => {
          playMatchSound();
          setMatchedIds(newMatched);
          setFlippedIds([]);
          setCombo(nextCombo);
          setMaxCombo(nextMaxCombo);
          setLastMatchedInfo(c1.entry);
          setHintIds((prev) => {
            const n = new Set(prev);
            n.delete(id1);
            n.delete(id2);
            return n;
          });
          lockRef.current = false;

          // Pronounce full Mandarin word upon matching!
          speakCardChinese(c1.hanzi);

          if (newMatched.size === cards.length) {
            clearInterval(timerRef.current);
            setIsRunning(false);
            setIsWon(true);
            playVictorySound();

            const finalTime = timeRef.current;
            const finalScore = calcScore(
              gridSize.pairs,
              nextMoves,
              finalTime,
              hintsRef.current,
              nextMaxCombo,
              playRule.id
            );
            const earnedStarRating = calcStarRating(gridSize.pairs, nextMoves, finalTime);
            const rewardStars = earnedStarRating * 4 + (playRule.id === 'challenge' ? 5 : 2) + (nextMaxCombo >= 4 ? 3 : 0);
            setStarsAwarded(rewardStars);
            awardLearningStars(rewardStars, 'zh_flip_game', `${mode.label} (${gridSize.pairs} cặp)`);

            const newBest = Math.max(bestScore, finalScore);
            const newBestCombo = Math.max(bestComboAllTime, nextMaxCombo);
            setBestScore(newBest);
            setBestComboAllTime(newBestCombo);
            setTotalGamesPlayed((g) => {
              const ng = g + 1;
              try {
                const prevStats = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
                localStorage.setItem(
                  STORAGE_KEY,
                  JSON.stringify({
                    totalGamesPlayed: ng,
                    bestScore: newBest,
                    bestCombo: newBestCombo,
                    totalPairsMatched: (Number(prevStats.totalPairsMatched) || 0) + gridSize.pairs
                  })
                );
              } catch {}
              return ng;
            });
          }
        }, 360);
      } else {
        // ❌ Mismatch
        setMismatchIds(new Set([id1, id2]));
        setCombo(0);
        playMismatchSound();

        const nextLives = playRule.maxLives ? Math.max(0, lives - 1) : lives;
        if (playRule.maxLives) {
          setLives(nextLives);
        }

        mismatchTimerRef.current = setTimeout(() => {
          setFlippedIds([]);
          setMismatchIds(new Set());
          lockRef.current = false;

          if (playRule.maxLives && nextLives <= 0) {
            clearInterval(timerRef.current);
            setIsRunning(false);
            setIsGameOver(true);
          }
        }, 850);
      }
    }
  }, [
    cards, flippedIds, matchedIds, isRunning, isWon, isGameOver,
    mode.frontKey, mode.backKey, mode.label, speakCardChinese, combo,
    gridSize.pairs, playRule.id, playRule.maxLives, bestScore, bestComboAllTime, lives
  ]);

  // ── Hint ──
  const handleHint = useCallback(() => {
    if (hintIds.size > 0 || isWon || isGameOver) return;
    const unmatched = cards.filter((c) => !matchedIds.has(c.id) && !flippedIds.includes(c.id));
    if (unmatched.length < 2) return;
    const front = unmatched.find((c) => c.type === 'front');
    if (!front) return;
    const back = unmatched.find((c) => c.pairId === front.pairId && c.type === 'back');
    if (!back) return;
    setHintIds(new Set([front.id, back.id]));
    setHintsUsed((h) => h + 1);
    setTimeout(() => setHintIds(new Set()), 1600);
  }, [cards, matchedIds, flippedIds, hintIds.size, isWon, isGameOver]);

  const handleToggleMasteredEntry = useCallback((entryId) => {
    const res = toggleZhMasteredId(entryId, true);
    setMasteredIds(new Set(res.ids));
    if (res.mastered) {
      addToast?.(`⭐ Đã thuộc từ mới (+${res.starsAdded} Sao)! Đồng bộ sang Từ Điển Trung.`, 'success');
    }
  }, [addToast]);

  const handleMarkRoundAllMastered = useCallback(() => {
    const ids = roundEntries.map((e) => e.id).filter(Boolean);
    const res = addZhMasteredIds(ids, 1);
    setMasteredIds(new Set(res.ids));
    if (res.addedCount > 0) {
      addToast?.(`🎉 Đã đánh dấu thuộc ${res.addedCount} từ mới (+${res.starsAdded} ⭐) vào Từ Điển HSK!`, 'success');
    } else {
      addToast?.('✅ Tất cả từ trong ván này đã nằm trong danh sách Đã Thuộc!', 'info');
    }
  }, [roundEntries, addToast]);

  const score = calcScore(gridSize.pairs, moves, timeElapsed, hintsUsed, maxCombo, playRule.id);
  const stars = calcStarRating(gridSize.pairs, moves, timeElapsed);
  const pairsMatched = matchedIds.size / 2;

  const gridCols = gridSize.pairs === 6
    ? 'grid-cols-3 sm:grid-cols-4'
    : gridSize.pairs === 8
      ? 'grid-cols-4'
      : gridSize.pairs === 10
        ? 'grid-cols-4 sm:grid-cols-5'
        : gridSize.pairs === 15
          ? 'grid-cols-3 sm:grid-cols-5 md:grid-cols-6'
          : 'grid-cols-4 sm:grid-cols-6';

  return (
    <div className="cq-container w-full max-w-7xl mx-auto pb-16 flex flex-col gap-4 animate-fadeIn">
      {/* ── HEADER ── */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1 text-center sm:text-left">
        <div>
          <h1 className="fluid-heading-2 font-black text-white flex items-center justify-center sm:justify-start gap-2 tracking-tight font-heading">
            <span>🎴</span>
            <span className="bg-gradient-to-r from-rose-400 via-amber-300 to-cyan-300 bg-clip-text text-transparent">
              Siêu Game Lật Thẻ Tiếng Trung
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Kho {CHINESE_DICT_STATS.totalEntries.toLocaleString()} từ HSK 1–6 · {vocabPool.length.toLocaleString()} từ hợp bộ lọc · Đã thuộc {masteredIds.size} từ
          </p>
        </div>

        <div className="flex items-center justify-center gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 bg-slate-900/90 rounded-xl px-3 py-1.5 border border-amber-500/30 touch-anchor-btn">
            <Trophy size={14} className="text-amber-400" />
            <span className="text-xs text-amber-300 font-black font-mono-code">{bestScore.toLocaleString()}</span>
          </div>

          <button
            type="button"
            onClick={() => setShowAudioControls((a) => !a)}
            className={`flex items-center gap-1.5 border rounded-xl px-3 py-1.5 text-xs font-bold transition cursor-pointer touch-anchor-btn ${
              showAudioControls
                ? 'bg-indigo-600/30 border-indigo-400 text-indigo-200'
                : 'bg-slate-900/90 hover:bg-slate-800 border-slate-700 text-slate-300'
            }`}
          >
            <Sliders size={14} />
            <span>Âm Thanh</span>
          </button>

          <button
            type="button"
            onClick={() => setShowSettings((s) => !s)}
            className={`flex items-center gap-1.5 border rounded-xl px-3 py-1.5 text-xs font-bold transition cursor-pointer touch-anchor-btn ${
              showSettings
                ? 'bg-rose-600/30 border-rose-400 text-rose-200'
                : 'bg-slate-900/90 hover:bg-slate-800 border-slate-700 text-slate-300'
            }`}
          >
            <Settings size={14} />
            <span>Cài Đặt</span>
            {showSettings ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
          </button>
        </div>
      </div>

      {/* ── COLLAPSIBLE AUDIO CONTROL BAR ── */}
      {showAudioControls && (
        <div className="rounded-2xl bg-slate-950/90 border border-indigo-400/40 p-3 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
            <span className="text-xs font-black text-indigo-200">🎙️ Điều Khiển Giọng Trung (Đồng bộ toàn hệ thống)</span>
            <label className="flex items-center gap-2 text-xs font-bold text-emerald-300 cursor-pointer">
              <input
                type="checkbox"
                checked={instantFlipAudio}
                onChange={(e) => setInstantFlipAudio(e.target.checked)}
                className="accent-emerald-400"
              />
              <span>⚡ Đọc tức thì khi lật thẻ (Tắt độ trễ 2s trong game)</span>
            </label>
          </div>
          <GlobalSpeechControlBar langMode="zh" variant="compact" />
        </div>
      )}

      {/* ── SETTINGS PANEL ── */}
      {showSettings && (
        <div className="bg-slate-900/95 border border-slate-700/80 rounded-3xl p-4 sm:p-5 flex flex-col gap-4 shadow-2xl">
          {/* 1. Game Mode */}
          <div>
            <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-1.5">
              <Layers size={12} /> Chế Độ Ghép Cặp
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              {GAME_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMode(m)}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition cursor-pointer text-left ${
                    mode.id === m.id
                      ? `bg-gradient-to-r ${m.color} text-white border-white/30 shadow-lg`
                      : 'bg-slate-800/70 border-slate-700 text-slate-300 hover:text-white'
                  }`}
                >
                  <div className="font-black">{m.label}</div>
                  <div className="text-[10px] opacity-80 mt-0.5">{m.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* 2. HSK & Topic & Unmastered Filter */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-6">
              <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                <BookOpen size={12} /> Cấp Độ HSK
              </div>
              <div className="flex flex-wrap gap-1.5">
                {HSK_FILTER_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setHskFilter(opt.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                      String(hskFilter) === String(opt.id)
                        ? `bg-gradient-to-r ${opt.color} text-white border-white/30 shadow`
                        : 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="md:col-span-6 space-y-2">
              <div className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                <Sparkles size={12} /> Chủ Đề & Nguồn Từ
              </div>
              <div className="flex flex-wrap gap-2 items-center">
                <select
                  value={topicFilter}
                  onChange={(e) => setTopicFilter(e.target.value)}
                  className="flex-1 min-w-[200px] px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs font-bold text-white outline-none"
                >
                  <option value="all">🌐 Tất Cả Chủ Đề ({CHINESE_TOPICS.length} chủ đề)</option>
                  {CHINESE_TOPICS.map((t) => (
                    <option key={t.topic} value={t.topic}>
                      {t.topic} ({t.count} từ)
                    </option>
                  ))}
                </select>
                <label className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs font-bold text-amber-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={onlyUnmastered}
                    onChange={(e) => setOnlyUnmastered(e.target.checked)}
                    className="accent-amber-400"
                  />
                  <span>Chỉ từ chưa thuộc</span>
                </label>
              </div>
            </div>
          </div>

          {/* 3. Grid Size */}
          <div>
            <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-1.5">
              <Target size={12} /> Độ Khó & Số Cặp Thẻ
            </div>
            <div className="flex flex-wrap gap-1.5">
              {GRID_SIZES.map((gs) => (
                <button
                  key={gs.pairs}
                  type="button"
                  onClick={() => setGridSize(gs)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    gridSize.pairs === gs.pairs
                      ? 'bg-gradient-to-r from-violet-600 to-purple-700 text-white border-violet-400/50 shadow'
                      : 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white'
                  }`}
                >
                  {gs.label}
                </button>
              ))}
            </div>
          </div>

          {/* 4. Rules, Card Back, Assists */}
          <div className="flex flex-wrap gap-4 items-center">
            <div>
              <div className="text-[11px] font-black text-slate-400 uppercase mb-1.5">🎮 Luật Chơi</div>
              <div className="flex gap-1.5">
                {PLAY_RULES.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setPlayRule(r)}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer transition ${
                      playRule.id === r.id
                        ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                        : 'bg-slate-800 border-slate-700 text-slate-400'
                    }`}
                    title={r.desc}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="text-[11px] font-black text-slate-400 uppercase mb-1.5">🃏 Mặt Sau</div>
              <div className="flex gap-1.5">
                {CARD_BACKS.map((cb) => (
                  <button
                    key={cb.id}
                    type="button"
                    onClick={() => setCardBack(cb)}
                    className={`w-9 h-9 rounded-xl border text-lg flex items-center justify-center cursor-pointer transition ${
                      cardBack.id === cb.id
                        ? 'border-amber-400 bg-amber-500/20 scale-110'
                        : 'border-slate-700 bg-slate-800'
                    }`}
                    title={cb.label}
                  >
                    {cb.emoji}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-4">
              <button
                type="button"
                onClick={() => setShowPinyinAssist((p) => !p)}
                className={`px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer ${
                  showPinyinAssist
                    ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200'
                    : 'bg-slate-800 border-slate-700 text-slate-400'
                }`}
              >
                🔤 Hiện Pinyin dưới Hán Tự: {showPinyinAssist ? 'Bật' : 'Tắt'}
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => { startGame(); setShowSettings(false); }}
            disabled={vocabPool.length < gridSize.pairs}
            className={`w-full py-3 rounded-2xl font-black text-sm text-white uppercase tracking-widest flex items-center justify-center gap-2 shadow-xl transition ${
              vocabPool.length >= gridSize.pairs
                ? 'bg-gradient-to-r from-rose-500 via-pink-500 to-amber-500 hover:scale-[1.01] cursor-pointer'
                : 'bg-slate-700 cursor-not-allowed opacity-50'
            }`}
          >
            <Play size={16} />
            {hasStarted ? 'Áp Dụng & Chơi Ván Mới' : 'Bắt Đầu Chơi Ngay!'}
          </button>
        </div>
      )}

      {/* ── WELCOME / QUICK MODE PICKER ── */}
      {!hasStarted && !showSettings && (
        <div className="studio-surface rounded-3xl p-6 sm:p-8 flex flex-col items-center gap-6 border border-rose-500/30">
          <div className="text-center space-y-2 max-w-xl">
            <div className="text-5xl animate-bounce">🀄</div>
            <h2 className="text-xl sm:text-2xl font-black text-white">Chọn Chế Độ Chơi Để Bắt Đầu</h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Chọn 1 trong 4 kiểu ghép cặp bên dưới — mỗi ván đều có phát âm chuẩn Bắc Kinh/Đài Loan, gợi ý thông minh & thưởng ⭐ vào hồ sơ!
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {HSK_FILTER_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setHskFilter(opt.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                  String(hskFilter) === String(opt.id)
                    ? `bg-gradient-to-r ${opt.color} text-white border-white/40 shadow`
                    : 'bg-slate-900 border-slate-700 text-slate-300 hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-2xl">
            {GAME_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => startGame(m)}
                className={`p-4 rounded-2xl bg-gradient-to-br ${m.color} text-white text-left border border-white/20 shadow-xl hover:scale-[1.02] active:scale-95 transition cursor-pointer`}
              >
                <div className="text-sm sm:text-base font-black">{m.label}</div>
                <div className="text-xs opacity-90 mt-1">{m.desc}</div>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowSettings(true)}
            className="text-xs font-bold text-cyan-300 hover:text-cyan-200 underline cursor-pointer"
          >
            ⚙️ Tuỳ Chỉnh Nâng Cao (Chủ Đề, Số Cặp, Chế Độ Thử Thách 5 Tim...)
          </button>
        </div>
      )}

      {/* ── ACTIVE BOARD HUD ── */}
      {hasStarted && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {[
              { icon: <Clock size={13} />, label: 'Thời Gian', value: formatTime(timeElapsed), color: 'text-cyan-300', span: '' },
              { icon: <Target size={13} />, label: 'Lượt Lật', value: moves, color: 'text-amber-300', span: '' },
              { icon: <Zap size={13} />, label: 'Combo', value: `×${combo}`, color: combo >= 2 ? 'text-yellow-300' : 'text-purple-300', span: '' },
              { icon: <Star size={13} />, label: 'Điểm Tạm Tính', value: score, color: 'text-emerald-300', span: '' },
              {
                icon: <Heart size={13} />,
                label: playRule.maxLives ? 'Mạng (Thử Thách)' : 'Chế Độ',
                value: playRule.maxLives ? '❤️'.repeat(lives) + '🖤'.repeat(Math.max(0, playRule.maxLives - lives)) : '🧘 Thư Giãn',
                color: playRule.maxLives && lives === 1 ? 'text-rose-400 animate-pulse' : 'text-rose-300',
                span: 'col-span-2 sm:col-span-1'
              }
            ].map(({ icon, label, value, color, span }) => (
              <div key={label} className={`flex flex-col items-center justify-center bg-slate-900/85 border border-slate-800 rounded-2xl py-2 px-2 shadow ${span}`}>
                <div className={`flex items-center gap-1 ${color} text-[10px] font-bold uppercase`}>
                  {icon}
                  <span>{label}</span>
                </div>
                <div className={`text-sm font-black ${color} mt-0.5 font-mono-code`}>{value}</div>
              </div>
            ))}
          </div>

          {/* Progress Bar + Last Matched Word Quick Learning Strip */}
          <div className="space-y-2">
            <div className="flex flex-wrap justify-between items-center gap-2 text-xs">
              <span className="text-slate-300 font-bold">
                Đã nối: <strong className="text-emerald-300">{pairsMatched} / {gridSize.pairs}</strong> cặp
              </span>
              {lastMatchedInfo && (
                <button
                  type="button"
                  onClick={() => setInspectEntry(lastMatchedInfo)}
                  className="px-3 py-1 rounded-full bg-emerald-950/90 hover:bg-emerald-900 border border-emerald-400/50 text-emerald-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition"
                  title="Bấm xem chi tiết từ vừa ghép"
                >
                  <span>✨ Vừa nối:</span>
                  <strong className="text-white">{lastMatchedInfo.hanzi}</strong>
                  <span className="font-mono-code text-cyan-300">[{lastMatchedInfo.pinyin}]</span>
                  <span className="hidden sm:inline text-amber-200">— {lastMatchedInfo.meaning}</span>
                </button>
              )}
            </div>
            <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400 rounded-full transition-all duration-500"
                style={{ width: `${gridSize.pairs > 0 ? (pairsMatched / gridSize.pairs) * 100 : 0}%` }}
              />
            </div>
          </div>

          {/* Action Toolbar */}
          <div className="flex gap-2 flex-wrap items-center">
            <button
              type="button"
              onClick={handleHint}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/40 text-amber-200 text-xs font-black transition cursor-pointer"
            >
              💡 Gợi Ý ({hintsUsed})
            </button>
            <button
              type="button"
              onClick={() => startGame()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-bold transition cursor-pointer"
            >
              <RotateCw size={12} /> Chơi Lại
            </button>
            <button
              type="button"
              onClick={() => setShowSettings(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-bold transition cursor-pointer"
            >
              <Shuffle size={12} /> Đổi Bộ / HSK
            </button>
            <button
              type="button"
              onClick={() => setSoundEnabled((s) => !s)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition cursor-pointer ${
                soundEnabled
                  ? 'bg-emerald-900/40 border-emerald-500/50 text-emerald-300'
                  : 'bg-slate-800 border-slate-700 text-slate-400'
              }`}
            >
              {soundEnabled ? <Volume2 size={12} /> : <VolumeX size={12} />}
              {soundEnabled ? 'Giọng Trung: Bật' : 'Giọng Trung: Tắt'}
            </button>
          </div>

          {combo >= 2 && (
            <div className="bg-amber-500/15 border border-amber-400/50 rounded-2xl px-4 py-1.5 text-center text-amber-200 text-xs sm:text-sm font-black">
              🔥 COMBO ×{combo}! Cố giữ nhịp phát âm siêu chuẩn nào!
            </div>
          )}

          {/* ── CARD GRID ── */}
          <div className={`grid ${gridCols} gap-2 sm:gap-3`}>
            {cards.map((card) => (
              <FlipCard
                key={card.id}
                card={card}
                isFlipped={flippedIds.includes(card.id) || matchedIds.has(card.id)}
                isMatched={matchedIds.has(card.id)}
                isMismatch={mismatchIds.has(card.id)}
                onClick={handleCardClick}
                onInspectMatched={(entry) => {
                  speakCardChinese(entry.hanzi);
                  setInspectEntry(entry);
                }}
                mode={mode}
                cardBackEmoji={cardBack.emoji}
                isHinted={hintIds.has(card.id)}
                showPinyinAssist={showPinyinAssist}
              />
            ))}
          </div>

          {/* ── BOTTOM STATS ── */}
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-3 flex flex-wrap gap-3 justify-between items-center text-xs">
            <div className="flex flex-wrap gap-4 text-slate-300">
              <span>🎮 Số ván thắng: <strong className="text-white">{totalGamesPlayed}</strong></span>
              <span>🏆 Kỷ lục: <strong className="text-amber-300">{bestScore.toLocaleString()}</strong></span>
              <span>🔥 Combo cao nhất: <strong className="text-yellow-300">×{Math.max(bestComboAllTime, maxCombo)}</strong></span>
              <span className="text-slate-400 hidden sm:inline">💡 Mẹo: Chạm vào thẻ đã nối màu xanh để xem nghĩa &amp; câu ví dụ chi tiết!</span>
            </div>
            {onNavigateTab && (
              <button
                type="button"
                onClick={() => onNavigateTab('chinese_dict')}
                className="text-xs text-cyan-300 hover:text-cyan-200 transition cursor-pointer flex items-center gap-1 font-black"
              >
                📖 Mở Từ Điển Tiếng Trung <ArrowRight size={12} />
              </button>
            )}
          </div>
        </>
      )}

      {/* ── MODALS ── */}
      {(isWon || isGameOver) && (
        <EndGameModal
          isGameOver={isGameOver}
          score={score}
          stars={stars}
          starsAwarded={starsAwarded}
          moves={moves}
          timeElapsed={timeElapsed}
          hintsUsed={hintsUsed}
          roundEntries={roundEntries}
          masteredSet={masteredIds}
          onMarkAllMastered={handleMarkRoundAllMastered}
          onSpeakWord={(zh) => speakCardChinese(zh)}
          onRestart={() => startGame()}
          onNewSetup={() => {
            setIsWon(false);
            setIsGameOver(false);
            setCards([]);
            setShowSettings(true);
          }}
        />
      )}

      <WordDetailModal
        entry={inspectEntry}
        isMastered={inspectEntry ? masteredIds.has(inspectEntry.id) : false}
        onToggleMaster={handleToggleMasteredEntry}
        onSpeak={(zh, slow) => speakChineseWord(zh, '', { slow, delayMs: 0 })}
        onClose={() => setInspectEntry(null)}
      />
    </div>
  );
}
