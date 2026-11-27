/**
 * ChineseFlipCardGame.jsx
 * Game Lật Thẻ Tiếng Trung HSK — Siêu Chi Tiết
 * Nối cặp Hán Tự ↔ Nghĩa Việt / Hán Tự ↔ Pinyin / Hán Tự ↔ Icon 3D
 * Hỗ trợ: HSK 1–6, nhiều chế độ chơi, âm thanh TTS, bộ nhớ tiến độ
 */
import React, {
  useState, useEffect, useCallback, useMemo, useRef, memo
} from 'react';
import {
  Trophy, RotateCw, Play, Star, Zap, Clock, Target,
  Volume2, Shuffle, ChevronDown, ChevronUp, CheckCircle2,
  BookOpen, Flame, Award, X, Sparkles, ArrowRight, Settings,
  Eye, EyeOff, Heart, Layers
} from 'lucide-react';
import {
  CHINESE_DICTIONARY_DATABASE,
  HSK_LEVELS
} from '../constants/chineseDictionaryDatabase.js';
import VocabSmartIcon from './VocabSmartIcon.jsx';
import {
  speakChineseWord,
  speakWord,
  stopSpeaking
} from '../services/nativeSpeechEngine.js';

// ─── CONSTANTS ────────────────────────────────────────────────────────────────

const GAME_MODES = [
  {
    id: 'hanzi_vi',
    label: '🀄 Hán Tự → Nghĩa Việt',
    desc: 'Nối chữ Hán với nghĩa tiếng Việt',
    color: 'from-rose-500 to-pink-600',
    frontKey: 'hanzi',
    backKey: 'meaning',
    frontLabel: 'Hán Tự',
    backLabel: 'Nghĩa Việt'
  },
  {
    id: 'hanzi_pinyin',
    label: '🔤 Hán Tự → Pinyin',
    desc: 'Nối chữ Hán với cách đọc Pinyin',
    color: 'from-cyan-500 to-blue-600',
    frontKey: 'hanzi',
    backKey: 'pinyin',
    frontLabel: 'Hán Tự',
    backLabel: 'Pinyin'
  },
  {
    id: 'pinyin_vi',
    label: '🔤 Pinyin → Nghĩa Việt',
    desc: 'Nối Pinyin với nghĩa tiếng Việt',
    color: 'from-purple-500 to-indigo-600',
    frontKey: 'pinyin',
    backKey: 'meaning',
    frontLabel: 'Pinyin',
    backLabel: 'Nghĩa Việt'
  },
  {
    id: 'icon_hanzi',
    label: '🖼️ Icon 3D → Hán Tự',
    desc: 'Nối icon 3D minh hoạ với chữ Hán',
    color: 'from-amber-500 to-orange-600',
    frontKey: 'icon',
    backKey: 'hanzi',
    frontLabel: 'Icon 3D',
    backLabel: 'Hán Tự'
  }
];

const GRID_SIZES = [
  { pairs: 6,  cols: 'grid-cols-4',   label: '6 cặp • Dễ',          stars: 1 },
  { pairs: 8,  cols: 'grid-cols-4',   label: '8 cặp • Trung Bình',  stars: 2 },
  { pairs: 10, cols: 'grid-cols-5',   label: '10 cặp • Khó',        stars: 3 },
  { pairs: 12, cols: 'grid-cols-6',   label: '12 cặp • Siêu Khó',   stars: 4 },
  { pairs: 15, cols: 'grid-cols-6',   label: '15 cặp • Chuyên Gia', stars: 5 },
  { pairs: 18, cols: 'grid-cols-6',   label: '18 cặp • Huyền Thoại',stars: 6 }
];

const HSK_FILTER_OPTIONS = [
  { id: 'all',   label: '🌐 Tất Cả HSK',  color: 'from-slate-500 to-slate-600' },
  { id: 1,       label: '🌱 HSK 1',        color: 'from-emerald-500 to-teal-600' },
  { id: 2,       label: '🐣 HSK 2',        color: 'from-cyan-500 to-blue-600' },
  { id: 3,       label: '🚀 HSK 3',        color: 'from-amber-500 to-orange-600' },
  { id: 4,       label: '🔭 HSK 4',        color: 'from-purple-500 to-pink-600' },
  { id: 5,       label: '🦖 HSK 5',        color: 'from-rose-500 to-red-600' },
  { id: 6,       label: '👑 HSK 6',        color: 'from-yellow-400 to-amber-600' }
];

