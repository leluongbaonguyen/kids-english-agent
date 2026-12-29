import { useState, useEffect } from 'react';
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
  Crown,
  Film
} from 'lucide-react';
import VocabSmartIcon from './VocabSmartIcon.jsx';
import { getVocabIconUrl } from '../constants/vocabIcons.js';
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
import { trigger3DSparkleBurst } from './Global3DMotionEngine.jsx';
import { useLearnerIdentity } from '../services/learnerIdentityEngine.js';
import { ThemeMascotArt, useActiveLayoutMotif } from './ThemeMascotArt.jsx';
import { ThemeModeToggle } from './ThemeModeToggle.jsx';
import IntroMarketingVideoModal, { INTRO_VIDEO_POSTER } from './IntroMarketingVideoModal.jsx';
import { NewYear2027GreetingCard, NewYear2027MascotArt } from './NewYear2027FestiveLayer.jsx';
import { isNewYearThemeEnabled } from '../services/newYearThemeEngine.js';
import {
  STAGE_DIFFERENTIATION_PROFILES,
  BUYER_NEEDS_GUIDE
} from '../constants/fourStagesCommercialCatalog.js';
import { openSubscriptionUpgradeModal, formatVnd } from '../services/subscriptionTierEngine.js';

const HERO_3D_SHOWCASE_WORDS = [
  {
    enKey: 'lion',
    fallbackEmoji: '🦁',
    fallbackIpa: '/ˈlaɪən/',
    fallbackVi: 'con sư tử',
    fallbackEx: 'The brave lion roars across the golden savanna!',
    fallbackExVi: 'Chú sư tử dũng cảm gầm vang khắp thảo nguyên vàng!',
    zh: '狮子',
    zhTrad: '獅子',
    pinyin: 'shīzi',
    hanViet: 'SƯ TỬ',
    viPhonetic: 'sư chư',
    hsk: 3,
    zhEx: '狮子是草原之王。',
    zhExVi: 'Sư tử là chúa tể thảo nguyên.'
  },
  {
    enKey: 'rocket',
    fallbackEmoji: '🚀',
    fallbackIpa: '/ˈrɒkɪt/',
    fallbackVi: 'tên lửa vũ trụ',
    fallbackEx: 'The bright rocket flies up into the starry galaxy!',
    fallbackExVi: 'Chiếc tên lửa rực rỡ bay vút vào dải ngân hà đầy sao!',
    zh: '火箭',
    zhTrad: '火箭',
    pinyin: 'huǒjiàn',
    hanViet: 'HỎA TIỄN',
    viPhonetic: 'huổ chen',
    hsk: 4,
    zhEx: '火箭飞向美丽的太空！',
    zhExVi: 'Tên lửa bay hướng tới vũ trụ tuyệt đẹp!'
  },
  {
    enKey: 'rainbow',
    fallbackEmoji: '🌈',
    fallbackIpa: '/ˈreɪnbəʊ/',
    fallbackVi: 'cầu vồng rực rỡ',
    fallbackEx: 'Seven glowing colors dance in the rainbow after rain.',
    fallbackExVi: 'Bảy sắc màu lung linh nhảy múa trên cầu vồng sau mưa.',
    zh: '彩虹',
    zhTrad: '彩虹',
    pinyin: 'cǎihóng',
    hanViet: 'THẢI HỒNG',
    viPhonetic: 'xải húng',
    hsk: 4,
    zhEx: '雨后天空中出现了美丽的彩虹。',
    zhExVi: 'Sau cơn mưa trên bầu trời xuất hiện cầu vồng tuyệt đẹp.'
  },
  {
    enKey: 'apple',
    fallbackEmoji: '🍎',
    fallbackIpa: '/ˈæpl/',
    fallbackVi: 'quả táo đỏ',
    fallbackEx: 'I eat a sweet crunchy red apple every morning!',
    fallbackExVi: 'Mỗi sáng bé ăn một quả táo đỏ giòn ngọt!',
    zh: '苹果',
    zhTrad: '蘋果',
    pinyin: 'píngguǒ',
    hanViet: 'BÌNH QUẢ',
    viPhonetic: 'pính guổ',
    hsk: 1,
    zhEx: '我每天吃一个红苹果。',
    zhExVi: 'Mỗi ngày bé ăn một quả táo đỏ.'
  },
  {
    enKey: 'butterfly',
    fallbackEmoji: '🦋',
    fallbackIpa: '/ˈbʌtəflaɪ/',
    fallbackVi: 'chú bướm xinh',
    fallbackEx: 'A pastel butterfly flutters gently above the flower garden.',
    fallbackExVi: 'Chú bướm pastel bay nhẹ nhàng trên vườn hoa rực rỡ.',
    zh: '蝴蝶',
    zhTrad: '蝴蝶',
    pinyin: 'húdié',
    hanViet: 'HỒ ĐIỆP',
    viPhonetic: 'hú tiể',
    hsk: 5,
    zhEx: '花丛中飞着一只漂亮的蝴蝶。',
    zhExVi: 'Giữa khóm hoa có chú bướm xinh đẹp đang bay.'
  },
  {
    enKey: 'piano',
    fallbackEmoji: '🎹',
    fallbackIpa: '/piˈænəʊ/',
    fallbackVi: 'đàn dương cầm',
    fallbackEx: 'She plays a joyful melody on her crystal piano.',
    fallbackExVi: 'Bé đánh một giai điệu vui tươi trên cây đàn dương cầm.',
    zh: '钢琴',
    zhTrad: '鋼琴',
    pinyin: 'gāngqín',
    hanViet: 'CƯƠNG CẦM',
    viPhonetic: 'cang chín',
    hsk: 4,
    zhEx: '妹妹正在开心练习弹钢琴。',
    zhExVi: 'Em gái đang vui vẻ luyện tập chơi đàn dương cầm.'
  }
];

