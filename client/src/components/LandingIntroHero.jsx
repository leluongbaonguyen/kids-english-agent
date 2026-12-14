import { useState, useMemo, useEffect } from 'react';
import {
  Sparkles,
  ArrowRight,
  Volume2,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  Heart,
  Palette,
  ChevronRight,
  Play,
  Trophy,
  Download,
  Check,
  RotateCw,
  Shuffle,
  Cpu,
  GraduationCap,
  Crown
} from 'lucide-react';
import { VOCABULARY_DATABASE } from '../constants/kidsVocabularyDatabase.js';
import VocabSmartIcon from './VocabSmartIcon.jsx';
import { speakWord, speakChineseWord } from '../services/nativeSpeechEngine.js';
import {
  getUnifiedProgressSnapshot,
  subscribeLearningProgress
} from '../services/learningProgressHub.js';
import {
  getCurrentAccountInfo,
  getAccountAttendanceSummary,
  ATTENDANCE_UPDATED_EVENT,
  ACCOUNT_SWITCHED_EVENT
} from '../services/accountSessionEngine.js';
import { ROUTE_MAP } from './PageLocationBar.jsx';
import { APP_VERSION } from '../constants/appMeta.js';
import { trigger3DSparkleBurst } from './Global3DMotionEngine.jsx';

const HERO_3D_SHOWCASE_WORDS = [
  {
    enKey: 'lion',
    fallbackEmoji: 'ðŸ¦',
    fallbackIpa: '/ËˆlaÉªÉ™n/',
    fallbackVi: 'con sÆ° tá»­',
    fallbackEx: 'The brave lion roars across the golden savanna!',
    fallbackExVi: 'ChÃº sÆ° tá»­ dÅ©ng cáº£m gáº§m vang kháº¯p tháº£o nguyÃªn vÃ ng!',
    zh: 'ç‹®å­',
    zhTrad: 'ç…å­',
    pinyin: 'shÄ«zi',
    hanViet: 'SÆ¯ Tá»¬',
    viPhonetic: 'sÆ° chÆ°',
    hsk: 3,
    zhEx: 'ç‹®å­æ˜¯è‰åŽŸä¹‹çŽ‹ã€‚',
    zhExVi: 'SÆ° tá»­ lÃ  chÃºa tá»ƒ tháº£o nguyÃªn.'
  },
  {
    enKey: 'rocket',
    fallbackEmoji: 'ðŸš€',
    fallbackIpa: '/ËˆrÉ’kÉªt/',
    fallbackVi: 'tÃªn lá»­a vÅ© trá»¥',
    fallbackEx: 'The bright rocket flies up into the starry galaxy!',
    fallbackExVi: 'Chiáº¿c tÃªn lá»­a rá»±c rá»¡ bay vÃºt vÃ o dáº£i ngÃ¢n hÃ  Ä‘áº§y sao!',
    zh: 'ç«ç®­',
    zhTrad: 'ç«ç®­',
    pinyin: 'huÇ’jiÃ n',
    hanViet: 'Há»ŽA TIá»„N',
    viPhonetic: 'huá»• chen',
    hsk: 4,
    zhEx: 'ç«ç®­é£žå‘ç¾Žä¸½çš„å¤ªç©ºï¼',
    zhExVi: 'TÃªn lá»­a bay hÆ°á»›ng tá»›i vÅ© trá»¥ tuyá»‡t Ä‘áº¹p!'
  },
  {
    enKey: 'rainbow',
    fallbackEmoji: 'ðŸŒˆ',
    fallbackIpa: '/ËˆreÉªnbÉ™ÊŠ/',
    fallbackVi: 'cáº§u vá»“ng rá»±c rá»¡',
    fallbackEx: 'Seven glowing colors dance in the rainbow after rain.',
    fallbackExVi: 'Báº£y sáº¯c mÃ u lung linh nháº£y mÃºa trÃªn cáº§u vá»“ng sau mÆ°a.',
    zh: 'å½©è™¹',
    zhTrad: 'å½©è™¹',
    pinyin: 'cÇŽihÃ³ng',
    hanViet: 'THáº¢I Há»’NG',
    viPhonetic: 'xáº£i hÃºng',
    hsk: 4,
    zhEx: 'é›¨åŽå¤©ç©ºä¸­å‡ºçŽ°äº†ç¾Žä¸½çš„å½©è™¹ã€‚',
    zhExVi: 'Sau cÆ¡n mÆ°a trÃªn báº§u trá»i xuáº¥t hiá»‡n cáº§u vá»“ng tuyá»‡t Ä‘áº¹p.'
  },
  {
    enKey: 'apple',
    fallbackEmoji: 'ðŸŽ',
    fallbackIpa: '/ËˆÃ¦pl/',
    fallbackVi: 'quáº£ tÃ¡o Ä‘á»',
    fallbackEx: 'I eat a sweet crunchy red apple every morning!',
    fallbackExVi: 'Má»—i sÃ¡ng bÃ© Äƒn má»™t quáº£ tÃ¡o Ä‘á» giÃ²n ngá»t!',
    zh: 'è‹¹æžœ',
    zhTrad: 'è˜‹æžœ',
    pinyin: 'pÃ­ngguÇ’',
    hanViet: 'BÃŒNH QUáº¢',
    viPhonetic: 'pÃ­nh guá»•',
    hsk: 1,
    zhEx: 'æˆ‘æ¯å¤©åƒä¸€ä¸ªçº¢è‹¹æžœã€‚',
    zhExVi: 'Má»—i ngÃ y bÃ© Äƒn má»™t quáº£ tÃ¡o Ä‘á».'
  },
  {
    enKey: 'butterfly',
    fallbackEmoji: 'ðŸ¦‹',
    fallbackIpa: '/ËˆbÊŒtÉ™flaÉª/',
    fallbackVi: 'chÃº bÆ°á»›m xinh',
    fallbackEx: 'A pastel butterfly flutters gently above the flower garden.',
    fallbackExVi: 'ChÃº bÆ°á»›m pastel bay nháº¹ nhÃ ng trÃªn vÆ°á»n hoa rá»±c rá»¡.',
    zh: 'è´è¶',
    zhTrad: 'è´è¶',
    pinyin: 'hÃºdiÃ©',
    hanViet: 'Há»’ ÄIá»†P',
    viPhonetic: 'hÃº tiá»ƒ',
    hsk: 5,
    zhEx: 'èŠ±ä¸›ä¸­é£žç€ä¸€åªæ¼‚äº®çš„è´è¶ã€‚',
    zhExVi: 'Giá»¯a khÃ³m hoa cÃ³ chÃº bÆ°á»›m xinh Ä‘áº¹p Ä‘ang bay.'
  },
  {
    enKey: 'piano',
    fallbackEmoji: 'ðŸŽ¹',
    fallbackIpa: '/piËˆÃ¦nÉ™ÊŠ/',
    fallbackVi: 'Ä‘Ã n dÆ°Æ¡ng cáº§m',
    fallbackEx: 'She plays a joyful melody on her crystal piano.',
    fallbackExVi: 'BÃ© Ä‘Ã¡nh má»™t giai Ä‘iá»‡u vui tÆ°Æ¡i trÃªn cÃ¢y Ä‘Ã n dÆ°Æ¡ng cáº§m.',
    zh: 'é’¢ç´',
    zhTrad: 'é‹¼ç´',
    pinyin: 'gÄngqÃ­n',
    hanViet: 'CÆ¯Æ NG Cáº¦M',
    viPhonetic: 'cang chÃ­n',
    hsk: 4,
    zhEx: 'å¦¹å¦¹æ­£åœ¨å¼€å¿ƒç»ƒä¹ å¼¹é’¢ç´ã€‚',
    zhExVi: 'Em gÃ¡i Ä‘ang vui váº» luyá»‡n táº­p chÆ¡i Ä‘Ã n dÆ°Æ¡ng cáº§m.'
  }
];

const THEME_3D_PRESETS = [
  { id: 'galaxy3d', label: 'Galaxy 3D', icon: 'ðŸŒŒ', accent: 'from-pink-500 to-indigo-500' },
  { id: 'kawaii_candy3d', label: 'Kawaii Candy', icon: 'ðŸ¬', accent: 'from-fuchsia-400 to-rose-400' },
  { id: 'crystals3d', label: 'Crystals 3D', icon: 'ðŸ’Ž', accent: 'from-cyan-400 to-purple-500' },
  { id: 'aurora3d', label: 'Aurora 3D', icon: 'ðŸŒˆ', accent: 'from-emerald-400 to-cyan-500' },
  { id: 'cybergrid', label: 'CyberGrid', icon: 'âš¡', accent: 'from-amber-400 to-pink-500' }
];