const TOPIC_OPTIONS = [
  'Tất Cả Chủ Đề', 'Giao Tiếp Cơ Bản', 'Gia Đình', 'Màu Sắc', 'Số Đếm',
  'Thức Ăn & Đồ Uống', 'Động Vật', 'Thời Tiết', 'Phương Tiện', 'Cơ Thể',
  'Trường Học', 'Thiên Nhiên', 'Nhà Cửa', 'Du Lịch', 'Khoa Học & Vũ Trụ'
];

const STORAGE_KEY = 'zh_flip_game_stats_v1';

// ─── UTILS ────────────────────────────────────────────────────────────────────

function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function formatTime(secs) {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function calcScore(pairs, moves, timeElapsed, hintUsed) {
  const base = pairs * 100;
  const movePenalty = Math.max(0, (moves - pairs) * 8);
  const timePenalty = Math.floor(timeElapsed / 5) * 5;
  const hintPenalty = hintUsed * 50;
  return Math.max(0, base - movePenalty - timePenalty - hintPenalty);
}

function calcStarRating(pairs, moves, timeElapsed) {
  const efficiency = pairs / moves;
  if (efficiency > 0.75 && timeElapsed < pairs * 6) return 3;
  if (efficiency > 0.55 && timeElapsed < pairs * 12) return 2;
  return 1;
}

// ─── CARD BACK DESIGN ─────────────────────────────────────────────────────────

const CARD_BACKS = [
  { id: 'dragon',   emoji: '🐉', label: 'Rồng' },
  { id: 'panda',    emoji: '🐼', label: 'Gấu Trúc' },
  { id: 'lantern',  emoji: '🏮', label: 'Đèn Lồng' },
  { id: 'flower',   emoji: '🌸', label: 'Hoa Anh Đào' }
];

// ─── SINGLE CARD COMPONENT ───────────────────────────────────────────────────

const FlipCard = memo(function FlipCard({
  card, isFlipped, isMatched, onClick, mode, cardBackEmoji, isHinted
}) {
  const isIcon = card.type === 'front' && mode.frontKey === 'icon';
  const isBackIcon = card.type === 'back' && mode.backKey === 'icon';
  const showIcon = isIcon || isBackIcon;
  const textValue = showIcon ? null : card.value;

  const cardClasses = `
    relative cursor-pointer select-none
    transition-all duration-300 ease-in-out
    ${isMatched ? 'scale-95 opacity-80' : isFlipped ? 'scale-105' : 'hover:scale-102 hover:-translate-y-0.5'}
    ${isHinted && !isFlipped && !isMatched ? 'ring-2 ring-yellow-400 ring-offset-1 ring-offset-slate-900' : ''}
  `.trim();

  return (
    <div
      className={cardClasses}
      style={{ perspective: '800px', height: '90px' }}
      onClick={() => !isFlipped && !isMatched && onClick(card.id)}
    >
      <div
        className="relative w-full h-full transition-transform duration-500"
        style={{
          transformStyle: 'preserve-3d',
          transform: (isFlipped || isMatched) ? 'rotateY(180deg)' : 'rotateY(0deg)'
        }}
      >
        {/* Card Back (face-down) */}
        <div
          className="absolute inset-0 rounded-xl flex items-center justify-center
            bg-gradient-to-br from-slate-800 to-slate-900
            border border-slate-700/80 shadow-lg"
          style={{ backfaceVisibility: 'hidden' }}
        >
          <div className="flex flex-col items-center gap-0.5">
            <span className="text-2xl">{cardBackEmoji}</span>
            <div className="w-5 h-0.5 rounded-full bg-slate-600" />
          </div>
          {/* Decorative corner dots */}
          <div className="absolute top-1.5 left-1.5 w-1.5 h-1.5 rounded-full bg-slate-600/60" />
          <div className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-slate-600/60" />
          <div className="absolute bottom-1.5 left-1.5 w-1.5 h-1.5 rounded-full bg-slate-600/60" />
          <div className="absolute bottom-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-slate-600/60" />
        </div>

        {/* Card Front (face-up) */}
        <div
          className={`absolute inset-0 rounded-xl flex flex-col items-center justify-center px-1.5 py-1.5
            border shadow-xl overflow-hidden
            ${isMatched
              ? 'bg-gradient-to-br from-emerald-900/80 to-teal-900/80 border-emerald-500/60'
              : 'bg-gradient-to-br from-slate-800 to-slate-850 border-slate-600/80'
            }
          `}
          style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
        >
          {isMatched && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <CheckCircle2 size={48} className="text-emerald-400/20" strokeWidth={1} />
            </div>
          )}
          {showIcon ? (
            <div className="w-12 h-12 flex items-center justify-center">
              <VocabSmartIcon
                word={card.vocabId || card.enWord || ''}
                size={48}
                className="object-contain"
              />
            </div>
          ) : (
            <div className="text-center leading-tight">
              {card.type === 'front' && mode.frontKey === 'hanzi' && (
                <div className="text-xl font-black text-white tracking-wider leading-tight">
                  {textValue}
                </div>
              )}
              {card.type === 'back' && mode.backKey === 'hanzi' && (
                <div className="text-xl font-black text-white tracking-wider leading-tight">
                  {textValue}
                </div>
              )}
              {(mode.frontKey === 'pinyin' && card.type === 'front') ||
               (mode.backKey === 'pinyin' && card.type === 'back') ? (
                <div className="text-sm font-bold text-cyan-300 leading-tight break-all">
                  {textValue}
                </div>
              ) : null}
              {(mode.frontKey === 'meaning' && card.type === 'front') ||
               (mode.backKey === 'meaning' && card.type === 'back') ? (
                <div className="text-[11px] font-semibold text-amber-200 leading-tight">
                  {textValue?.length > 20 ? textValue.slice(0, 20) + '…' : textValue}
                </div>
              ) : null}
            </div>
          )}
          {/* Type label */}
          <div className={`absolute bottom-1 text-[9px] font-bold tracking-widest uppercase opacity-50
            ${isMatched ? 'text-emerald-300' : 'text-slate-400'}`}>
            {card.type === 'front' ? mode.frontLabel : mode.backLabel}
          </div>
        </div>
      </div>
    </div>
  );
});

