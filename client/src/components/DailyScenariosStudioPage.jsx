import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Database,
  Heart,
  Layers,
  Loader2,
  Mic,
  MicOff,
  PenTool,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Volume2,
  VolumeX,
  X
} from 'lucide-react';
import {
  fetchScenarioThemes,
  fetchScenariosPage,
  fetchScenarioDetail,
  saveScenarioProgress,
  toggleScenarioSavedWord
} from '../services/dailyScenariosApi.js';
import { speakChineseWord, speakWord, stopSpeaking } from '../services/nativeSpeechEngine.js';
import { loadHanziStrokeData } from '../utils/hanziStrokeLoader.js';
import { openInChineseWritingStudio } from '../utils/hanziWritingCatalog.js';
import { awardLearningStars } from '../services/learningProgressHub.js';
import { scrollToTop } from '../utils/scrollHelper.js';

const SPEED_LIST = [
  { label: '0.7×', rate: 0.7 },
  { label: '1×', rate: 0.95 },
  { label: '1.2×', rate: 1.18 }
];

const ACT_TABS = [
  { act: 1, label: 'Hồi 1: Khởi đầu', range: '1–5', startIdx: 0 },
  { act: 2, label: 'Hồi 2: Cao trào', range: '6–10', startIdx: 5 },
  { act: 3, label: 'Hồi 3: Xử lý', range: '11–15', startIdx: 10 },
  { act: 4, label: 'Hồi 4: Tổng kết', range: '16–20', startIdx: 15 }
];

/**
 * High-contrast visual border & glow themes per cast slot so every speaker in a 20-page story
 * is unmistakably distinguished at a glance (frame border, left/right accent bar, avatar ring,
 * cast legend pill, 20-page bottom color strip, and character inspector card).
 */
const CHARACTER_BORDER_THEMES = [
  {
    slotCode: 'A',
    slotLabel: 'Nhân vật A',
    colorNameVi: 'Viền Xanh Ngọc',
    stageBorder: 'border-2 border-emerald-400/75 shadow-[0_0_32px_-8px_rgba(16,185,129,0.55)]',
    dialogueBox:
      'border-2 border-emerald-400 border-l-[6px] border-l-emerald-400 bg-gradient-to-br from-[#0a2126]/95 via-[#0f1833]/95 to-[#101630]/95 shadow-[0_0_26px_-4px_rgba(16,185,129,0.52)]',
    avatarRing:
      'ring-2 ring-emerald-200 bg-gradient-to-br from-emerald-400 to-teal-500 text-slate-950 shadow-[0_0_16px_rgba(16,185,129,0.65)]',
    nameBadge: 'bg-emerald-400 text-slate-950 border-emerald-200',
    rolePill: 'bg-emerald-500/20 border-emerald-400/55 text-emerald-200',
    castCardActive:
      'border-2 border-emerald-400 bg-emerald-950/75 shadow-[0_0_18px_-4px_rgba(16,185,129,0.75)] ring-1 ring-emerald-300/60',
    castCardIdle:
      'border-2 border-emerald-500/45 bg-emerald-950/25 hover:border-emerald-300 hover:bg-emerald-950/50',
    dot: 'bg-emerald-400',
    bar: 'bg-emerald-400',
    textAccent: 'text-emerald-300',
    pageHighlight: 'border-emerald-400 ring-1 ring-emerald-300/80 bg-emerald-500/25 text-emerald-100',
    detailBox: 'border-2 border-emerald-400/80 bg-gradient-to-r from-[#092025] via-[#0f1b35] to-[#111834]',
    alignClass: 'sm:ml-4 sm:mr-14',
    positionLabel: 'Bên trái • Nhân vật chính'
  },
  {
    slotCode: 'B',
    slotLabel: 'Nhân vật B',
    colorNameVi: 'Viền Vàng Hổ Phách',
    stageBorder: 'border-2 border-amber-400/75 shadow-[0_0_32px_-8px_rgba(251,191,36,0.55)]',
    dialogueBox:
      'border-2 border-amber-400 border-r-[6px] border-r-amber-400 bg-gradient-to-br from-[#241a0d]/95 via-[#181732]/95 to-[#111630]/95 shadow-[0_0_26px_-4px_rgba(251,191,36,0.52)]',
    avatarRing:
      'ring-2 ring-amber-200 bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 shadow-[0_0_16px_rgba(251,191,36,0.65)]',
    nameBadge: 'bg-amber-400 text-slate-950 border-amber-200',
    rolePill: 'bg-amber-500/20 border-amber-400/55 text-amber-200',
    castCardActive:
      'border-2 border-amber-400 bg-amber-950/75 shadow-[0_0_18px_-4px_rgba(251,191,36,0.75)] ring-1 ring-amber-300/60',
    castCardIdle:
      'border-2 border-amber-500/45 bg-amber-950/25 hover:border-amber-300 hover:bg-amber-950/50',
    dot: 'bg-amber-400',
    bar: 'bg-amber-400',
    textAccent: 'text-amber-300',
    pageHighlight: 'border-amber-400 ring-1 ring-amber-300/80 bg-amber-500/25 text-amber-100',
    detailBox: 'border-2 border-amber-400/80 bg-gradient-to-r from-[#241a0d] via-[#1a1833] to-[#111834]',
    alignClass: 'sm:ml-14 sm:mr-4',
    positionLabel: 'Bên phải • Đối thoại chính'
  },
  {
    slotCode: 'C',
    slotLabel: 'Nhân vật C',
    colorNameVi: 'Viền Tím Hồng',
    stageBorder: 'border-2 border-fuchsia-400/75 shadow-[0_0_32px_-8px_rgba(232,121,249,0.55)]',
    dialogueBox:
      'border-2 border-fuchsia-400 border-l-[6px] border-l-fuchsia-400 bg-gradient-to-br from-[#23102e]/95 via-[#181434]/95 to-[#111630]/95 shadow-[0_0_26px_-4px_rgba(232,121,249,0.52)]',
    avatarRing:
      'ring-2 ring-fuchsia-200 bg-gradient-to-br from-fuchsia-400 to-purple-500 text-slate-950 shadow-[0_0_16px_rgba(232,121,249,0.65)]',
    nameBadge: 'bg-fuchsia-400 text-slate-950 border-fuchsia-200',
    rolePill: 'bg-fuchsia-500/20 border-fuchsia-400/55 text-fuchsia-200',
    castCardActive:
      'border-2 border-fuchsia-400 bg-fuchsia-950/75 shadow-[0_0_18px_-4px_rgba(232,121,249,0.75)] ring-1 ring-fuchsia-300/60',
    castCardIdle:
      'border-2 border-fuchsia-500/45 bg-fuchsia-950/25 hover:border-fuchsia-300 hover:bg-fuchsia-950/50',
    dot: 'bg-fuchsia-400',
    bar: 'bg-fuchsia-400',
    textAccent: 'text-fuchsia-300',
    pageHighlight: 'border-fuchsia-400 ring-1 ring-fuchsia-300/80 bg-fuchsia-500/25 text-fuchsia-100',
    detailBox: 'border-2 border-fuchsia-400/80 bg-gradient-to-r from-[#24102f] via-[#1a1536] to-[#111834]',
    alignClass: 'sm:mx-9',
    positionLabel: 'Trung tâm • Nhân vật thứ 3'
  },
  {
    slotCode: 'D',
    slotLabel: 'Nhân vật D',
    colorNameVi: 'Viền Xanh Da Trời',
    stageBorder: 'border-2 border-sky-400/75 shadow-[0_0_32px_-8px_rgba(56,189,248,0.55)]',
    dialogueBox:
      'border-2 border-sky-400 border-r-[6px] border-r-sky-400 bg-gradient-to-br from-[#0b1f33]/95 via-[#111936]/95 to-[#111630]/95 shadow-[0_0_26px_-4px_rgba(56,189,248,0.52)]',
    avatarRing:
      'ring-2 ring-sky-200 bg-gradient-to-br from-sky-400 to-blue-500 text-slate-950 shadow-[0_0_16px_rgba(56,189,248,0.65)]',
    nameBadge: 'bg-sky-400 text-slate-950 border-sky-200',
    rolePill: 'bg-sky-500/20 border-sky-400/55 text-sky-200',
    castCardActive:
      'border-2 border-sky-400 bg-sky-950/75 shadow-[0_0_18px_-4px_rgba(56,189,248,0.75)] ring-1 ring-sky-300/60',
    castCardIdle:
      'border-2 border-sky-500/45 bg-sky-950/25 hover:border-sky-300 hover:bg-sky-950/50',
    dot: 'bg-sky-400',
    bar: 'bg-sky-400',
    textAccent: 'text-sky-300',
    pageHighlight: 'border-sky-400 ring-1 ring-sky-300/80 bg-sky-500/25 text-sky-100',
    detailBox: 'border-2 border-sky-400/80 bg-gradient-to-r from-[#0a2034] via-[#121a38] to-[#111834]',
    alignClass: 'sm:mx-9',
    positionLabel: 'Hỗ trợ • Nhân vật phụ'
  }
];

function getRoleAvatarEmoji(speaker = '', speakerRole = '') {
  const txt = `${speaker} ${speakerRole}`.toLowerCase();
  if (/tài xế|shipper|骑手/.test(txt)) return '🛵';
  if (/sư phụ|thầy|cô giáo|giáo sư|giám khảo|教授|老师/.test(txt)) return '👨‍🏫';
  if (/bảo vệ|an ninh|保安/.test(txt)) return '🛡️';
  if (/bác sĩ|y tá|dược sĩ|医生/.test(txt)) return '🩺';
  if (/pha chế|barista|trà sữa|cà phê/.test(txt)) return '☕';
  if (/đầu bếp|phục vụ|nhà hàng|quán ăn/.test(txt)) return '👨‍🍳';
  if (/ngân hàng|giao dịch viên|tài chính/.test(txt)) return '🏦';
  if (/chủ nhà|thuê nhà|chung cư|bất động sản/.test(txt)) return '🏠';
  if (/mẹ|mama|妈妈/.test(txt)) return '👩';
  if (/bố|ba|爸爸/.test(txt)) return '👨';
  if (/con|học sinh|sinh viên|ứng viên|học viên|安安/.test(txt)) return '🎓';
  if (/trưởng bối|cô|ông|bà|姑姑|文/.test(txt)) return '🏮';
  if (/huấn luyện|hlv|gym|chạy bộ|教练/.test(txt)) return '🏋️';
  if (/kỹ sư|sửa máy|kỹ thuật|công nghệ|it|刘工/.test(txt)) return '💻';
  if (/khách sạn|lễ tân|du lịch|hướng dẫn/.test(txt)) return '🏨';
  if (/tàu điện|xe buýt|ga tàu/.test(txt)) return '🚇';
  if (/mua sắm|thu ngân|cửa hàng|siêu thị/.test(txt)) return '🛍️';
  if (/bạn|đồng nghiệp|sếp|nhóm|quốc tế/.test(txt)) return '🤝';
  if (/tổng kết/.test(txt)) return '🏆';
  return '🗣️';
}

function inferCharacterStyleNote(turns = []) {
  const joined = turns.map((t) => String(t?.zh || '')).join(' ');
  const roles = turns.map((t) => String(t?.speakerRole || '')).join(' ').toLowerCase();
  if (/mẹ|bố|con|gia đình|trưởng bối/.test(roles)) {
    return 'Xưng hô thân mật, ấm áp tình cảm gia đình';
  }
  if (/bạn|đồng hành|chạy bộ/.test(roles)) {
    return 'Tự nhiên, cởi mở như bạn bè đời thực';
  }
  if (/tổng kết/.test(roles)) {
    return 'Đúc kết cấu trúc & bài học giao tiếp cốt lõi';
  }
  if (joined.includes('您') || joined.includes('请问') || joined.includes('麻烦')) {
    return 'Dùng kính ngữ lịch sự (您 / 请问 / 麻烦) chuẩn mực';
  }
  return 'Giao tiếp trực tiếp, mạch lạc theo tình huống thực tế';
}

function extractFirstHanziChars(str) {
  const matches = String(str || '').match(/[\u4e00-\u9fff]/g);
  return matches ? Array.from(new Set(matches)) : [];
}

function scoreSpokenOverlap(expectedZh, spokenRaw) {
  const cleanExp = String(expectedZh || '').replace(/[^\u4e00-\u9fff]/g, '');
  const cleanSpk = String(spokenRaw || '').replace(/[^\u4e00-\u9fff]/g, '');
  if (!cleanExp || !cleanSpk) return 0;
  let hits = 0;
  const pool = cleanSpk.split('');
  for (const ch of cleanExp) {
    const idx = pool.indexOf(ch);
    if (idx >= 0) {
      hits += 1;
      pool.splice(idx, 1);
    }
  }
  return Math.min(100, Math.round((hits / cleanExp.length) * 100));
}

