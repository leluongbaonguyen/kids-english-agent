import React, { useState, useMemo, useEffect, useCallback, useDeferredValue, memo } from 'react';
import { createPortal } from 'react-dom';
import {
  Search,
  Volume2,
  Star,
  Sparkles,
  X,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Filter,
  PenTool,
  Bell,
  ListOrdered
} from 'lucide-react';
import {
  HSK_LEVELS,
  TONE_MARKS_GUIDE,
  CHINESE_DICTIONARY_DATABASE,
  CHINESE_TOPICS,
  CHINESE_DICT_STATS,
  ZH_DEPRECATED_ID_ALIASES,
  PINYIN_TO_VI_RULES_GUIDE,
  RADICAL_FILTER_GROUPS,
  RADICAL_FILTER_MAP,
  searchChineseEntries,
  segmentChineseSentence,
  getWordFamilyForEntry
} from '../constants/chineseDictionaryDatabase.js';
import KawaiiZhStickerStage, {
  ToneColoredHanzi,
  ToneColoredPinyin,
  ToneMelodyMini,
  HighlightedZhExample
} from './KawaiiZhStickerStage.jsx';
import { getKawaiiThemeForEntry, TONE_COLOR_CLASSES, detectSyllableTone } from '../utils/zhToneUtils.js';
import { ChineseViReadingCard } from './ChineseViReadingCard.jsx';
import { ChineseViPhoneticStudio } from './ChineseViPhoneticStudio.jsx';
import {
  speakChineseWord,
  speakChineseDetailed,
  speakChineseShadowing,
  speakVietnamese,
  speakSpeakerSequence,
  speakWord,
  stopSpeaking,
  scheduleAfterSpeech
} from '../services/nativeSpeechEngine.js';
import { NativeVoiceStudioModal } from './NativeVoiceStudioModal.jsx';
import {
  getZhMasteredIds,
  toggleZhMasteredId,
  subscribeLearningProgress
} from '../services/learningProgressHub.js';
import { scrollToTop, scrollToVocabCards } from '../utils/scrollHelper.js';
import { openInChineseWritingStudio } from '../utils/hanziWritingCatalog.js';
import { openStudyClockStudio } from '../services/studyTimerService.js';
import {
  getChineseVocabMasterDirectory,
  HSK30_DIFFICULTY_TIERS
} from '../utils/hsk30MasterTaxonomy.js';
import {
  loadHskDailyReviewState,
  buildTodayHsk30ReviewPlan,
  recordHskWordReviewed,
  HSK30_DAILY_REVIEW_EVENT
} from '../services/hsk30DailyReviewService.js';
import { lazyWithRetry } from '../utils/lazyWithRetry.js';
import {
  getLiveSystemSnapshot,
  subscribeLiveSystemConfig,
  applyChineseOverrides
} from '../services/liveSystemConfig.js';
import {
  getAutopilotConfig,
  subscribeAutopilot,
  isAutopilotFeatureActive,
  saveAutopilotResume
} from '../services/systemAutopilotEngine.js';
import {
  consumeChineseRoadmapTarget,
  ROADMAP_DEEP_LINK_EVENT
} from '../services/roadmapService.js';
import {
  getLocalSubscriptionState,
  subscribeSubscriptionState,
  getEffectiveUserTier,
  isAdminUnrestricted,
  evaluateCapabilityAccess
} from '../services/subscriptionTierEngine.js';
import { TierLockedGateOverlay } from './TierLockedGateOverlay.jsx';

const HskExamSuite = lazyWithRetry(() => import('./HskExamSuite.jsx'));
const Hsk30CurriculumSuite = lazyWithRetry(() => import('./Hsk30CurriculumSuite.jsx'));
const HskStudyAbroadPrepSuite = lazyWithRetry(() => import('./HskStudyAbroadPrepSuite.jsx'));
const Hsk30VocabBankPanel = lazyWithRetry(() => import('./Hsk30VocabBankPanel.jsx'));
const InlineHanziPracticePanel = lazyWithRetry(() => import('./InlineHanziPracticePanel.jsx'));
const VocabDeepExamplesPanel = lazyWithRetry(() => import('./VocabDeepExamplesPanel.jsx'));

const STORAGE_RECENT_SEARCH_KEY = 'kids_zh_recent_searches_v1';
const ITEMS_PER_PAGE = 24;

// Exact 6 EVEN search scopes -> symmetric 2x3 (mobile) / 3x2 (tablet) / 6x1 (desktop)
const SEARCH_SCOPES = [
  { id: 'all', label: '🌐 Tất Cả Trường' },
  { id: 'hanzi_radical', label: '🀄 Chữ Hán & Bộ' },
  { id: 'pinyin', label: '🔤 Pinyin & Thanh' },
  { id: 'meaning_hanviet', label: '🇻🇳 Hán–Việt & Nghĩa' },
  { id: 'example', label: '💬 Câu Ví Dụ' },
  { id: 'vi_phonetic', label: '🗣️ Phiên Âm Việt' }
];

const QUICK_PINYIN_TONES = ['ā', 'á', 'ǎ', 'à', 'ō', 'ó', 'ǒ', 'ò', 'ē', 'é', 'ě', 'è', 'ī', 'í', 'ǐ', 'ì', 'ū', 'ú', 'ǔ', 'ù', 'ǖ', 'ǘ', 'ǚ', 'ǜ'];

const QUICK_SEARCH_DEMOS = [
  { label: 'ni3 hao3 (Thanh số)', value: 'ni3 hao3' },
  { label: 'zfb (Viết tắt 支付宝)', value: 'zfb' },
  { label: '氵 (Bộ Thủy)', value: '氵' },
  { label: '#hsk4 <=12n (Lọc cú pháp)', value: '#hsk4 <=12n' },
  { label: '高铁 (Tàu cao tốc TQ)', value: '高铁' },
  { label: '我坐高铁去北京留学 (Tách câu)', value: '我坐高铁去北京留学' }
];

const HSK_META_BY_LEVEL = Object.fromEntries(HSK_LEVELS.map((lvl) => [lvl.level, lvl]));

const POS_FILTERS = [
  { id: 'all', label: '🏷️ Tất Cả Từ Loại' },
  { id: 'pronoun', label: '🗣️ Đại Từ & Nghi Vấn', re: /Đại từ|Nghi vấn/i },
  { id: 'particle', label: '✨ Trợ Từ & Ngữ Khí', re: /Trợ từ|Thán từ|Ngữ khí/i },
  { id: 'adverb_conj', label: '🔗 Phó / Giới / Liên Từ', re: /Phó từ|Giới từ|Liên từ/i },
  { id: 'measure', label: '📏 Lượng Từ (个/只/辆...)', re: /Lượng từ/i },
  { id: 'verb', label: '⚡ Động Từ & Hành Động', re: /Động từ|Năng nguyện|Bổ ngữ/i },
  { id: 'adj', label: '🎨 Tính Từ & Trạng Thái', re: /Tính từ|Hình dung từ/i },
  { id: 'noun', label: '📦 Danh Từ', re: /Danh từ/i },
  { id: 'number', label: '🔢 Số Từ & Toán Học', re: /Số từ/i },
  { id: 'idiom', label: '🏮 Thành Ngữ & Khẩu Ngữ', re: /Thành ngữ|Cụm từ|Khẩu ngữ/i }
];

const POS_REGEX_MAP = Object.fromEntries(POS_FILTERS.filter((p) => p.re).map((p) => [p.id, p.re]));

function normalizeMasteredSet(rawIds = []) {
  const out = new Set();
  for (const id of rawIds || []) {
    if (!id) continue;
    out.add(ZH_DEPRECATED_ID_ALIASES[id] || id);
  }
  return out;
}

function splitMeaningNuance(meaning = '') {
  const txt = String(meaning || '').trim();
  const idx = txt.indexOf('(');
  if (idx > 2 && txt.endsWith(')')) {
    return { main: txt.slice(0, idx).trim(), note: txt.slice(idx).trim() };
  }
  return { main: txt, note: '' };
}