const ENGLISH_LEVEL_CARDS = [
  {
    id: 'L1',
    title: 'Level 1 • Khởi Động',
    subtitle: 'Starter Foundation (4–5 tuổi)',
    count: '143 Từ 3D',
    units: '15 Units',
    border: 'border-amber-400/45',
    badge: 'bg-amber-500/20 text-amber-200 border border-amber-400/35',
    icon: '🌱',
    desc: 'Bảng chữ cái, gia đình, thú cưng dễ thương, sắc màu nền tảng và đồ chơi thân thuộc.'
  },
  {
    id: 'L2',
    title: 'Level 2 • Cơ Bản',
    subtitle: 'Elementary (5–7 tuổi)',
    count: '142 Từ 3D',
    units: '15 Units',
    border: 'border-sky-400/45',
    badge: 'bg-sky-500/20 text-sky-200 border border-sky-400/35',
    icon: '🏫',
    desc: 'Trường lớp, dụng cụ học tập, hoạt động hàng ngày, cảm xúc biểu cảm và đồ uống.'
  },
  {
    id: 'L3',
    title: 'Level 3 • Mở Rộng',
    subtitle: 'Expanding World (7–9 tuổi)',
    count: '137 Từ 3D',
    units: '15 Units',
    border: 'border-emerald-400/45',
    badge: 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/35',
    icon: '🌿',
    desc: 'Thiên nhiên 4 mùa, thời tiết, phương tiện giao thông, nội thất gia đình và ẩm thực.'
  },
  {
    id: 'L4',
    title: 'Level 4 • Nâng Cao',
    subtitle: 'Advanced Horizons (8–10 tuổi)',
    count: '147 Từ 3D',
    units: '15 Units',
    border: 'border-purple-400/45',
    badge: 'bg-purple-500/20 text-purple-200 border border-purple-400/35',
    icon: '🚀',
    desc: 'Nghề nghiệp ước mơ, đô thị hiện đại, danh thắng thế giới, thể thao và nghệ thuật.'
  },
  {
    id: 'L5',
    title: 'Level 5 • Tiên Phong',
    subtitle: 'Pioneer Science (10–12 tuổi)',
    count: '131 Từ 3D',
    units: '15 Units',
    border: 'border-rose-400/45',
    badge: 'bg-rose-500/20 text-rose-200 border border-rose-400/35',
    icon: '🔬',
    desc: 'Khoa học tự nhiên, hệ mặt trời vũ trụ, đại dương sâu thẳm, sinh học và phát minh.'
  },
  {
    id: 'L6',
    title: 'Level 6 • Quốc Tế',
    subtitle: 'Cambridge Mastery (12+ tuổi)',
    count: '125 Từ 3D',
    units: '15 Units',
    border: 'border-cyan-400/45',
    badge: 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/35',
    icon: '🌍',
    desc: 'Hội nhập toàn cầu, văn hóa đa quốc gia, kỹ năng thế kỷ 21, chuẩn Cambridge.'
  },
  {
    id: 'BIO',
    title: 'Bách Khoa Sinh Vật',
    subtitle: 'Flora & Fauna World',
    count: '114 Loài',
    units: '10 Units',
    border: 'border-green-400/45',
    badge: 'bg-green-500/20 text-green-200 border border-green-400/35',
    icon: '🦁',
    desc: 'Thú ăn thịt, chim di cư, côn trùng thụ phấn, hoa quý & nấm dược liệu kèm 58 SVG.'
  },
  {
    id: 'COLOR',
    title: 'Sắc Màu Toàn Cầu',
    subtitle: 'Colors Encyclopedia',
    count: '115 Sắc Thái',
    units: '10 Units',
    border: 'border-fuchsia-400/45',
    badge: 'bg-fuchsia-500/20 text-fuchsia-200 border border-fuchsia-400/35',
    icon: '🎨',
    desc: '115 màu hội họa & quang học (Ruby, Sapphire, Pastel, Neon) kèm mã HEX chuẩn.'
  },
  {
    id: 'NUM',
    title: 'Số Đếm & Thứ Tự',
    subtitle: 'Numbers & Ordinals',
    count: '118 Khái Niệm',
    units: '10 Units',
    border: 'border-yellow-400/45',
    badge: 'bg-yellow-500/20 text-yellow-200 border border-yellow-400/35',
    icon: '🔢',
    desc: 'Số đếm, số lớn (Million, Infinity), số thứ tự 1st–100th, phân số và La Mã I–M.'
  },
  {
    id: 'ENC',
    title: 'Thế Giới Kỳ Thú',
    subtitle: 'World Encyclopedia',
    count: '230 Từ 3D',
    units: '20 Units',
    border: 'border-indigo-400/45',
    badge: 'bg-indigo-500/20 text-indigo-200 border border-indigo-400/35',
    icon: '🪐',
    desc: 'Khủng long tiền sử, vũ trụ thiên hà, nhạc cụ, siêu xe, kỳ quan và phẩm chất đẹp.'
  }
];

const CHINESE_ECOSYSTEM_CARDS = [
  {
    id: 'hsk_dict',
    tab: 'chinese_dict',
    icon: '🀄',
    title: 'Từ Điển 3D & Kho 11,000 Từ HSK 1–9',
    badge: '2,330 3D + 11k CTI 2025',
    border: 'border-rose-400/50',
    desc: 'Bộ 2,330 thẻ 3D cute kèm trọn bộ 11,000 từ & 3,088 chữ Hán HSK 1–9 chuẩn 11/2025, Hán–Việt đa âm & SRS.'
  },
  {
    id: 'hsk30_curr',
    tab: 'chinese_dict',
    icon: '📚',
    title: '100 Bài Giáo Trình HSK 3.0',
    badge: '500 Bài Tập Thực Hành',
    border: 'border-amber-400/50',
    desc: 'Giáo trình chuẩn HSK 3.0 mới nhất (Bậc 1–9), hội thoại thực tế, audio bản ngữ và bài tập chấm điểm.'
  },
  {
    id: 'hsk_exam',
    tab: 'chinese_dict',
    icon: '📝',
    title: 'Phòng Thi CBT HSK 1–9 & 100 Đề HSK',
    badge: 'Đủ 5 Kỹ Năng + Sổ Câu Sai',
    border: 'border-cyan-400/50',
    desc: 'Phòng thi CBT mô phỏng chuẩn CTI HSK 1 → 9 (Nghe – Đọc – Viết – Dịch Việt/Trung – Khẩu ngữ), Sổ Câu Sai & Du học CSC.'
  },
  {
    id: 'zh_writing',
    tab: 'chinese_writing',
    icon: '✍️',
    title: 'Tập Viết Từng Nét & 214 Bộ Thủ',
    badge: 'Lưới Mễ Tự Cách 米',
    border: 'border-emerald-400/50',
    desc: 'Hướng dẫn thứ tự nét bút thư pháp trực quan trên ô Mễ Tự Cách cùng trọn bộ 214 Bộ Thủ Khang Hy.'
  },
  {
    id: 'zh_theory',
    tab: 'chinese_theory',
    icon: '🏮',
    title: 'Bách Khoa Lý Thuyết Trung',
    badge: 'Sách Lật 3D HSK 1–9',
    border: 'border-purple-400/50',
    desc: 'Hệ thống ngữ pháp, lượng từ, bổ ngữ, câu chữ 把/被 và bí kíp giao tiếp trình bày dạng Flip-Book 3D.'
  },
  {
    id: 'zh_arena',
    tab: 'super_arena',
    icon: '🧠',
    title: 'Đấu Trường Siêu Trí Tuệ Song Ngữ',
    badge: '26,000+ Bài • 8 Siêu Game',
    border: 'border-pink-400/50',
    desc: '6 chế độ bài tập chuẩn cấu trúc & 8 Siêu Game 3D (Cờ Tỉ Phú, Chinh Phục Tháp, Khủng Long) cho cả Anh – Trung.'
  }
];