function pickBestDefaultToken(tokens = []) {
  if (!Array.isArray(tokens)) return null;
  return (
    tokens.find((tk) => tk.zh === '骂') ||
    tokens.find((tk) => tk.hanViet && tk.defs && tk.defs.length > 0 && /[\u4e00-\u9fff]/.test(tk.zh)) ||
    tokens.find((tk) => tk.defs && tk.defs.length > 0 && /[\u4e00-\u9fff]/.test(tk.zh)) ||
    tokens.find((tk) => /[\u4e00-\u9fff]/.test(tk.zh)) ||
    null
  );
}

/**
 * Crisp lightweight illustrated SVG scene fallback whenever an external photo fails or loads slowly.
 */
function FallbackSceneBackdrop({ themeId, titleZh }) {
  const palettes = {
    delivery_rider: ['#1e1b4b', '#312e81', '#f59e0b'],
    cafe_boba: ['#3b0764', '#701a75', '#f472b6'],
    restaurant_food: ['#450a0a', '#7f1d1d', '#fb923c'],
    supermarket_market: ['#064e3b', '#065f46', '#34d399'],
    transport_metro: ['#083344', '#155e75', '#22d3ee'],
    hospital_health: ['#042f2e', '#115e59', '#2dd4bf'],
    festivals_culture: ['#450a0a', '#7c2d12', '#fbbf24']
  };
  const [c1, c2, accent] = palettes[themeId] || ['#17133a', '#2e1065', '#38bdf8'];
  return (
    <svg viewBox="0 0 960 420" className="w-full h-full object-cover" aria-hidden="true">
      <defs>
        <linearGradient id={`scnBg_${themeId}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={c1} />
          <stop offset="100%" stopColor={c2} />
        </linearGradient>
      </defs>
      <rect width="960" height="420" fill={`url(#scnBg_${themeId})`} />
      <circle cx="820" cy="86" r="52" fill={accent} opacity="0.24" />
      <rect x="64" y="130" width="160" height="210" rx="14" fill="#0f172a" opacity="0.55" />
      <rect x="250" y="96" width="190" height="244" rx="14" fill="#0f172a" opacity="0.45" />
      <rect x="470" y="142" width="170" height="198" rx="14" fill="#0f172a" opacity="0.52" />
      <rect x="670" y="114" width="210" height="226" rx="14" fill="#0f172a" opacity="0.4" />
      <rect x="0" y="330" width="960" height="90" fill="#090d1f" opacity="0.72" />
      <text x="480" y="210" textAnchor="middle" fill="#f8fafc" opacity="0.18" fontSize="42" fontWeight="900">
        {titleZh || '日常情景'}
      </text>
    </svg>
  );
}

/**
 * Embedded mini Hanzi Stroke Animator Box inside the right-hand Dictionary Drawer ("NÉT VIẾT").
 */
function MiniStrokePreviewBox({ wordZh, onOpenFullWriting }) {
  const chars = useMemo(() => extractFirstHanziChars(wordZh), [wordZh]);
  const [selectedChar, setSelectedChar] = useState(() => chars[0] || '');
  const [strokeCount, setStrokeCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const hostRef = useRef(null);
  const writerRef = useRef(null);

  useEffect(() => {
    setSelectedChar(chars[0] || '');
  }, [chars]);

  useEffect(() => {
    let cancelled = false;
    if (!selectedChar || !hostRef.current) return undefined;
    setLoading(true);
    hostRef.current.innerHTML = '';
    writerRef.current = null;

    Promise.all([
      import('hanzi-writer'),
      loadHanziStrokeData(selectedChar).catch(() => null)
    ])
      .then(([hwMod, charData]) => {
        if (cancelled || !hostRef.current) return;
        const HanziWriter = hwMod?.default || hwMod;
        if (!HanziWriter || !charData) {
          setStrokeCount(0);
          setLoading(false);
          return;
        }
        setStrokeCount(Array.isArray(charData.strokes) ? charData.strokes.length : 0);
        const writer = HanziWriter.create(hostRef.current, selectedChar, {
          width: 112,
          height: 112,
          padding: 8,
          showOutline: true,
          showCharacter: true,
          strokeColor: '#f8fafc',
          outlineColor: 'rgba(148, 163, 184, 0.35)',
          radicalColor: '#fbbf24',
          strokeAnimationSpeed: 1.15,
          delayBetweenStrokes: 160,
          charDataLoader: async () => charData
        });
        writerRef.current = writer;
        setLoading(false);
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedChar]);

  const handleAnimate = () => {
    try {
      writerRef.current?.animateCharacter();
    } catch {}
  };

  if (chars.length === 0) return null;

  return (
    <div className="rounded-2xl border border-emerald-400/30 bg-[#101831] p-3 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10.5px] font-black uppercase tracking-wider text-emerald-300">
          NÉT VIẾT {strokeCount > 0 ? `• ${strokeCount} NÉT` : ''}
        </span>
        {chars.length > 1 && (
          <div className="flex items-center gap-1">
            {chars.slice(0, 4).map((ch) => (
              <button
                key={ch}
                type="button"
                onClick={() => setSelectedChar(ch)}
                className={`w-6 h-6 rounded-lg text-xs font-black border cursor-pointer transition ${
                  selectedChar === ch
                    ? 'bg-amber-400 text-slate-950 border-amber-300'
                    : 'bg-slate-900 text-slate-200 border-white/15 hover:border-amber-300/60'
                }`}
              >
                {ch}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center gap-3">
        <div className="relative w-[116px] h-[116px] shrink-0 rounded-xl border border-amber-400/45 bg-[#090e21] flex items-center justify-center overflow-hidden">
          <svg viewBox="0 0 116 116" className="absolute inset-0 w-full h-full pointer-events-none opacity-35">
            <line x1="58" y1="0" x2="58" y2="116" stroke="#f59e0b" strokeDasharray="3 3" />
            <line x1="0" y1="58" x2="116" y2="58" stroke="#f59e0b" strokeDasharray="3 3" />
            <line x1="0" y1="0" x2="116" y2="116" stroke="#f59e0b" strokeDasharray="3 3" />
            <line x1="116" y1="0" x2="0" y2="116" stroke="#f59e0b" strokeDasharray="3 3" />
          </svg>
          <div ref={hostRef} className="relative z-10 w-[112px] h-[112px]" />
          {loading && <Loader2 className="w-5 h-5 text-amber-300 animate-spin absolute z-20" />}
          {strokeCount > 0 && (
            <span className="absolute bottom-1 right-1 z-20 px-1.5 py-0.5 rounded bg-slate-950/90 border border-white/15 text-[9px] font-black text-amber-200">
              {strokeCount} nét
            </span>
          )}
        </div>

        <div className="flex-1 grid grid-cols-1 gap-2">
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={handleAnimate}
              className="px-2.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black flex items-center justify-center gap-1 cursor-pointer shadow"
            >
              <Play className="w-3 h-3 fill-current" />
              <span>Vẽ</span>
            </button>
            <button
              type="button"
              onClick={handleAnimate}
              className="px-2 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/15 text-slate-200 text-xs font-black flex items-center justify-center cursor-pointer"
              title="Vẽ lại thứ tự nét"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
          <button
            type="button"
            onClick={() => onOpenFullWriting?.(wordZh)}
            className="w-full px-2.5 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/45 text-cyan-100 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <PenTool className="w-3.5 h-3.5" />
            <span>✍️ Tập viết</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default function DailyScenariosStudioPage({ addToast, onNavigateTab }) {
  // 3-Level Matryoshka Drill-Down Navigation ('themes' -> 'list' -> 'player')
  // Clicking ANY Theme card immediately enters 'list' at top of screen — NEVER hidden below the fold!
  const [viewMode, setViewMode] = useState('themes');

  const [themesMeta, setThemesMeta] = useState({
    totalScenarios: 0,
    themeCount: 0,
    totalCompleted: 0,
    totalFavorites: 0,
    savedWordsCount: 0,
    themes: []
  });
  const [selectedTheme, setSelectedTheme] = useState('all');
  const [selectedHsk, setSelectedHsk] = useState(0);
  const [searchInput, setSearchInput] = useState('');
  const [appliedQuery, setAppliedQuery] = useState('');
  const [favoriteOnly, setFavoriteOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [listData, setListData] = useState({ total: 0, totalPages: 1, items: [] });
  const [loadingLobby, setLoadingLobby] = useState(true);
  const [lobbyError, setLobbyError] = useState('');

  // Active 20-Page Story Player state
  const [activeScenario, setActiveScenario] = useState(null);
  const [loadingScenario, setLoadingScenario] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [selectedChoices, setSelectedChoices] = useState({});
  const [showPinyin, setShowPinyin] = useState(true);
  const [showTranslation, setShowTranslation] = useState(true);
  const [showDictDrawer, setShowDictDrawer] = useState(true);
  const [autoAudio, setAutoAudio] = useState(false);
  const [showGrammarBox, setShowGrammarBox] = useState(true);
  const [showVisualExample, setShowVisualExample] = useState(true);
  const [focusedSpeaker, setFocusedSpeaker] = useState(null);
  const [speedIdx, setSpeedIdx] = useState(1);
  const [brokenImages, setBrokenImages] = useState({});

  // Right Dictionary Drawer state
  const [selectedToken, setSelectedToken] = useState(null);
  const [dictSearchInput, setDictSearchInput] = useState('');
  const [dictSearchResult, setDictSearchResult] = useState(null);
  const [savedWordsMap, setSavedWordsMap] = useState({});

  // Shadowing / Voice recognition state
  const [isRecording, setIsRecording] = useState(false);
  const [spokenResult, setSpokenResult] = useState(null);
  const recognitionRef = useRef(null);

  const loadThemes = useCallback(async () => {
    try {
      const res = await fetchScenarioThemes();
      if (res?.ok) {
        setThemesMeta({
          totalScenarios: Number(res.totalScenarios) || 0,
          themeCount: Number(res.themeCount) || 0,
          totalCompleted: Number(res.totalCompleted) || 0,
          totalFavorites: Number(res.totalFavorites) || 0,
          savedWordsCount: Number(res.savedWordsCount) || 0,
          themes: Array.isArray(res.themes) ? res.themes : []
        });
      }
    } catch {}
  }, []);

  const loadScenarios = useCallback(async () => {
    setLoadingLobby(true);
    setLobbyError('');
    try {
      const res = await fetchScenariosPage({
        theme: selectedTheme,
        hsk: selectedHsk,
        q: appliedQuery,
        favoriteOnly,
        page,
        limit: 16
      });
      if (res?.ok) {
        setListData({
          total: Number(res.total) || 0,
          totalPages: Number(res.totalPages) || 1,
          items: Array.isArray(res.items) ? res.items : []
        });
      } else {
        setLobbyError(res?.error || 'Không thể tải danh sách tình huống từ CSDL.');
      }
    } catch (err) {
      setLobbyError(err?.message || 'Lỗi kết nối CSDL tình huống SQLite.');
    } finally {
      setLoadingLobby(false);
    }
  }, [selectedTheme, selectedHsk, appliedQuery, favoriteOnly, page]);

  useEffect(() => {
    loadThemes();
  }, [loadThemes]);

  useEffect(() => {
    loadScenarios();
  }, [loadScenarios]);

  useEffect(() => {
    return () => {
      stopSpeaking();
      try {
        recognitionRef.current?.stop();
      } catch {}
    };
  }, []);

  const handleOpenThemeFolder = useCallback((themeId) => {
    setSelectedTheme(themeId || 'all');
    setSelectedHsk(0);
    setFavoriteOnly(false);
    setAppliedQuery('');
    setSearchInput('');
    setPage(1);
    setViewMode('list');
    scrollToTop(true);
  }, []);

  const openScenario = useCallback(async (scenarioId) => {
    setLoadingScenario(true);
    setSpokenResult(null);
    setDictSearchResult(null);
    try {
      const res = await fetchScenarioDetail(scenarioId);
      if (!res?.ok || !res.scenario) {
        addToast?.(`⚠️ ${res?.error || 'Không tìm thấy bài tình huống này.'}`, 'error');
        return;
      }
      setActiveScenario(res.scenario);
      setStepIdx(0);
      setSelectedChoices({});
      setFocusedSpeaker(null);
      setViewMode('player');
      scrollToTop(true);

      const nextSaved = {};
      (res.savedWords || []).forEach((w) => {
        if (w?.zh) nextSaved[w.zh] = true;
      });
      setSavedWordsMap(nextSaved);
      const t0Tokens = res.scenario.turns?.[0]?.tokens || [];
      setSelectedToken(pickBestDefaultToken(t0Tokens));
    } catch (err) {
      addToast?.(`⚠️ ${err?.message || 'Không thể tải bài tình huống.'}`, 'error');
    } finally {
      setLoadingScenario(false);
    }
  }, [addToast]);

  const currentTurn = useMemo(() => {
    if (!activeScenario || !Array.isArray(activeScenario.turns)) return null;
    return activeScenario.turns[stepIdx] || activeScenario.turns[0] || null;
  }, [activeScenario, stepIdx]);

  // Build deterministic cast roster & color-coded border identity for every character in the 20-page story
  const castRoster = useMemo(() => {
    const turns = Array.isArray(activeScenario?.turns) ? activeScenario.turns : [];
    const map = new Map();
    turns.forEach((pg, idx) => {
      const name = String(pg?.speaker || 'Nhân vật').trim();
      if (!map.has(name)) {
        const slotIndex = map.size;
        const theme = CHARACTER_BORDER_THEMES[slotIndex % CHARACTER_BORDER_THEMES.length];
        map.set(name, {
          name,
          role: pg?.speakerRole || 'Nhân vật đối thoại',
          roles: new Set([pg?.speakerRole || 'Nhân vật đối thoại']),
          slotIndex,
          theme,
          emoji: getRoleAvatarEmoji(name, pg?.speakerRole || ''),
          pageIndices: [],
          sampleTurns: []
        });
      }
      const entry = map.get(name);
      if (pg?.speakerRole) entry.roles.add(pg.speakerRole);
      entry.pageIndices.push(idx);
      entry.sampleTurns.push({
        idx,
        step: pg?.step || idx + 1,
        sceneTitle: pg?.sceneTitle || '',
        zh: pg?.zh || '',
        vi: pg?.vi || ''
      });
    });
    return Array.from(map.values()).map((c) => ({
      ...c,
      allRolesText: Array.from(c.roles).filter(Boolean).join(' • '),
      styleNote: inferCharacterStyleNote(
        c.pageIndices.map((i) => turns[i]).filter(Boolean)
      )
    }));
  }, [activeScenario]);

  const castByName = useMemo(() => {
    const rec = {};
    castRoster.forEach((c) => {
      rec[c.name] = c;
    });
    return rec;
  }, [castRoster]);

  const handleToggleCharacterFocus = useCallback((speakerName) => {
    if (!speakerName) return;
    setFocusedSpeaker((prev) => (prev === speakerName ? null : speakerName));
  }, []);

  // Update default highlighted dictionary word automatically when turning to a new page
  const goToPage = useCallback((nextIdx) => {
    if (!activeScenario?.turns?.length) return;
    const bounded = Math.max(0, Math.min(activeScenario.turns.length - 1, nextIdx));
    setStepIdx(bounded);
    setSpokenResult(null);
    setDictSearchResult(null);
    const nextTokens = activeScenario.turns[bounded]?.tokens || [];
    setSelectedToken(pickBestDefaultToken(nextTokens));
  }, [activeScenario]);

  // Keyboard ArrowLeft / ArrowRight quick page flip inside 20-page reader
  useEffect(() => {
    if (viewMode !== 'player' || !activeScenario) return undefined;
    const onKey = (e) => {
      if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      if (e.key === 'ArrowLeft') goToPage(stepIdx - 1);
      if (e.key === 'ArrowRight') goToPage(stepIdx + 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [viewMode, activeScenario, stepIdx, goToPage]);

  const activeDictEntry = dictSearchResult || selectedToken;

  useEffect(() => {
    if (viewMode === 'player' && autoAudio && currentTurn?.zh) {
      speakChineseWord(currentTurn.zh, '', { bilingual: false, slow: speedIdx === 0 });
    }
  }, [viewMode, autoAudio, currentTurn?.zh, speedIdx]);

  const speakZh = (text) => {
    if (!text) return;
    speakChineseWord(String(text), '', { bilingual: false, slow: speedIdx === 0 });
  };

  const handleToggleFavorite = async () => {
    if (!activeScenario) return;
    const nextFav = !activeScenario.isFavorite;
    setActiveScenario((prev) => (prev ? { ...prev, isFavorite: nextFav } : prev));
    try {
      await saveScenarioProgress(activeScenario.id, { isFavorite: nextFav });
      loadThemes();
      addToast?.(nextFav ? '❤️ Đã lưu vào mục Yêu thích (SQLite)!' : '🤍 Đã bỏ khỏi Yêu thích.', 'info');
    } catch {}
  };

  const handlePickChoice = async (choice) => {
    if (!activeScenario || !currentTurn) return;
    setSelectedChoices((prev) => ({ ...prev, [stepIdx]: choice.key }));
    speakZh(choice.zh);

    if (choice.isBest) {
      const nextMap = { ...selectedChoices, [stepIdx]: choice.key };
      const bestCount = activeScenario.turns.reduce((acc, t, idx) => {
        const pickedKey = nextMap[idx];
        const hit = t.choices?.find((c) => c.key === pickedKey);
        return acc + (hit?.isBest ? 1 : hit?.isAcceptable ? 0.6 : 0);
      }, 0);
      const pct = Math.min(100, Math.round((bestCount / Math.max(1, activeScenario.turns.length)) * 100));
      const isFinalTurn = stepIdx >= activeScenario.turns.length - 1;

      try {
        await saveScenarioProgress(activeScenario.id, {
          step: stepIdx + 1,
          score: pct,
          completed: isFinalTurn
        });
      } catch {}

      if (isFinalTurn) {
        awardLearningStars(10, 'daily_scenarios', `Hoàn thành trọn 20 trang ${activeScenario.code}: ${activeScenario.titleVi}`);
        setActiveScenario((prev) => (prev ? { ...prev, completed: true, bestScore: Math.max(prev.bestScore || 0, pct) } : prev));
        loadThemes();
        addToast?.(`🏆 Xuất sắc! Hoàn thành trọn 20 trang "${activeScenario.titleVi}" (${pct}%)! +10 ⭐`, 'success');
      }
    }
  };

  const handleToggleSaveWord = async (entry) => {
    if (!entry?.zh) return;
    try {
      const res = await toggleScenarioSavedWord({
        zh: entry.zh,
        pinyin: entry.pinyin || '',
        vi: entry.vi || entry.defs?.[0] || '',
        hsk: entry.hsk || 3,
        scenarioId: activeScenario?.id || ''
      });
      if (res?.ok) {
        setSavedWordsMap((prev) => ({ ...prev, [entry.zh]: Boolean(res.saved) }));
        loadThemes();
        addToast?.(
          res.saved ? `❤️ Đã lưu từ "${entry.zh}" vào sổ từ SQLite!` : `Đã gỡ từ "${entry.zh}" khỏi sổ lưu.`,
          res.saved ? 'success' : 'info'
        );
      }
    } catch (err) {
      addToast?.(`⚠️ ${err?.message || 'Không thể lưu từ.'}`, 'error');
    }
  };

  const handleQuickDictSearch = async () => {
    const q = dictSearchInput.trim();
    if (!q) return;
    for (const turn of activeScenario?.turns || []) {
      const hit = (turn.tokens || []).find((t) => t.zh === q || t.zh.includes(q));
      if (hit) {
        setDictSearchResult(hit);
        return;
      }
    }
    try {
      const mod = await import('../constants/chineseDictionaryDatabase.js');
      const list = mod.CHINESE_DICTIONARY_DATABASE || mod.default || [];
      const low = q.toLowerCase();
      const found = list.find(
        (w) =>
          w.hanzi === q ||
          w.traditional === q ||
          (w.pinyin || '').toLowerCase() === low ||
          (w.meaning || '').toLowerCase().includes(low)
      );
      if (found) {
        setDictSearchResult({
          zh: found.hanzi,
          traditional: found.traditional || found.hanzi,
          pinyin: found.pinyin || '',
          vi: found.meaning || '',
          pos: found.partOfSpeech || found.topic || 'từ vựng',
          hsk: Number(found.hsk) || 3,
          hanViet: found.hanViet || '',
          freqRank: found.id || 0,
          defs: String(found.meaning || '').split(/[;,]/).map((s) => s.trim()).filter(Boolean),
          extraExample: found.exampleZh
            ? { zh: found.exampleZh, pinyin: found.examplePinyin || '', vi: found.exampleVi || '' }
            : null
        });
        return;
      }
    } catch {}
    addToast?.(`ℹ️ Không tìm thấy từ "${q}". Hãy bấm trực tiếp vào bất kỳ chữ Hán nào trong lời thoại!`, 'info');
  };

  const handleVoiceShadowing = () => {
    if (isRecording) {
      try {
        recognitionRef.current?.stop();
      } catch {}
      setIsRecording(false);
      return;
    }
    const Ctor = typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null;
    if (!Ctor) {
      addToast?.('⚠️ Trình duyệt chưa hỗ trợ Web Speech API. Hãy dùng Chrome/Edge để chấm điểm phát âm!', 'warning');
      return;
    }
    try {
      stopSpeaking();
      const rec = new Ctor();
      rec.lang = 'zh-CN';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onresult = (ev) => {
        const transcript = ev.results?.[0]?.[0]?.transcript || '';
        const pickedKey = selectedChoices[stepIdx];
        const targetChoice = currentTurn?.choices?.find((c) => c.key === pickedKey);
        const expected = targetChoice?.zh || currentTurn?.zh || '';
        const score = scoreSpokenOverlap(expected, transcript);
        setSpokenResult({ transcript, score });
        if (score >= 70) {
          addToast?.(`🎤 Phát âm chuẩn ${score}%! ("${transcript}")`, 'success');
        } else {
          addToast?.(`🎤 Hệ thống nghe: "${transcript}" (${score}%) — thử đọc chậm rõ thanh điệu nhé!`, 'info');
        }
      };
      rec.onerror = () => setIsRecording(false);
      rec.onend = () => setIsRecording(false);
      recognitionRef.current = rec;
      rec.start();
      setIsRecording(true);
    } catch {
      setIsRecording(false);
    }
  };

  const handleJumpToFullWriting = (wordZh) => {
    const clean = String(wordZh || '').trim();
    if (!clean) return;
    openInChineseWritingStudio(clean);
    if (onNavigateTab) {
      onNavigateTab('chinese_writing');
    }
    addToast?.(`✍️ Đã chuyển chữ "${clean}" sang Studio Tập Viết Hán Tự!`, 'success');
  };

  const activeThemeObj = useMemo(
    () => themesMeta.themes.find((t) => t.id === selectedTheme) || null,
    [themesMeta.themes, selectedTheme]
  );

  // =========================================================================
  // LEVEL 3: 20-PAGE ULTRA-DETAILED INTERACTIVE STORY PLAYER
  // =========================================================================
  if (viewMode === 'player' && activeScenario && currentTurn) {
    const totalSteps = activeScenario.turns.length;
    const pickedKey = selectedChoices[stepIdx];
    const pickedChoice = currentTurn.choices?.find((c) => c.key === pickedKey) || null;
    const activeSceneImg = currentTurn.sceneImageUrl || activeScenario.imageUrl;
    const imgKey = `${activeScenario.id}_p_${currentTurn.step || stepIdx + 1}`;
    const imgBroken = Boolean(brokenImages[imgKey]);
    const exImgKey = `ex_${activeScenario.id}_p_${currentTurn.step || stepIdx + 1}`;
    const exImgBroken = Boolean(brokenImages[exImgKey]);
    const currentAct = currentTurn.act || Math.min(4, Math.floor(stepIdx / 5) + 1);
    const completedPagesCount = Object.keys(selectedChoices).length;
    const activeChar =
      castByName[currentTurn.speaker] ||
      castRoster[0] || {
        name: currentTurn.speaker,
        role: currentTurn.speakerRole,
        emoji: getRoleAvatarEmoji(currentTurn.speaker, currentTurn.speakerRole),
        theme: CHARACTER_BORDER_THEMES[0],
        pageIndices: [stepIdx],
        sampleTurns: []
      };
    const prevTurnObj = stepIdx > 0 ? activeScenario.turns[stepIdx - 1] : null;
    const prevChar = prevTurnObj ? castByName[prevTurnObj.speaker] || null : null;
    const partnerChar =
      castRoster.find((c) => c.name !== activeChar.name) || null;
    const inspectedChar = focusedSpeaker ? castByName[focusedSpeaker] || null : null;

    return (
      <div data-daily-scenarios-player="true" className="w-full mx-auto space-y-3 animate-fadeIn">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-start">
          {/* LEFT STAGE: 20-PAGE VISUAL NOVEL + GRAMMAR BOX + CHOICES + VOICE BAR */}
          <div className={`${showDictDrawer ? 'lg:col-span-8' : 'lg:col-span-12'} space-y-3`}>
            {/* Top HUD Bar */}
            <div className="rounded-2xl border border-amber-400/35 bg-[#121735]/95 px-3 py-2 flex flex-wrap items-center justify-between gap-2 shadow-lg">
              <div className="flex items-center gap-2 min-w-0">
                <button
                  type="button"
                  onClick={() => {
                    stopSpeaking();
                    setViewMode('list');
                    scrollToTop(true);
                  }}
                  className="px-2.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/15 text-slate-200 hover:text-white text-xs font-black flex items-center gap-1 cursor-pointer shrink-0"
                  title="Quay lại danh sách bài tình huống"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span className="hidden sm:inline">Danh sách</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stopSpeaking();
                    setViewMode('themes');
                    scrollToTop(true);
                  }}
                  className="px-2.5 py-2 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/35 border border-indigo-400/40 text-indigo-100 text-xs font-black cursor-pointer shrink-0"
                  title="Quay về 20 Chủ Đề"
                >
                  🗂️ 20 Chủ Đề
                </button>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="px-2 py-0.5 rounded-lg bg-amber-400/20 border border-amber-300/45 text-amber-200 text-[10.5px] font-black font-mono-code">
                      #{activeScenario.seq} • Trang {stepIdx + 1}/{totalSteps}
                    </span>
                    <span className="px-2 py-0.5 rounded-lg bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 text-[10px] font-black">
                      HSK {activeScenario.hskLevel} • {activeScenario.cefrLevel}
                    </span>
                    <h1 className="text-sm sm:text-base font-black text-white truncate">
                      {activeScenario.titleZh}
                    </h1>
                  </div>
                  <div className="text-[11px] text-slate-300 truncate">{activeScenario.titleVi}</div>
                </div>
              </div>

              {/* Exact 4 Quick Toggles (拼 / 译 / 📖 / 🔊) */}
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowPinyin((v) => !v)}
                  className={`w-9 h-9 rounded-xl border text-xs font-black cursor-pointer transition ${
                    showPinyin
                      ? 'bg-amber-400 text-slate-950 border-amber-300 shadow'
                      : 'bg-slate-900 text-slate-300 border-white/15'
                  }`}
                  title="Bật/tắt Pinyin trên đầu chữ Hán"
                >
                  拼
                </button>
                <button
                  type="button"
                  onClick={() => setShowTranslation((v) => !v)}
                  className={`w-9 h-9 rounded-xl border text-xs font-black cursor-pointer transition ${
                    showTranslation
                      ? 'bg-emerald-400 text-slate-950 border-emerald-300 shadow'
                      : 'bg-slate-900 text-slate-300 border-white/15'
                  }`}
                  title="Bật/tắt dịch tiếng Việt & Anh"
                >
                  译
                </button>
                <button
                  type="button"
                  onClick={() => setShowDictDrawer((v) => !v)}
                  className={`w-9 h-9 rounded-xl border flex items-center justify-center cursor-pointer transition ${
                    showDictDrawer
                      ? 'bg-cyan-400 text-slate-950 border-cyan-300 shadow'
                      : 'bg-slate-900 text-slate-300 border-white/15'
                  }`}
                  title="Mở/đóng Từ điển & Nét viết"
                >
                  <BookOpen className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setAutoAudio((v) => !v)}
                  className={`w-9 h-9 rounded-xl border flex items-center justify-center cursor-pointer transition ${
                    autoAudio
                      ? 'bg-pink-400 text-slate-950 border-pink-300 shadow'
                      : 'bg-slate-900 text-slate-300 border-white/15'
                  }`}
                  title="Tự động đọc khi sang trang mới"
                >
                  {autoAudio ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* 4-ACT × 5-PAGE = 20-PAGE STORY NAVIGATOR BAR */}
            <div
              data-scenario-20page-nav="true"
              className="rounded-2xl border border-white/12 bg-[#111630]/95 p-2.5 space-y-2 shadow"
            >
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {ACT_TABS.map((a) => {
                  const isActActive = currentAct === a.act;
                  return (
                    <button
                      key={a.act}
                      type="button"
                      onClick={() => goToPage(a.startIdx)}
                      className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-black transition cursor-pointer flex items-center justify-between gap-1 ${
                        isActActive
                          ? 'bg-gradient-to-r from-amber-400/25 to-pink-500/25 border-amber-300/60 text-amber-200'
                          : 'bg-slate-950/80 border-white/10 text-slate-400 hover:text-white'
                      }`}
                    >
                      <span className="truncate">{a.label}</span>
                      <span className="font-mono-code text-[10px] opacity-80 shrink-0">{a.range}</span>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-10 sm:grid-cols-[repeat(20,minmax(0,1fr))] gap-1">
                {activeScenario.turns.map((pg, idx) => {
                  const isCur = idx === stepIdx;
                  const picked = selectedChoices[idx];
                  const hit = picked ? pg.choices?.find((c) => c.key === picked) : null;
                  const isDoneBest = Boolean(hit?.isBest);
                  const pgChar = castByName[pg.speaker] || activeChar;
                  const isFocusedCharPage = Boolean(focusedSpeaker && pg.speaker === focusedSpeaker);
                  const isDimmedByFocus = Boolean(focusedSpeaker && pg.speaker !== focusedSpeaker);
                  return (
                    <button
                      key={pg.step || idx}
                      type="button"
                      onClick={() => goToPage(idx)}
                      className={`relative h-8 pb-1 rounded-lg text-[10.5px] font-black font-mono-code border transition cursor-pointer flex items-center justify-center overflow-hidden ${
                        isCur
                          ? `${pgChar.theme.nameBadge} shadow scale-105 ring-2 ring-white/80`
                          : isFocusedCharPage
                          ? `${pgChar.theme.pageHighlight} shadow-md`
                          : isDoneBest
                          ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                          : picked
                          ? 'bg-cyan-500/20 border-cyan-400/45 text-cyan-200'
                          : 'bg-slate-950/85 border-white/10 text-slate-300 hover:border-amber-300/50 hover:text-white'
                      } ${isDimmedByFocus && !isCur ? 'opacity-35 hover:opacity-80' : ''}`}
                      title={`Trang ${idx + 1} • ${pg.speaker} (${pg.speakerRole || pgChar.theme.slotLabel}): ${pg.sceneTitle || ''}`}
                    >
                      <span>{idx + 1}</span>
                      <span
                        className={`absolute inset-x-1 bottom-0.5 h-1 rounded-full ${pgChar.theme.bar} ${
                          isCur ? 'opacity-95' : 'opacity-80'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              {/* INTERACTIVE CHARACTER CAST ROSTER — COLOR-CODED BORDERS TO DISTINGUISH EVERY SPEAKER */}
              {castRoster.length > 0 && (
                <div
                  data-scenario-character-cast="true"
                  className="pt-2 border-t border-white/10 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px]">
                    <span className="font-black uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                      <span>🎭 Phân vai nhân vật theo viền màu</span>
                      <span className="text-slate-500 font-bold normal-case">
                        (Nhấn vào nhân vật để soi chi tiết &amp; tô sáng các trang thoại)
                      </span>
                    </span>
                    {focusedSpeaker && (
                      <button
                        type="button"
                        onClick={() => setFocusedSpeaker(null)}
                        className="px-2 py-0.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-white/15 text-[10px] font-black text-amber-200 cursor-pointer"
                      >
                        ✕ Tắt lọc nhân vật
                      </button>
                    )}
                  </div>

                  <div
                    className={`grid grid-cols-1 gap-2 ${
                      castRoster.length === 2
                        ? 'sm:grid-cols-2'
                        : castRoster.length >= 4
                        ? 'sm:grid-cols-2 xl:grid-cols-4'
                        : 'sm:grid-cols-3'
                    }`}
                  >
                    {castRoster.map((c) => {
                      const isSpeakingNow = c.name === activeChar.name;
                      const isFocused = focusedSpeaker === c.name;
                      return (
                        <button
                          key={c.name}
                          type="button"
                          onClick={() => handleToggleCharacterFocus(c.name)}
                          className={`group rounded-2xl px-2.5 py-2 text-left transition cursor-pointer flex items-center gap-2.5 ${
                            isSpeakingNow || isFocused
                              ? c.theme.castCardActive
                              : c.theme.castCardIdle
                          }`}
                          title={`Nhấn để xem chi tiết nhân vật ${c.name} (${c.role}) và đánh dấu ${c.pageIndices.length} trang thoại`}
                        >
                          <div
                            className={`relative w-10 h-10 rounded-full shrink-0 flex items-center justify-center text-lg font-black ${c.theme.avatarRing}`}
                          >
                            <span>{c.emoji}</span>
                            {isSpeakingNow && (
                              <span
                                className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-white ring-2 ring-slate-950 animate-pulse"
                                title="Đang nói ở trang hiện tại"
                              />
                            )}
                          </div>

                          <div className="min-w-0 flex-1 space-y-0.5">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span
                                className={`px-1.5 py-0.5 rounded-md text-[9.5px] font-black border ${c.theme.nameBadge}`}
                              >
                                {c.theme.slotLabel}
                              </span>
                              <span className="text-xs sm:text-sm font-black text-white truncate">
                                {c.name}
                              </span>
                              {isSpeakingNow && (
                                <span className="px-1.5 py-0.5 rounded-full bg-white/15 text-[9.5px] font-black text-white animate-pulse">
                                  🎙️ Đang nói
                                </span>
                              )}
                            </div>
                            <div className="flex items-center justify-between gap-1.5 text-[10.5px]">
                              <span className={`font-bold truncate ${c.theme.textAccent}`}>
                                {c.role}
                              </span>
                              <span className="font-mono-code text-[10px] font-black text-slate-300 shrink-0">
                                {c.pageIndices.length}/20 trang
                              </span>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* EXPANDABLE SUPER-DETAILED CHARACTER INSPECTOR (WHEN CLICKING ANY CHARACTER BORDER/PILL) */}
            {inspectedChar && (
              <div
                data-scenario-character-detail="true"
                className={`rounded-2xl p-3.5 shadow-2xl space-y-3 animate-fadeIn ${inspectedChar.theme.detailBox}`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2.5">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-12 h-12 rounded-2xl shrink-0 flex items-center justify-center text-2xl ${inspectedChar.theme.avatarRing}`}
                    >
                      {inspectedChar.emoji}
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`px-2 py-0.5 rounded-lg text-[10px] font-black border ${inspectedChar.theme.nameBadge}`}
                        >
                          {inspectedChar.theme.slotLabel} • {inspectedChar.theme.colorNameVi}
                        </span>
                        <h3 className="text-base font-black text-white">{inspectedChar.name}</h3>
                        <button
                          type="button"
                          onClick={() => speakZh(inspectedChar.name)}
                          className="p-1 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                          title={`Nghe tên nhân vật ${inspectedChar.name}`}
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className={`text-xs font-bold ${inspectedChar.theme.textAccent}`}>
                        Vai trò: {inspectedChar.allRolesText} • {inspectedChar.theme.positionLabel}
                      </div>
                      <div className="text-[11px] text-slate-300">
                        💬 Phong cách: <strong className="text-white">{inspectedChar.styleNote}</strong>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {(() => {
                      const nextForChar =
                        inspectedChar.pageIndices.find((i) => i > stepIdx) ??
                        inspectedChar.pageIndices[0];
                      return typeof nextForChar === 'number' ? (
                        <button
                          type="button"
                          onClick={() => goToPage(nextForChar)}
                          className={`px-3 py-1.5 rounded-xl text-[11px] font-black border cursor-pointer shadow transition hover:brightness-110 ${inspectedChar.theme.nameBadge}`}
                        >
                          ⏭️ Tới lượt Trang {nextForChar + 1}
                        </button>
                      ) : null;
                    })()}
                    <button
                      type="button"
                      onClick={() => setFocusedSpeaker(null)}
                      className="p-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-white/15 text-slate-300 hover:text-white cursor-pointer"
                      aria-label="Đóng hồ sơ nhân vật"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Clickable list of ALL pages spoken by this character */}
                <div className="space-y-1.5">
                  <div className="text-[10.5px] font-black uppercase tracking-wider text-slate-300">
                    📍 Các trang có lời thoại của {inspectedChar.name} ({inspectedChar.pageIndices.length} lượt — bấm để nhảy ngay):
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {inspectedChar.pageIndices.map((pgIdx) => (
                      <button
                        key={pgIdx}
                        type="button"
                        onClick={() => goToPage(pgIdx)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-black font-mono-code border cursor-pointer transition ${
                          pgIdx === stepIdx
                            ? `${inspectedChar.theme.nameBadge} shadow`
                            : `${inspectedChar.theme.rolePill} hover:brightness-125`
                        }`}
                      >
                        Trang {pgIdx + 1}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Sample signature lines spoken by this character */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {inspectedChar.sampleTurns.slice(0, 4).map((st) => (
                    <div
                      key={st.step}
                      className="rounded-xl bg-slate-950/75 border border-white/10 px-3 py-2 flex items-start justify-between gap-2"
                    >
                      <button
                        type="button"
                        onClick={() => goToPage(st.idx)}
                        className="text-left min-w-0 flex-1 space-y-0.5 cursor-pointer group"
                      >
                        <div className="text-[10px] font-black text-slate-400 group-hover:text-white">
                          Trang {st.step} • {st.sceneTitle}
                        </div>
                        <div className="text-xs font-black text-white line-clamp-1">{st.zh}</div>
                        <div className="text-[11px] text-slate-300 line-clamp-1">{st.vi}</div>
                      </button>
                      <button
                        type="button"
                        onClick={() => speakZh(st.zh)}
                        className={`p-1.5 rounded-lg border shrink-0 cursor-pointer ${inspectedChar.theme.rolePill}`}
                        title="Nghe câu thoại này"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* UNIFIED CINEMA SCENE + EVENLY ALIGNED HUMAN-TO-HUMAN CONVERSATION THREAD */}
            <div
              data-scenario-conversation-thread="true"
              className={`rounded-3xl bg-[#0b1026] overflow-hidden transition-all duration-300 ${activeChar.theme.stageBorder}`}
            >
              {/* 1. CLEAN SYMMETRICAL CINEMA SCENE HEADER (NO OVERLAPPING FLOATING ARROWS!) */}
              <div className="relative h-[156px] sm:h-[184px] flex flex-col justify-between">
                <div className="absolute inset-0">
                  {!imgBroken && activeSceneImg ? (
                    <img
                      src={activeSceneImg}
                      alt={activeScenario.titleVi}
                      onError={() => setBrokenImages((prev) => ({ ...prev, [imgKey]: true }))}
                      className="w-full h-full object-cover opacity-75"
                    />
                  ) : (
                    <FallbackSceneBackdrop themeId={activeScenario.themeId} titleZh={activeScenario.titleZh} />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0a0f24] via-[#0a0f24]/45 to-[#090d1f]/65" />
                </div>

                {/* Top Row: Scene Location + Mood (Left) | Clean Prev/Next Page Controls (Right) */}
                <div className="relative z-10 px-4 pt-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5 min-w-0 max-w-full">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-950/90 border border-white/20 text-[11px] font-bold text-slate-100 shadow-lg max-w-full">
                      <span className="text-amber-300 shrink-0">📍 Trang {stepIdx + 1}/{totalSteps}:</span>
                      <span className="truncate">{currentTurn.sceneTitle || activeScenario.settingVi}</span>
                    </div>
                    {currentTurn.sceneMood && (
                      <span className="px-2.5 py-1 rounded-xl bg-slate-950/85 border border-cyan-400/35 text-[10.5px] font-black text-cyan-200 shadow">
                        {currentTurn.sceneMood}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={stepIdx === 0}
                      onClick={() => goToPage(stepIdx - 1)}
                      className="px-2.5 py-1 rounded-xl bg-slate-950/90 hover:bg-amber-400 hover:text-slate-950 border border-white/25 text-white text-[11px] font-black inline-flex items-center gap-1 shadow cursor-pointer disabled:opacity-35 transition"
                      aria-label="Trang trước"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Trước</span>
                    </button>
                    <button
                      type="button"
                      disabled={stepIdx >= totalSteps - 1}
                      onClick={() => goToPage(stepIdx + 1)}
                      className="px-2.5 py-1 rounded-xl bg-slate-950/90 hover:bg-amber-400 hover:text-slate-950 border border-white/25 text-white text-[11px] font-black inline-flex items-center gap-1 shadow cursor-pointer disabled:opacity-35 transition"
                      aria-label="Trang tiếp theo"
                    >
                      <span className="hidden sm:inline">Sau</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Bottom Row: Key Character Glossary Tag (Left) | Grammar & Visual Example Toggles (Right) */}
                <div className="relative z-10 px-4 pb-3 flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => speakZh(activeScenario.characterTagZh)}
                    className="px-3 py-1 rounded-xl bg-slate-950/90 border border-amber-300/60 text-xs font-black text-white shadow-lg flex items-center gap-1.5 cursor-pointer hover:border-amber-200"
                    title="Bấm để nghe phát âm nhân vật chính"
                  >
                    <span className="text-amber-300">{activeScenario.characterTagZh}</span>
                    <span className="text-slate-400">·</span>
                    <span className="text-cyan-200 font-mono-code text-[11px]">{activeScenario.characterTagPinyin}</span>
                    <span className="text-slate-400">·</span>
                    <span className="text-emerald-200">{activeScenario.characterTagVi}</span>
                  </button>

                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="px-2.5 py-1 rounded-xl bg-slate-950/85 border border-white/15 text-[10.5px] font-black text-amber-200">
                      {currentTurn.actTitle || `Hồi ${currentAct}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowGrammarBox((v) => !v)}
                      className={`px-2.5 py-1 rounded-xl border text-[11px] font-black cursor-pointer transition ${
                        showGrammarBox
                          ? 'bg-indigo-500 text-white border-indigo-300'
                          : 'bg-slate-950/85 border-indigo-300/45 text-indigo-100'
                      }`}
                    >
                      📐 Ngữ pháp
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowVisualExample((v) => !v)}
                      className={`px-2.5 py-1 rounded-xl border text-[11px] font-black cursor-pointer transition ${
                        showVisualExample
                          ? 'bg-emerald-500 text-slate-950 border-emerald-300'
                          : 'bg-slate-950/85 border-emerald-300/45 text-emerald-100'
                      }`}
                    >
                      🖼️ Ảnh ví dụ
                    </button>
                  </div>
                </div>
              </div>

              {/* 2. HUMAN-TO-HUMAN LIVE CONVERSATION THREAD (EVENLY ALIGNED LEFT vs RIGHT CHAT FLOW) */}
              {(() => {
                const isActiveRightSide = activeChar.slotIndex % 2 === 1;
                const isPrevRightSide = prevChar ? prevChar.slotIndex % 2 === 1 : false;
                return (
                  <div className="p-4 sm:p-5 bg-[#0a0f24]/95 border-t border-white/10 space-y-4">
                    {/* A. PREVIOUS TURN CONTEXT BUBBLE / STORY OPENING (NATURAL THREAD CONTINUITY) */}
                    {currentTurn.storyBridge && (
                      <div data-scenario-story-bridge="true" className="space-y-2">
                        {currentTurn.storyBridge.fromStep > 0 && prevChar ? (
                          <div
                            className={`flex items-start gap-2.5 ${
                              isPrevRightSide ? 'flex-row-reverse' : 'flex-row'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => handleToggleCharacterFocus(prevChar.name)}
                              className={`w-9 h-9 rounded-full shrink-0 flex items-center justify-center text-base opacity-85 hover:opacity-100 cursor-pointer transition ${prevChar.theme.avatarRing}`}
                              title={`Xem hồ sơ ${prevChar.name}`}
                            >
                              {prevChar.emoji}
                            </button>
                            <div className="flex-1 max-w-[90%] rounded-2xl bg-slate-900/75 border border-white/15 px-3.5 py-2.5 space-y-1">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-1.5 flex-wrap text-[10.5px]">
                                  <span className={`w-2 h-2 rounded-full ${prevChar.theme.dot}`} />
                                  <strong className={prevChar.theme.textAccent}>{prevChar.name}</strong>
                                  <span className="text-slate-400">({prevChar.role})</span>
                                  <span className="text-slate-500">•</span>
                                  <button
                                    type="button"
                                    onClick={() => goToPage(currentTurn.storyBridge.fromStep - 1)}
                                    className="text-cyan-300 hover:text-cyan-200 font-black underline decoration-dotted cursor-pointer"
                                  >
                                    Trang {currentTurn.storyBridge.fromStep} vừa nói
                                  </button>
                                </div>
                                {currentTurn.storyBridge.prevReplyZh && (
                                  <button
                                    type="button"
                                    onClick={() => speakZh(currentTurn.storyBridge.prevReplyZh)}
                                    className="p-1 rounded-lg bg-cyan-500/15 hover:bg-cyan-400 hover:text-slate-950 text-cyan-200 cursor-pointer transition"
                                    title="Nghe lại câu ngay trước đó"
                                  >
                                    <Volume2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                              {currentTurn.storyBridge.prevReplyZh && (
                                <div className="text-xs sm:text-sm font-bold text-slate-100 leading-snug">
                                  “{currentTurn.storyBridge.prevReplyZh}”
                                </div>
                              )}
                              {showTranslation && currentTurn.storyBridge.prevReplyVi && (
                                <div className="text-[11px] text-slate-400 leading-snug">
                                  {currentTurn.storyBridge.prevReplyVi}
                                </div>
                              )}
                            </div>
                          </div>
                        ) : (
                          <div className="rounded-2xl bg-slate-900/75 border border-amber-300/30 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
                            <div className="space-y-0.5 min-w-0">
                              <div className="text-[10.5px] font-black uppercase tracking-wider text-amber-300">
                                🎬 {currentTurn.storyBridge.label}
                              </div>
                              <div className="text-xs sm:text-sm font-black text-white">
                                {currentTurn.storyBridge.prevReplyZh}
                                {showTranslation && currentTurn.storyBridge.prevReplyVi ? (
                                  <span className="text-slate-300 font-bold"> — {currentTurn.storyBridge.prevReplyVi}</span>
                                ) : null}
                              </div>
                            </div>
                            {currentTurn.storyBridge.prevReplyZh && (
                              <button
                                type="button"
                                onClick={() => speakZh(currentTurn.storyBridge.prevReplyZh)}
                                className="px-2.5 py-1 rounded-xl bg-amber-400/15 hover:bg-amber-400 hover:text-slate-950 border border-amber-300/40 text-amber-200 text-[11px] font-black inline-flex items-center gap-1 cursor-pointer shrink-0 transition"
                              >
                                <Volume2 className="w-3.5 h-3.5" />
                                <span>Nghe chủ đề</span>
                              </button>
                            )}
                          </div>
                        )}

                        {currentTurn.storyBridge.fromStep > 0 && (
                          <div className="flex items-center justify-center gap-2 text-[10px] font-black text-slate-400">
                            <span className="h-px flex-1 bg-white/10" />
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-900 border border-white/10">
                              <span>↳ Tiếp nối mạch hội thoại sang</span>
                              <span className={`w-2 h-2 rounded-full ${activeChar.theme.dot}`} />
                              <span className={activeChar.theme.textAccent}>{activeChar.name}</span>
                            </span>
                            <span className="h-px flex-1 bg-white/10" />
                          </div>
                        )}
                      </div>
                    )}

                    {/* B. ACTIVE HUMAN SPEAKER BUBBLE (REAL LEFT vs RIGHT AVATAR + SPEECH BUBBLE POINTER) */}
                    <div
                      className={`flex items-start gap-3 sm:gap-3.5 ${
                        isActiveRightSide ? 'flex-row-reverse' : 'flex-row'
                      }`}
                    >
                      {/* Clickable Speaker Portrait Column */}
                      <button
                        type="button"
                        onClick={() => handleToggleCharacterFocus(activeChar.name)}
                        className="group flex flex-col items-center gap-1 shrink-0 w-14 sm:w-16 cursor-pointer pt-0.5"
                        title={`Nhấn vào nhân vật ${activeChar.name} để xem hồ sơ chi tiết & tô sáng toàn bộ lượt thoại`}
                      >
                        <div
                          className={`relative w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center text-2xl font-black transition group-hover:scale-105 ${activeChar.theme.avatarRing}`}
                        >
                          <span>{activeChar.emoji}</span>
                          <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-slate-950 border border-white/70 text-[9px] font-black text-white flex items-center justify-center">
                            {activeChar.theme.slotCode}
                          </span>
                          <span className="absolute -top-0.5 -left-0.5 w-3 h-3 rounded-full bg-emerald-400 ring-2 ring-slate-950 animate-pulse" />
                        </div>
                        <span className={`text-[10.5px] font-black text-center leading-tight line-clamp-1 ${activeChar.theme.textAccent}`}>
                          {currentTurn.speaker}
                        </span>
                        <span className="text-[9px] font-bold text-slate-400 group-hover:text-white underline decoration-dotted">
                          {focusedSpeaker === activeChar.name ? 'Đang soi' : 'Hồ sơ'}
                        </span>
                      </button>

                      {/* Main Speech Bubble with Color Border & Directional Corner */}
                      <div
                        data-scenario-dialogue-box="true"
                        data-speaker-slot={activeChar.theme.slotCode}
                        className={`relative flex-1 min-w-0 max-w-[92%] p-4 sm:p-4.5 space-y-3 transition-all duration-300 ${
                          isActiveRightSide ? 'rounded-2xl rounded-tr-sm' : 'rounded-2xl rounded-tl-sm'
                        } ${activeChar.theme.dialogueBox}`}
                      >
                        {/* Evenly Aligned Bubble Header */}
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
                          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                            <span
                              className={`px-2.5 py-0.5 rounded-lg text-xs font-black border shadow ${activeChar.theme.nameBadge}`}
                            >
                              {currentTurn.speaker}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-lg text-[10.5px] font-black border ${activeChar.theme.rolePill}`}
                            >
                              {currentTurn.speakerRole}
                            </span>
                            {partnerChar && (
                              <span className="text-[10.5px] text-slate-300 inline-flex items-center gap-1">
                                <span className="text-slate-500">──▶</span>
                                <span>nói với</span>
                                <span className={`w-2 h-2 rounded-full ${partnerChar.theme.dot}`} />
                                <strong className={partnerChar.theme.textAccent}>{partnerChar.name}</strong>
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => speakZh(currentTurn.zh)}
                              className="px-2.5 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-400 hover:text-slate-950 border border-cyan-400/45 text-cyan-200 text-xs font-black inline-flex items-center gap-1 cursor-pointer transition"
                              title="Nghe câu thoại này"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                              <span className="hidden sm:inline">Nghe</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setSpeedIdx((i) => (i + 1) % SPEED_LIST.length)}
                              className="px-2 py-1.5 rounded-xl bg-slate-900 border border-white/15 text-xs font-black text-amber-200 cursor-pointer"
                              title="Đổi tốc độ đọc"
                            >
                              {SPEED_LIST[speedIdx].label}
                            </button>
                            <button
                              type="button"
                              onClick={handleToggleFavorite}
                              className={`p-1.5 rounded-xl border cursor-pointer transition ${
                                activeScenario.isFavorite
                                  ? 'bg-rose-500/25 border-rose-400 text-rose-300'
                                  : 'bg-slate-900 border-white/15 text-slate-300 hover:text-rose-300'
                              }`}
                              title="Lưu tình huống yêu thích"
                            >
                              <Heart className={`w-4 h-4 ${activeScenario.isFavorite ? 'fill-current' : ''}`} />
                            </button>
                          </div>
                        </div>

                        {/* Clickable Word-Segmented Ruby Dialogue Line */}
                        <div
                          data-scenario-dialogue-tokens="true"
                          className="flex flex-wrap items-end gap-x-1 gap-y-2.5 leading-none py-0.5"
                        >
                          {(currentTurn.tokens || []).map((tk, idx) => {
                            const isHanzi = /[\u4e00-\u9fff]/.test(tk.zh);
                            const isSelected = activeDictEntry?.zh === tk.zh;
                            if (!isHanzi) {
                              return (
                                <span key={`${tk.zh}_${idx}`} className="text-xl sm:text-2xl font-black text-slate-300 pb-0.5">
                                  {tk.zh}
                                </span>
                              );
                            }
                            return (
                              <button
                                key={`${tk.zh}_${idx}`}
                                type="button"
                                onClick={() => {
                                  setDictSearchResult(null);
                                  setSelectedToken(tk);
                                  setShowDictDrawer(true);
                                  speakZh(tk.zh);
                                }}
                                className={`group flex flex-col items-center px-1.5 py-1 rounded-xl border transition cursor-pointer ${
                                  isSelected
                                    ? 'bg-rose-500/25 border-rose-400 text-white shadow'
                                    : 'bg-transparent border-transparent hover:bg-amber-400/15 hover:border-amber-300/45 text-white'
                                }`}
                              >
                                {showPinyin && (
                                  <span className="text-[10.5px] font-mono-code font-bold text-rose-300 mb-0.5">
                                    {tk.pinyin || '\u00A0'}
                                  </span>
                                )}
                                <span className="text-xl sm:text-2xl font-black tracking-wide">{tk.zh}</span>
                              </button>
                            );
                          })}
                        </div>

                        {showTranslation && (
                          <div className="pt-2.5 border-t border-white/10 space-y-1">
                            <div className="text-sm sm:text-[15px] font-bold text-emerald-200 leading-relaxed">
                              {currentTurn.vi}
                            </div>
                            {currentTurn.en && (
                              <div className="text-xs text-slate-400 flex items-center justify-between gap-2">
                                <span>🇬🇧 {currentTurn.en}</span>
                                <button
                                  type="button"
                                  onClick={() => speakWord(currentTurn.en, { repeat: 1 })}
                                  className="px-2 py-0.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/30 text-cyan-200 font-bold text-[11px] shrink-0 cursor-pointer transition"
                                >
                                  🔊 EN
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* C. LIVE HUMAN REPLY BUBBLE (OPPOSITE SIDE OF ACTIVE SPEAKER — REAL CONVERSATION EXCHANGE!) */}
                    {pickedChoice && (
                      <div
                        className={`flex items-start gap-3 sm:gap-3.5 animate-fadeIn ${
                          isActiveRightSide ? 'flex-row' : 'flex-row-reverse'
                        }`}
                      >
                        <div className="flex flex-col items-center gap-1 shrink-0 w-14 sm:w-16 pt-0.5">
                          <div
                            className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center text-2xl font-black ring-2 shadow-lg ${
                              pickedChoice.isBest
                                ? 'ring-emerald-300 bg-gradient-to-br from-emerald-400 to-cyan-400 text-slate-950'
                                : pickedChoice.isAcceptable
                                ? 'ring-amber-300 bg-gradient-to-br from-amber-400 to-yellow-400 text-slate-950'
                                : 'ring-rose-300 bg-gradient-to-br from-rose-500 to-pink-500 text-white'
                            }`}
                          >
                            🧑
                          </div>
                          <span className="text-[10.5px] font-black text-cyan-200">Bạn đáp</span>
                        </div>

                        <div
                          className={`flex-1 min-w-0 max-w-[92%] p-4 space-y-2 border-2 shadow-xl ${
                            isActiveRightSide ? 'rounded-2xl rounded-tl-sm' : 'rounded-2xl rounded-tr-sm'
                          } ${
                            pickedChoice.isBest
                              ? 'bg-emerald-950/70 border-emerald-400 shadow-[0_0_24px_-6px_rgba(16,185,129,0.5)]'
                              : pickedChoice.isAcceptable
                              ? 'bg-amber-950/60 border-amber-400 shadow-[0_0_24px_-6px_rgba(251,191,36,0.45)]'
                              : 'bg-rose-950/65 border-rose-400 shadow-[0_0_24px_-6px_rgba(244,63,94,0.45)]'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b border-white/10">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="px-2 py-0.5 rounded-lg bg-cyan-400 text-slate-950 text-[10.5px] font-black">
                                🧑 Câu đáp của bạn ({pickedChoice.key})
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-lg text-[10px] font-black border ${
                                  pickedChoice.isBest
                                    ? 'bg-emerald-400/20 border-emerald-300/60 text-emerald-200'
                                    : pickedChoice.isAcceptable
                                    ? 'bg-amber-400/20 border-amber-300/60 text-amber-200'
                                    : 'bg-rose-400/20 border-rose-300/60 text-rose-200'
                                }`}
                              >
                                {pickedChoice.isBest
                                  ? '🌟 Tự nhiên nhất'
                                  : pickedChoice.isAcceptable
                                  ? '👍 Hợp lý'
                                  : '⚠️ Chưa phù hợp'}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => speakZh(pickedChoice.zh)}
                              className="px-2.5 py-1 rounded-xl bg-white/10 hover:bg-white/20 text-white text-[11px] font-black inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                              <span>Nghe lại</span>
                            </button>
                          </div>

                          {showPinyin && (
                            <div className="text-[11px] font-mono-code font-bold text-rose-200">
                              {pickedChoice.pinyin}
                            </div>
                          )}
                          <div className="text-base sm:text-lg font-black text-white leading-snug">
                            {pickedChoice.zh}
                          </div>
                          {showTranslation && (
                            <div className="text-xs sm:text-sm font-semibold text-slate-200">
                              {pickedChoice.vi}
                            </div>
                          )}

                          <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2.5">
                            <div className="text-xs sm:text-sm font-bold text-white/95 leading-relaxed flex-1">
                              {pickedChoice.feedback}
                            </div>
                            {stepIdx < totalSteps - 1 ? (
                              <button
                                type="button"
                                onClick={() => goToPage(stepIdx + 1)}
                                className="px-4 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-xs font-black shrink-0 cursor-pointer shadow"
                              >
                                Trang tiếp theo ({stepIdx + 2}/{totalSteps}) →
                              </button>
                            ) : activeScenario.nextId ? (
                              <button
                                type="button"
                                onClick={() => openScenario(activeScenario.nextId)}
                                className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-pink-500 text-slate-950 text-xs font-black shrink-0 cursor-pointer shadow"
                              >
                                Bài tình huống tiếp theo →
                              </button>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* D. EVENLY ALIGNED 3-OPTION CONVERSATION REPLY SELECTOR (RIGHT INSIDE THE THREAD!) */}
                    <div className="pt-3 border-t border-white/10 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-black">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="px-2.5 py-0.5 rounded-lg bg-cyan-500/20 border border-cyan-400/50 text-cyan-100">
                            💬 Chọn lời bạn đáp lại
                          </span>
                          <span className="text-slate-300 font-bold inline-flex items-center gap-1.5">
                            <span>gửi tới</span>
                            <span className={`w-2 h-2 rounded-full ${activeChar.theme.dot}`} />
                            <strong className={activeChar.theme.textAccent}>
                              {currentTurn.speaker} ({currentTurn.speakerRole})
                            </strong>
                          </span>
                        </div>
                        <span className="text-[10.5px] font-bold text-slate-400">
                          Bấm 🔊 để nghe trước • Chọn câu tự nhiên nhất (A / B / C)
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-stretch">
                        {(currentTurn.choices || []).map((ch) => {
                          const isPicked = pickedKey === ch.key;
                          let cardCls =
                            'bg-[#121938] border-2 border-white/15 hover:border-cyan-300/75 hover:bg-[#162047]';
                          if (isPicked) {
                            cardCls = ch.isBest
                              ? 'bg-emerald-950/80 border-2 border-emerald-400 shadow-[0_0_20px_-4px_rgba(16,185,129,0.55)]'
                              : ch.isAcceptable
                              ? 'bg-amber-950/70 border-2 border-amber-400 shadow-[0_0_20px_-4px_rgba(251,191,36,0.5)]'
                              : 'bg-rose-950/75 border-2 border-rose-400 shadow-[0_0_20px_-4px_rgba(244,63,94,0.5)]';
                          }
                          return (
                            <div
                              key={ch.key}
                              onClick={() => handlePickChoice(ch)}
                              role="button"
                              tabIndex={0}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  handlePickChoice(ch);
                                }
                              }}
                              className={`h-full rounded-2xl p-3.5 flex flex-col justify-between gap-2.5 transition cursor-pointer ${cardCls}`}
                            >
                              <div className="space-y-1.5">
                                <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-white/10">
                                  <div className="flex items-center gap-1.5">
                                    <span
                                      className={`w-6 h-6 rounded-lg text-xs font-black flex items-center justify-center border ${
                                        isPicked && ch.isBest
                                          ? 'bg-emerald-400 text-slate-950 border-emerald-200'
                                          : isPicked
                                          ? 'bg-amber-400 text-slate-950 border-amber-200'
                                          : 'bg-slate-950 text-amber-300 border-amber-300/45'
                                      }`}
                                    >
                                      {ch.key}
                                    </span>
                                    <span className="text-[10px] font-black text-slate-400">
                                      {isPicked ? 'Đã chọn' : 'Đáp câu này'}
                                    </span>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      speakZh(ch.zh);
                                    }}
                                    className="p-1.5 rounded-lg bg-slate-950/90 text-cyan-300 hover:bg-cyan-400 hover:text-slate-950 border border-white/10 cursor-pointer transition"
                                    title="Nghe thử đáp án này"
                                  >
                                    <Volume2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                                {showPinyin && (
                                  <div className="text-[11px] font-mono-code font-bold text-rose-300 leading-snug">
                                    {ch.pinyin}
                                  </div>
                                )}
                                <div className="text-sm sm:text-[15px] font-black text-white leading-snug">
                                  {ch.zh}
                                </div>
                              </div>
                              {showTranslation && (
                                <div className="pt-2 border-t border-white/10 text-xs text-slate-300 leading-relaxed">
                                  {ch.vi}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* 3. EVENLY ALIGNED LEARNING INSIGHTS: GRAMMAR & PRAGMATIC CULTURE */}
            {showGrammarBox && (currentTurn.grammarPoint || currentTurn.cultureTip) && (
              <div
                data-scenario-grammar-box="true"
                className="rounded-2xl border border-indigo-400/35 bg-gradient-to-r from-[#141a3c] via-[#17163b] to-[#121e38] p-4 grid grid-cols-1 md:grid-cols-2 gap-4 shadow-lg"
              >
                {currentTurn.grammarPoint && (
                  <div className="space-y-1.5">
                    <div className="text-[10.5px] font-black uppercase tracking-wider text-amber-300">
                      📐 Cấu trúc ngữ pháp Trang {stepIdx + 1}/{totalSteps}
                    </div>
                    <div className="text-xs sm:text-sm font-black text-white">
                      {currentTurn.grammarPoint.pattern}
                    </div>
                    <div className="text-xs font-bold text-cyan-200">
                      → {currentTurn.grammarPoint.meaningVi}
                    </div>
                    <div className="text-[11.5px] text-slate-300 leading-relaxed">
                      {currentTurn.grammarPoint.explanation}
                    </div>
                  </div>
                )}
                {currentTurn.cultureTip && (
                  <div className="space-y-1.5 md:border-l md:border-white/10 md:pl-4">
                    <div className="text-[10.5px] font-black uppercase tracking-wider text-emerald-300">
                      🌏 Ngữ nghĩa thực tế &amp; Văn hóa ứng xử
                    </div>
                    <div className="text-xs text-slate-200 leading-relaxed">
                      {currentTurn.cultureTip}
                    </div>
                    <div className="text-[10.5px] text-slate-400 pt-1">
                      Tiến độ bài này: <strong className="text-amber-200">{completedPagesCount}/{totalSteps} trang</strong> đã tương tác
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 4. EVENLY ALIGNED RICH VISUAL EXAMPLE ILLUSTRATION CARD */}
            {showVisualExample && currentTurn.visualExample && (
              <div
                data-scenario-visual-example="true"
                className="rounded-2xl border border-emerald-400/35 bg-gradient-to-r from-[#0e1b33] via-[#10203a] to-[#131a3a] p-3.5 shadow-xl grid grid-cols-1 sm:grid-cols-12 gap-3.5 items-center"
              >
                <div className="sm:col-span-4 relative aspect-[16/10] rounded-xl overflow-hidden border border-white/15 bg-slate-950 shrink-0 shadow-md">
                  {!exImgBroken && currentTurn.visualExample.imageUrl ? (
                    <img
                      src={currentTurn.visualExample.imageUrl}
                      alt={currentTurn.visualExample.captionVi || 'Hình ảnh ví dụ thực tế'}
                      loading="lazy"
                      onError={() => setBrokenImages((prev) => ({ ...prev, [exImgKey]: true }))}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-indigo-900 via-cyan-900 to-emerald-900 flex flex-col items-center justify-center p-2 text-center">
                      <span className="text-3xl">{currentTurn.visualExample.icon || '🌟'}</span>
                      <span className="text-[10px] font-black text-emerald-200 mt-1 line-clamp-2">
                        {currentTurn.visualExample.captionVi}
                      </span>
                    </div>
                  )}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-transparent px-2.5 py-1.5 flex items-center gap-1.5">
                    <span className="text-base leading-none">{currentTurn.visualExample.icon || '🖼️'}</span>
                    <span className="text-[10px] font-black text-amber-200 truncate">
                      {currentTurn.visualExample.usageTag || `Hồi ${currentAct} • Ví dụ thực tế`}
                    </span>
                  </div>
                </div>

                <div className="sm:col-span-8 space-y-1.5 min-w-0">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="inline-flex items-center gap-1.5 text-[10.5px] font-black uppercase tracking-wider text-emerald-300">
                      <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                      <span>Ví dụ minh họa thực tế • {currentTurn.visualExample.captionVi}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => speakZh(currentTurn.visualExample.zh)}
                      className="px-2.5 py-1 rounded-xl bg-emerald-500/20 hover:bg-emerald-400 hover:text-slate-950 border border-emerald-400/45 text-emerald-200 text-[11px] font-black flex items-center gap-1 cursor-pointer shrink-0 transition"
                      title="Nghe phát âm câu ví dụ minh họa"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Nghe ví dụ</span>
                    </button>
                  </div>

                  {showPinyin && currentTurn.visualExample.pinyin && (
                    <div className="text-[11px] font-mono-code font-bold text-rose-300 leading-snug">
                      {currentTurn.visualExample.pinyin}
                    </div>
                  )}
                  <div className="text-sm sm:text-base font-black text-white leading-snug">
                    {currentTurn.visualExample.zh}
                  </div>
                  {showTranslation && currentTurn.visualExample.vi && (
                    <div className="text-xs text-emerald-100/90 leading-relaxed">
                      💡 {currentTurn.visualExample.vi}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* BOTTOM ACTION BAR */}
            <div className="rounded-2xl border border-white/15 bg-[#121735]/95 p-3 flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-2 flex-1 min-w-[240px]">
                <button
                  type="button"
                  onClick={() => speakZh(pickedChoice?.zh || currentTurn.zh)}
                  className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/15 text-xs font-black text-white flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <Play className="w-3.5 h-3.5 fill-current text-cyan-300" />
                  <span>Nghe mẫu</span>
                </button>
                <button
                  type="button"
                  onClick={handleVoiceShadowing}
                  className={`flex-1 px-5 py-2.5 rounded-xl text-xs font-black flex items-center justify-center gap-2 cursor-pointer transition shadow-lg ${
                    isRecording
                      ? 'bg-rose-500 text-white animate-pulse'
                      : 'bg-gradient-to-r from-rose-500 to-pink-500 hover:brightness-110 text-white'
                  }`}
                >
                  {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  <span>{isRecording ? 'Đang nghe giọng bạn... Bấm dừng' : 'Nói luyện phát âm'}</span>
                </button>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-300">
                {spokenResult ? (
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 font-black">
                    🎤 {spokenResult.score}% • {spokenResult.transcript}
                  </span>
                ) : (
                  <span className="font-bold text-slate-400">Trang {stepIdx + 1}/{totalSteps} • Phím ← / → lật trang</span>
                )}
                {activeScenario.prevId && (
                  <button
                    type="button"
                    onClick={() => openScenario(activeScenario.prevId)}
                    className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/15 text-slate-200 font-bold cursor-pointer"
                  >
                    ← Bài trước
                  </button>
                )}
                {activeScenario.nextId && (
                  <button
                    type="button"
                    onClick={() => openScenario(activeScenario.nextId)}
                    className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/15 text-slate-200 font-bold cursor-pointer"
                  >
                    Bài sau →
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT DRAWER: INTERACTIVE DICTIONARY & STROKE ORDER */}
          {showDictDrawer && (
            <aside
              data-scenario-dictionary-drawer="true"
              className="lg:col-span-4 rounded-3xl border border-amber-300/35 bg-[#121836]/95 p-4 shadow-2xl space-y-3.5"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                <div className="flex items-center gap-2 text-sm font-black text-amber-200">
                  <BookOpen className="w-4 h-4 text-cyan-300" />
                  <span>Từ điển &amp; Nét viết</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowDictDrawer(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-white cursor-pointer"
                  aria-label="Đóng bảng từ điển"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={dictSearchInput}
                  onChange={(e) => setDictSearchInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleQuickDictSearch();
                  }}
                  placeholder="Tra nhanh: 你好, 骂, 保安..."
                  className="flex-1 rounded-xl bg-slate-950 border border-slate-700 px-3 py-1.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleQuickDictSearch}
                  className="px-3.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black cursor-pointer"
                >
                  Tra
                </button>
              </div>

              {activeDictEntry ? (
                <div className="space-y-3">
                  <div className="space-y-2">
                    <div className="flex items-baseline justify-between gap-2">
                      <div className="flex items-baseline gap-2">
                        <span className="text-3xl font-black text-white">{activeDictEntry.zh}</span>
                        {activeDictEntry.traditional && activeDictEntry.traditional !== activeDictEntry.zh && (
                          <span className="text-lg font-bold text-slate-400">{activeDictEntry.traditional}</span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleToggleSaveWord(activeDictEntry)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer transition ${
                          savedWordsMap[activeDictEntry.zh]
                            ? 'bg-emerald-500 text-slate-950'
                            : 'bg-rose-500 hover:bg-rose-400 text-white'
                        }`}
                      >
                        <Heart className="w-3.5 h-3.5 fill-current" />
                        <span>{savedWordsMap[activeDictEntry.zh] ? 'Đã lưu' : 'Lưu từ'}</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-sm font-mono-code font-black text-rose-300">
                        {activeDictEntry.pinyin || '—'}
                      </span>
                      <button
                        type="button"
                        onClick={() => speakZh(activeDictEntry.zh)}
                        className="p-1.5 rounded-lg bg-rose-500/20 text-rose-200 hover:bg-rose-500 hover:text-white cursor-pointer"
                        title="Nghe phát âm từ này"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-1.5 text-[10.5px] font-black">
                      <span className="px-2 py-0.5 rounded-lg bg-amber-500/20 border border-amber-400/45 text-amber-200">
                        [HSK {activeDictEntry.hsk || 3}]
                      </span>
                      {activeDictEntry.pos && (
                        <span className="px-2 py-0.5 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-200">
                          {activeDictEntry.pos}
                        </span>
                      )}
                      {activeDictEntry.hanViet && (
                        <span className="px-2 py-0.5 rounded-lg bg-cyan-500/20 border border-cyan-400/40 text-cyan-200">
                          Hán-Việt: {activeDictEntry.hanViet}
                        </span>
                      )}
                      {activeDictEntry.freqRank > 0 && (
                        <span className="px-2 py-0.5 rounded-lg bg-slate-800 border border-white/15 text-slate-300 font-mono-code">
                          #{activeDictEntry.freqRank.toLocaleString('vi-VN')}
                        </span>
                      )}
                    </div>
                  </div>

                  <MiniStrokePreviewBox wordZh={activeDictEntry.zh} onOpenFullWriting={handleJumpToFullWriting} />

                  <div className="space-y-1">
                    {(activeDictEntry.defs && activeDictEntry.defs.length > 0
                      ? activeDictEntry.defs
                      : [activeDictEntry.vi || 'Từ giao tiếp trong tình huống']
                    ).map((def, i) => (
                      <div key={i} className="text-xs text-slate-100 leading-relaxed flex gap-2">
                        <span className="text-amber-300 font-black">{i + 1}.</span>
                        <span>{def}</span>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-2xl border border-amber-400/30 bg-amber-950/25 p-3 space-y-1">
                    <div className="text-[10px] font-black uppercase tracking-wider text-amber-300">
                      VÍ DỤ TRONG BÀI (TRANG {stepIdx + 1})
                    </div>
                    <div className="text-xs sm:text-sm font-black text-white leading-snug">
                      {currentTurn.zh}
                    </div>
                    <div className="text-[11px] text-emerald-200">{currentTurn.vi}</div>
                  </div>

                  {activeDictEntry.extraExample && (
                    <div className="rounded-2xl border border-cyan-400/30 bg-cyan-950/25 p-3 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black uppercase tracking-wider text-cyan-300">
                          VÍ DỤ MỞ RỘNG
                        </span>
                        <button
                          type="button"
                          onClick={() => speakZh(activeDictEntry.extraExample.zh)}
                          className="p-1 rounded-lg bg-cyan-500/20 text-cyan-200 hover:bg-cyan-500 hover:text-slate-950 cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="text-xs font-black text-white">{activeDictEntry.extraExample.zh}</div>
                      <div className="text-[10.5px] font-mono-code text-rose-300">
                        {activeDictEntry.extraExample.py || activeDictEntry.extraExample.pinyin}
                      </div>
                      <div className="text-[11px] text-slate-300">{activeDictEntry.extraExample.vi}</div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-xs text-slate-400 text-center py-8">
                  Bấm vào bất kỳ từ tiếng Trung nào trong lời thoại bên trái để xem nghĩa, Hán-Việt và hướng dẫn nét viết!
                </div>
              )}
            </aside>
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // LEVEL 2: FOCUSED THEME / SCENARIO LIST VIEW (OPENS IMMEDIATELY ABOVE THE FOLD!)
  // =========================================================================
  if (viewMode === 'list') {
    return (
      <div data-daily-scenarios-list-view="true" className="w-full mx-auto space-y-4 animate-fadeIn">
        {/* Focused Theme Header — Zero scrolling needed to see all scenarios! */}
        <section className="rounded-3xl border border-amber-400/40 bg-gradient-to-br from-[#14193a] via-[#1c1442] to-[#0f172a] p-4 sm:p-5 shadow-2xl space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => {
                  setViewMode('themes');
                  scrollToTop(true);
                }}
                className="px-3.5 py-2 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-white/15 text-xs font-black text-white flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <ArrowLeft className="w-4 h-4 text-amber-300" />
                <span>20 Chủ Đề</span>
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-2xl">{activeThemeObj?.icon || '📚'}</span>
                  <h1 className="text-lg sm:text-xl font-black text-white truncate">
                    {activeThemeObj ? `${activeThemeObj.nameVi} (${activeThemeObj.nameZh})` : 'Tất Cả 1,000 Tình Huống Đời Sống'}
                  </h1>
                  <span className="px-2 py-0.5 rounded-lg bg-emerald-500/20 border border-emerald-400/45 text-emerald-200 text-[10.5px] font-black">
                    20 trang / bài
                  </span>
                </div>
                <p className="text-xs text-slate-300">
                  Bấm vào bất kỳ tình huống nào bên dưới để vào học trọn bộ <strong>20 trang hội thoại thực tế</strong> kèm cấu trúc ngữ pháp, từ điển và nét viết.
                </p>
              </div>
            </div>

            {/* Quick Theme Switcher Dropdown */}
            <select
              value={selectedTheme}
              onChange={(e) => {
                setSelectedTheme(e.target.value);
                setPage(1);
              }}
              aria-label="Chuyển nhanh chủ đề"
              className="rounded-2xl bg-slate-950 border border-amber-300/45 px-3.5 py-2 text-xs font-black text-amber-200 cursor-pointer"
            >
              <option value="all">📚 Tất cả 20 chủ đề (1,000 bài)</option>
              {themesMeta.themes.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.icon} {t.nameVi} ({t.count} bài)
                </option>
              ))}
            </select>
          </div>

          {/* Search & HSK Filter Bar */}
          <div className="flex flex-col md:flex-row gap-2.5 items-stretch md:items-center justify-between">
            <div className="flex gap-2 flex-1">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      setAppliedQuery(searchInput);
                      setPage(1);
                    }
                  }}
                  placeholder="Tìm bài trong chủ đề (VD: trà sữa, ít đá, bảo vệ, T02-01...)"
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 pl-9 pr-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  setAppliedQuery(searchInput);
                  setPage(1);
                }}
                className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-black cursor-pointer shrink-0"
              >
                Truy vấn SQL
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {[0, 1, 2, 3, 4, 5, 6].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => {
                    setSelectedHsk(lvl);
                    setPage(1);
                  }}
                  className={`px-2.5 py-1.5 rounded-xl text-[11px] font-black border cursor-pointer ${
                    selectedHsk === lvl
                      ? 'bg-amber-400 text-slate-950 border-amber-300'
                      : 'bg-slate-950 text-slate-300 border-white/15 hover:text-white'
                  }`}
                >
                  {lvl === 0 ? 'Mọi HSK' : `HSK ${lvl}`}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setFavoriteOnly((v) => !v);
                  setPage(1);
                }}
                className={`px-2.5 py-1.5 rounded-xl text-[11px] font-black border cursor-pointer flex items-center gap-1 ${
                  favoriteOnly
                    ? 'bg-rose-500 text-white border-rose-400'
                    : 'bg-slate-950 text-rose-200 border-white/15'
                }`}
              >
                <Heart className="w-3 h-3 fill-current" />
                <span>Yêu thích</span>
              </button>
            </div>
          </div>
        </section>

        {/* Scenario Cards Grid (Immediately Visible Above the Fold!) */}
        <section className="rounded-3xl border border-white/10 bg-[#111630]/95 p-4 space-y-3.5 relative">
          {loadingScenario && (
            <div className="rounded-2xl bg-amber-500/20 border border-amber-300/50 px-4 py-2.5 text-xs font-black text-amber-100 flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-amber-300" />
              <span>Đang nạp trọn bộ 20 trang hội thoại siêu chi tiết từ CSDL SQLite...</span>
            </div>
          )}

          <div className="flex items-center justify-between text-xs text-slate-300">
            <span>
              Đang hiển thị <strong className="text-white">{listData.total.toLocaleString('vi-VN')}</strong> tình huống (Trang {page}/{listData.totalPages}) • Mỗi bài gồm <strong className="text-amber-300">20 trang</strong>
            </span>
          </div>

          {lobbyError && (
            <div className="rounded-2xl bg-rose-950/60 border border-rose-400/45 p-4 text-xs text-rose-100">
              ⚠️ {lobbyError}
            </div>
          )}

          {loadingLobby ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div key={idx} className="h-56 rounded-2xl bg-slate-900/80 border border-white/10 animate-pulse" />
              ))}
            </div>
          ) : listData.items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/15 p-10 text-center text-xs text-slate-400 space-y-2">
              <div>Không có bài tình huống nào khớp bộ lọc hiện tại.</div>
              <button
                type="button"
                onClick={() => {
                  setSelectedHsk(0);
                  setFavoriteOnly(false);
                  setAppliedQuery('');
                  setSearchInput('');
                  setPage(1);
                }}
                className="px-3.5 py-1.5 rounded-xl bg-cyan-500 text-slate-950 font-black cursor-pointer"
              >
                Xóa bộ lọc
              </button>
            </div>
          ) : (
            <div
              data-scenario-cards-grid="even"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
            >
              {listData.items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  disabled={loadingScenario}
                  onClick={() => openScenario(item.id)}
                  className="group rounded-2xl border border-white/12 bg-slate-950/90 hover:border-amber-300/75 overflow-hidden text-left flex flex-col justify-between transition cursor-pointer shadow-lg hover:-translate-y-0.5"
                >
                  <div className="relative h-28 w-full bg-slate-900 overflow-hidden">
                    {!brokenImages[item.id] && item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.titleVi}
                        loading="lazy"
                        onError={() => setBrokenImages((prev) => ({ ...prev, [item.id]: true }))}
                        className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition"
                      />
                    ) : (
                      <FallbackSceneBackdrop themeId={item.themeId} titleZh={item.titleZh} />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/35 to-transparent" />
                    <div className="absolute top-2 left-2 flex items-center gap-1">
                      <span className="px-2 py-0.5 rounded-lg bg-slate-950/90 border border-white/20 text-[10px] font-black font-mono-code text-amber-200">
                        #{item.seq} • {item.code}
                      </span>
                      <span className="px-1.5 py-0.5 rounded-lg bg-cyan-500/85 text-slate-950 text-[10px] font-black">
                        HSK {item.hskLevel}
                      </span>
                    </div>
                    <div className="absolute top-2 right-2 flex items-center gap-1">
                      <span className="px-1.5 py-0.5 rounded-md bg-emerald-500/90 text-slate-950 text-[9.5px] font-black">
                        {item.pageCount || 20} trang
                      </span>
                      {item.completed && <CheckCircle2 className="w-4 h-4 text-emerald-400 drop-shadow" />}
                      {item.isFavorite && <Heart className="w-4 h-4 text-rose-400 fill-current drop-shadow" />}
                    </div>
                    <div className="absolute bottom-2 left-2.5 right-2.5 text-[10.5px] font-black text-amber-200 truncate">
                      {item.themeLabel}
                    </div>
                  </div>

                  <div className="p-3 space-y-1.5 flex-1 flex flex-col justify-between">
                    <div className="space-y-0.5">
                      <div className="text-sm font-black text-white line-clamp-1 group-hover:text-amber-200 transition">
                        {item.titleZh}
                      </div>
                      <div className="text-xs font-bold text-slate-300 line-clamp-2">{item.titleVi}</div>
                      <div className="text-[10.5px] text-slate-400 line-clamp-1">📍 {item.settingVi}</div>
                    </div>
                    <div className="pt-2 flex items-center justify-between text-[11px] border-t border-white/5">
                      <span className="text-slate-400 truncate">{item.characterTagZh} · {item.characterTagVi}</span>
                      <span className="px-2 py-0.5 rounded-lg bg-amber-400/20 text-amber-200 group-hover:bg-amber-400 group-hover:text-slate-950 font-black shrink-0 ml-2 transition">
                        Học 20 trang →
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {listData.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => {
                  setPage((p) => Math.max(1, p - 1));
                  scrollToTop(true);
                }}
                className="px-3.5 py-1.5 rounded-xl bg-slate-900 border border-white/15 text-xs font-black text-white disabled:opacity-40 cursor-pointer"
              >
                ← Trang trước
              </button>
              <span className="px-3 py-1.5 rounded-xl bg-amber-400/20 border border-amber-300/40 text-xs font-black text-amber-200">
                Trang {page} / {listData.totalPages}
              </span>
              <button
                type="button"
                disabled={page >= listData.totalPages}
                onClick={() => {
                  setPage((p) => Math.min(listData.totalPages, p + 1));
                  scrollToTop(true);
                }}
                className="px-3.5 py-1.5 rounded-xl bg-slate-900 border border-white/15 text-xs font-black text-white disabled:opacity-40 cursor-pointer"
              >
                Trang sau →
              </button>
            </div>
          )}
        </section>
      </div>
    );
  }

  // =========================================================================
  // LEVEL 1: 20 REAL-LIFE THEMES LOBBY (CLICK ANY THEME -> INSTANT LEVEL 2!)
  // =========================================================================
  return (
    <div data-daily-scenarios-lobby="true" className="w-full mx-auto space-y-4 animate-fadeIn">
      {/* Hero Banner with 4 EVEN KPIs */}
      <section className="rounded-3xl border border-amber-400/35 bg-gradient-to-br from-[#14193a] via-[#1a133d] to-[#0f172a] p-4 sm:p-5 shadow-2xl space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="space-y-1 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-300/40 text-amber-200 text-[11px] font-black">
              <Database className="w-3.5 h-3.5" />
              <span>CSDL SQLITE THẬT • 1,000 BÀI × 20 TRANG = 20,000 TRANG THỰC TẾ</span>
            </div>
            <h1 className="text-lg sm:text-2xl font-black text-white font-heading">
              🎭 1,000 Tình Huống Giao Tiếp Đời Sống Siêu Chi Tiết (20 Trang / Bài)
            </h1>
            <p className="text-xs text-slate-300">
              Chọn 1 trong 20 chủ đề bên dưới để mở ngay 50 tình huống thực tế — mỗi bài gồm <strong>4 Hồi • 20 Trang hội thoại</strong> kèm cấu trúc ngữ pháp, ngữ nghĩa văn hóa, từ điển &amp; nét viết!
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center lg:justify-end gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleOpenThemeFolder('all')}
              className="px-3.5 py-2.5 rounded-2xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/45 text-cyan-100 text-xs font-black flex items-center gap-1.5 cursor-pointer"
            >
              <Layers className="w-4 h-4" />
              <span>Xem đủ 1,000 bài</span>
            </button>
            <button
              type="button"
              disabled={loadingScenario}
              onClick={() => openScenario('scn_0001')}
              className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-amber-400 via-pink-500 to-fuchsia-500 text-slate-950 text-xs font-black flex items-center justify-center gap-2 shadow-xl hover:brightness-110 cursor-pointer"
            >
              {loadingScenario ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>▶ Mở Mẫu #1: Tài xế &amp; Khách hàng (20 Trang)</span>
            </button>
          </div>
        </div>

        {/* Strictly EVEN 4-Card KPI Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          {[
            { label: 'Tổng bài trong CSDL SQLite', val: `${themesMeta.totalScenarios.toLocaleString('vi-VN')} bài`, tone: 'text-amber-300 border-amber-400/35' },
            { label: 'Tổng số trang hội thoại', val: `${(themesMeta.totalScenarios * 20).toLocaleString('vi-VN')} trang`, tone: 'text-cyan-300 border-cyan-400/35' },
            { label: 'Tình huống bạn đã hoàn thành', val: `${themesMeta.totalCompleted} bài`, tone: 'text-emerald-300 border-emerald-400/35' },
            { label: 'Từ vựng đã lưu từ hội thoại', val: `${themesMeta.savedWordsCount} từ ♥`, tone: 'text-rose-300 border-rose-400/35' }
          ].map((k) => (
            <div key={k.label} className={`rounded-2xl bg-slate-950/75 border p-3 text-center ${k.tone}`}>
              <div className="text-[10.5px] font-bold text-slate-400">{k.label}</div>
              <div className="text-lg sm:text-xl font-black mt-0.5">{k.val}</div>
            </div>
          ))}
        </div>

        {/* Quick Global SQL Search right in Lobby -> immediately opens Level 2 results! */}
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  setSelectedTheme('all');
                  setAppliedQuery(searchInput);
                  setPage(1);
                  setViewMode('list');
                  scrollToTop(true);
                }
              }}
              placeholder="Tìm nhanh trong 1,000 bài tình huống (VD: trà sữa, shipper, bệnh viện, phỏng vấn, 骂...)"
              className="w-full rounded-xl bg-slate-950 border border-slate-700 pl-9 pr-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              setSelectedTheme('all');
              setAppliedQuery(searchInput);
              setPage(1);
              setViewMode('list');
              scrollToTop(true);
            }}
            className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-black cursor-pointer shrink-0"
          >
            Tìm SQL →
          </button>
        </div>
      </section>

      {/* 20 REAL-LIFE THEMES GRID — CLICKING ANY CARD IMMEDIATELY OPENS ITS 50 SCENARIOS! */}
      <section className="rounded-3xl border border-white/10 bg-[#111630]/95 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xs sm:text-sm font-black text-white uppercase tracking-wider">
            🗂️ 20 Chủ Đề Đời Sống Hằng Ngày (Bấm Vào Chủ Đề Để Mở Ngay 50 Bài × 20 Trang)
          </h2>
          <span className="hidden sm:inline font-mono-code text-[10.5px] text-cyan-300">
            CLI: npm run db:scenarios -- stats
          </span>
        </div>

        <div
          data-scenario-themes-grid="even"
          className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-2.5"
        >
          {themesMeta.themes.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => handleOpenThemeFolder(t.id)}
              className="group relative rounded-2xl border border-white/12 bg-slate-950/90 hover:border-amber-300/80 hover:-translate-y-0.5 overflow-hidden text-left transition cursor-pointer shadow-lg"
            >
              <div className="relative h-20 w-full overflow-hidden bg-slate-900">
                <img
                  src={t.coverImage}
                  alt={t.nameVi}
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                  className="w-full h-full object-cover opacity-75 group-hover:scale-105 transition"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/45 to-transparent" />
                <span className="absolute top-1.5 left-2 text-lg">{t.icon}</span>
                <span className="absolute top-1.5 right-2 px-1.5 py-0.5 rounded-md bg-slate-950/85 border border-amber-300/40 text-[9.5px] font-black text-amber-200">
                  {t.count} bài • 20tr
                </span>
              </div>
              <div className="p-2.5 space-y-1">
                <div className="text-xs font-black text-white truncate group-hover:text-amber-200 transition">
                  {t.nameVi}
                </div>
                <div className="text-[10.5px] text-cyan-300 truncate">{t.nameZh}</div>
                <div className="flex items-center justify-between text-[10px] pt-0.5">
                  <span className="text-slate-400">Đã học: {t.completedCount}/{t.count}</span>
                  <span className="text-amber-300 font-black">Mở →</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