// Memoized Cute Kawaii Dictionary Card (Zero heavy blur/infinite animation for 60fps scrolling)
const ChineseDictCard = memo(function ChineseDictCard({
  entry,
  matchReasons,
  isMastered,
  showTraditional,
  showToneColors = true,
  onToggleMastered,
  onOpenDetail,
  onSpeakZh
}) {
  const lvlMeta = HSK_META_BY_LEVEL[entry.hsk] || HSK_LEVELS[0];
  const theme = getKawaiiThemeForEntry(entry);
  const displayChar = showTraditional && entry.traditional ? entry.traditional : entry.hanziClean || entry.hanzi;
  const altChar = showTraditional
    ? (entry.hanziClean !== entry.tradClean ? `Giản: ${entry.hanziClean}` : null)
    : (entry.tradClean && entry.tradClean !== entry.hanziClean ? `Phồn: ${entry.tradClean}` : null);
  const posShort = String(entry.pos || '').split('(')[0].trim();
  const isSeparable = /离合|ly hợp/i.test(String(entry.pos || ''));
  const isIdiom = /成语|熟语|thành ngữ/i.test(String(entry.pos || ''));
  const { main: mainMeaning, note: meaningNote } = splitMeaningNuance(entry.meaning);

  return (
    <div
      onClick={() => onOpenDetail(entry)}
      className={`group rounded-[20px] sm:rounded-[26px] border p-3 sm:p-4 flex flex-col justify-between gap-2.5 sm:gap-3 cursor-pointer transition-colors shadow-lg vocab-card-perf ${
        isMastered
          ? 'border-emerald-400/60 bg-gradient-to-br from-emerald-950/55 via-[#131d24] to-[#101521]'
          : `${theme.cardBg} ${theme.cardBorder}`
      }`}
    >
      {/* Card Top Meta */}
      <div className="flex items-center justify-between gap-1.5 pb-2 border-b border-white/[0.07]">
        <div className="flex items-center gap-1.5 flex-wrap min-w-0">
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-black border shrink-0 ${lvlMeta.badgeClass}`}>
            {lvlMeta.icon} HSK {entry.hsk}
          </span>
          <span
            className={`px-2 py-0.5 rounded-full text-[9.5px] font-black border shrink-0 ${
              isIdiom
                ? 'bg-amber-400/15 text-amber-200 border-amber-300/40'
                : isSeparable
                  ? 'bg-emerald-400/15 text-emerald-200 border-emerald-300/40'
                  : 'bg-white/[0.06] text-slate-200 border-white/10'
            }`}
            title={entry.pos}
          >
            {isIdiom ? '🏮 Thành ngữ' : isSeparable ? '↔ Ly hợp' : posShort}
          </span>
          <span
            className="px-1.5 py-0.5 rounded-full text-[9px] font-mono-code font-bold bg-slate-950/60 text-slate-300 border border-white/10 shrink-0"
            title={`HSK 3.0 Bậc ${entry.hsk30Band === 7 ? '7–9' : entry.hsk30Band} • ${entry.strokes} nét viết`}
          >
            {entry.strokes} nét
          </span>
          {entry.studyAbroadTag && (
            <span className="px-1.5 py-0.5 rounded-full text-[9px] font-black bg-emerald-500/15 text-emerald-300 border border-emerald-400/35 shrink-0">
              ✈️ Du học
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleMastered(entry.id);
            }}
            className={`p-1.5 rounded-full transition-colors cursor-pointer ${
              isMastered
                ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/50'
                : 'bg-white/[0.06] text-slate-400 hover:text-amber-300 border border-white/10'
            }`}
            title={isMastered ? 'Đã thuộc từ này' : 'Đánh dấu đã thuộc'}
          >
            <Star className={`h-3.5 w-3.5 ${isMastered ? 'fill-emerald-400 text-emerald-400' : ''}`} />
          </button>
        </div>
      </div>

      {/* Match Reasons Chips when searching */}
      {matchReasons && matchReasons.length > 0 && (
        <div className="flex flex-wrap gap-1 -mt-1">
          {matchReasons.map((r, i) => (
            <span
              key={i}
              className="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/35 text-[9px] font-black text-amber-200"
            >
              {r}
            </span>
          ))}
        </div>
      )}

      {/* Main Visual Stage: Cute Pastel 3D Sticker + Tone-Colored Hanzi / Pinyin / Meaning */}
      <div className="flex items-start gap-3.5">
        <KawaiiZhStickerStage entry={entry} size="card" showEnCaption />

        <div className="min-w-0 flex-1 space-y-1.5 pt-0.5">
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <h3
              className={`font-black leading-tight tracking-tight text-white ${
                Array.from(displayChar).length >= 5
                  ? 'text-xl sm:text-2xl'
                  : Array.from(displayChar).length >= 4
                    ? 'text-2xl'
                    : 'text-[26px] sm:text-3xl'
              }`}
            >
              <ToneColoredHanzi text={displayChar} toneList={entry.toneList} enabled={showToneColors} />
            </h3>
            {altChar && (
              <span className="text-[9.5px] font-bold text-slate-300 bg-white/[0.07] px-1.5 py-0.5 rounded-lg border border-white/10">
                {altChar}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="inline-flex items-center gap-1.5 text-xs font-pinyin font-black bg-slate-950/75 px-2.5 py-0.5 rounded-full border border-white/15">
              <ToneColoredPinyin pinyin={entry.pinyin} toneList={entry.toneList} enabled={showToneColors} />
              <ToneMelodyMini toneList={entry.toneList} compact />
            </span>
            {entry.hanViet && (
              <span className="text-[10px] font-black text-amber-200 bg-amber-500/15 px-2 py-0.5 rounded-full border border-amber-400/30">
                {entry.hanViet}
              </span>
            )}
          </div>

          <div className="leading-snug">
            <span className={`text-sm font-extrabold ${theme.meaningText}`}>{mainMeaning}</span>
            {meaningNote && (
              <span className="text-[11px] font-semibold text-slate-300/80 ml-1">{meaningNote}</span>
            )}
          </div>
        </div>
      </div>

      {/* Pedagogical Micro Badges: Phonetic + Radical/Tip + Highlighted Example */}
      <div className="space-y-1.5 text-[11px]">
        <div className="flex items-center justify-between gap-2 bg-gradient-to-r from-pink-500/15 via-rose-500/10 to-purple-500/10 px-2.5 py-1.5 rounded-2xl border border-pink-300/25">
          <span className="truncate text-slate-200 flex items-center gap-1.5 min-w-0">
            <span className="text-pink-300 font-bold shrink-0">🗣️ Đọc:</span>
            <strong className="text-pink-100 font-black tracking-wide text-xs truncate">
              {entry.viPhonetic}
            </strong>
          </span>
          {entry.hasToneSandhi ? (
            <span
              className="text-[9px] font-black text-amber-200 bg-amber-400/15 border border-amber-300/35 px-1.5 py-0.5 rounded-full shrink-0"
              title={entry.tone}
            >
              🎵 Biến điệu
            </span>
          ) : (
            <span className="text-[9.5px] text-slate-400 shrink-0 font-mono-code">
              3.0:B{entry.hsk30Band === 7 ? '7–9' : entry.hsk30Band}
            </span>
          )}
        </div>

        <div className="text-[10px] text-slate-300/90 line-clamp-1 px-1" title={entry.radical}>
          ✍️ <span className="text-amber-200/90 font-bold">Bộ thủ:</span> {entry.radical}
        </div>

        <div className="p-2.5 rounded-2xl bg-slate-950/65 border border-white/[0.08] space-y-0.5">
          <div className="text-xs font-bold text-slate-100 line-clamp-1">
            <HighlightedZhExample exampleZh={entry.exampleZh} hanzi={entry.hanzi} />
          </div>
          <div className="text-[10px] text-cyan-300/90 font-pinyin line-clamp-1">{entry.examplePinyin}</div>
          {entry.exampleViPhonetic && (
            <div className="text-[9.5px] text-pink-300/90 font-bold line-clamp-1">
              🗣️ {entry.exampleViPhonetic}
            </div>
          )}
          <div className="text-[10.5px] text-amber-100/90 italic line-clamp-1">👉 {entry.exampleVi}</div>
        </div>
      </div>

      {/* Joyful Rounded Action Footer */}
      <div className="pt-2 border-t border-white/[0.07] flex items-center justify-between gap-1.5">
        <span className="text-[10px] text-slate-300/80 font-semibold truncate max-w-[112px]" title={entry.topic}>
          {entry.topic.split('(')[0].trim()}
        </span>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSpeakZh(entry, false);
            }}
            className="px-2.5 py-1 rounded-full bg-gradient-to-r from-rose-500/80 to-pink-500/80 hover:from-rose-500 hover:to-pink-500 text-white text-[10px] font-black flex items-center gap-1 transition-colors cursor-pointer shadow-sm"
            title="Phát âm tiếng Trung chuẩn (1.0x)"
          >
            <Volume2 className="h-3 w-3" />
            <span>Đọc</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSpeakZh(entry, true);
            }}
            className="px-2 py-1 rounded-full bg-amber-500/20 hover:bg-amber-500 text-amber-200 hover:text-slate-950 border border-amber-400/40 text-[10px] font-black transition-colors cursor-pointer"
            title="Nghe chậm luyện thanh điệu (0.65x)"
          >
            🐢
          </button>

          {entry.meaning && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                speakVietnamese(entry.meaning);
              }}
              className="px-2 py-1 rounded-full bg-emerald-500/20 hover:bg-emerald-500 text-emerald-200 hover:text-slate-950 border border-emerald-400/40 text-[10px] font-black transition-colors cursor-pointer"
              title="Nghe đọc nghĩa tiếng Việt siêu rõ"
            >
              🇻🇳
            </button>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              const cleanHanzi = String(entry.hanzi || '').split('/')[0].trim();
              openInChineseWritingStudio(cleanHanzi);
            }}
            className="px-2 py-1 rounded-full bg-teal-500/20 hover:bg-teal-500 text-teal-200 hover:text-slate-950 border border-teal-400/40 text-[10px] font-black flex items-center gap-0.5 transition-colors cursor-pointer"
            title={`Tập viết từng nét Hán tự "${entry.hanzi}"`}
          >
            <PenTool className="h-3 w-3" />
            <span>Viết</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenDetail(entry);
            }}
            className="px-2.5 py-1 rounded-full bg-white/[0.08] hover:bg-cyan-500 text-cyan-200 hover:text-slate-950 border border-white/15 text-[10px] font-black transition-colors cursor-pointer"
            title="Xem giải thích siêu chi tiết & 20 ví dụ"
          >
            Chi Tiết
          </button>
        </div>
      </div>
    </div>
  );
});

export default function ChineseDictionaryPage({ onNavigateTab, addToast }) {
  const initialZhJump = useMemo(() => consumeChineseRoadmapTarget(), []);
  const [activeSection, setActiveSection] = useState(() => {
    if (initialZhJump?.section) return initialZhJump.section;
    try {
      const target = sessionStorage.getItem('kids_zh_target_section');
      if (target) {
        sessionStorage.removeItem('kids_zh_target_section');
        return target;
      }
    } catch {}
    return 'dictionary'; // 'dictionary' | 'hsk30_11k' | 'curriculum_30' | 'study_abroad_prep' | 'exams'
  });
  const [vocab30TargetLevel, setVocab30TargetLevel] = useState(
    () => (initialZhJump?.hskLevel && initialZhJump.hskLevel !== 'all' ? Number(initialZhJump.hskLevel) || 1 : 1)
  );
  const [examTargetLevel, setExamTargetLevel] = useState(
    () => (initialZhJump?.hskLevel && initialZhJump.hskLevel !== 'all' ? String(initialZhJump.hskLevel) : 'all')
  );
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState(() => {
    try {
      const q = sessionStorage.getItem('kids_zh_search_query');
      if (q) {
        sessionStorage.removeItem('kids_zh_search_query');
        return q;
      }
    } catch {}
    return '';
  });
  const deferredQuery = useDeferredValue(searchQuery);
  const [searchScope, setSearchScope] = useState('all'); // 'all' | 'hanzi_radical' | 'pinyin' | 'meaning_hanviet' | 'example'
  const [selectedHsk, setSelectedHsk] = useState(
    () => (initialZhJump?.hskLevel && initialZhJump.hskLevel !== 'all' ? String(Math.min(6, Number(initialZhJump.hskLevel) || 1)) : 'all')
  );
  const [subState, setSubState] = useState(() => getLocalSubscriptionState());
  useEffect(() => subscribeSubscriptionState(setSubState), []);
  const currentUserObj = useMemo(() => {
    try { return JSON.parse(localStorage.getItem('v5_user_info') || 'null'); } catch { return null; }
  }, []);
  const effectiveUserTier = getEffectiveUserTier(currentUserObj);
  const adminUnrestrictedTier = isAdminUnrestricted(currentUserObj);
  const cscGate = evaluateCapabilityAccess('study_abroad_csc', {
    userTier: effectiveUserTier,
    isAdmin: adminUnrestrictedTier
  });
  const [selectedHsk30, setSelectedHsk30] = useState(
    () => (initialZhJump?.hskLevel && initialZhJump.hskLevel !== 'all' ? String(Math.min(7, Number(initialZhJump.hskLevel) || 1)) : 'all')
  ); // 'all' | '1'..'6' | '7'

  useEffect(() => {
    const onZhRoadmapJump = (e) => {
      const detail = e?.detail;
      if (!detail || detail.kind !== 'zh') return;
      consumeChineseRoadmapTarget();
      if (detail.section) setActiveSection(detail.section);
      if (detail.hskLevel && detail.hskLevel !== 'all') {
        const lv = Number(detail.hskLevel) || 1;
        setVocab30TargetLevel(Math.min(7, lv));
        setExamTargetLevel(String(lv));
        setSelectedHsk(String(Math.min(6, lv)));
        setSelectedHsk30(String(Math.min(7, lv)));
      }
    };
    window.addEventListener(ROADMAP_DEEP_LINK_EVENT, onZhRoadmapJump);
    return () => window.removeEventListener(ROADMAP_DEEP_LINK_EVENT, onZhRoadmapJump);
  }, []);
  const [selectedDifficultyTier, setSelectedDifficultyTier] = useState('all'); // 'all' | 'basic' | 'intermediate' | 'advanced'
  const [selectedMasterTheme, setSelectedMasterTheme] = useState('all'); // 'all' | one of 18 I.1..III.6 themes
  const [showVocabToc, setShowVocabToc] = useState(true);
  const [curriculumInitialView, setCurriculumInitialView] = useState('toc');
  const [dailyReviewState, setDailyReviewState] = useState(() => loadHskDailyReviewState());
  const [selectedTopic, setSelectedTopic] = useState('all');
  const [selectedPos, setSelectedPos] = useState('all');
  const [selectedRadical, setSelectedRadical] = useState('all');
  const [strokeRange, setStrokeRange] = useState('all'); // 'all' | '1-6' | '7-12' | '13-20' | '21+'
  const [charLenFilter, setCharLenFilter] = useState('all'); // 'all' | '1' | '2' | '3' | '4+'
  const [studyAbroadOnly, setStudyAbroadOnly] = useState(false);
  const [sortBy, setSortBy] = useState('relevance'); // 'relevance' | 'hsk_asc' | 'hsk_desc' | 'strokes_asc' | 'strokes_desc'
  const [showAdvFilters, setShowAdvFilters] = useState(false);
  const [iconFilter, setIconFilter] = useState('all'); // 'all' | '3d' | 'emoji'
  const [showTraditional, setShowTraditional] = useState(false);
  const [showToneColors, setShowToneColors] = useState(true);
  const [showToneGuide, setShowToneGuide] = useState(false);
  const [showViPhoneticStudio, setShowViPhoneticStudio] = useState(false);
  const [toneGuideTab, setToneGuideTab] = useState('tones'); // 'tones' | 'rules'
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [isDictAutoPlay, setIsDictAutoPlay] = useState(false);
  const [autopilotCfg, setAutopilotCfg] = useState(() => getAutopilotConfig());
  const [showZhVoiceStudio, setShowZhVoiceStudio] = useState(false);

  useEffect(() => subscribeAutopilot(setAutopilotCfg), []);
  const [highlightedCharIdx, setHighlightedCharIdx] = useState(-1);

  const [recentSearches, setRecentSearches] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_RECENT_SEARCH_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const commitRecentSearch = useCallback((q) => {
    const clean = String(q || '').trim();
    if (!clean || clean.length < 1) return;
    setRecentSearches((prev) => {
      const next = [clean, ...prev.filter((x) => x !== clean)].slice(0, 8);
      try {
        localStorage.setItem(STORAGE_RECENT_SEARCH_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  useEffect(() => {
    const onHighlight = (e) => {
      if (e.detail && typeof e.detail.charIndex === 'number') {
        setHighlightedCharIdx(e.detail.charIndex);
      }
    };
    const onSectionSwitch = (e) => {
      if (e.detail?.section) setActiveSection(e.detail.section);
    };
    const onSearchJump = (e) => {
      const q = typeof e.detail?.query === 'string' ? e.detail.query.trim() : '';
      if (!q) return;
      try {
        sessionStorage.removeItem('kids_zh_search_query');
      } catch {}
      setSearchQuery(q);
      setActiveSection('dictionary');
      setCurrentPage(1);
    };
    window.addEventListener('kids-zh-char-highlight', onHighlight);
    window.addEventListener('kids-open-zh-section', onSectionSwitch);
    window.addEventListener('kids-open-zh-search', onSearchJump);
    return () => {
      window.removeEventListener('kids-zh-char-highlight', onHighlight);
      window.removeEventListener('kids-open-zh-section', onSectionSwitch);
      window.removeEventListener('kids-open-zh-search', onSearchJump);
    };
  }, []);

  const [masteredIds, setMasteredIds] = useState(() => normalizeMasteredSet(getZhMasteredIds()));
  const [liveConfigSnap, setLiveConfigSnap] = useState(() => getLiveSystemSnapshot());

  useEffect(() => {
    const unsubProg = subscribeLearningProgress((snap) => {
      setMasteredIds(normalizeMasteredSet(snap.zhMasteredIds || []));
    });
    const unsubLive = subscribeLiveSystemConfig(setLiveConfigSnap);
    const onDailyReviewChange = () => setDailyReviewState(loadHskDailyReviewState());
    window.addEventListener(HSK30_DAILY_REVIEW_EVENT, onDailyReviewChange);
    return () => {
      unsubProg();
      unsubLive();
      window.removeEventListener(HSK30_DAILY_REVIEW_EVENT, onDailyReviewChange);
    };
  }, []);

  const mergedChineseDb = useMemo(
    () => applyChineseOverrides(CHINESE_DICTIONARY_DATABASE, liveConfigSnap),
    [liveConfigSnap]
  );

  const vocabMasterDir = useMemo(
    () => getChineseVocabMasterDirectory(mergedChineseDb),
    [mergedChineseDb]
  );

  const dailyPlanSummary = useMemo(
    () => buildTodayHsk30ReviewPlan({ state: dailyReviewState, masteredIds }),
    [dailyReviewState, masteredIds]
  );

  const handleToggleMastered = useCallback((id) => {
    const res = toggleZhMasteredId(id, true);
    setMasteredIds(normalizeMasteredSet(res.ids));
    if (res.mastered && addToast) {
      addToast(`⭐ Đã thuộc thêm 1 từ HSK (+${res.starsAdded} Sao)!`, 'success');
    }
  }, [addToast]);

  const handleSpeakZh = useCallback((entry, slow = false, bilingual = false) => {
    const cleanZh = String(entry.hanzi || '').split('/')[0].trim();
    speakChineseWord(cleanZh, entry.meaning, { slow, bilingual });
  }, []);

  const handleSpeakSentence = useCallback((entry, bilingual = true) => {
    const textZh = String(entry.exampleZh || '').trim();
    if (!textZh) return;
    if (bilingual) {
      speakChineseWord(textZh, entry.exampleVi, { bilingual: true, slow: false });
    } else {
      speakWord(textZh, { lang: 'zh-CN' });
    }
  }, []);

  const facetFiltered = useMemo(() => {
    const radGroup = RADICAL_FILTER_MAP[selectedRadical];
    return mergedChineseDb.filter((entry) => {
      if (selectedMasterTheme !== 'all') {
        const assignedTheme = vocabMasterDir.entryToThemeMap.get(entry.id);
        if (assignedTheme !== selectedMasterTheme) return false;
      }
      if (selectedDifficultyTier !== 'all') {
        const assignedThemeId = vocabMasterDir.entryToThemeMap.get(entry.id);
        const themeObj = vocabMasterDir.themesById.get(assignedThemeId);
        if (!themeObj || themeObj.tier !== selectedDifficultyTier) return false;
      }
      if (selectedHsk !== 'all' && entry.hsk !== Number(selectedHsk)) return false;
      if (selectedHsk30 !== 'all' && Number(entry.hsk30Band) !== Number(selectedHsk30)) return false;
      if (studyAbroadOnly && !entry.studyAbroadTag) return false;
      if (selectedTopic !== 'all' && entry.topic !== selectedTopic) return false;
      if (selectedPos !== 'all') {
        const re = POS_REGEX_MAP[selectedPos];
        if (re && !re.test(String(entry.pos || ''))) return false;
      }
      if (selectedRadical !== 'all' && radGroup && radGroup.keys.length > 0) {
        const radText = `${entry.hanziClean} ${entry.radical || ''} ${entry.radicalNorm || ''}`.toLowerCase();
        if (!radGroup.keys.some((k) => radText.includes(k.toLowerCase()))) return false;
      }
      if (strokeRange === '1-6' && entry.strokes > 6) return false;
      if (strokeRange === '7-12' && (entry.strokes < 7 || entry.strokes > 12)) return false;
      if (strokeRange === '13-20' && (entry.strokes < 13 || entry.strokes > 20)) return false;
      if (strokeRange === '21+' && entry.strokes < 21) return false;
      if (charLenFilter === '1' && entry.charCount !== 1) return false;
      if (charLenFilter === '2' && entry.charCount !== 2) return false;
      if (charLenFilter === '3' && entry.charCount !== 3) return false;
      if (charLenFilter === '4+' && entry.charCount < 4) return false;
      if (iconFilter === '3d' && !entry.has3DIcon) return false;
      if (iconFilter === 'emoji' && entry.has3DIcon) return false;
      return true;
    });
  }, [
    mergedChineseDb,
    vocabMasterDir,
    selectedMasterTheme,
    selectedDifficultyTier,
    selectedHsk,
    selectedHsk30,
    studyAbroadOnly,
    selectedTopic,
    selectedPos,
    selectedRadical,
    strokeRange,
    charLenFilter,
    iconFilter
  ]);

  const rankedResults = useMemo(() => {
    const engineScope = searchScope === 'vi_phonetic' ? 'pinyin' : searchScope;
    const results = searchChineseEntries(facetFiltered, deferredQuery, engineScope);
    const effectiveSort =
      sortBy === 'relevance' && !deferredQuery.trim() ? 'hsk_asc' : sortBy;
    if (effectiveSort === 'relevance') return results;
    const copy = [...results];
    if (effectiveSort === 'hsk_asc') {
      copy.sort(
        (a, b) =>
          (Number(a.entry.hsk30Band) || a.entry.hsk) - (Number(b.entry.hsk30Band) || b.entry.hsk) ||
          a.entry.hsk - b.entry.hsk ||
          b.score - a.score
      );
    } else if (effectiveSort === 'hsk_desc') {
      copy.sort(
        (a, b) =>
          (Number(b.entry.hsk30Band) || b.entry.hsk) - (Number(a.entry.hsk30Band) || a.entry.hsk) ||
          b.entry.hsk - a.entry.hsk ||
          b.score - a.score
      );
    } else if (effectiveSort === 'strokes_asc') copy.sort((a, b) => a.entry.strokes - b.entry.strokes);
    else if (effectiveSort === 'strokes_desc') copy.sort((a, b) => b.entry.strokes - a.entry.strokes);
    else if (effectiveSort === 'len_asc') copy.sort((a, b) => a.entry.charCount - b.entry.charCount);
    return copy;
  }, [facetFiltered, deferredQuery, searchScope, sortBy]);

  const sentenceTokens = useMemo(() => segmentChineseSentence(deferredQuery), [deferredQuery]);

  const filteredEntries = useMemo(() => rankedResults.map((r) => r.entry), [rankedResults]);
  const matchReasonsById = useMemo(
    () => new Map(rankedResults.map((r) => [r.entry.id, r.matchReasons])),
    [rankedResults]
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [
    deferredQuery,
    searchScope,
    selectedDifficultyTier,
    selectedMasterTheme,
    selectedHsk,
    selectedHsk30,
    studyAbroadOnly,
    selectedTopic,
    selectedPos,
    selectedRadical,
    strokeRange,
    charLenFilter,
    iconFilter,
    sortBy
  ]);

  const selectedWordFamily = useMemo(
    () => (selectedEntry ? getWordFamilyForEntry(selectedEntry, 12) : []),
    [selectedEntry]
  );

  const resetAllFilters = useCallback(() => {
    setSearchQuery('');
    setSearchScope('all');
    setSelectedDifficultyTier('all');
    setSelectedMasterTheme('all');
    setSelectedHsk('all');
    setSelectedHsk30('all');
    setStudyAbroadOnly(false);
    setSelectedTopic('all');
    setSelectedPos('all');
    setSelectedRadical('all');
    setStrokeRange('all');
    setCharLenFilter('all');
    setIconFilter('all');
    setSortBy('relevance');
  }, []);

  const totalPages = Math.max(1, Math.ceil(filteredEntries.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const visibleEntries = useMemo(() => {
    const start = (safePage - 1) * ITEMS_PER_PAGE;
    return filteredEntries.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredEntries, safePage]);

  const selectedIdxInFiltered = useMemo(() => {
    if (!selectedEntry) return -1;
    return filteredEntries.findIndex((e) => e.id === selectedEntry.id);
  }, [selectedEntry, filteredEntries]);

  const handleStepModal = useCallback((delta) => {
    if (filteredEntries.length === 0) return;
    const base = selectedIdxInFiltered >= 0 ? selectedIdxInFiltered : 0;
    const nextIdx = (base + delta + filteredEntries.length) % filteredEntries.length;
    setSelectedEntry(filteredEntries[nextIdx]);
  }, [filteredEntries, selectedIdxInFiltered]);

  // Full-System Autopilot: auto-speak Hanzi when opening word detail + save Smart Resume
  useEffect(() => {
    if (!selectedEntry) return;
    const cleanZh = String(selectedEntry.hanzi || '').split('/')[0].trim();
    saveAutopilotResume('chinese_dict', {
      tab: 'chinese_dict',
      title: `HSK ${selectedEntry.hsk} • ${selectedEntry.hanzi} (${selectedEntry.pinyin})`,
      subtitle: selectedEntry.meaning || 'Từ điển Hoa Ngữ HSK 1–9',
      icon: '🀄'
    });
    if (cleanZh && isAutopilotFeatureActive('autoSpeak')) {
      speakChineseWord(cleanZh, selectedEntry.meaning || '', { bilingual: Boolean(isDictAutoPlay), preserveIfSameSpeaking: true });
    }
  }, [selectedEntry?.id, isDictAutoPlay]); // eslint-disable-line react-hooks/exhaustive-deps

  // Full-System Autopilot: Hands-Free Auto-Play Dictionary Slideshow — STRICT FINISH-BEFORE-SWITCH!
  useEffect(() => {
    if (!isDictAutoPlay || filteredEntries.length === 0) return undefined;
    if (!selectedEntry) {
      setSelectedEntry(filteredEntries[0]);
      return undefined;
    }
    const secs = Math.max(2, Number(autopilotCfg.vocabSlideSeconds) || 4);
    let stopped = false;
    let cancelPending = null;
    const armNext = () => {
      if (stopped) return;
      cancelPending = scheduleAfterSpeech(
        () => {
          if (stopped) return;
          if (typeof document !== 'undefined' && document.hidden) {
            armNext();
            return;
          }
          handleStepModal(1);
        },
        { minDelayMs: secs * 1000, settleMs: 420 }
      );
    };
    armNext();
    return () => {
      stopped = true;
      if (typeof cancelPending === 'function') cancelPending();
    };
  }, [isDictAutoPlay, filteredEntries, selectedEntry, autopilotCfg.vocabSlideSeconds, handleStepModal]);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  return (
    <div className="cq-container w-full mx-auto py-0.5 sm:py-2 space-y-3 sm:space-y-5 animate-fadeIn">
      {/* ULTRA-COMPACT MOBILE UNIFIED NAV BAR (Core 2 tabs + Hidden Drawer for remaining 6 tabs) */}
      <div className="sm:hidden flex items-center gap-1 p-1 rounded-xl bg-slate-950/35 border border-white/15">
        <button
          type="button"
          onClick={() => setActiveSection('dictionary')}
          className={`flex-1 py-1.5 px-2 rounded-lg text-[10.5px] font-black transition cursor-pointer truncate ${
            activeSection === 'dictionary' || activeSection === 'hsk30_11k'
              ? 'bg-gradient-to-r from-rose-600 to-amber-500 text-white'
              : 'text-slate-200 bg-white/5'
          }`}
        >
          🀄 Từ Điển
        </button>
        <button
          type="button"
          onClick={() => {
            setExamTargetLevel('all');
            setActiveSection('exams');
          }}
          className={`flex-1 py-1.5 px-2 rounded-lg text-[10.5px] font-black transition cursor-pointer truncate ${
            activeSection === 'exams'
              ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white'
              : 'text-purple-200 bg-white/5'
          }`}
        >
          📝 Thi HSK
        </button>
        <button
          type="button"
          data-mobile-zh-more-tabs="true"
          onClick={() => setMobileNavOpen((v) => !v)}
          className={`py-1.5 px-2.5 rounded-lg text-[10.5px] font-black border transition cursor-pointer whitespace-nowrap ${
            mobileNavOpen
              ? 'bg-amber-400 text-slate-950 border-amber-200'
              : 'bg-white/10 text-amber-200 border-white/15'
          }`}
        >
          {mobileNavOpen ? '▲ Ẩn' : '▾ Khác (6)'}
        </button>
      </div>

      {/* FULL MODE SWITCHER (Desktop always visible; Mobile hidden inside collapsed tab until tapped!) */}
      <div className={`${mobileNavOpen ? 'grid' : 'hidden sm:grid'} grid-cols-2 sm:grid-cols-4 gap-1.5 sm:gap-2 w-full p-1.5 sm:p-2.5 rounded-2xl sm:rounded-3xl bg-slate-950/95 border border-white/[0.08] shadow-lg`}>
        <button
          type="button"
          onClick={() => setActiveSection('dictionary')}
          className={`w-full px-3 py-2.5 rounded-2xl text-xs font-black transition cursor-pointer flex items-center justify-center gap-1.5 text-center touch-anchor-btn ${
            activeSection === 'dictionary' || activeSection === 'hsk30_11k'
              ? 'bg-gradient-to-r from-rose-600 to-amber-500 text-white shadow-lg'
              : 'bg-slate-900 text-slate-300 border border-slate-800 hover:border-amber-400/50'
          }`}
        >
          <span className="shrink-0">🀄</span>
          <span className="truncate">Từ Điển &amp; 11k HSK</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setCurriculumInitialView('toc');
            setActiveSection('curriculum_30');
          }}
          className={`w-full px-3 py-2.5 rounded-2xl text-xs font-black transition cursor-pointer flex items-center justify-center gap-1.5 text-center touch-anchor-btn ${
            activeSection === 'curriculum_30' && curriculumInitialView !== 'daily_review'
              ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-lg'
              : 'bg-slate-900 text-cyan-200 border border-cyan-500/35 hover:border-cyan-400'
          }`}
        >
          <span className="shrink-0">🎓</span>
          <span className="truncate">Mục Lục HSK 3.0</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setCurriculumInitialView('daily_review');
            setActiveSection('curriculum_30');
          }}
          className={`w-full px-3 py-2.5 rounded-2xl text-xs font-black transition cursor-pointer flex items-center justify-center gap-1.5 text-center touch-anchor-btn ${
            activeSection === 'curriculum_30' && curriculumInitialView === 'daily_review'
              ? 'bg-gradient-to-r from-amber-500 to-rose-500 text-slate-950 shadow-lg'
              : 'bg-slate-900 text-amber-200 border border-amber-500/45 hover:border-amber-400'
          }`}
          title="Mở Lịch Nhắc Nhở Ôn Tập HSK 3.0 Mỗi Ngày (4 Ca · Chuông Cute · iPhone APNs · SRS)"
        >
          <Bell className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">Ôn Tập Mỗi Ngày</span>
        </button>

        <button
          type="button"
          onClick={() => openInChineseWritingStudio('')}
          className="w-full px-3 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-500/20 to-teal-500/20 hover:from-emerald-500 hover:to-teal-500 border border-emerald-400/50 text-emerald-200 hover:text-slate-950 text-xs font-black flex items-center justify-center gap-1.5 text-center cursor-pointer transition touch-anchor-btn"
          title="Mở Studio Tập Viết Từng Nét cho Toàn Bộ Hán Tự trong Từ Điển & HSK 3.0"
        >
          <PenTool className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">Tập Viết Toàn Bộ</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('study_abroad_prep')}
          className={`w-full px-3 py-2.5 rounded-2xl text-xs font-black transition cursor-pointer flex items-center justify-center gap-1.5 text-center touch-anchor-btn ${
            activeSection === 'study_abroad_prep'
              ? 'bg-gradient-to-r from-emerald-500 to-cyan-600 text-slate-950 shadow-lg'
              : 'bg-slate-900 text-emerald-200 border border-emerald-500/40 hover:border-emerald-400'
          }`}
        >
          <span className="shrink-0">✈️</span>
          <span className="truncate">Ôn 3.0 &amp; CSC</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setExamTargetLevel('all');
            setActiveSection('exams');
          }}
          className={`w-full px-3 py-2.5 rounded-2xl text-xs font-black transition cursor-pointer flex items-center justify-center gap-1.5 text-center touch-anchor-btn ${
            activeSection === 'exams'
              ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg'
              : 'bg-slate-900 text-purple-200 border border-purple-500/40 hover:border-purple-400'
          }`}
        >
          <span className="shrink-0">📝</span>
          <span className="truncate">Thi CBT HSK 1–9</span>
        </button>

        <button
          type="button"
          onClick={() => setShowZhVoiceStudio(true)}
          className="w-full px-3 py-2.5 rounded-2xl bg-gradient-to-r from-rose-500/20 to-amber-500/20 hover:from-rose-500/35 hover:to-amber-500/35 border border-rose-400/50 text-rose-200 text-xs font-black flex items-center justify-center gap-1.5 text-center cursor-pointer transition touch-anchor-btn"
          title="Mở Studio tinh chỉnh giọng Bắc Kinh / Đài Loan, Tách từng chữ & Shadowing 3x"
        >
          <Volume2 className="h-4 w-4 text-amber-300 shrink-0" />
          <span className="truncate">Studio Giọng</span>
        </button>

        <button
          type="button"
          onClick={() => openStudyClockStudio({ subjectId: 'chinese', tab: 'clock' })}
          className="w-full px-3 py-2.5 rounded-2xl bg-gradient-to-r from-cyan-500/20 to-indigo-500/20 hover:from-cyan-500 hover:to-indigo-500 border border-cyan-400/50 text-cyan-200 hover:text-slate-950 text-xs font-black flex items-center justify-center gap-1.5 text-center cursor-pointer transition touch-anchor-btn"
          title="Bật Đồng Hồ Đếm Giờ Học Tập 3D cho môn Tiếng Trung HSK"
        >
          <span className="shrink-0">⏱️</span>
          <span className="truncate">Đồng Hồ 3D</span>
        </button>
      </div>

      {activeSection === 'study_abroad_prep' ? (
        !cscGate.allowed ? (
          <TierLockedGateOverlay
            requiredTier="vip_pro"
            title="Trung Tâm Luyện Thi Du Học CSC & Học Bổng Trung Quốc (HSK 6–9)"
            icon="✈️"
            summaryText={cscGate.summaryText}
            highlights={[
              'Trọn bộ 100 đề chuyên sâu ôn thi Học bổng Chính phủ Trung Quốc (CSC)',
              'Kho từ vựng học thuật HSK 6–9 chuẩn CTI 3.0 mới nhất',
              'Chiến lược viết luận, phỏng vấn học bổng & chấm điểm tự động'
            ]}
            currentTier={effectiveUserTier}
            currentUser={currentUserObj}
            onGoHome={() => setActiveSection('dictionary')}
          />
        ) : (
        <React.Suspense
          fallback={
            <div className="rounded-3xl border border-slate-800 bg-slate-950 p-10 text-center text-emerald-300 font-black">
              ⏳ Đang nạp Trung Tâm Ôn Thi HSK 3.0 &amp; Cẩm Nang Du Học Trung Quốc...
            </div>
          }
        >
          <HskStudyAbroadPrepSuite
            onOpenChineseVoiceStudio={() => setShowZhVoiceStudio(true)}
            onOpenCurriculum30={() => {
              setActiveSection('curriculum_30');
              scrollToTop(true);
            }}
            onOpenMockExams={() => {
              setActiveSection('exams');
              scrollToTop(true);
            }}
            onJumpToStudyAbroadVocab={() => {
              resetAllFilters();
              setStudyAbroadOnly(true);
              setActiveSection('dictionary');
              scrollToTop(true);
            }}
          />
        </React.Suspense>
        )
      ) : activeSection === 'curriculum_30' ? (
        <React.Suspense
          fallback={
            <div className="rounded-3xl border border-slate-800 bg-slate-950 p-10 text-center text-cyan-300 font-black">
              ⏳ Đang nạp Bộ 100 Bài Tập Giáo Trình Mới HSK 3.0...
            </div>
          }
        >
          <Hsk30CurriculumSuite
            onOpenChineseVoiceStudio={() => setShowZhVoiceStudio(true)}
            initialView={curriculumInitialView}
            addToast={addToast}
            onJumpToVocabTheme={(themeId) => {
              resetAllFilters();
              if (themeId && themeId !== 'all') {
                setSelectedMasterTheme(themeId);
                const th = vocabMasterDir.themesById.get(themeId);
                if (th) setSelectedDifficultyTier(th.tier);
              }
              setActiveSection('dictionary');
              scrollToTop(true);
            }}
          />
        </React.Suspense>
      ) : activeSection === 'exams' ? (
        <React.Suspense
          fallback={
            <div className="rounded-3xl border border-slate-800 bg-slate-950 p-10 text-center text-amber-300 font-black">
              ⏳ Đang nạp Hệ Thống Thi Mô Phỏng CBT HSK 1–9 &amp; 100 Đề HSK 2–3...
            </div>
          }
        >
          <HskExamSuite
            initialLevel={examTargetLevel}
            onNavigateTab={onNavigateTab}
            onOpenVocabForLevel={(lv) => {
              setVocab30TargetLevel(lv);
              setActiveSection('hsk30_11k');
              scrollToTop(true);
            }}
            addToast={addToast}
          />
        </React.Suspense>
      ) : activeSection === 'hsk30_11k' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-2xl border border-pink-400/30 bg-[#141022]">
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => setActiveSection('dictionary')}
                className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-white/10 text-xs font-black cursor-pointer"
              >
                🧸 Từ Điển 3D Cute ({mergedChineseDb.length.toLocaleString('en-US')} Từ)
              </button>
              <button
                type="button"
                onClick={() => setActiveSection('hsk30_11k')}
                className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-pink-500 text-slate-950 text-xs font-black cursor-pointer shadow"
              >
                👑 Kho Đầy Đủ HSK 1–9 (10,896 Từ · 0 Trùng · 200 Bài)
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                setExamTargetLevel(vocab30TargetLevel);
                setActiveSection('exams');
                scrollToTop(true);
              }}
              className="px-3 py-1.5 rounded-xl bg-purple-500/20 hover:bg-purple-500 text-purple-200 hover:text-white border border-purple-400/40 text-xs font-black cursor-pointer"
            >
              📝 Vào Phòng Thi CBT HSK 1–9 →
            </button>
          </div>
          <React.Suspense
            fallback={
              <div className="rounded-3xl border border-slate-800 bg-slate-950 p-10 text-center text-cyan-300 font-black">
                ⏳ Đang nạp Kho 10,896 Từ Vựng Chuẩn HSK 1–9 (200 Bài · 0 Trùng)...
              </div>
            }
          >
            <Hsk30VocabBankPanel
              initialLevel={vocab30TargetLevel}
              initialQuery={searchQuery}
              onOpenExamForLevel={(lv) => {
                setExamTargetLevel(lv);
                setActiveSection('exams');
                scrollToTop(true);
              }}
              addToast={addToast}
            />
          </React.Suspense>
        </div>
      ) : (
        <>
      {/* EXACT 4 EVEN QUICK SWITCHER BAR (2x2 mobile / 4x1 desktop) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 p-2.5 rounded-2xl border border-cyan-400/30 bg-[#141022]">
        <button
          type="button"
          onClick={() => setActiveSection('dictionary')}
          className="w-full px-3 py-2 rounded-xl bg-gradient-to-r from-pink-500 to-amber-500 text-slate-950 text-xs font-black cursor-pointer shadow text-center truncate"
        >
          🧸 Từ Điển 3D ({mergedChineseDb.length.toLocaleString('en-US')})
        </button>
        <button
          type="button"
          onClick={() => setActiveSection('hsk30_11k')}
          className="w-full px-3 py-2 rounded-xl bg-slate-900 hover:bg-cyan-500/20 text-cyan-200 border border-cyan-400/45 text-xs font-black cursor-pointer transition-colors text-center truncate"
        >
          👑 Kho HSK 1–9 (10,896 Từ) →
        </button>
        <button
          type="button"
          onClick={() => {
            setExamTargetLevel('all');
            setActiveSection('exams');
            scrollToTop(true);
          }}
          className="w-full px-3 py-2 rounded-xl bg-purple-500/20 hover:bg-purple-500 text-purple-200 hover:text-white border border-purple-400/40 text-xs font-black cursor-pointer text-center truncate"
        >
          📝 Thi CBT HSK 1–9 →
        </button>
        <button
          type="button"
          onClick={() => openInChineseWritingStudio('')}
          className="w-full px-3 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500 text-emerald-200 hover:text-slate-950 border border-emerald-400/45 text-xs font-black cursor-pointer text-center truncate"
        >
          ✍️ Tập Viết Hán Tự →
        </button>
      </div>
      {/* 1. CUTE KAWAII CHINESE DICTIONARY COMMAND BAR */}
      <div className="rounded-[26px] p-4 sm:p-5 border border-pink-400/35 bg-gradient-to-r from-[#231432] via-[#1f1328] to-[#141a2e] shadow-lg relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="min-w-0 text-center md:text-left">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
              <h2 className="text-lg sm:text-xl md:text-2xl font-black text-white font-heading leading-tight">
                🐼 Từ Điển Tiếng Trung 3D Cute HSK 1–6
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-200 text-[10.5px] font-black font-mono-code">
                {mergedChineseDb.length.toLocaleString('en-US')} từ chuẩn
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-400/15 border border-emerald-300/40 text-emerald-200 text-[10.5px] font-black font-mono-code">
                ⭐ {masteredIds.size} thuộc
              </span>
              <button
                type="button"
                data-zh-dict-autoplay="true"
                onClick={() => {
                  const next = !isDictAutoPlay;
                  setIsDictAutoPlay(next);
                  if (next && filteredEntries.length > 0 && !selectedEntry) {
                    setSelectedEntry(filteredEntries[0]);
                  }
                  if (!next) stopSpeaking();
                }}
                className={`px-2.5 py-0.5 rounded-full border text-[10.5px] font-black cursor-pointer transition ${
                  isDictAutoPlay
                    ? 'bg-emerald-400 text-slate-950 border-emerald-200 animate-pulse'
                    : 'bg-cyan-500/20 hover:bg-cyan-400 hover:text-slate-950 border-cyan-400/45 text-cyan-200'
                }`}
              >
                {isDictAutoPlay ? '⏸️ Dừng Tự Học' : '⚡ Học Tự Động (Auto-Play)'}
              </button>
            </div>
            <p className="text-[11px] sm:text-xs text-pink-100/80 mt-0.5 hidden sm:block">
              Sticker 3D chuẩn nghĩa • Chữ Hán &amp; Pinyin tô màu 5 thanh điệu • Sóng thanh điệu • Hán–Việt &amp; giọng Bắc Kinh.
            </p>
            {showToneColors && (
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-1.5 mt-2 text-[10px] font-black">
                <span className="px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-300 border border-sky-400/30">1 ˉ Ngang</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/30">2 ˊ Lên</span>
                <span className="px-2 py-0.5 rounded-full bg-fuchsia-500/15 text-fuchsia-300 border border-fuchsia-400/30">3 ˇ Trầm bổng</span>
                <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-400/30">4 ˋ Rơi mạnh</span>
                <span className="px-2 py-0.5 rounded-full bg-slate-700/50 text-slate-300 border border-slate-500/35">· Nhẹ</span>
              </div>
            )}
          </div>

          {/* EXACT 4 EVEN HERO TOOL BUTTONS (2x2 mobile / 4x1 desktop) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 shrink-0 w-full md:w-auto">
            <button
              type="button"
              onClick={() => setShowViPhoneticStudio((prev) => !prev)}
              className={`w-full px-3 py-1.5 rounded-full border text-xs font-black cursor-pointer transition-colors flex items-center justify-center gap-1 text-center ${
                showViPhoneticStudio
                  ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white border-pink-200 shadow-md'
                  : 'bg-pink-500/20 hover:bg-pink-500/35 text-pink-100 border-pink-400/50'
              }`}
              title="Gõ hoặc dán bất kỳ chữ Hán / Pinyin nào để phiên âm sang tiếng Việt siêu chi tiết"
            >
              <span className="truncate">🇻🇳 Phiên Âm Việt</span>
              <span className="text-[10px] shrink-0">{showViPhoneticStudio ? '▲' : '▼'}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowToneColors((prev) => !prev)}
              className={`w-full px-3 py-1.5 rounded-full border text-xs font-black cursor-pointer transition-colors flex items-center justify-center gap-1 text-center ${
                showToneColors
                  ? 'bg-pink-500/25 text-pink-100 border-pink-300/55'
                  : 'bg-white/[0.06] text-slate-300 border-white/15'
              }`}
              title="Bật/tắt tô màu chữ Hán & Pinyin theo 5 thanh điệu"
            >
              <span className="truncate">🎨 Màu Thanh</span>
            </button>
            <button
              type="button"
              onClick={() => setShowToneGuide((prev) => !prev)}
              className={`w-full px-3 py-1.5 rounded-full border text-xs font-black cursor-pointer transition-colors flex items-center justify-center gap-1 text-center ${
                showToneGuide
                  ? 'bg-amber-400 text-slate-950 border-amber-200'
                  : 'bg-rose-500/20 hover:bg-rose-500/35 border-amber-400/40 text-amber-200'
              }`}
            >
              <span className="truncate">🎵 5 Thanh Điệu</span>
              <span className="text-[10px] shrink-0">{showToneGuide ? '▲' : '▼'}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowZhVoiceStudio(true)}
              className="w-full px-3 py-1.5 rounded-full border text-xs font-black cursor-pointer transition-colors flex items-center justify-center gap-1 text-center bg-cyan-500/20 hover:bg-cyan-500/35 border-cyan-400/45 text-cyan-200"
              title="Tinh chỉnh giọng đọc Bắc Kinh / Đài Loan & Shadowing"
            >
              <span className="truncate">🎙️ Studio Giọng</span>
            </button>
          </div>
        </div>

        {/* Collapsible Tone Marks & Pronunciation Interactive Guide */}
        {showToneGuide && (
          <div className="mt-5 pt-4 border-t border-white/10 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => setToneGuideTab('tones')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black transition cursor-pointer flex items-center gap-1.5 ${
                    toneGuideTab === 'tones'
                      ? 'bg-amber-400 text-slate-950 font-black shadow'
                      : 'bg-slate-900 text-slate-300 border border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>🎵 5 Thanh Điệu &amp; Biến Điệu</span>
                </button>
                <button
                  type="button"
                  onClick={() => setToneGuideTab('rules')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black transition cursor-pointer flex items-center gap-1.5 ${
                    toneGuideTab === 'rules'
                      ? 'bg-pink-500 text-white font-black shadow'
                      : 'bg-slate-900 text-slate-300 border border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <span>🗣️ {PINYIN_TO_VI_RULES_GUIDE.length} Quy Tắc Đọc Pinyin → Tiếng Việt</span>
                </button>
                {onNavigateTab && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        try {
                          sessionStorage.setItem('kids_phonetics_target_tab', 'zh');
                        } catch {}
                        onNavigateTab('phonetics');
                      }}
                      className="px-3 py-1.5 rounded-xl text-xs font-black transition cursor-pointer flex items-center gap-1.5 bg-gradient-to-r from-rose-600/85 to-amber-500/85 hover:from-rose-500 hover:to-amber-400 text-white shadow"
                    >
                      <span>🧮 Mở Ma Trận Pinyin 24×37 →</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigateTab('chinese_theory')}
                      className="px-3 py-1.5 rounded-xl text-xs font-black transition cursor-pointer flex items-center gap-1.5 bg-slate-900 hover:bg-rose-500/20 border border-rose-400/40 text-rose-200 shadow"
                    >
                      <span>🏮 Lý Thuyết TQ HSK 1–9 →</span>
                    </button>
                  </>
                )}
              </div>

              <span className="text-[11px] text-slate-300">
                ⚡ Mẹo vàng: Hai thanh 3 đứng cạnh nhau → chữ đầu đọc thành thanh 2 (ví dụ: nǐ hǎo → ní hǎo)
              </span>
            </div>

            {toneGuideTab === 'tones' ? (
              <div data-even-mobile="true" className="grid grid-cols-2 lg:grid-cols-5 gap-2 sm:gap-2.5 items-stretch">
                {TONE_MARKS_GUIDE.map((t) => (
                  <div
                    key={t.tone}
                    className="h-full p-2.5 sm:p-3.5 rounded-2xl bg-slate-950/90 border border-slate-800 flex flex-col items-center justify-between text-center gap-1.5"
                  >
                    <div className="inline-flex items-center justify-center gap-1.5">
                      <span className="text-xs font-black text-rose-300">{t.name}</span>
                      <button
                        type="button"
                        onClick={() => speakWord(t.example.split(' ')[0], { lang: 'zh-CN', slow: true })}
                        className="p-1 rounded-lg bg-slate-800 hover:bg-rose-600 text-rose-200 cursor-pointer"
                        title="Nghe mẫu thanh điệu"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="text-sm font-pinyin font-black text-cyan-300">{t.mark}</div>
                    <div className="text-[10px] font-bold text-amber-300">{t.pitch}</div>
                    <div className="text-[11px] font-bold text-white">{t.example}</div>
                    <p className="text-[10px] text-slate-400 leading-snug">{t.desc}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div data-even-mobile="true" data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5 items-stretch">
                {PINYIN_TO_VI_RULES_GUIDE.map((r, idx) => (
                  <div
                    key={idx}
                    className="h-full p-2.5 sm:p-3.5 rounded-2xl bg-slate-950/90 border border-pink-500/30 flex flex-col items-center justify-between text-center gap-1.5"
                  >
                    <div className="inline-flex items-center justify-center gap-2">
                      <span className="text-xs font-black font-pinyin text-cyan-300 bg-cyan-950/60 px-2 py-0.5 rounded-lg border border-cyan-500/30">
                        {r.group}
                      </span>
                      <span className="text-[10px] text-pink-300 font-bold">Mẹo #{idx + 1}</span>
                    </div>
                    <div className="text-xs font-bold text-white leading-snug">
                      👉 {r.rule}
                    </div>
                    <div className="w-full text-[11px] text-amber-200 italic font-pinyin bg-slate-900/80 p-1.5 rounded-xl border border-slate-800">
                      Ví dụ: {r.sample}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* 1.2 INTERACTIVE CHINESE -> VIETNAMESE PHONETIC READING STUDIO (ON-DEMAND) */}
      {showViPhoneticStudio && (
        <ChineseViPhoneticStudio
          dictEntries={mergedChineseDb}
          onWriteChar={(ch) => openInChineseWritingStudio(ch, ch)}
          addToast={addToast}
        />
      )}

      {/* 1.5 DAILY HSK 3.0 REVIEW REMINDER BAR */}
      <div className="rounded-2xl sm:rounded-3xl border border-amber-400/40 bg-gradient-to-r from-amber-950/40 via-slate-950/95 to-rose-950/35 p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 shadow-lg">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-amber-500/20 border border-amber-400/45 flex items-center justify-center text-amber-300 shrink-0">
            <Bell className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs sm:text-sm font-black text-white flex items-center gap-1.5 sm:gap-2 flex-wrap">
              <span>🔔 Ôn HSK:</span>
              <span className="text-orange-300">🔥 {dailyPlanSummary.streakDays}d</span>
              <span className="text-emerald-300">
                ✅ {dailyPlanSummary.todayCompletedSlots.length}/{dailyPlanSummary.enabledSlotCount} ca
              </span>
              <span className="text-rose-300">🔁 {dailyPlanSummary.dueSrsWords.length} SRS</span>
            </div>
            {dailyPlanSummary.nextUpcomingSlot && (
              <div className="text-[10.5px] sm:text-[11px] text-slate-300 truncate">
                ⏰ Kế tiếp: <strong className="text-amber-300">{dailyPlanSummary.nextUpcomingSlot.time}</strong> —{' '}
                {dailyPlanSummary.nextUpcomingSlot.icon} {dailyPlanSummary.nextUpcomingSlot.title}
              </div>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setCurriculumInitialView('daily_review');
            setActiveSection('curriculum_30');
            scrollToTop(true);
          }}
          className="w-full sm:w-auto min-h-[40px] px-4 py-2 rounded-xl sm:rounded-2xl bg-gradient-to-r from-amber-500 to-rose-500 hover:brightness-110 text-slate-950 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer shadow shrink-0"
        >
          <Bell className="h-3.5 w-3.5" />
          <span>Mở Lịch Ôn &amp; Chuông iPhone →</span>
        </button>
      </div>

      {/* 1.8 MASTER VOCABULARY TABLE OF CONTENTS (BASIC -> INTERMEDIATE -> ADVANCED · 18 THEMES) */}
      <div className="rounded-3xl border border-cyan-500/35 bg-slate-950/95 p-3.5 sm:p-5 space-y-3.5 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-0.5">
            <h3 className="text-sm sm:text-base font-black text-white flex items-center gap-2">
              <ListOrdered className="h-4 w-4 text-cyan-300 shrink-0" />
              <span>📑 MỤC LỤC TỪ VỰNG THEO CHỦ ĐỀ (CƠ BẢN → TRUNG CẤP → NÂNG CAO)</span>
            </h3>
            <p className="text-[11px] text-slate-400">
              Gom trọn {vocabMasterDir.totalWords.toLocaleString()} từ vựng vào 3 Cấp Độ &amp; 18 Chủ Đề chuẩn hóa (I.1 → III.6), mặc định sắp xếp từ dễ đến khó (HSK 1 → Bậc 9).
            </p>
          </div>
          <div className="flex items-center gap-2">
            {(selectedMasterTheme !== 'all' || selectedDifficultyTier !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setSelectedMasterTheme('all');
                  setSelectedDifficultyTier('all');
                }}
                className="px-2.5 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/35 text-rose-200 border border-rose-400/40 text-[11px] font-black cursor-pointer"
              >
                ↺ Xem Tất Cả 18 Chủ Đề
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowVocabToc((v) => !v)}
              className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-black text-cyan-300 cursor-pointer"
            >
              {showVocabToc ? 'Thu gọn Mục lục ▲' : 'Mở Mục lục 18 Chủ đề ▼'}
            </button>
          </div>
        </div>

        {/* 3 Difficulty Tier Pills */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          <button
            type="button"
            onClick={() => {
              setSelectedDifficultyTier('all');
              setSelectedMasterTheme('all');
            }}
            className={`px-3 py-2 rounded-2xl text-xs font-black border cursor-pointer transition text-center ${
              selectedDifficultyTier === 'all' && selectedMasterTheme === 'all'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white border-cyan-300 shadow'
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:text-white'
            }`}
          >
            🌈 Tất Cả 3 Cấp ({vocabMasterDir.totalWords.toLocaleString()} Từ)
          </button>
          {HSK30_DIFFICULTY_TIERS.map((tier) => {
            const tierData = vocabMasterDir.tiers.find((t) => t.id === tier.id);
            const isActive = selectedDifficultyTier === tier.id && selectedMasterTheme === 'all';
            return (
              <button
                key={tier.id}
                type="button"
                onClick={() => {
                  setSelectedDifficultyTier(tier.id);
                  setSelectedMasterTheme('all');
                }}
                className={`px-3 py-2 rounded-2xl text-xs font-black border cursor-pointer transition text-center ${
                  isActive
                    ? tier.pillActive + ' shadow'
                    : 'bg-slate-900 text-slate-200 border-slate-800 hover:border-slate-600'
                }`}
              >
                {tier.icon} {tier.roman}: {tier.shortLabel} ({tierData?.totalWords || 0})
              </button>
            );
          })}
        </div>

        {/* Expandable 18-Theme Directory Grouped by Basic -> Intermediate -> Advanced */}
        {showVocabToc && (
          <div className="space-y-3.5 pt-1">
            {vocabMasterDir.tiers
              .filter((t) => selectedDifficultyTier === 'all' || t.id === selectedDifficultyTier)
              .map((tier) => (
                <div
                  key={tier.id}
                  className={`p-3 rounded-2xl border space-y-2.5 ${tier.accentBorder} ${tier.accentBg}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs font-black text-white">
                      {tier.icon} {tier.title}
                    </div>
                    <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black border ${tier.badgeClass}`}>
                      {tier.themes.length} Chủ đề • {tier.totalWords} từ
                    </span>
                  </div>

                  <div data-even-mobile="true" data-even-grid="true" className="grid grid-cols-2 lg:grid-cols-4 gap-2">
                    {tier.themes.map((th) => {
                      const isPicked = selectedMasterTheme === th.id;
                      const masteredInTheme = th.entries.reduce(
                        (cnt, e) => cnt + (masteredIds.has(e.id) ? 1 : 0),
                        0
                      );
                      return (
                        <button
                          key={th.id}
                          type="button"
                          onClick={() => {
                            if (isPicked) {
                              setSelectedMasterTheme('all');
                            } else {
                              setSelectedDifficultyTier(tier.id);
                              setSelectedMasterTheme(th.id);
                              setSelectedTopic('all');
                            }
                          }}
                          className={`p-2.5 rounded-2xl border text-left transition cursor-pointer flex items-start justify-between gap-2 ${
                            isPicked
                              ? 'bg-amber-500/20 border-amber-400 ring-1 ring-amber-400/60 shadow-lg'
                              : 'bg-slate-950/90 border-white/[0.08] hover:border-cyan-400/50 hover:bg-slate-900'
                          }`}
                        >
                          <div className="min-w-0 flex-1 space-y-0.5">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="px-1.5 py-0.5 rounded bg-slate-800 text-amber-300 text-[10px] font-black font-mono-code">
                                {th.code}
                              </span>
                              <span className="text-xs font-black text-white truncate">
                                {th.icon} {th.title}
                              </span>
                            </div>
                            <div className="text-[10px] text-slate-400 truncate">{th.zhTitle}</div>
                          </div>
                          <div className="text-right shrink-0">
                            <div className="text-[11px] font-black text-cyan-300 font-mono-code">
                              {th.count} từ
                            </div>
                            <div className="text-[9px] font-bold text-emerald-300">
                              ✓ {masteredInTheme}/{th.count}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
          </div>
        )}

        {selectedMasterTheme !== 'all' && vocabMasterDir.themesById.get(selectedMasterTheme) && (
          <div className="p-2.5 rounded-2xl bg-amber-500/15 border border-amber-400/45 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-black text-amber-200">
              📌 Đang lọc theo Chủ đề {vocabMasterDir.themesById.get(selectedMasterTheme).code}:{' '}
              {vocabMasterDir.themesById.get(selectedMasterTheme).icon}{' '}
              {vocabMasterDir.themesById.get(selectedMasterTheme).title} (đã sắp xếp Cơ Bản → Nâng Cao)
            </span>
            <button
              type="button"
              onClick={() => setSelectedMasterTheme('all')}
              className="px-2.5 py-1 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-black cursor-pointer"
            >
              ✕ Bỏ lọc chủ đề
            </button>
          </div>
        )}
      </div>

      {/* 2. SUPER-DETAILED CHINESE SEARCH & MULTI-FACET FILTER ENGINE */}
      <div className="rounded-3xl border border-slate-800 bg-slate-950/95 p-3.5 sm:p-5 space-y-3.5 shadow-xl">
        {/* Search Input + Quick Action Buttons */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-2.5">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-amber-300" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitRecentSearch(searchQuery);
              }}
              onBlur={() => commitRecentSearch(searchQuery)}
              placeholder="Tra Giản/Phồn thể (高铁), Pinyin thanh số (ni3 hao3), viết tắt (tsg, zfb), Bộ thủ (氵), #hsk4 <=12n, hoặc dán cả câu..."
              className="w-full pl-10 pr-10 py-3 rounded-2xl bg-slate-900 border border-slate-700 focus:border-amber-400 focus:outline-none text-xs sm:text-sm text-white placeholder-slate-400"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                title="Xóa ô tìm kiếm"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setStudyAbroadOnly((v) => !v)}
              className={`px-3 py-2.5 rounded-2xl text-xs font-black border transition cursor-pointer ${
                studyAbroadOnly
                  ? 'bg-emerald-500/25 text-emerald-200 border-emerald-400 shadow'
                  : 'bg-slate-900 text-emerald-300 border-emerald-500/35 hover:border-emerald-400'
              }`}
              title="Lọc riêng bộ từ sống còn Du học Trung Quốc (CSC, Visa, Alipay, 12306...)"
            >
              ✈️ {studyAbroadOnly ? 'Đang Lọc Du Học TQ' : 'Từ Du Học TQ (74)'}
            </button>

            <button
              type="button"
              onClick={() => setShowAdvFilters((v) => !v)}
              className={`px-3 py-2.5 rounded-2xl text-xs font-black border transition cursor-pointer flex items-center gap-1.5 ${
                showAdvFilters
                  ? 'bg-amber-500 text-slate-950 border-amber-300'
                  : 'bg-slate-900 text-amber-200 border-amber-500/40 hover:border-amber-400'
              }`}
            >
              <Filter className="h-3.5 w-3.5" />
              <span>Bộ Lọc Chi Tiết {showAdvFilters ? '▲' : '▼'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowTraditional((v) => !v)}
              className={`px-3 py-2.5 rounded-2xl text-xs font-black border transition cursor-pointer ${
                showTraditional
                  ? 'bg-amber-500/20 text-amber-200 border-amber-400'
                  : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-amber-400/50'
              }`}
              title="Chuyển đổi hiển thị Giản Thể ↔ Phồn Thể"
            >
              {showTraditional ? '繁 Phồn Thể' : '简 Giản Thể'}
            </button>
          </div>
        </div>

        {/* Search Scope Selector + Sort (Evenly Divided Grid, Zero Overflow) */}
        <div className="space-y-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span className="text-[10px] font-black uppercase text-slate-400">Phạm vi khớp:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full sm:w-auto px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-[11px] font-bold text-slate-200 cursor-pointer"
              title="Sắp xếp thứ tự kết quả"
            >
              <option value="relevance">🎯 Sắp xếp: Độ khớp cao nhất</option>
              <option value="hsk_asc">📈 Cấp HSK: Thấp → Cao</option>
              <option value="hsk_desc">📉 Cấp HSK: Cao → Thấp</option>
              <option value="strokes_asc">✍️ Số nét: Ít → Nhiều nét</option>
              <option value="strokes_desc">✍️ Số nét: Nhiều → Ít nét</option>
              <option value="len_asc">📏 Độ dài: Từ đơn 1 chữ → Ghép</option>
            </select>
          </div>
          {/* EXACT 6 EVEN SEARCH SCOPES (2x3 mobile/tablet / 6x1 desktop) */}
          <div data-even-grid="true" className="grid grid-cols-2 lg:grid-cols-6 gap-1.5 w-full">
            {SEARCH_SCOPES.map((sc) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => setSearchScope(sc.id)}
                className={`w-full px-2 py-1.5 rounded-xl text-[11px] font-bold border transition cursor-pointer text-center truncate ${
                  searchScope === sc.id
                    ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/60'
                    : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                }`}
              >
                {sc.label}
              </button>
            ))}
          </div>
        </div>

        {/* Quick Search Demos & Recent Search History (Evenly Divided Grid) */}
        <div className="space-y-2 text-[11px]">
          <div className="space-y-1.5">
            <span className="text-[10px] font-black uppercase text-amber-300 block">Thử tra thông minh:</span>
            <div data-even-grid="true" className="grid grid-cols-2 lg:grid-cols-6 gap-1.5 w-full">
              {QUICK_SEARCH_DEMOS.map((d) => (
                <button
                  key={d.value}
                  type="button"
                  onClick={() => {
                    setSearchQuery(d.value);
                    commitRecentSearch(d.value);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-amber-500/20 border border-slate-800 hover:border-amber-400/50 text-slate-300 hover:text-amber-200 transition cursor-pointer text-center truncate"
                  title={d.label}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          {recentSearches.length > 0 && (
            <div className="space-y-1.5">
              <span className="text-[10px] font-black uppercase text-slate-400 block">Gần đây:</span>
              <div className="flex flex-wrap gap-1.5 w-full">
                {recentSearches.map((rq) => (
                  <button
                    key={rq}
                    type="button"
                    onClick={() => setSearchQuery(rq)}
                    className="px-2.5 py-1 rounded-xl bg-cyan-950/50 border border-cyan-500/30 text-cyan-200 hover:bg-cyan-500/25 cursor-pointer text-center"
                    title={rq}
                  >
                    🕒 {rq}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Expanded Super-Detailed Filter Drawer */}
        {showAdvFilters && (
          <div className="p-3.5 rounded-2xl bg-slate-900/95 border border-amber-500/30 space-y-3">
            <div data-even-grid="true" className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
              <select
                value={selectedTopic}
                onChange={(e) => setSelectedTopic(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs font-bold text-white cursor-pointer"
              >
                <option value="all">📚 Tất Cả Chủ Đề ({CHINESE_DICTIONARY_DATABASE.length})</option>
                {CHINESE_TOPICS.map((t) => (
                  <option key={t.topic} value={t.topic}>
                    {t.topic} ({t.count})
                  </option>
                ))}
              </select>

              <select
                value={selectedRadical}
                onChange={(e) => setSelectedRadical(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs font-bold text-amber-200 cursor-pointer"
              >
                {RADICAL_FILTER_GROUPS.map((rg) => (
                  <option key={rg.id} value={rg.id}>
                    {rg.label}
                  </option>
                ))}
              </select>

              <select
                value={selectedPos}
                onChange={(e) => setSelectedPos(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs font-bold text-white cursor-pointer"
              >
                {POS_FILTERS.map((pf) => (
                  <option key={pf.id} value={pf.id}>
                    {pf.label}
                  </option>
                ))}
              </select>

              <select
                value={strokeRange}
                onChange={(e) => setStrokeRange(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs font-bold text-cyan-200 cursor-pointer"
              >
                <option value="all">📐 Số Nét: Tất Cả</option>
                <option value="1-6">✍️ 1–6 nét (Chữ đơn dễ viết)</option>
                <option value="7-12">✍️ 7–12 nét (Thông dụng)</option>
                <option value="13-20">✍️ 13–20 nét (Từ ghép 2 chữ)</option>
                <option value="21+">✍️ 21+ nét (Chữ dài / Thành ngữ)</option>
              </select>

              <select
                value={charLenFilter}
                onChange={(e) => setCharLenFilter(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs font-bold text-pink-200 cursor-pointer"
              >
                <option value="all">🔢 Độ Dài: Mọi Từ</option>
                <option value="1">1️⃣ Từ Đơn 1 Chữ</option>
                <option value="2">2️⃣ Từ Ghép 2 Chữ</option>
                <option value="3">3️⃣ Cụm 3 Chữ</option>
                <option value="4+">4️⃣ Thành Ngữ / 4+ Chữ</option>
              </select>
            </div>

            {/* Pinyin Tone Insert Keyboard + HSK 3.0 Band Filter + Icon 3D Filter */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/[0.06]">
              <div className="flex items-center gap-1 flex-wrap">
                <span className="text-[10px] font-black text-cyan-300 mr-1">Phím thanh điệu:</span>
                {QUICK_PINYIN_TONES.map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => setSearchQuery((q) => q + ch)}
                    className="w-6 h-6 rounded bg-slate-950 hover:bg-cyan-500/30 border border-slate-800 text-xs font-mono-code text-cyan-200 cursor-pointer"
                  >
                    {ch}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <select
                  value={selectedHsk30}
                  onChange={(e) => setSelectedHsk30(e.target.value)}
                  className="px-2.5 py-1.5 rounded-xl bg-slate-950 border border-emerald-500/40 text-xs font-bold text-emerald-200 cursor-pointer"
                >
                  <option value="all">🎓 Chuẩn HSK 3.0: Mọi Bậc</option>
                  <option value="1">Bậc 1 (Sơ cấp 3.0)</option>
                  <option value="2">Bậc 2 (Sơ cấp 3.0)</option>
                  <option value="3">Bậc 3 (Sơ cấp 3.0)</option>
                  <option value="4">Bậc 4 (Trung cấp 3.0)</option>
                  <option value="5">Bậc 5 (Trung cấp 3.0)</option>
                  <option value="6">Bậc 6 (Trung cấp 3.0)</option>
                  <option value="7">Bậc 7–9 (Cao cấp / Thành ngữ)</option>
                </select>

                <button
                  type="button"
                  onClick={() => setIconFilter((f) => (f === '3d' ? 'all' : '3d'))}
                  className={`px-2.5 py-1.5 rounded-xl text-xs font-black border cursor-pointer ${
                    iconFilter === '3d'
                      ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400'
                      : 'bg-slate-950 text-slate-300 border-slate-700'
                  }`}
                >
                  🎨 Icon 3D ({CHINESE_DICT_STATS.with3DIconEntries})
                </button>

                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="px-2.5 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/40 text-rose-200 text-xs font-black cursor-pointer"
                >
                  ↺ Đặt Lại Tất Cả
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Live Sentence Segmenter Banner when user enters/pastes a Chinese sentence */}
        {sentenceTokens.length >= 2 && (
          <div className="p-3.5 rounded-2xl bg-gradient-to-r from-cyan-950/60 to-indigo-950/50 border border-cyan-400/40 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-black text-cyan-200 flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-amber-300" />
                <span>🔍 Tách Từ Thông Minh Trong Câu Bạn Vừa Nhập ({sentenceTokens.length} từ nhận diện):</span>
              </span>
              <button
                type="button"
                onClick={() => speakChineseWord(deferredQuery.trim())}
                className="px-3 py-1 rounded-xl bg-rose-500/25 hover:bg-rose-500 text-rose-200 hover:text-white border border-rose-400/40 text-[11px] font-black cursor-pointer flex items-center gap-1"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>Nghe Cả Câu</span>
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {sentenceTokens.map((tok, i) => (
                <button
                  key={`${tok.entry.id}-${i}`}
                  type="button"
                  onClick={() => setSelectedEntry(tok.entry)}
                  className="px-2.5 py-1.5 rounded-xl bg-slate-950/90 hover:bg-slate-900 border border-cyan-500/30 hover:border-amber-400 text-left cursor-pointer transition"
                  title="Bấm để xem chi tiết từ này"
                >
                  <div className="text-sm font-black text-white font-zh">{tok.surface}</div>
                  <div className="text-[10px] font-pinyin text-cyan-300">{tok.entry.pinyin}</div>
                  <div className="text-[10px] text-amber-200 truncate max-w-[140px]">{tok.entry.meaning}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* EXACT 8 EVEN HSK 1 → HSK 9 PROGRESSION TABS (2x4 mobile / 4x2 tablet / 8x1 desktop — ZERO ORPHAN) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-1.5 w-full">
          <button
            type="button"
            onClick={() => setSelectedHsk('all')}
            className={`w-full px-2 py-2 rounded-xl text-xs font-black border transition cursor-pointer flex items-center justify-center gap-1 ${
              selectedHsk === 'all'
                ? 'bg-gradient-to-r from-rose-500 to-amber-500 text-white border-amber-300 shadow'
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-600'
            }`}
          >
            <span className="truncate">🌈 Tất Cả ({CHINESE_DICT_STATS.totalEntries})</span>
          </button>
          {HSK_LEVELS.map((lvl) => {
            const active = Number(selectedHsk) === lvl.level;
            return (
              <button
                key={lvl.level}
                type="button"
                onClick={() => setSelectedHsk(String(lvl.level))}
                className={`w-full px-2 py-2 rounded-xl text-xs font-black border transition cursor-pointer flex items-center justify-center gap-1 ${
                  active
                    ? `bg-gradient-to-r ${lvl.color} text-white border-white/50 shadow`
                    : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-600'
                }`}
                title={lvl.subtitle}
              >
                <span>{lvl.icon}</span>
                <span>HSK {lvl.level}</span>
                <span className="opacity-80 text-[10px]">({CHINESE_DICT_STATS.byHsk[lvl.level]})</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              setVocab30TargetLevel(7);
              setActiveSection('hsk30_11k');
              scrollToTop(true);
            }}
            className="w-full px-2 py-2 rounded-xl text-xs font-black border transition cursor-pointer flex items-center justify-center gap-1 bg-gradient-to-r from-fuchsia-600/25 to-amber-500/25 hover:from-fuchsia-600/45 hover:to-amber-500/45 text-amber-200 border-amber-400/45"
            title="Mở kho từ vựng cao cấp HSK 7–9 chuẩn mới (10,896 từ)"
          >
            <span className="truncate">👑 HSK 7–9</span>
          </button>
        </div>

        {/* Filter Result Info + Pagination Top Summary */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 pt-1 border-t border-slate-900">
          <span>
            Tìm thấy <strong className="text-amber-300">{filteredEntries.length}</strong> từ vựng phù hợp • Trang{' '}
            <strong className="text-white">{safePage}/{totalPages}</strong>
          </span>

          {onNavigateTab && (
            <button
              type="button"
              onClick={() => {
                onNavigateTab('flashcards');
                scrollToTop(true);
              }}
              className="text-cyan-300 hover:text-cyan-200 font-bold flex items-center gap-1 cursor-pointer"
            >
              <span>⇄ Quay lại Kho 1,500 Từ Vựng Tiếng Anh</span>
            </button>
          )}
        </div>
      </div>

      {/* 3. DICTIONARY CARD GRID */}
      {visibleEntries.length === 0 ? (
        <div className="rounded-3xl border border-slate-800 bg-slate-950/90 p-10 text-center space-y-3">
          <div className="text-5xl">🐼</div>
          <h3 className="text-lg font-black text-white">Không tìm thấy từ tiếng Trung phù hợp</h3>
          <p className="text-xs text-slate-400">
            Thử gõ Pinyin không dấu (ví dụ: <code>gaotie</code>, <code>liuxuesheng</code>), thanh số (<code>ni3 hao3</code>), Bộ thủ (<code>氵</code>) hoặc đặt lại bộ lọc.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {searchQuery.trim() && (
              <button
                type="button"
                onClick={() => setActiveSection('hsk30_11k')}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-pink-500 text-slate-950 font-black text-xs cursor-pointer shadow"
              >
                👑 Tra “{searchQuery.trim()}” trong trọn bộ 10,896 từ HSK 1–9 →
              </button>
            )}
            <button
              type="button"
              onClick={resetAllFilters}
              className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-black text-xs cursor-pointer"
            >
              Xem Toàn Bộ {CHINESE_DICT_STATS.totalEntries} Từ Vựng
            </button>
          </div>
        </div>
      ) : (
        <div id="zh-vocab-cards-top" className="grid-auto-cards items-stretch">
          {visibleEntries.map((entry) => (
            <ChineseDictCard
              key={entry.id}
              entry={entry}
              matchReasons={matchReasonsById.get(entry.id)}
              isMastered={masteredIds.has(entry.id)}
              showTraditional={showTraditional}
              showToneColors={showToneColors}
              onToggleMastered={handleToggleMastered}
              onOpenDetail={setSelectedEntry}
              onSpeakZh={handleSpeakZh}
            />
          ))}
        </div>
      )}

      {/* 4. PAGINATION BAR */}
      {totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-center gap-2 pt-2 pb-6">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => {
              setCurrentPage((p) => Math.max(1, p - 1));
              scrollToVocabCards('zh-vocab-cards-top', 88);
            }}
            className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-black text-white disabled:opacity-40 cursor-pointer flex items-center gap-1 hover:border-amber-400"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Trang Trước</span>
          </button>

          <span className="px-4 py-2 rounded-xl bg-slate-900/90 border border-slate-800 text-xs font-black text-amber-300 font-mono-code">
            Trang {safePage} / {totalPages}
          </span>

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => {
              setCurrentPage((p) => Math.min(totalPages, p + 1));
              scrollToVocabCards('zh-vocab-cards-top', 88);
            }}
            className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-black text-white disabled:opacity-40 cursor-pointer flex items-center gap-1 hover:border-amber-400"
          >
            <span>Trang Sau</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* 5. ULTRA-DETAILED CHINESE ENTRY MODAL */}
      {selectedEntry &&
        createPortal(
          <div
            data-viewport-modal="true"
            onClick={() => setSelectedEntry(null)}
            className="viewport-modal-backdrop fixed inset-0 z-[999925] bg-slate-950/85 flex items-center justify-center p-2.5 sm:p-4 pt-[max(env(safe-area-inset-top,0px),12px)] pb-[max(env(safe-area-inset-bottom,0px),12px)]"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="viewport-modal-panel relative w-full max-w-2xl max-h-[90dvh] flex flex-col rounded-3xl border-2 border-amber-400/80 bg-gradient-to-b from-slate-900 via-slate-950 to-rose-950/40 text-white shadow-2xl overflow-hidden"
            >
              {/* Modal Top Bar */}
              <div className="shrink-0 px-4 sm:px-6 py-3 bg-slate-950/95 border-b border-white/10 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className={`px-2.5 py-1 rounded-xl text-xs font-black border shrink-0 ${(HSK_META_BY_LEVEL[selectedEntry.hsk] || HSK_LEVELS[0]).badgeClass}`}>
                    {(HSK_META_BY_LEVEL[selectedEntry.hsk] || HSK_LEVELS[0]).badge}
                  </span>
                  <span className="text-xs font-bold text-slate-300 truncate">
                    {selectedEntry.topic}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleStepModal(-1)}
                    className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                    title="Từ trước"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStepModal(1)}
                    className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                    title="Từ tiếp theo"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedEntry(null)}
                    className="px-2.5 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500 text-rose-200 hover:text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                    title="Đóng"
                  >
                    <span>Đóng</span>
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Modal Scroll Body */}
              <div className="p-4 sm:p-6 overflow-y-auto custom-scrollbar space-y-5">
                {/* Visual Cute 3D Sticker + Big Tone-Colored Characters */}
                <div className="flex flex-col sm:flex-row items-center gap-5 bg-gradient-to-br from-[#231530] via-[#171226] to-[#13182a] rounded-[28px] p-4 sm:p-5 border border-pink-300/25 shadow-inner">
                  <div className="shrink-0 flex flex-col items-center gap-1">
                    <KawaiiZhStickerStage entry={selectedEntry} size="modal" showEnCaption />
                    <span className="text-[10px] font-black uppercase tracking-wider text-pink-200/90 mt-0.5">
                      {selectedEntry.has3DIcon ? '🎨 Sticker 3D Chuẩn Nghĩa' : '✨ Biểu Tượng Chuẩn'}
                    </span>
                  </div>

                  <div className="flex-1 text-center sm:text-left space-y-2 min-w-0">
                    <div className="flex flex-wrap items-baseline justify-center sm:justify-start gap-3">
                      <span className="text-4xl sm:text-5xl font-black text-white tracking-wide">
                        <ToneColoredHanzi
                          text={selectedEntry.hanzi}
                          toneList={selectedEntry.toneList}
                          enabled={showToneColors}
                        />
                      </span>
                      {selectedEntry.traditional && selectedEntry.traditional !== selectedEntry.hanzi && (
                        <span className="text-base sm:text-lg font-bold text-slate-200 bg-white/[0.08] px-2.5 py-1 rounded-2xl border border-white/15">
                          Phồn thể: <strong className="text-amber-300">{selectedEntry.traditional}</strong>
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                      <span className="inline-flex items-center gap-2 text-base sm:text-lg font-pinyin font-black bg-slate-950/80 px-3.5 py-1 rounded-full border border-white/15">
                        <ToneColoredPinyin
                          pinyin={selectedEntry.pinyin}
                          toneList={selectedEntry.toneList}
                          enabled={showToneColors}
                        />
                        <ToneMelodyMini toneList={selectedEntry.toneList} compact={false} />
                      </span>
                      {selectedEntry.hanViet && (
                        <span className="text-xs sm:text-sm font-black text-amber-200 bg-amber-500/15 px-3 py-1 rounded-full border border-amber-400/35">
                          Hán–Việt: {selectedEntry.hanViet}
                        </span>
                      )}
                    </div>

                    <div className="text-xl sm:text-2xl font-black text-pink-200">
                      {selectedEntry.meaning}
                    </div>

                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleSpeakZh(selectedEntry, false)}
                        className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 text-white font-black text-xs flex items-center gap-1.5 cursor-pointer shadow hover:brightness-110"
                      >
                        <Volume2 className="h-4 w-4" />
                        <span>Đọc Chuẩn</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => speakChineseDetailed(selectedEntry.hanzi, selectedEntry.meaning, { includeMeaning: false })}
                        className="px-3 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/35 text-cyan-200 border border-cyan-400/50 font-black text-xs cursor-pointer"
                        title="Đọc cả từ -> Tách chậm từng Hán tự phát sáng -> Đọc lại hoàn chỉnh"
                      >
                        🧩 Tách Từng Chữ
                      </button>

                      <button
                        type="button"
                        onClick={() => speakChineseShadowing(String(selectedEntry.hanzi || '').split('/')[0].trim())}
                        className="px-3 py-2 rounded-xl bg-purple-500/20 hover:bg-purple-500/35 text-purple-200 border border-purple-400/50 font-black text-xs cursor-pointer"
                        title="Luyện Shadowing 3 tốc độ (0.60x -> 0.85x -> 1.02x)"
                      >
                        🔁 3 Tốc Độ
                      </button>

                      <button
                        type="button"
                        onClick={() => handleSpeakZh(selectedEntry, false, true)}
                        className="px-3 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 text-amber-200 border border-amber-400/50 font-black text-xs cursor-pointer"
                      >
                        🇨🇳🇻🇳 Song Ngữ
                      </button>

                      {selectedEntry.meaning && (
                        <>
                          <button
                            type="button"
                            onClick={() => speakVietnamese(selectedEntry.meaning)}
                            className="px-3 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/35 text-emerald-200 border border-emerald-400/50 font-black text-xs cursor-pointer inline-flex items-center gap-1"
                            title="Nghe đọc nghĩa tiếng Việt"
                          >
                            <Volume2 className="h-3.5 w-3.5" />
                            <span>🇻🇳 Nghe nghĩa</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const zh = String(selectedEntry.hanzi || '').split('/')[0].trim();
                              const turns = [
                                { label: zh, text: zh, options: { lang: 'zh', rate: 0.95 } },
                                { label: `${zh} (chậm)`, text: zh, options: { lang: 'zh', rate: 0.68 } },
                                {
                                  label: 'Nghĩa Việt',
                                  text: `${selectedEntry.hanViet ? `Hán Việt: ${selectedEntry.hanViet}. ` : ''}Nghĩa tiếng Việt là: ${selectedEntry.meaning}.`,
                                  options: { lang: 'vi' }
                                }
                              ];
                              if (selectedEntry.exampleZh) {
                                turns.push({ label: 'Ví dụ Trung', text: selectedEntry.exampleZh, options: { lang: 'zh', rate: 0.92 } });
                                if (selectedEntry.exampleVi) {
                                  turns.push({ label: 'Ví dụ Việt', text: selectedEntry.exampleVi, options: { lang: 'vi' } });
                                }
                              }
                              speakSpeakerSequence(turns, { gapMs: 360 });
                            }}
                            className="px-3 py-2 rounded-xl bg-gradient-to-r from-cyan-500/30 to-emerald-500/30 hover:from-cyan-500 hover:to-emerald-500 text-cyan-100 hover:text-slate-950 border border-cyan-400/50 font-black text-xs cursor-pointer inline-flex items-center gap-1 transition-colors"
                            title="Đọc siêu chi tiết: Trung chuẩn → Trung chậm → Hán–Việt & Nghĩa Việt → Câu ví dụ Trung & Việt"
                          >
                            <Sparkles className="h-3.5 w-3.5" />
                            <span>🔊 Siêu Chi Tiết</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Ultra-Detailed Chinese -> Vietnamese Phonetic Reading & Mouth-Shape Coach */}
                {selectedEntry.pinyin && (
                  <ChineseViReadingCard
                    hanzi={selectedEntry.hanzi}
                    pinyin={selectedEntry.pinyin}
                    meaning={selectedEntry.meaning}
                    showToneColors={showToneColors}
                    highlightedCharIdx={highlightedCharIdx}
                    onWriteChar={(ch) => {
                      const cleanWord = String(selectedEntry.hanzi || '').split('/')[0].trim();
                      setSelectedEntry(null);
                      openInChineseWritingStudio(cleanWord, ch);
                    }}
                  />
                )}

                {/* Inline Interactive Hanzi Stroke-Order & Writing Practice inside Super-Detailed Modal */}
                <React.Suspense
                  fallback={
                    <div className="p-4 rounded-2xl bg-slate-900/90 border border-emerald-500/30 text-center text-xs font-bold text-emerald-300">
                      ✍️ Đang nạp bảng tập viết từng nét Hán tự...
                    </div>
                  }
                >
                  <InlineHanziPracticePanel
                    hanziText={String(selectedEntry.hanzi || '').split('/')[0].trim()}
                    traditionalText={selectedEntry.traditional || ''}
                    addToast={addToast}
                    onOpenFullStudio={(text, ch) => {
                      setSelectedEntry(null);
                      openInChineseWritingStudio(text, ch);
                    }}
                  />
                </React.Suspense>

                {/* 4 Detailed Linguistic Analysis Panels */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
                    <div className="text-[10px] font-black uppercase text-pink-300">1. Thanh Điệu &amp; Phát Âm Việt</div>
                    <div className="font-bold text-white">🎵 {selectedEntry.tone}</div>
                    <div className="text-slate-300">
                      🗣️ Mẹo đọc gần âm: <strong className="text-pink-300">"{selectedEntry.viPhonetic}"</strong>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
                    <div className="text-[10px] font-black uppercase text-amber-300">2. Chiết Tự Bộ Thủ &amp; Nét Chữ</div>
                    <div className="font-bold text-white">✍️ {selectedEntry.radical}</div>
                    <div className="text-slate-400">
                      Tổng <strong className="text-amber-300">{selectedEntry.strokes} nét</strong> • Từ loại: <strong className="text-slate-200">{selectedEntry.pos}</strong>
                    </div>
                  </div>

                  <div className="sm:col-span-2 p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
                    <div className="text-[10px] font-black uppercase text-emerald-300">3. Lượng Từ Chuẩn &amp; Cụm Từ Kết Hợp</div>
                    <div className="font-bold text-emerald-200">📏 {selectedEntry.measureWord}</div>
                  </div>
                </div>

                {/* Bilingual / Trilingual Example Card */}
                <div className="p-4 rounded-2xl bg-slate-900/90 border border-cyan-500/30 space-y-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-[11px] font-black uppercase text-cyan-300">
                      💬 Câu Ví Dụ Thực Tế (Trung – Pinyin – Việt)
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleSpeakSentence(selectedEntry, true)}
                        className="px-2.5 py-1 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/40 text-cyan-200 border border-cyan-400/40 text-[11px] font-black flex items-center gap-1 cursor-pointer"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        <span>🇨🇳 Nghe Cả Câu</span>
                      </button>
                      {selectedEntry.exampleVi && (
                        <button
                          type="button"
                          onClick={() => speakVietnamese(selectedEntry.exampleVi)}
                          className="px-2.5 py-1 rounded-xl bg-emerald-500/20 hover:bg-emerald-500 text-emerald-200 hover:text-slate-950 border border-emerald-400/40 text-[11px] font-black flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                          <span>🇻🇳 Đọc Câu Việt</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="text-base sm:text-lg font-black text-white leading-relaxed">
                    <HighlightedZhExample exampleZh={selectedEntry.exampleZh} hanzi={selectedEntry.hanzi} />
                  </div>
                  <div className="text-xs sm:text-sm font-pinyin text-cyan-300">
                    {selectedEntry.examplePinyin}
                  </div>
                  {selectedEntry.exampleViPhonetic && (
                    <div className="p-2.5 rounded-xl bg-pink-950/40 border border-pink-500/40 flex items-start gap-2">
                      <span className="text-xs font-black text-pink-400 shrink-0">🗣️ Phiên âm đọc:</span>
                      <span className="text-xs sm:text-sm font-black text-pink-200 tracking-wide leading-relaxed">
                        {selectedEntry.exampleViPhonetic}
                      </span>
                    </div>
                  )}
                  <div className="text-xs sm:text-sm text-amber-200 italic pt-1 border-t border-white/10">
                    👉 {selectedEntry.exampleVi}
                  </div>
                </div>

                {/* Sinological & Cultural Usage Note */}
                {selectedEntry.usageNote && (
                  <div className="p-4 rounded-2xl bg-amber-950/40 border border-amber-500/40 text-xs sm:text-sm text-amber-100 leading-relaxed">
                    {selectedEntry.usageNote}
                  </div>
                )}

                {/* 20 Graded Examples & Grammar Structures */}
                <React.Suspense
                  fallback={
                    <div className="p-3 rounded-2xl bg-slate-900/80 border border-cyan-500/30 text-center text-xs font-bold text-cyan-300">
                      📚 Đang nạp 20 câu ví dụ &amp; cấu trúc Hán ngữ chi tiết...
                    </div>
                  }
                >
                  <VocabDeepExamplesPanel lang="zh" item={selectedEntry} addToast={addToast} />
                </React.Suspense>

                {/* HSK 3.0 Grading Standard + Study-in-China Metadata */}
                <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-emerald-500/30 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="space-y-0.5 min-w-0 flex-1">
                    <div className="font-black text-emerald-300">
                      🎓 Quy chuẩn Tân HSK 3.0: {selectedEntry.hsk30Band === 7 ? 'Bậc 7–9 (Cao Đẳng)' : `Bậc ${selectedEntry.hsk30Band}`}
                      {selectedEntry.studyAbroadTag ? ` • ✈️ ${selectedEntry.studyAbroadTag}` : ''}
                    </div>
                    <div className="text-[11px] text-slate-300">
                      Nguyên tắc 认写分流: {selectedEntry.hsk30Write ? 'Ưu tiên nhận diện & luyện viết tay chuẩn nét' : 'Ưu tiên nhận diện nhanh ngữ cảnh & gõ Pinyin'} • Pinyin số: <code className="text-cyan-300">{selectedEntry.pinyinTones}</code>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const cleanWord = String(selectedEntry.hanzi || '').split('/')[0].trim();
                      setSelectedEntry(null);
                      openInChineseWritingStudio(cleanWord);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 text-slate-950 text-xs font-black flex items-center gap-1.5 cursor-pointer shadow-lg shrink-0"
                  >
                    <PenTool className="h-3.5 w-3.5" />
                    <span>Tập Viết Từng Nét "{String(selectedEntry.hanzi || '').split('/')[0].trim()}"</span>
                  </button>
                </div>

                {/* Hanzi Word Family Panel (Instant Cross-Lookup) */}
                {selectedWordFamily.length > 0 && (
                  <div className="p-4 rounded-2xl bg-slate-900/90 border border-indigo-500/35 space-y-2.5">
                    <div className="text-xs font-black text-indigo-300">
                      🧬 Gia Đình Chữ Hán (Từ ghép mở rộng chứa chung Hán tự — bấm để nhảy tới từ đó):
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {selectedWordFamily.map(({ sharedChar, entry: famEntry }) => (
                        <button
                          key={famEntry.id}
                          type="button"
                          onClick={() => setSelectedEntry(famEntry)}
                          className="px-2.5 py-1.5 rounded-xl bg-slate-950 hover:bg-indigo-950/70 border border-slate-800 hover:border-indigo-400 text-left cursor-pointer transition"
                        >
                          <div className="flex items-center gap-1.5">
                            <span className="text-sm font-black text-white font-zh">{famEntry.hanzi}</span>
                            <span className="text-[9px] font-bold px-1 rounded bg-indigo-500/20 text-indigo-200">
                              chung {sharedChar}
                            </span>
                          </div>
                          <div className="text-[10px] font-pinyin text-cyan-300">{famEntry.pinyin}</div>
                          <div className="text-[10px] text-slate-300 truncate max-w-[145px]">{famEntry.meaning}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Modal Bottom Action */}
              <div className="px-4 sm:px-6 py-3 bg-slate-950/90 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => handleToggleMastered(selectedEntry.id)}
                    className={`px-4 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer transition ${
                      masteredIds.has(selectedEntry.id)
                        ? 'bg-emerald-500 text-slate-950'
                        : 'bg-slate-800 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/40'
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>{masteredIds.has(selectedEntry.id) ? 'Đã Thuộc Từ Này' : 'Đánh Dấu Đã Thuộc'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const res = recordHskWordReviewed(selectedEntry.id, true);
                      setDailyReviewState(res.state);
                      addToast?.(
                        `🔔 Đã đưa "${selectedEntry.hanzi}" vào lịch nhắc ôn SRS (${res.stageMeta.code} • hẹn ôn ${res.nextReviewDate})!`,
                        'success'
                      );
                    }}
                    className="px-3.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500 text-amber-200 hover:text-slate-950 border border-amber-400/50 text-xs font-black flex items-center gap-1.5 cursor-pointer transition"
                    title="Ghi nhận đã ôn hôm nay & tự động nhắc ôn lại theo chu kỳ D1–D3–D7–D14–D30"
                  >
                    <Bell className="h-3.5 w-3.5" />
                    <span>Nhắc Ôn SRS</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const cleanWord = String(selectedEntry.hanzi || '').split('/')[0].trim();
                      setSelectedEntry(null);
                      openInChineseWritingStudio(cleanWord);
                    }}
                    className="px-4 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500 text-emerald-200 hover:text-slate-950 border border-emerald-400/50 text-xs font-black flex items-center gap-1.5 cursor-pointer transition"
                  >
                    <PenTool className="h-3.5 w-3.5" />
                    <span>Tập Viết Từ Này</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedEntry(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-black cursor-pointer"
                >
                  Đóng
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
        </>
      )}

      <NativeVoiceStudioModal
        isOpen={showZhVoiceStudio}
        onClose={() => setShowZhVoiceStudio(false)}
        addToast={addToast}
        initialLangTab="zh"
      />
    </div>
  );
}
