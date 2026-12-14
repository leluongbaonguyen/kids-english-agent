/**
 * ChineseFlipCardGame.jsx — Siêu Game Lật Thẻ Tiếng Trung HSK 1–6 & 3.0 (V9.0 Studio Edition)
 *
 * Kiến trúc học tập & giải trí toàn diện:
 * 1. 6 Chế độ ghép thẻ chuyên sâu (lưới 2x3 / 3x2):
 *    - Hán Tự ↔ Nghĩa Việt
 *    - Hán Tự ↔ Pinyin
 *    - Pinyin ↔ Nghĩa Việt
 *    - Icon 3D ↔ Hán Tự
 *    - Nghe Audio ↔ Hán Tự (Luyện nghe phản xạ HSK 3.0)
 *    - Giản Thể ↔ Phồn Thể & Hán-Việt
 * 2. 5 Luật chơi kịch tính:
 *    - Thư Giãn (Không giới hạn mạng)
 *    - Thử Thách 5 Tim (×1.25 điểm & thưởng Sao)
 *    - Siêu Tốc Blitz 90s (Đếm ngược + Tick 10s cuối + ×1.5 điểm)
 *    - Đấu Trí AI Sư Phụ 🐼 (Luân phiên lật thẻ, AI ghi nhớ thông minh)
 *    - Thử Thách Hàng Ngày 📅 (Bộ đề đồng bộ theo ngày + Huy hiệu +15⭐)
 * 3. Công nghệ trực quan Trung Hoa:
 *    - Lưới thư pháp Mễ Tự Cách (米字格 Mi-Grid) sau chữ Hán
 *    - Tô màu 4 Thanh Điệu + Thanh Nhẹ theo từng chữ Hán & từng âm tiết Pinyin
 *    - Chuyển đổi trực tiếp Giản Thể (简体) ↔ Phồn Thể (繁體) & Xem trước đầu ván 2.5s
 *    - Pháo hoa Canvas celebration, âm thanh Combo/Hint/Shuffle/Tick Web Audio API
 * 4. Tích hợp sâu Từ Điển & SRS:
 *    - Tự động ghi nhận Sổ Tay Từ Hay Nhầm (luyện lại ngay chỉ những từ hay sai)
 *    - Popup Giải Phẫu Chữ Hán: Từng chữ 1, Bộ thủ, Số nét, Họ Từ Chung Chữ (Word Family),
 *      Đọc Chuẩn / Tách Chữ / Shadowing 3x & Đánh dấu Đã Thuộc đồng bộ toàn app.
 */
import React, {
  useState, useEffect, useCallback, useMemo, useRef, memo
} from 'react';
import {
  Trophy,
  RotateCw,
  Play,
  Star,
  Zap,
  Clock,
  Target,
  Volume2,
  VolumeX,
  Shuffle,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  BookOpen,
  X,
  ArrowRight,
  Settings,
  Heart,
  Layers,
  Sparkles,
  Sliders,
  Bot,
  Calendar,
  Keyboard,
  Headphones,
  AlertTriangle,
  PenTool
} from 'lucide-react';
import { lazyWithRetry } from '../utils/lazyWithRetry.js';
import { openInChineseWritingStudio } from '../utils/hanziWritingCatalog.js';
import {
  CHINESE_DICTIONARY_DATABASE,
  CHINESE_TOPICS,
  CHINESE_DICT_STATS,
  HSK_LEVELS,
  pinyinToToneNumbers,
  getCharacterReadingBreakdown,
  getWordFamilyForEntry
} from '../constants/chineseDictionaryDatabase.js';
import VocabSmartIcon from './VocabSmartIcon.jsx';
import GlobalSpeechControlBar from './GlobalSpeechControlBar.jsx';
import { ViewportModalPortal, ViewportFixedPortal } from './ViewportModalPortal.jsx';
import {
  speakChineseWord,
  speakChineseDetailed,
  speakChineseShadowing,
  stopSpeaking
} from '../services/nativeSpeechEngine.js';
import {
  getZhMasteredIds,
  toggleZhMasteredId,
  addZhMasteredIds,
  awardLearningStars,
  subscribeLearningProgress
} from '../services/learningProgressHub.js';
import {
  playCardFlip,
  playMatchSound,
  playMismatchSound,
  playComboSound,
  playVictorySound,
  playHintSound,
  playShuffleSound,
  playTickSound
} from '../utils/gameAudio.js';
import { realtimeGameService } from '../services/realtimeGameService.js';
import OnlineSettingsConsentModal from './OnlineSettingsConsentModal.jsx';

const InlineHanziPracticePanel = lazyWithRetry(() => import('./InlineHanziPracticePanel.jsx'));

// ─── CONSTANTS & CONFIGURATION ───────────────────────────────────────────────

const GAME_MODES = [
  {
    id: 'hanzi_vi',
    label: '🀄 Hán Tự ↔ Nghĩa Việt',
    shortLabel: 'Hán ↔ Việt',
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
    shortLabel: 'Hán ↔ Pinyin',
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
    shortLabel: 'Pinyin ↔ Việt',
    desc: 'Phản xạ âm đọc Pinyin & Hán–Việt với nghĩa',
    color: 'from-purple-500 to-indigo-600',
    frontKey: 'pinyin',
    backKey: 'meaning',
    frontLabel: 'Pinyin',
    backLabel: 'Nghĩa Việt'
  },
  {
    id: 'icon_hanzi',
    label: '🖼️ Icon 3D ↔ Hán Tự',
    shortLabel: 'Icon 3D ↔ Hán',
    desc: 'Nối hình ảnh 3D Pixar trực quan với chữ Hán',
    color: 'from-amber-500 to-orange-600',
    frontKey: 'icon',
    backKey: 'hanzi',
    frontLabel: 'Icon 3D',
    backLabel: 'Hán Tự'
  },
  {
    id: 'listen_hanzi',
    label: '🎧 Nghe Audio ↔ Hán Tự',
    shortLabel: 'Nghe ↔ Hán',
    desc: 'Nghe giọng đọc bản ngữ ghép đúng mặt chữ Hán',
    color: 'from-emerald-500 to-teal-600',
    frontKey: 'audio',
    backKey: 'hanzi',
    frontLabel: 'Nghe Âm',
    backLabel: 'Hán Tự'
  },
  {
    id: 'trad_simp',
    label: '繁 Giản ↔ Phồn & Hán–Việt',
    shortLabel: 'Giản ↔ Phồn',
    desc: 'Đối chiếu Giản thể với Phồn thể & Hán–Việt',
    color: 'from-fuchsia-500 to-rose-600',
    frontKey: 'hanzi',
    backKey: 'trad_hv',
    frontLabel: 'Giản Thể',
    backLabel: 'Phồn / Hán-Việt'
  }
];

const GRID_SIZES = [
  { pairs: 6,  label: '6 cặp (12 thẻ)',  tier: 'Dễ',         blitzSec: 75,  stars: 1 },
  { pairs: 8,  label: '8 cặp (16 thẻ)',  tier: 'Trung Bình', blitzSec: 95,  stars: 2 },
  { pairs: 10, label: '10 cặp (20 thẻ)', tier: 'Khó',        blitzSec: 120, stars: 3 },
  { pairs: 12, label: '12 cặp (24 thẻ)', tier: 'Siêu Khó',   blitzSec: 150, stars: 4 },
  { pairs: 15, label: '15 cặp (30 thẻ)', tier: 'Chuyên Gia', blitzSec: 190, stars: 5 },
  { pairs: 18, label: '18 cặp (36 thẻ)', tier: 'Huyền Thoại',blitzSec: 240, stars: 6 }
];

const HSK_FILTER_OPTIONS = [
  { id: 'all',          label: '🌐 Tất Cả HSK',   color: 'from-slate-600 to-slate-700' },
  { id: 1,              label: '🌱 HSK 1',        color: 'from-emerald-500 to-teal-600' },
  { id: 2,              label: '🐣 HSK 2',        color: 'from-cyan-500 to-blue-600' },
  { id: 3,              label: '🚀 HSK 3',        color: 'from-amber-500 to-orange-600' },
  { id: 4,              label: '🔭 HSK 4',        color: 'from-purple-500 to-pink-600' },
  { id: 5,              label: '🦖 HSK 5',        color: 'from-rose-500 to-red-600' },
  { id: 6,              label: '👑 HSK 6',        color: 'from-yellow-400 to-amber-600' },
  { id: 'study_abroad', label: '✈️ Du Học CSC',   color: 'from-teal-500 to-cyan-600' }
];

const CARD_BACKS = [
  { id: 'dragon',  emoji: '🐉', label: 'Rồng Vàng',    accent: 'from-amber-950/60 via-slate-900 to-rose-950/60 border-amber-500/35' },
  { id: 'panda',   emoji: '🐼', label: 'Gấu Trúc',     accent: 'from-emerald-950/50 via-slate-900 to-slate-950 border-emerald-500/35' },
  { id: 'lantern', emoji: '🏮', label: 'Đèn Lồng',     accent: 'from-rose-950/65 via-slate-900 to-amber-950/50 border-rose-500/40' },
  { id: 'flower',  emoji: '🌸', label: 'Hoa Mai',      accent: 'from-pink-950/55 via-slate-900 to-indigo-950/60 border-pink-400/35' },
  { id: 'palace',  emoji: '🏯', label: 'Cố Cung',      accent: 'from-indigo-950/65 via-slate-900 to-purple-950/60 border-indigo-400/35' },
  { id: 'jade',    emoji: '💠', label: 'Ngọc Bích',    accent: 'from-cyan-950/60 via-slate-900 to-teal-950/60 border-cyan-400/35' }
];

const PLAY_RULES = [
  { id: 'relaxed',    label: '🧘 Thư Giãn',     desc: 'Không giới hạn mạng, đếm xuôi thời gian',               maxLives: null, mult: 1.0 },
  { id: 'challenge',  label: '🔥 Thử Thách',    desc: '5 Tim • Đoán sai trừ tim, ×1.25 điểm',                  maxLives: 5,    mult: 1.25 },
  { id: 'blitz',      label: '⚡ Siêu Tốc',     desc: 'Đếm ngược theo số cặp! Hoàn thành sớm ×1.5 điểm',       maxLives: null, mult: 1.5 },
  { id: 'vs_bot',     label: '🤖 Đấu AI Panda', desc: 'Thi lật thẻ luân phiên với Gấu Trúc Sư Phụ thông minh',   maxLives: null, mult: 1.35 },
  { id: 'online_pvp', label: '🌐 Đấu 2 Máy',    desc: 'Chơi đối kháng trực tiếp 2 người trên 2 máy khác nhau',   maxLives: null, mult: 1.5 },
  { id: 'daily',      label: '📅 Đề Hàng Ngày', desc: 'Cùng 1 bộ 8 cặp mỗi ngày • Thưởng +15⭐ lần đầu!',       maxLives: 5,    mult: 1.4 }
];

const TONE_COLOR_CLASSES = {
  1: 'text-sky-300',      // Thanh 1 - cao ngang
  2: 'text-emerald-300',  // Thanh 2 - đi lên
  3: 'text-fuchsia-300',  // Thanh 3 - trầm bổng
  4: 'text-amber-300',    // Thanh 4 - rơi mạnh
  0: 'text-slate-300'     // Thanh nhẹ
};

const TONE_LEGEND = [
  { tone: 1, label: 'Thanh 1 (ā)', cls: 'text-sky-300 border-sky-400/40 bg-sky-500/10' },
  { tone: 2, label: 'Thanh 2 (á)', cls: 'text-emerald-300 border-emerald-400/40 bg-emerald-500/10' },
  { tone: 3, label: 'Thanh 3 (ǎ)', cls: 'text-fuchsia-300 border-fuchsia-400/40 bg-fuchsia-500/10' },
  { tone: 4, label: 'Thanh 4 (à)', cls: 'text-amber-300 border-amber-400/40 bg-amber-500/10' },
  { tone: 0, label: 'Nhẹ (a)',     cls: 'text-slate-300 border-slate-500/40 bg-slate-500/10' }
];

const STORAGE_KEY = 'zh_flip_game_stats_v1';
const HARD_WORDS_KEY = 'zh_flip_hard_words_v1';
const HSK_META_BY_LEVEL = Object.fromEntries(HSK_LEVELS.map((l) => [l.level, l]));

// ─── HELPERS ──────────────────────────────────────────────────────────────────