export default function LandingIntroHero({
  onEnterApp,
  onNavigateTab,
  onOpenAuth,
  onQuickLogin,
  isAuthenticated,
  currentActor,
  liveConfig,
  addToast
}) {
  const learner = useLearnerIdentity(null, currentActor);
  const activeMotif = useActiveLayoutMotif();
  const [introVideoOpen, setIntroVideoOpen] = useState(true);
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

  const matchedEnglishVocab = {
    word: currentShowcase.enKey,
    icon3dUrl: getVocabIconUrl(null, currentShowcase.enKey),
    image: currentShowcase.fallbackEmoji,
    ipa: currentShowcase.fallbackIpa,
    meaning: currentShowcase.fallbackVi,
    example: currentShowcase.fallbackEx,
    exampleVi: currentShowcase.fallbackExVi,
    level: 'L1'
  };

  const liveSys = liveConfig?.systemConfig || {};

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
      addToast?.('🔗 Đã sao chép đường dẫn Học Viện Song Ngữ 3D!', 'success');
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

  const handleEnterAcademy = () => {
    if (!isAuthenticated && onQuickLogin) {
      onQuickLogin('minh_anh');
    } else if (onEnterApp) {
      onEnterApp();
    } else {
      handleNav('home');
    }
  };

  return (
    <div className="relative z-10 w-full min-h-screen min-h-[100dvh] bg-transparent text-white font-sans overflow-x-clip selection:bg-pink-500 selection:text-white pb-24 sm:pb-16">
      {/* AUTO-PLAYING COMMERCIAL INTRO VIDEO OVERLAY (WITH INSTANT SKIP) */}
      <IntroMarketingVideoModal
        isOpen={introVideoOpen}
        onSkip={() => setIntroVideoOpen(false)}
        onEnterApp={handleEnterAcademy}
        appName={liveSys.appName || 'KIDS ACADEMY PRO'}
      />

      {/* ===================================================================== */}
      {/* 1. STICKY 3D KAWAII GLASS NAVIGATION HEADER (EVENLY ALIGNED FULL WIDTH) */}
      {/* ===================================================================== */}
      <header
        data-landing-header-even="true"
        className="landing-intro-header sticky top-0 z-40 w-full bg-[#0b071e]/94 border-b border-pink-300/25 shadow-sm pt-[env(safe-area-inset-top,0px)]"
        style={{ contain: 'layout style' }}
      >
        <div className="w-full max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 py-2.5 flex flex-col gap-2.5">
          {/* Tier 1: Brand Left · Evenly Distributed Action Strip Right (Zero Lopsided Empty Space!) */}
          <div className="w-full flex flex-col xl:flex-row xl:items-center xl:justify-between gap-2.5">
            <button
              type="button"
              onClick={() => handleNav('home')}
              className="flex items-center justify-center xl:justify-start gap-2.5 sm:gap-3 cursor-pointer select-none group min-w-0 text-left shrink-0"
            >
              <div className="relative flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center group-hover:scale-105 transition-transform">
                <ThemeMascotArt motifId={activeMotif.id} size={42} showGlow />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="landing-intro-brand text-sm sm:text-lg lg:text-xl font-black tracking-tight font-heading bg-gradient-to-r from-white via-pink-200 to-cyan-200 bg-clip-text text-transparent whitespace-nowrap">
                    {liveSys.appName || 'KIDS ACADEMY PRO'}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-pink-500/30 via-purple-500/30 to-cyan-500/30 border border-pink-300/60 text-pink-100 text-[10px] font-black uppercase tracking-wider whitespace-nowrap shrink-0 shadow">
                    ✨ 3D Studio
                  </span>
                </div>
                <p className="text-[10px] sm:text-[11px] text-slate-300 font-semibold hidden sm:block truncate max-w-md">
                  Học Viện Song Ngữ 3D Toàn Diện • 1,500 Từ Anh 3D • 2,310 Từ Trung HSK 3.0
                </p>
              </div>
            </button>

            <div
              data-landing-action-bar="true"
              className="w-full xl:w-auto grid grid-cols-2 sm:flex sm:flex-wrap xl:flex-nowrap items-center justify-center sm:justify-between xl:justify-end gap-2 shrink-0"
            >
              <button
                type="button"
                data-intro-replay-video-btn="true"
                onClick={() => setIntroVideoOpen(true)}
                className="inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-xl text-xs font-black rose-btn-soft hover:brightness-110 transition cursor-pointer whitespace-nowrap shrink-0 touch-anchor-btn shadow"
                title="Mở xem Video Giới Thiệu Chính Thức"
              >
                <Film className="w-3.5 h-3.5 text-pink-300 shrink-0" />
                <span>Xem Video</span>
              </button>

              <div className="flex items-center justify-center shrink-0">
                <ThemeModeToggle variant="segmented" size="sm" />
              </div>

              {!isAuthenticated ? (
                <button
                  type="button"
                  onClick={() => (onOpenAuth ? onOpenAuth() : handleNav('auth'))}
                  className="h-9 px-3.5 rounded-xl text-xs font-black bg-[#190f2e]/90 hover:bg-pink-500/20 text-pink-100 border border-pink-300/45 transition cursor-pointer inline-flex items-center justify-center gap-1.5 shadow-md whitespace-nowrap shrink-0 touch-anchor-btn"
                >
                  <span>🔑</span>
                  <span>Đăng Nhập</span>
                </button>
              ) : (
                <div className="hidden sm:inline-flex h-9 items-center justify-center gap-2 px-3 rounded-xl bg-pink-500/15 border border-pink-300/40 text-pink-100 text-xs font-black whitespace-nowrap shrink-0">
                  <span>{accountInfo.avatar} {accountInfo.displayName}</span>
                  <span className="text-amber-300">⭐ {progressSnap.stars}</span>
                  <span className="text-emerald-300">🔥 {attendanceInfo.streakDays}d</span>
                </div>
              )}

              <button
                type="button"
                onClick={handleCopyShare}
                className="inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-xl text-xs font-bold bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-white/15 transition cursor-pointer whitespace-nowrap shrink-0 touch-anchor-btn"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" /> : <ExternalLink className="w-3.5 h-3.5 shrink-0" />}
                <span>{copiedLink ? 'Đã sao chép!' : 'Chia Sẻ'}</span>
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
                className="col-span-2 sm:col-span-1 rose-btn-primary h-9 px-4 sm:px-5 rounded-full text-xs sm:text-sm font-black cursor-pointer inline-flex items-center justify-center gap-1.5 group whitespace-nowrap shrink-0 touch-anchor-btn hover:brightness-110 transition"
              >
                <span>{isAuthenticated ? 'Vào Trung Tâm 3D' : 'Vào Học Ngay 3D'}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform shrink-0" />
              </button>
            </div>
          </div>

          {/* Tier 2: Evenly Divided 5-Column Anchor Bar */}
          <nav
            aria-label="Mục giới thiệu"
            className="hidden md:grid grid-cols-5 gap-2 pt-2 border-t border-white/[0.08] w-full text-xs font-bold text-slate-200"
          >
            {[
              { id: 'hero-3d', label: '✨ Sân Khấu 3D Tương Tác' },
              { id: 'stats', label: '🏆 Quy Mô 3,810+ Từ' },
              { id: 'curriculum', label: '📚 Lộ Trình Anh & HSK 3.0' },
              { id: 'features', label: '⚡ Công Nghệ 3D & AI' },
              { id: 'exports', label: '📥 Triển Lãm & Tài Liệu' }
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => document.getElementById(item.id)?.scrollIntoView({ behavior: 'smooth' })}
                className="w-full py-1.5 px-2.5 rounded-xl bg-white/[0.04] hover:bg-pink-500/20 border border-white/[0.08] hover:border-pink-300/45 text-center hover:text-pink-100 transition cursor-pointer whitespace-nowrap truncate"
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
          <div className="px-4 py-2 rounded-2xl bg-gradient-to-r from-pink-500/20 via-purple-500/25 to-cyan-500/20 border border-pink-300/45 text-center text-xs font-bold text-pink-100 shadow-lg ">
            📢 {liveSys.announcementText}
          </div>
        </div>
      )}

      {/* Tân Xuân Đinh Mùi 2027 Official Hero Banner with Bé Kim Dương Mascot */}
      <div className="max-w-6xl mx-auto px-3 sm:px-6 mt-3">
        <NewYear2027GreetingCard />
      </div>

      {/* ===================================================================== */}
      {/* 2. V10.0 3D ULTRA STUDIO HERO STAGE (INTERACTIVE 3D DIORAMA + CARDS)  */}
      {/* ===================================================================== */}
      <section
        id="hero-3d"
        className="relative pt-6 sm:pt-10 pb-12 sm:pb-16 px-3 sm:px-5 lg:px-6 w-full mx-auto"
      >
        {/* Main 2-Column Balanced 3D Hero Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
          {/* LEFT COLUMN (7 cols): Kawaii 3D Mascot Pedestal + Headline + Role Launchers */}
          <div className="lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-left space-y-5">
            {/* VIP Child Dedication + Live Edge Sync Status */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2">
              <div className="clay-3d-pill inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-pink-100 text-xs font-black">
                <Heart className="w-3.5 h-3.5 text-pink-400 fill-pink-400 shrink-0" />
                <span>{learner.hasRealUser ? `Không Gian Học Song Ngữ Cá Nhân Hóa Cho ${learner.callNameCap}` : 'Học Viện Song Ngữ Anh – Trung 3D Chuẩn Quốc Tế'}</span>
                <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              </div>
              {liveConfig?.revision && (
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/45 text-emerald-300 text-[10px] font-mono-code font-black">
                  ● Live SQLite Rev #{liveConfig.revision}
                </span>
              )}
            </div>

            {/* Flagship Symmetrical Brand Hero Lockup */}
            <div className="tb-animated-frame relative w-full max-w-2xl rounded-3xl p-4 sm:p-5 bg-slate-900/80 border border-white/15 shadow-[0_18px_48px_rgba(15,23,42,0.5)]">
              <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-5">
                {/* 3D Photorealistic Active Theme Mascot Pedestal */}
                <div className="relative flex items-center justify-center w-22 h-22 sm:w-24 sm:h-24 shrink-0" title={`${activeMotif.mascotName} — ${activeMotif.name}`}>
                  <div className="holo-3d-ring absolute inset-0 rounded-full border-2 border-pink-300/60 shadow-[0_0_20px_rgba(244,114,182,0.45)]" />
                  <div className="holo-3d-ring-alt absolute inset-1 rounded-full border-2 border-cyan-300/50 shadow-[0_0_18px_rgba(56,189,248,0.4)]" />
                  <div className="icon-3d-float relative flex items-center justify-center">
                    {isNewYearThemeEnabled() ? (
                      <NewYear2027MascotArt size={84} animated={true} showAura={true} />
                    ) : (
                      <ThemeMascotArt motifId={activeMotif.id} size={78} showGlow />
                    )}
                  </div>
                  <span
                    className={`absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full border border-white/80 text-[9px] font-black tracking-wider uppercase shadow-md whitespace-nowrap ${
                      isNewYearThemeEnabled()
                        ? 'bg-gradient-to-r from-red-700 via-amber-500 to-red-700 text-amber-50'
                        : 'bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-500 text-white'
                    }`}
                  >
                    {isNewYearThemeEnabled() ? '🐑 Kim Dương 2027' : `${activeMotif.mascotEmoji} ${activeMotif.mascotName}`}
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
                    <span className="block text-[clamp(1.32rem,2.6vw,2.2rem)] leading-[1.26] text-white">
                      HỌC VIỆN SONG NGỮ 3D
                    </span>
                    <span className="mt-1 flex flex-wrap items-center justify-center sm:justify-start gap-x-2 gap-y-0.5 text-[clamp(1.15rem,2.2vw,1.88rem)] leading-[1.32]">
                      <span className="shimmer-text-rainbow inline-block py-0.5 whitespace-nowrap">
                        ANH NGỮ
                      </span>
                      <span className="text-pink-300/85 font-extrabold text-[0.78em] select-none">&amp;</span>
                      <span className="shimmer-text-rainbow inline-block py-0.5 whitespace-nowrap">
                        TIẾNG TRUNG
                      </span>
                    </span>
                  </h1>
                </div>
              </div>

              {/* Symmetrical 3-Column Equal Highlights Strip */}
              <div className="mt-3.5 sm:mt-4 pt-3 sm:pt-3.5 border-t border-white/10 grid grid-cols-3 gap-1.5 sm:gap-2.5">
                {[
                  { flag: '🌸', title: 'Gói Cơ Bản', meta: 'L1–L2 · HSK 1–2', accent: 'text-pink-200', border: 'border-pink-300/35 bg-pink-500/[0.09]' },
                  { flag: '💎', title: 'Gói Nâng Cao', meta: 'L1–L4 · HSK 1–5', accent: 'text-fuchsia-200', border: 'border-pink-300/45 bg-fuchsia-500/[0.11]' },
                  { flag: '👑', title: 'Gói VIP Pro', meta: 'Full L1–L6 · HSK 1–9', accent: 'text-rose-200', border: 'border-rose-300/55 bg-rose-500/[0.14]' }
                ].map((pillar) => (
                  <div
                    key={pillar.title}
                    className={`rounded-2xl px-1.5 sm:px-3 py-1.5 sm:py-2 border ${pillar.border} text-center flex flex-col items-center justify-center`}
                  >
                    <span className={`text-[10.5px] sm:text-xs font-black ${pillar.accent} leading-tight whitespace-nowrap`}>
                      {pillar.flag} {pillar.title}
                    </span>
                    <span className="text-[9px] sm:text-[10.5px] font-bold text-slate-300 mt-0.5 leading-tight">
                      {pillar.meta}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <p className="max-w-2xl text-xs sm:text-base text-slate-200 leading-relaxed font-medium line-clamp-3 sm:line-clamp-none">
              Không gian học tập 3D chuẩn Studio tích hợp{' '}
              <strong className="text-cyan-300">1,500 từ Tiếng Anh 3D Pixar</strong>,{' '}
              <strong className="text-rose-300">2,310 từ Tiếng Trung HSK 1–6 &amp; 3.0</strong>,{' '}
              <strong className="text-amber-300">100 bài Giáo Trình 3.0 &amp; 100 đề thi Du học CSC</strong>,{' '}
              <strong className="text-pink-300">Game Lật Thẻ 3D + Học Đôi 2 Máy WebRTC</strong> và{' '}
              <strong className="text-emerald-300">Trợ lý AI + Quản trị Cloudflare SQLite thật</strong>!
            </p>

            {/* Returning Learner Live Progress Pill (if stars > 0) */}
            {progressSnap && (progressSnap.stars > 0 || progressSnap.streakDays > 0) && (
              <div className="w-full max-w-2xl p-3 rounded-2xl glass-panel border border-pink-300/35 flex flex-wrap items-center justify-center lg:justify-between gap-2.5 text-xs">
                <div className="flex items-center gap-2 font-black text-white">
                  <span className="text-lg">{progressSnap.rankInfo?.icon || '🌟'}</span>
                  <span>
                    Hạng hiện tại:{' '}
                    <span className="text-pink-300">{progressSnap.rankInfo?.title || 'Tân Binh Tập Sự'}</span>
                  </span>
                </div>
                <div className="flex items-center gap-3 font-mono-code font-black">
                  <span className="text-amber-300">⭐ {progressSnap.stars} Sao</span>
                  <span className="text-orange-300">🔥 {progressSnap.streakDays} ngày</span>
                  <span className="text-cyan-300">
                    📚 {(progressSnap.enMasteredCount || 0) + (progressSnap.zhMasteredCount || 0)} từ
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
                  className="rose-btn-primary sm:col-span-7 w-full px-6 py-3.5 sm:py-4 rounded-2xl text-sm sm:text-[15px] font-black flex items-center justify-center gap-2 cursor-pointer group touch-anchor-btn hover:brightness-110 transition"
                >
                  <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-white text-white shrink-0" />
                  <span className="whitespace-nowrap">MỞ TRUNG TÂM HỌC TẬP 3D</span>
                  <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 group-hover:translate-x-1 transition-transform shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    trigger3DSparkleBurst(e.clientX, e.clientY, 10);
                    handleNav('memory_game');
                  }}
                  className="rose-btn-soft sm:col-span-5 w-full px-5 py-3.5 sm:py-4 rounded-2xl text-xs sm:text-sm font-black flex items-center justify-center gap-2 cursor-pointer touch-anchor-btn hover:brightness-110 transition"
                >
                  <span>🃏</span>
                  <span className="whitespace-nowrap">Chơi Lật Thẻ 3D</span>
                </button>
              </div>

              {/* 3-Role Quick Access Bar */}
              <div className="grid grid-cols-3 gap-1.5 sm:gap-2 w-full">
                {[
                  { id: 'minh_anh', icon: '👧', label: 'Học Viên', sub: 'Đăng nhập học', border: 'border-pink-400/45 hover:border-pink-300' },
                  { id: 'parent_user', icon: '👨‍👩‍👧', label: 'Phụ Huynh', sub: 'Báo cáo & Khóa', border: 'border-cyan-400/45 hover:border-cyan-300' },
                  { id: 'bao_nguyen', icon: '👨‍💼', label: 'Quản Trị', sub: 'Xác thực an toàn', border: 'border-amber-400/45 hover:border-amber-300' }
                ].map((roleBtn) => (
                  <button
                    key={roleBtn.id}
                    type="button"
                    onClick={(e) => {
                      trigger3DSparkleBurst(e.clientX, e.clientY, 10);
                      if (onQuickLogin) onQuickLogin(roleBtn.id);
                      else if (onOpenAuth) onOpenAuth();
                    }}
                    className={`studio-card p-2 sm:p-3 rounded-2xl border ${roleBtn.border} text-center cursor-pointer flex flex-col items-center justify-center gap-0.5`}
                  >
                    <span className="text-lg sm:text-2xl">{roleBtn.icon}</span>
                    <span className="text-[11px] sm:text-xs font-black text-white leading-tight truncate max-w-full">{roleBtn.label}</span>
                    <span className="hidden min-[360px]:block text-[9px] sm:text-[10px] font-bold text-slate-300 truncate max-w-full">{roleBtn.sub}</span>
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
                    <div className="cube-3d-face cube-3d-back text-white text-xl">中</div>
                    <div className="cube-3d-face cube-3d-right text-slate-950 text-base">3D</div>
                    <div className="cube-3d-face cube-3d-left text-slate-950 text-xl">★</div>
                    <div className="cube-3d-face cube-3d-top text-white text-base">AI</div>
                    <div className="cube-3d-face cube-3d-bottom text-white text-xl">♥</div>
                  </div>
                </div>
                <div className="text-left">
                  <span className="inline-block px-2 py-0.5 rounded-full bg-pink-500/20 border border-pink-300/45 text-pink-200 text-[10px] font-black uppercase">
                    ✨ Trải Nghiệm Thẻ 3D Thật
                  </span>
                  <div className="text-xs font-bold text-slate-200 mt-0.5">
                    Chạm thẻ để lật 3D Anh ↔ Trung!
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCycleWord}
                className="btn-3d-kawaii px-3 py-2 rounded-xl bg-slate-900/90 border border-cyan-300/45 text-cyan-200 text-[11px] font-black flex items-center gap-1.5 cursor-pointer shrink-0"
                title="Đổi từ 3D khác"
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span>Đổi Từ</span>
              </button>
            </div>

            {/* Interactive 3D Perspective Flipping Bilingual Card */}
            <div className="scene-3d-stage intro-showcase-float w-full max-w-md">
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
                        🇬🇧 MẶT TRƯỚC • ANH 3D
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-pink-500/20 border border-pink-300/45 text-pink-200 text-[10px] font-black flex items-center gap-1">
                        <RotateCw className="w-3 h-3" />
                        <span>Lật sang Trung 🇨🇳</span>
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
                        <span className="text-amber-300 font-sans font-black">• {matchedEnglishVocab.meaning || currentShowcase.fallbackVi}</span>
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
                        <span>Nghe Giọng Anh 🔊</span>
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
                        <span>Lật 3D</span>
                      </button>
                    </div>
                  </div>

                  {/* BACK FACE: CHINESE HSK 3.0 & TONE PINYIN FLASHCARD */}
                  <div className="flip-3d-face flip-3d-back studio-surface rounded-3xl p-5 sm:p-6 border-2 border-amber-300/65 bg-gradient-to-b from-[#2b1033]/96 via-[#1a1030]/96 to-[#0e1430]/98 flex flex-col items-center justify-between text-center shadow-[0_24px_60px_rgba(251,191,36,0.3)]">
                    <div className="w-full flex items-center justify-between gap-2">
                      <span className="px-2.5 py-1 rounded-full bg-rose-500/25 border border-rose-300/50 text-rose-200 text-[10px] font-black">
                        🇨🇳 MẶT SAU • HSK {currentShowcase.hsk}
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-300/45 text-amber-200 text-[10px] font-black">
                        Hán-Việt: {currentShowcase.hanViet}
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
                          Đọc Việt: "{currentShowcase.viPhonetic}"
                        </span>
                      </div>
                      {currentShowcase.zhTrad !== currentShowcase.zh && (
                        <div className="text-[11px] text-purple-200 font-bold">
                          Phồn thể: <span className="text-white text-sm">{currentShowcase.zhTrad}</span>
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
                        <span>Nghe Giọng Trung 🔊</span>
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
                        <span>Lật Lại</span>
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
                  className={`h-2.5 rounded-full transition-all cursor-pointer ${
                    idx === showcaseIdx
                      ? 'w-7 bg-gradient-to-r from-pink-400 via-purple-400 to-cyan-400 shadow-[0_0_12px_rgba(244,114,182,0.75)]'
                      : 'w-2.5 bg-white/25 hover:bg-white/50'
                  }`}
                  title={item.enKey}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Official Commercial Intro Video Showcase Strip (Replay Anytime!) */}
        <div
          data-intro-video-showcase-card="true"
          className="studio-surface mt-8 sm:mt-10 rounded-3xl p-4 sm:p-5 border border-pink-300/45 flex flex-col md:flex-row items-center gap-4 sm:gap-6"
        >
          <button
            type="button"
            onClick={() => setIntroVideoOpen(true)}
            className="relative w-full md:w-80 lg:w-96 aspect-video rounded-2xl overflow-hidden border border-white/25 bg-black shrink-0 group cursor-pointer shadow-xl"
            aria-label="Phát lại phim giới thiệu Học Viện Song Ngữ 3D"
          >
            <img
              src={INTRO_VIDEO_POSTER}
              alt="Phim giới thiệu Kids Academy Pro"
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent flex items-center justify-center">
              <span className="w-14 h-14 rounded-full bg-gradient-to-tr from-pink-500 via-purple-500 to-cyan-400 border-2 border-white/90 text-white flex items-center justify-center shadow-[0_0_30px_rgba(244,114,182,0.75)] group-hover:scale-110 transition-transform">
                <Play className="w-6 h-6 fill-white ml-0.5" />
              </span>
            </div>
            <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-black/80 border border-white/20 text-[10px] font-mono-code font-black text-white">
              HD • 05:26
            </span>
          </button>

          <div className="flex-1 min-w-0 text-center md:text-left space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pink-500/20 border border-pink-300/45 text-pink-100 text-[10.5px] font-black uppercase">
              <Film className="w-3.5 h-3.5 text-amber-300" />
              <span>Phim Giới Thiệu Chính Thức • 12 Phân Đoạn</span>
            </div>
            <h2 className="text-lg sm:text-2xl font-black font-heading text-white leading-snug">
              Khám Phá Toàn Cảnh Học Viện Song Ngữ Anh – Trung 3D
            </h2>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
              Xem trọn hành trình từ 3.829+ từ vựng 3D, 97 quy tắc Nối &amp; Bỏ từ bản xứ, 3.700+ đề thi chuẩn quốc tế đến Vườn 600 loài &amp; Lớp học Zoom trực tuyến có thuyết minh và phụ đề tiếng Việt.
            </p>
            <div className="pt-1 flex flex-wrap items-center justify-center md:justify-start gap-2.5">
              <button
                type="button"
                onClick={() => setIntroVideoOpen(true)}
                className="btn-3d-kawaii px-5 py-2.5 rounded-full bg-gradient-to-r from-cyan-300 via-pink-300 to-amber-300 text-slate-950 font-black text-xs border border-white/80 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-slate-950" />
                <span>Xem Video Giới Thiệu HD</span>
              </button>
              <button
                type="button"
                onClick={handleEnterAcademy}
                className="px-4 py-2.5 rounded-full bg-white/[0.08] hover:bg-white/[0.15] border border-white/20 text-white font-black text-xs inline-flex items-center gap-1.5 cursor-pointer transition"
              >
                <span>Vào Học Ngay</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Symmetric 4-Module Quick Launch Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 w-full mt-9 sm:mt-11">
          {[
            { tab: 'flashcards', icon: '📚', title: '1,500 Từ Anh 3D', sub: 'Pixar 3D & IPA chuẩn', border: 'border-cyan-400/45', accent: 'text-cyan-300' },
            { tab: 'chinese_dict', icon: '🀄', title: '2,310 Từ Trung HSK', sub: '100 bài 3.0 & 100 đề', border: 'border-rose-400/45', accent: 'text-rose-300' },
            { tab: 'co_study', icon: '👥', title: 'Học & Chơi 2 Máy', sub: 'WebRTC P2P Real-Time', border: 'border-emerald-400/45', accent: 'text-emerald-300' },
            { tab: 'super_arena', icon: '🧠', title: 'Siêu Trí Tuệ 3D', sub: '26,000+ bài & 8 Game', border: 'border-pink-400/45', accent: 'text-pink-300' }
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
      <section id="stats" className="cv-auto py-10 sm:py-14 px-3 sm:px-5 lg:px-6 w-full mx-auto border-t border-white/10">
        <div className="text-center space-y-2 mb-8">
          <div className="clay-3d-pill inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-amber-200 text-xs font-black uppercase">
            <Trophy className="w-3.5 h-3.5 text-amber-300" />
            <span>QUY MÔ HỆ THỐNG SONG NGỮ 3D</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-white font-heading">
            Hệ Sinh Thái Tri Thức Song Ngữ Thực Chiến
          </h2>
        </div>

        <div data-even-grid="true" className="grid grid-cols-2 lg:grid-cols-6 gap-3 sm:gap-4">
          {[
            { num: '1,500', title: 'Từ Vựng Anh 3D', sub: 'L1–L6 & 4 Bách Khoa', grad: 'from-cyan-300 to-blue-400' },
            { num: '2,310', title: 'Từ Trung HSK 3.0', sub: 'Bậc 1–9 & Du học CSC', grad: 'from-rose-300 to-amber-300' },
            { num: '100 Bài', title: 'Giáo Trình 3.0', sub: '500 bài tập & 100 đề', grad: 'from-amber-300 to-yellow-300' },
            { num: '532+', title: 'Icon 3D Pixar', sub: 'Minh họa Anh & Trung', grad: 'from-emerald-300 to-teal-300' },
            { num: '18 Trang', title: 'Poster & 3D Book', sub: 'Lý thuyết A0–C2 / HSK', grad: 'from-purple-300 to-indigo-300' },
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
      {/* 3.5 FOUR INDEPENDENT STAGES — CRYSTAL-CLEAR BUYER DIFFERENTIATION     */}
      {/* ===================================================================== */}
      <section
        id="four-stages"
        data-landing-four-stages="true"
        className="cv-auto py-10 sm:py-14 px-3 sm:px-5 lg:px-6 w-full mx-auto border-t border-white/10 space-y-6"
      >
        <div className="text-center space-y-2 max-w-3xl mx-auto">
          <div className="clay-3d-pill inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-pink-200 text-xs font-black uppercase">
            <Crown className="w-3.5 h-3.5 text-amber-300" />
            <span>4 CẤP ĐỘ ĐỘC LẬP · KHÁC BIỆT HOÀN TOÀN · MUA ĐÚNG NHU CẦU</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-white font-heading">
            Mỗi Độ Tuổi Một Không Gian Riêng — Không Trả Tiền Cho Thứ Không Dùng
          </h2>
          <p className="text-xs sm:text-sm text-slate-300">
            Từ bé 1 tuổi đến người đi làm &amp; du học đều có giao diện, kho kiến thức, bộ đề và mức giá tối ưu riêng biệt — hoặc chọn <strong>👑 VIP Pro (499.000đ/năm)</strong> mở FULL 100% cả 4 cấp.
          </p>
        </div>

        <div data-even-grid="true" className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3.5">
          {Object.values(STAGE_DIFFERENTIATION_PROFILES).map((st) => (
            <div
              key={st.stageId}
              data-landing-stage-card={st.stageId}
              className="studio-card p-4 sm:p-5 rounded-3xl border border-pink-300/30 flex flex-col justify-between gap-3.5"
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-base font-black text-white">{st.icon} {st.shortName}</div>
                    <div className="text-[10.5px] font-bold text-amber-300">{st.idealForTag}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-base font-black font-mono-code text-cyan-200">{formatVnd(st.priceAdvancedVnd)}</div>
                    <div className="text-[10px] text-slate-400">90 ngày ({st.pricePerDayLabel})</div>
                  </div>
                </div>

                <p className="text-[11px] text-slate-200 leading-snug">{st.buyerPersona}</p>

                <div className="space-y-1.5 pt-2 border-t border-white/10">
                  <div className="text-[10px] font-black uppercase text-emerald-300">✨ Độc quyền tại cấp này:</div>
                  {st.exclusivePillars.map((p, idx) => (
                    <div key={idx} className="text-[11px] text-slate-100 leading-snug flex items-start gap-1.5">
                      <Check className="w-3.5 h-3.5 text-emerald-300 shrink-0 mt-0.5" />
                      <span>{p}</span>
                    </div>
                  ))}
                </div>

                <div className="rounded-2xl bg-slate-950/75 border border-white/10 p-2.5 text-[10.5px] text-slate-300 leading-snug">
                  <strong className="text-pink-200">🎯 Sau 90 ngày:</strong> {st.outcome90Days}
                </div>
              </div>

              <button
                type="button"
                onClick={() => openSubscriptionUpgradeModal({ stageId: st.stageId, tier: 'advanced', initialTab: 'stages_compare' })}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-pink-500/25 via-purple-500/25 to-cyan-500/25 hover:brightness-125 border border-pink-300/45 text-white text-xs font-black cursor-pointer transition"
              >
                So Sánh &amp; Chọn {st.shortName} →
              </button>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
          {BUYER_NEEDS_GUIDE.slice(0, 5).map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => openSubscriptionUpgradeModal({ stageId: n.recommendedStage, tier: n.recommendedTier, initialTab: 'stages_compare' })}
              className="px-3 py-1.5 rounded-full bg-white/[0.06] hover:bg-pink-500/25 border border-pink-300/35 text-[11px] font-bold text-pink-100 cursor-pointer transition inline-flex items-center gap-1.5"
            >
              <span>{n.icon}</span>
              <span>{n.questionLabel}</span>
            </button>
          ))}
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 4. DUAL-ECOSYSTEM INTERACTIVE 3D CURRICULUM EXPLORER                  */}
      {/* ===================================================================== */}
      <section id="curriculum" className="cv-auto py-10 sm:py-16 px-3 sm:px-5 lg:px-6 w-full mx-auto border-t border-white/10">
        <div className="text-center space-y-3 mb-8 sm:mb-10">
          <div className="clay-3d-pill inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-purple-200 text-xs font-black uppercase">
            <GraduationCap className="w-4 h-4 text-pink-300" />
            <span>CHƯƠNG TRÌNH ĐÀO TẠO SONG NGỮ QUỐC TẾ</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-white font-heading">
            Khám Phá Trọn Bộ Lộ Trình Anh Ngữ 3D &amp; Tiếng Trung HSK 3.0
          </h2>

          {/* Interactive 3D Track Switcher */}
          <div className="inline-flex items-center justify-center p-1.5 rounded-2xl bg-slate-900/90 border border-pink-300/30 gap-1.5 shadow-xl mt-2">
            <button
              type="button"
              onClick={() => setCurriculumTab('english')}
              className={`px-4 sm:px-6 py-2.5 rounded-xl text-xs sm:text-sm font-black transition cursor-pointer ${
                curriculumTab === 'english'
                  ? 'bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500 text-slate-950 shadow-lg'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              🇬🇧 10 Cấp Độ Anh Ngữ (1,500 Từ)
            </button>
            <button
              type="button"
              onClick={() => setCurriculumTab('chinese')}
              className={`px-4 sm:px-6 py-2.5 rounded-xl text-xs sm:text-sm font-black transition cursor-pointer ${
                curriculumTab === 'chinese'
                  ? 'bg-gradient-to-r from-rose-400 via-pink-500 to-amber-400 text-slate-950 shadow-lg'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              🇨🇳 Hệ Sinh Thái HSK 3.0 (2,310 Từ)
            </button>
          </div>
        </div>

        {curriculumTab === 'english' ? (
          <div className="space-y-5">
            {[ENGLISH_LEVEL_CARDS.slice(0, 6), ENGLISH_LEVEL_CARDS.slice(6)].map((group, gIdx) => (
              <div
                key={gIdx}
                data-even-grid="true"
                className={`grid grid-cols-1 sm:grid-cols-2 ${
                  group.length === 6 ? 'lg:grid-cols-2' : 'lg:grid-cols-4'
                } gap-4 sm:gap-5`}
              >
                {group.map((lvl) => (
                  <button
                    type="button"
                    key={lvl.id}
                    onClick={() => {
                      try { sessionStorage.setItem('kids_target_level', lvl.id); } catch {}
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
                      <span>Mở Kho Thẻ 3D</span>
                      <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </button>
                ))}
              </div>
            ))}
          </div>
        ) : (
          <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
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
                  <span>Vào Học Ngay</span>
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
      <section id="features" className="cv-auto py-10 sm:py-16 px-3 sm:px-5 lg:px-6 w-full mx-auto border-t border-white/10">
        <div className="text-center space-y-2 mb-10">
          <div className="clay-3d-pill inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-pink-200 text-xs font-black uppercase">
            <Cpu className="w-3.5 h-3.5 text-cyan-300" />
            <span>KIẾN TRÚC CÔNG NGHỆ 3D &amp; SƯ PHẠM ĐỈNH CAO</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-white font-heading">
            6 Trụ Cột Đột Phá Của Kids Academy Pro
          </h2>
        </div>

        <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {[
            {
              icon: '🎤',
              title: 'AI Chấm Phát Âm & Gia Sư Song Ngữ',
              border: 'border-pink-400/40',
              desc: 'Lắng nghe giọng bé qua micro, phân tích âm vị IPA/Pinyin và trả lời tức thì với Gia Sư AI song ngữ Anh – Trung thông minh.'
            },
            {
              icon: '🧠',
              title: 'Trí Nhớ Dài Hạn SRS SuperMemo SM-2',
              border: 'border-purple-400/40',
              desc: 'Tự động tính thời điểm vàng ôn lại trước khi quên, kết hợp 10 Danh Hiệu Song Ngữ và 4 Nhiệm Vụ Ngày tạo thói quen học tự giác.'
            },
            {
              icon: '🌐',
              title: 'Học Đôi & Đấu Trường 2 Máy WebRTC',
              border: 'border-cyan-400/40',
              desc: 'Kết nối 2 thiết bị thật thời gian thực bằng mã phòng: cùng lật thẻ 3D, đố nhanh Pop-Quiz và thả cảm xúc sống động.'
            },
            {
              icon: '🛡️',
              title: 'Khóa Trẻ Em Kiosk & Zero-Loss Vault',
              border: 'border-emerald-400/40',
              desc: 'Khóa tập trung 1 bài học với nút mở khóa riêng cho phụ huynh trên iPhone/Web; tự sao lưu IndexedDB + Cloud chống mất dữ liệu.'
            },
            {
              icon: '🎬',
              title: 'Học Viện Video HD & Sách Lật 3D',
              border: 'border-amber-400/40',
              desc: '16+ video bài giảng song ngữ chọn lọc, 18 Poster khổ lớn và bộ Sách Lật 3D Lý Thuyết A0–C2 / HSK 1–9 siêu trực quan.'
            },
            {
              icon: '⚙️',
              title: 'Quản Trị Hệ Thống Live Cloudflare SQLite',
              border: 'border-indigo-400/40',
              desc: 'Admin bật/tắt phân hệ, phát thông báo toàn cầu, chỉnh sửa từ vựng thật và quản lý học viên trực tiếp trên Edge SQLite Durable Object.'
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
      <section id="exports" className="cv-auto py-10 sm:py-16 px-3 sm:px-5 lg:px-6 w-full mx-auto border-t border-white/10 space-y-10">
        <div className="text-center space-y-2">
          <div className="clay-3d-pill inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-cyan-200 text-xs font-black uppercase">
            <Palette className="w-3.5 h-3.5 text-cyan-300" />
            <span>3 PHÒNG TRIỂN LÃM VECTOR SVG &amp; XUẤT TÀI LIỆU IN ẤN</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-white font-heading">
            Trải Nghiệm Trực Quan &amp; Học Tại Bàn Chuẩn Sách Quốc Tế
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              icon: '🦁',
              badge: '120 Loài Sinh Vật',
              title: 'Triển Lãm Động Thực Vật',
              desc: '58 Vector SVG vẽ riêng từng loài thú, chim, côn trùng, hoa quý & nấm dược liệu có phát âm bản ngữ.',
              href: '/flora_fauna_gallery.html',
              btnLabel: 'Mở Triển Lãm Sinh Vật',
              border: 'border-emerald-400/45',
              btnCls: 'from-emerald-400 to-teal-400 text-slate-950'
            },
            {
              icon: '🎨',
              badge: '120 Sắc Thái HEX',
              title: 'Triển Lãm Sắc Màu Thế Giới',
              desc: 'Ruby, Sapphire, Ngọc Bích, Pastel, Neon kèm mã màu HEX chuẩn hội họa và âm thanh đọc chuẩn.',
              href: '/colors_gallery.html',
              btnLabel: 'Mở Triển Lãm Sắc Màu',
              border: 'border-fuchsia-400/45',
              btnCls: 'from-fuchsia-500 to-pink-500 text-white'
            },
            {
              icon: '🔢',
              badge: '120 Khái Niệm Số Học',
              title: 'Triển Lãm Số Đếm & La Mã',
              desc: 'Số đếm 0–100, triệu, tỷ, vô cực, số thứ tự 1st–100th, phân số và chữ số La Mã I–M siêu dễ hiểu.',
              href: '/numbers_gallery.html',
              btnLabel: 'Mở Triển Lãm Số Học',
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
              <span>XUẤT BẢN TÀI LIỆU HỌC TẠI BÀN</span>
            </div>
            <h3 className="text-xl sm:text-3xl font-black text-white font-heading">
              Tải Toàn Bộ CSDL Excel 14 Sheets &amp; Sách Bài Tập Word In Màu
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Đồng bộ chuẩn 1,500 từ vựng Tiếng Anh 3D kèm IPA, nghĩa tiếng Việt và bài tập A4 sẵn sàng in cho bé luyện viết hàng ngày.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full lg:w-auto shrink-0">
            <a
              href="/Kids_English_Vocabulary_Full_Database.xlsx"
              download
              className="btn-3d-kawaii w-full px-6 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-400 text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap touch-anchor-btn"
            >
              <FileSpreadsheet className="w-4 h-4 shrink-0" />
              <span>Tải Excel (.xlsx)</span>
            </a>
            <a
              href="/Kids_English_V6_Full_Vocab_Exercises.docx"
              download
              className="btn-3d-kawaii w-full px-6 py-3.5 rounded-2xl bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap touch-anchor-btn"
            >
              <FileText className="w-4 h-4 shrink-0" />
              <span>Tải Sách Word (.docx)</span>
            </a>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 7. GRAND V10.0 3D FINAL CTA & FOOTER                                  */}
      {/* ===================================================================== */}
      <section className="cv-auto py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto text-center">
        <div className="studio-surface rounded-3xl p-7 sm:p-12 space-y-5 flex flex-col items-center">
          <div className="relative flex items-center justify-center w-20 h-20">
            <div className="holo-3d-ring absolute inset-0 rounded-full border-2 border-pink-300/60" />
            <div className="icon-3d-float w-16 h-16 rounded-2xl overflow-hidden border-2 border-white/80 shadow-xl">
              <img src="/icons/icon-192.png" alt="Kids Academy" className="w-full h-full object-cover" />
            </div>
          </div>

          <h2 className="text-2xl sm:text-4xl font-black text-white font-heading">
            Sẵn Sàng Bước Vào Vũ Trụ Học Tập Song Ngữ 3D?
          </h2>

          <p className="text-xs sm:text-base text-slate-200 max-w-2xl font-medium">
            Chỉ 15 phút mỗi ngày cùng <strong className="text-pink-300">Kids Academy Pro 3D Studio</strong> giúp bé tự tin phát âm Tiếng Anh 3D &amp; chinh phục Tiếng Trung HSK 1–6 thật nhẹ nhàng và vui nhộn!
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
            <span>BẮT ĐẦU HÀNH TRÌNH SONG NGỮ 3D NGAY 🚀</span>
          </button>

          <div className="pt-4 border-t border-white/10 w-full flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-400 font-semibold">
            <span>✨ Kids Academy Pro • 3D Ultra Bilingual Studio</span>
            <span>☁️ Powered by Cloudflare Workers + SQLite Durable Objects</span>
          </div>
        </div>
      </section>
    </div>
  );
}
