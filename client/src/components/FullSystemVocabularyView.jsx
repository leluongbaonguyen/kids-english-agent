import React, { useState, useMemo, useEffect, useRef, useCallback, useDeferredValue, Suspense } from 'react';
import { createPortal } from 'react-dom';
import {
  Volume2,
  Sparkles,
  Star,
  Search,
  Download,
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  X,
  Eye,
  BookOpen,
  Table,
  Grid,
  LayoutGrid,
  HelpCircle,
  Lock,
  ShieldCheck,
  RotateCw
} from 'lucide-react';
import {
  COURSE_LEVELS,
  VOCAB_CATEGORIES,
  VOCABULARY_DATABASE,
  getSuperDetailedVocabInfo
} from '../constants/kidsVocabularyDatabase.js';
import {
  LOGICAL_VOCAB_TOPICS,
  getLogicalTopicForItem
} from '../constants/courseCurriculum.js';
import {
  getLocalSubscriptionState,
  subscribeSubscriptionState,
  getEffectiveUserTier,
  evaluateEnglishCourseAccess,
  openSubscriptionUpgradeModal
} from '../services/subscriptionTierEngine.js';
import VocabSmartIcon from './VocabSmartIcon.jsx';
import CopyVocabButton from './CopyVocabButton.jsx';
import SuperDetailedAudioBar from './SuperDetailedAudioBar.jsx';
import FunnyExampleCard from './FunnyExampleCard.jsx';
import { VocabGridSkeleton } from './LoadingSkeleton.jsx';
import {
  speakEnglishInstant,
  speakBilingualWord,
  speakVietnamese,
  prefetchEnglishAudio,
  stopSpeaking,
  isSpeechActiveNow
} from '../services/nativeSpeechEngine.js';
import { scrollToVocabCards } from '../utils/scrollHelper.js';
import { useChildLock } from '../contexts/ChildLockContext.jsx';
import { lazyWithRetry } from '../utils/lazyWithRetry.js';
import {
  getAutopilotConfig,
  subscribeAutopilot,
  isAutopilotFeatureActive,
  saveAutopilotResume
} from '../services/systemAutopilotEngine.js';
import {
  consumeEnglishRoadmapTarget,
  ROADMAP_DEEP_LINK_EVENT
} from '../services/roadmapService.js';

const VocabDeepExamplesPanel = lazyWithRetry(() => import('./VocabDeepExamplesPanel.jsx'));

// Color themes for CEFR Levels L1 - L6
const LEVEL_THEMES = {
  L1: {
    name: 'Khởi Động (4–5 tuổi)',
    gradient: 'from-amber-500 via-orange-500 to-yellow-500',
    border: 'border-amber-400',
    bgBadge: 'bg-amber-500/20 text-amber-300 border-amber-400/40',
    badgeText: 'text-amber-300',
    icon: '🐣'
  },
  L2: {
    name: 'Cơ Bản (5–7 tuổi)',
    gradient: 'from-blue-500 via-cyan-500 to-teal-400',
    border: 'border-cyan-400',
    bgBadge: 'bg-blue-500/20 text-blue-300 border-blue-400/40',
    badgeText: 'text-cyan-300',
    icon: '🦁'
  },
  L3: {
    name: 'Mở Rộng (7–9 tuổi)',
    gradient: 'from-emerald-500 via-teal-500 to-green-400',
    border: 'border-emerald-400',
    bgBadge: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40',
    badgeText: 'text-emerald-300',
    icon: '🚀'
  },
  L4: {
    name: 'Nâng Cao (8–10 tuổi)',
    gradient: 'from-purple-500 via-pink-500 to-indigo-500',
    border: 'border-purple-400',
    bgBadge: 'bg-purple-500/20 text-purple-300 border-purple-400/40',
    badgeText: 'text-purple-300',
    icon: '👑'
  },
  L5: {
    name: 'Tiên Phong (10–12 tuổi)',
    gradient: 'from-rose-500 via-red-500 to-orange-500',
    border: 'border-rose-400',
    bgBadge: 'bg-rose-500/20 text-rose-300 border-rose-400/40',
    badgeText: 'text-rose-300',
    icon: '🌟'
  },
  L6: {
    name: 'Quốc Tế (12+ tuổi)',
    gradient: 'from-teal-500 via-cyan-500 to-sky-400',
    border: 'border-teal-400',
    bgBadge: 'bg-teal-500/20 text-teal-300 border-teal-400/40',
    badgeText: 'text-teal-300',
    icon: '🌎'
  },
  BIO: {
    name: 'Bách Khoa Động Thực Vật Toàn Cầu',
    gradient: 'from-emerald-500 via-green-500 to-teal-400',
    border: 'border-emerald-400',
    bgBadge: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40',
    badgeText: 'text-emerald-300',
    icon: '🌿'
  },
  COLOR: {
    name: 'Bách Khoa Sắc Màu Toàn Cầu',
    gradient: 'from-fuchsia-500 via-rose-500 to-amber-400',
    border: 'border-fuchsia-400',
    bgBadge: 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-400/40',
    badgeText: 'text-fuchsia-300',
    icon: '🎨'
  },
  NUM: {
    name: 'Bách Khoa Số Đếm & Thứ Tự',
    gradient: 'from-amber-500 via-emerald-500 to-cyan-500',
    border: 'border-amber-400',
    bgBadge: 'bg-amber-500/20 text-amber-300 border-amber-400/40',
    badgeText: 'text-amber-300',
    icon: '🔢'
  },
  ENC: {
    name: 'Bách Khoa Toàn Thư Thế Giới (World Encyclopedia)',
    gradient: 'from-amber-400 via-rose-500 to-indigo-600',
    border: 'border-amber-300',
    bgBadge: 'bg-gradient-to-r from-amber-500/20 via-pink-500/20 to-indigo-500/20 text-yellow-300 border-amber-400/50',
    badgeText: 'text-yellow-300',
    icon: '🌍'
  }
};

