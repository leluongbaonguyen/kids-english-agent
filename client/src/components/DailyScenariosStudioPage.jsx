import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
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
import {
  getAutopilotConfig,
  subscribeAutopilot
} from '../services/systemAutopilotEngine.js';
import { startUniversalSpeechCapture } from '../services/speechCaptureEngine.js';
import LiveTopicDialoguePanel from './LiveTopicDialoguePanel.jsx';

const SMART_RESUME_STORAGE_KEY = 'kids_scenarios_smart_resume_v1';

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

function computeTurnTimestamp(sceneMood = '', step = 1) {
  const mood = String(sceneMood || '').toLowerCase();
  let startMin = 9 * 60 + 15;
  if (/sáng|buổi sáng/.test(mood)) startMin = 8 * 60 + 15;
  else if (/trưa/.test(mood)) startMin = 12 * 60 + 10;
  else if (/mưa|chiều/.test(mood)) startMin = 16 * 60 + 25;
  else if (/cuối tuần/.test(mood)) startMin = 10 * 60 + 5;
  else if (/tối/.test(mood)) startMin = 19 * 60 + 5;
  const total = startMin + Math.max(0, Number(step || 1) - 1);
  const hh = String(Math.floor(total / 60) % 24).padStart(2, '0');
  const mm = String(total % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

function inferTurnToneBadge(zh = '', step = 1) {
  const txt = String(zh || '');
  if (step === 20) return { label: 'Tổng kết ấm áp', icon: '🏆', cls: 'bg-amber-400/20 border-amber-300/50 text-amber-200' };
  if (/骂|差评|发脾气|生气|投诉/.test(txt)) return { label: 'Căng thẳng • Bức xúc', icon: '😤', cls: 'bg-rose-500/20 border-rose-400/50 text-rose-200' };
  if (/发烧|着急|晕倒|燃气|走散|停电|急|糟了/.test(txt)) return { label: 'Khẩn trương • Lo lắng', icon: '😰', cls: 'bg-orange-500/20 border-orange-400/50 text-orange-200' };
  if (/不好意思|对不起|抱歉|麻烦|请问/.test(txt)) return { label: 'Lễ phép • Tinh tế', icon: '🙏', cls: 'bg-cyan-500/20 border-cyan-400/45 text-cyan-200' };
  if (/谢谢|感谢|好消息|恭喜|太好了|开心|祝/.test(txt)) return { label: 'Thân thiện • Ấm áp', icon: '😊', cls: 'bg-emerald-500/20 border-emerald-400/45 text-emerald-200' };
  if (/规定|因为|其实|注意|建议|记住|原理/.test(txt)) return { label: 'Giải thích rõ ràng', icon: '💡', cls: 'bg-indigo-500/20 border-indigo-400/45 text-indigo-200' };
  return { label: 'Đang đối thoại trực tiếp', icon: '💬', cls: 'bg-white/10 border-white/20 text-slate-200' };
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

  // Active 20-Page Story Player + Live Machine Dialogue state
  const [autopilotCfg, setAutopilotCfg] = useState(() => getAutopilotConfig());
  const [liveThemeId, setLiveThemeId] = useState('cafe_boba');
  const [liveReturnMode, setLiveReturnMode] = useState('themes');
  const [smartResumeItem, setSmartResumeItem] = useState(() => {
    try {
      const raw = localStorage.getItem(SMART_RESUME_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [autoAdvancePaused, setAutoAdvancePaused] = useState(false);
  const [autoAdvancePending, setAutoAdvancePending] = useState(false);

  const [activeScenario, setActiveScenario] = useState(null);
  const [loadingScenario, setLoadingScenario] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [selectedChoices, setSelectedChoices] = useState({});
  const [showPinyin, setShowPinyin] = useState(true);
  const [showTranslation, setShowTranslation] = useState(true);
  const [showDictDrawer, setShowDictDrawer] = useState(false);
  const [showPageDrawer, setShowPageDrawer] = useState(false);
  const [showFullHistory, setShowFullHistory] = useState(false);
  const [isChangingReply, setIsChangingReply] = useState(false);
  const [isPlayingThread, setIsPlayingThread] = useState(false);
  const [autoAudio, setAutoAudio] = useState(() => {
    const cfg = getAutopilotConfig();
    return Boolean(cfg.masterEnabled && cfg.autoSpeak);
  });
  const [showGrammarBox, setShowGrammarBox] = useState(false);
  const [showVisualExample, setShowVisualExample] = useState(true);
  const [focusedSpeaker, setFocusedSpeaker] = useState(null);
  const [speedIdx, setSpeedIdx] = useState(1);
  const [brokenImages, setBrokenImages] = useState({});
  const playThreadAbortRef = useRef(false);
  const autoAdvanceTimerRef = useRef(null);

  // Right Dictionary Drawer state
  const [selectedToken, setSelectedToken] = useState(null);
  const [dictSearchInput, setDictSearchInput] = useState('');
  const [dictSearchResult, setDictSearchResult] = useState(null);
  const [savedWordsMap, setSavedWordsMap] = useState({});

  // Shadowing / Universal Whisper + VAD Voice Scoring state
  const [isRecording, setIsRecording] = useState(false);
  const [isScoringSpeech, setIsScoringSpeech] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [micInterim, setMicInterim] = useState('');
  const [micErrorMsg, setMicErrorMsg] = useState('');
  const [spokenResult, setSpokenResult] = useState(null);
  const speechSessionRef = useRef(null);

  // Scrollable Dialogue Thread Viewport & Up/Down Slider state
  const threadScrollRef = useRef(null);
  const threadBottomRef = useRef(null);
  const [threadScrollPct, setThreadScrollPct] = useState(100);
  const [threadCanScroll, setThreadCanScroll] = useState(false);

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

  const stopThreadPlayback = useCallback(() => {
    playThreadAbortRef.current = true;
    setIsPlayingThread(false);
    stopSpeaking();
  }, []);

  useEffect(() => {
    return subscribeAutopilot((cfg) => {
      setAutopilotCfg(cfg);
      setAutoAudio(Boolean(cfg.masterEnabled && cfg.autoSpeak));
    });
  }, []);

  const clearAutoAdvanceTimer = useCallback(() => {
    if (autoAdvanceTimerRef.current) {
      clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
    setAutoAdvancePending(false);
  }, []);

  const syncThreadScrollMetrics = useCallback(() => {
    const el = threadScrollRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollHeight - el.clientHeight);
    setThreadCanScroll(maxScroll > 12);
    if (maxScroll <= 12) {
      setThreadScrollPct(100);
    } else {
      setThreadScrollPct(Math.max(0, Math.min(100, Math.round((el.scrollTop / maxScroll) * 100))));
    }
  }, []);

  const scrollThreadToPct = useCallback((pct) => {
    const el = threadScrollRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollHeight - el.clientHeight);
    const clamped = Math.max(0, Math.min(100, Number(pct) || 0));
    el.scrollTo({ top: (clamped / 100) * maxScroll, behavior: 'auto' });
    setThreadScrollPct(clamped);
  }, []);

  const scrollThreadByDelta = useCallback((deltaPx) => {
    const el = threadScrollRef.current;
    if (!el) return;
    el.scrollBy({ top: deltaPx, behavior: 'smooth' });
  }, []);

  const stopSpeechSession = useCallback(() => {
    try {
      speechSessionRef.current?.cancel();
    } catch {}
    speechSessionRef.current = null;
    setIsRecording(false);
    setIsScoringSpeech(false);
    setMicLevel(0);
    setMicInterim('');
  }, []);

  const handleOpenLiveDialogue = useCallback((themeId = 'cafe_boba', returnTo = 'themes') => {
    clearAutoAdvanceTimer();
    stopThreadPlayback();
    stopSpeechSession();
    setLiveThemeId(themeId || 'cafe_boba');
    setLiveReturnMode(returnTo);
    setShowDictDrawer(false);
    setViewMode('live_ai');
    scrollToTop(true);
  }, [clearAutoAdvanceTimer, stopThreadPlayback, stopSpeechSession]);

  useEffect(() => {
    return () => {
      playThreadAbortRef.current = true;
      if (autoAdvanceTimerRef.current) clearTimeout(autoAdvanceTimerRef.current);
      stopSpeaking();
      try {
        speechSessionRef.current?.cancel();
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
      const startPage = Math.max(
        0,
        Math.min((res.scenario.turns?.length || 1) - 1, Number(res.scenario.lastStep || 0) > 0 && Number(res.scenario.lastStep) < (res.scenario.turns?.length || 20) ? Number(res.scenario.lastStep) : 0)
      );
      setStepIdx(startPage);
      setSelectedChoices({});
      setFocusedSpeaker(null);
      setShowPageDrawer(false);
      setShowFullHistory(false);
      setIsChangingReply(false);
      setAutoAdvancePaused(false);
      clearAutoAdvanceTimer();
      stopThreadPlayback();
      setViewMode('player');
      scrollToTop(true);

      if (autopilotCfg.masterEnabled && autopilotCfg.autoSmartResume) {
        const snap = {
          id: res.scenario.id,
          seq: res.scenario.seq,
          themeId: res.scenario.themeId,
          titleZh: res.scenario.titleZh,
          titleVi: res.scenario.titleVi,
          stepIdx: startPage
        };
        setSmartResumeItem(snap);
        try {
          localStorage.setItem(SMART_RESUME_STORAGE_KEY, JSON.stringify(snap));
        } catch {}
      }

      const nextSaved = {};
      (res.savedWords || []).forEach((w) => {
        if (w?.zh) nextSaved[w.zh] = true;
      });
      setSavedWordsMap(nextSaved);
      const t0Tokens = res.scenario.turns?.[startPage]?.tokens || [];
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
    clearAutoAdvanceTimer();
    stopThreadPlayback();
    stopSpeechSession();
    setStepIdx(bounded);
    setSpokenResult(null);
    setMicErrorMsg('');
    setDictSearchResult(null);
    setIsChangingReply(false);
    setAutoAdvancePaused(false);
    const nextTokens = activeScenario.turns[bounded]?.tokens || [];
    setSelectedToken(pickBestDefaultToken(nextTokens));
    if (autopilotCfg.masterEnabled && autopilotCfg.autoSmartResume) {
      const snap = {
        id: activeScenario.id,
        seq: activeScenario.seq,
        themeId: activeScenario.themeId,
        titleZh: activeScenario.titleZh,
        titleVi: activeScenario.titleVi,
        stepIdx: bounded
      };
      setSmartResumeItem(snap);
      try {
        localStorage.setItem(SMART_RESUME_STORAGE_KEY, JSON.stringify(snap));
      } catch {}
    }
  }, [activeScenario, clearAutoAdvanceTimer, stopThreadPlayback, stopSpeechSession, autopilotCfg.masterEnabled, autopilotCfg.autoSmartResume]);

  // Auto-scroll conversation viewport smoothly to newest live bubble whenever page/reply updates
  useEffect(() => {
    if (viewMode !== 'player' || !activeScenario) return undefined;
    const t = setTimeout(() => {
      const el = threadScrollRef.current;
      if (el) {
        el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
        syncThreadScrollMetrics();
      }
    }, 80);
    return () => clearTimeout(t);
  }, [viewMode, activeScenario?.id, stepIdx, selectedChoices, showFullHistory, syncThreadScrollMetrics]);

  const handlePlayConversationThread = useCallback(async (lines = []) => {
    if (isPlayingThread) {
      stopThreadPlayback();
      return;
    }
    const cleanLines = (Array.isArray(lines) ? lines : []).filter((s) => String(s || '').trim());
    if (cleanLines.length === 0) return;
    playThreadAbortRef.current = false;
    setIsPlayingThread(true);
    try {
      for (const line of cleanLines) {
        if (playThreadAbortRef.current) break;
        await speakChineseWord(String(line), '', { bilingual: false, slow: speedIdx === 0 });
        if (playThreadAbortRef.current) break;
        await new Promise((r) => setTimeout(r, 320));
      }
    } finally {
      if (!playThreadAbortRef.current) {
        setIsPlayingThread(false);
      }
    }
  }, [isPlayingThread, speedIdx, stopThreadPlayback]);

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
    clearAutoAdvanceTimer();
    setSelectedChoices((prev) => ({ ...prev, [stepIdx]: choice.key }));
    setIsChangingReply(false);
    setAutoAdvancePaused(false);
    speakZh(choice.zh);

    if (choice.isBest || choice.isAcceptable) {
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
      } else if (autopilotCfg.masterEnabled && autopilotCfg.autoAdvance && !showDictDrawer) {
        setAutoAdvancePending(true);
        const delayMs = choice.isBest ? (autopilotCfg.scenarioAdvanceMs || 2800) : 3600;
        autoAdvanceTimerRef.current = setTimeout(() => {
          setAutoAdvancePending(false);
          goToPage(stepIdx + 1);
        }, delayMs);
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

  const handleVoiceShadowing = async () => {
    // If already recording, stop & immediately submit audio to AI Whisper scorer!
    if (isRecording && speechSessionRef.current) {
      speechSessionRef.current.stop();
      return;
    }
    if (isScoringSpeech) return;

    clearAutoAdvanceTimer();
    setAutoAdvancePaused(true);
    setMicErrorMsg('');
    setMicInterim('');
    stopSpeaking();

    const pickedKey = selectedChoices[stepIdx];
    const targetChoice = currentTurn?.choices?.find((c) => c.key === pickedKey);
    const expected = targetChoice?.zh || currentTurn?.zh || '';

    const session = await startUniversalSpeechCapture({
      lang: 'zh-CN',
      expectedText: expected,
      autoStopOnSilence: true,
      silenceStopMs: 1500,
      maxDurationMs: 14000,
      onLevel: (lv) => setMicLevel(lv),
      onInterim: (txt) => setMicInterim(txt),
      onPhase: (ph) => {
        if (ph === 'listening') {
          setIsRecording(true);
          setIsScoringSpeech(false);
        } else if (ph === 'scoring') {
          setIsRecording(false);
          setIsScoringSpeech(true);
        } else {
          setIsRecording(false);
          setIsScoringSpeech(false);
        }
      },
      onError: (errMsg) => {
        setIsRecording(false);
        setIsScoringSpeech(false);
        setMicLevel(0);
        setMicErrorMsg(errMsg);
        addToast?.(`⚠️ ${errMsg}`, 'warning');
      },
      onFinish: (res) => {
        speechSessionRef.current = null;
        setIsRecording(false);
        setIsScoringSpeech(false);
        setMicLevel(0);
        setMicInterim('');

        if (!res || res.noSpeechDetected || !res.transcript) {
          const tip = res?.tipVi || 'Chưa nghe rõ giọng nói. Hãy đưa miệng gần Micro, nói to rõ hơn rồi bấm dừng nhé!';
          setMicErrorMsg(tip);
          addToast?.(`🎙️ ${tip}`, 'info');
          return;
        }

        const safeScore = Number.isFinite(Number(res.score))
          ? Number(res.score)
          : scoreSpokenOverlap(expected, res.transcript);
        setSpokenResult({
          transcript: res.transcript,
          expected,
          score: safeScore,
          grade: res.grade || (safeScore >= 90 ? 'S' : safeScore >= 75 ? 'A' : safeScore >= 55 ? 'B' : 'C'),
          charBreakdown: Array.isArray(res.charBreakdown) ? res.charBreakdown : [],
          praiseVi: res.praiseVi || (safeScore >= 75 ? '🎉 Phát âm rất tốt!' : '👍 Cố lên thêm chút nhé!'),
          tipVi: res.tipVi || '',
          engine: res.engine || 'whisper'
        });

        if (safeScore >= 80) {
          awardLearningStars(3, 'scenario_pronunciation', `Phát âm chuẩn ${safeScore}% (${activeScenario?.code || 'tình huống'})`);
          addToast?.(`🌟 Phát âm chuẩn ${safeScore}/100 (Hạng ${res.grade || 'A'})! +3 ⭐`, 'success');
        } else if (safeScore >= 55) {
          addToast?.(`🎤 Đạt ${safeScore}/100! Xem từng chữ được tô màu bên dưới để luyện chuẩn 100% nhé!`, 'info');
        } else {
          addToast?.(`🎤 Máy nghe: "${res.transcript}" (${safeScore}/100) — bấm Nghe mẫu 0.7× rồi đọc lại nhé!`, 'info');
        }
      }
    });

    if (session) {
      speechSessionRef.current = session;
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
  // LEVEL 4: LIVE HANDS-FREE HUMAN <-> MACHINE TOPIC DIALOGUE STUDIO
  // =========================================================================
  if (viewMode === 'live_ai') {
    return (
      <div className="w-full mx-auto space-y-3 animate-fadeIn">
        <div className={`grid grid-cols-1 ${showDictDrawer && activeDictEntry ? 'lg:grid-cols-12 gap-3.5 items-start' : ''}`}>
          <div className={showDictDrawer && activeDictEntry ? 'lg:col-span-8' : 'w-full'}>
            <LiveTopicDialoguePanel
              themes={themesMeta.themes}
              initialThemeId={liveThemeId}
              scenarioContext={activeScenario}
              onBack={() => {
                setShowDictDrawer(false);
                setViewMode(liveReturnMode === 'player' && activeScenario ? 'player' : liveReturnMode === 'list' ? 'list' : 'themes');
                scrollToTop(true);
              }}
              onSelectTokenForDict={(tk) => {
                setDictSearchResult(null);
                setSelectedToken(tk);
                setShowDictDrawer(true);
              }}
              addToast={addToast}
            />
          </div>

          {showDictDrawer && activeDictEntry && (
            <aside className="lg:col-span-4 rounded-3xl border border-amber-300/35 bg-[#121836]/95 p-4 shadow-2xl space-y-3">
              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <div className="flex items-center gap-2 text-sm font-black text-amber-200">
                  <BookOpen className="w-4 h-4 text-cyan-300" />
                  <span>Từ điển &amp; Nét viết</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowDictDrawer(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-3xl font-black text-white">{activeDictEntry.zh}</span>
                <button
                  type="button"
                  onClick={() => handleToggleSaveWord(activeDictEntry)}
                  className={`px-3 py-1 rounded-xl text-xs font-black flex items-center gap-1 cursor-pointer ${
                    savedWordsMap[activeDictEntry.zh] ? 'bg-emerald-500 text-slate-950' : 'bg-rose-500 text-white'
                  }`}
                >
                  <Heart className="w-3.5 h-3.5 fill-current" />
                  <span>{savedWordsMap[activeDictEntry.zh] ? 'Đã lưu' : 'Lưu từ'}</span>
                </button>
              </div>
              <div className="text-sm font-mono-code font-black text-rose-300">{activeDictEntry.pinyin || '—'}</div>
              <MiniStrokePreviewBox wordZh={activeDictEntry.zh} onOpenFullWriting={handleJumpToFullWriting} />
              <div className="space-y-1">
                {(activeDictEntry.defs?.length ? activeDictEntry.defs : [activeDictEntry.vi || 'Từ giao tiếp đời thường']).map((d, i) => (
                  <div key={i} className="text-xs text-slate-100 flex gap-2">
                    <span className="text-amber-300 font-black">{i + 1}.</span>
                    <span>{d}</span>
                  </div>
                ))}
              </div>
            </aside>
          )}
        </div>
      </div>
    );
  }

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
    const historyStartIdx = showFullHistory ? 0 : Math.max(0, stepIdx - 2);
    const historyTurns = activeScenario.turns.slice(historyStartIdx, stepIdx);
    const hiddenHistoryCount = historyStartIdx;
    const activeTimestamp = computeTurnTimestamp(currentTurn.sceneMood, currentTurn.step || stepIdx + 1);
    const activeTone = inferTurnToneBadge(currentTurn.zh, currentTurn.step || stepIdx + 1);
    const threadAudioLines = [
      ...historyTurns.flatMap((ht, hOffset) => {
        const absIdx = historyStartIdx + hOffset;
        const pickedHistKey = selectedChoices[absIdx];
        const histReply =
          ht.choices?.find((c) => c.key === pickedHistKey) ||
          ht.choices?.find((c) => c.isBest) ||
          null;
        return [ht.zh, histReply?.zh].filter(Boolean);
      }),
      currentTurn.zh,
      pickedChoice?.zh || ''
    ].filter(Boolean);
    const progressPct = Math.round(((stepIdx + 1) / Math.max(1, totalSteps)) * 100);

    return (
      <div
        data-daily-scenarios-player="true"
        data-scenario-live-dialogue="true"
        className={`w-full mx-auto space-y-3 animate-fadeIn ${showDictDrawer ? '' : 'max-w-5xl'}`}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-start">
          {/* MAIN CONVERSATION COLUMN — EXPANDS FULL WIDTH WHEN DICTIONARY IS HIDDEN */}
          <div className={`${showDictDrawer ? 'lg:col-span-8' : 'lg:col-span-12'} space-y-3`}>
            {/* 1. CLEAN SINGLE-ROW MINIMAL TOP BAR (ONLY ESSENTIAL CONTROLS!) */}
            <div className="rounded-2xl border border-white/15 bg-[#101631]/95 px-3 py-2 flex flex-wrap items-center justify-between gap-2 shadow-lg">
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <button
                  type="button"
                  onClick={() => {
                    stopThreadPlayback();
                    setViewMode('list');
                    scrollToTop(true);
                  }}
                  className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/15 text-slate-200 hover:text-white cursor-pointer shrink-0 transition"
                  title="Quay lại danh sách bài tình huống"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h1 className="text-sm sm:text-base font-black text-white truncate">
                      {activeScenario.titleZh}
                    </h1>
                    <span className="px-2 py-0.5 rounded-lg bg-cyan-500/15 border border-cyan-400/35 text-cyan-200 text-[10px] font-black shrink-0">
                      HSK {activeScenario.hskLevel}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">{activeScenario.titleVi}</div>
                </div>
              </div>

              {/* Clean Compact Control Cluster */}
              <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                <button
                  type="button"
                  data-player-switch-live-ai="true"
                  onClick={() => handleOpenLiveDialogue(activeScenario.themeId, 'player')}
                  className="px-2.5 h-8 rounded-xl border border-emerald-300/65 bg-gradient-to-r from-emerald-500/25 to-cyan-500/25 hover:brightness-110 text-emerald-100 text-[11px] font-black cursor-pointer transition inline-flex items-center gap-1 shadow"
                  title="Chuyển sang đối thoại trực tiếp tự do với máy theo đúng chủ đề này (Rảnh tay)"
                >
                  <Mic className="w-3.5 h-3.5 text-emerald-300" />
                  <span>Nói với Máy</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowPageDrawer((v) => !v)}
                  className={`px-2.5 h-8 rounded-xl border text-[11px] font-black cursor-pointer transition inline-flex items-center gap-1 ${
                    showPageDrawer
                      ? 'bg-amber-400 text-slate-950 border-amber-300 shadow'
                      : 'bg-slate-900 text-amber-200 border-amber-300/35 hover:border-amber-300'
                  }`}
                  title="Mở/ẩn mục lục 20 trang & 4 Hồi"
                >
                  <span>📑</span>
                  <span className="font-mono-code">{stepIdx + 1}/{totalSteps}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowPinyin((v) => !v)}
                  className={`w-8 h-8 rounded-xl border text-xs font-black cursor-pointer transition ${
                    showPinyin
                      ? 'bg-amber-400 text-slate-950 border-amber-300'
                      : 'bg-slate-900 text-slate-400 border-white/15'
                  }`}
                  title="Bật/tắt Pinyin"
                >
                  拼
                </button>
                <button
                  type="button"
                  onClick={() => setShowTranslation((v) => !v)}
                  className={`w-8 h-8 rounded-xl border text-xs font-black cursor-pointer transition ${
                    showTranslation
                      ? 'bg-emerald-400 text-slate-950 border-emerald-300'
                      : 'bg-slate-900 text-slate-400 border-white/15'
                  }`}
                  title="Bật/tắt dịch tiếng Việt & Anh"
                >
                  译
                </button>
                <button
                  type="button"
                  onClick={() => setShowGrammarBox((v) => !v)}
                  className={`px-2.5 h-8 rounded-xl border text-[11px] font-black cursor-pointer transition ${
                    showGrammarBox
                      ? 'bg-indigo-500 text-white border-indigo-300'
                      : 'bg-slate-900 text-slate-300 border-white/15 hover:text-white'
                  }`}
                  title="Bật/ẩn phân tích Ngữ pháp & Văn hóa"
                >
                  📐
                </button>
                <button
                  type="button"
                  onClick={() => setShowVisualExample((v) => !v)}
                  className={`px-2.5 h-8 rounded-xl border text-[11px] font-black cursor-pointer transition ${
                    showVisualExample
                      ? 'bg-emerald-500 text-slate-950 border-emerald-300'
                      : 'bg-slate-900 text-slate-300 border-white/15 hover:text-white'
                  }`}
                  title="Bật/ẩn Hình ảnh Ví dụ minh họa"
                >
                  🖼️
                </button>
                <button
                  type="button"
                  onClick={() => setShowDictDrawer((v) => !v)}
                  className={`w-8 h-8 rounded-xl border flex items-center justify-center cursor-pointer transition ${
                    showDictDrawer
                      ? 'bg-cyan-400 text-slate-950 border-cyan-300'
                      : 'bg-slate-900 text-slate-300 border-white/15 hover:text-white'
                  }`}
                  title="Mở/ẩn Từ điển & Nét viết (hoặc bấm trực tiếp vào bất kỳ chữ Hán nào)"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setAutoAudio((v) => !v)}
                  className={`w-8 h-8 rounded-xl border flex items-center justify-center cursor-pointer transition ${
                    autoAudio
                      ? 'bg-pink-400 text-slate-950 border-pink-300'
                      : 'bg-slate-900 text-slate-400 border-white/15 hover:text-white'
                  }`}
                  title="Tự động đọc khi sang lượt mới"
                >
                  {autoAudio ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {/* 2. SLEEK COLLAPSIBLE 20-PAGE DRAWER (HIDDEN BY DEFAULT FOR ZERO CLUTTER — 1 THIN PROGRESS BAR WHEN COLLAPSED!) */}
            <div data-scenario-20page-nav="true" className="space-y-2">
              {!showPageDrawer ? (
                <div className="flex items-center gap-2.5 px-1">
                  <div className="flex-1 h-1.5 rounded-full bg-slate-800/90 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${activeChar.theme.bar}`}
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowPageDrawer(true)}
                    className="text-[10.5px] font-black text-slate-400 hover:text-amber-200 cursor-pointer shrink-0 transition"
                  >
                    Hồi {currentAct}/4 • Trang {stepIdx + 1}/{totalSteps} ▾
                  </button>
                </div>
              ) : (
                <div className="rounded-2xl border border-white/12 bg-[#111630]/95 p-3 space-y-2.5 shadow-xl animate-fadeIn">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-black text-amber-200">
                      📑 Mục lục 4 Hồi × 20 trang (màu gạch đáy = nhân vật đang nói)
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowPageDrawer(false)}
                      className="text-[10.5px] font-black text-slate-400 hover:text-white cursor-pointer"
                    >
                      Thu gọn ▴
                    </button>
                  </div>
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
                </div>
              )}
            </div>

            {/* EXPANDABLE SUPER-DETAILED CHARACTER INSPECTOR (ONLY OPENS WHEN USER TAPS A CHARACTER AVATAR/BORDER) */}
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

            {/* 3. ULTRA-REALISTIC LIVE CONVERSATION STAGE (AMBIENT SCENE + CONTINUOUS HUMAN THREAD) */}
            <div
              data-scenario-conversation-thread="true"
              className={`rounded-3xl bg-[#0a0f24] overflow-hidden transition-all duration-300 ${activeChar.theme.stageBorder}`}
            >
              {/* Sleek Ambient Scene Banner with Compact Cast Avatars (ZERO Clutter!) */}
              <div className="relative h-[122px] sm:h-[138px] flex flex-col justify-between">
                <div className="absolute inset-0">
                  {!imgBroken && activeSceneImg ? (
                    <img
                      src={activeSceneImg}
                      alt={activeScenario.titleVi}
                      onError={() => setBrokenImages((prev) => ({ ...prev, [imgKey]: true }))}
                      className="w-full h-full object-cover opacity-70"
                    />
                  ) : (
                    <FallbackSceneBackdrop themeId={activeScenario.themeId} titleZh={activeScenario.titleZh} />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0a0f24] via-[#0a0f24]/50 to-[#090d1f]/65" />
                </div>

                {/* Top Ambient Row: Live Status + Scene Time (Left) | Quick Audio Sequence & Flip (Right) */}
                <div className="relative z-10 px-4 pt-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-950/85 border border-white/15 text-[11px] font-bold text-slate-100 shadow">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                    <span className="font-mono-code text-cyan-200 font-black">{activeTimestamp}</span>
                    {currentTurn.sceneMood && (
                      <>
                        <span className="text-slate-500">·</span>
                        <span className="text-slate-200 truncate">{currentTurn.sceneMood}</span>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handlePlayConversationThread(threadAudioLines)}
                      className={`px-2.5 py-1 rounded-full border text-[11px] font-black inline-flex items-center gap-1.5 cursor-pointer shadow transition ${
                        isPlayingThread
                          ? 'bg-rose-500 border-rose-300 text-white animate-pulse'
                          : 'bg-slate-950/85 hover:bg-cyan-400 hover:text-slate-950 border-cyan-400/45 text-cyan-200'
                      }`}
                      title="Nghe nối tiếp toàn bộ đoạn hội thoại đang hiển thị như ngoài đời thật"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>{isPlayingThread ? 'Dừng phát' : 'Nghe cả đoạn'}</span>
                    </button>
                    <button
                      type="button"
                      disabled={stepIdx === 0}
                      onClick={() => goToPage(stepIdx - 1)}
                      className="w-7 h-7 rounded-full bg-slate-950/85 hover:bg-amber-400 hover:text-slate-950 border border-white/20 text-white flex items-center justify-center cursor-pointer disabled:opacity-30 transition"
                      aria-label="Trang trước"
                      title="Lượt trước (Phím ←)"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={stepIdx >= totalSteps - 1}
                      onClick={() => goToPage(stepIdx + 1)}
                      className="w-7 h-7 rounded-full bg-slate-950/85 hover:bg-amber-400 hover:text-slate-950 border border-white/20 text-white flex items-center justify-center cursor-pointer disabled:opacity-30 transition"
                      aria-label="Trang tiếp theo"
                      title="Lượt tiếp theo (Phím →)"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Bottom Ambient Row: Scene Title (Left) | Compact Interactive Cast Avatars (Right) */}
                <div className="relative z-10 px-4 pb-3 flex flex-wrap items-end justify-between gap-2.5">
                  <div className="min-w-0 flex-1">
                    <div className="text-[10px] font-black uppercase tracking-wider text-amber-300/90">
                      📍 Bối cảnh hiện tại • Lượt {stepIdx + 1}/{totalSteps}
                    </div>
                    <div className="text-xs sm:text-sm font-black text-white truncate drop-shadow">
                      {currentTurn.sceneTitle || activeScenario.settingVi}
                    </div>
                  </div>

                  {/* Compact Clickable Cast Avatar Pills (ZERO vertical bloat!) */}
                  {castRoster.length > 0 && (
                    <div
                      data-scenario-character-cast="true"
                      className="flex items-center gap-1.5 flex-wrap shrink-0"
                    >
                      {castRoster.map((c) => {
                        const isSpeakingNow = c.name === activeChar.name;
                        const isFocused = focusedSpeaker === c.name;
                        return (
                          <button
                            key={c.name}
                            type="button"
                            onClick={() => handleToggleCharacterFocus(c.name)}
                            className={`pl-1 pr-2.5 py-1 rounded-full transition cursor-pointer flex items-center gap-1.5 ${
                              isSpeakingNow || isFocused
                                ? c.theme.castCardActive
                                : 'border-2 border-white/20 bg-slate-950/80 hover:border-white/50'
                            }`}
                            title={`Nhấn xem hồ sơ chi tiết ${c.name} (${c.role}) • ${c.pageIndices.length}/20 lượt`}
                          >
                            <span
                              className={`relative w-6 h-6 rounded-full flex items-center justify-center text-xs ${c.theme.avatarRing}`}
                            >
                              {c.emoji}
                              {isSpeakingNow && (
                                <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-white ring-1 ring-slate-950 animate-pulse" />
                              )}
                            </span>
                            <span className="text-[11px] font-black text-white">{c.name}</span>
                            <span className={`text-[9.5px] font-bold hidden sm:inline ${c.theme.textAccent}`}>
                              {c.role}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* INTERACTIVE UP/DOWN SCROLLBAR & SLIDER RAIL (SO HISTORY NEVER PUSHES LIVE TURN OFF-SCREEN!) */}
              <div
                data-dialogue-vertical-slider="true"
                className="px-3.5 py-2 border-t border-white/10 bg-[#0d142e]/95 flex items-center justify-between gap-2.5 text-[11px]"
              >
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    data-scroll-up-btn="true"
                    onClick={() => scrollThreadByDelta(-220)}
                    className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-cyan-400 hover:text-slate-950 border border-cyan-400/35 text-cyan-200 font-black inline-flex items-center gap-1 cursor-pointer transition"
                    title="Cuộn lên xem các lượt hội thoại trước"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                    <span>Lên</span>
                  </button>
                  <button
                    type="button"
                    data-scroll-down-btn="true"
                    onClick={() => scrollThreadByDelta(220)}
                    className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-emerald-400 hover:text-slate-950 border border-emerald-400/35 text-emerald-200 font-black inline-flex items-center gap-1 cursor-pointer transition"
                    title="Cuộn xuống câu thoại mới nhất"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                    <span>Xuống</span>
                  </button>
                </div>

                <div className="flex items-center gap-2 flex-1 min-w-[120px] max-w-md">
                  <span className="text-[10px] font-bold text-slate-400 hidden sm:inline shrink-0">Thanh trượt hội thoại:</span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={threadScrollPct}
                    onChange={(e) => scrollThreadToPct(Number(e.target.value))}
                    aria-label="Thanh trượt lên xuống khung hội thoại"
                    className="dialogue-scroll-slider flex-1 w-full"
                  />
                  <span className="font-mono-code text-[10px] font-black text-cyan-200 w-8 text-right shrink-0">
                    {threadScrollPct}%
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => scrollThreadToPct(100)}
                  className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-400 hover:text-slate-950 border border-emerald-400/40 text-emerald-200 text-[10.5px] font-black cursor-pointer shrink-0 transition"
                  title="Nhảy ngay xuống lượt đối thoại hiện tại"
                >
                  ↓ Lượt hiện tại
                </button>
              </div>

              {/* CONTINUOUS REALISTIC CONVERSATION STREAM (SCROLLABLE VIEWPORT + DOCKED REPLY COMPOSER) */}
              {(() => {
                const isActiveRightSide = activeChar.slotIndex % 2 === 1;
                return (
                  <div className="border-t border-white/10 bg-gradient-to-b from-[#0a0f24] to-[#0c1229]">
                    {/* SCROLLABLE CONVERSATION HISTORY + ACTIVE SPEAKER + YOUR REPLY */}
                    <div
                      ref={threadScrollRef}
                      onScroll={syncThreadScrollMetrics}
                      data-scenario-scroll-viewport="true"
                      className="p-4 sm:p-5 space-y-4 max-h-[44vh] sm:max-h-[48vh] min-h-[240px] overflow-y-auto dialogue-vertical-scrollbar"
                    >
                    {/* A. PREVIOUS REAL EXCHANGES IN THE SAME CONVERSATION (FULL HUMAN CHAT CONTINUITY!) */}
                    <div data-scenario-story-bridge="true" className="space-y-3">
                      {hiddenHistoryCount > 0 && (
                        <div className="flex justify-center">
                          <button
                            type="button"
                            onClick={() => setShowFullHistory(true)}
                            className="px-3.5 py-1 rounded-full bg-slate-900/90 hover:bg-slate-800 border border-white/15 text-[11px] font-black text-cyan-200 cursor-pointer transition"
                          >
                            📜 Xem thêm {hiddenHistoryCount} lượt hội thoại trước đó (từ Trang 1)
                          </button>
                        </div>
                      )}
                      {showFullHistory && stepIdx > 2 && (
                        <div className="flex justify-center">
                          <button
                            type="button"
                            onClick={() => setShowFullHistory(false)}
                            className="px-3 py-1 rounded-full bg-slate-900/90 hover:bg-slate-800 border border-white/15 text-[10.5px] font-bold text-slate-300 cursor-pointer transition"
                          >
                            ▴ Thu gọn bớt lịch sử cũ (chỉ hiện 2 lượt gần nhất)
                          </button>
                        </div>
                      )}

                      {historyTurns.length > 0 ? (
                        <div className="space-y-3 opacity-90">
                          {historyTurns.map((ht, hOffset) => {
                            const absIdx = historyStartIdx + hOffset;
                            const hChar = castByName[ht.speaker] || activeChar;
                            const isHistRight = hChar.slotIndex % 2 === 1;
                            const hTime = computeTurnTimestamp(ht.sceneMood, ht.step || absIdx + 1);
                            const pickedHistKey = selectedChoices[absIdx];
                            const histReply =
                              ht.choices?.find((c) => c.key === pickedHistKey) ||
                              ht.choices?.find((c) => c.isBest) ||
                              null;
                            const wasUserPicked = Boolean(pickedHistKey);

                            return (
                              <div key={ht.step || absIdx} className="space-y-2.5">
                                {/* Past Speaker Bubble */}
                                <div
                                  className={`flex items-start gap-2.5 ${
                                    isHistRight ? 'flex-row-reverse' : 'flex-row'
                                  }`}
                                >
                                  <button
                                    type="button"
                                    onClick={() => handleToggleCharacterFocus(hChar.name)}
                                    className={`w-9 h-9 rounded-full shrink-0 flex items-center justify-center text-base cursor-pointer transition hover:scale-105 ${hChar.theme.avatarRing}`}
                                    title={`Xem hồ sơ ${hChar.name}`}
                                  >
                                    {hChar.emoji}
                                  </button>
                                  <div
                                    className={`flex-1 min-w-0 max-w-[88%] px-3.5 py-2.5 space-y-1 border bg-slate-900/75 ${
                                      isHistRight
                                        ? 'rounded-2xl rounded-tr-sm border-r-4'
                                        : 'rounded-2xl rounded-tl-sm border-l-4'
                                    } ${hChar.theme.castCardIdle}`}
                                  >
                                    <div className="flex items-center justify-between gap-2 text-[10.5px]">
                                      <div className="flex items-center gap-1.5 flex-wrap">
                                        <strong className={hChar.theme.textAccent}>{hChar.name}</strong>
                                        <span className="text-slate-400">({ht.speakerRole})</span>
                                        <span className="font-mono-code text-slate-500">{hTime}</span>
                                        <button
                                          type="button"
                                          onClick={() => goToPage(absIdx)}
                                          className="text-cyan-300/90 hover:text-cyan-200 font-bold underline decoration-dotted cursor-pointer"
                                        >
                                          Trang {absIdx + 1}
                                        </button>
                                      </div>
                                      <button
                                        type="button"
                                        onClick={() => speakZh(ht.zh)}
                                        className="p-1 rounded-lg bg-white/5 hover:bg-cyan-400 hover:text-slate-950 text-cyan-200 cursor-pointer transition"
                                        title="Nghe lại câu này"
                                      >
                                        <Volume2 className="w-3 h-3" />
                                      </button>
                                    </div>
                                    <div className="text-sm font-black text-white/95 leading-snug">{ht.zh}</div>
                                    {showTranslation && (
                                      <div className="text-xs text-slate-300 leading-snug">{ht.vi}</div>
                                    )}
                                  </div>
                                </div>

                                {/* Past Opposite-Side Reply Bubble (Continuous Natural Back-and-Forth!) */}
                                {histReply && (
                                  <div
                                    className={`flex items-start gap-2.5 ${
                                      isHistRight ? 'flex-row' : 'flex-row-reverse'
                                    }`}
                                  >
                                    <div className="w-8 h-8 rounded-full shrink-0 bg-cyan-500/20 border border-cyan-400/50 flex items-center justify-center text-sm">
                                      🧑
                                    </div>
                                    <div
                                      className={`flex-1 min-w-0 max-w-[85%] px-3.5 py-2 space-y-0.5 bg-cyan-950/35 border border-cyan-400/30 ${
                                        isHistRight ? 'rounded-2xl rounded-tl-sm' : 'rounded-2xl rounded-tr-sm'
                                      }`}
                                    >
                                      <div className="flex items-center justify-between gap-2 text-[10px]">
                                        <span className="font-black text-cyan-200">
                                          {wasUserPicked ? 'Bạn đã đáp ✓✓' : 'Lời đáp nối mạch kịch bản'} •{' '}
                                          <span className="font-mono-code text-slate-400">{hTime}</span>
                                        </span>
                                        <button
                                          type="button"
                                          onClick={() => speakZh(histReply.zh)}
                                          className="p-1 rounded-lg bg-white/5 hover:bg-cyan-400 hover:text-slate-950 text-cyan-200 cursor-pointer transition"
                                          title="Nghe lại câu đáp"
                                        >
                                          <Volume2 className="w-3 h-3" />
                                        </button>
                                      </div>
                                      <div className="text-xs sm:text-sm font-bold text-slate-100 leading-snug">
                                        {histReply.zh}
                                      </div>
                                      {showTranslation && (
                                        <div className="text-[11px] text-slate-400 leading-snug">
                                          {histReply.vi}
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="flex items-center justify-center gap-2 text-[11px] text-slate-300">
                          <span className="h-px flex-1 bg-white/10" />
                          <span className="px-3 py-1 rounded-full bg-slate-900/90 border border-amber-300/30 font-bold text-amber-200">
                            🎬 Mở màn cuộc trò chuyện • {activeTimestamp}
                          </span>
                          <span className="h-px flex-1 bg-white/10" />
                        </div>
                      )}

                      {historyTurns.length > 0 && (
                        <div className="flex items-center justify-center gap-2 text-[10.5px] font-black text-slate-400 pt-1">
                          <span className="h-px flex-1 bg-white/10" />
                          <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-slate-900 border border-white/15">
                            <span className={`w-2 h-2 rounded-full animate-pulse ${activeChar.theme.dot}`} />
                            <span className="font-mono-code text-cyan-200">{activeTimestamp}</span>
                            <span>•</span>
                            <span className={activeChar.theme.textAccent}>{activeChar.name}</span>
                            <span>tiếp lời</span>
                          </span>
                          <span className="h-px flex-1 bg-white/10" />
                        </div>
                      )}
                    </div>

                    {/* B. CURRENT LIVE SPEAKER BUBBLE (CRISP, ULTRA-DETAILED, HUMAN-TO-HUMAN!) */}
                    <div
                      className={`flex items-start gap-3 sm:gap-3.5 ${
                        isActiveRightSide ? 'flex-row-reverse' : 'flex-row'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleToggleCharacterFocus(activeChar.name)}
                        className="group flex flex-col items-center gap-1 shrink-0 w-14 sm:w-16 cursor-pointer pt-0.5"
                        title={`Nhấn vào nhân vật ${activeChar.name} để xem hồ sơ chi tiết`}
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
                      </button>

                      <div
                        data-scenario-dialogue-box="true"
                        data-speaker-slot={activeChar.theme.slotCode}
                        className={`relative flex-1 min-w-0 max-w-[92%] p-4 sm:p-5 space-y-3 transition-all duration-300 ${
                          isActiveRightSide ? 'rounded-2xl rounded-tr-sm' : 'rounded-2xl rounded-tl-sm'
                        } ${activeChar.theme.dialogueBox}`}
                      >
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
                            <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black border ${activeTone.cls}`}>
                              {activeTone.icon} {activeTone.label}
                            </span>
                            {partnerChar && (
                              <span className="text-[10.5px] text-slate-400 hidden sm:inline-flex items-center gap-1">
                                <span>→</span>
                                <strong className={partnerChar.theme.textAccent}>{partnerChar.name}</strong>
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => speakZh(currentTurn.zh)}
                              className="px-2.5 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-400 hover:text-slate-950 border border-cyan-400/45 text-cyan-200 text-xs font-black inline-flex items-center gap-1 cursor-pointer transition"
                              title="Nghe giọng nhân vật nói câu này"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                              <span>Nghe</span>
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

                        {/* Clickable Word-Segmented Ruby Dialogue Line (Tap any Hanzi to open Dictionary & Strokes!) */}
                        <div
                          data-scenario-dialogue-tokens="true"
                          className="flex flex-wrap items-end gap-x-1 gap-y-2.5 leading-none py-1"
                        >
                          {(currentTurn.tokens || []).map((tk, idx) => {
                            const isHanzi = /[\u4e00-\u9fff]/.test(tk.zh);
                            const isSelected = activeDictEntry?.zh === tk.zh && showDictDrawer;
                            if (!isHanzi) {
                              return (
                                <span key={`${tk.zh}_${idx}`} className="text-2xl sm:text-[26px] font-black text-slate-300 pb-0.5">
                                  {tk.zh}
                                </span>
                              );
                            }
                            return (
                              <button
                                key={`${tk.zh}_${idx}`}
                                type="button"
                                onClick={() => {
                                  clearAutoAdvanceTimer();
                                  setAutoAdvancePaused(true);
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
                                title={`Bấm tra từ "${tk.zh}" (${tk.pinyin || ''}) & xem nét viết`}
                              >
                                {showPinyin && (
                                  <span className="text-[11px] font-mono-code font-bold text-rose-300 mb-0.5">
                                    {tk.pinyin || '\u00A0'}
                                  </span>
                                )}
                                <span className="text-2xl sm:text-[26px] font-black tracking-wide">{tk.zh}</span>
                              </button>
                            );
                          })}
                        </div>

                        {showTranslation && (
                          <div className="pt-2.5 border-t border-white/10 space-y-1">
                            <div className="text-sm sm:text-base font-bold text-emerald-200 leading-relaxed">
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

                    {/* C. YOUR LIVE OPPOSITE-SIDE REPLY BUBBLE (APPEARS IMMEDIATELY WHEN YOU RESPOND!) */}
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
                          <span className="text-[10.5px] font-black text-cyan-200">Bạn</span>
                        </div>

                        <div
                          className={`flex-1 min-w-0 max-w-[92%] p-4 sm:p-4.5 space-y-2.5 border-2 shadow-xl ${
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
                                🧑 Bạn đáp lại ✓✓
                              </span>
                              <span className="font-mono-code text-[10px] text-slate-300">{activeTimestamp}</span>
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
                                  : '⚠️ Chưa tự nhiên'}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => speakZh(pickedChoice.zh)}
                                className="px-2.5 py-1 rounded-xl bg-white/10 hover:bg-white/20 text-white text-[11px] font-black inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Volume2 className="w-3.5 h-3.5" />
                                <span>Nghe</span>
                              </button>
                              <button
                                type="button"
                                onClick={handleVoiceShadowing}
                                className={`px-2.5 py-1 rounded-xl text-[11px] font-black inline-flex items-center gap-1 cursor-pointer transition ${
                                  isRecording
                                    ? 'bg-rose-500 text-white animate-pulse'
                                    : 'bg-pink-500/25 hover:bg-pink-500 text-pink-100 hover:text-white border border-pink-400/45'
                                }`}
                              >
                                {isRecording ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                                <span>{isRecording ? 'Dừng' : 'Nói nhại'}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setIsChangingReply((v) => !v)}
                                className="px-2 py-1 rounded-xl bg-slate-900/85 hover:bg-slate-800 border border-white/15 text-[10.5px] font-bold text-slate-300 cursor-pointer"
                              >
                                {isChangingReply ? 'Ẩn lựa chọn' : '🔄 Đổi câu đáp'}
                              </button>
                            </div>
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
                            <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                              {autoAdvancePending && !autoAdvancePaused && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    clearAutoAdvanceTimer();
                                    setAutoAdvancePaused(true);
                                  }}
                                  className="px-3 py-2 rounded-xl bg-amber-400/20 hover:bg-amber-400/35 border border-amber-300/60 text-amber-200 text-[11px] font-black cursor-pointer animate-pulse"
                                >
                                  ⚡ Tự chuyển trang… (Dừng)
                                </button>
                              )}
                              {stepIdx < totalSteps - 1 ? (
                                <button
                                  type="button"
                                  onClick={() => goToPage(stepIdx + 1)}
                                  className="px-4 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-xs font-black shrink-0 cursor-pointer shadow-lg"
                                >
                                  Tiếp tục hội thoại ({stepIdx + 2}/{totalSteps}) →
                                </button>
                              ) : activeScenario.nextId ? (
                                <button
                                  type="button"
                                  onClick={() => openScenario(activeScenario.nextId)}
                                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-pink-500 text-slate-950 text-xs font-black shrink-0 cursor-pointer shadow-lg"
                                >
                                  Sang tình huống tiếp theo →
                                </button>
                              ) : null}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                    <div ref={threadBottomRef} />
                    </div>

                    {/* D. AUTO-COLLAPSING 3-OPTION HUMAN REPLY COMPOSER (ALWAYS VISIBLE BELOW SCROLL VIEWPORT!) */}
                    {(!pickedChoice || isChangingReply) && (
                      <div className="p-4 sm:p-4.5 border-t border-white/10 bg-[#0d132b] space-y-2.5 animate-fadeIn">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-black">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="px-2.5 py-0.5 rounded-lg bg-cyan-500/20 border border-cyan-400/50 text-cyan-100">
                              💬 Đến lượt bạn mở lời
                            </span>
                            <span className="text-slate-300 font-bold inline-flex items-center gap-1.5">
                              <span>đáp lại</span>
                              <span className={`w-2 h-2 rounded-full ${activeChar.theme.dot}`} />
                              <strong className={activeChar.theme.textAccent}>{currentTurn.speaker}</strong>
                            </span>
                          </div>
                          <span className="text-[10.5px] font-bold text-slate-400">
                            Chọn câu nói tự nhiên nhất như ngoài đời thật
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
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        speakZh(ch.zh);
                                      }}
                                      className="p-1.5 rounded-lg bg-slate-950/90 text-cyan-300 hover:bg-cyan-400 hover:text-slate-950 border border-white/10 cursor-pointer transition"
                                      title="Nghe thử câu này"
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
                    )}
                  </div>
                );
              })()}
            </div>

            {/* 4. EVENLY ALIGNED RICH VISUAL EXAMPLE CARD (CRISP PHOTO + BILINGUAL EXAMPLE + TTS) */}
            {showVisualExample && currentTurn.visualExample && (
              <div
                data-scenario-visual-example="true"
                className="rounded-2xl border border-emerald-400/30 bg-gradient-to-r from-[#0e1b33] via-[#10203a] to-[#131a3a] p-3.5 shadow-xl grid grid-cols-1 sm:grid-cols-12 gap-3.5 items-center"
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

            {/* 5. OPTIONAL DEEP-STUDY GRAMMAR & CULTURE PANEL (HIDDEN BY DEFAULT — TOGGLE VIA 📐) */}
            {showGrammarBox && (currentTurn.grammarPoint || currentTurn.cultureTip) && (
              <div
                data-scenario-grammar-box="true"
                className="rounded-2xl border border-indigo-400/35 bg-gradient-to-r from-[#141a3c] via-[#17163b] to-[#121e38] p-4 grid grid-cols-1 md:grid-cols-2 gap-4 shadow-lg animate-fadeIn"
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
                      Tiến độ bài này: <strong className="text-amber-200">{completedPagesCount}/{totalSteps} lượt</strong> đã tương tác
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 6. UNIVERSAL WHISPER AI PRONUNCIATION SCORER & FOOTER BAR */}
            <div
              data-speech-score-card="true"
              className="rounded-2xl border border-rose-400/30 bg-[#101631]/95 px-3.5 py-3 space-y-2.5 shadow-lg"
            >
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-center gap-2 flex-wrap flex-1 min-w-0">
                  <button
                    type="button"
                    data-scenario-mic-btn="true"
                    disabled={isScoringSpeech}
                    onClick={handleVoiceShadowing}
                    className={`px-4 py-2 rounded-xl text-xs font-black inline-flex items-center gap-1.5 cursor-pointer transition shadow-lg shrink-0 ${
                      isRecording
                        ? 'bg-rose-500 text-white animate-pulse ring-2 ring-rose-300'
                        : isScoringSpeech
                        ? 'bg-amber-400/25 border border-amber-300/60 text-amber-200'
                        : 'bg-gradient-to-r from-rose-500 to-pink-500 hover:brightness-110 text-white'
                    }`}
                  >
                    {isScoringSpeech ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : isRecording ? (
                      <MicOff className="w-3.5 h-3.5" />
                    ) : (
                      <Mic className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {isScoringSpeech
                        ? 'AI đang chấm điểm phát âm…'
                        : isRecording
                        ? '⏹️ Dừng & Chấm điểm ngay'
                        : '🎙️ Nói để máy chấm điểm'}
                    </span>
                  </button>

                  {/* Live Animated Microphone Volume Bars while speaking */}
                  {isRecording && (
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-rose-950/60 border border-rose-400/45 text-xs">
                      <div className="flex items-end gap-0.5 h-4">
                        {[0.35, 0.65, 1, 0.85, 0.55, 0.9, 0.45].map((mul, bIdx) => (
                          <span
                            key={bIdx}
                            className="w-1 rounded-full bg-gradient-to-t from-rose-400 to-amber-300 transition-all duration-75"
                            style={{ height: `${Math.max(22, Math.min(100, Math.round(micLevel * mul)))}%` }}
                          />
                        ))}
                      </div>
                      <span className="text-[11px] font-black text-rose-100 truncate max-w-[240px]">
                        {micInterim ? `"${micInterim}"` : 'Đang nghe bạn đọc… (ngừng nói 1.5s tự chấm)'}
                      </span>
                    </div>
                  )}

                  {!isRecording && !isScoringSpeech && !spokenResult && !micErrorMsg && (
                    <span className="text-[11px] text-slate-300 truncate">
                      Đọc câu: <strong className="text-amber-200">{pickedChoice?.zh || currentTurn.zh}</strong>
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5 text-xs shrink-0">
                  {activeScenario.prevId && (
                    <button
                      type="button"
                      onClick={() => openScenario(activeScenario.prevId)}
                      className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/15 text-slate-200 font-bold cursor-pointer"
                    >
                      ← Bài trước
                    </button>
                  )}
                  {activeScenario.nextId && (
                    <button
                      type="button"
                      onClick={() => openScenario(activeScenario.nextId)}
                      className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/15 text-slate-200 font-bold cursor-pointer"
                    >
                      Bài sau →
                    </button>
                  )}
                </div>
              </div>

              {/* Explicit Actionable Mic Error Banner (Never Silent!) */}
              {micErrorMsg && (
                <div className="rounded-xl bg-amber-950/60 border border-amber-400/50 px-3 py-2 text-xs text-amber-100 flex items-center justify-between gap-2">
                  <span>⚠️ {micErrorMsg}</span>
                  <button
                    type="button"
                    onClick={() => setMicErrorMsg('')}
                    className="p-1 rounded-lg hover:bg-white/10 text-amber-200 cursor-pointer shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* Rich Per-Character Pronunciation Score Breakdown Card */}
              {spokenResult && (
                <div className="rounded-xl bg-slate-950/85 border border-emerald-400/40 p-3 space-y-2 animate-fadeIn">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`px-2.5 py-0.5 rounded-lg text-xs font-black ${
                          spokenResult.score >= 85
                            ? 'bg-emerald-400 text-slate-950'
                            : spokenResult.score >= 60
                            ? 'bg-amber-400 text-slate-950'
                            : 'bg-rose-500 text-white'
                        }`}
                      >
                        Hạng {spokenResult.grade || 'A'} • {spokenResult.score}/100 điểm
                      </span>
                      <span className="text-xs font-black text-emerald-200">{spokenResult.praiseVi}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => speakZh(spokenResult.expected || currentTurn.zh)}
                      className="px-2.5 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-400 hover:text-slate-950 text-cyan-200 text-[11px] font-black inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Volume2 className="w-3 h-3" />
                      <span>Nghe mẫu chuẩn</span>
                    </button>
                  </div>

                  <div className="text-xs text-slate-300">
                    🎙️ Máy nghe bạn đọc: <strong className="text-white">&ldquo;{spokenResult.transcript}&rdquo;</strong>
                  </div>

                  {Array.isArray(spokenResult.charBreakdown) && spokenResult.charBreakdown.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {spokenResult.charBreakdown.map((item, cIdx) => (
                        <span
                          key={`${item.char}_${cIdx}`}
                          className={`px-1.5 py-0.5 rounded-md text-sm font-black border ${
                            item.status === 'match'
                              ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                              : item.status === 'close'
                              ? 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                              : 'bg-rose-500/20 border-rose-400/50 text-rose-200'
                          }`}
                          title={
                            item.status === 'match'
                              ? 'Phát âm chính xác'
                              : item.status === 'close'
                              ? 'Gần đúng — chú ý thanh điệu'
                              : 'Chưa nghe rõ chữ này'
                          }
                        >
                          {item.char}
                        </span>
                      ))}
                    </div>
                  )}

                  {spokenResult.tipVi && (
                    <div className="text-[11px] text-cyan-200/95">💡 {spokenResult.tipVi}</div>
                  )}
                </div>
              )}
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
              data-open-live-dialogue-btn="true"
              onClick={() => handleOpenLiveDialogue(selectedTheme !== 'all' ? selectedTheme : 'cafe_boba', 'themes')}
              className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-400 via-cyan-400 to-sky-400 text-slate-950 text-xs font-black flex items-center justify-center gap-1.5 shadow-xl hover:brightness-110 cursor-pointer"
            >
              <Mic className="w-4 h-4" />
              <span>🎙️ Đối Thoại Với Máy (Tự Động)</span>
            </button>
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
              <span>▶ Mẫu #1 (20 Trang)</span>
            </button>
          </div>
        </div>

        {/* 1-Tap Automatic Smart Resume Strip (Zero Searching Needed!) */}
        {autopilotCfg.masterEnabled && autopilotCfg.autoSmartResume && smartResumeItem?.id && (
          <div className="rounded-2xl border border-emerald-400/40 bg-emerald-950/35 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2 min-w-0">
              <span className="px-2 py-0.5 rounded-lg bg-emerald-400 text-slate-950 text-[10px] font-black shrink-0">
                ⚡ TIẾP TỤC TỰ ĐỘNG
              </span>
              <span className="text-xs font-black text-white truncate">
                #{smartResumeItem.seq} {smartResumeItem.titleVi}
              </span>
              <span className="text-[11px] font-mono-code text-emerald-300 shrink-0">
                Trang {(Number(smartResumeItem.stepIdx) || 0) + 1}/20
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => openScenario(smartResumeItem.id)}
                className="px-3 py-1.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-[11px] font-black cursor-pointer"
              >
                Vào học tiếp →
              </button>
              <button
                type="button"
                onClick={() => handleOpenLiveDialogue(smartResumeItem.themeId || 'cafe_boba', 'themes')}
                className="px-3 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/45 text-cyan-200 text-[11px] font-black cursor-pointer"
              >
                🎙️ Nói với máy
              </button>
            </div>
          </div>
        )}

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
            <div
              key={t.id}
              role="button"
              tabIndex={0}
              onClick={() => handleOpenThemeFolder(t.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleOpenThemeFolder(t.id);
                }
              }}
              className="group relative rounded-2xl border border-white/12 bg-slate-950/90 hover:border-amber-300/80 hover:-translate-y-0.5 overflow-hidden text-left transition cursor-pointer shadow-lg flex flex-col justify-between"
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
              <div className="p-2.5 space-y-1.5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="text-xs font-black text-white truncate group-hover:text-amber-200 transition">
                    {t.nameVi}
                  </div>
                  <div className="text-[10.5px] text-cyan-300 truncate">{t.nameZh}</div>
                </div>
                <div className="flex items-center justify-between gap-1 text-[10px] pt-1 border-t border-white/5">
                  <button
                    type="button"
                    data-theme-live-dialogue={t.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpenLiveDialogue(t.id, 'themes');
                    }}
                    className="px-2 py-0.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-400 hover:text-slate-950 border border-emerald-400/45 text-emerald-200 font-black cursor-pointer transition"
                    title={`Đối thoại trực tiếp với máy chủ đề ${t.nameVi}`}
                  >
                    🎙️ Nói máy
                  </button>
                  <span className="text-amber-300 font-black">50 bài →</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