const ENGLISH_LEVEL_CARDS = [
  {
    id: 'L1',
    title: 'Level 1 â€¢ Khá»Ÿi Äá»™ng',
    subtitle: 'Starter Foundation (4â€“5 tuá»•i)',
    count: '143 Tá»« 3D',
    units: '15 Units',
    border: 'border-amber-400/45',
    badge: 'bg-amber-500/20 text-amber-200 border border-amber-400/35',
    icon: 'ðŸŒ±',
    desc: 'Báº£ng chá»¯ cÃ¡i, gia Ä‘Ã¬nh, thÃº cÆ°ng dá»… thÆ°Æ¡ng, sáº¯c mÃ u ná»n táº£ng vÃ  Ä‘á»“ chÆ¡i thÃ¢n thuá»™c.'
  },
  {
    id: 'L2',
    title: 'Level 2 â€¢ CÆ¡ Báº£n',
    subtitle: 'Elementary (5â€“7 tuá»•i)',
    count: '142 Tá»« 3D',
    units: '15 Units',
    border: 'border-sky-400/45',
    badge: 'bg-sky-500/20 text-sky-200 border border-sky-400/35',
    icon: 'ðŸ«',
    desc: 'TrÆ°á»ng lá»›p, dá»¥ng cá»¥ há»c táº­p, hoáº¡t Ä‘á»™ng hÃ ng ngÃ y, cáº£m xÃºc biá»ƒu cáº£m vÃ  Ä‘á»“ uá»‘ng.'
  },
  {
    id: 'L3',
    title: 'Level 3 â€¢ Má»Ÿ Rá»™ng',
    subtitle: 'Expanding World (7â€“9 tuá»•i)',
    count: '137 Tá»« 3D',
    units: '15 Units',
    border: 'border-emerald-400/45',
    badge: 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/35',
    icon: 'ðŸŒ¿',
    desc: 'ThiÃªn nhiÃªn 4 mÃ¹a, thá»i tiáº¿t, phÆ°Æ¡ng tiá»‡n giao thÃ´ng, ná»™i tháº¥t gia Ä‘Ã¬nh vÃ  áº©m thá»±c.'
  },
  {
    id: 'L4',
    title: 'Level 4 â€¢ NÃ¢ng Cao',
    subtitle: 'Advanced Horizons (8â€“10 tuá»•i)',
    count: '147 Tá»« 3D',
    units: '15 Units',
    border: 'border-purple-400/45',
    badge: 'bg-purple-500/20 text-purple-200 border border-purple-400/35',
    icon: 'ðŸš€',
    desc: 'Nghá» nghiá»‡p Æ°á»›c mÆ¡, Ä‘Ã´ thá»‹ hiá»‡n Ä‘áº¡i, danh tháº¯ng tháº¿ giá»›i, thá»ƒ thao vÃ  nghá»‡ thuáº­t.'
  },
  {
    id: 'L5',
    title: 'Level 5 â€¢ TiÃªn Phong',
    subtitle: 'Pioneer Science (10â€“12 tuá»•i)',
    count: '131 Tá»« 3D',
    units: '15 Units',
    border: 'border-rose-400/45',
    badge: 'bg-rose-500/20 text-rose-200 border border-rose-400/35',
    icon: 'ðŸ”¬',
    desc: 'Khoa há»c tá»± nhiÃªn, há»‡ máº·t trá»i vÅ© trá»¥, Ä‘áº¡i dÆ°Æ¡ng sÃ¢u tháº³m, sinh há»c vÃ  phÃ¡t minh.'
  },
  {
    id: 'L6',
    title: 'Level 6 â€¢ Quá»‘c Táº¿',
    subtitle: 'Cambridge Mastery (12+ tuá»•i)',
    count: '125 Tá»« 3D',
    units: '15 Units',
    border: 'border-cyan-400/45',
    badge: 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/35',
    icon: 'ðŸŒ',
    desc: 'Há»™i nháº­p toÃ n cáº§u, vÄƒn hÃ³a Ä‘a quá»‘c gia, ká»¹ nÄƒng tháº¿ ká»· 21, chuáº©n Cambridge.'
  },
  {
    id: 'BIO',
    title: 'BÃ¡ch Khoa Sinh Váº­t',
    subtitle: 'Flora & Fauna World',
    count: '114 LoÃ i',
    units: '10 Units',
    border: 'border-green-400/45',
    badge: 'bg-green-500/20 text-green-200 border border-green-400/35',
    icon: 'ðŸ¦',
    desc: 'ThÃº Äƒn thá»‹t, chim di cÆ°, cÃ´n trÃ¹ng thá»¥ pháº¥n, hoa quÃ½ & náº¥m dÆ°á»£c liá»‡u kÃ¨m 58 SVG.'
  },
  {
    id: 'COLOR',
    title: 'Sáº¯c MÃ u ToÃ n Cáº§u',
    subtitle: 'Colors Encyclopedia',
    count: '115 Sáº¯c ThÃ¡i',
    units: '10 Units',
    border: 'border-fuchsia-400/45',
    badge: 'bg-fuchsia-500/20 text-fuchsia-200 border border-fuchsia-400/35',
    icon: 'ðŸŽ¨',
    desc: '115 mÃ u há»™i há»a & quang há»c (Ruby, Sapphire, Pastel, Neon) kÃ¨m mÃ£ HEX chuáº©n.'
  },
  {
    id: 'NUM',
    title: 'Sá»‘ Äáº¿m & Thá»© Tá»±',
    subtitle: 'Numbers & Ordinals',
    count: '118 KhÃ¡i Niá»‡m',
    units: '10 Units',
    border: 'border-yellow-400/45',
    badge: 'bg-yellow-500/20 text-yellow-200 border border-yellow-400/35',
    icon: 'ðŸ”¢',
    desc: 'Sá»‘ Ä‘áº¿m, sá»‘ lá»›n (Million, Infinity), sá»‘ thá»© tá»± 1stâ€“100th, phÃ¢n sá»‘ vÃ  La MÃ£ Iâ€“M.'
  },
  {
    id: 'ENC',
    title: 'Tháº¿ Giá»›i Ká»³ ThÃº',
    subtitle: 'World Encyclopedia',
    count: '230 Tá»« 3D',
    units: '20 Units',
    border: 'border-indigo-400/45',
    badge: 'bg-indigo-500/20 text-indigo-200 border border-indigo-400/35',
    icon: 'ðŸª',
    desc: 'Khá»§ng long tiá»n sá»­, vÅ© trá»¥ thiÃªn hÃ , nháº¡c cá»¥, siÃªu xe, ká»³ quan vÃ  pháº©m cháº¥t Ä‘áº¹p.'
  }
];

const CHINESE_ECOSYSTEM_CARDS = [
  {
    id: 'hsk_dict',
    tab: 'chinese_dict',
    icon: 'ðŸ€„',
    title: 'Tá»« Äiá»ƒn HSK 1â€“6 & 3.0',
    badge: '2,310 Tá»« Chuáº©n',
    border: 'border-rose-400/50',
    desc: 'Äá»§ Giáº£n thá»ƒ / Phá»“n thá»ƒ, Pinyin tÃ´ mÃ u 4 thanh Ä‘iá»‡u, Ã¢m HÃ¡n-Viá»‡t, giáº£i pháº«u tá»«ng chá»¯ vÃ  há» tá»«.'
  },
  {
    id: 'hsk30_curr',
    tab: 'chinese_dict',
    icon: 'ðŸ“š',
    title: '100 BÃ i GiÃ¡o TrÃ¬nh HSK 3.0',
    badge: '500 BÃ i Táº­p Thá»±c HÃ nh',
    border: 'border-amber-400/50',
    desc: 'GiÃ¡o trÃ¬nh chuáº©n HSK 3.0 má»›i nháº¥t (Báº­c 1â€“9), há»™i thoáº¡i thá»±c táº¿, audio báº£n ngá»¯ vÃ  bÃ i táº­p cháº¥m Ä‘iá»ƒm.'
  },
  {
    id: 'hsk_exam',
    tab: 'chinese_dict',
    icon: 'ðŸ“',
    title: '100 Äá» Thi Thá»­ & Du Há»c CSC',
    badge: '5 Ká»¹ NÄƒng + Cáº©m Nang',
    border: 'border-cyan-400/50',
    desc: 'PhÃ²ng thi thá»­ mÃ´ phá»ng Ä‘á»“ng há»“ tháº­t (Nghe â€“ Äá»c â€“ Viáº¿t â€“ Dá»‹ch â€“ NÃ³i) kÃ¨m cáº©m nang sÄƒn há»c bá»•ng TQ.'
  },
  {
    id: 'zh_writing',
    tab: 'chinese_writing',
    icon: 'âœï¸',
    title: 'Táº­p Viáº¿t Tá»«ng NÃ©t & 214 Bá»™ Thá»§',
    badge: 'LÆ°á»›i Má»… Tá»± CÃ¡ch ç±³',
    border: 'border-emerald-400/50',
    desc: 'HÆ°á»›ng dáº«n thá»© tá»± nÃ©t bÃºt thÆ° phÃ¡p trá»±c quan trÃªn Ã´ Má»… Tá»± CÃ¡ch cÃ¹ng trá»n bá»™ 214 Bá»™ Thá»§ Khang Hy.'
  },
  {
    id: 'zh_theory',
    tab: 'chinese_theory',
    icon: 'ðŸ®',
    title: 'BÃ¡ch Khoa LÃ½ Thuyáº¿t Trung',
    badge: 'SÃ¡ch Láº­t 3D HSK 1â€“9',
    border: 'border-purple-400/50',
    desc: 'Há»‡ thá»‘ng ngá»¯ phÃ¡p, lÆ°á»£ng tá»«, bá»• ngá»¯, cÃ¢u chá»¯ æŠŠ/è¢« vÃ  bÃ­ kÃ­p giao tiáº¿p trÃ¬nh bÃ y dáº¡ng Flip-Book 3D.'
  },
  {
    id: 'zh_game',
    tab: 'zh_flip_game',
    icon: 'ðŸŽ´',
    title: 'Äáº¥u TrÆ°á»ng Láº­t Tháº» Tiáº¿ng Trung',
    badge: '6 Cháº¿ Äá»™ + AI Panda ðŸ¼',
    border: 'border-pink-400/50',
    desc: 'GhÃ©p HÃ¡n Tá»± â†” Pinyin â†” NghÄ©a Viá»‡t â†” Audio, Ä‘áº¥u trÃ­ cÃ¹ng AI Gáº¥u TrÃºc SÆ° Phá»¥ vÃ  báº£ng phÃ¡o hoa 3D.'
  }
];