// Memoized Flashcard Item: prevents whole-grid re-renders on flip/audio & lazy-mounts heavy back-face
const VocabFlashcardItem = React.memo(function VocabFlashcardItem({
  item,
  theme,
  catInfo,
  isMastered,
  isSpeaking,
  isFlipped,
  toggleCardFlip,
  toggleMastered,
  playAudio,
  addToast,
  setActiveSpotlight
}) {
  const superDetail = useMemo(
    () => (isFlipped ? getSuperDetailedVocabInfo(item) : null),
    [isFlipped, item]
  );

  return (
    <div className="w-full h-[400px] sm:h-[415px] select-none card-flip-item group vocab-card-perf min-w-0">
      <div className={`card-flip-inner transition-transform duration-300 ${isFlipped ? 'is-flipped' : ''}`}>
        {/* ---------------- CARD FACE 1 (FRONT) ---------------- */}
        <div
          onClick={() => toggleCardFlip(item.id, item)}
          className={`card-flip-face card-flip-back rounded-2xl sm:rounded-3xl border p-3 sm:p-4 bg-slate-900 shadow-lg flex flex-col justify-between cursor-pointer overflow-hidden ${isSpeaking
            ? 'border-yellow-400 ring-2 ring-yellow-400/80'
            : 'border-slate-800 hover:border-cyan-400/80'
            }`}
        >
          {isSpeaking && (
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-yellow-400 text-slate-950 text-[10px] font-black uppercase tracking-wider shadow flex items-center gap-1 z-30">
              <Volume2 className="h-3 w-3" />
              <span>ĐANG PHÁT ÂM...</span>
            </div>
          )}

          <div className="flex items-center justify-between gap-1.5 pb-2 border-b border-slate-800/80">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black border ${theme.bgBadge}`}>
                {item.level} • {theme.icon}
              </span>
              <span className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-700">
                {item.type || 'Danh từ'}
              </span>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleMastered?.(item.id, item.word);
                }}
                className={`p-1.5 rounded-xl transition ${isMastered
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'bg-slate-800 text-slate-500 hover:text-yellow-300'
                  }`}
                title={isMastered ? 'Đã thuộc từ này' : 'Bấm để đánh dấu đã thuộc'}
              >
                <Star className={`h-4 w-4 ${isMastered ? 'fill-emerald-400 text-emerald-400' : ''}`} />
              </button>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleCardFlip(item.id, item);
                }}
                className="px-2 py-1 rounded-xl bg-pink-950/80 hover:bg-pink-900 border border-pink-500/40 text-pink-300 text-[10px] font-black flex items-center gap-1 shadow-sm transition active:scale-95"
                title="Lật thẻ 3D xem mặt sau & đọc song ngữ"
              >
                <RotateCw className="h-3 w-3" />
                <span>Lật Thẻ</span>
              </button>
            </div>
          </div>

          <div className="text-center py-2 space-y-1.5 my-auto">
            <div className="vocab-icon-stage-3d flex justify-center items-center py-1 select-none">
              <VocabSmartIcon item={item} className="w-16 h-16 sm:w-20 sm:h-20 text-6xl" />
            </div>

            <div className="min-w-0 max-w-full px-1">
              <h3 className="text-2xl sm:text-3xl font-black font-heading text-white tracking-tight group-hover:text-cyan-300 transition-colors safe-text-wrap leading-tight line-clamp-2">
                {item.word}
              </h3>
              <div className="flex items-center justify-center gap-1.5 mt-0.5 max-w-full">
                <span className="text-xs font-ipa text-cyan-300 font-bold bg-cyan-950/60 px-2 py-0.5 rounded-lg border border-cyan-500/30 truncate max-w-full">
                  {item.ipa}
                </span>
              </div>
              {item.vietnamesePhonetic && (
                <div className="text-[11px] font-bold text-pink-300 bg-pink-950/60 px-2.5 py-0.5 rounded-full inline-block border border-pink-500/30 mt-1 truncate max-w-full">
                  Đọc: "{item.vietnamesePhonetic}"
                </div>
              )}
            </div>

            <div className="text-[11px] font-bold text-amber-300/90 bg-amber-950/30 px-3 py-1 rounded-xl border border-amber-500/20 inline-flex items-center gap-1">
              <span>💡 Chạm thẻ để lật xem nghĩa & ví dụ 3D</span>
            </div>
          </div>

          <div className="text-[10px] text-slate-400 pt-2 flex items-center justify-between border-t border-slate-800/60">
            <span className="truncate max-w-[130px]">{catInfo.name || `Unit ${item.unit || 1}`}</span>
            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  playAudio(item.word, false);
                }}
                className="p-1 px-1.5 rounded-lg bg-blue-600/30 hover:bg-blue-600 text-cyan-200 hover:text-white border border-blue-500/40 transition flex items-center gap-1 shadow-sm active:scale-95 cursor-pointer"
                title="Nghe chuẩn 1.0x"
              >
                <Volume2 className="h-3.5 w-3.5" />
              </button>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  playAudio(item.word, true);
                }}
                className="px-1.5 py-0.5 rounded-lg bg-amber-600/30 hover:bg-amber-600 text-amber-200 hover:text-white border border-amber-500/40 text-[9px] font-black transition flex items-center gap-0.5 shadow-sm active:scale-95 cursor-pointer"
                title="Nghe chậm cho bé 0.75x"
              >
                <span className="text-[10px]">🐢</span>
                <span>0.75x</span>
              </button>

              <CopyVocabButton
                item={item}
                addToast={addToast}
                className="p-1 rounded-lg bg-slate-800 text-cyan-300 hover:bg-cyan-600 hover:text-white transition cursor-pointer"
                iconClassName="h-3.5 w-3.5"
              />

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveSpotlight(item);
                }}
                className="p-1 rounded-lg bg-slate-800 text-pink-300 hover:bg-pink-600 hover:text-white transition"
                title="Phóng lớn chi tiết"
              >
                <Eye className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* ---------------- CARD FACE 2 (BACK - LAZY MOUNTED WHEN FLIPPED) ---------------- */}
        <div
          onClick={() => toggleCardFlip(item.id, item)}
          className="card-flip-face card-flip-front rounded-3xl border-2 border-amber-400/80 bg-gradient-to-b from-slate-900 via-slate-950 to-indigo-950 p-4 flex flex-col justify-between cursor-pointer"
        >
          {isFlipped && (
            <>
              <div className="flex items-center justify-between gap-1.5 pb-2 border-b border-amber-500/30">
                <span className="px-2 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-400/40 flex items-center gap-1">
                  <span>🇻🇳</span> MẶT SAU CHI TIẾT
                </span>

                <div className="flex items-center gap-1">
                  <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black border ${theme.bgBadge}`}>
                    {item.level}
                  </span>
                  <CopyVocabButton
                    item={item}
                    mode="full"
                    addToast={addToast}
                    className="p-1 rounded-xl bg-slate-800 text-cyan-300 hover:bg-cyan-600 hover:text-white transition cursor-pointer"
                    iconClassName="h-3 w-3"
                  />
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleCardFlip(item.id, item);
                    }}
                    className="px-2 py-1 rounded-xl bg-amber-500 text-slate-950 text-[10px] font-black flex items-center gap-1 shadow-sm transition active:scale-95 hover:bg-amber-400"
                    title="Lật thẻ & đọc song ngữ"
                  >
                    <RotateCw className="h-3 w-3" />
                    <span>Mặt Trước</span>
                  </button>
                </div>
              </div>

              <div className="my-auto overflow-y-auto custom-scrollbar max-h-[290px] py-1 pr-1 space-y-2 text-center">
                <div className="text-xl sm:text-2xl font-black text-amber-300 font-heading bg-amber-950/60 p-2.5 rounded-2xl border border-amber-500/40 shadow-inner">
                  {item.meaning}
                </div>

                <div className="space-y-0.5">
                  <div className="text-xs font-mono-code text-cyan-300 font-bold">
                    {item.word} • {item.ipa}
                  </div>
                  {item.vietnamesePhonetic && (
                    <div className="text-[11px] font-bold text-pink-300">
                      🗣️ Đọc chuẩn: "{item.vietnamesePhonetic}"
                    </div>
                  )}
                </div>

                <div className="p-2.5 rounded-2xl bg-slate-950/80 border border-slate-800 text-[11px] text-left space-y-1">
                  <div className="font-bold text-slate-200">"{item.example}"</div>
                  <div className="text-amber-200/90 italic text-[10px]">👉 {item.exampleVi}</div>
                </div>

                <FunnyExampleCard item={item} info={superDetail} compact addToast={addToast} />

                {(superDetail?.memoryTip || superDetail?.funFact) && (
                  <div className="text-[10px] text-cyan-200/90 bg-cyan-950/40 p-1.5 rounded-xl border border-cyan-500/30 text-left line-clamp-2">
                    💡 {superDetail.memoryTip || superDetail.funFact}
                  </div>
                )}
              </div>

              <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-1.5 text-xs">
                <div className="flex items-center gap-1">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      playAudio(item.word);
                    }}
                    className="px-2.5 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500 text-cyan-300 hover:text-slate-950 border border-cyan-400/40 font-black text-[10px] flex items-center gap-1 transition active:scale-95"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>Phát Âm</span>
                  </button>
                  {item.meaning && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        speakVietnamese(item.meaning);
                      }}
                      className="px-2 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500 text-emerald-200 hover:text-slate-950 border border-emerald-400/40 font-black text-[10px] flex items-center gap-1 transition active:scale-95"
                      title="Nghe nghĩa tiếng Việt"
                    >
                      <span>🇻🇳</span>
                      <span className="hidden xs:inline">Nghĩa</span>
                    </button>
                  )}
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveSpotlight(item);
                  }}
                  className="px-2.5 py-1.5 rounded-xl bg-purple-600/30 hover:bg-purple-600 text-purple-200 hover:text-white border border-purple-400/40 font-black text-[10px] flex items-center gap-1 transition active:scale-95"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>Xem Toàn Bộ</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
});

const VocabCompactCard = React.memo(function VocabCompactCard({
  item,
  isSpeaking,
  addToast,
  setActiveSpotlight,
  playAudio
}) {
  return (
    <div
      onClick={() => {
        setActiveSpotlight(item);
        playAudio(item.word);
      }}
      className={`p-3 rounded-2xl border bg-slate-900 shadow text-center space-y-1.5 cursor-pointer transition-colors overflow-hidden min-w-0 vocab-card-perf ${isSpeaking ? 'border-yellow-400 ring-2 ring-yellow-400' : 'border-slate-800 hover:border-cyan-400'
        }`}
    >
      <div className="flex justify-center items-center py-0.5">
        <VocabSmartIcon item={item} className="w-10 h-10 text-3xl" />
      </div>
      <div className="flex items-center justify-center gap-1">
        <div className="text-sm font-black text-white truncate">{item.word}</div>
        <CopyVocabButton
          item={item}
          addToast={addToast}
          className="p-1 rounded-lg bg-slate-800/80 hover:bg-cyan-600/40 text-slate-400 hover:text-cyan-200 transition shrink-0 cursor-pointer"
          iconClassName="h-3 w-3"
        />
      </div>
      <div className="text-[10px] font-ipa text-cyan-300">{item.ipa}</div>
      <div className="text-xs font-bold text-amber-300 truncate">{item.meaning}</div>
    </div>
  );
});