// ─── VICTORY MODAL ────────────────────────────────────────────────────────────

function VictoryModal({ score, stars, moves, timeElapsed, pairs, hintsUsed, onRestart, onNewGame }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="relative max-w-sm w-full bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900
        border-2 border-yellow-400/60 rounded-3xl shadow-2xl p-6 flex flex-col items-center gap-4 text-center overflow-hidden">
        {/* Confetti effect */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl">
          {[...Array(12)].map((_, i) => (
            <div
              key={i}
              className="absolute w-2 h-2 rounded-full opacity-70 animate-bounce"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                background: ['#f59e0b','#ec4899','#06b6d4','#10b981','#8b5cf6'][i % 5],
                animationDelay: `${i * 0.15}s`,
                animationDuration: `${0.8 + Math.random() * 0.5}s`
              }}
            />
          ))}
        </div>

        <div className="text-5xl animate-bounce">🎉</div>
        <h2 className="text-2xl font-black text-yellow-300 uppercase tracking-wide">
          Xuất Sắc! Thắng Rồi!
        </h2>

        {/* Stars */}
        <div className="flex gap-1">
          {[1, 2, 3].map(s => (
            <Star key={s} size={32}
              fill={s <= stars ? '#f59e0b' : 'transparent'}
              className={s <= stars ? 'text-amber-400' : 'text-slate-600'}
            />
          ))}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3 w-full">
          {[
            { label: '🏆 Điểm Số',    value: score },
            { label: '🎯 Số Lần Lật', value: `${moves} lần` },
            { label: '⏱️ Thời Gian',  value: formatTime(timeElapsed) },
            { label: '💡 Gợi Ý',      value: `${hintsUsed} lần` }
          ].map(({ label, value }) => (
            <div key={label} className="bg-slate-800/80 rounded-xl p-2.5 border border-slate-700">
              <div className="text-[11px] text-slate-400">{label}</div>
              <div className="text-lg font-black text-white">{value}</div>
            </div>
          ))}
        </div>

        <div className="flex gap-3 w-full pt-1">
          <button
            onClick={onRestart}
            className="flex-1 py-3 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-700
              text-white font-black text-sm hover:scale-105 transition cursor-pointer shadow-lg flex items-center justify-center gap-1.5"
          >
            <RotateCw size={15} /> Chơi Lại
          </button>
          <button
            onClick={onNewGame}
            className="flex-1 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600
              text-white font-black text-sm hover:scale-105 transition cursor-pointer shadow-lg flex items-center justify-center gap-1.5"
          >
            <Shuffle size={15} /> Bộ Mới
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── PROGRESS BAR ─────────────────────────────────────────────────────────────