export default function LandingIntroHero({
  returnIntroNotice = null,
  onDismissReturnNotice,
  onEnterApp,
  onNavigateTab,
  onOpenAuth,
  onQuickLogin,
  isAuthenticated,
  currentActor,
  liveConfig,
  bgConfig,
  onBgConfigChange,
  addToast
}) {
  const [copiedLink, setCopiedLink] = useState(false);
  const [showcaseIdx, setShowcaseIdx] = useState(0);
  const [isCardFlipped, setIsCardFlipped] = useState(false);
  const [curriculumTab, setCurriculumTab] = useState('english'); // 'english' | 'chinese'
  const [progressSnap, setProgressSnap] = useState(() => getUnifiedProgressSnapshot());
  const [accountInfo, setAccountInfo] = useState(() => getCurrentAccountInfo());
  const [attendanceInfo, setAttendanceInfo] = useState(() => getAccountAttendanceSummary());

  useEffect(() => {
    const unsubProg = subscribeLearningProgress(setProgressSnap);
    const refreshAcct = () => {
      const info = getCurrentAccountInfo();
      setAccountInfo(info);
      setAttendanceInfo(getAccountAttendanceSummary(info.accountId));
    };
    refreshAcct();
    window.addEventListener(ATTENDANCE_UPDATED_EVENT, refreshAcct);
    window.addEventListener(ACCOUNT_SWITCHED_EVENT, refreshAcct);
    return () => {
      unsubProg();
      window.removeEventListener(ATTENDANCE_UPDATED_EVENT, refreshAcct);
      window.removeEventListener(ACCOUNT_SWITCHED_EVENT, refreshAcct);
    };
  }, [isAuthenticated, currentActor]);

  const currentShowcase = HERO_3D_SHOWCASE_WORDS[showcaseIdx % HERO_3D_SHOWCASE_WORDS.length];

  const matchedEnglishVocab = useMemo(() => {
    const found = VOCABULARY_DATABASE.find(
      (v) => v?.word?.toLowerCase() === currentShowcase.enKey.toLowerCase()
    );
    if (found) return found;
    return {
      word: currentShowcase.enKey,
      image: currentShowcase.fallbackEmoji,
      ipa: currentShowcase.fallbackIpa,
      meaning: currentShowcase.fallbackVi,
      example: currentShowcase.fallbackEx,
      exampleVi: currentShowcase.fallbackExVi,
      level: 'L1'
    };
  }, [currentShowcase]);

  const liveSys = liveConfig?.systemConfig || {};
  const activeBgTheme = bgConfig?.theme || 'galaxy3d';

  const handleNav = (tabKey = 'home') => {
    if (onNavigateTab) {
      onNavigateTab(tabKey);
    } else if (onEnterApp) {
      onEnterApp();
    }
  };

  const handleCopyShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.origin);
      setCopiedLink(true);
      addToast?.(`ðŸ”— ÄÃ£ sao chÃ©p Ä‘Æ°á»ng dáº«n Há»c Viá»‡n Song Ngá»¯ 3D ${APP_VERSION}!`, 'success');
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const handleCycleWord = (e) => {
    e?.stopPropagation();
    if (e?.clientX) trigger3DSparkleBurst(e.clientX, e.clientY, 10);
    setIsCardFlipped(false);
    setShowcaseIdx((prev) => (prev + 1) % HERO_3D_SHOWCASE_WORDS.length);
  };

  const handleFlipCard = (e) => {
    if (e?.clientX) trigger3DSparkleBurst(e.clientX, e.clientY, 8);
    setIsCardFlipped((prev) => !prev);
  };

  const handleSwitch3DTheme = (themeId, e) => {
    if (e?.clientX) trigger3DSparkleBurst(e.clientX, e.clientY, 10);
    onBgConfigChange?.({
      ...(bgConfig || { opacity: 0.88, blur: 0, speed: 1.0, customUrl: '', customType: 'image' }),
      theme: themeId
    });
    const found = THEME_3D_PRESETS.find((t) => t.id === themeId);
    if (found) addToast?.(`âœ¨ ÄÃ£ chuyá»ƒn khÃ´ng gian 3D sang ${found.icon} ${found.label}!`, 'info');
  };

  return (
    <div className="relative z-10 w-full min-h-screen min-h-[100dvh] bg-transparent text-white font-sans overflow-x-clip selection:bg-pink-500 selection:text-white pb-24 sm:pb-16">
      {/* ===================================================================== */}
      {/* 1. STICKY V10.0 3D KAWAII GLASS NAVIGATION HEADER                     */}
      {/* ===================================================================== */}
      <header className="sticky top-0 z-40 w-full bg-[#090717]/88 backdrop-blur-xl border-b border-pink-300/20 shadow-[0_10px_36px_rgba(236,72,153,0.16)] pt-[env(safe-area-inset-top,0px)]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5 flex flex-col gap-2">
          {/* Tier 1: 3D Kawaii App Icon Brand Left Â· Action Buttons Right */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <button
              type="button"
              onClick={() => handleNav('home')}
              className="flex items-center gap-2.5 sm:gap-3 cursor-pointer select-none group min-w-0 text-left"
            >
              <div className="relative flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-2xl overflow-hidden border-2 border-pink-200/80 shadow-[0_0_24px_rgba(244,114,182,0.55)] group-hover:scale-105 transition-transform">
                <img
                  src="/icons/icon-192.png"
                  alt="Kids Academy Pro 3D"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm sm:text-lg lg:text-xl font-black tracking-tight font-heading bg-gradient-to-r from-white via-pink-200 to-cyan-200 bg-clip-text text-transparent whitespace-nowrap">
                    {liveSys.appName || 'KIDS ACADEMY PRO'}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-pink-500/30 via-purple-500/30 to-cyan-500/30 border border-pink-300/60 text-pink-100 text-[10px] font-black uppercase tracking-wider whitespace-nowrap shrink-0 shadow">
                    âœ¨ {APP_VERSION} 3D Studio
                  </span>
                </div>
                <p className="text-[10px] sm:text-xs text-slate-300 font-semibold hidden md:block truncate max-w-md">
                  Há»c Viá»‡n Song Ngá»¯ 3D ToÃ n Diá»‡n â€¢ 1,500 Tá»« Anh 3D â€¢ 2,310 Tá»« Trung HSK 3.0
                </p>
              </div>
            </button>

            <div className="flex items-center justify-end gap-2 shrink-0 flex-wrap">
              {!isAuthenticated ? (
                <button
                  type="button"
                  onClick={() => (onOpenAuth ? onOpenAuth() : handleNav('auth'))}
                  className="px-3.5 py-2 rounded-xl text-xs font-black bg-slate-900/90 hover:bg-slate-800 text-cyan-200 border border-cyan-400/40 transition cursor-pointer flex items-center gap-1.5 shadow-md whitespace-nowrap shrink-0 touch-anchor-btn"
                >
                  <span>ðŸ”‘</span>
                  <span>ÄÄƒng Nháº­p</span>
                </button>
              ) : (
                <div className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-pink-500/15 border border-pink-300/40 text-pink-100 text-xs font-black whitespace-nowrap shrink-0">
                  <span>{accountInfo.avatar} {accountInfo.displayName}</span>
                  <span className="text-amber-300">â­ {progressSnap.stars}</span>
                  <span className="text-emerald-300">ðŸ”¥ {attendanceInfo.streakDays}d</span>
                </div>
              )}

              <button
                type="button"
                onClick={handleCopyShare}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-white/15 transition cursor-pointer whitespace-nowrap shrink-0 touch-anchor-btn"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" /> : <ExternalLink className="w-3.5 h-3.5 shrink-0" />}
                <span>{copiedLink ? 'ÄÃ£ sao chÃ©p!' : 'Chia Sáº»'}</span>
              </button>

              <button
                type="button"
                onClick={(e) => {
                  trigger3DSparkleBurst(e.clientX, e.clientY, 12);
                  if (!isAuthenticated && onQuickLogin) {
                    onQuickLogin('minh_anh');
                  } else if (onEnterApp) {
                    onEnterApp();
                  } else {
                    handleNav('home');
                  }
                }}
                className="btn-3d-kawaii px-4 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-black text-slate-950 bg-gradient-to-r from-cyan-300 via-pink-300 to-amber-300 border border-white/75 cursor-pointer flex items-center gap-1.5 group whitespace-nowrap shrink-0 touch-anchor-btn"
              >
                <span>{isAuthenticated ? 'VÃ o Trung TÃ¢m 3D' : 'VÃ o Há»c Ngay 3D'}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform shrink-0" />
              </button>
            </div>
          </div>

          {/* Tier 2: Evenly Divided 5-Column Anchor Bar */}
          <nav
            aria-label="Má»¥c giá»›i thiá»‡u"
            className="hidden md:grid grid-cols-5 gap-2 pt-2 border-t border-white/[0.08] w-full text-xs font-bold text-slate-200"
          >
            {[
              { id: 'hero-3d', label: 'âœ¨ SÃ¢n Kháº¥u 3D TÆ°Æ¡ng TÃ¡c' },
              { id: 'stats', label: 'ðŸ† Quy MÃ´ 3,810+ Tá»«' },
              { id: 'curriculum', label: 'ðŸ“š Lá»™ TrÃ¬nh Anh & HSK 3.0' },
              { id: 'features', label: 'âš¡ CÃ´ng Nghá»‡ 3D & AI' },
              { id: 'exports', label: 'ðŸ“¥ Triá»ƒn LÃ£m & TÃ i Liá»‡u' }
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => document.getElementById(item.id)?.scrollIntoView({ behavior: 'smooth' })}
                className="w-full py-1.5 px-2 rounded-xl bg-white/[0.04] hover:bg-pink-500/20 border border-white/[0.08] hover:border-pink-300/45 text-center hover:text-pink-100 transition cursor-pointer whitespace-nowrap truncate"
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* Live Announcement Banner from Admin Cloudflare SQLite */}
      {liveSys.announcementEnabled && String(liveSys.announcementText || '').trim() && (
        <div className="max-w-5xl mx-auto px-3 sm:px-6 mt-3">
          <div className="px-4 py-2 rounded-2xl bg-gradient-to-r from-pink-500/20 via-purple-500/25 to-cyan-500/20 border border-pink-300/45 text-center text-xs font-bold text-pink-100 shadow-lg backdrop-blur-md">
            ðŸ“¢ {liveSys.announcementText}
          </div>
        </div>
      )}

      {/* V14.0 AUTO-RETURN-TO-INTRO & PER-ACCOUNT SAVED VAULT BANNER */}
      {(returnIntroNotice || isAuthenticated) && (
        <div className="max-w-5xl mx-auto px-3 sm:px-6 mt-3.5 animate-fadeIn">
          <div className="studio-surface rounded-3xl border border-emerald-400/45 bg-gradient-to-r from-[#111936]/95 via-[#181338]/95 to-[#0f1d32]/95 p-3.5 sm:p-4 shadow-[0_12px_36px_rgba(16,185,129,0.2)]">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-emerald-400/25 via-cyan-400/25 to-pink-400/25 border border-emerald-300/50 flex items-center justify-center text-2xl shrink-0">
                  {returnIntroNotice?.accountAvatar || accountInfo.avatar}
                </div>
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 text-[10px] font-black uppercase tracking-wide">
                      {returnIntroNotice?.code === 'background_killed'
                        ? 'ðŸ“± Vá»«a má»Ÿ láº¡i sau khi táº¯t cháº¡y ná»n / Ä‘Ã³ng á»©ng dá»¥ng'
                        : 'ðŸ›¡ï¸ PhiÃªn Há»c Äang ÄÆ°á»£c Báº£o ToÃ n RiÃªng'}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/45 text-amber-200 text-[10px] font-black">
                      {attendanceInfo.todayCheckedIn
                        ? `âœ… ÄÃ£ Ä‘iá»ƒm danh hÃ´m nay â€¢ Chuá»—i ${attendanceInfo.streakDays} ngÃ y ðŸ”¥`
                        : `ðŸ“… Chuá»—i Ä‘iá»ƒm danh: ${attendanceInfo.streakDays} ngÃ y`}
                    </span>
                  </div>
                  <div className="text-xs sm:text-sm font-black text-white leading-snug">
                    TÃ i khoáº£n: <span className="text-cyan-200">{returnIntroNotice?.accountName || accountInfo.displayName}</span>
                    {' '}â€¢ ÄÃ£ lÆ°u an toÃ n <span className="text-pink-200">{returnIntroNotice?.savedActionsCount ?? accountInfo.actionsCount ?? 0} thao tÃ¡c quan trá»ng</span>
                  </div>
                  <div className="text-[11px] text-slate-300 flex flex-wrap items-center gap-x-3 gap-y-0.5">
                    <span>
                      ðŸ“ Vá»‹ trÃ­ Ä‘ang há»c:{' '}
                      <strong className="text-amber-200">
                        {(ROUTE_MAP[returnIntroNotice?.savedTab || accountInfo.lastTab || 'home'] || ROUTE_MAP.home).icon}{' '}
                        {(ROUTE_MAP[returnIntroNotice?.savedTab || accountInfo.lastTab || 'home'] || ROUTE_MAP.home).title}
                      </strong>
                    </span>
                    <span>â­ {progressSnap.stars} sao</span>
                    {attendanceInfo.todayFirstCheckInAt && (
                      <span>
                        ðŸ•’ Äiá»ƒm danh lÃºc{' '}
                        {new Date(attendanceInfo.todayFirstCheckInAt).toLocaleTimeString('vi-VN', {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={(e) => {
                    trigger3DSparkleBurst(e.clientX, e.clientY, 12);
                    onEnterApp?.();
                  }}
                  className="btn-3d-kawaii px-4 py-2 rounded-2xl bg-gradient-to-r from-emerald-400 via-cyan-300 to-sky-400 text-slate-950 text-xs font-black border border-white/80 cursor-pointer flex items-center gap-1.5"
                >
                  <span>ðŸš€ Tiáº¿p Tá»¥c Há»c ÄÃºng Vá»‹ TrÃ­</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuth?.()}
                  className="px-3 py-2 rounded-2xl bg-slate-900/90 hover:bg-slate-800 border border-pink-300/40 text-pink-200 text-xs font-black cursor-pointer"
                >
                  ðŸ”„ Äá»•i TÃ i Khoáº£n
                </button>
                {returnIntroNotice && onDismissReturnNotice && (
                  <button
                    type="button"
                    onClick={onDismissReturnNotice}
                    className="px-2.5 py-2 rounded-xl bg-slate-900/70 hover:bg-slate-800 border border-white/10 text-slate-400 hover:text-white text-[11px] font-bold cursor-pointer"
                    title="áº¨n thÃ´ng bÃ¡o"
                  >
                    áº¨n
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* 2. V10.0 3D ULTRA STUDIO HERO STAGE (INTERACTIVE 3D DIORAMA + CARDS)  */}
      {/* ===================================================================== */}
      <section
        id="hero-3d"
        className="relative pt-6 sm:pt-10 pb-12 sm:pb-16 px-3 sm:px-6 lg:px-8 max-w-7xl mx-auto"
      >
        {/* Interactive Live 3D Background Theme Switcher Pill */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 mb-6 sm:mb-8">
          <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-pink-200/90 px-2">
            ðŸŽ¨ KhÃ´ng gian 3D trá»±c tiáº¿p:
          </span>
          {THEME_3D_PRESETS.map((theme) => {
            const active = activeBgTheme === theme.id;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={(e) => handleSwitch3DTheme(theme.id, e)}
                className={`px-3 py-1.5 rounded-full text-[11px] font-black transition cursor-pointer flex items-center gap-1.5 border ${active
                  ? `bg-gradient-to-r ${theme.accent} text-slate-950 border-white shadow-[0_0_20px_rgba(244,114,182,0.5)]`
                  : 'bg-slate-900/75 hover:bg-slate-800/90 text-slate-200 border-white/15'
                  }`}
              >
                <span>{theme.icon}</span>
                <span>{theme.label}</span>
              </button>
            );
          })}
        </div>

        {/* Main 2-Column Balanced 3D Hero Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
          {/* LEFT COLUMN (7 cols): Kawaii 3D Mascot Pedestal + Headline + Role Launchers */}
          <div className="lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-left space-y-5">
            {/* VIP Child Dedication + Live Edge Sync Status */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2">
              <div className="clay-3d-pill inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-pink-100 text-xs font-black">
                <Heart className="w-3.5 h-3.5 text-pink-400 fill-pink-400 shrink-0" />
                <span>DÃ nh RiÃªng Cho BÃ© Nguyá»…n Ngá»c Minh Anh &amp; Há»c ViÃªn Song Ngá»¯</span>
                <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              </div>
              {liveConfig?.revision && (
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/45 text-emerald-300 text-[10px] font-mono-code font-black">
                  â— Live SQLite Rev #{liveConfig.revision}
                </span>
              )}
            </div>

            {/* Flagship Symmetrical Brand Hero Lockup */}
            <div className="w-full max-w-2xl rounded-3xl p-4 sm:p-5 bg-slate-900/60 border border-white/12 shadow-[0_18px_48px_rgba(15,23,42,0.5)] backdrop-blur-md">
              <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-5">
                {/* 3D Kawaii Mascot Emblem Pedestal */}
                <div className="relative flex items-center justify-center w-22 h-22 sm:w-24 sm:h-24 shrink-0">
                  <div className="holo-3d-ring absolute inset-0 rounded-full border-2 border-pink-300/60 shadow-[0_0_20px_rgba(244,114,182,0.45)]" />
                  <div className="holo-3d-ring-alt absolute inset-1 rounded-full border-2 border-cyan-300/50 shadow-[0_0_18px_rgba(56,189,248,0.4)]" />
                  <div className="icon-3d-float relative w-18 h-18 sm:w-20 sm:h-20 rounded-[22px] overflow-hidden border-2 border-white/85 shadow-[0_12px_28px_rgba(236,72,153,0.5)]">
                    <img
                      src="/icons/icon-192.png"
                      alt="Kids Academy 3D Mascot"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-500 border border-white/80 text-[9px] font-black text-white tracking-wider uppercase shadow-md whitespace-nowrap">
                    {APP_VERSION}
                  </span>
                </div>

                {/* Evenly Balanced 2-Line Editorial Headline */}
                <div className="min-w-0 flex-1 flex flex-col items-center sm:items-start text-center sm:text-left">
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5 mb-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-white/[0.08] border border-white/15 text-slate-200 text-[10px] font-black uppercase tracking-[0.12em]">
                      {liveSys.appName || 'KIDS ACADEMY PRO'}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-cyan-500/20 via-pink-500/20 to-amber-500/20 border border-pink-300/40 text-pink-100 text-[10px] font-black uppercase tracking-wider">
                      3D Flagship Studio
                    </span>
                  </div>

                  <h1 className="w-full font-heading font-black tracking-[-0.015em]">
                    <span className="block text-[clamp(1.32rem,2.6vw,2.2rem)] leading-[1.26] text-white drop-shadow-[0_2px_12px_rgba(15,23,42,0.55)]">
                      Há»ŒC VIá»†N SONG NGá»® 3D
                    </span>
                    <span className="mt-1 flex flex-wrap items-center justify-center sm:justify-start gap-x-2 gap-y-0.5 text-[clamp(1.15rem,2.2vw,1.88rem)] leading-[1.32]">
                      <span className="shimmer-text-rainbow inline-block py-0.5 whitespace-nowrap">
                        ANH NGá»®
                      </span>
                      <span className="text-pink-300/85 font-extrabold text-[0.78em] select-none">&amp;</span>
                      <span className="shimmer-text-rainbow inline-block py-0.5 whitespace-nowrap">
                        TIáº¾NG TRUNG
                      </span>
                    </span>
                  </h1>
                </div>
              </div>

              {/* Symmetrical 3-Column Equal Highlights Strip */}
              <div className="mt-4 pt-3.5 border-t border-white/10 grid grid-cols-3 gap-2 sm:gap-2.5">
                {[
                  { flag: 'ðŸ‡¬ðŸ‡§', title: 'Anh Ngá»¯ 3D', meta: '1,500 Tá»« Â· L1â€“L6', accent: 'text-cyan-300', border: 'border-cyan-400/25 bg-cyan-500/[0.07]' },
                  { flag: 'ðŸ‡¨ðŸ‡³', title: 'HSK 3.0 Chuáº©n', meta: '2,310 Tá»« Â· 100 Äá»', accent: 'text-rose-300', border: 'border-rose-400/25 bg-rose-500/[0.07]' },
                  { flag: 'âœ¨', title: 'AI & Láº­t Tháº»', meta: 'WebRTC Â· Táº­p Viáº¿t', accent: 'text-amber-300', border: 'border-amber-400/25 bg-amber-500/[0.07]' }
                ].map((pillar) => (
                  <div
                    key={pillar.title}
                    className={`rounded-2xl px-2 sm:px-3 py-2 border ${pillar.border} text-center flex flex-col items-center justify-center`}
                  >
                    <span className={`text-[11px] sm:text-xs font-black ${pillar.accent} leading-tight whitespace-nowrap`}>
                      {pillar.flag} {pillar.title}
                    </span>
                    <span className="text-[9.5px] sm:text-[10.5px] font-bold text-slate-300 mt-0.5 leading-tight">
                      {pillar.meta}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <p className="max-w-2xl text-sm sm:text-base text-slate-200 leading-relaxed font-medium">
              KhÃ´ng gian há»c táº­p 3D chuáº©n Studio tÃ­ch há»£p{' '}
              <strong className="text-cyan-300">1,500 tá»« Tiáº¿ng Anh 3D Pixar</strong>,{' '}
              <strong className="text-rose-300">2,310 tá»« Tiáº¿ng Trung HSK 1â€“6 &amp; 3.0</strong>,{' '}
              <strong className="text-amber-300">100 bÃ i GiÃ¡o TrÃ¬nh 3.0 &amp; 100 Ä‘á» thi Du há»c CSC</strong>,{' '}
              <strong className="text-pink-300">Game Láº­t Tháº» 3D + Há»c ÄÃ´i 2 MÃ¡y WebRTC</strong> vÃ {' '}
              <strong className="text-emerald-300">Trá»£ lÃ½ AI + Quáº£n trá»‹ Cloudflare SQLite tháº­t</strong>!
            </p>

            {/* Returning Learner Live Progress Pill (if stars > 0) */}
            {progressSnap && (progressSnap.stars > 0 || progressSnap.streakDays > 0) && (
              <div className="w-full max-w-2xl p-3 rounded-2xl glass-panel border border-pink-300/35 flex flex-wrap items-center justify-center lg:justify-between gap-2.5 text-xs">
                <div className="flex items-center gap-2 font-black text-white">
                  <span className="text-lg">{progressSnap.rankInfo?.icon || 'ðŸŒŸ'}</span>
                  <span>
                    Háº¡ng hiá»‡n táº¡i:{' '}
                    <span className="text-pink-300">{progressSnap.rankInfo?.title || 'TÃ¢n Binh Táº­p Sá»±'}</span>
                  </span>
                </div>
                <div className="flex items-center gap-3 font-mono-code font-black">
                  <span className="text-amber-300">â­ {progressSnap.stars} Sao</span>
                  <span className="text-orange-300">ðŸ”¥ {progressSnap.streakDays} ngÃ y</span>
                  <span className="text-cyan-300">
                    ðŸ“š {(progressSnap.enMasteredCount || 0) + (progressSnap.zhMasteredCount || 0)} tá»«
                  </span>
                </div>
              </div>
            )}

            {/* Primary 3D CTA + 3-Role Instant Launchers */}
            <div className="w-full max-w-2xl space-y-3 pt-1">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 w-full">
                <button
                  type="button"
                  onClick={(e) => {
                    trigger3DSparkleBurst(e.clientX, e.clientY, 14);
                    if (!isAuthenticated && onQuickLogin) {
                      onQuickLogin('minh_anh');
                    } else {
                      handleNav('home');
                    }
                  }}
                  className="btn-3d-kawaii sm:col-span-7 w-full px-6 py-3.5 sm:py-4 rounded-2xl text-sm sm:text-[15px] font-black text-slate-950 bg-gradient-to-r from-cyan-300 via-pink-300 to-amber-300 border-2 border-white/85 flex items-center justify-center gap-2 cursor-pointer group touch-anchor-btn"
                >
                  <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-slate-950 text-slate-950 shrink-0" />
                  <span className="whitespace-nowrap">Má»ž TRUNG TÃ‚M Há»ŒC Táº¬P {APP_VERSION}</span>
                  <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 group-hover:translate-x-1 transition-transform shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    trigger3DSparkleBurst(e.clientX, e.clientY, 10);
                    handleNav('memory_game');
                  }}
                  className="btn-3d-kawaii sm:col-span-5 w-full px-5 py-3.5 sm:py-4 rounded-2xl text-xs sm:text-sm font-black text-white bg-gradient-to-r from-purple-600 via-pink-600 to-rose-500 border border-pink-200/60 flex items-center justify-center gap-2 cursor-pointer touch-anchor-btn"
                >
                  <span>ðŸƒ</span>
                  <span className="whitespace-nowrap">ChÆ¡i Láº­t Tháº» 3D</span>
                </button>
              </div>

              {/* 3-Role Quick Access Bar */}
              <div className="grid grid-cols-3 gap-2 w-full">
                {[
                  { id: 'minh_anh', icon: 'ðŸ‘§', label: 'BÃ© Minh Anh', sub: 'Há»c 1-cháº¡m', border: 'border-pink-400/45 hover:border-pink-300' },
                  { id: 'parent_user', icon: 'ðŸ‘¨â€ðŸ‘©â€ðŸ‘§', label: 'Phá»¥ Huynh', sub: 'BÃ¡o cÃ¡o & KhÃ³a', border: 'border-cyan-400/45 hover:border-cyan-300' },
                  { id: 'bao_nguyen', icon: 'ðŸ‘¨â€ðŸ’¼', label: 'Quáº£n Trá»‹ ViÃªn', sub: 'XÃ¡c thá»±c an toÃ n', border: 'border-amber-400/45 hover:border-amber-300' }
                ].map((roleBtn) => (
                  <button
                    key={roleBtn.id}
                    type="button"
                    onClick={(e) => {
                      trigger3DSparkleBurst(e.clientX, e.clientY, 10);
                      if (onQuickLogin) onQuickLogin(roleBtn.id);
                      else if (onOpenAuth) onOpenAuth();
                    }}
                    className={`studio-card p-2.5 sm:p-3 rounded-2xl border ${roleBtn.border} text-center cursor-pointer flex flex-col items-center justify-center gap-0.5`}
                  >
                    <span className="text-xl sm:text-2xl">{roleBtn.icon}</span>
                    <span className="text-[11px] sm:text-xs font-black text-white leading-tight">{roleBtn.label}</span>
                    <span className="text-[9px] sm:text-[10px] font-bold text-slate-300">{roleBtn.sub}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN (5 cols): TRUE 3D INTERACTIVE BILINGUAL FLIP-CARD DIORAMA + 6-FACE 3D CUBE */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center relative">
            {/* Floating 6-Face True 3D Kawaii Glass Cube + Depth Badges */}
            <div className="w-full max-w-md flex items-center justify-between gap-2 mb-3 px-1">
              <div className="flex items-center gap-2.5">
                <div className="cube-3d-wrap shrink-0 scale-75 sm:scale-90">
                  <div className="cube-3d">
                    <div className="cube-3d-face cube-3d-front text-white text-xl">A</div>
                    <div className="cube-3d-face cube-3d-back text-white text-xl">ä¸­</div>
                    <div className="cube-3d-face cube-3d-right text-slate-950 text-base">3D</div>
                    <div className="cube-3d-face cube-3d-left text-slate-950 text-xl">â˜…</div>
                    <div className="cube-3d-face cube-3d-top text-white text-base">AI</div>
                    <div className="cube-3d-face cube-3d-bottom text-white text-xl">â™¥</div>
                  </div>
                </div>
                <div className="text-left">
                  <span className="inline-block px-2 py-0.5 rounded-full bg-pink-500/20 border border-pink-300/45 text-pink-200 text-[10px] font-black uppercase">
                    âœ¨ Tráº£i Nghiá»‡m Tháº» 3D Tháº­t
                  </span>
                  <div className="text-xs font-bold text-slate-200 mt-0.5">
                    Cháº¡m tháº» Ä‘á»ƒ láº­t 3D Anh â†” Trung!
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCycleWord}
                className="btn-3d-kawaii px-3 py-2 rounded-xl bg-slate-900/90 border border-cyan-300/45 text-cyan-200 text-[11px] font-black flex items-center gap-1.5 cursor-pointer shrink-0"
                title="Äá»•i tá»« 3D khÃ¡c"
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span>Äá»•i Tá»«</span>
              </button>
            </div>

            {/* Interactive 3D Perspective Flipping Bilingual Card */}
            <div className="scene-3d-stage w-full max-w-md">
              <div
                onClick={handleFlipCard}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleFlipCard(e);
                  }
                }}
                className="flip-3d-card w-full h-[350px] sm:h-[370px] cursor-pointer select-none"
              >
                <div className={`flip-3d-inner ${isCardFlipped ? 'is-flipped' : ''}`}>
                  {/* FRONT FACE: ENGLISH 3D PIXAR FLASHCARD */}
                  <div className="flip-3d-face flip-3d-front studio-surface rounded-3xl p-5 sm:p-6 border-2 border-pink-300/55 flex flex-col items-center justify-between text-center shadow-[0_24px_60px_rgba(236,72,153,0.34)]">
                    <div className="w-full flex items-center justify-between gap-2">
                      <span className="px-2.5 py-1 rounded-full bg-cyan-500/20 border border-cyan-300/45 text-cyan-200 text-[10px] font-black">
                        ðŸ‡¬ðŸ‡§ Máº¶T TRÆ¯á»šC â€¢ ANH 3D
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-pink-500/20 border border-pink-300/45 text-pink-200 text-[10px] font-black flex items-center gap-1">
                        <RotateCw className="w-3 h-3" />
                        <span>Láº­t sang Trung ðŸ‡¨ðŸ‡³</span>
                      </span>
                    </div>

                    <div className="flex flex-col items-center gap-2 my-1">
                      <div className="relative flex items-center justify-center w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-gradient-to-br from-pink-500/20 via-purple-500/20 to-cyan-500/20 border border-white/25 shadow-inner">
                        <VocabSmartIcon
                          item={matchedEnglishVocab}
                          word={matchedEnglishVocab.word}
                          image={matchedEnglishVocab.image}
                          className="w-20 h-20 sm:w-24 sm:h-24 text-6xl"
                        />
                      </div>
                      <h3 className="text-2xl sm:text-3xl font-black text-white capitalize font-heading tracking-tight">
                        {matchedEnglishVocab.word}
                      </h3>
                      <div className="flex items-center justify-center gap-2 text-xs font-mono-code">
                        <span className="text-cyan-300 font-bold">{matchedEnglishVocab.ipa || currentShowcase.fallbackIpa}</span>
                        <span className="text-amber-300 font-sans font-black">â€¢ {matchedEnglishVocab.meaning || currentShowcase.fallbackVi}</span>
                      </div>
                      <p className="text-[11px] sm:text-xs text-slate-300 italic line-clamp-2 max-w-xs">
                        "{matchedEnglishVocab.example || currentShowcase.fallbackEx}"
                      </p>
                    </div>

                    <div className="w-full flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          trigger3DSparkleBurst(e.clientX, e.clientY, 8);
                          speakWord(matchedEnglishVocab.word);
                        }}
                        className="btn-3d-kawaii flex-1 py-2.5 px-3 rounded-2xl bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Volume2 className="w-4 h-4 shrink-0" />
                        <span>Nghe Giá»ng Anh ðŸ”Š</span>
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleFlipCard(e);
                        }}
                        className="btn-3d-kawaii py-2.5 px-3.5 rounded-2xl bg-gradient-to-r from-pink-500 to-purple-600 text-white font-black text-xs flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <RotateCw className="w-3.5 h-3.5 shrink-0" />
                        <span>Láº­t 3D</span>
                      </button>
                    </div>
                  </div>

                  {/* BACK FACE: CHINESE HSK 3.0 & TONE PINYIN FLASHCARD */}
                  <div className="flip-3d-face flip-3d-back studio-surface rounded-3xl p-5 sm:p-6 border-2 border-amber-300/65 bg-gradient-to-b from-[#2b1033]/96 via-[#1a1030]/96 to-[#0e1430]/98 flex flex-col items-center justify-between text-center shadow-[0_24px_60px_rgba(251,191,36,0.3)]">
                    <div className="w-full flex items-center justify-between gap-2">
                      <span className="px-2.5 py-1 rounded-full bg-rose-500/25 border border-rose-300/50 text-rose-200 text-[10px] font-black">
                        ðŸ‡¨ðŸ‡³ Máº¶T SAU â€¢ HSK {currentShowcase.hsk}
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-300/45 text-amber-200 text-[10px] font-black">
                        HÃ¡n-Viá»‡t: {currentShowcase.hanViet}
                      </span>
                    </div>

                    <div className="flex flex-col items-center gap-2 my-1">
                      <div className="text-5xl sm:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-pink-200 to-cyan-200 tracking-wider leading-none py-1">
                        {currentShowcase.zh}
                      </div>
                      <div className="flex items-center justify-center gap-2 flex-wrap">
                        <span className="text-lg font-mono-code font-black text-cyan-300">
                          {currentShowcase.pinyin}
                        </span>
                        <span className="px-2 py-0.5 rounded-lg bg-pink-500/20 border border-pink-400/35 text-pink-200 text-[11px] font-bold">
                          Äá»c Viá»‡t: "{currentShowcase.viPhonetic}"
                        </span>
                      </div>
                      {currentShowcase.zhTrad !== currentShowcase.zh && (
                        <div className="text-[11px] text-purple-200 font-bold">
                          Phá»“n thá»ƒ: <span className="text-white text-sm">{currentShowcase.zhTrad}</span>
                        </div>
                      )}
                      <div className="p-2.5 rounded-2xl bg-slate-950/65 border border-white/10 w-full max-w-xs space-y-0.5">
                        <div className="text-xs sm:text-sm font-bold text-amber-200">{currentShowcase.zhEx}</div>
                        <div className="text-[11px] text-slate-300">{currentShowcase.zhExVi}</div>
                      </div>
                    </div>

                    <div className="w-full flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          trigger3DSparkleBurst(e.clientX, e.clientY, 8);
                          speakChineseWord(currentShowcase.zh);
                        }}
                        className="btn-3d-kawaii flex-1 py-2.5 px-3 rounded-2xl bg-gradient-to-r from-amber-400 to-rose-500 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Volume2 className="w-4 h-4 shrink-0" />
                        <span>Nghe Giá»ng Trung ðŸ”Š</span>
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleFlipCard(e);
                        }}
                        className="btn-3d-kawaii py-2.5 px-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white font-black text-xs flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <RotateCw className="w-3.5 h-3.5 shrink-0" />
                        <span>Láº­t Láº¡i</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive Dots Indicator */}
            <div className="flex items-center justify-center gap-2 mt-3.5">
              {HERO_3D_SHOWCASE_WORDS.map((item, idx) => (
                <button
                  key={item.enKey}
                  type="button"
                  onClick={() => {
                    setIsCardFlipped(false);
                    setShowcaseIdx(idx);
                  }}
                  className={`h-2.5 rounded-full transition-all cursor-pointer ${idx === showcaseIdx
                    ? 'w-7 bg-gradient-to-r from-pink-400 via-purple-400 to-cyan-400 shadow-[0_0_12px_rgba(244,114,182,0.75)]'
                    : 'w-2.5 bg-white/25 hover:bg-white/50'
                    }`}
                  title={item.enKey}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Symmetric 4-Module Quick Launch Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 w-full mt-9 sm:mt-11">
          {[
            { tab: 'flashcards', icon: 'ðŸ“š', title: '1,500 Tá»« Anh 3D', sub: 'Pixar 3D & IPA chuáº©n', border: 'border-cyan-400/45', accent: 'text-cyan-300' },
            { tab: 'chinese_dict', icon: 'ðŸ€„', title: '2,310 Tá»« Trung HSK', sub: '100 bÃ i 3.0 & 100 Ä‘á»', border: 'border-rose-400/45', accent: 'text-rose-300' },
            { tab: 'co_study', icon: 'ðŸ‘¥', title: 'Há»c & ChÆ¡i 2 MÃ¡y', sub: 'WebRTC P2P Real-Time', border: 'border-emerald-400/45', accent: 'text-emerald-300' },
            { tab: 'zh_flip_game', icon: 'ðŸŽ´', title: 'Láº­t Tháº» Song Ngá»¯ 3D', sub: '10 cáº¥p + AI Panda ðŸ¼', border: 'border-pink-400/45', accent: 'text-pink-300' }
          ].map((m) => (
            <button
              key={m.tab}
              type="button"
              onClick={(e) => {
                trigger3DSparkleBurst(e.clientX, e.clientY, 8);
                handleNav(m.tab);
              }}
              className={`studio-card p-3.5 sm:p-4 rounded-2xl border ${m.border} text-center cursor-pointer flex flex-col items-center justify-center gap-1`}
            >
              <span className="text-2xl sm:text-3xl">{m.icon}</span>
              <span className="text-xs sm:text-sm font-black text-white">{m.title}</span>
              <span className={`text-[10px] sm:text-[11px] font-bold ${m.accent}`}>{m.sub}</span>
            </button>
          ))}
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 3. REAL-TIME SYSTEM METRICS 3D RIBBON                                 */}
      {/* ===================================================================== */}
      <section id="stats" className="py-10 sm:py-14 px-3 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-white/10">
        <div className="text-center space-y-2 mb-8">
          <div className="clay-3d-pill inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-amber-200 text-xs font-black uppercase">
            <Trophy className="w-3.5 h-3.5 text-amber-300" />
            <span>QUY MÃ” Há»† THá»NG SONG NGá»® {APP_VERSION} 3D</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-white font-heading">
            Há»‡ Sinh ThÃ¡i Tri Thá»©c Song Ngá»¯ Thá»±c Chiáº¿n
          </h2>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          {[
            { num: '1,500', title: 'Tá»« Vá»±ng Anh 3D', sub: 'L1â€“L6 & 4 BÃ¡ch Khoa', grad: 'from-cyan-300 to-blue-400' },
            { num: '2,310', title: 'Tá»« Trung HSK 3.0', sub: 'Báº­c 1â€“9 & Du há»c CSC', grad: 'from-rose-300 to-amber-300' },
            { num: '100 BÃ i', title: 'GiÃ¡o TrÃ¬nh 3.0', sub: '500 bÃ i táº­p & 100 Ä‘á»', grad: 'from-amber-300 to-yellow-300' },
            { num: '532+', title: 'Icon 3D Pixar', sub: 'Minh há»a Anh & Trung', grad: 'from-emerald-300 to-teal-300' },
            { num: '18 Trang', title: 'Poster & 3D Book', sub: 'LÃ½ thuyáº¿t A0â€“C2 / HSK', grad: 'from-purple-300 to-indigo-300' },
            { num: 'Live DB', title: 'SQLite & SRS AI', sub: 'Cloudflare Edge Real', grad: 'from-pink-300 to-rose-300' }
          ].map((st) => (
            <div
              key={st.title}
              className="studio-card p-4 sm:p-5 rounded-3xl text-center flex flex-col items-center justify-center space-y-1"
            >
              <div className={`text-2xl sm:text-3xl font-black font-heading text-transparent bg-clip-text bg-gradient-to-r ${st.grad}`}>
                {st.num}
              </div>
              <div className="text-xs font-black text-white">{st.title}</div>
              <div className="text-[11px] text-slate-300 font-medium">{st.sub}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 4. DUAL-ECOSYSTEM INTERACTIVE 3D CURRICULUM EXPLORER                  */}
      {/* ===================================================================== */}
      <section id="curriculum" className="py-10 sm:py-16 px-3 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-white/10">
        <div className="text-center space-y-3 mb-8 sm:mb-10">
          <div className="clay-3d-pill inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-purple-200 text-xs font-black uppercase">
            <GraduationCap className="w-4 h-4 text-pink-300" />
            <span>CHÆ¯Æ NG TRÃŒNH ÄÃ€O Táº O SONG NGá»® QUá»C Táº¾</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-white font-heading">
            KhÃ¡m PhÃ¡ Trá»n Bá»™ Lá»™ TrÃ¬nh Anh Ngá»¯ 3D &amp; Tiáº¿ng Trung HSK 3.0
          </h2>

          {/* Interactive 3D Track Switcher */}
          <div className="inline-flex items-center justify-center p-1.5 rounded-2xl bg-slate-900/90 border border-pink-300/30 gap-1.5 shadow-xl mt-2">
            <button
              type="button"
              onClick={() => setCurriculumTab('english')}
              className={`px-4 sm:px-6 py-2.5 rounded-xl text-xs sm:text-sm font-black transition cursor-pointer ${curriculumTab === 'english'
                ? 'bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500 text-slate-950 shadow-lg'
                : 'text-slate-300 hover:text-white'
                }`}
            >
              ðŸ‡¬ðŸ‡§ 10 Cáº¥p Äá»™ Anh Ngá»¯ (1,500 Tá»«)
            </button>
            <button
              type="button"
              onClick={() => setCurriculumTab('chinese')}
              className={`px-4 sm:px-6 py-2.5 rounded-xl text-xs sm:text-sm font-black transition cursor-pointer ${curriculumTab === 'chinese'
                ? 'bg-gradient-to-r from-rose-400 via-pink-500 to-amber-400 text-slate-950 shadow-lg'
                : 'text-slate-300 hover:text-white'
                }`}
            >
              ðŸ‡¨ðŸ‡³ Há»‡ Sinh ThÃ¡i HSK 3.0 (2,310 Tá»«)
            </button>
          </div>
        </div>

        {curriculumTab === 'english' ? (
          <div className="space-y-5">
            {[ENGLISH_LEVEL_CARDS.slice(0, 6), ENGLISH_LEVEL_CARDS.slice(6)].map((group, gIdx) => (
              <div
                key={gIdx}
                className={`grid grid-cols-1 sm:grid-cols-2 ${group.length === 6 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'
                  } gap-4 sm:gap-5`}
              >
                {group.map((lvl) => (
                  <button
                    type="button"
                    key={lvl.id}
                    onClick={() => {
                      try { sessionStorage.setItem('kids_target_level', lvl.id); } catch { }
                      handleNav('flashcards');
                    }}
                    className={`studio-card p-5 sm:p-6 rounded-3xl border ${lvl.border} flex flex-col justify-between cursor-pointer group text-left w-full`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3.5">
                        <span className="text-3xl p-2 rounded-2xl bg-slate-950/85 border border-white/15 shadow-inner vocab-emoji">
                          {lvl.icon}
                        </span>
                        <div className="flex items-center gap-1.5 flex-wrap justify-end">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${lvl.badge}`}>
                            {lvl.units}
                          </span>
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase bg-slate-950/85 border border-white/15 text-white">
                            {lvl.count}
                          </span>
                        </div>
                      </div>
                      <h3 className="text-base sm:text-lg font-black text-white font-heading group-hover:text-pink-200 transition">
                        {lvl.title}
                      </h3>
                      <div className="text-xs font-semibold text-cyan-200/80 mt-0.5">{lvl.subtitle}</div>
                      <p className="text-xs text-slate-300 leading-relaxed mt-2.5">{lvl.desc}</p>
                    </div>
                    <div className="pt-3.5 mt-4 border-t border-white/10 flex items-center justify-between text-xs font-black text-pink-300 group-hover:text-pink-200">
                      <span>Má»Ÿ Kho Tháº» 3D</span>
                      <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </button>
                ))}
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {CHINESE_ECOSYSTEM_CARDS.map((card) => (
              <div
                key={card.id}
                onClick={() => handleNav(card.tab)}
                className={`studio-card p-5 sm:p-6 rounded-3xl border ${card.border} flex flex-col justify-between cursor-pointer group text-center sm:text-left`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3.5">
                    <span className="text-3xl p-2.5 rounded-2xl bg-slate-950/85 border border-white/15 shadow-inner">
                      {card.icon}
                    </span>
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-black bg-amber-500/20 border border-amber-300/45 text-amber-200">
                      {card.badge}
                    </span>
                  </div>
                  <h3 className="text-base sm:text-lg font-black text-white font-heading group-hover:text-amber-200 transition">
                    {card.title}
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed mt-2.5">{card.desc}</p>
                </div>
                <div className="pt-3.5 mt-4 border-t border-white/10 flex items-center justify-between text-xs font-black text-amber-300 group-hover:text-amber-200">
                  <span>VÃ o Há»c Ngay</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ===================================================================== */}
      {/* 5. V10.0 CORE 3D & AI ARCHITECTURE BENTO GRID                         */}
      {/* ===================================================================== */}
      <section id="features" className="py-10 sm:py-16 px-3 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-white/10">
        <div className="text-center space-y-2 mb-10">
          <div className="clay-3d-pill inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-pink-200 text-xs font-black uppercase">
            <Cpu className="w-3.5 h-3.5 text-cyan-300" />
            <span>KIáº¾N TRÃšC CÃ”NG NGHá»† 3D &amp; SÆ¯ PHáº M Äá»ˆNH CAO</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-white font-heading">
            6 Trá»¥ Cá»™t Äá»™t PhÃ¡ Cá»§a Kids Academy Pro {APP_VERSION}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[
            {
              icon: 'ðŸŽ¤',
              title: 'AI Cháº¥m PhÃ¡t Ã‚m & Gia SÆ° Song Ngá»¯',
              border: 'border-pink-400/40',
              desc: 'Láº¯ng nghe giá»ng bÃ© qua micro, phÃ¢n tÃ­ch Ã¢m vá»‹ IPA/Pinyin vÃ  tráº£ lá»i tá»©c thÃ¬ vá»›i Gia SÆ° AI song ngá»¯ Anh â€“ Trung thÃ´ng minh.'
            },
            {
              icon: 'ðŸ§ ',
              title: 'TrÃ­ Nhá»› DÃ i Háº¡n SRS SuperMemo SM-2',
              border: 'border-purple-400/40',
              desc: 'Tá»± Ä‘á»™ng tÃ­nh thá»i Ä‘iá»ƒm vÃ ng Ã´n láº¡i trÆ°á»›c khi quÃªn, káº¿t há»£p 10 Danh Hiá»‡u Song Ngá»¯ vÃ  4 Nhiá»‡m Vá»¥ NgÃ y táº¡o thÃ³i quen há»c tá»± giÃ¡c.'
            },
            {
              icon: 'ðŸŒ',
              title: 'Há»c ÄÃ´i & Äáº¥u TrÆ°á»ng 2 MÃ¡y WebRTC',
              border: 'border-cyan-400/40',
              desc: 'Káº¿t ná»‘i 2 thiáº¿t bá»‹ tháº­t thá»i gian thá»±c báº±ng mÃ£ phÃ²ng: cÃ¹ng láº­t tháº» 3D, Ä‘á»‘ nhanh Pop-Quiz vÃ  tháº£ cáº£m xÃºc sá»‘ng Ä‘á»™ng.'
            },
            {
              icon: 'ðŸ›¡ï¸',
              title: 'KhÃ³a Tráº» Em Kiosk & Zero-Loss Vault',
              border: 'border-emerald-400/40',
              desc: 'KhÃ³a táº­p trung 1 bÃ i há»c vá»›i nÃºt má»Ÿ khÃ³a riÃªng cho phá»¥ huynh trÃªn iPhone/Web; tá»± sao lÆ°u IndexedDB + Cloud chá»‘ng máº¥t dá»¯ liá»‡u.'
            },
            {
              icon: 'ðŸŽ¬',
              title: 'Há»c Viá»‡n Video HD & SÃ¡ch Láº­t 3D',
              border: 'border-amber-400/40',
              desc: '16+ video bÃ i giáº£ng song ngá»¯ chá»n lá»c, 18 Poster khá»• lá»›n vÃ  bá»™ SÃ¡ch Láº­t 3D LÃ½ Thuyáº¿t A0â€“C2 / HSK 1â€“9 siÃªu trá»±c quan.'
            },
            {
              icon: 'âš™ï¸',
              title: 'Quáº£n Trá»‹ Há»‡ Thá»‘ng Live Cloudflare SQLite',
              border: 'border-indigo-400/40',
              desc: 'Admin báº­t/táº¯t phÃ¢n há»‡, phÃ¡t thÃ´ng bÃ¡o toÃ n cáº§u, chá»‰nh sá»­a tá»« vá»±ng tháº­t vÃ  quáº£n lÃ½ há»c viÃªn trá»±c tiáº¿p trÃªn Edge SQLite Durable Object.'
            }
          ].map((feat) => (
            <div
              key={feat.title}
              className={`studio-card p-6 rounded-3xl border ${feat.border} text-center sm:text-left flex flex-col items-center sm:items-start space-y-3`}
            >
              <div className="w-13 h-13 p-2.5 rounded-2xl bg-slate-950/85 border border-white/15 flex items-center justify-center text-3xl shadow-inner">
                {feat.icon}
              </div>
              <h3 className="text-base sm:text-lg font-black text-white font-heading">{feat.title}</h3>
              <p className="text-xs text-slate-300 leading-relaxed">{feat.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 6. 3 INTERACTIVE VECTOR GALLERIES + PRINT & EXCEL STUDIO              */}
      {/* ===================================================================== */}
      <section id="exports" className="py-10 sm:py-16 px-3 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-white/10 space-y-10">
        <div className="text-center space-y-2">
          <div className="clay-3d-pill inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-cyan-200 text-xs font-black uppercase">
            <Palette className="w-3.5 h-3.5 text-cyan-300" />
            <span>3 PHÃ’NG TRIá»‚N LÃƒM VECTOR SVG &amp; XUáº¤T TÃ€I LIá»†U IN áº¤N</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-white font-heading">
            Tráº£i Nghiá»‡m Trá»±c Quan &amp; Há»c Táº¡i BÃ n Chuáº©n SÃ¡ch Quá»‘c Táº¿
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              icon: 'ðŸ¦',
              badge: '120 LoÃ i Sinh Váº­t',
              title: 'Triá»ƒn LÃ£m Äá»™ng Thá»±c Váº­t',
              desc: '58 Vector SVG váº½ riÃªng tá»«ng loÃ i thÃº, chim, cÃ´n trÃ¹ng, hoa quÃ½ & náº¥m dÆ°á»£c liá»‡u cÃ³ phÃ¡t Ã¢m báº£n ngá»¯.',
              href: '/flora_fauna_gallery.html',
              btnLabel: 'Má»Ÿ Triá»ƒn LÃ£m Sinh Váº­t',
              border: 'border-emerald-400/45',
              btnCls: 'from-emerald-400 to-teal-400 text-slate-950'
            },
            {
              icon: 'ðŸŽ¨',
              badge: '120 Sáº¯c ThÃ¡i HEX',
              title: 'Triá»ƒn LÃ£m Sáº¯c MÃ u Tháº¿ Giá»›i',
              desc: 'Ruby, Sapphire, Ngá»c BÃ­ch, Pastel, Neon kÃ¨m mÃ£ mÃ u HEX chuáº©n há»™i há»a vÃ  Ã¢m thanh Ä‘á»c chuáº©n.',
              href: '/colors_gallery.html',
              btnLabel: 'Má»Ÿ Triá»ƒn LÃ£m Sáº¯c MÃ u',
              border: 'border-fuchsia-400/45',
              btnCls: 'from-fuchsia-500 to-pink-500 text-white'
            },
            {
              icon: 'ðŸ”¢',
              badge: '120 KhÃ¡i Niá»‡m Sá»‘ Há»c',
              title: 'Triá»ƒn LÃ£m Sá»‘ Äáº¿m & La MÃ£',
              desc: 'Sá»‘ Ä‘áº¿m 0â€“100, triá»‡u, tá»·, vÃ´ cá»±c, sá»‘ thá»© tá»± 1stâ€“100th, phÃ¢n sá»‘ vÃ  chá»¯ sá»‘ La MÃ£ Iâ€“M siÃªu dá»… hiá»ƒu.',
              href: '/numbers_gallery.html',
              btnLabel: 'Má»Ÿ Triá»ƒn LÃ£m Sá»‘ Há»c',
              border: 'border-amber-400/45',
              btnCls: 'from-amber-400 to-orange-400 text-slate-950'
            }
          ].map((gal) => (
            <div
              key={gal.href}
              className={`studio-card rounded-3xl p-6 border ${gal.border} flex flex-col justify-between text-center sm:text-left`}
            >
              <div>
                <div className="flex items-center justify-between mb-3.5">
                  <span className="text-4xl">{gal.icon}</span>
                  <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase bg-white/10 text-white border border-white/20">
                    {gal.badge}
                  </span>
                </div>
                <h3 className="text-lg font-black text-white font-heading">{gal.title}</h3>
                <p className="text-xs text-slate-300 leading-relaxed mt-2">{gal.desc}</p>
              </div>
              <a
                href={gal.href}
                target="_blank"
                rel="noreferrer"
                className={`btn-3d-kawaii mt-5 w-full py-3 rounded-2xl bg-gradient-to-r ${gal.btnCls} font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer`}
              >
                <span>{gal.btnLabel}</span>
                <ExternalLink className="w-4 h-4 shrink-0" />
              </a>
            </div>
          ))}
        </div>

        {/* Downloads Glass Panel */}
        <div className="studio-surface rounded-3xl p-6 sm:p-10 flex flex-col lg:flex-row items-center justify-between gap-6 text-center lg:text-left">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 text-xs font-black uppercase">
              <Download className="w-3.5 h-3.5" />
              <span>XUáº¤T Báº¢N TÃ€I LIá»†U Há»ŒC Táº I BÃ€N</span>
            </div>
            <h3 className="text-xl sm:text-3xl font-black text-white font-heading">
              Táº£i ToÃ n Bá»™ CSDL Excel 14 Sheets &amp; SÃ¡ch BÃ i Táº­p Word In MÃ u
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Äá»“ng bá»™ chuáº©n 1,500 tá»« vá»±ng Tiáº¿ng Anh 3D kÃ¨m IPA, nghÄ©a tiáº¿ng Viá»‡t vÃ  bÃ i táº­p A4 sáºµn sÃ ng in cho bÃ© luyá»‡n viáº¿t hÃ ng ngÃ y.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full lg:w-auto shrink-0">
            <a
              href="/Kids_English_Vocabulary_Full_Database.xlsx"
              download
              className="btn-3d-kawaii w-full px-6 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-400 text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap touch-anchor-btn"
            >
              <FileSpreadsheet className="w-4 h-4 shrink-0" />
              <span>Táº£i Excel (.xlsx)</span>
            </a>
            <a
              href="/Kids_English_V6_Full_Vocab_Exercises.docx"
              download
              className="btn-3d-kawaii w-full px-6 py-3.5 rounded-2xl bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap touch-anchor-btn"
            >
              <FileText className="w-4 h-4 shrink-0" />
              <span>Táº£i SÃ¡ch Word (.docx)</span>
            </a>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 7. GRAND V10.0 3D FINAL CTA & FOOTER                                  */}
      {/* ===================================================================== */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto text-center">
        <div className="studio-surface rounded-3xl p-7 sm:p-12 space-y-5 flex flex-col items-center">
          <div className="relative flex items-center justify-center w-20 h-20">
            <div className="holo-3d-ring absolute inset-0 rounded-full border-2 border-pink-300/60" />
            <div className="icon-3d-float w-16 h-16 rounded-2xl overflow-hidden border-2 border-white/80 shadow-xl">
              <img src="/icons/icon-192.png" alt="Kids Academy" className="w-full h-full object-cover" />
            </div>
          </div>

          <h2 className="text-2xl sm:text-4xl font-black text-white font-heading">
            Sáºµn SÃ ng BÆ°á»›c VÃ o VÅ© Trá»¥ Há»c Táº­p Song Ngá»¯ 3D?
          </h2>

          <p className="text-xs sm:text-base text-slate-200 max-w-2xl font-medium">
            Chá»‰ 15 phÃºt má»—i ngÃ y cÃ¹ng <strong className="text-pink-300">Kids Academy Pro {APP_VERSION} 3D Studio</strong> giÃºp bÃ© tá»± tin phÃ¡t Ã¢m Tiáº¿ng Anh 3D &amp; chinh phá»¥c Tiáº¿ng Trung HSK 1â€“6 tháº­t nháº¹ nhÃ ng vÃ  vui nhá»™n!
          </p>

          <button
            type="button"
            onClick={(e) => {
              trigger3DSparkleBurst(e.clientX, e.clientY, 16);
              if (!isAuthenticated && onQuickLogin) {
                onQuickLogin('minh_anh');
              } else {
                handleNav('home');
              }
            }}
            className="btn-3d-kawaii px-8 sm:px-12 py-4 rounded-full text-sm sm:text-lg font-black text-slate-950 bg-gradient-to-r from-cyan-300 via-pink-300 to-amber-300 border-2 border-white flex items-center justify-center gap-2.5 cursor-pointer"
          >
            <Crown className="w-5 h-5 shrink-0" />
            <span>Báº®T Äáº¦U HÃ€NH TRÃŒNH SONG NGá»® 3D NGAY ðŸš€</span>
          </button>

          <div className="pt-4 border-t border-white/10 w-full flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-400 font-semibold">
            <span>âœ¨ Kids Academy Pro {APP_VERSION} â€¢ 3D Ultra Bilingual Studio</span>
            <span>â˜ï¸ Powered by Cloudflare Workers + SQLite Durable Objects</span>
          </div>
        </div>
      </section>
    </div>
  );
}