export default function FullSystemVocabularyView({
  vocabList = VOCABULARY_DATABASE,
  masteredCards = [],
  toggleMastered,
  addToast,
  onOpenZoomModal,
  onNavigateTab
}) {
  const { isChildLocked, activateLock, requestUnlock, lockedTarget } = useChildLock();

  // Navigation & Filtering States (Deep-Linked Directly from Roadmap!)
  const initialRoadmapJump = useMemo(() => consumeEnglishRoadmapTarget(), []);
  const [selectedLogicalTopic, setSelectedLogicalTopic] = useState(
    () => initialRoadmapJump?.topicId || 'all'
  ); // 'all' | 12 logical domains
  const [selectedLevel, setSelectedLevel] = useState(
    () => initialRoadmapJump?.level || 'all'
  ); // 'all' | 'L1'..'L6' | BIO/COLOR/NUM/ENC
  const [selectedCategory, setSelectedCategory] = useState(
    () => initialRoadmapJump?.unitId || 'all'
  );
  const [selectedWordType, setSelectedWordType] = useState('all');
  const [masteryFilter, setMasteryFilter] = useState('all'); // 'all' | 'mastered' | 'unmastered'
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    const onRoadmapJump = (e) => {
      const detail = e?.detail;
      if (!detail || detail.kind !== 'en') return;
      consumeEnglishRoadmapTarget();
      setSelectedLogicalTopic(detail.topicId || 'all');
      setSelectedLevel(detail.level || 'all');
      setSelectedCategory(detail.unitId || 'all');
      setSelectedWordType('all');
      setMasteryFilter('all');
      setSearchQuery('');
      setCurrentPage(1);
    };
    window.addEventListener(ROADMAP_DEEP_LINK_EVENT, onRoadmapJump);
    return () => window.removeEventListener(ROADMAP_DEEP_LINK_EVENT, onRoadmapJump);
  }, []);
  const [searchQuery, setSearchQuery] = useState(() => {
    try {
      const q = sessionStorage.getItem('kids_en_search_query');
      if (q) {
        sessionStorage.removeItem('kids_en_search_query');
        return q;
      }
    } catch { }
    return '';
  });

  useEffect(() => {
    const onSearchJump = (e) => {
      const q = typeof e?.detail?.query === 'string' ? e.detail.query.trim() : '';
      if (!q) return;
      try {
        sessionStorage.removeItem('kids_en_search_query');
      } catch { }
      setSelectedLogicalTopic('all');
      setSelectedLevel('all');
      setSelectedCategory('all');
      setSelectedWordType('all');
      setMasteryFilter('all');
      setSearchQuery(q);
    };
    window.addEventListener('kids-open-en-search', onSearchJump);
    return () => window.removeEventListener('kids-open-en-search', onSearchJump);
  }, []);
  const [viewMode, setViewMode] = useState('detailed_cards'); // 'detailed_cards' | 'data_table' | 'compact_grid'

  // 3D Card Flip States for Ultra-Detailed Flashcards
  const [flippedCards, setFlippedCards] = useState({});
  const [flipAllMode, setFlipAllMode] = useState(false);

  const toggleCardFlip = useCallback((cardKey, item) => {
    setFlippedCards(prev => ({
      ...prev,
      [cardKey]: prev[cardKey] !== undefined ? !prev[cardKey] : !flipAllMode
    }));
    if (item?.word || item?.meaning) {
      const clean = (item.word || '').toLowerCase();
      setSpeakingWord(clean);
      speakBilingualWord(item, {
        onStart: () => setSpeakingWord(clean),
        onEnd: () => setSpeakingWord(null)
      });
    }
  }, [flipAllMode]);

  // If locked to a specific level and category, keep it locked
  useEffect(() => {
    if (isChildLocked && lockedTarget?.category) {
      if (selectedCategory !== lockedTarget.category) {
        setSelectedCategory(lockedTarget.category);
      }
      if (lockedTarget.level && selectedLevel !== lockedTarget.level) {
        setSelectedLevel(lockedTarget.level);
      }
    }
  }, [isChildLocked, lockedTarget]);

  // Pagination & Display limit
  const [pageSize, setPageSize] = useState(24); // 24 | 48 | 96 | 9999 (All)
  const [currentPage, setCurrentPage] = useState(1);
  const cardsTopRef = useRef(null);

  // Spotlight Zoom Modal State
  const [activeSpotlight, setActiveSpotlight] = useState(null);

  // Lock body scroll when activeSpotlight modal is open to ensure clean layering
  useEffect(() => {
    if (activeSpotlight) {
      const orig = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = orig;
      };
    }
  }, [activeSpotlight]);

  // Audio & Speech Synthesis
  const [speakingWord, setSpeakingWord] = useState(null);
  const [isAutoPlay, setIsAutoPlay] = useState(false);
  const [autoPlaySeconds, setAutoPlaySeconds] = useState(5);
  const [autoPlayTimer, setAutoPlayTimer] = useState(5);

  // Quick lookup category map
  const categoryMap = useMemo(() => {
    const map = {};
    VOCAB_CATEGORIES.forEach((cat) => {
      map[cat.id] = cat;
    });
    return map;
  }, []);

  // Category options filtered by level if specific level chosen
  const availableCategories = useMemo(() => {
    if (selectedLevel === 'all') {
      return VOCAB_CATEGORIES.filter((c) => c.id !== 'all');
    }
    return VOCAB_CATEGORIES.filter((c) => c.level === selectedLevel);
  }, [selectedLevel]);

  // Audio Play function with 0ms instant native English speech engine
  const playAudio = useCallback((text, slow = false) => {
    if (!text) return;
    const clean = text.toLowerCase();
    setSpeakingWord(clean);
    speakEnglishInstant(text, {
      slow,
      onStart: () => setSpeakingWord(clean),
      onEnd: () => setSpeakingWord(null)
    });
  }, []);

  // Filter Logic: 100% Unlocked, High Performance (Deferred search + O(1) mastery lookup + 12 Logical Topics)
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const masteredSet = useMemo(() => new Set(masteredCards), [masteredCards]);

  const topicWordCounts = useMemo(() => {
    const counts = {};
    const source = Array.isArray(vocabList) && vocabList.length > 0 ? vocabList : VOCABULARY_DATABASE;
    for (const item of source) {
      const tid = getLogicalTopicForItem(item);
      if (tid) counts[tid] = (counts[tid] || 0) + 1;
    }
    return counts;
  }, [vocabList]);

  const filteredList = useMemo(() => {
    const source = Array.isArray(vocabList) && vocabList.length > 0 ? vocabList : VOCABULARY_DATABASE;
    const q = (deferredSearchQuery || '').toLowerCase().trim();

    return source.filter((item) => {
      if (!item) return false;

      // Logical Super-Topic filter
      if (selectedLogicalTopic !== 'all' && getLogicalTopicForItem(item) !== selectedLogicalTopic) return false;

      // Level filter
      if (selectedLevel !== 'all' && item.level !== selectedLevel) return false;

      // Category filter
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;

      // Word type filter
      if (selectedWordType !== 'all' && item.type !== selectedWordType) return false;

      // Mastery filter (O(1) Set lookup)
      const isMastered = masteredSet.has(item.id) || masteredSet.has(item.word);
      if (masteryFilter === 'mastered' && !isMastered) return false;
      if (masteryFilter === 'unmastered' && isMastered) return false;

      // Search query
      if (q) {
        const wordMatch = (item.word || '').toLowerCase().includes(q);
        const meaningMatch = (item.meaning || '').toLowerCase().includes(q);
        const ipaMatch = (item.ipa || '').toLowerCase().includes(q);
        const phoneticMatch = (item.vietnamesePhonetic || '').toLowerCase().includes(q);
        const exampleMatch = (item.example || '').toLowerCase().includes(q);
        const catName = categoryMap[item.category]?.name || '';
        const catMatch = catName.toLowerCase().includes(q);

        if (!wordMatch && !meaningMatch && !ipaMatch && !phoneticMatch && !exampleMatch && !catMatch) {
          return false;
        }
      }

      return true;
    });
  }, [vocabList, selectedLogicalTopic, selectedLevel, selectedCategory, selectedWordType, masteryFilter, deferredSearchQuery, masteredSet, categoryMap]);

  // Reset page when filters change and scroll up to the top of cards
  const isFilterInitialMount = useRef(true);
  useEffect(() => {
    if (isFilterInitialMount.current) {
      isFilterInitialMount.current = false;
      return;
    }
    setCurrentPage(1);
    scrollToVocabCards(cardsTopRef, 85);
  }, [selectedLogicalTopic, selectedLevel, selectedCategory, selectedWordType, masteryFilter, searchQuery, pageSize]);

  // Automatically scroll to the top of vocabulary cards when currentPage changes
  const isPageInitialMount = useRef(true);
  useEffect(() => {
    if (isPageInitialMount.current) {
      isPageInitialMount.current = false;
      return;
    }
    scrollToVocabCards(cardsTopRef, 85);
  }, [currentPage]);

  // Pagination calculation
  const totalPages = Math.ceil(filteredList.length / (pageSize === 9999 ? 999999 : pageSize)) || 1;
  const paginatedList = useMemo(() => {
    if (pageSize === 9999) return filteredList;
    const start = (currentPage - 1) * pageSize;
    return filteredList.slice(start, start + pageSize);
  }, [filteredList, currentPage, pageSize]);

  // Progressive Chunked Loading Guard: streams 24 items at a time to prevent DOM overflow & UI breakage
  const CHUNK_BATCH_SIZE = 24;
  const [renderLimit, setRenderLimit] = useState(CHUNK_BATCH_SIZE);
  const [isChunkLoading, setIsChunkLoading] = useState(false);
  const loadMoreSentinelRef = useRef(null);

  useEffect(() => {
    setRenderLimit(Math.min(CHUNK_BATCH_SIZE, paginatedList.length));
    setIsChunkLoading(false);
  }, [paginatedList, viewMode]);

  const visibleList = useMemo(
    () => paginatedList.slice(0, renderLimit),
    [paginatedList, renderLimit]
  );
  const hasMoreInChunk = renderLimit < paginatedList.length;

  useEffect(() => {
    if (!hasMoreInChunk || isChunkLoading || typeof IntersectionObserver === 'undefined') return;
    const el = loadMoreSentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setRenderLimit((prev) => Math.min(paginatedList.length, prev + CHUNK_BATCH_SIZE));
        }
      },
      { rootMargin: '260px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasMoreInChunk, isChunkLoading, paginatedList.length]);

  const activeSpotlightRef = useRef(activeSpotlight);
  activeSpotlightRef.current = activeSpotlight;

  // Full-System Autopilot: lookahead prefetch + 0ms instant Spotlight English pronunciation
  useEffect(() => {
    if (!activeSpotlight?.word) return;
    saveAutopilotResume('flashcards', {
      tab: 'flashcards',
      title: `Từ Vựng Anh 3D • ${activeSpotlight.word}`,
      subtitle: activeSpotlight.meaning || 'Kho từ vựng 3D tương tác',
      icon: '🌟'
    });
    const curIdx = filteredList.findIndex((w) => w.id === activeSpotlight.id);
    if (curIdx >= 0) {
      const nextWords = [];
      for (let off = 0; off <= 3; off += 1) {
        const w = filteredList[(curIdx + off) % filteredList.length];
        if (w?.word) nextWords.push(w.word);
      }
      if (nextWords.length > 0) prefetchEnglishAudio(nextWords, { limit: 6, concurrency: 2 });
    }
    if (!isAutoPlay && isAutopilotFeatureActive('autoSpeak')) {
      playAudio(activeSpotlight.word, false);
    }
  }, [activeSpotlight?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    return subscribeAutopilot((cfg) => {
      if (cfg.vocabSlideSeconds) setAutoPlaySeconds(cfg.vocabSlideSeconds);
    });
  }, []);

  // Autoplay Slideshow Effect (side effects outside setState updater — safe under StrictMode)
  useEffect(() => {
    let interval = null;
    if (isAutoPlay && filteredList.length > 0) {
      let secs = autoPlaySeconds;
      setAutoPlayTimer(secs);
      interval = setInterval(() => {
        if (typeof document !== 'undefined' && document.hidden) return;
        // STRICT FINISH-BEFORE-SWITCH: hold slideshow cleanly until current card finishes speaking!
        if (isSpeechActiveNow()) {
          secs = Math.max(1, secs);
          setAutoPlayTimer(secs);
          return;
        }
        secs -= 1;
        if (secs <= 0) {
          secs = autoPlaySeconds;
          const cur = activeSpotlightRef.current;
          const curIdx = cur ? filteredList.findIndex((w) => w.id === cur.id) : -1;
          const nextIdx = (curIdx + 1) % filteredList.length;
          const nextWord = filteredList[nextIdx];
          if (nextWord) {
            setActiveSpotlight(nextWord);
            playAudio(nextWord.word, false);
          }
        }
        setAutoPlayTimer(secs);
      }, 1000);
    } else {
      setAutoPlayTimer(autoPlaySeconds);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isAutoPlay, autoPlaySeconds, filteredList, playAudio]);

  // Trigger Excel File Download
  const handleDownloadExcel = () => {
    try {
      const link = document.createElement('a');
      link.href = '/Kids_English_Vocabulary_Full_Database.xlsx';
      link.download = 'Kids_English_Vocabulary_Full_Database.xlsx';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      if (addToast) {
        addToast(`📥 Đang tải xuống file Excel: Kids_English_Vocabulary_Full_Database.xlsx (${vocabList.length} từ)!`, 'success');
      }
    } catch (e) {
      console.error(e);
      if (addToast) addToast('Lỗi tải file Excel!', 'error');
    }
  };

  // Keyboard navigation for Spotlight Modal (respects Child Lock & stops autoplay on close)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!activeSpotlight) return;
      if (e.key === 'Escape') {
        if (isChildLocked) {
          requestUnlock(() => {
            setIsAutoPlay(false);
            setActiveSpotlight(null);
          }, 'Bé nhấn ESC để đóng chi tiết từ vựng');
          return;
        }
        setIsAutoPlay(false);
        setActiveSpotlight(null);
      } else if (e.key === 'ArrowRight') {
        const curIdx = filteredList.findIndex((w) => w.id === activeSpotlight.id);
        if (curIdx >= 0 && curIdx < filteredList.length - 1) {
          const next = filteredList[curIdx + 1];
          setActiveSpotlight(next);
          playAudio(next.word);
        }
      } else if (e.key === 'ArrowLeft') {
        const curIdx = filteredList.findIndex((w) => w.id === activeSpotlight.id);
        if (curIdx > 0) {
          const prev = filteredList[curIdx - 1];
          setActiveSpotlight(prev);
          playAudio(prev.word);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeSpotlight, filteredList, playAudio]);

  // Overall Statistics Counts
  const stats = useMemo(() => {
    const total = vocabList.length || 900;
    const mastered = masteredCards.length;
    const pct = Math.min(100, Math.round((mastered / total) * 100));

    const levelCounts = {};
    COURSE_LEVELS.forEach((lvl) => {
      levelCounts[lvl.id] = 0;
    });
    vocabList.forEach((v) => {
      if (v?.level && levelCounts[v.level] !== undefined) {
        levelCounts[v.level]++;
      }
    });

    return { total, mastered, pct, levelCounts };
  }, [vocabList, masteredCards]);

  return (
    <div className="cq-container w-full mx-auto space-y-3 sm:space-y-6 animate-fadeIn pb-6 sm:pb-12 select-none">
      {/* 1. COMPACT COMMAND HEADER & COLLAPSIBLE MOBILE LEVEL/TOOLS DRAWER */}
      <div className="relative rounded-2xl sm:rounded-3xl border border-cyan-400/35 bg-gradient-to-r from-slate-950/95 via-indigo-950/90 to-slate-950/95 p-2 sm:p-5 shadow-lg overflow-hidden space-y-2 sm:space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0 text-left flex-1">
            <div className="flex items-center gap-1.5 min-w-0">
              <h1 className="text-xs sm:text-xl md:text-2xl font-black font-heading text-white tracking-tight truncate">
                Anh 3D ({(stats.total || vocabList.length).toLocaleString()})
              </h1>
              <span className="px-1.5 sm:px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-[9.5px] sm:text-[10.5px] font-black font-mono-code shrink-0">
                ⭐ {stats.pct}%
              </span>
            </div>
            <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5 hidden sm:block">
              Cấp độ L1–L6 &amp; Bách khoa BIO, COLOR, NUM, ENC • IPA, phát âm chuẩn &amp; chấm điểm AI.
            </p>
          </div>

          {/* Mobile Single-Row Core Trigger (Tự đọc + Collapsed Drawer for 10 Levels & Tools) */}
          <div className="flex sm:hidden items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => {
                const next = !isAutoPlay;
                setIsAutoPlay(next);
                if (next && filteredList.length > 0) {
                  const target = filteredList[0];
                  setActiveSpotlight(target);
                  playAudio(target.word);
                }
              }}
              className={`px-2 py-1 rounded-lg font-black text-[10px] border cursor-pointer whitespace-nowrap ${
                isAutoPlay ? 'bg-amber-400 text-slate-950 border-yellow-200' : 'bg-white/10 text-white border-white/15'
              }`}
            >
              {isAutoPlay ? `⏸ ${autoPlayTimer}s` : '▶ Đọc'}
            </button>
            <button
              type="button"
              data-mobile-vocab-more-tabs="true"
              onClick={() => setMobileNavOpen((v) => !v)}
              className={`px-2 py-1 rounded-lg font-black text-[10px] border cursor-pointer whitespace-nowrap ${
                mobileNavOpen ? 'bg-cyan-400 text-slate-950 border-cyan-200' : 'bg-white/10 text-cyan-200 border-white/15'
              }`}
            >
              {mobileNavOpen ? '▲ Ẩn' : `▾ ${selectedLevel === 'all' ? 'Cấp độ' : selectedLevel}`}
            </button>
          </div>

          {/* Desktop Action Strip (Hidden inside collapsed drawer on mobile!) */}
          <div data-even-mobile="true" className={`${mobileNavOpen ? 'hidden' : 'hidden'} sm:flex sm:items-center sm:justify-end gap-1.5 shrink-0 w-auto`}>
            <button
              onClick={() => {
                const next = !isAutoPlay;
                setIsAutoPlay(next);
                if (next && filteredList.length > 0) {
                  const target = filteredList[0];
                  setActiveSpotlight(target);
                  playAudio(target.word);
                }
                if (addToast) {
                  addToast(
                    next ? `▶️ Đã bật tự động đọc từ theo chu kỳ ${autoPlaySeconds}s!` : '⏸️ Đã tạm dừng tự động đọc.',
                    next ? 'success' : 'info'
                  );
                }
              }}
              className={`min-h-[38px] sm:min-h-0 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl font-black text-[11px] transition cursor-pointer border whitespace-nowrap ${isAutoPlay
                ? 'bg-gradient-to-r from-amber-400 to-pink-500 text-slate-950 border-yellow-200'
                : 'bg-slate-900 border-slate-700 text-slate-200 hover:text-white hover:border-pink-400'
                }`}
            >
              {isAutoPlay ? (
                <>
                  <Pause className="h-3.5 w-3.5 fill-slate-950 shrink-0" />
                  <span>Dừng ({autoPlayTimer}s)</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 fill-white shrink-0" />
                  <span>Tự đọc</span>
                </>
              )}
            </button>

            {onNavigateTab && (
              <button
                type="button"
                onClick={() => onNavigateTab('memory_game')}
                className="child-lock-hide min-h-[38px] sm:min-h-0 flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-xl bg-purple-600/25 hover:bg-purple-600/45 border border-pink-400/35 text-pink-100 font-black text-[11px] transition cursor-pointer whitespace-nowrap"
              >
                <span>🃏</span>
                <span>Lật Thẻ</span>
              </button>
            )}

            {onNavigateTab && (
              <button
                type="button"
                onClick={() => {
                  try {
                    sessionStorage.setItem('kids_phonetics_target_tab', 'en');
                    window.dispatchEvent(new CustomEvent('kids-open-phonetics-tab', { detail: { tab: 'en' } }));
                  } catch { }
                  onNavigateTab('phonetics');
                }}
                className="child-lock-hide min-h-[38px] sm:min-h-0 flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-xl bg-cyan-600/20 hover:bg-cyan-600/40 border border-cyan-400/35 text-cyan-200 font-black text-[11px] transition cursor-pointer whitespace-nowrap"
              >
                <span>🗣️</span>
                <span>44 IPA</span>
              </button>
            )}

            <button
              onClick={handleDownloadExcel}
              className="child-lock-hide min-h-[38px] sm:min-h-0 flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/40 border border-emerald-400/35 text-emerald-200 font-black text-[11px] transition cursor-pointer whitespace-nowrap"
              title="Tải file Excel toàn bộ từ vựng"
            >
              <Download className="h-3.5 w-3.5 shrink-0" />
              <span>Excel</span>
            </button>
          </div>
        </div>

        {/* Exact 5×2 Symmetric Level Grid (Strict Level-1 Lock + 3-Tier Plan Gates!) */}
        <div className={`${mobileNavOpen ? 'grid' : 'hidden sm:grid'} grid-cols-5 lg:grid-cols-10 gap-1 sm:gap-1.5 pt-2 border-t border-white/[0.08]`}>
          {COURSE_LEVELS.map((lvl) => {
            const theme = LEVEL_THEMES[lvl.id] || LEVEL_THEMES.L1;
            const count = stats.levelCounts[lvl.id] || 150;
            const isSelected = selectedLevel === lvl.id;
            const subSnap = getLocalSubscriptionState();
            let curUser = null;
            try { curUser = JSON.parse(localStorage.getItem('v5_user_info') || 'null'); } catch {}
            const isAdmin = curUser?.role === 'admin' && !subSnap?.previewTierOverride;
            const effTier = getEffectiveUserTier(curUser);
            const lvlMetrics = {};
            for (const lvId of ['L1', 'L2', 'L3', 'L4', 'L5', 'L6']) {
              const totalInLv = stats.levelCounts?.[lvId] || 1;
              const masteredInLv = vocabList.filter((w) => w.level === lvId && masteredSet.has(w.id)).length;
              const pct = Math.round((masteredInLv / totalInLv) * 100);
              lvlMetrics[lvId] = { pct, isCompleted: pct >= (subSnap?.billingConfig?.enAutoUnlockThresholdPct || 80) };
            }
            const access = evaluateEnglishCourseAccess({
              trackId: lvl.id,
              userTier: effTier,
              isAdmin,
              strictSequentialLock: subSnap?.billingConfig?.strictSequentialLock !== false,
              thresholdPct: subSnap?.billingConfig?.enAutoUnlockThresholdPct || 80,
              unlockedLevels: curUser?.unlockedLevels || { L1: true, L2: false, L3: false, L4: false, L5: false, L6: false },
              trackMetrics: lvlMetrics
            });
            const isLockedLevel = !access.allowed;

            return (
              <button
                key={lvl.id}
                onClick={() => {
                  if (isLockedLevel) {
                    if (access.reason === 'need_tier') {
                      openSubscriptionUpgradeModal({ tier: access.requiredTier, reason: access.summaryText });
                    } else {
                      addToast?.(`🔒 ${access.summaryText}`, 'info');
                    }
                    return;
                  }
                  if (isChildLocked && selectedLevel !== lvl.id) {
                    requestUnlock(() => {
                      setSelectedLevel(isSelected ? 'all' : lvl.id);
                      setSelectedCategory('all');
                    }, `Bé muốn đổi Cấp độ sang ${lvl.id}`);
                    return;
                  }
                  setSelectedLevel(isSelected ? 'all' : lvl.id);
                  setSelectedCategory('all');
                }}
                className={`flex flex-col items-center justify-center gap-0.5 px-1 py-1.5 sm:p-2 rounded-xl border transition text-center cursor-pointer min-w-0 ${isLockedLevel
                  ? 'bg-slate-950/60 border-pink-400/25 text-slate-400 opacity-75 hover:opacity-100'
                  : isSelected
                    ? `bg-gradient-to-r ${theme.gradient} text-slate-950 font-black shadow-md border-white`
                    : 'bg-slate-900/75 border-slate-800 text-slate-300 hover:border-pink-400/60 hover:bg-slate-900'
                  }`}
                title={isLockedLevel ? access.summaryText : lvl.name}
              >
                <span className="text-sm sm:text-base shrink-0 leading-none">{isLockedLevel ? '🔒' : lvl.icon}</span>
                <div className="min-w-0 leading-tight">
                  <div className="text-[10px] sm:text-[11px] font-black whitespace-nowrap">{lvl.id}</div>
                  <div className={`text-[9px] sm:text-[9.5px] font-mono-code ${isSelected && !isLockedLevel ? 'text-slate-900 font-bold' : 'text-slate-400'}`}>
                    {isLockedLevel ? access.tierMeta.icon : count}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. SMART CONTROLS & FILTER BAR                                            */}
      {/* ========================================================================= */}
      <div className="rounded-2xl sm:rounded-3xl border border-slate-800 bg-slate-950/95 p-3 sm:p-5 shadow-xl space-y-3 sm:space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2.5 sm:gap-3">
          {/* Live Search Box */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder={`Tìm nhanh trong ${vocabList.length} từ Anh–Việt, IPA...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl sm:rounded-2xl border border-slate-700 bg-slate-900 pl-10 pr-9 py-2 sm:py-2.5 text-xs text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none transition font-medium"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* View Mode Switcher — Even balanced segments on mobile */}
          <div data-even-mobile="true" className="grid grid-cols-2 sm:flex sm:items-center justify-center gap-1 bg-slate-900 p-1 rounded-xl sm:rounded-2xl border border-slate-800 shrink-0 w-full sm:w-auto">
            <button
              onClick={() => setViewMode('detailed_cards')}
              className={`min-h-[36px] sm:min-h-0 flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg sm:rounded-xl text-[11px] sm:text-xs font-black transition cursor-pointer ${viewMode === 'detailed_cards'
                ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
                }`}
              title="Chế độ Thẻ Siêu Chi Tiết"
            >
              <LayoutGrid className="h-3.5 w-3.5 shrink-0" />
              <span>Thẻ 3D</span>
            </button>

            <button
              onClick={() => setViewMode('data_table')}
              className={`min-h-[36px] sm:min-h-0 flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg sm:rounded-xl text-[11px] sm:text-xs font-black transition cursor-pointer ${viewMode === 'data_table'
                ? 'bg-gradient-to-r from-pink-600 to-purple-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
                }`}
              title="Chế độ Bảng Toàn Bộ CSDL"
            >
              <Table className="h-3.5 w-3.5 shrink-0" />
              <span>Bảng</span>
            </button>

            <button
              onClick={() => setViewMode('compact_grid')}
              className={`min-h-[36px] sm:min-h-0 flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg sm:rounded-xl text-[11px] sm:text-xs font-black transition cursor-pointer ${viewMode === 'compact_grid'
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
                }`}
              title="Chế độ Lưới Thu Gọn"
            >
              <Grid className="h-3.5 w-3.5 shrink-0" />
              <span>Thu Gọn</span>
            </button>

            {viewMode === 'detailed_cards' && (
              <button
                onClick={() => {
                  stopSpeaking();
                  setFlipAllMode(prev => !prev);
                  setFlippedCards({});
                }}
                className={`min-h-[36px] sm:min-h-0 flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg sm:rounded-xl text-[11px] sm:text-xs font-black transition cursor-pointer border ${flipAllMode
                  ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 border-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.5)]'
                  : 'bg-slate-800 border-slate-700 text-amber-300 hover:text-white hover:border-amber-400'
                  }`}
                title="Lật đồng loạt tất cả các thẻ: Mặt Trước (Từ Tiếng Anh) / Mặt Sau (Nghĩa Tiếng Việt & Chi Tiết)"
              >
                <RotateCw className="h-3.5 w-3.5 shrink-0" />
                <span>{flipAllMode ? 'Hiện Từ' : 'Lật Hết'}</span>
              </button>
            )}
          </div>
        </div>

        {/* ========================================================================= */}
        {/* Symmetrical 4-Filter Grid (2 cols on mobile, 4 cols on desktop)          */}
        {/* ========================================================================= */}
        <div className="pt-3 border-t border-slate-900 space-y-3">
          {/* 12 Logical Super-Topics Bar (1,500 Words Partitioned Logically - 2x6 / 3x4 / 4x3 / 6x2 Equal Grid) */}
          <div className="space-y-2.5">
            <div className="flex flex-col sm:flex-row items-center justify-center sm:justify-between gap-2 text-[11px] font-bold text-slate-400 text-center">
              <span className="flex items-center justify-center gap-1.5 text-cyan-300 font-black uppercase tracking-wider">
                <span>🗂️</span>
                <span>12 Chủ Đề Logic Riêng Biệt ({(stats.total || vocabList.length).toLocaleString()} Từ)</span>
              </span>
              <button
                type="button"
                onClick={() => setSelectedLogicalTopic('all')}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-black transition shrink-0 cursor-pointer border touch-anchor-btn ${selectedLogicalTopic === 'all'
                  ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white border-cyan-400 shadow'
                  : 'bg-slate-900 text-pink-300 hover:text-white border-slate-700 hover:border-pink-400/50'
                  }`}
              >
                {selectedLogicalTopic === 'all'
                  ? `🌈 Đang xem tất cả (${vocabList?.length || VOCABULARY_DATABASE.length})`
                  : `✕ Bỏ lọc • Tất cả (${vocabList?.length || VOCABULARY_DATABASE.length})`}
              </button>
            </div>
            <div data-even-grid="true" className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2 pb-1">
              {LOGICAL_VOCAB_TOPICS.map((topic) => {
                const isActive = selectedLogicalTopic === topic.id;
                const count = topicWordCounts[topic.id] || 0;
                return (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => setSelectedLogicalTopic(isActive ? 'all' : topic.id)}
                    className={`w-full px-2.5 py-2 rounded-xl text-[11px] font-bold transition cursor-pointer border flex flex-col items-center justify-center gap-0.5 text-center touch-anchor-btn ${isActive
                      ? `bg-gradient-to-r ${topic.color} text-white border-white/50 shadow-md`
                      : 'bg-slate-900 text-slate-300 hover:text-white border-slate-800 hover:border-slate-700'
                      }`}
                    title={topic.description}
                  >
                    <span className="flex items-center gap-1 min-w-0 truncate">
                      <span className="shrink-0">{topic.icon}</span>
                      <span className="truncate">{topic.shortName}</span>
                    </span>
                    <span className="text-[9.5px] opacity-80 font-mono-code shrink-0">({count})</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-2.5">
            {/* 1. Level Filter */}
            <div className="relative">
              <select
                value={selectedLevel}
                onChange={(e) => {
                  const newLvl = e.target.value;
                  if (isChildLocked && newLvl !== selectedLevel) {
                    requestUnlock(() => {
                      setSelectedLevel(newLvl);
                      setSelectedCategory('all');
                    }, `Bé muốn đổi sang Cấp độ ${newLvl}`);
                    return;
                  }
                  setSelectedLevel(newLvl);
                  setSelectedCategory('all');
                }}
                className="w-full h-10 bg-slate-900/90 border border-slate-700/80 hover:border-cyan-400/60 focus:border-cyan-400 text-white rounded-xl sm:rounded-2xl px-2.5 sm:px-3 text-xs font-bold focus:outline-none transition shadow-inner truncate cursor-pointer"
              >
                <option value="all">🌟 Tất Cả Cấp Độ ({stats.total || vocabList.length} Từ)</option>
                {COURSE_LEVELS.map((lvl) => (
                  <option key={lvl.id} value={lvl.id}>
                    {lvl.icon} {lvl.id} • {lvl.name.split(':')[0].replace('Cấp độ ', '').replace('Chuyên Đề: ', '')} ({stats.levelCounts?.[lvl.id] || 0} Từ)
                  </option>
                ))}
              </select>
            </div>

            {/* 2. Category / Topic Filter */}
            <div className="relative">
              <select
                value={selectedCategory}
                onChange={(e) => {
                  const newCat = e.target.value;
                  if (isChildLocked && newCat !== selectedCategory) {
                    requestUnlock(() => {
                      setSelectedCategory(newCat);
                    }, 'Bé muốn đổi sang chủ đề khác');
                    return;
                  }
                  setSelectedCategory(newCat);
                }}
                className="w-full h-10 bg-slate-900/90 border border-slate-700/80 hover:border-cyan-400/60 focus:border-cyan-400 text-white rounded-xl sm:rounded-2xl px-2.5 sm:px-3 text-xs font-bold focus:outline-none transition shadow-inner truncate cursor-pointer"
              >
                <option value="all">🌈 Tất Cả {availableCategories.length} Chủ Đề</option>
                {availableCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.icon} {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* 3. Word Type Filter */}
            <div className="relative">
              <select
                value={selectedWordType}
                onChange={(e) => setSelectedWordType(e.target.value)}
                className="w-full h-10 bg-slate-900/90 border border-slate-700/80 hover:border-cyan-400/60 focus:border-cyan-400 text-white rounded-xl sm:rounded-2xl px-2.5 sm:px-3 text-xs font-bold focus:outline-none transition shadow-inner truncate cursor-pointer"
              >
                <option value="all">🔤 Mọi Loại Từ</option>
                <option value="Danh từ">🏷️ Danh từ (Noun)</option>
                <option value="Động từ">⚡ Động từ (Verb)</option>
                <option value="Tính từ">🎨 Tính từ (Adjective)</option>
                <option value="Cụm từ">💬 Cụm từ (Phrase)</option>
              </select>
            </div>

            {/* 4. Mastery Status Filter */}
            <div className="relative">
              <select
                value={masteryFilter}
                onChange={(e) => setMasteryFilter(e.target.value)}
                className={`w-full h-10 border rounded-xl sm:rounded-2xl px-2.5 sm:px-3 text-xs font-bold focus:outline-none transition shadow-inner truncate cursor-pointer ${masteryFilter === 'mastered'
                  ? 'bg-emerald-950/70 border-emerald-500/60 text-emerald-300'
                  : masteryFilter === 'unmastered'
                    ? 'bg-amber-950/70 border-amber-500/60 text-amber-300'
                    : 'bg-slate-900/90 border-slate-700/80 text-white hover:border-cyan-400/60 focus:border-cyan-400'
                  }`}
              >
                <option value="all">⭐ Tất Cả Trạng Thái</option>
                <option value="mastered">✅ Chỉ Từ Đã Thuộc ({masteredCards.length})</option>
                <option value="unmastered">⏳ Chỉ Từ Chưa Thuộc ({Math.max(0, (stats.total || vocabList.length) - masteredCards.length)})</option>
              </select>
            </div>
          </div>

          {/* Unified Action & Status Bar (Evenly Balanced 3-Zone Grid) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 items-center gap-2.5 pt-2.5 border-t border-slate-900/80">
            {/* Left: Results Count & Quick Reset Filter */}
            <div className="flex items-center justify-center lg:justify-start gap-2 text-xs">
              <span className="font-medium text-slate-400 whitespace-nowrap">
                Đang hiển thị: <strong className="text-cyan-300 font-black">{filteredList.length}</strong> / {stats.total || vocabList.length} từ
              </span>

              {(selectedLogicalTopic !== 'all' || selectedLevel !== 'all' || selectedCategory !== 'all' || selectedWordType !== 'all' || masteryFilter !== 'all' || searchQuery) && (
                <button
                  onClick={() => {
                    if (isChildLocked) {
                      requestUnlock(() => {
                        setSelectedLogicalTopic('all');
                        setSelectedLevel('all');
                        setSelectedCategory('all');
                        setSelectedWordType('all');
                        setMasteryFilter('all');
                        setSearchQuery('');
                      }, 'Bé muốn đặt lại toàn bộ bộ lọc');
                      return;
                    }
                    setSelectedLogicalTopic('all');
                    setSelectedLevel('all');
                    setSelectedCategory('all');
                    setSelectedWordType('all');
                    setMasteryFilter('all');
                    setSearchQuery('');
                  }}
                  className="text-[11px] font-bold text-pink-400 hover:text-pink-300 hover:underline cursor-pointer flex items-center gap-0.5 ml-1 transition"
                  title="Xóa bộ lọc để xem toàn bộ từ vựng"
                >
                  <X className="h-3 w-3" /> Đặt lại
                </button>
              )}
            </div>

            {/* Center/Action: Quick Child Lock for this Topic */}
            <button
              onClick={() => {
                if (isChildLocked) {
                  requestUnlock(null, 'Phụ huynh mở khóa chủ đề này');
                } else {
                  const catName = categoryMap[selectedCategory]?.name || (selectedLevel !== 'all' ? `Cấp độ ${selectedLevel}` : 'Toàn bộ từ vựng');
                  activateLock({
                    type: 'vocabulary_topic',
                    title: catName,
                    level: selectedLevel,
                    category: selectedCategory
                  });
                }
              }}
              className={`justify-self-center flex items-center justify-center gap-1.5 px-3.5 py-2 sm:py-1.5 rounded-xl text-xs font-black transition-colors cursor-pointer shadow-md ${isChildLocked
                ? 'bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 border border-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.6)]'
                : 'bg-gradient-to-r from-amber-950/70 via-slate-900 to-slate-900 border border-amber-500/40 text-amber-300 hover:text-white hover:border-amber-400'
                }`}
              title={isChildLocked ? "Chủ đề đang bị khóa cho bé học - Bấm để Phụ huynh mở khóa" : "Khóa chủ đề này cho bé học - Bé chỉ học từ vựng trong này và không thể thoát ra"}
            >
              {isChildLocked ? <Lock className="h-3.5 w-3.5 text-slate-950" /> : <ShieldCheck className="h-3.5 w-3.5 text-amber-400" />}
              <span className="whitespace-nowrap">
                {isChildLocked
                  ? `ĐÃ KHÓA: ${categoryMap[selectedCategory]?.name || (selectedLevel !== 'all' ? `CẤP ĐỘ ${selectedLevel}` : 'TOÀN BỘ')}`
                  : `Khóa ${selectedCategory !== 'all' ? (categoryMap[selectedCategory]?.name || 'Chủ Đề Này') : selectedLevel !== 'all' ? `Cấp Độ ${selectedLevel}` : 'Chủ Đề'} Cho Bé Học`}
              </span>
            </button>

            {/* Right: Copy Page + Page Size Selector */}
            <div className="flex flex-wrap items-center justify-center lg:justify-end gap-2 shrink-0">
              <CopyVocabButton
                list={paginatedList}
                label={`Chép Trang (${paginatedList.length})`}
                addToast={addToast}
                className="flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-cyan-950/80 hover:bg-cyan-600/40 border border-cyan-500/40 text-cyan-200 hover:text-white text-[11px] font-black transition shadow-sm active:scale-95 cursor-pointer"
              />
              <div className="flex flex-wrap items-center justify-center gap-1 bg-slate-900/90 p-1 rounded-xl border border-slate-800 text-[10.5px] sm:text-[11px] font-bold">
                <span className="text-[10px] text-slate-500 uppercase tracking-wider px-1.5 hidden xl:inline">Xem:</span>
                {[24, 48, 96, 9999].map((size) => (
                  <button
                    key={size}
                    onClick={() => setPageSize(size)}
                    className={`px-2 py-1 rounded-lg transition whitespace-nowrap cursor-pointer ${pageSize === size ? 'bg-cyan-600 text-white font-black shadow-sm' : 'text-slate-400 hover:text-white'
                      }`}
                  >
                    {size === 9999 ? 'Tất Cả' : `${size}/Trang`}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Target anchor for scrolling directly to the top of the vocabulary cards */}
      <div id="vocab-cards-top" ref={cardsTopRef} className="w-full scroll-mt-24 pointer-events-none" />

      {/* ========================================================================= */}
      {/* 3. VIEW MODE 1: ULTRA-DETAILED FLASHCARDS (LẬT THẺ 3D SIÊU CHI TIẾT)        */}
      {/* ========================================================================= */}
      {isChunkLoading ? (
        <VocabGridSkeleton count={viewMode === 'compact_grid' ? 12 : 8} compact={viewMode === 'compact_grid'} />
      ) : (
        <>
          {viewMode === 'detailed_cards' && (
            <div className="grid-auto-cards card-flip-perspective safe-grid-container">
              {visibleList.map((item, idx) => {
                const cardKey = item.id || `card-${idx}`;
                const theme = LEVEL_THEMES[item.level] || LEVEL_THEMES.L1;
                const isMastered = masteredSet.has(item.id) || masteredSet.has(item.word);
                const isSpeaking = speakingWord === item.word?.toLowerCase();
                const catInfo = categoryMap[item.category] || {};
                const isFlipped = flippedCards[cardKey] !== undefined ? flippedCards[cardKey] : flipAllMode;

                return (
                  <VocabFlashcardItem
                    key={cardKey}
                    item={item}
                    theme={theme}
                    catInfo={catInfo}
                    isMastered={isMastered}
                    isSpeaking={isSpeaking}
                    isFlipped={isFlipped}
                    toggleCardFlip={toggleCardFlip}
                    toggleMastered={toggleMastered}
                    playAudio={playAudio}
                    addToast={addToast}
                    setActiveSpotlight={setActiveSpotlight}
                  />
                );
              })}
            </div>
          )}

          {/* ========================================================================= */}
          {/* 4. VIEW MODE 2: MASTER SPREADSHEET / DATA TABLE                           */}
          {/* ========================================================================= */}
          {viewMode === 'data_table' && (
            <div className="rounded-3xl border border-slate-800 bg-slate-950 overflow-hidden shadow-2xl">
              <div className="overflow-x-auto custom-scrollbar">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-900/90 border-b border-slate-800 text-slate-300 font-black">
                      <th className="py-3.5 px-3 text-center w-12">STT</th>
                      <th className="py-3.5 px-3 text-center w-12">Icon</th>
                      <th className="py-3.5 px-4 min-w-[130px]">Từ Vựng (English)</th>
                      <th className="py-3.5 px-3 min-w-[100px]">Phiên Âm IPA</th>
                      <th className="py-3.5 px-3 min-w-[110px]">Đọc Tiếng Việt</th>
                      <th className="py-3.5 px-4 min-w-[140px]">Nghĩa Tiếng Việt</th>
                      <th className="py-3.5 px-3 min-w-[90px]">Cấp Độ</th>
                      <th className="py-3.5 px-4 min-w-[160px]">Chủ Đề (Unit)</th>
                      <th className="py-3.5 px-3 min-w-[90px]">Loại Từ</th>
                      <th className="py-3.5 px-4 min-w-[220px]">Ví Dụ & Dịch Nghĩa</th>
                      <th className="py-3.5 px-3 text-center w-24">Phát Âm</th>
                      <th className="py-3.5 px-3 text-center w-16">Thuộc</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {visibleList.map((item, idx) => {
                      const globalIndex = pageSize === 9999 ? idx + 1 : (currentPage - 1) * pageSize + idx + 1;
                      const theme = LEVEL_THEMES[item.level] || LEVEL_THEMES.L1;
                      const isMastered = masteredSet.has(item.id) || masteredSet.has(item.word);
                      const isSpeaking = speakingWord === item.word?.toLowerCase();
                      const catInfo = categoryMap[item.category] || {};

                      return (
                        <tr
                          key={item.id || idx}
                          onClick={() => setActiveSpotlight(item)}
                          className={`hover:bg-slate-900/90 transition cursor-pointer ${isSpeaking ? 'bg-yellow-950/40' : idx % 2 === 0 ? 'bg-slate-950/40' : 'bg-slate-900/30'
                            }`}
                        >
                          <td className="py-2.5 px-3 text-center text-slate-400 font-mono-code">{globalIndex}</td>
                          <td className="py-2.5 px-3 text-center">
                            <VocabSmartIcon item={item} className="w-8 h-8 text-xl mx-auto" />
                          </td>
                          <td className="py-2.5 px-4 font-black text-white text-sm">
                            <div className="flex items-center gap-1.5">
                              <span className="hover:text-cyan-300">{item.word}</span>
                              <CopyVocabButton
                                item={item}
                                addToast={addToast}
                                className="p-1 rounded-lg bg-slate-800/80 hover:bg-cyan-600/40 text-slate-400 hover:text-cyan-200 transition cursor-pointer"
                                iconClassName="h-3 w-3"
                              />
                            </div>
                          </td>
                          <td className="py-2.5 px-3 font-ipa text-cyan-300 font-medium">{item.ipa}</td>
                          <td className="py-2.5 px-3 text-pink-300 font-bold">{item.vietnamesePhonetic || '-'}</td>
                          <td className="py-2.5 px-4 font-bold text-amber-300">{item.meaning}</td>
                          <td className="py-2.5 px-3">
                            <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black border ${theme.bgBadge}`}>
                              {item.level}
                            </span>
                          </td>
                          <td className="py-2.5 px-4 text-slate-300 truncate max-w-[200px]" title={catInfo.name}>
                            {catInfo.name || item.category}
                          </td>
                          <td className="py-2.5 px-3 text-slate-400">{item.type || 'Danh từ'}</td>
                          <td className="py-2.5 px-4 text-slate-300 leading-snug">
                            <div className="font-medium text-slate-200">"{item.example}"</div>
                            <div className="text-[10px] text-slate-400 italic">({item.exampleVi})</div>
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            <div className="flex items-center justify-center gap-1">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  playAudio(item.word, false);
                                }}
                                className="p-1 px-1.5 rounded-full bg-blue-600/30 hover:bg-blue-600 text-cyan-200 hover:text-white border border-blue-500/40 transition flex items-center gap-1 shadow-sm active:scale-95 cursor-pointer"
                                title="Nghe chuẩn"
                              >
                                <Volume2 className="h-3.5 w-3.5" />
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  playAudio(item.word, true);
                                }}
                                className="px-1.5 py-0.5 rounded-full bg-amber-600/30 hover:bg-amber-600 text-amber-200 hover:text-white border border-amber-500/40 text-[9px] font-black transition flex items-center gap-0.5 shadow-sm active:scale-95 cursor-pointer"
                                title="Nghe chậm 0.75x"
                              >
                                <span className="text-[10px]">🐢</span>
                                <span>0.75x</span>
                              </button>
                            </div>
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleMastered?.(item.id, item.word);
                              }}
                              className={`p-1.5 rounded-xl transition ${isMastered
                                ? 'text-emerald-400'
                                : 'text-slate-600 hover:text-yellow-300'
                                }`}
                            >
                              <Star className={`h-4 w-4 ${isMastered ? 'fill-emerald-400' : ''}`} />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* 5. VIEW MODE 3: COMPACT GRID (LƯỚI TINH GỌN)                              */}
          {/* ========================================================================= */}
          {viewMode === 'compact_grid' && (
            <div className="grid-auto-compact safe-grid-container">
              {visibleList.map((item, idx) => (
                <VocabCompactCard
                  key={item.id || idx}
                  item={item}
                  isSpeaking={speakingWord === item.word?.toLowerCase()}
                  addToast={addToast}
                  setActiveSpotlight={setActiveSpotlight}
                  playAudio={playAudio}
                />
              ))}
            </div>
          )}
        </>
      )}

      {/* Progressive Chunk Streaming Sentinel */}
      {!isChunkLoading && hasMoreInChunk && (
        <div ref={loadMoreSentinelRef} className="py-4 flex flex-col items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setRenderLimit((prev) => Math.min(paginatedList.length, prev + CHUNK_BATCH_SIZE))}
            className="px-5 py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-cyan-500/40 text-cyan-200 font-black text-xs shadow-lg transition active:scale-95 cursor-pointer"
          >
            ⬇️ Đang nạp mượt mà ({visibleList.length}/{paginatedList.length} từ) • Bấm để tải thêm +{Math.min(CHUNK_BATCH_SIZE, paginatedList.length - visibleList.length)} từ
          </button>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 6. BOTTOM PAGINATION CONTROLS (IF NOT ALL ITEMS)                          */}
      {/* ========================================================================= */}
      {pageSize !== 9999 && totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-center sm:justify-between gap-3 border-t border-slate-800 pt-5">
          <button
            onClick={() => {
              setCurrentPage((p) => Math.max(1, p - 1));
              scrollToVocabCards(cardsTopRef, 85);
            }}
            disabled={currentPage === 1}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-bold text-slate-200 hover:bg-slate-800 disabled:opacity-40 transition cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" /> Trang Trước
          </button>

          <div className="flex items-center gap-1 text-xs font-bold text-slate-300">
            <span>Trang</span>
            <span className="px-3 py-1 rounded-lg bg-cyan-600/30 text-cyan-300 font-mono-code font-black border border-cyan-500/40">
              {currentPage}
            </span>
            <span>/ {totalPages} ({filteredList.length} từ)</span>
          </div>

          <button
            onClick={() => {
              setCurrentPage((p) => Math.min(totalPages, p + 1));
              scrollToVocabCards(cardsTopRef, 85);
            }}
            disabled={currentPage === totalPages}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-bold text-slate-200 hover:bg-slate-800 disabled:opacity-40 transition cursor-pointer"
          >
            Trang Sau <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 7. SPOTLIGHT ZOOM MODAL (PHÓNG TO TOÀN DIỆN SIÊU CHI TIẾT - AUTO-FIT ALL DEVICES & TOP LAYER) */}
      {/* ========================================================================= */}
      {activeSpotlight && typeof document !== 'undefined' && createPortal(
        <div
          className="fixed inset-0 z-[999999999] flex items-center justify-center p-2 sm:p-4 md:p-6 bg-slate-950/92 cursor-pointer"
          onClick={() => {
            if (isChildLocked) {
              requestUnlock(() => {
                setIsAutoPlay(false);
                setActiveSpotlight(null);
              }, 'Bé chạm ra ngoài để đóng chi tiết');
              return;
            }
            setIsAutoPlay(false);
            setActiveSpotlight(null);
          }}
          style={{ isolation: 'isolate' }}
        >
          <div
            className="relative w-full max-w-lg md:max-w-xl max-h-[94dvh] sm:max-h-[90dvh] flex flex-col rounded-3xl border-2 border-cyan-400 bg-gradient-to-b from-slate-900 via-slate-950 to-indigo-950 text-white shadow-[0_0_60px_rgba(34,211,238,0.45)] overflow-hidden cursor-default"
            onClick={(e) => e.stopPropagation()}
          >
            {/* 1. MODAL TOP BAR (PINNED STICKY AT TOP - ALWAYS VISIBLE) */}
            <div className="shrink-0 flex items-center justify-between px-4 py-3 sm:px-5 sm:py-3.5 border-b border-slate-800/90 bg-slate-900/96 z-10 shadow-sm">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-xs font-black uppercase text-cyan-300 flex items-center gap-1 shrink-0">
                  <Sparkles className="h-3.5 w-3.5 text-yellow-300" />
                  <span className="hidden xs:inline">CHI TIẾT TỪ VỰNG HOÀN CHỈNH</span>
                  <span className="xs:hidden">TỪ VỰNG CHI TIẾT</span>
                </span>
                <span className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-400/40 truncate max-w-[150px] sm:max-w-[220px]">
                  {activeSpotlight.level} • {categoryMap[activeSpotlight.category]?.name || activeSpotlight.category}
                </span>
                {isChildLocked && (
                  <span className="px-1.5 py-0.2 rounded-full bg-amber-500 text-slate-950 text-[9px] font-black uppercase flex items-center gap-0.5">
                    <Lock className="h-2.5 w-2.5" /> KHÓA
                  </span>
                )}
              </div>

              <button
                onClick={() => {
                  if (isChildLocked) {
                    requestUnlock(() => {
                      setIsAutoPlay(false);
                      setActiveSpotlight(null);
                    }, 'Bé bấm nút đóng để thoát');
                    return;
                  }
                  setIsAutoPlay(false);
                  setActiveSpotlight(null);
                }}
                className="shrink-0 p-1.5 rounded-xl bg-slate-800 hover:bg-rose-950 hover:text-rose-300 text-slate-400 transition cursor-pointer"
                title={isChildLocked ? "Đang khóa trẻ em - Cần mật khẩu để đóng" : "Đóng cửa sổ (ESC)"}
              >
                {isChildLocked ? <Lock className="h-4 w-4 sm:h-5 sm:w-5 text-amber-400" /> : <X className="h-4 w-4 sm:h-5 sm:w-5" />}
              </button>
            </div>

            {/* 2. SCROLLABLE CONTENT BODY (AUTO-FITS CONTENT ON ALL DEVICES) */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-3.5 sm:p-5 space-y-3 sm:space-y-3.5">
              {/* Central Word Presentation */}
              <div className="text-center space-y-2 py-1">
                <div
                  onClick={() => playAudio(activeSpotlight.word)}
                  className="cursor-pointer select-none inline-flex items-center justify-center p-2"
                  title="Bấm vào icon để nghe đọc lại"
                >
                  <VocabSmartIcon item={activeSpotlight} className="w-24 h-24 sm:w-28 sm:h-28 text-6xl sm:text-7xl md:text-8xl" />
                </div>

                <div>
                  <div className="flex items-center justify-center gap-2">
                    <h2 className="text-3xl sm:text-4xl font-black font-heading tracking-tight text-white leading-tight">
                      {activeSpotlight.word}
                    </h2>
                    <CopyVocabButton item={activeSpotlight} addToast={addToast} />
                  </div>
                  <div className="flex items-center justify-center gap-2 mt-1 flex-wrap">
                    <span className="text-sm sm:text-base font-mono-code text-cyan-300 font-bold bg-cyan-950/60 px-2.5 py-0.5 rounded-lg border border-cyan-500/30">
                      {activeSpotlight.ipa}
                    </span>
                    {activeSpotlight.vietnamesePhonetic && (
                      <span className="text-xs font-bold text-pink-300 bg-pink-950/80 px-2.5 py-0.5 rounded-lg border border-pink-500/30">
                        Cách đọc Tiếng Việt: "{activeSpotlight.vietnamesePhonetic}"
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-center gap-2 flex-wrap">
                  <div className="text-2xl sm:text-3xl font-black text-amber-300 font-heading">
                    {activeSpotlight.meaning}
                  </div>
                  {activeSpotlight.meaning && (
                    <button
                      type="button"
                      onClick={() => speakVietnamese(activeSpotlight.meaning)}
                      className="px-2.5 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500 text-emerald-200 hover:text-slate-950 border border-emerald-400/40 text-xs font-black inline-flex items-center gap-1 cursor-pointer transition"
                      title="Nghe đọc nghĩa tiếng Việt"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      <span>Nghe nghĩa</span>
                    </button>
                  )}
                </div>
                <div className="pt-1 flex justify-center">
                  <CopyVocabButton
                    item={activeSpotlight}
                    mode="full"
                    label="Sao Chép Từ, IPA & Ví Dụ"
                    addToast={addToast}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-800/90 hover:bg-cyan-900/50 border border-cyan-500/40 text-cyan-200 text-xs font-black transition active:scale-95 cursor-pointer"
                  />
                </div>
              </div>

              {/* Ultra-Detailed Dual Audio Control Bar */}
              <SuperDetailedAudioBar
                word={activeSpotlight.word}
                ipa={activeSpotlight.ipa}
                vietnamesePhonetic={activeSpotlight.vietnamesePhonetic}
                showSyllables={true}
                showStudioDrawer={true}
              />

              {/* Memory Tip & Bilingual Example Box */}
              {(() => {
                const detail = getSuperDetailedVocabInfo(activeSpotlight);
                return (
                  <div className="space-y-2.5">
                    {/* Bilingual Example Box */}
                    <div className="p-3 sm:p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-1 text-xs">
                      <div className="font-bold text-cyan-300 flex items-center gap-1.5">
                        <BookOpen className="h-3.5 w-3.5 text-cyan-400" />
                        <span>Câu Ví Dụ Ứng Dụng:</span>
                      </div>
                      <div className="text-white font-bold text-xs sm:text-sm pl-5 leading-relaxed">
                        "{activeSpotlight.example}"
                      </div>
                      {activeSpotlight.exampleVi && (
                        <div className="text-slate-400 italic text-[11px] pl-5">
                          ({activeSpotlight.exampleVi})
                        </div>
                      )}
                    </div>

                    {/* Funny Witty Example */}
                    <FunnyExampleCard item={activeSpotlight} info={detail} addToast={addToast} />

                    {/* 20 Graded Examples & Grammar Structures */}
                    <Suspense
                      fallback={
                        <div className="p-3 rounded-2xl bg-slate-900/80 border border-cyan-500/30 text-center text-xs font-bold text-cyan-300">
                          📚 Đang nạp 20 câu ví dụ &amp; cấu trúc chi tiết...
                        </div>
                      }
                    >
                      <VocabDeepExamplesPanel lang="en" item={activeSpotlight} addToast={addToast} />
                    </Suspense>

                    {/* Memory Tip Box */}
                    <div className="p-3 sm:p-3.5 rounded-2xl bg-purple-950/60 border border-purple-500/40 text-xs text-purple-200 leading-relaxed space-y-1">
                      <div className="font-black text-purple-300 flex items-center gap-1.5">
                        <HelpCircle className="h-3.5 w-3.5 text-purple-400" />
                        <span>Mẹo Ghi Nhớ Nhanh:</span>
                      </div>
                      <div className="text-[11px] sm:text-xs pl-5">
                        {detail?.memoryTip || activeSpotlight.hint || 'Luyện tập phát âm từ vựng này 3 lần mỗi ngày để nhớ lâu nhé!'}
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* 3. MODAL BOTTOM BAR (PINNED STICKY AT BOTTOM - NEVER CUT OFF ON ANY DEVICE) */}
            <div className="shrink-0 flex items-center justify-between gap-2 px-3.5 py-2.5 sm:px-5 sm:py-3 border-t border-slate-800/90 bg-slate-900/96 z-10 shadow-lg">
              <button
                onClick={() => {
                  const curIdx = filteredList.findIndex((w) => w.id === activeSpotlight.id);
                  if (curIdx > 0) {
                    const prev = filteredList[curIdx - 1];
                    setActiveSpotlight(prev);
                    playAudio(prev.word);
                  }
                }}
                disabled={filteredList.findIndex((w) => w.id === activeSpotlight.id) <= 0}
                className="flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-xs font-bold text-slate-200 transition cursor-pointer shrink-0"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Từ Trước (←)</span>
                <span className="sm:hidden">Trước</span>
              </button>

              <button
                onClick={() => toggleMastered?.(activeSpotlight.id, activeSpotlight.word)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-black transition cursor-pointer ${masteredCards.includes(activeSpotlight.id) || masteredCards.includes(activeSpotlight.word)
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'bg-gradient-to-r from-pink-600 to-purple-600 text-white shadow-md'
                  }`}
              >
                <Star className={`h-3.5 w-3.5 ${masteredCards.includes(activeSpotlight.id) || masteredCards.includes(activeSpotlight.word) ? 'fill-emerald-400 text-emerald-400' : ''}`} />
                <span className="hidden xs:inline">
                  {masteredCards.includes(activeSpotlight.id) || masteredCards.includes(activeSpotlight.word)
                    ? 'Đã Thuộc ⭐'
                    : 'Đánh Dấu Thuộc ⭐'}
                </span>
                <span className="xs:hidden">
                  {masteredCards.includes(activeSpotlight.id) || masteredCards.includes(activeSpotlight.word)
                    ? 'Đã Thuộc'
                    : 'Thuộc ⭐'}
                </span>
              </button>

              <button
                onClick={() => {
                  const curIdx = filteredList.findIndex((w) => w.id === activeSpotlight.id);
                  if (curIdx < filteredList.length - 1) {
                    const next = filteredList[curIdx + 1];
                    setActiveSpotlight(next);
                    playAudio(next.word);
                  }
                }}
                disabled={filteredList.findIndex((w) => w.id === activeSpotlight.id) >= filteredList.length - 1}
                className="flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-xs font-bold text-slate-200 transition cursor-pointer shrink-0"
              >
                <span className="hidden sm:inline">Từ Tiếp (→)</span>
                <span className="sm:hidden">Tiếp</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}