function ProgressBar({ matched, total, color = 'from-emerald-500 to-teal-400' }) {
  const pct = total > 0 ? (matched / total) * 100 : 0;
  return (
    <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
      <div
        className={`h-full bg-gradient-to-r ${color} rounded-full transition-all duration-500`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

// ─── MAIN GAME COMPONENT ──────────────────────────────────────────────────────

export default function ChineseFlipCardGame({ addToast, onNavigateTab }) {
  // ── Settings ──
  const [mode, setMode] = useState(GAME_MODES[0]);
  const [hskFilter, setHskFilter] = useState('all');
  const [gridSize, setGridSize] = useState(GRID_SIZES[1]); // 8 pairs default
  const [cardBack, setCardBack] = useState(CARD_BACKS[0]);
  const [showSettings, setShowSettings] = useState(false);
  const [topicFilter, setTopicFilter] = useState('Tất Cả Chủ Đề');
  const [soundEnabled, setSoundEnabled] = useState(true);

  // ── Game state ──
  const [cards, setCards] = useState([]);
  const [flippedIds, setFlippedIds] = useState([]);
  const [matchedIds, setMatchedIds] = useState(new Set());
  const [moves, setMoves] = useState(0);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isWon, setIsWon] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [hintIds, setHintIds] = useState(new Set());
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [lives, setLives] = useState(3);
  const [showCardBack, setShowCardBack] = useState(false);
  const [lastMismatch, setLastMismatch] = useState(false);
  const [streak, setStreak] = useState(0);
  const [totalGamesPlayed, setTotalGamesPlayed] = useState(0);
  const [bestScore, setBestScore] = useState(0);

  // ── Refs ──
  const timerRef = useRef(null);
  const lockRef = useRef(false); // prevent clicking during mismatch animation

  // ── Load stats from localStorage ──
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      setTotalGamesPlayed(saved.totalGamesPlayed || 0);
      setBestScore(saved.bestScore || 0);
    } catch {}
  }, []);

  // ── Filter vocab pool ──
  const vocabPool = useMemo(() => {
    let pool = CHINESE_DICTIONARY_DATABASE.filter(e => {
      if (hskFilter !== 'all' && e.hsk !== hskFilter) return false;
      if (topicFilter !== 'Tất Cả Chủ Đề' && !e.topic?.includes(topicFilter)) return false;
      if (!e.hanzi || !e.pinyin || !e.meaning) return false;
      // Icon mode: needs enWord or vocabId for VocabSmartIcon
      if (mode.id === 'icon_hanzi' && !e.enWord && !e.vocabId) return false;
      return true;
    });
    return pool;
  }, [hskFilter, topicFilter, mode.id]);

  // ── Build card deck ──
  const buildDeck = useCallback((poolOverride) => {
    const pool = poolOverride || vocabPool;
    if (pool.length < gridSize.pairs) {
      addToast?.(`⚠️ Chỉ có ${pool.length} từ phù hợp! Giảm số cặp hoặc đổi bộ lọc.`, 'warning');
      return [];
    }
    const selected = shuffleArray(pool).slice(0, gridSize.pairs);
    const deck = [];
    selected.forEach((entry, i) => {
      const pairId = `pair-${i}`;
      const frontVal = mode.frontKey === 'icon' ? null : entry[mode.frontKey];
      const backVal  = mode.backKey  === 'icon' ? null : entry[mode.backKey];
      deck.push({
        id: `${pairId}-front`,
        pairId,
        type: 'front',
        value: frontVal,
        vocabId: entry.vocabId,
        enWord: entry.enWord,
        hanzi: entry.hanzi,
        pinyin: entry.pinyin,
        meaning: entry.meaning
      });
      deck.push({
        id: `${pairId}-back`,
        pairId,
        type: 'back',
        value: backVal,
        vocabId: entry.vocabId,
        enWord: entry.enWord,
        hanzi: entry.hanzi,
        pinyin: entry.pinyin,
        meaning: entry.meaning
      });
    });
    return shuffleArray(deck);
  }, [vocabPool, gridSize.pairs, mode]);

  // ── Start / Restart ──
  const startGame = useCallback((poolOverride) => {
    stopSpeaking();
    clearInterval(timerRef.current);
    const deck = buildDeck(poolOverride);
    if (!deck.length) return;
    setCards(deck);
    setFlippedIds([]);
    setMatchedIds(new Set());
    setMoves(0);
    setTimeElapsed(0);
    setIsRunning(true);
    setIsWon(false);
    setHintsUsed(0);
    setHintIds(new Set());
    setCombo(0);
    setMaxCombo(0);
    setLives(3);
    setLastMismatch(false);
    setStreak(0);
    lockRef.current = false;
  }, [buildDeck]);

  // Auto-start when settings change (if already played)
  const hasStarted = cards.length > 0;

  // ── Timer ──
  useEffect(() => {
    if (isRunning && !isWon) {
      timerRef.current = setInterval(() => setTimeElapsed(t => t + 1), 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [isRunning, isWon]);

  // ── Handle card click ──
  const handleCardClick = useCallback((cardId) => {
    if (lockRef.current) return;
    if (matchedIds.has(cardId)) return;
    if (flippedIds.length === 2) return;
    if (flippedIds.includes(cardId)) return;

    if (!isRunning) {
      setIsRunning(true);
    }

    const newFlipped = [...flippedIds, cardId];
    setFlippedIds(newFlipped);

    // Speak the card
    if (soundEnabled) {
      const card = cards.find(c => c.id === cardId);
      if (card) {
        speakChineseWord(card.hanzi || card.pinyin || card.value || '');
      }
    }

    if (newFlipped.length === 2) {
      setMoves(m => m + 1);
      const [id1, id2] = newFlipped;
      const c1 = cards.find(c => c.id === id1);
      const c2 = cards.find(c => c.id === id2);
      lockRef.current = true;

      if (c1 && c2 && c1.pairId === c2.pairId && c1.type !== c2.type) {
        // ✅ Match!
        const newMatched = new Set([...matchedIds, id1, id2]);
        setTimeout(() => {
          setMatchedIds(newMatched);
          setFlippedIds([]);
          setCombo(c => {
            const nc = c + 1;
            setMaxCombo(mx => Math.max(mx, nc));
            return nc;
          });
          setStreak(s => s + 1);
          setHintIds(prev => {
            const n = new Set(prev);
            n.delete(id1); n.delete(id2);
            return n;
          });
          lockRef.current = false;

          if (newMatched.size === cards.length) {
            // 🏆 Win!
            setIsWon(true);
            setIsRunning(false);
            clearInterval(timerRef.current);
            const finalScore = calcScore(gridSize.pairs, moves + 1, timeElapsed, hintsUsed);
            const newBest = Math.max(bestScore, finalScore);
            setBestScore(newBest);
            setTotalGamesPlayed(g => {
              const ng = g + 1;
              try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify({ totalGamesPlayed: ng, bestScore: newBest }));
              } catch {}
              return ng;
            });
          }
        }, 400);
      } else {
        // ❌ Mismatch
        setLastMismatch(true);
        setCombo(0);
        setStreak(0);
        setLives(l => Math.max(0, l - 1));
        setTimeout(() => {
          setFlippedIds([]);
          setLastMismatch(false);
          lockRef.current = false;
        }, 1000);
      }
    }
  }, [cards, flippedIds, matchedIds, isRunning, soundEnabled, gridSize.pairs, moves, timeElapsed, hintsUsed, bestScore]);

  // ── Hint ──
  const handleHint = useCallback(() => {
    if (hintIds.size > 0) { setHintIds(new Set()); return; }
    const unmatched = cards.filter(c => !matchedIds.has(c.id) && !flippedIds.includes(c.id));
    if (unmatched.length < 2) return;
    // Pick a random unmatched pair
    const front = unmatched.find(c => c.type === 'front');
    if (!front) return;
    const back = unmatched.find(c => c.pairId === front.pairId && c.type === 'back');
    if (!back) return;
    setHintIds(new Set([front.id, back.id]));
    setHintsUsed(h => h + 1);
    setTimeout(() => setHintIds(new Set()), 1500);
  }, [cards, matchedIds, flippedIds, hintIds]);

  const score = calcScore(gridSize.pairs, moves, timeElapsed, hintsUsed);
  const stars = calcStarRating(gridSize.pairs, moves, timeElapsed);
  const pairsMatched = matchedIds.size / 2;

  const isCardFlipped = useCallback((cardId) => {
    return flippedIds.includes(cardId) || matchedIds.has(cardId);
  }, [flippedIds, matchedIds]);

  // ── Grid cols depending on pair count ──
  const gridCols = gridSize.pairs <= 8 ? 'grid-cols-4' :
                   gridSize.pairs <= 10 ? 'grid-cols-5' : 'grid-cols-6';

  // ─────────────────────────────────────────────────────────────────────────────
  // RENDER
  // ─────────────────────────────────────────────────────────────────────────────
  return (
    <div className="w-full max-w-5xl mx-auto px-2 sm:px-4 pb-20 flex flex-col gap-4">

      {/* ── HEADER ── */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2 tracking-tight">
            <span>🀄</span>
            <span className="bg-gradient-to-r from-rose-400 via-amber-300 to-cyan-300 bg-clip-text text-transparent">
              Game Lật Thẻ Tiếng Trung
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-0.5 pl-9">
            HSK 1–6 · {vocabPool.length.toLocaleString()} từ sẵn sàng · Nối cặp siêu nhanh!
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1 bg-slate-800/80 rounded-xl px-3 py-1.5 border border-slate-700">
            <Trophy size={14} className="text-amber-400" />
            <span className="text-xs text-amber-300 font-bold">{bestScore.toLocaleString()}</span>
          </div>
          <button
            onClick={() => setShowSettings(s => !s)}
            className="flex items-center gap-1.5 bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700
              rounded-xl px-3 py-1.5 text-xs font-bold text-slate-300 transition cursor-pointer"
          >
            <Settings size={14} />
            Cài Đặt
            {showSettings ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
          </button>
        </div>
      </div>

      {/* ── SETTINGS PANEL ── */}
      {showSettings && (
        <div className="bg-slate-900/90 border border-slate-700/80 rounded-2xl p-4 flex flex-col gap-5 shadow-xl">
          {/* Game Mode */}
          <div>
            <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-1.5">
              <Layers size={12} /> Chế Độ Chơi
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {GAME_MODES.map(m => (
                <button
                  key={m.id}
                  onClick={() => setMode(m)}
                  className={`py-2 px-2.5 rounded-xl text-[11px] font-bold border transition cursor-pointer text-left
                    ${mode.id === m.id
                      ? `bg-gradient-to-r ${m.color} text-white border-white/30 shadow-lg scale-105`
                      : 'bg-slate-800/70 border-slate-700 text-slate-400 hover:text-white hover:border-slate-500'
                    }`}
                >
                  <div className="font-black">{m.label}</div>
                  <div className="text-[10px] opacity-70 mt-0.5">{m.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* HSK Level */}
          <div>
            <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-1.5">
              <BookOpen size={12} /> Cấp Độ HSK
            </div>
            <div className="flex flex-wrap gap-1.5">
              {HSK_FILTER_OPTIONS.map(opt => (
                <button
                  key={opt.id}
                  onClick={() => setHskFilter(opt.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer
                    ${hskFilter === opt.id
                      ? `bg-gradient-to-r ${opt.color} text-white border-white/30 shadow`
                      : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                    }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Grid Size */}
          <div>
            <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-1.5">
              <Target size={12} /> Số Cặp Thẻ
            </div>
            <div className="flex flex-wrap gap-1.5">
              {GRID_SIZES.map(gs => (
                <button
                  key={gs.pairs}
                  onClick={() => setGridSize(gs)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer
                    ${gridSize.pairs === gs.pairs
                      ? 'bg-gradient-to-r from-violet-600 to-purple-700 text-white border-violet-400/50 shadow'
                      : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                    }`}
                >
                  {'⭐'.repeat(gs.stars).slice(0, 3)} {gs.label}
                </button>
              ))}
            </div>
          </div>

          {/* Card Back & Sound */}
          <div className="flex flex-wrap gap-4">
            <div>
              <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">
                🃏 Mặt Thẻ Úp
              </div>
              <div className="flex gap-1.5">
                {CARD_BACKS.map(cb => (
                  <button
                    key={cb.id}
                    onClick={() => setCardBack(cb)}
                    className={`w-9 h-9 rounded-xl border text-lg flex items-center justify-center transition cursor-pointer
                      ${cardBack.id === cb.id
                        ? 'border-amber-400 bg-amber-500/20 scale-110'
                        : 'border-slate-700 bg-slate-800 hover:border-slate-500'
                      }`}
                    title={cb.label}
                  >
                    {cb.emoji}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">
                🔊 Âm Thanh TTS
              </div>
              <button
                onClick={() => setSoundEnabled(s => !s)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition cursor-pointer
                  ${soundEnabled
                    ? 'bg-emerald-800/40 border-emerald-500/50 text-emerald-300'
                    : 'bg-slate-800 border-slate-700 text-slate-500'
                  }`}
              >
                <Volume2 size={13} />
                {soundEnabled ? 'Bật' : 'Tắt'}
              </button>
            </div>
          </div>

          {/* Start button */}
          <button
            onClick={() => { startGame(); setShowSettings(false); }}
            disabled={vocabPool.length < gridSize.pairs}
            className={`w-full py-3 rounded-2xl font-black text-sm text-white uppercase tracking-widest
              flex items-center justify-center gap-2 shadow-xl transition
              ${vocabPool.length >= gridSize.pairs
                ? 'bg-gradient-to-r from-rose-500 via-pink-500 to-amber-500 hover:scale-105 cursor-pointer'
                : 'bg-slate-700 cursor-not-allowed opacity-50'
              }`}
          >
            <Play size={16} />
            {hasStarted ? 'Chơi Lại Với Cài Đặt Mới' : 'Bắt Đầu Game!'}
          </button>
        </div>
      )}

      {/* ── INTRO / START SCREEN ── */}
      {!hasStarted && !showSettings && (
        <div className="flex flex-col items-center gap-6 py-10 px-4">
          <div className="text-6xl animate-bounce">🀄</div>
          <div className="text-center">
            <h2 className="text-xl font-black text-white mb-2">Game Lật Thẻ Tiếng Trung HSK</h2>
            <p className="text-sm text-slate-400 max-w-md">
              Nối cặp Hán Tự ↔ Nghĩa Việt, Hán Tự ↔ Pinyin, hoặc Hán Tự ↔ Icon 3D.
              Luyện trí nhớ, học từ vựng HSK 1–6 một cách thú vị!
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 w-full max-w-sm">
            {GAME_MODES.map(m => (
              <button
                key={m.id}
                onClick={() => { setMode(m); startGame(); }}
                className={`py-4 px-3 rounded-2xl bg-gradient-to-br ${m.color}
                  text-white font-bold text-xs text-left border border-white/10 shadow-xl
                  hover:scale-105 transition cursor-pointer`}
              >
                <div className="text-sm mb-0.5">{m.label.split(' ')[0]}</div>
                <div className="font-black">{m.label.split(' ').slice(1).join(' ')}</div>
                <div className="text-[10px] opacity-70 mt-1">{m.desc}</div>
              </button>
            ))}
          </div>
          <button
            onClick={() => setShowSettings(true)}
            className="text-xs text-slate-500 hover:text-slate-300 transition cursor-pointer underline"
          >
            ⚙️ Tuỳ Chỉnh Nâng Cao (HSK, Số Cặp, Chủ Đề...)
          </button>
        </div>
      )}

      {/* ── GAME HUD ── */}
      {hasStarted && !isWon && (
        <>
          {/* Stats Bar */}
          <div className="grid grid-cols-5 gap-2">
            {[
              { icon: <Clock size={13} />,  label: 'Thời Gian', value: formatTime(timeElapsed),
                color: timeElapsed > 120 ? 'text-rose-300' : 'text-cyan-300' },
              { icon: <Target size={13} />, label: 'Lần Lật',   value: moves,       color: 'text-amber-300' },
              { icon: <Zap size={13} />,    label: 'Combo',     value: `×${combo}`, color: combo > 2 ? 'text-yellow-300' : 'text-purple-300' },
              { icon: <Star size={13} />,   label: 'Điểm',      value: score,       color: 'text-emerald-300' },
              { icon: <Heart size={13} />,  label: 'Mạng',
                value: '❤️'.repeat(lives) + '🖤'.repeat(Math.max(0, 3 - lives)),
                color: lives === 1 ? 'text-rose-400 animate-pulse' : 'text-rose-300' }
            ].map(({ icon, label, value, color }) => (
              <div key={label}
                className="flex flex-col items-center bg-slate-900/70 border border-slate-800 rounded-xl py-2 px-1 shadow">
                <div className={`flex items-center gap-0.5 ${color} mb-0.5`}>{icon}</div>
                <div className={`text-sm font-black ${color} leading-tight`}>{value}</div>
                <div className="text-[9px] text-slate-500 uppercase tracking-wider">{label}</div>
              </div>
            ))}
          </div>

          {/* Progress */}
          <div className="flex flex-col gap-1">
            <div className="flex justify-between items-center">
              <span className="text-xs text-slate-400 font-bold">
                {pairsMatched} / {gridSize.pairs} cặp đã nối ✅
              </span>
              <span className="text-xs text-slate-400">
                {mode.label}
              </span>
            </div>
            <ProgressBar matched={pairsMatched} total={gridSize.pairs}
              color={mode.id === 'hanzi_vi' ? 'from-rose-500 to-pink-400' :
                     mode.id === 'hanzi_pinyin' ? 'from-cyan-500 to-blue-400' :
                     mode.id === 'pinyin_vi' ? 'from-purple-500 to-indigo-400' :
                     'from-amber-500 to-orange-400'} />
          </div>

          {/* Mismatch shake indicator */}
          {lastMismatch && (
            <div className="bg-rose-950/60 border border-rose-500/40 rounded-xl px-4 py-2 text-center
              text-rose-300 text-sm font-bold animate-pulse">
              ❌ Không khớp! Thử lại nhé~
            </div>
          )}

          {/* Combo celebration */}
          {combo > 2 && (
            <div className="bg-amber-900/40 border border-amber-500/40 rounded-xl px-4 py-2 text-center
              text-amber-300 text-sm font-black">
              🔥 COMBO ×{combo}! Siêu hay! Tiếp tục nào!
            </div>
          )}

          {/* Action buttons */}
          <div className="flex gap-2 flex-wrap">
            <button onClick={handleHint}
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-800/40 hover:bg-amber-700/50
                border border-amber-600/40 text-amber-300 text-xs font-bold transition cursor-pointer">
              💡 Gợi Ý ({hintsUsed})
            </button>
            <button onClick={() => startGame()}
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700
                border border-slate-700 text-slate-300 text-xs font-bold transition cursor-pointer">
              <RotateCw size={12} /> Chơi Lại
            </button>
            <button onClick={() => { setShowSettings(true); startGame(); }}
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700
                border border-slate-700 text-slate-300 text-xs font-bold transition cursor-pointer">
              <Shuffle size={12} /> Bộ Mới
            </button>
            <button
              onClick={() => setSoundEnabled(s => !s)}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-xl border text-xs font-bold transition cursor-pointer
                ${soundEnabled
                  ? 'bg-emerald-900/40 border-emerald-700/40 text-emerald-300'
                  : 'bg-slate-800 border-slate-700 text-slate-500'
                }`}
            >
              <Volume2 size={12} />
              {soundEnabled ? 'TTS Bật' : 'TTS Tắt'}
            </button>
          </div>

          {/* ── CARD GRID ── */}
          <div className={`grid ${gridCols} gap-2.5 sm:gap-3`}>
            {cards.map(card => (
              <FlipCard
                key={card.id}
                card={card}
                isFlipped={isCardFlipped(card.id)}
                isMatched={matchedIds.has(card.id)}
                onClick={handleCardClick}
                mode={mode}
                cardBackEmoji={cardBack.emoji}
                isHinted={hintIds.has(card.id)}
              />
            ))}
          </div>

          {/* Legend */}
          <div className="flex justify-center gap-4 text-[11px] text-slate-500 pt-1">
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-emerald-800/80 inline-block border border-emerald-500/50" />
              Đã Nối
            </span>
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-amber-900/60 inline-block border border-amber-400/50 ring-1 ring-yellow-400" />
              Gợi Ý
            </span>
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-slate-800 inline-block border border-slate-600" />
              Chưa Lật
            </span>
          </div>
        </>
      )}

      {/* ── VICTORY MODAL ── */}
      {isWon && (
        <VictoryModal
          score={score}
          stars={stars}
          moves={moves}
          timeElapsed={timeElapsed}
          pairs={gridSize.pairs}
          hintsUsed={hintsUsed}
          onRestart={() => startGame()}
          onNewGame={() => { setShowSettings(true); setCards([]); }}
        />
      )}

      {/* ── BOTTOM STATS ── */}
      {hasStarted && (
        <div className="mt-2 bg-slate-900/50 border border-slate-800 rounded-2xl p-3 flex flex-wrap gap-3 justify-between items-center">
          <div className="flex gap-3 text-xs text-slate-400">
            <span>🎮 Tổng ván: <strong className="text-white">{totalGamesPlayed}</strong></span>
            <span>🏆 Kỷ lục: <strong className="text-amber-300">{bestScore.toLocaleString()}</strong></span>
            <span>🔥 Combo Max: <strong className="text-yellow-300">×{maxCombo}</strong></span>
          </div>
          <button
            onClick={() => onNavigateTab?.('chinese_dict')}
            className="text-xs text-cyan-400 hover:text-cyan-200 transition cursor-pointer flex items-center gap-1 font-bold"
          >
            📖 Mở Từ Điển Tiếng Trung <ArrowRight size={12} />
          </button>
        </div>
      )}
    </div>
  );
}