function getTodayIso() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function hashSeed(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function seededShuffle(arr, seedStr) {
  const a = [...arr];
  let state = hashSeed(seedStr);
  const rand = () => {
    state += 0x6D2B79F5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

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

const TONE_MAP_CHAR = {
  ā: 1, ē: 1, ī: 1, ō: 1, ū: 1, ǖ: 1,
  á: 2, é: 2, í: 2, ó: 2, ú: 2, ǘ: 2,
  ǎ: 3, ě: 3, ǐ: 3, ǒ: 3, ǔ: 3, ǚ: 3,
  à: 4, è: 4, ì: 4, ò: 4, ù: 4, ǜ: 4
};

function detectSyllableTone(syll = '') {
  const s = String(syll || '').toLowerCase();
  for (const ch of s) {
    if (TONE_MAP_CHAR[ch]) return TONE_MAP_CHAR[ch];
  }
  const numMatch = s.match(/([1-4])$/);
  if (numMatch) return Number(numMatch[1]);
  return 0;
}

function getToneListForEntry(entry) {
  if (!entry) return [];
  if (Array.isArray(entry.wordBreakdown) && entry.wordBreakdown.length > 0) {
    return entry.wordBreakdown.map((item) => ({
      char: item.char,
      syllable: item.pinyin,
      tone: detectSyllableTone(item.pinyin)
    }));
  }
  const toneStr = pinyinToToneNumbers(entry.pinyin || '');
  const tones = toneStr.split(/\s+/).filter(Boolean).map((t) => detectSyllableTone(t));
  const chars = Array.from(String(entry.hanziClean || entry.hanzi || '').split('/')[0].trim());
  return chars.map((ch, idx) => ({
    char: ch,
    syllable: '',
    tone: tones[idx] ?? tones[0] ?? 0
  }));
}

function calcScore(pairs, moves, timeElapsed, hintUsed, maxCombo, ruleMult = 1) {
  const base = pairs * 130;
  const comboBonus = maxCombo * 40;
  const movePenalty = Math.max(0, (moves - pairs) * 8);
  const timePenalty = Math.floor(timeElapsed / 6) * 5;
  const hintPenalty = hintUsed * 45;
  return Math.max(60, Math.round((base + comboBonus - movePenalty - timePenalty - hintPenalty) * ruleMult));
}

function calcStarRating(pairs, moves, timeElapsed) {
  const safeMoves = Math.max(1, moves);
  const efficiency = pairs / safeMoves;
  if (efficiency >= 0.72 && timeElapsed <= pairs * 8) return 3;
  if (efficiency >= 0.5 && timeElapsed <= pairs * 15) return 2;
  return 1;
}

function getGridColsClass(pairs) {
  if (pairs <= 4)   return 'grid-cols-2 sm:grid-cols-4';
  if (pairs === 5)  return 'grid-cols-2 sm:grid-cols-5';
  if (pairs === 6)  return 'grid-cols-3 sm:grid-cols-4';
  if (pairs === 9)  return 'grid-cols-3 sm:grid-cols-6';
  if (pairs === 10) return 'grid-cols-4 sm:grid-cols-5';
  if (pairs === 15) return 'grid-cols-3 sm:grid-cols-5 md:grid-cols-6';
  return 'grid-cols-4 sm:grid-cols-6';
}

// ─── MINI CALLIGRAPHY MI-GRID SVG (米字格) ───────────────────────────────────

function MiGridWatermark({ className = '' }) {
  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <rect x="2" y="2" width="96" height="96" rx="12" fill="none" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.22" />
      <line x1="50" y1="2" x2="50" y2="98" stroke="currentColor" strokeWidth="0.9" strokeDasharray="3 3" strokeOpacity="0.2" />
      <line x1="2" y1="50" x2="98" y2="50" stroke="currentColor" strokeWidth="0.9" strokeDasharray="3 3" strokeOpacity="0.2" />
      <line x1="6" y1="6" x2="94" y2="94" stroke="currentColor" strokeWidth="0.7" strokeDasharray="2 4" strokeOpacity="0.14" />
      <line x1="94" y1="6" x2="6" y2="94" stroke="currentColor" strokeWidth="0.7" strokeDasharray="2 4" strokeOpacity="0.14" />
    </svg>
  );
}

// ─── COLORIZED HANZI & PINYIN DISPLAY ─────────────────────────────────────────

function ToneColoredHanzi({ text, entry, showToneColors, className = '' }) {
  const clean = String(text || '').split('/')[0].trim();
  const chars = Array.from(clean);
  const tones = useMemo(() => getToneListForEntry(entry), [entry]);

  if (!showToneColors || tones.length === 0) {
    return <span className={`text-white ${className}`}>{clean}</span>;
  }
  return (
    <span className={className}>
      {chars.map((ch, idx) => {
        const t = tones[idx]?.tone ?? 0;
        const cls = TONE_COLOR_CLASSES[t] || 'text-white';
        return <span key={idx} className={cls}>{ch}</span>;
      })}
    </span>
  );
}

function ToneColoredPinyin({ pinyin, showToneColors, className = '' }) {
  const clean = String(pinyin || '').split('/')[0].trim();
  if (!showToneColors) {
    return <span className={`text-cyan-300 ${className}`}>{clean}</span>;
  }
  const tokens = clean.split(/(\s+)/);
  return (
    <span className={className}>
      {tokens.map((tok, i) => {
        if (/^\s+$/.test(tok)) return <span key={i}>{tok}</span>;
        const t = detectSyllableTone(tok);
        const cls = TONE_COLOR_CLASSES[t] || 'text-cyan-300';
        return <span key={i} className={cls}>{tok}</span>;
      })}
    </span>
  );
}

// ─── FLIP CARD SUBCOMPONENT ───────────────────────────────────────────────────

const FlipCard = memo(function FlipCard({
  card,
  cardIndex,
  isFlipped,
  isMatched,
  isBotMatched,
  isMismatch,
  isHardWord,
  onClick,
  onInspectMatched,
  mode,
  cardBack,
  isHinted,
  showPinyinAssist,
  showToneColors,
  showTraditional,
  showShortcutBadge,
  disabled
}) {
  const isFront = card.type === 'front';
  const activeKey = isFront ? mode.frontKey : mode.backKey;
  const showIcon = activeKey === 'icon';
  const isAudioCard = activeKey === 'audio';
  const isTradHvCard = activeKey === 'trad_hv';

  const displayHanzi = showTraditional && card.entry?.tradClean
    ? card.entry.tradClean
    : (card.entry?.hanziClean || card.value);

  const outerClasses = `
    relative select-none transition-all duration-300 ease-out
    ${isMatched
      ? 'cursor-pointer scale-[0.97] opacity-95 hover:opacity-100 hover:scale-100'
      : isFlipped
        ? 'scale-[1.03]'
        : disabled
          ? 'cursor-not-allowed opacity-85'
          : 'cursor-pointer hover:-translate-y-0.5 hover:scale-[1.02]'
    }
    ${isHinted && !isFlipped && !isMatched ? 'ring-2 ring-amber-400 ring-offset-2 ring-offset-slate-950 rounded-2xl animate-pulse' : ''}
  `.trim();

  const handleCardPress = () => {
    if (isMatched) {
      onInspectMatched?.(card.entry);
      return;
    }
    if (!disabled && !isFlipped) {
      onClick(card.id);
    }
  };

  return (
    <div
      className={outerClasses}
      style={{ perspective: '950px', height: 'clamp(96px, 15vw, 126px)' }}
      onClick={handleCardPress}
      title={isMatched ? 'Bấm để Giải phẫu chữ Hán & phát âm lại' : 'Bấm để lật thẻ'}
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
          className={`absolute inset-0 rounded-2xl flex flex-col items-center justify-center bg-gradient-to-br ${cardBack.accent} border shadow-lg hover:brightness-110 transition-all overflow-hidden`}
          style={{ backfaceVisibility: 'hidden' }}
        >
          <span className="text-2xl sm:text-3xl drop-shadow">{cardBack.emoji}</span>
          <div className="mt-1.5 w-7 h-0.5 rounded-full bg-amber-400/45" />
          <div className="absolute top-1.5 left-1.5 w-1.5 h-1.5 rounded-full bg-amber-300/35" />
          <div className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-amber-300/35" />
          <div className="absolute bottom-1.5 left-1.5 w-1.5 h-1.5 rounded-full bg-amber-300/35" />
          <div className="absolute bottom-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-amber-300/35" />
          {showShortcutBadge && cardIndex < 9 && (
            <span className="hidden md:inline-flex absolute top-1.5 right-2 text-[9px] font-mono-code font-bold text-slate-400/80 bg-slate-950/60 px-1 rounded">
              {cardIndex + 1}
            </span>
          )}
        </div>

        {/* Face-up Content */}
        <div
          className={`absolute inset-0 rounded-2xl flex flex-col items-center justify-center px-1.5 py-2 border-2 shadow-xl overflow-hidden transition-colors ${
            isMatched
              ? isBotMatched
                ? 'bg-gradient-to-br from-purple-950/90 to-indigo-900/90 border-purple-400/75'
                : 'bg-gradient-to-br from-emerald-950/95 to-teal-900/90 border-emerald-400/80'
              : isMismatch
                ? 'bg-gradient-to-br from-rose-950/95 to-red-900/90 border-rose-400'
                : isFront
                  ? 'bg-gradient-to-br from-slate-800 via-slate-900 to-indigo-950/95 border-indigo-400/75'
                  : 'bg-gradient-to-br from-slate-800 via-slate-900 to-cyan-950/95 border-cyan-400/75'
          }`}
          style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
        >
          {/* Calligraphy Mi-Grid Background for Hanzi / Trad faces */}
          {(activeKey === 'hanzi' || isTradHvCard) && (
            <MiGridWatermark className="absolute inset-1.5 w-[calc(100%-12px)] h-[calc(100%-12px)] text-cyan-200/60" />
          )}

          {/* Status Top Corner Badges */}
          {isMatched ? (
            <span className="absolute top-1.5 right-1.5 flex items-center gap-0.5 text-[9px] font-black z-10">
              {isBotMatched ? (
                <span className="text-purple-300">🐼</span>
              ) : (
                <CheckCircle2 size={14} className="text-emerald-400" />
              )}
            </span>
          ) : isHardWord ? (
            <span className="absolute top-1.5 right-1.5 text-[9px] text-amber-300 z-10" title="Từ hay nhầm cần chú ý">
              📌
            </span>
          ) : null}

          {card.entry?.hsk && (
            <span className="absolute top-1.5 left-1.5 px-1 py-0.2 rounded bg-slate-950/75 text-[8px] font-mono-code font-bold text-slate-300 border border-white/10 z-10">
              H{card.entry.hsk}
            </span>
          )}

          {/* Face Body */}
          {showIcon ? (
            <div className="relative z-10 flex flex-col items-center justify-center">
              <div className="w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center">
                <VocabSmartIcon
                  word={card.enWord || ''}
                  image={card.emoji}
                  className="w-12 h-12 text-3xl"
                />
              </div>
              {card.enWord && (
                <span className="text-[8px] font-bold text-slate-400 truncate max-w-[95px]">
                  {card.enWord}
                </span>
              )}
            </div>
          ) : isAudioCard ? (
            <div className="relative z-10 text-center flex flex-col items-center gap-1 px-1">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-emerald-500/20 border border-emerald-400/60 flex items-center justify-center text-emerald-300 shadow-inner">
                <Volume2 size={18} className={isFlipped && !isMatched ? 'animate-pulse' : ''} />
              </div>
              <div className="text-[10px] font-mono-code font-black text-emerald-200 truncate max-w-[110px]">
                {pinyinToToneNumbers(card.pinyin)}
              </div>
            </div>
          ) : isTradHvCard ? (
            <div className="relative z-10 text-center leading-tight px-1">
              <div
                className={`font-black text-amber-100 tracking-wider leading-tight ${
                  String(card.entry?.tradClean || card.value || '').length >= 4
                    ? 'text-sm sm:text-base'
                    : String(card.entry?.tradClean || card.value || '').length === 3
                      ? 'text-base sm:text-lg'
                      : 'text-xl sm:text-2xl'
                }`}
              >
                {card.entry?.tradClean || card.value}
              </div>
              {card.hanViet && (
                <div className="text-[9.5px] font-black text-amber-300 uppercase mt-0.5 truncate max-w-[115px]">
                  {card.hanViet}
                </div>
              )}
            </div>
          ) : activeKey === 'hanzi' ? (
            <div className="relative z-10 text-center leading-tight px-1">
              <ToneColoredHanzi
                text={displayHanzi}
                entry={card.entry}
                showToneColors={showToneColors}
                className={`font-black tracking-wider leading-tight block ${
                  String(displayHanzi || '').length >= 4
                    ? 'text-sm sm:text-base'
                    : String(displayHanzi || '').length === 3
                      ? 'text-base sm:text-lg'
                      : 'text-xl sm:text-2xl'
                }`}
              />
              {showPinyinAssist && (
                <ToneColoredPinyin
                  pinyin={card.pinyin}
                  showToneColors={showToneColors}
                  className="text-[10px] font-mono-code font-bold truncate max-w-[115px] block mt-0.5"
                />
              )}
            </div>
          ) : activeKey === 'pinyin' ? (
            <div className="relative z-10 text-center px-1">
              <ToneColoredPinyin
                pinyin={card.value}
                showToneColors={showToneColors}
                className="text-xs sm:text-sm font-black font-mono-code leading-tight break-words block"
              />
              {card.hanViet && (
                <div className="text-[9px] font-bold text-amber-300/85 uppercase mt-0.5 truncate max-w-[110px]">
                  {card.hanViet}
                </div>
              )}
            </div>
          ) : (
            <div className="relative z-10 text-center px-1">
              <div className="text-[11px] sm:text-xs font-bold text-amber-100 leading-snug line-clamp-3">
                {card.value}
              </div>
            </div>
          )}

          {/* Card Type Footer Pill */}
          <div
            className={`relative z-10 mt-auto text-[8px] font-black tracking-widest uppercase opacity-70 ${
              isMatched ? (isBotMatched ? 'text-purple-300' : 'text-emerald-300') : 'text-slate-400'
            }`}
          >
            {isFront ? mode.frontLabel : mode.backLabel}
          </div>
        </div>
      </div>
    </div>
  );
});

// ─── WORD DETAIL & HANZI ANATOMY MODAL ────────────────────────────────────────

function WordDetailModal({
  entry,
  isMastered,
  isHard,
  onToggleMaster,
  onToggleHard,
  onSelectEntry,
  onSpeak,
  onClose
}) {
  const [inspectTrad, setInspectTrad] = useState(false);

  if (!entry) return null;
  const cleanSimp = String(entry.hanziClean || entry.hanzi || '').split('/')[0].trim();
  const cleanTrad = String(entry.tradClean || entry.traditional || cleanSimp).split('/')[0].trim();
  const activeHanzi = inspectTrad ? cleanTrad : cleanSimp;
  const breakdown = Array.isArray(entry.wordBreakdown) && entry.wordBreakdown.length > 0
    ? entry.wordBreakdown
    : getCharacterReadingBreakdown(cleanSimp, entry.pinyin);
  const wordFamily = getWordFamilyForEntry(entry, 6);
  const lvlMeta = HSK_META_BY_LEVEL[entry.hsk] || HSK_LEVELS[0];

  return (
    <ViewportModalPortal
      onClose={onClose}
      zIndexClass="z-[999930]"
      backdropClassName="bg-black/80 backdrop-blur-sm"
    >
      <div
        className="viewport-modal-panel max-w-xl w-full max-h-[90dvh] overflow-y-auto rounded-3xl bg-slate-900 border-2 border-cyan-400/50 p-4 sm:p-6 shadow-2xl space-y-4 text-left custom-scrollbar"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Identity Header with Calligraphy Mi-Grid Showcase */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-slate-950 border border-cyan-400/30 flex items-center justify-center shrink-0 overflow-hidden shadow-inner">
              <MiGridWatermark className="absolute inset-1 w-[calc(100%-8px)] h-[calc(100%-8px)] text-cyan-300" />
              <ToneColoredHanzi
                text={activeHanzi}
                entry={entry}
                showToneColors
                className={`relative z-10 font-black tracking-wide ${
                  Array.from(activeHanzi).length >= 3 ? 'text-xl sm:text-2xl' : 'text-3xl sm:text-4xl'
                }`}
              />
            </div>

            <div className="min-w-0 space-y-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black border ${lvlMeta.badgeClass}`}>
                  {lvlMeta.icon} HSK {entry.hsk}
                </span>
                <span className="px-2 py-0.5 rounded-lg text-[10px] font-mono-code font-bold bg-slate-800 text-slate-300 border border-slate-700">
                  {entry.hsk30Band === 7 ? '3.0: Bậc 7–9' : `3.0: Bậc ${entry.hsk30Band}`}
                </span>
                {cleanTrad !== cleanSimp && (
                  <button
                    type="button"
                    onClick={() => setInspectTrad((t) => !t)}
                    className="px-2 py-0.5 rounded-lg text-[10px] font-black bg-fuchsia-500/20 text-fuchsia-200 border border-fuchsia-400/40 cursor-pointer hover:bg-fuchsia-500/35"
                  >
                    {inspectTrad ? `Đang xem Phồn (${cleanSimp})` : `Xem Phồn (${cleanTrad})`}
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <ToneColoredPinyin
                  pinyin={entry.pinyin}
                  showToneColors
                  className="text-base sm:text-lg font-mono-code font-black"
                />
                <span className="text-[11px] font-mono-code text-slate-400">
                  [{pinyinToToneNumbers(entry.pinyin)}]
                </span>
              </div>

              {entry.viPhonetic && (
                <div className="text-xs text-pink-300 font-bold">
                  🗣️ Đọc bồi Việt: <span className="text-pink-200">"{entry.viPhonetic}"</span>
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer shrink-0"
            title="Đóng (Esc)"
          >
            <X size={16} />
          </button>
        </div>

        {/* Meaning + 3D Icon + Radical */}
        <div className="p-3.5 rounded-2xl bg-slate-950/90 border border-amber-500/30 flex items-center gap-3">
          {(entry.enWord || entry.emoji) && (
            <div className="w-12 h-12 rounded-xl bg-slate-900 border border-white/10 flex items-center justify-center shrink-0">
              <VocabSmartIcon word={entry.enWord || ''} image={entry.emoji} className="w-10 h-10 text-2xl" />
            </div>
          )}
          <div className="min-w-0 space-y-1">
            <div className="text-base font-black text-white">{entry.meaning}</div>
            <div className="flex flex-wrap gap-2 text-[11px] text-slate-300">
              {entry.hanViet && <span className="text-amber-300 font-black">Hán–Việt: {entry.hanViet}</span>}
              {entry.strokes && <span className="text-slate-400">• {entry.strokes} nét</span>}
              {entry.radical && <span className="text-emerald-300 font-semibold">• ✍️ {entry.radical}</span>}
            </div>
          </div>
        </div>

        {/* Character-by-Character Anatomy */}
        {breakdown.length > 0 && (
          <div className="space-y-1.5">
            <div className="text-[10px] font-black uppercase text-cyan-300 tracking-wider">
              🧬 Giải Phẫu Từng Hán Tự ({breakdown.length} chữ)
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {breakdown.map((b, idx) => (
                <button
                  key={`${b.char}-${idx}`}
                  type="button"
                  onClick={() => onSpeak(b.char, true)}
                  className="p-2 rounded-xl bg-slate-950/85 border border-slate-800 hover:border-cyan-400/60 text-center cursor-pointer transition space-y-0.5"
                  title="Bấm để nghe riêng chữ này"
                >
                  <div className={`text-xl font-black ${TONE_COLOR_CLASSES[detectSyllableTone(b.pinyin)] || 'text-white'}`}>
                    {b.char}
                  </div>
                  <div className="text-[11px] font-mono-code font-bold text-cyan-300">{b.pinyin}</div>
                  {b.viPhonetic && (
                    <div className="text-[10px] text-pink-300 font-semibold">"{b.viPhonetic}"</div>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Inline Interactive Hanzi Stroke Writing Practice */}
        <React.Suspense
          fallback={
            <div className="p-3 rounded-2xl bg-slate-950/90 border border-emerald-500/30 text-center text-xs font-bold text-emerald-300">
              ✍️ Đang nạp bảng tập viết Hán tự...
            </div>
          }
        >
          <InlineHanziPracticePanel
            hanziText={activeHanzi}
            onOpenFullStudio={(text, ch) => {
              onClose?.();
              openInChineseWritingStudio(text, ch);
            }}
          />
        </React.Suspense>

        {/* Contextual Example */}
        {entry.exampleZh && (
          <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-white/10 space-y-1 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-black uppercase text-cyan-400 tracking-wider">💬 Câu Ví Dụ Giao Tiếp</span>
              <button
                type="button"
                onClick={() => onSpeak(entry.exampleZh, false)}
                className="px-2 py-0.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/35 text-cyan-200 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
              >
                <Volume2 size={11} /> Đọc cả câu
              </button>
            </div>
            <div className="text-sm font-bold text-white">{entry.exampleZh}</div>
            <div className="text-cyan-300 font-mono-code text-[11px]">{entry.examplePinyin}</div>
            {entry.exampleViPhonetic && (
              <div className="text-[11px] text-pink-300 font-bold">🗣️ {entry.exampleViPhonetic}</div>
            )}
            <div className="text-slate-300 italic">👉 {entry.exampleVi}</div>
          </div>
        )}

        {entry.usageNote && (
          <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-400/30 text-[11px] text-amber-200 leading-relaxed">
            💡 {entry.usageNote}
          </div>
        )}

        {/* Word Family Connections */}
        {wordFamily.length > 0 && (
          <div className="space-y-1.5">
            <div className="text-[10px] font-black uppercase text-purple-300 tracking-wider">
              🔗 Từ Ghép Liên Quan (Mở Rộng Vốn Từ)
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {wordFamily.map(({ entry: rel }) => (
                <button
                  key={rel.id}
                  type="button"
                  onClick={() => {
                    onSpeak(rel.hanziClean || rel.hanzi, false);
                    onSelectEntry?.(rel);
                  }}
                  className="p-2 rounded-xl bg-slate-950/70 hover:bg-slate-800 border border-slate-800 hover:border-purple-400/50 text-left transition cursor-pointer"
                >
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-sm font-black text-white">{rel.hanziClean || rel.hanzi}</span>
                    <span className="text-[10px] font-mono-code text-cyan-300 truncate">{rel.pinyin}</span>
                  </div>
                  <div className="text-[10px] text-slate-400 truncate">{rel.meaning}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Balanced 4-Button Studio Action Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
          <button
            type="button"
            onClick={() => onSpeak(cleanSimp, false)}
            className="py-2.5 px-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer touch-anchor-btn"
          >
            <Volume2 size={14} className="shrink-0" />
            <span>Nghe Chuẩn</span>
          </button>
          <button
            type="button"
            onClick={() => speakChineseDetailed(cleanSimp, entry.meaning, { includeMeaning: true })}
            className="py-2.5 px-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer touch-anchor-btn"
          >
            <Sparkles size={14} className="shrink-0" />
            <span>Tách Chữ</span>
          </button>
          <button
            type="button"
            onClick={() => speakChineseShadowing(cleanSimp)}
            className="py-2.5 px-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer touch-anchor-btn"
          >
            <Headphones size={14} className="shrink-0" />
            <span>Shadow 3x</span>
          </button>
          <button
            type="button"
            onClick={() => onToggleMaster(entry.id)}
            className={`py-2.5 px-2.5 rounded-xl font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer border transition touch-anchor-btn ${
              isMastered
                ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                : 'bg-slate-800 hover:bg-emerald-600 border-slate-600 text-slate-200 hover:text-white'
            }`}
          >
            <CheckCircle2 size={14} className="shrink-0" />
            <span>{isMastered ? 'Đã Thuộc ✓' : 'Thuộc Từ'}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              onClose?.();
              openInChineseWritingStudio(activeHanzi);
            }}
            className="px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500 text-emerald-200 hover:text-slate-950 border border-emerald-400/45 text-[11px] font-black flex items-center gap-1.5 cursor-pointer transition"
          >
            <PenTool size={13} />
            <span>Tập Viết Từng Nét "{activeHanzi}"</span>
          </button>
          <button
            type="button"
            onClick={() => onToggleHard(entry.id)}
            className={`px-3 py-1 rounded-xl text-[11px] font-bold border transition cursor-pointer ${
              isHard
                ? 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                : 'bg-slate-800/80 border-slate-700 text-slate-400 hover:text-amber-200'
            }`}
          >
            {isHard ? '📌 Đang nằm trong Sổ Từ Khó (Bấm để gỡ)' : '📌 Lưu vào Sổ Tay Từ Hay Nhầm'}
          </button>
        </div>
      </div>
    </ViewportModalPortal>
  );
}

// ─── VICTORY / GAMEOVER SUMMARY MODAL ─────────────────────────────────────────

function EndGameModal({
  isGameOver,
  isBlitzTimeout,
  playRuleId,
  score,
  botScore,
  playerScorePairs,
  stars,
  starsAwarded,
  moves,
  pairs,
  timeElapsed,
  hintsUsed,
  maxCombo,
  roundEntries,
  mistakeEntryIds,
  masteredSet,
  onMarkAllMastered,
  onDrillMistakes,
  onInspectWord,
  onSpeakWord,
  onRestart,
  onNewSetup
}) {
  const accuracy = moves > 0 ? Math.min(100, Math.round((pairs / moves) * 100)) : 100;
  const secPerPair = pairs > 0 ? (timeElapsed / pairs).toFixed(1) : '0.0';
  const mistakeEntries = roundEntries.filter((e) => mistakeEntryIds.has(e.id));
  const botWon = playRuleId === 'vs_bot' && botScore > playerScorePairs;

  let title = 'Xuất Sắc! Phá Đảo Rồi!';
  let heroEmoji = '🎉';
  if (isBlitzTimeout) {
    title = 'Hết Giờ Siêu Tốc Blitz!';
    heroEmoji = '⏰';
  } else if (isGameOver) {
    title = 'Hết Mạng Thử Thách!';
    heroEmoji = '💔';
  } else if (botWon) {
    title = 'Gấu Trúc Sư Phụ Thắng Nhẹ!';
    heroEmoji = '🐼';
  } else if (playRuleId === 'vs_bot') {
    title = 'Bé Thắng AI Panda Sư Phụ!';
    heroEmoji = '🏆';
  }

  return (
    <ViewportModalPortal
      zIndexClass="z-[999925]"
      backdropClassName="bg-black/80 backdrop-blur-sm"
    >
      <div className="viewport-modal-panel relative max-w-2xl w-full max-h-[90dvh] overflow-y-auto bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950 border-2 border-yellow-400/60 rounded-3xl shadow-2xl p-5 sm:p-6 flex flex-col items-center gap-4 text-center custom-scrollbar">
        <div className="text-5xl">{heroEmoji}</div>
        <div>
          <h2 className="fluid-heading-2 font-black text-yellow-300 uppercase tracking-wide">{title}</h2>
          {!isGameOver && starsAwarded > 0 && (
            <p className="text-xs font-black text-emerald-300 mt-1">
              ⭐ Đã cộng +{starsAwarded} Sao thưởng vào Hồ Sơ Học Tập Toàn Hệ Thống!
            </p>
          )}
          {playRuleId === 'vs_bot' && (
            <p className="text-xs font-bold text-purple-200 mt-1">
              Tỷ số bàn đấu: Bé <strong className="text-emerald-300">{playerScorePairs}</strong> –{' '}
              <strong className="text-purple-300">{botScore}</strong> 🐼 Panda Sư Phụ
            </p>
          )}
        </div>

        {!isGameOver && (
          <div className="flex gap-2">
            {[1, 2, 3].map((s) => (
              <Star
                key={s}
                size={34}
                fill={s <= stars ? '#f59e0b' : 'transparent'}
                className={s <= stars ? 'text-amber-400 drop-shadow' : 'text-slate-600'}
              />
            ))}
          </div>
        )}

        {/* 6 Balanced KPI Metrics Grid */}
        <div className="grid grid-cols-2 xs:grid-cols-3 sm:grid-cols-6 gap-2 w-full">
          {[
            { label: '🏆 Điểm',     value: score.toLocaleString() },
            { label: '🎯 Chuẩn',    value: `${accuracy}%` },
            { label: '⚡ Nhịp',     value: `${secPerPair}s/cặp` },
            { label: '🔥 Combo Max',value: `×${maxCombo}` },
            { label: '⏱️ Thời Gian',value: formatTime(timeElapsed) },
            { label: '💡 Gợi Ý',    value: `${hintsUsed}` }
          ].map(({ label, value }) => (
            <div key={label} className="bg-slate-900/90 rounded-2xl p-2.5 border border-slate-700/80">
              <div className="text-[10px] text-slate-400 font-bold">{label}</div>
              <div className="text-sm sm:text-base font-black text-white font-mono-code mt-0.5">{value}</div>
            </div>
          ))}
        </div>

        {/* Review Vocabulary & Mistake Breakdown */}
        {roundEntries.length > 0 && (
          <div className="w-full bg-slate-950/85 border border-slate-700/80 rounded-2xl p-3.5 space-y-2.5 text-left">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-black text-cyan-300">
                📚 {roundEntries.length} Từ Vựng Trong Ván (Bấm vào từ để xem Giải Phẫu Chi Tiết)
              </span>
              <div className="flex items-center gap-1.5 flex-wrap">
                {mistakeEntries.length >= 2 && (
                  <button
                    type="button"
                    onClick={() => onDrillMistakes(mistakeEntries)}
                    className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500 text-amber-200 hover:text-slate-950 border border-amber-400/50 text-[10px] font-black cursor-pointer transition"
                  >
                    🎯 Luyện Lại {mistakeEntries.length} Từ Hay Nhầm
                  </button>
                )}
                {!isGameOver && (
                  <button
                    type="button"
                    onClick={onMarkAllMastered}
                    className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500 text-emerald-200 hover:text-slate-950 border border-emerald-400/40 text-[10px] font-black cursor-pointer transition"
                  >
                    ✓ Thuộc Hết
                  </button>
                )}
              </div>
            </div>

            <div className="max-h-48 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-1.5 pr-1 custom-scrollbar">
              {roundEntries.map((item) => {
                const isDone = masteredSet.has(item.id);
                const hadMistake = mistakeEntryIds.has(item.id);
                return (
                  <div
                    key={item.id}
                    onClick={() => onInspectWord(item)}
                    className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl border text-xs cursor-pointer transition hover:border-cyan-400/60 ${
                      hadMistake
                        ? 'bg-amber-950/30 border-amber-500/40'
                        : 'bg-slate-900 border-white/[0.06]'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <ToneColoredHanzi
                        text={item.hanziClean || item.hanzi}
                        entry={item}
                        showToneColors
                        className="font-black text-sm shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-cyan-300 font-mono-code text-[10px] truncate">{item.pinyin}</div>
                        <div className="text-slate-400 text-[10px] truncate">{item.meaning}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {hadMistake && <span className="text-[10px]" title="Từ từng lật nhầm">📌</span>}
                      {isDone && <span className="text-[10px] text-emerald-400 font-black">✓</span>}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSpeakWord(item.hanzi);
                        }}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-cyan-600 text-cyan-300 hover:text-white cursor-pointer"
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

        <div className="grid grid-cols-1 xs:grid-cols-2 gap-3 w-full pt-1">
          <button
            type="button"
            onClick={onRestart}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-700 text-white font-black text-sm hover:scale-[1.02] transition cursor-pointer shadow-lg flex items-center justify-center gap-1.5 touch-anchor-btn"
          >
            <RotateCw size={15} />
            <span>Chơi Lại Ván Này</span>
          </button>
          <button
            type="button"
            onClick={onNewSetup}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-black text-sm hover:scale-[1.02] transition cursor-pointer shadow-lg flex items-center justify-center gap-1.5 touch-anchor-btn"
          >
            <Shuffle size={15} />
            <span>Chọn Chế Độ / Bộ Mới</span>
          </button>
        </div>
      </div>
    </ViewportModalPortal>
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
  const [onlyHardWords, setOnlyHardWords] = useState(false);
  const [gridSize, setGridSize] = useState(GRID_SIZES[1]); // 8 pairs default
  const [cardBack, setCardBack] = useState(CARD_BACKS[0]);
  const [playRule, setPlayRule] = useState(() =>
    realtimeGameService.getState().status === 'connected'
      ? PLAY_RULES.find((r) => r.id === 'online_pvp') || PLAY_RULES[0]
      : PLAY_RULES[0]
  );
  const [onlineConnState, setOnlineConnState] = useState(() => realtimeGameService.getState());
  const [onlineJoinInput, setOnlineJoinInput] = useState('');
  // V15.0 Bidirectional Online Settings Consent Voting (Host <-> Guest)
  const [incomingProposal, setIncomingProposal] = useState(null);
  const [outgoingProposal, setOutgoingProposal] = useState(null);
  const [decisionBanner, setDecisionBanner] = useState(null);
  const decisionBannerTimerRef = useRef(null);
  const outgoingProposalRef = useRef(null);
  useEffect(() => {
    outgoingProposalRef.current = outgoingProposal;
  }, [outgoingProposal]);

  const showInstantDecisionBanner = useCallback((bannerObj) => {
    if (decisionBannerTimerRef.current) clearTimeout(decisionBannerTimerRef.current);
    setDecisionBanner({
      id: `zh_dec_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      ...bannerObj
    });
    decisionBannerTimerRef.current = setTimeout(() => {
      setDecisionBanner(null);
    }, 7000);
  }, []);
  const [showSettings, setShowSettings] = useState(false);
  const [showAudioControls, setShowAudioControls] = useState(false);
  const [showToneLegend, setShowToneLegend] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [instantFlipAudio, setInstantFlipAudio] = useState(true);
  const [showPinyinAssist, setShowPinyinAssist] = useState(true);
  const [showToneColors, setShowToneColors] = useState(true);
  const [showTraditional, setShowTraditional] = useState(false);
  const [peekOnStart, setPeekOnStart] = useState(false);

  // ── Persistent Mastered & Hard Words Notebook ──
  const [masteredIds, setMasteredIds] = useState(() => new Set(getZhMasteredIds()));
  const [hardWordIds, setHardWordIds] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(HARD_WORDS_KEY) || '[]');
      return new Set(Array.isArray(saved) ? saved : []);
    } catch {
      return new Set();
    }
  });
  useEffect(() => {
    return subscribeLearningProgress((snap) => {
      setMasteredIds(new Set(snap.zhMasteredIds || []));
    });
  }, []);

  const persistHardWords = useCallback((nextSet) => {
    setHardWordIds(nextSet);
    try {
      localStorage.setItem(HARD_WORDS_KEY, JSON.stringify([...nextSet]));
    } catch {}
  }, []);

  // ── Game state ──
  const [cards, setCards] = useState([]);
  const [roundEntries, setRoundEntries] = useState([]);
  const [flippedIds, setFlippedIds] = useState([]);
  const [matchedIds, setMatchedIds] = useState(new Set());
  const [botMatchedIds, setBotMatchedIds] = useState(new Set());
  const [mismatchIds, setMismatchIds] = useState(new Set());
  const [mistakeEntryIds, setMistakeEntryIds] = useState(new Set());
  const [moves, setMoves] = useState(0);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [blitzRemaining, setBlitzRemaining] = useState(95);
  const [peekRemainingMs, setPeekRemainingMs] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isWon, setIsWon] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isBlitzTimeout, setIsBlitzTimeout] = useState(false);
  const [starsAwarded, setStarsAwarded] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [hintIds, setHintIds] = useState(new Set());
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [lives, setLives] = useState(5);
  const [currentTurn, setCurrentTurn] = useState('player'); // 'player' | 'bot'
  const [playerPairsCount, setPlayerPairsCount] = useState(0);
  const [botPairsCount, setBotPairsCount] = useState(0);
  const [lastMatchedInfo, setLastMatchedInfo] = useState(null);
  const [inspectEntry, setInspectEntry] = useState(null);

  const [totalGamesPlayed, setTotalGamesPlayed] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [bestComboAllTime, setBestComboAllTime] = useState(0);
  const [dailyCompletedDate, setDailyCompletedDate] = useState('');

  // ── Refs for timers, canvas confetti & AI Bot memory ──
  const canvasRef = useRef(null);
  const timerRef = useRef(null);
  const mismatchTimerRef = useRef(null);
  const matchTimerRef = useRef(null);
  const peekTimerRef = useRef(null);
  const botTimerRef = useRef(null);
  const botFlipTimerRef = useRef(null);
  const hintTimerRef = useRef(null);
  const confettiRafRef = useRef(null);
  const blitzRemainingRef = useRef(blitzRemaining);
  blitzRemainingRef.current = blitzRemaining;
  const botMemoryRef = useRef(new Map()); // cardId -> pairId seen so far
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
      setDailyCompletedDate(saved.dailyCompletedDate || '');
    } catch {}
    return () => {
      clearInterval(timerRef.current);
      clearTimeout(mismatchTimerRef.current);
      clearTimeout(matchTimerRef.current);
      clearInterval(peekTimerRef.current);
      clearTimeout(botTimerRef.current);
      clearTimeout(botFlipTimerRef.current);
      clearTimeout(decisionBannerTimerRef.current);
      clearTimeout(hintTimerRef.current);
      if (confettiRafRef.current) cancelAnimationFrame(confettiRafRef.current);
      stopSpeaking();
    };
  }, []);

  // ── Celebration Confetti Canvas ──
  const triggerConfetti = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const colors = ['#f43f5e', '#f59e0b', '#38bdf8', '#a855f7', '#10b981', '#ec4899'];
    const particles = Array.from({ length: 120 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * -canvas.height * 0.4,
      size: Math.random() * 8 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      speedY: Math.random() * 3.5 + 2.2,
      speedX: (Math.random() - 0.5) * 3,
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.14
    }));
    let frames = 0;
    const render = () => {
      frames += 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.y += p.speedY;
        p.x += p.speedX;
        p.rotation += p.rotSpeed;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
        ctx.restore();
      });
      if (frames < 190) confettiRafRef.current = requestAnimationFrame(render);
      else {
        confettiRafRef.current = null;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };
    if (confettiRafRef.current) cancelAnimationFrame(confettiRafRef.current);
    confettiRafRef.current = requestAnimationFrame(render);
  }, []);

  // ── Filtered Vocab Pool ──
  const vocabPool = useMemo(() => {
    return CHINESE_DICTIONARY_DATABASE.filter((e) => {
      if (hskFilter === 'study_abroad') {
        if (!e.studyAbroadTag) return false;
      } else if (hskFilter !== 'all' && Number(e.hsk) !== Number(hskFilter)) {
        return false;
      }
      if (topicFilter !== 'all' && e.topic !== topicFilter) return false;
      if (onlyUnmastered && masteredIds.has(e.id)) return false;
      if (onlyHardWords && !hardWordIds.has(e.id)) return false;
      if (!e.hanzi || !e.pinyin || !e.meaning) return false;
      if (mode.id === 'icon_hanzi' && !e.has3DIcon) return false;
      if (mode.id === 'trad_simp' && (!e.tradClean || e.tradClean === e.hanziClean)) return false;
      return true;
    });
  }, [hskFilter, topicFilter, onlyUnmastered, onlyHardWords, masteredIds, hardWordIds, mode.id]);

  // ── Zero-Ambiguity Card Deck Builder ──
  const buildDeck = useCallback((modeOverride = null, pairsOverride = null, explicitEntries = null, ruleOverride = null, filterOverrides = null) => {
    const activeMode = modeOverride || mode;
    const activeRule = ruleOverride || playRule;
    const activeHsk = filterOverrides?.hskFilter !== undefined ? filterOverrides.hskFilter : hskFilter;
    const activeTopic = filterOverrides?.topicFilter !== undefined ? filterOverrides.topicFilter : topicFilter;
    const targetPairs = activeRule.id === 'daily' ? 8 : (pairsOverride || gridSize.pairs);

    const sourcePool = Array.isArray(explicitEntries) && explicitEntries.length > 0
      ? explicitEntries
      : activeRule.id === 'daily'
        ? CHINESE_DICTIONARY_DATABASE.filter((e) => e.hanzi && e.pinyin && e.meaning)
        : CHINESE_DICTIONARY_DATABASE.filter((e) => {
            if (activeHsk === 'study_abroad') {
              if (!e.studyAbroadTag) return false;
            } else if (activeHsk !== 'all' && Number(e.hsk) !== Number(activeHsk)) {
              return false;
            }
            if (activeTopic !== 'all' && e.topic !== activeTopic) return false;
            if (onlyUnmastered && masteredIds.has(e.id)) return false;
            if (onlyHardWords && !hardWordIds.has(e.id)) return false;
            if (!e.hanzi || !e.pinyin || !e.meaning) return false;
            if (activeMode.id === 'icon_hanzi' && !e.has3DIcon) return false;
            if (activeMode.id === 'trad_simp' && (!e.tradClean || e.tradClean === e.hanziClean)) return false;
            return true;
          });

    const orderedPool = activeRule.id === 'daily'
      ? seededShuffle(sourcePool, `daily-${getTodayIso()}-${activeMode.id}`)
      : shuffleArray(sourcePool);

    const chosen = [];
    const seenFront = new Set();
    const seenBack = new Set();

    const getSideSignature = (entry, key) => {
      if (key === 'icon') return entry.icon3dUrl || entry.enWord || entry.emoji || entry.id;
      if (key === 'audio') return entry.hanziClean || entry.hanzi || entry.id;
      if (key === 'trad_hv') return `${entry.tradClean || entry.traditional || entry.hanziClean}_${entry.hanViet || ''}`.toLowerCase();
      return String(entry[key] || '').trim().toLowerCase();
    };

    for (const entry of orderedPool) {
      const fVal = getSideSignature(entry, activeMode.frontKey);
      const bVal = getSideSignature(entry, activeMode.backKey);
      if (!fVal || !bVal || seenFront.has(fVal) || seenBack.has(bVal)) continue;
      seenFront.add(fVal);
      seenBack.add(bVal);
      chosen.push(entry);
      if (chosen.length >= targetPairs) break;
    }

    if (chosen.length < Math.min(targetPairs, 4)) {
      addToast?.(
        `⚠️ Chỉ tìm thấy ${chosen.length} cặp hợp lệ không trùng lặp. Hãy nới rộng bộ lọc hoặc tắt "Chỉ từ khó"!`,
        'warning'
      );
      return { deck: [], entries: [], pairsCount: 0 };
    }

    const deck = [];
    chosen.forEach((entry, i) => {
      const pairId = `pair-${i}`;
      const resolveDisplayVal = (key) => {
        if (key === 'icon' || key === 'audio') return null;
        if (key === 'trad_hv') return entry.tradClean || entry.traditional || entry.hanziClean;
        return entry[key];
      };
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
      deck.push({ id: `${pairId}-front`, type: 'front', value: resolveDisplayVal(activeMode.frontKey), ...baseFields });
      deck.push({ id: `${pairId}-back`,  type: 'back',  value: resolveDisplayVal(activeMode.backKey),  ...baseFields });
    });

    const finalDeck = activeRule.id === 'daily'
      ? seededShuffle(deck, `daily-board-${getTodayIso()}-${activeMode.id}`)
      : shuffleArray(deck);

    return { deck: finalDeck, entries: chosen, pairsCount: chosen.length };
  }, [mode, playRule, gridSize.pairs, hskFilter, topicFilter, onlyUnmastered, onlyHardWords, masteredIds, hardWordIds, addToast]);

  // ── Start / Restart Game ──
  const startGame = useCallback((customMode = null, customPairs = null, customEntries = null, customRule = null, filterOverrides = null) => {
    stopSpeaking();
    clearInterval(timerRef.current);
    clearTimeout(mismatchTimerRef.current);
    clearTimeout(matchTimerRef.current);
    clearInterval(peekTimerRef.current);
    clearTimeout(botTimerRef.current);
    clearTimeout(botFlipTimerRef.current);
    clearTimeout(hintTimerRef.current);
    if (confettiRafRef.current) cancelAnimationFrame(confettiRafRef.current);

    const activeMode = customMode || mode;
    const activeRule = customRule || playRule;
    const activeHsk = filterOverrides?.hskFilter !== undefined ? filterOverrides.hskFilter : hskFilter;
    const activeTopic = filterOverrides?.topicFilter !== undefined ? filterOverrides.topicFilter : topicFilter;
    const { deck, entries, pairsCount } = buildDeck(activeMode, customPairs, customEntries, activeRule, filterOverrides);
    if (!deck.length) return;

    playShuffleSound();
    if (customMode) setMode(customMode);
    if (customRule) setPlayRule(customRule);
    if (filterOverrides?.hskFilter !== undefined) setHskFilter(filterOverrides.hskFilter);
    if (filterOverrides?.topicFilter !== undefined) setTopicFilter(filterOverrides.topicFilter);

    if (customEntries && pairsCount > 0) {
      const nearestGrid = GRID_SIZES.find((g) => g.pairs >= pairsCount) || GRID_SIZES[0];
      setGridSize({ ...nearestGrid, pairs: pairsCount });
    } else if (customPairs) {
      const matchedGrid = GRID_SIZES.find((g) => g.pairs === customPairs) || gridSize;
      setGridSize(matchedGrid);
    } else if (activeRule.id === 'daily') {
      setGridSize(GRID_SIZES[1]); // 8 pairs for daily
    }

    const activeGridMeta = GRID_SIZES.find((g) => g.pairs === pairsCount) || gridSize;

    setCards(deck);
    setRoundEntries(entries);
    setMatchedIds(new Set());
    setBotMatchedIds(new Set());
    setMismatchIds(new Set());
    setMistakeEntryIds(new Set());
    botMemoryRef.current = new Map();
    setMoves(0);
    setTimeElapsed(0);
    setBlitzRemaining(activeGridMeta.blitzSec || 95);
    setIsRunning(false);
    setIsWon(false);
    setIsGameOver(false);
    setIsBlitzTimeout(false);
    setStarsAwarded(0);
    setHintsUsed(0);
    setHintIds(new Set());
    setCombo(0);
    setMaxCombo(0);
    setLives(activeRule.maxLives ?? 5);
    setCurrentTurn('player');
    setPlayerPairsCount(0);
    setBotPairsCount(0);
    setLastMatchedInfo(null);
    setInspectEntry(null);

    if (activeRule.id === 'online_pvp' && realtimeGameService.getState().status === 'connected' && realtimeGameService.getState().role === 'host') {
      realtimeGameService.send({
        type: 'ZH_SYNC_DECK',
        deck,
        entries,
        modeId: activeMode.id,
        pairsCount,
        hskFilter: activeHsk,
        topicFilter: activeTopic
      });
    }

    if (peekOnStart) {
      lockRef.current = true;
      setFlippedIds(deck.map((c) => c.id));
      setPeekRemainingMs(2500);
      let left = 2500;
      peekTimerRef.current = setInterval(() => {
        left -= 100;
        if (left <= 0) {
          clearInterval(peekTimerRef.current);
          setPeekRemainingMs(0);
          setFlippedIds([]);
          lockRef.current = false;
          setIsRunning(true);
        } else {
          setPeekRemainingMs(left);
        }
      }, 100);
    } else {
      lockRef.current = false;
      setFlippedIds([]);
      setPeekRemainingMs(0);
      setIsRunning(true);
    }
  }, [mode, playRule, gridSize, hskFilter, topicFilter, buildDeck, peekOnStart]);

  const hasStarted = cards.length > 0;
  const activePairsTarget = roundEntries.length || gridSize.pairs;

  // ── Game Clocks (Normal Elapsed + Blitz Countdown — side effects outside setState updater) ──
  useEffect(() => {
    if (!isRunning || isWon || isGameOver) return undefined;
    timerRef.current = setInterval(() => {
      setTimeElapsed((t) => t + 1);
      if (playRule.id === 'blitz') {
        const next = blitzRemainingRef.current - 1;
        blitzRemainingRef.current = Math.max(0, next);
        setBlitzRemaining(Math.max(0, next));
        if (next > 0 && next <= 10) {
          playTickSound();
        }
        if (next <= 0) {
          clearInterval(timerRef.current);
          setIsRunning(false);
          setIsGameOver(true);
          setIsBlitzTimeout(true);
          playMismatchSound();
        }
      }
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [isRunning, isWon, isGameOver, playRule.id]);

  const speakCardChinese = useCallback((text) => {
    if (!soundEnabled || !text) return;
    const cleanZh = String(text).split('/')[0].trim();
    speakChineseWord(cleanZh, '', {
      zhMode: 'natural',
      delayMs: instantFlipAudio ? 0 : undefined
    });
  }, [soundEnabled, instantFlipAudio]);

  // ── Shared Victory Handler ──
  const finalizeVictory = useCallback((finalMoves, nextMaxCombo) => {
    clearInterval(timerRef.current);
    setIsRunning(false);
    setIsWon(true);
    playVictorySound();
    triggerConfetti();

    const finalTime = timeRef.current;
    const finalScore = calcScore(
      activePairsTarget,
      finalMoves,
      finalTime,
      hintsRef.current,
      nextMaxCombo,
      playRule.mult
    );
    const earnedStarRating = calcStarRating(activePairsTarget, finalMoves, finalTime);
    const todayStr = getTodayIso();
    const isFirstDailyWin = playRule.id === 'daily' && dailyCompletedDate !== todayStr;
    const rewardStars =
      earnedStarRating * 4 +
      (playRule.id === 'blitz' || playRule.id === 'challenge' ? 5 : 2) +
      (nextMaxCombo >= 4 ? 3 : 0) +
      (isFirstDailyWin ? 15 : 0);

    setStarsAwarded(rewardStars);
    awardLearningStars(rewardStars, 'zh_flip_game', `${mode.label} (${playRule.label} • ${activePairsTarget} cặp)`);

    const newBest = Math.max(bestScore, finalScore);
    const newBestCombo = Math.max(bestComboAllTime, nextMaxCombo);
    setBestScore(newBest);
    setBestComboAllTime(newBestCombo);
    if (isFirstDailyWin) setDailyCompletedDate(todayStr);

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
            totalPairsMatched: (Number(prevStats.totalPairsMatched) || 0) + activePairsTarget,
            dailyCompletedDate: isFirstDailyWin ? todayStr : (prevStats.dailyCompletedDate || '')
          })
        );
      } catch {}
      return ng;
    });
  }, [activePairsTarget, playRule.mult, playRule.id, mode.label, bestScore, bestComboAllTime, dailyCompletedDate, triggerConfetti]);

  // ── Handle Card Resolution (Shared by Human & AI Panda Bot) ──
  const resolveFlippedPair = useCallback((id1, id2, actor = 'player') => {
    const c1 = cards.find((c) => c.id === id1);
    const c2 = cards.find((c) => c.id === id2);
    if (!c1 || !c2) {
      lockRef.current = false;
      return;
    }

    // Teach AI bot memory
    botMemoryRef.current.set(c1.id, c1.pairId);
    botMemoryRef.current.set(c2.id, c2.pairId);

    const nextMoves = actor === 'player' ? movesRef.current + 1 : movesRef.current;
    if (actor === 'player') setMoves(nextMoves);

    if (c1.pairId === c2.pairId && c1.type !== c2.type) {
      // ✅ MATCH
      const newMatched = new Set(matchedIds);
      newMatched.add(id1);
      newMatched.add(id2);
      const nextCombo = actor === 'player' ? combo + 1 : 0;
      const nextMaxCombo = Math.max(maxComboRef.current, nextCombo);

      matchTimerRef.current = setTimeout(() => {
        playMatchSound();
        if (actor === 'player' && nextCombo >= 2) {
          playComboSound(nextCombo);
        }
        setMatchedIds(newMatched);
        if (actor === 'bot' || actor === 'peer') {
          setBotMatchedIds((prev) => {
            const n = new Set(prev);
            n.add(id1);
            n.add(id2);
            return n;
          });
          setBotPairsCount((p) => p + 1);
        } else {
          setPlayerPairsCount((p) => p + 1);
        }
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
        speakCardChinese(c1.hanzi);

        if (newMatched.size === cards.length) {
          finalizeVictory(nextMoves, nextMaxCombo);
        }
      }, 380);
    } else {
      // ❌ MISMATCH
      setMismatchIds(new Set([id1, id2]));
      if (actor === 'player') {
        setCombo(0);
        // Record entries as tricky/mistaken for Smart Drill & Hard-Words notebook
        const nextMistakes = new Set(mistakeEntryIds);
        if (c1.entry?.id) nextMistakes.add(c1.entry.id);
        if (c2.entry?.id) nextMistakes.add(c2.entry.id);
        setMistakeEntryIds(nextMistakes);

        const updatedHard = new Set(hardWordIds);
        if (c1.entry?.id) updatedHard.add(c1.entry.id);
        persistHardWords(updatedHard);
      }
      playMismatchSound();

      const nextLives = playRule.maxLives && actor === 'player' ? Math.max(0, lives - 1) : lives;
      if (playRule.maxLives && actor === 'player') {
        setLives(nextLives);
      }

      mismatchTimerRef.current = setTimeout(() => {
        setFlippedIds([]);
        setMismatchIds(new Set());
        lockRef.current = false;

        if (playRule.maxLives && actor === 'player' && nextLives <= 0) {
          clearInterval(timerRef.current);
          setIsRunning(false);
          setIsGameOver(true);
          return;
        }
        if (playRule.id === 'vs_bot') {
          setCurrentTurn(actor === 'player' ? 'bot' : 'player');
        } else if (playRule.id === 'online_pvp') {
          const nextTurn = actor === 'player' ? 'peer' : 'player';
          setCurrentTurn(nextTurn);
          const liveRole = realtimeGameService.getState().role || onlineConnState.role;
          const isLocalActor =
            (liveRole === 'host' && actor === 'player') ||
            (liveRole === 'guest' && actor === 'peer');
          if (isLocalActor && realtimeGameService.getState().status === 'connected') {
            realtimeGameService.send({ type: 'ZH_TURN_SYNC', nextTurn });
          }
        }
      }, 880);
    }
  }, [
    cards, matchedIds, combo, lives, playRule.maxLives, playRule.id,
    mistakeEntryIds, hardWordIds, persistHardWords, speakCardChinese, finalizeVictory
  ]);

  // ── AI Bot Automated Turn (VS_BOT Rule) ──
  useEffect(() => {
    if (playRule.id !== 'vs_bot' || currentTurn !== 'bot' || isWon || isGameOver || !hasStarted) {
      return undefined;
    }
    const unmatched = cards.filter((c) => !matchedIds.has(c.id));
    if (unmatched.length < 2) return undefined;

    lockRef.current = true;
    botTimerRef.current = setTimeout(() => {
      let pick1 = null;
      let pick2 = null;
      if (Math.random() < 0.75) {
        const byPair = new Map();
        for (const c of unmatched) {
          if (!botMemoryRef.current.has(c.id)) continue;
          const arr = byPair.get(c.pairId) || [];
          arr.push(c);
          byPair.set(c.pairId, arr);
        }
        for (const pairList of byPair.values()) {
          if (pairList.length >= 2) {
            pick1 = pairList[0];
            pick2 = pairList[1];
            break;
          }
        }
      }

      if (!pick1 || !pick2) {
        const shuffled = shuffleArray(unmatched);
        pick1 = shuffled[0];
        const knownPartner = Math.random() < 0.72
          ? unmatched.find((c) => c.id !== pick1.id && c.pairId === pick1.pairId && botMemoryRef.current.has(c.id))
          : null;
        pick2 = knownPartner || shuffled[1];
      }

      playCardFlip();
      setFlippedIds([pick1.id]);
      botFlipTimerRef.current = setTimeout(() => {
        playCardFlip();
        setFlippedIds([pick1.id, pick2.id]);
        resolveFlippedPair(pick1.id, pick2.id, 'bot');
      }, 420);
    }, 620);

    return () => {
      clearTimeout(botTimerRef.current);
      clearTimeout(botFlipTimerRef.current);
    };
  }, [playRule.id, currentTurn, isWon, isGameOver, hasStarted, cards, matchedIds, resolveFlippedPair]);

  // ── Handle Human Card Click (and Remote Online PvP Flips) ──
  const handleCardClick = useCallback((cardId, isRemoteFlip = false) => {
    if (lockRef.current || isWon || isGameOver) return;
    if (playRule.id === 'vs_bot' && currentTurn === 'bot') return;
    const liveRole = realtimeGameService.getState().role || onlineConnState.role;
    const liveStatus = realtimeGameService.getState().status || onlineConnState.status;
    if (playRule.id === 'online_pvp' && !isRemoteFlip) {
      if (liveStatus !== 'connected') {
        addToast?.('⚠️ Hãy kết nối phòng 2 máy trước khi lật thẻ!', 'warning');
        return;
      }
      const isMyTurn =
        (liveRole === 'host' && currentTurn === 'player') ||
        (liveRole === 'guest' && currentTurn === 'peer');
      if (!isMyTurn) {
        addToast?.('⏳ Đợi bạn ở máy kia lật xong lượt này nhé!', 'info');
        return;
      }
    }
    if (matchedIds.has(cardId)) return;
    if (flippedIds.length >= 2 || flippedIds.includes(cardId)) return;

    if (!isRunning) setIsRunning(true);
    playCardFlip();

    if (playRule.id === 'online_pvp' && !isRemoteFlip) {
      realtimeGameService.send({ type: 'ZH_CARD_FLIP', cardId });
    }

    const card = cards.find((c) => c.id === cardId);
    const newFlipped = [...flippedIds, cardId];
    setFlippedIds(newFlipped);

    if (card) {
      botMemoryRef.current.set(card.id, card.pairId);
      const cardModeKey = card.type === 'front' ? mode.frontKey : mode.backKey;
      if (cardModeKey === 'hanzi' || cardModeKey === 'pinyin' || cardModeKey === 'audio') {
        speakCardChinese(card.hanzi);
      }
    }

    if (newFlipped.length === 2) {
      lockRef.current = true;
      const actor = isRemoteFlip
        ? (liveRole === 'host' ? 'peer' : 'player')
        : (liveRole === 'guest' && playRule.id === 'online_pvp' ? 'peer' : 'player');
      resolveFlippedPair(newFlipped[0], newFlipped[1], actor);
    }
  }, [
    isWon, isGameOver, playRule.id, currentTurn, onlineConnState.status, onlineConnState.role,
    matchedIds, flippedIds, isRunning, cards, mode.frontKey, mode.backKey,
    speakCardChinese, resolveFlippedPair, addToast
  ]);

  const zhHandleCardClickRef = useRef(handleCardClick);
  const currentTurnRef = useRef(currentTurn);
  currentTurnRef.current = currentTurn;
  useEffect(() => {
    zhHandleCardClickRef.current = handleCardClick;
  }, [handleCardClick]);

  // ── V15.0 Chinese Online Bidirectional Consensus Helpers ──
  const getZhHskLabel = useCallback((val) => {
    const found = HSK_FILTER_OPTIONS.find((o) => String(o.id) === String(val));
    return found ? found.label : String(val);
  }, []);

  const getZhTopicLabel = useCallback((val) => {
    if (!val || val === 'all') return '🌐 Tất Cả Chủ Đề';
    return val;
  }, []);

  const getZhModeLabel = useCallback((modeId) => {
    const found = GAME_MODES.find((m) => m.id === modeId);
    return found ? found.label : modeId;
  }, []);

  const getZhGridLabel = useCallback((pairs) => {
    const found = GRID_SIZES.find((g) => g.pairs === Number(pairs));
    return found ? `${found.label} (${found.tier})` : `${pairs} cặp`;
  }, []);

  const applyApprovedZhConfig = useCallback((cfg = {}) => {
    if (!cfg || typeof cfg !== 'object') return;
    const nextMode = cfg.modeId ? (GAME_MODES.find((m) => m.id === cfg.modeId) || mode) : mode;
    const nextPairs = cfg.pairs || gridSize.pairs;
    const nextHsk = cfg.hskFilter !== undefined ? cfg.hskFilter : hskFilter;
    const nextTopic = cfg.topicFilter !== undefined ? cfg.topicFilter : topicFilter;
    setShowSettings(false);
    startGame(nextMode, nextPairs, null, playRule, { hskFilter: nextHsk, topicFilter: nextTopic });
  }, [mode, gridSize.pairs, hskFilter, topicFilter, playRule, startGame]);

  const requestZhOnlineSettingChange = useCallback((nextConfig, summaryLabel, detailRows = [], localFallbackFn = null) => {
    const isOnlineLive = playRule.id === 'online_pvp' && onlineConnState.status === 'connected';
    if (!isOnlineLive) {
      if (localFallbackFn) localFallbackFn();
      else applyApprovedZhConfig(nextConfig);
      return;
    }

    if (outgoingProposalRef.current) {
      realtimeGameService.sendSettingsChangeCancel({
        proposalId: outgoingProposalRef.current.id,
        gameType: 'zh_flip',
        reason: 'replaced'
      });
    }

    const sent = realtimeGameService.sendSettingsChangeProposal({
      gameType: 'zh_flip',
      summaryLabel,
      detailRows,
      nextConfig,
      proposerName: onlineConnState.myInfo?.name || 'Người chơi',
      proposerAvatar: onlineConnState.myInfo?.avatar || '🐼',
      proposerRole: onlineConnState.role || 'guest',
      expiresInSec: 20
    });
    setOutgoingProposal(sent);
    setDecisionBanner(null);
    addToast?.(
      `📨 Đã gửi đề xuất "${summaryLabel}" tới ${onlineConnState.opponentInfo?.name || 'Đối thủ'} — đang chờ đồng ý!`,
      'info'
    );
  }, [playRule.id, onlineConnState, applyApprovedZhConfig, addToast]);

  const handleAcceptZhProposal = useCallback((proposal) => {
    if (!proposal) return;
    setIncomingProposal(null);
    const resp = realtimeGameService.sendSettingsChangeResponse({
      proposalId: proposal.id,
      gameType: 'zh_flip',
      accepted: true,
      nextConfig: proposal.nextConfig,
      detailRows: proposal.detailRows,
      summaryLabel: proposal.summaryLabel,
      proposedAt: proposal.proposedAt
    });

    showInstantDecisionBanner({
      status: 'accepted',
      elapsedMs: resp.elapsedMs,
      title: `✅ Bạn ĐÃ ĐỒNG Ý đổi ${proposal.summaryLabel} cùng ${proposal.proposerName}!`,
      subtitle: onlineConnState.role === 'host'
        ? 'Bạn là Chủ phòng — đang tạo và đồng bộ ngay bộ thẻ Tiếng Trung mới cho cả 2 máy!'
        : 'Đang nhận bộ thẻ Tiếng Trung mới đồng bộ ngay lập tức từ Chủ phòng...',
      detailRows: proposal.detailRows
    });

    if (onlineConnState.role === 'host') {
      applyApprovedZhConfig(proposal.nextConfig);
    }
  }, [onlineConnState.role, applyApprovedZhConfig, showInstantDecisionBanner]);

  const handleDeclineZhProposal = useCallback((proposal, reason = 'Giữ nguyên cài đặt hiện tại') => {
    if (!proposal) return;
    setIncomingProposal(null);
    const resp = realtimeGameService.sendSettingsChangeResponse({
      proposalId: proposal.id,
      gameType: 'zh_flip',
      accepted: false,
      reason,
      nextConfig: proposal.nextConfig,
      detailRows: proposal.detailRows,
      summaryLabel: proposal.summaryLabel,
      proposedAt: proposal.proposedAt
    });

    showInstantDecisionBanner({
      status: 'declined',
      elapsedMs: resp.elapsedMs,
      title: `❌ Bạn đã KHÔNG ĐỒNG Ý đề xuất của ${proposal.proposerName}`,
      subtitle: `Lý do gửi ngay tới đối thủ: "${reason}" • Ván đấu hiện tại tiếp tục bình thường.`,
      detailRows: proposal.detailRows
    });
  }, [showInstantDecisionBanner]);

  const handleCancelZhOutgoing = useCallback((reason = 'cancelled') => {
    const active = outgoingProposalRef.current;
    if (!active) return;
    setOutgoingProposal(null);
    realtimeGameService.sendSettingsChangeCancel({
      proposalId: active.id,
      gameType: 'zh_flip',
      reason
    });
    showInstantDecisionBanner({
      status: 'cancelled',
      elapsedMs: Date.now() - (active.proposedAt || Date.now()),
      title: reason === 'timeout'
        ? `⏰ Hết 20 giây chờ ${onlineConnState.opponentInfo?.name || 'Đối thủ'} phản hồi`
        : '🚫 Đã hủy đề xuất thay đổi cài đặt',
      subtitle: 'Cài đặt ván đấu hiện tại vẫn được giữ nguyên.',
      detailRows: active.detailRows
    });
  }, [onlineConnState.opponentInfo?.name, showInstantDecisionBanner]);

  // ── Online PvP Status & Message Listeners (Chinese Flip Card 2 Players) ──
  const zhInitialSyncedRef = useRef(false);
  useEffect(() => {
    const unsubStatus = realtimeGameService.onStatusChange((st) => {
      setOnlineConnState(st);
      if (st.isNewConnection && st.status === 'connected' && st.role === 'host' && playRule.id === 'online_pvp' && cards.length > 0 && !zhInitialSyncedRef.current) {
        zhInitialSyncedRef.current = true;
        realtimeGameService.send({
          type: 'ZH_SYNC_DECK',
          deck: cards,
          entries: roundEntries,
          modeId: mode.id,
          pairsCount: cards.length / 2,
          hskFilter,
          topicFilter
        });
      }
    });

    const unsubMsg = realtimeGameService.onMessage((msg) => {
      if (!msg || !msg.type) return;
      if (msg.type === 'ZH_SYNC_DECK' && Array.isArray(msg.deck)) {
        const onlineRule = PLAY_RULES.find((r) => r.id === 'online_pvp');
        if (onlineRule) setPlayRule(onlineRule);
        if (msg.modeId) {
          const foundMode = GAME_MODES.find((m) => m.id === msg.modeId);
          if (foundMode) setMode(foundMode);
        }
        if (msg.hskFilter !== undefined) setHskFilter(msg.hskFilter);
        if (msg.topicFilter !== undefined) setTopicFilter(msg.topicFilter);
        if (msg.pairsCount) {
          const matchedGrid = GRID_SIZES.find((g) => g.pairs === Number(msg.pairsCount));
          if (matchedGrid) setGridSize(matchedGrid);
        }
        setCards(msg.deck);
        if (Array.isArray(msg.entries)) setRoundEntries(msg.entries);
        setMatchedIds(new Set());
        setBotMatchedIds(new Set());
        setMismatchIds(new Set());
        setFlippedIds([]);
        setMoves(0);
        setCombo(0);
        setMaxCombo(0);
        setPlayerPairsCount(0);
        setBotPairsCount(0);
        setCurrentTurn('player');
        setIsWon(false);
        setIsGameOver(false);
        setShowSettings(false);
        lockRef.current = false;
        addToast?.('🀄 Bàn Lật Thẻ Tiếng Trung 2 Máy đã đồng bộ!', 'success');
      } else if (msg.type === 'ZH_CARD_FLIP' && msg.cardId) {
        zhHandleCardClickRef.current?.(msg.cardId, true);
      } else if (msg.type === 'ZH_TURN_SYNC' && msg.nextTurn) {
        if (currentTurnRef.current === msg.nextTurn) return;
        clearTimeout(mismatchTimerRef.current);
        setFlippedIds([]);
        setMismatchIds(new Set());
        lockRef.current = false;
        setCurrentTurn(msg.nextTurn);
      } else if (msg.type === 'SETTINGS_CHANGE_PROPOSAL' && msg.proposal?.gameType === 'zh_flip') {
        setIncomingProposal({ ...msg.proposal, receivedAt: Date.now() });
        addToast?.(
          `🔔 ${msg.proposal.proposerName || 'Đối thủ'} đề xuất đổi ${msg.proposal.summaryLabel || 'cài đặt'}! Chọn Đồng Ý hoặc Không Đồng Ý ngay.`,
          'info'
        );
      } else if (msg.type === 'SETTINGS_CHANGE_RESPONSE' && msg.response?.gameType === 'zh_flip') {
        const resp = msg.response;
        if (!outgoingProposalRef.current || outgoingProposalRef.current.id === resp.proposalId) {
          setOutgoingProposal(null);
        }
        if (resp.accepted) {
          showInstantDecisionBanner({
            status: 'accepted',
            elapsedMs: resp.elapsedMs,
            title: `✅ ${resp.responderName || 'Đối thủ'} ĐÃ ĐỒNG Ý đổi ${resp.summaryLabel || 'cài đặt'}!`,
            subtitle: onlineConnState.role === 'host'
              ? 'Đang tạo và đồng bộ ngay bàn thẻ Tiếng Trung mới cho cả 2 máy!'
              : 'Chủ phòng đã đồng ý — bàn thẻ mới đang được đồng bộ ngay lập tức!',
            detailRows: resp.detailRows || []
          });
          addToast?.(`✅ ${resp.responderName || 'Đối thủ'} ĐÃ ĐỒNG Ý! Đang mở bàn mới...`, 'success');
          if (onlineConnState.role === 'host' && resp.nextConfig) {
            applyApprovedZhConfig(resp.nextConfig);
          }
        } else {
          showInstantDecisionBanner({
            status: 'declined',
            elapsedMs: resp.elapsedMs,
            title: `❌ ${resp.responderName || 'Đối thủ'} KHÔNG ĐỒNG Ý đổi ${resp.summaryLabel || 'cài đặt'}!`,
            subtitle: `Lý do: "${resp.reason || 'Giữ nguyên cài đặt hiện tại'}" • Ván đấu hiện tại vẫn tiếp tục.`,
            detailRows: resp.detailRows || []
          });
          addToast?.(
            `❌ ${resp.responderName || 'Đối thủ'} không đồng ý: "${resp.reason || 'Giữ nguyên cài đặt hiện tại'}"`,
            'warning'
          );
        }
      } else if (msg.type === 'SETTINGS_CHANGE_CANCEL' && msg.gameType === 'zh_flip') {
        setIncomingProposal((prev) => (prev && prev.id === msg.proposalId ? null : prev));
        if (msg.reason !== 'replaced') {
          showInstantDecisionBanner({
            status: 'cancelled',
            elapsedMs: 0,
            title: msg.reason === 'timeout'
              ? `⏰ Đề xuất của ${msg.senderName || 'Đối thủ'} đã hết hạn`
              : `🚫 ${msg.senderName || 'Đối thủ'} đã hủy đề xuất thay đổi`,
            subtitle: 'Cài đặt ván đấu hiện tại vẫn được giữ nguyên.'
          });
        }
      }
    });

    return () => {
      unsubStatus();
      unsubMsg();
    };
  }, [playRule.id, onlineConnState.role, cards, roundEntries, mode.id, hskFilter, topicFilter, applyApprovedZhConfig, showInstantDecisionBanner, addToast]);

  // ── Hint ──
  const handleHint = useCallback(() => {
    if (hintIds.size > 0 || isWon || isGameOver || lockRef.current) return;
    const unmatched = cards.filter((c) => !matchedIds.has(c.id) && !flippedIds.includes(c.id));
    if (unmatched.length < 2) return;
    const front = unmatched.find((c) => c.type === 'front');
    if (!front) return;
    const back = unmatched.find((c) => c.pairId === front.pairId && c.type === 'back');
    if (!back) return;
    playHintSound();
    setHintIds(new Set([front.id, back.id]));
    setHintsUsed((h) => h + 1);
    if (hintTimerRef.current) clearTimeout(hintTimerRef.current);
    hintTimerRef.current = setTimeout(() => {
      hintTimerRef.current = null;
      setHintIds(new Set());
    }, 1700);
  }, [cards, matchedIds, flippedIds, hintIds.size, isWon, isGameOver]);

  // ── Keyboard Shortcuts (1-9 Flip, H Hint, R Restart, P Speak Last, Esc Close) ──
  useEffect(() => {
    const onKeyDown = (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
      if (e.key === 'Escape' && inspectEntry) {
        setInspectEntry(null);
        return;
      }
      if (!hasStarted || isWon || isGameOver || inspectEntry) return;

      if (e.key === 'h' || e.key === 'H') {
        e.preventDefault();
        handleHint();
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        startGame();
      } else if ((e.key === 'p' || e.key === 'P') && lastMatchedInfo) {
        e.preventDefault();
        speakCardChinese(lastMatchedInfo.hanzi);
      } else if (/^[1-9]$/.test(e.key)) {
        const idx = Number(e.key) - 1;
        const target = cards[idx];
        if (target) handleCardClick(target.id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hasStarted, isWon, isGameOver, inspectEntry, cards, lastMatchedInfo, handleHint, startGame, speakCardChinese, handleCardClick]);

  const handleToggleMasteredEntry = useCallback((entryId) => {
    const res = toggleZhMasteredId(entryId, true);
    setMasteredIds(new Set(res.ids));
    if (res.mastered) {
      addToast?.(`⭐ Đã thuộc từ mới (+${res.starsAdded} Sao)! Đồng bộ sang Từ Điển Trung.`, 'success');
    }
  }, [addToast]);

  const handleToggleHardWord = useCallback((entryId) => {
    const next = new Set(hardWordIds);
    const added = !next.has(entryId);
    if (added) next.add(entryId);
    else next.delete(entryId);
    persistHardWords(next);
    addToast?.(added ? '📌 Đã lưu vào Sổ Tay Từ Hay Nhầm!' : '✅ Đã gỡ khỏi Sổ Tay Từ Hay Nhầm.', 'info');
  }, [hardWordIds, persistHardWords, addToast]);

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

  const handleDrillMistakes = useCallback((mistakesList) => {
    if (!mistakesList || mistakesList.length < 2) return;
    const filler = shuffleArray(CHINESE_DICTIONARY_DATABASE.filter((e) => !mistakesList.some((m) => m.id === e.id))).slice(0, Math.max(0, 6 - mistakesList.length));
    const combined = [...mistakesList, ...filler].slice(0, 12);
    startGame(mode, combined.length, combined, PLAY_RULES[0]);
    addToast?.(`🎯 Bắt đầu ván ôn tập ${mistakesList.length} từ hay nhầm!`, 'info');
  }, [mode, startGame, addToast]);

  const score = calcScore(activePairsTarget, moves, timeElapsed, hintsUsed, maxCombo, playRule.mult);
  const stars = calcStarRating(activePairsTarget, moves, timeElapsed);
  const pairsMatched = matchedIds.size / 2;
  const gridCols = getGridColsClass(activePairsTarget);
  const dailyAlreadyWonToday = dailyCompletedDate === getTodayIso();

  return (
    <div className="cq-container w-full max-w-7xl mx-auto pb-16 flex flex-col gap-4 animate-fadeIn">
      {/* Victory Fireworks Overlay (Portaled directly to document.body) */}
      <ViewportFixedPortal>
        <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-[999935] w-full h-full" />
      </ViewportFixedPortal>

      {/* ── HERO HEADER BAR ── */}
      <div className="glass-panel rounded-3xl p-3.5 sm:p-5 border border-rose-500/30 bg-gradient-to-r from-slate-950 via-rose-950/35 to-slate-950 shadow-xl">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-3.5 text-center lg:text-left">
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex h-12 w-12 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-tr from-rose-500 via-amber-500 to-cyan-500 text-2xl sm:text-3xl shadow-lg border border-white/40">
              <span>🎴</span>
              <span className="absolute -bottom-1 -right-1 px-1.5 py-0.2 rounded-md bg-slate-950 border border-amber-400/60 text-[9px] font-black text-amber-300">
                V9.0
              </span>
            </div>
            <div>
              <h1 className="fluid-heading-2 font-black text-white flex items-center justify-center lg:justify-start gap-2 tracking-tight font-heading flex-wrap">
                <span className="bg-gradient-to-r from-rose-300 via-amber-200 to-cyan-300 bg-clip-text text-transparent">
                  Siêu Đấu Trường Lật Thẻ Tiếng Trung
                </span>
              </h1>
              <p className="text-xs text-slate-300 mt-0.5">
                {CHINESE_DICT_STATS.totalEntries.toLocaleString()} từ HSK 1–6 &amp; 3.0 ·{' '}
                <strong className="text-cyan-300">{vocabPool.length.toLocaleString()}</strong> từ hợp bộ lọc · Đã thuộc{' '}
                <strong className="text-emerald-300">{masteredIds.size}</strong> · Từ khó{' '}
                <strong className="text-amber-300">{hardWordIds.size}</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center justify-center gap-2 flex-wrap">
            <div className="flex items-center gap-1.5 bg-slate-900/90 rounded-xl px-3 py-1.5 border border-amber-500/35 touch-anchor-btn" title="Điểm kỷ lục cá nhân">
              <Trophy size={14} className="text-amber-400 shrink-0" />
              <span className="text-xs text-amber-300 font-black font-mono-code whitespace-nowrap">{bestScore.toLocaleString()}</span>
            </div>

            <button
              type="button"
              onClick={() => setShowToneLegend((l) => !l)}
              className={`flex items-center gap-1.5 border rounded-xl px-3 py-1.5 text-xs font-bold transition cursor-pointer whitespace-nowrap touch-anchor-btn ${
                showToneLegend
                  ? 'bg-cyan-600/30 border-cyan-400 text-cyan-200'
                  : 'bg-slate-900/90 hover:bg-slate-800 border-slate-700 text-slate-300'
              }`}
              title="Xem bảng quy tắc màu 4 thanh điệu + thanh nhẹ"
            >
              <span>🎨</span>
              <span>Thanh Điệu</span>
            </button>

            <button
              type="button"
              onClick={() => setShowAudioControls((a) => !a)}
              className={`flex items-center gap-1.5 border rounded-xl px-3 py-1.5 text-xs font-bold transition cursor-pointer whitespace-nowrap touch-anchor-btn ${
                showAudioControls
                  ? 'bg-indigo-600/30 border-indigo-400 text-indigo-200'
                  : 'bg-slate-900/90 hover:bg-slate-800 border-slate-700 text-slate-300'
              }`}
            >
              <Sliders size={14} className="shrink-0" />
              <span>Âm Thanh</span>
            </button>

            <button
              type="button"
              onClick={() => setShowSettings((s) => !s)}
              className={`flex items-center gap-1.5 border rounded-xl px-3 py-1.5 text-xs font-bold transition cursor-pointer whitespace-nowrap touch-anchor-btn ${
                showSettings
                  ? 'bg-rose-600/30 border-rose-400 text-rose-200'
                  : 'bg-slate-900/90 hover:bg-slate-800 border-slate-700 text-slate-300'
              }`}
            >
              <Settings size={14} className="shrink-0" />
              <span>Cài Đặt Ván</span>
              {showSettings ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
            </button>
          </div>
        </div>

        {/* Collapsible Tone Color Legend */}
        {showToneLegend && (
          <div className="mt-3 pt-3 border-t border-white/10 space-y-2 animate-fadeIn">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-slate-300">
              <span>🎨 Mẹo Thị Giác: Màu trên Chữ Hán &amp; Pinyin tương ứng từng Thanh Điệu:</span>
              <span className="text-slate-400 text-[10px]">Giấy luyện thư pháp 米字格 giúp định vị bố cục chữ</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
              {TONE_LEGEND.map((item, idx) => (
                <div
                  key={item.tone}
                  className={`px-2.5 py-1.5 rounded-xl border text-center text-xs font-black ${
                    idx === TONE_LEGEND.length - 1 ? 'col-span-2 sm:col-span-1' : ''
                  } ${item.cls}`}
                >
                  {item.label}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ── COLLAPSIBLE AUDIO CONTROL BAR ── */}
      {showAudioControls && (
        <div className="rounded-2xl bg-slate-950/90 border border-indigo-400/40 p-3.5 space-y-2.5 animate-fadeIn">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
            <span className="text-xs font-black text-indigo-200">🎙️ Điều Khiển Giọng Bắc Kinh / Đài Loan (Đồng bộ toàn hệ thống)</span>
            <label className="flex items-center gap-2 text-xs font-bold text-emerald-300 cursor-pointer">
              <input
                type="checkbox"
                checked={instantFlipAudio}
                onChange={(e) => setInstantFlipAudio(e.target.checked)}
                className="accent-emerald-400"
              />
              <span>⚡ Đọc tức thì 0ms khi lật thẻ</span>
            </label>
          </div>
          <GlobalSpeechControlBar langMode="zh" variant="compact" />
        </div>
      )}

      {/* ── V15.0 ONLINE BIDIRECTIONAL SETTINGS CONSENT MODAL & INSTANT RESULT BANNER ── */}
      <OnlineSettingsConsentModal
        incomingProposal={incomingProposal}
        outgoingProposal={outgoingProposal}
        decisionBanner={decisionBanner}
        opponentName={onlineConnState.opponentInfo?.name || 'Đối thủ'}
        onAcceptProposal={handleAcceptZhProposal}
        onDeclineProposal={handleDeclineZhProposal}
        onCancelOutgoing={handleCancelZhOutgoing}
        onDismissBanner={() => setDecisionBanner(null)}
      />

      {/* ── SETTINGS STUDIO PANEL ── */}
      {showSettings && (
        <div className="bg-slate-900/95 border border-slate-700/80 rounded-3xl p-4 sm:p-5 flex flex-col gap-5 shadow-2xl animate-fadeIn">
          {/* 1. 6 Game Modes (Symmetric 2x3 / 3x2) */}
          <div className="space-y-2">
            <div className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
              <Layers size={13} className="text-rose-400" />
              <span>1. Chọn 1 Trong 6 Chế Độ Ghép Chuyên Nghiệp</span>
            </div>
            <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-3 gap-2">
              {GAME_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    if (m.id === mode.id) return;
                    requestZhOnlineSettingChange(
                      { modeId: m.id },
                      `Chế độ ghép: ${m.label}`,
                      [{ icon: '🀄', fieldLabel: 'Chế độ ghép thẻ', fromValue: getZhModeLabel(mode.id), toValue: m.label }],
                      () => setMode(m)
                    );
                  }}
                  className={`py-2.5 px-3 rounded-2xl text-xs font-bold border transition cursor-pointer text-left touch-anchor-btn ${
                    mode.id === m.id
                      ? `bg-gradient-to-r ${m.color} text-white border-white/40 shadow-lg`
                      : 'bg-slate-800/75 border-slate-700 text-slate-300 hover:text-white'
                  }`}
                >
                  <div className="font-black text-xs sm:text-sm">{m.label}</div>
                  <div className="text-[10.5px] opacity-85 mt-0.5">{m.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* 2. HSK 1-6 & CSC Filter (8 Options -> 2x4 Mobile, 4x2 Tablet/Laptop, 8x1 Wide Desktop) */}
          <div className="space-y-2.5">
            <div className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
              <BookOpen size={13} className="text-cyan-400" />
              <span>2. Nguồn Từ Vựng HSK 1–6 &amp; Chủ Đề</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-1.5">
              {HSK_FILTER_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    if (String(opt.id) === String(hskFilter)) return;
                    requestZhOnlineSettingChange(
                      { hskFilter: opt.id },
                      `Nguồn từ: ${opt.label}`,
                      [{ icon: '🏮', fieldLabel: 'Cấp độ HSK', fromValue: getZhHskLabel(hskFilter), toValue: opt.label }],
                      () => setHskFilter(opt.id)
                    );
                  }}
                  className={`px-2 py-2 rounded-xl text-[11px] font-black border transition cursor-pointer text-center whitespace-nowrap truncate touch-anchor-btn ${
                    String(hskFilter) === String(opt.id)
                      ? `bg-gradient-to-r ${opt.color} text-white border-white/40 shadow`
                      : 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center pt-1">
              <div className="md:col-span-6">
                <select
                  value={topicFilter}
                  onChange={(e) => {
                    const nextTopic = e.target.value;
                    if (nextTopic === topicFilter) return;
                    requestZhOnlineSettingChange(
                      { topicFilter: nextTopic },
                      `Chủ đề: ${getZhTopicLabel(nextTopic)}`,
                      [{ icon: '🗂️', fieldLabel: 'Chủ đề Tiếng Trung', fromValue: getZhTopicLabel(topicFilter), toValue: getZhTopicLabel(nextTopic) }],
                      () => setTopicFilter(nextTopic)
                    );
                  }}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs font-bold text-white outline-none focus:border-cyan-400"
                >
                  <option value="all">🌐 Tất Cả Chủ Đề ({CHINESE_TOPICS.length} chủ đề)</option>
                  {CHINESE_TOPICS.map((t) => (
                    <option key={t.topic} value={t.topic}>
                      {t.topic} ({t.count} từ)
                    </option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-6 grid grid-cols-2 gap-2">
                <label className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs font-bold text-emerald-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={onlyUnmastered}
                    onChange={(e) => setOnlyUnmastered(e.target.checked)}
                    className="accent-emerald-400"
                  />
                  <span className="truncate">Chỉ từ chưa thuộc</span>
                </label>
                <label className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs font-bold text-amber-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={onlyHardWords}
                    onChange={(e) => setOnlyHardWords(e.target.checked)}
                    className="accent-amber-400"
                  />
                  <span className="truncate">Từ hay nhầm ({hardWordIds.size})</span>
                </label>
              </div>
            </div>
          </div>

          {/* 3. Play Rule (6 rules -> 2x3 / 3x2 / 6x1) & Grid Size (6 sizes) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                <Bot size={13} className="text-amber-400" />
                <span>3. Luật Chơi &amp; Đấu Trường (6 Chế Độ)</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {PLAY_RULES.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setPlayRule(r)}
                    className={`px-2 py-2 rounded-xl border text-[11px] font-black cursor-pointer transition text-center touch-anchor-btn ${
                      playRule.id === r.id
                        ? 'bg-amber-500/25 border-amber-400 text-amber-200 shadow'
                        : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                    }`}
                    title={r.desc}
                  >
                    <div className="truncate">{r.label}</div>
                    {r.id === 'daily' && dailyAlreadyWonToday && (
                      <div className="text-[9px] text-emerald-300">✓ Hôm nay</div>
                    )}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-slate-400 px-1">{playRule.desc}</p>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                <Target size={13} className="text-purple-400" />
                <span>4. Số Cặp Thẻ ({playRule.id === 'daily' ? 'Cố định 8 cặp cho Đề Ngày' : 'Tự động chia hết cột'})</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {GRID_SIZES.map((gs) => (
                  <button
                    key={gs.pairs}
                    type="button"
                    disabled={playRule.id === 'daily' && gs.pairs !== 8}
                    onClick={() => {
                      if (gs.pairs === gridSize.pairs) return;
                      requestZhOnlineSettingChange(
                        { pairs: gs.pairs },
                        `Độ khó: ${gs.label} (${gs.tier})`,
                        [{ icon: '🎯', fieldLabel: 'Độ khó / Số cặp thẻ', fromValue: getZhGridLabel(gridSize.pairs), toValue: `${gs.label} (${gs.tier})` }],
                        () => setGridSize(gs)
                      );
                    }}
                    className={`px-2.5 py-2 rounded-xl text-[11px] font-bold border transition cursor-pointer text-center touch-anchor-btn ${
                      (playRule.id === 'daily' ? gs.pairs === 8 : gridSize.pairs === gs.pairs)
                        ? 'bg-gradient-to-r from-violet-600 to-purple-700 text-white border-violet-400/50 shadow'
                        : 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white disabled:opacity-35'
                    }`}
                  >
                    <div className="font-black truncate">{gs.label}</div>
                    <div className="text-[9.5px] opacity-80">{gs.tier}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 4. Visual Assists & Card Back Themes (Even Grid) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center pt-1 border-t border-white/[0.06]">
            <div className="lg:col-span-5 space-y-1.5">
              <div className="text-[11px] font-black text-slate-400 uppercase">🃏 Chủ Đề Mặt Lưng Thẻ (6 Mẫu)</div>
              <div className="grid grid-cols-6 gap-1.5">
                {CARD_BACKS.map((cb) => (
                  <button
                    key={cb.id}
                    type="button"
                    onClick={() => setCardBack(cb)}
                    className={`h-10 rounded-xl border text-lg flex items-center justify-center cursor-pointer transition ${
                      cardBack.id === cb.id
                        ? 'border-amber-400 bg-amber-500/20 scale-105 shadow'
                        : 'border-slate-700 bg-slate-800 hover:border-slate-500'
                    }`}
                    title={cb.label}
                  >
                    {cb.emoji}
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => setShowToneColors((c) => !c)}
                className={`px-2.5 py-2 rounded-xl border text-[11px] font-bold cursor-pointer text-center touch-anchor-btn ${
                  showToneColors ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200' : 'bg-slate-800 border-slate-700 text-slate-400'
                }`}
              >
                🎨 Màu Thanh: {showToneColors ? 'Bật' : 'Tắt'}
              </button>
              <button
                type="button"
                onClick={() => setShowPinyinAssist((p) => !p)}
                className={`px-2.5 py-2 rounded-xl border text-[11px] font-bold cursor-pointer text-center touch-anchor-btn ${
                  showPinyinAssist ? 'bg-indigo-500/20 border-indigo-400/50 text-indigo-200' : 'bg-slate-800 border-slate-700 text-slate-400'
                }`}
              >
                🔤 Pinyin Nhỏ: {showPinyinAssist ? 'Bật' : 'Tắt'}
              </button>
              <button
                type="button"
                onClick={() => setShowTraditional((t) => !t)}
                className={`px-2.5 py-2 rounded-xl border text-[11px] font-bold cursor-pointer text-center touch-anchor-btn ${
                  showTraditional ? 'bg-fuchsia-500/20 border-fuchsia-400/50 text-fuchsia-200' : 'bg-slate-800 border-slate-700 text-slate-400'
                }`}
              >
                {showTraditional ? '繁 Chữ Phồn Thể' : '简 Chữ Giản Thể'}
              </button>
              <button
                type="button"
                onClick={() => setPeekOnStart((p) => !p)}
                className={`px-2.5 py-2 rounded-xl border text-[11px] font-bold cursor-pointer text-center touch-anchor-btn ${
                  peekOnStart ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200' : 'bg-slate-800 border-slate-700 text-slate-400'
                }`}
              >
                👀 Xem Nhanh 2.5s: {peekOnStart ? 'Bật' : 'Tắt'}
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => { startGame(); setShowSettings(false); }}
            disabled={playRule.id !== 'daily' && vocabPool.length < Math.min(gridSize.pairs, 4)}
            className="w-full py-3.5 rounded-2xl font-black text-sm text-white uppercase tracking-widest flex items-center justify-center gap-2 shadow-xl transition bg-gradient-to-r from-rose-500 via-pink-500 to-amber-500 hover:brightness-110 active:scale-[0.99] cursor-pointer disabled:opacity-45 touch-anchor-btn"
          >
            <Play size={16} />
            <span>{hasStarted ? 'Áp Dụng Cấu Hình & Bắt Đầu Ván Mới' : 'Bắt Đầu Ván Đấu Ngay!'}</span>
          </button>
        </div>
      )}

      {/* ── WELCOME LOBBY (WHEN NO ACTIVE GAME) ── */}
      {!hasStarted && !showSettings && (
        <div className="studio-surface rounded-3xl p-5 sm:p-8 flex flex-col items-center gap-6 border border-rose-500/30 text-center">
          <div className="space-y-2 max-w-2xl">
            <div className="text-5xl animate-bounce">🀄</div>
            <h2 className="fluid-heading-2 font-black text-white font-heading">
              Chọn Chế Độ &amp; Cấp HSK Để Khai Cuộc
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Tích hợp <strong className="text-cyan-300">Lưới Thư Pháp 米字格</strong>, <strong className="text-amber-300">Màu 4 Thanh Điệu</strong>, <strong className="text-emerald-300">Luyện Nghe Audio</strong>, <strong className="text-purple-300">Đấu AI Panda</strong> &amp; <strong className="text-pink-300">Giải Phẫu Chữ Hán</strong>.
            </p>
          </div>

          {/* 8 HSK Filter Pills -> 2x4 / 4x2 / 8x1 */}
          <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-1.5 w-full max-w-5xl">
            {HSK_FILTER_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  if (String(opt.id) === String(hskFilter)) return;
                  requestZhOnlineSettingChange(
                    { hskFilter: opt.id },
                    `Nguồn từ: ${opt.label}`,
                    [{ icon: '🏮', fieldLabel: 'Cấp độ HSK', fromValue: getZhHskLabel(hskFilter), toValue: opt.label }],
                    () => setHskFilter(opt.id)
                  );
                }}
                className={`px-2 py-2 rounded-xl text-[11px] font-black border transition cursor-pointer text-center whitespace-nowrap truncate touch-anchor-btn ${
                  String(hskFilter) === String(opt.id)
                    ? `bg-gradient-to-r ${opt.color} text-white border-white/40 shadow`
                    : 'bg-slate-900 border-slate-700 text-slate-300 hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Quick Play Rule Selector (6 items -> 2x3 / 3x2 / 6x1 symmetrical grid) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 w-full max-w-4xl">
            {PLAY_RULES.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setPlayRule(r)}
                className={`px-3 py-2 rounded-2xl border text-xs font-black transition cursor-pointer text-center touch-anchor-btn ${
                  playRule.id === r.id
                    ? 'bg-gradient-to-r from-amber-500/30 to-rose-500/30 border-amber-400 text-white shadow'
                    : 'bg-slate-900/85 border-slate-800 text-slate-400 hover:text-white'
                }`}
                title={r.desc}
              >
                <div className="truncate">{r.label}</div>
                {r.id === 'daily' && (
                  <div className="text-[9px] text-emerald-300 font-bold">
                    {dailyAlreadyWonToday ? '✓ Đã Xong' : '+15⭐ Quà'}
                  </div>
                )}
              </button>
            ))}
          </div>

          {/* 6 Game Modes Grid (2x3 / 3x2 Perfect Symmetry) */}
          <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-3 gap-3 w-full max-w-5xl">
            {GAME_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  if (playRule.id === 'online_pvp' && onlineConnState.status === 'connected' && m.id !== mode.id) {
                    requestZhOnlineSettingChange(
                      { modeId: m.id },
                      `Chế độ ghép: ${m.label}`,
                      [{ icon: '🀄', fieldLabel: 'Chế độ ghép thẻ', fromValue: getZhModeLabel(mode.id), toValue: m.label }],
                      () => startGame(m)
                    );
                    return;
                  }
                  startGame(m);
                }}
                className={`p-4 rounded-2xl bg-gradient-to-br ${m.color} text-white text-left border border-white/25 shadow-xl hover:scale-[1.02] active:scale-95 transition cursor-pointer flex flex-col justify-between gap-2`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm sm:text-base font-black">{m.label}</span>
                  <Play size={15} className="shrink-0 opacity-85" />
                </div>
                <div className="text-xs opacity-90 leading-snug">{m.desc}</div>
              </button>
            ))}
          </div>

          {/* Bottom Quick Triggers */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 w-full max-w-3xl">
            <button
              type="button"
              onClick={() => startGame(GAME_MODES[0], 8, null, PLAY_RULES.find((r) => r.id === 'daily'))}
              className="px-4 py-2.5 rounded-2xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-amber-200 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition touch-anchor-btn"
            >
              <Calendar size={14} />
              <span>Chơi Đề Hàng Ngày ({getTodayIso().slice(5)})</span>
            </button>
            {hardWordIds.size >= 2 ? (
              <button
                type="button"
                onClick={() => {
                  const hardList = CHINESE_DICTIONARY_DATABASE.filter((e) => hardWordIds.has(e.id));
                  handleDrillMistakes(hardList.slice(0, 10));
                }}
                className="px-4 py-2.5 rounded-2xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/40 text-rose-200 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition touch-anchor-btn"
              >
                <AlertTriangle size={14} />
                <span>Ôn Sổ Từ Hay Nhầm ({hardWordIds.size})</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => startGame(GAME_MODES[4])}
                className="px-4 py-2.5 rounded-2xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/40 text-emerald-200 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition touch-anchor-btn"
              >
                <Headphones size={14} />
                <span>Thử Thách Nghe Audio ↔ Hán</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowSettings(true)}
              className="px-4 py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-cyan-300 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition touch-anchor-btn"
            >
              <Settings size={14} />
              <span>Tuỳ Chỉnh Chủ Đề, Số Cặp &amp; Nâng Cao</span>
            </button>
          </div>
        </div>
      )}

      {/* ── ACTIVE GAME BOARD & HUD ── */}
      {hasStarted && (
        <>
          {/* 6-Card Even HUD Strip (2x3 Mobile, 3x2 Tablet, 6x1 Desktop) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {[
              {
                icon: <Clock size={13} />,
                label: playRule.id === 'blitz' ? 'Đếm Ngược' : 'Thời Gian',
                value: playRule.id === 'blitz' ? formatTime(blitzRemaining) : formatTime(timeElapsed),
                color: playRule.id === 'blitz' && blitzRemaining <= 15 ? 'text-rose-400 animate-pulse' : 'text-cyan-300'
              },
              { icon: <Target size={13} />, label: 'Lượt Lật', value: moves, color: 'text-amber-300' },
              { icon: <Zap size={13} />, label: 'Combo Chuỗi', value: `×${combo}`, color: combo >= 2 ? 'text-yellow-300' : 'text-purple-300' },
              { icon: <Star size={13} />, label: 'Điểm Tạm Tính', value: score.toLocaleString(), color: 'text-emerald-300' },
              playRule.id === 'vs_bot'
                ? {
                    icon: <Bot size={13} />,
                    label: 'Tỷ Số Bé : Panda',
                    value: `${playerPairsCount} : ${botPairsCount}`,
                    color: currentTurn === 'bot' ? 'text-purple-300 animate-pulse' : 'text-emerald-300'
                  }
                : {
                    icon: <Heart size={13} />,
                    label: playRule.maxLives ? 'Mạng Còn Lại' : 'Chế Độ Chơi',
                    value: playRule.maxLives
                      ? '❤️'.repeat(lives) + '🖤'.repeat(Math.max(0, playRule.maxLives - lives))
                      : playRule.label,
                    color: playRule.maxLives && lives === 1 ? 'text-rose-400 animate-pulse' : 'text-rose-300'
                  },
              {
                icon: <Layers size={13} />,
                label: 'Tiến Độ Bàn',
                value: `${pairsMatched} / ${activePairsTarget}`,
                color: 'text-pink-300'
              }
            ].map(({ icon, label, value, color }) => (
              <div key={label} className="flex flex-col items-center justify-center bg-slate-900/85 border border-slate-800 rounded-2xl py-2 px-2 shadow text-center">
                <div className={`flex items-center gap-1 ${color} text-[10px] font-bold uppercase`}>
                  {icon}
                  <span className="truncate">{label}</span>
                </div>
                <div className={`text-sm font-black ${color} mt-0.5 font-mono-code truncate max-w-full`}>{value}</div>
              </div>
            ))}
          </div>

          {/* Bot Turn Banner or Peek Countdown Banner */}
          {peekRemainingMs > 0 && (
            <div className="rounded-2xl bg-cyan-500/15 border border-cyan-400/50 px-4 py-2 text-center text-cyan-200 text-xs sm:text-sm font-black animate-pulse">
              👀 GHI NHỚ NHANH VỊ TRÍ THẺ! Bàn sẽ úp lại sau {(peekRemainingMs / 1000).toFixed(1)}s...
            </div>
          )}

          {playRule.id === 'vs_bot' && !isWon && !isGameOver && peekRemainingMs === 0 && (
            <div className={`rounded-2xl px-4 py-2 text-center text-xs font-black border transition ${
              currentTurn === 'bot'
                ? 'bg-purple-500/20 border-purple-400/60 text-purple-200 animate-pulse'
                : 'bg-emerald-500/15 border-emerald-400/50 text-emerald-200'
            }`}>
              {currentTurn === 'bot'
                ? '🐼 Đến lượt AI Gấu Trúc Sư Phụ đang suy nghĩ & lật thẻ...'
                : '🎯 Đến lượt BÉ lật thẻ! Ghép đúng để tiếp tục giữ lượt!'}
            </div>
          )}

          {/* Progress Bar */}
          <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 via-cyan-400 to-pink-400 rounded-full transition-all duration-500"
              style={{ width: `${activePairsTarget > 0 ? (pairsMatched / activePairsTarget) * 100 : 0}%` }}
            />
          </div>

          {/* Action Toolbar (Centered Balanced Controls) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 items-center">
            <button
              type="button"
              onClick={handleHint}
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/40 text-amber-200 text-xs font-black transition cursor-pointer touch-anchor-btn"
              title="Phím tắt: H"
            >
              <span>💡 Gợi Ý ({hintsUsed})</span>
            </button>
            <button
              type="button"
              onClick={() => startGame()}
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-bold transition cursor-pointer touch-anchor-btn"
              title="Phím tắt: R"
            >
              <RotateCw size={13} />
              <span>Chơi Lại</span>
            </button>
            <button
              type="button"
              onClick={() => setShowSettings(true)}
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-bold transition cursor-pointer touch-anchor-btn"
            >
              <Shuffle size={13} />
              <span>Đổi Chế Độ</span>
            </button>
            <button
              type="button"
              onClick={() => setShowToneColors((c) => !c)}
              className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold transition cursor-pointer touch-anchor-btn ${
                showToneColors
                  ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200'
                  : 'bg-slate-800 border-slate-700 text-slate-400'
              }`}
            >
              <span>🎨 Màu Thanh</span>
            </button>
            <button
              type="button"
              onClick={() => setShowTraditional((t) => !t)}
              className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold transition cursor-pointer touch-anchor-btn ${
                showTraditional
                  ? 'bg-fuchsia-500/20 border-fuchsia-400/50 text-fuchsia-200'
                  : 'bg-slate-800 border-slate-700 text-slate-300'
              }`}
            >
              <span>{showTraditional ? '繁 Phồn Thể' : '简 Giản Thể'}</span>
            </button>
            <button
              type="button"
              onClick={() => setSoundEnabled((s) => !s)}
              className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold transition cursor-pointer touch-anchor-btn ${
                soundEnabled
                  ? 'bg-emerald-900/40 border-emerald-500/50 text-emerald-300'
                  : 'bg-slate-800 border-slate-700 text-slate-400'
              }`}
            >
              {soundEnabled ? <Volume2 size={13} /> : <VolumeX size={13} />}
              <span>{soundEnabled ? 'Âm Đọc: Bật' : 'Âm Đọc: Tắt'}</span>
            </button>
          </div>

          {/* Live Match Spotlight Anatomy Bar */}
          {lastMatchedInfo && (
            <div className="rounded-2xl bg-gradient-to-r from-emerald-950/75 via-slate-900 to-cyan-950/70 border border-emerald-400/45 p-3 flex flex-col sm:flex-row items-center justify-between gap-2.5 animate-fadeIn">
              <div className="flex items-center gap-3 min-w-0 text-center sm:text-left">
                <div className="relative w-12 h-12 rounded-xl bg-slate-950 border border-emerald-400/40 flex items-center justify-center shrink-0">
                  <MiGridWatermark className="absolute inset-0.5 w-[calc(100%-4px)] h-[calc(100%-4px)] text-emerald-300" />
                  <ToneColoredHanzi
                    text={showTraditional && lastMatchedInfo.tradClean ? lastMatchedInfo.tradClean : lastMatchedInfo.hanziClean || lastMatchedInfo.hanzi}
                    entry={lastMatchedInfo}
                    showToneColors={showToneColors}
                    className="relative z-10 text-xl font-black"
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap">
                    <ToneColoredPinyin
                      pinyin={lastMatchedInfo.pinyin}
                      showToneColors={showToneColors}
                      className="text-sm font-mono-code font-black"
                    />
                    {lastMatchedInfo.hanViet && (
                      <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-200 text-[10px] font-black">
                        {lastMatchedInfo.hanViet}
                      </span>
                    )}
                    {lastMatchedInfo.radical && (
                      <span className="hidden md:inline text-[10px] text-emerald-300 font-semibold">
                        ✍️ {lastMatchedInfo.radical}
                      </span>
                    )}
                  </div>
                  <div className="text-xs font-bold text-white truncate">
                    {lastMatchedInfo.meaning}{' '}
                    {lastMatchedInfo.viPhonetic && (
                      <span className="text-pink-300 font-normal">(Đọc: "{lastMatchedInfo.viPhonetic}")</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => speakCardChinese(lastMatchedInfo.hanzi)}
                  className="px-2.5 py-1.5 rounded-xl bg-cyan-600/80 hover:bg-cyan-500 text-white text-[11px] font-black flex items-center gap-1 cursor-pointer"
                >
                  <Volume2 size={12} /> Nghe
                </button>
                <button
                  type="button"
                  onClick={() => speakChineseDetailed(lastMatchedInfo.hanziClean || lastMatchedInfo.hanzi, lastMatchedInfo.meaning)}
                  className="px-2.5 py-1.5 rounded-xl bg-indigo-600/80 hover:bg-indigo-500 text-white text-[11px] font-black flex items-center gap-1 cursor-pointer"
                >
                  <Sparkles size={12} /> Tách Chữ
                </button>
                <button
                  type="button"
                  onClick={() => setInspectEntry(lastMatchedInfo)}
                  className="px-2.5 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500 text-emerald-200 hover:text-slate-950 border border-emerald-400/50 text-[11px] font-black cursor-pointer transition"
                >
                  Chi Tiết →
                </button>
              </div>
            </div>
          )}

          {combo >= 2 && (
            <div className="bg-amber-500/15 border border-amber-400/50 rounded-2xl px-4 py-1.5 text-center text-amber-200 text-xs sm:text-sm font-black animate-pulse">
              🔥 SIÊU COMBO ×{combo}! Càng nối nhanh càng nhiều điểm &amp; Sao thưởng!
            </div>
          )}

          {playRule.id === 'online_pvp' && (
            <div className="rounded-2xl border border-cyan-400/40 bg-slate-900/90 p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3">
              {onlineConnState.status === 'connected' ? (
                <>
                  <div className="flex items-center gap-2 text-xs font-black">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-emerald-300">
                      Phòng {onlineConnState.roomCode} • Đấu với {onlineConnState.opponentInfo?.avatar || '🐼'} {onlineConnState.opponentInfo?.name || 'Bạn học'}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs font-black">
                    <span className={`px-3 py-1 rounded-full ${
                      ((onlineConnState.role === 'host' && currentTurn === 'player') ||
                       (onlineConnState.role === 'guest' && currentTurn === 'peer'))
                        ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/50 animate-pulse'
                        : 'bg-slate-800 text-slate-300 border border-white/10'
                    }`}>
                      {((onlineConnState.role === 'host' && currentTurn === 'player') ||
                        (onlineConnState.role === 'guest' && currentTurn === 'peer'))
                        ? '🟢 LƯỢT CỦA BẠN!'
                        : `⏳ LƯỢT CỦA ${onlineConnState.opponentInfo?.name || 'BẠN HỌC'}...`}
                    </span>
                    <span className="text-cyan-300">Bạn: {onlineConnState.role === 'host' ? playerPairsCount : botPairsCount} cặp</span>
                    <span className="text-pink-300">Đối thủ: {onlineConnState.role === 'host' ? botPairsCount : playerPairsCount} cặp</span>
                  </div>
                </>
              ) : (
                <div className="w-full flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-amber-200">
                    {onlineConnState.status === 'waiting'
                      ? `⏳ Mã phòng: ${onlineConnState.roomCode} — Đang chờ bạn ở máy khác nhập mã...`
                      : '🌐 Tạo phòng hoặc nhập mã phòng để thi đấu Tiếng Trung 2 máy:'}
                  </span>
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => {
                        const code = realtimeGameService.createRoom(null, {
                          name: localStorage.getItem('kids_coop_player_name') || 'Bé Minh Anh',
                          avatar: localStorage.getItem('kids_coop_player_avatar') || '🐼'
                        });
                        addToast?.(`✨ Đã tạo phòng ${code}!`, 'success');
                      }}
                      className="px-3 py-1.5 rounded-xl bg-cyan-500 text-slate-950 text-xs font-black cursor-pointer"
                    >
                      + Tạo Phòng
                    </button>
                    <input
                      type="text"
                      value={onlineJoinInput}
                      onChange={(e) => setOnlineJoinInput(e.target.value.toUpperCase())}
                      placeholder="Mã phòng..."
                      className="w-28 px-2.5 py-1.5 rounded-xl bg-slate-950 border border-white/15 text-xs font-mono-code text-white uppercase"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!onlineJoinInput.trim()) return;
                        realtimeGameService.joinRoom(onlineJoinInput.trim(), {
                          name: localStorage.getItem('kids_coop_player_name') || 'Bạn Học',
                          avatar: localStorage.getItem('kids_coop_player_avatar') || '🦄'
                        });
                      }}
                      className="px-3 py-1.5 rounded-xl bg-pink-500 text-white text-xs font-black cursor-pointer"
                    >
                      Vào Phòng
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ── CARD GRID ── */}
          <div className={`grid ${gridCols} gap-2 sm:gap-3`}>
            {cards.map((card, idx) => (
              <FlipCard
                key={card.id}
                card={card}
                cardIndex={idx}
                isFlipped={flippedIds.includes(card.id) || matchedIds.has(card.id)}
                isMatched={matchedIds.has(card.id)}
                isBotMatched={botMatchedIds.has(card.id)}
                isMismatch={mismatchIds.has(card.id)}
                isHardWord={card.entry?.id ? hardWordIds.has(card.entry.id) : false}
                onClick={handleCardClick}
                onInspectMatched={(entry) => {
                  speakCardChinese(entry.hanzi);
                  setInspectEntry(entry);
                }}
                mode={mode}
                cardBack={cardBack}
                isHinted={hintIds.has(card.id)}
                showPinyinAssist={showPinyinAssist}
                showToneColors={showToneColors}
                showTraditional={showTraditional}
                showShortcutBadge={activePairsTarget <= 6}
                disabled={playRule.id === 'vs_bot' && currentTurn === 'bot'}
              />
            ))}
          </div>

          {/* ── BOTTOM STATS & KEYBOARD HINTS ── */}
          <div className="bg-slate-900/75 border border-slate-800 rounded-2xl p-3 flex flex-wrap gap-3 justify-between items-center text-xs">
            <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-slate-300">
              <span>🎮 Ván thắng: <strong className="text-white">{totalGamesPlayed}</strong></span>
              <span>🏆 Kỷ lục: <strong className="text-amber-300">{bestScore.toLocaleString()}</strong></span>
              <span>🔥 Max Combo: <strong className="text-yellow-300">×{Math.max(bestComboAllTime, maxCombo)}</strong></span>
              <span className="text-slate-400 hidden lg:inline-flex items-center gap-1">
                <Keyboard size={13} className="text-cyan-400" />
                <span>Phím: <code className="text-cyan-300">H</code> Gợi ý · <code className="text-cyan-300">R</code> Chơi lại · <code className="text-cyan-300">P</code> Nghe · Chạm thẻ xanh xem Giải phẫu!</span>
              </span>
            </div>
            {onNavigateTab && (
              <div className="flex items-center gap-3 flex-wrap">
                <button
                  type="button"
                  onClick={() => {
                    try {
                      sessionStorage.setItem('kids_phonetics_target_tab', 'zh');
                    } catch {}
                    onNavigateTab('phonetics');
                  }}
                  className="text-xs text-amber-300 hover:text-amber-200 transition cursor-pointer flex items-center gap-1 font-black"
                >
                  🗣️ Bảng Pinyin 21×36
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateTab('chinese_dict')}
                  className="text-xs text-cyan-300 hover:text-cyan-200 transition cursor-pointer flex items-center gap-1 font-black"
                >
                  📖 Mở Từ Điển Tiếng Trung <ArrowRight size={12} />
                </button>
              </div>
            )}
          </div>
        </>
      )}

      {/* ── MODALS ── */}
      {(isWon || isGameOver) && (
        <EndGameModal
          isGameOver={isGameOver}
          isBlitzTimeout={isBlitzTimeout}
          playRuleId={playRule.id}
          score={score}
          botScore={botPairsCount}
          playerScorePairs={playerPairsCount}
          stars={stars}
          starsAwarded={starsAwarded}
          moves={moves}
          pairs={activePairsTarget}
          timeElapsed={timeElapsed}
          hintsUsed={hintsUsed}
          maxCombo={maxCombo}
          roundEntries={roundEntries}
          mistakeEntryIds={mistakeEntryIds}
          masteredSet={masteredIds}
          onMarkAllMastered={handleMarkRoundAllMastered}
          onDrillMistakes={handleDrillMistakes}
          onInspectWord={(item) => setInspectEntry(item)}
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
        isHard={inspectEntry ? hardWordIds.has(inspectEntry.id) : false}
        onToggleMaster={handleToggleMasteredEntry}
        onToggleHard={handleToggleHardWord}
        onSelectEntry={(rel) => setInspectEntry(rel)}
        onSpeak={(zh, slow) => speakChineseWord(zh, '', { slow, delayMs: 0 })}
        onClose={() => setInspectEntry(null)}
      />
    </div>
  );
}
