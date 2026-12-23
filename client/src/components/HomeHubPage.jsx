import { useState, useMemo, useCallback, useEffect } from 'react';
import {
  ArrowRight,
  BookOpen,
  Volume2,
  Shuffle,
  Flame,
  Star,
  Layers,
  Award,
  ChevronDown,
  ChevronUp,
  Calendar
} from 'lucide-react';
import VocabSmartIcon from './VocabSmartIcon.jsx';
import { speakWord, speakChineseWord } from '../services/nativeSpeechEngine.js';
import {
  getUnifiedProgressSnapshot,
  subscribeLearningProgress,
  claimDailyQuestReward,
  awardLearningStars,
  getSmartStudyRecommendation
} from '../services/learningProgressHub.js';
import {
  getCurrentAccountInfo,
  getAccountAttendanceSummary,
  checkInAccountAttendance,
  saveCurrentAccountPartition,
  ATTENDANCE_UPDATED_EVENT,
  ACCOUNT_SWITCHED_EVENT,
  isMinhAnhPlannerAccount,
  isCurrentUserMinhAnhPlanner
} from '../services/accountSessionEngine.js';
import { recordUserAction } from '../services/userStateVault.js';
import { getLiveSystemSnapshot, subscribeLiveSystemConfig } from '../services/liveSystemConfig.js';
import { trigger3DSparkleBurst } from './Global3DMotionEngine.jsx';
import { openStudyClockStudio } from '../services/studyTimerService.js';
import { openAiCopilot } from '../services/aiCoachHub.js';
import FoldableSection from './FoldableSection.jsx';
import { SYSTEM_FOLD_BULK_EVENT } from '../services/systemFoldEngine.js';

const BILINGUAL_SPOTLIGHT_PAIRS = [
  {
    enKey: 'lion',
    zh: '狮子',
    zhTrad: '獅子',
    pinyin: 'shīzi',
    hanViet: 'SƯ TỬ',
    viPhonetic: 'sư chư',
    hsk: 3,
    zhEx: '狮子是草原之王。',
    zhExPy: 'Shīzi shì cǎoyuán zhī wáng.',
    zhExVi: 'Sư tử là chúa tể thảo nguyên.'
  },
  {
    enKey: 'rocket',
    zh: '火箭',
    zhTrad: '火箭',
    pinyin: 'huǒjiàn',
    hanViet: 'HỎA TIỄN',
    viPhonetic: 'huổ chen',
    hsk: 4,
    zhEx: '火箭飞向太空！',
    zhExPy: 'Huǒjiàn fēixiàng tàikōng!',
    zhExVi: 'Tên lửa bay hướng vào vũ trụ!'
  },
  {
    enKey: 'apple',
    zh: '苹果',
    zhTrad: '蘋果',
    pinyin: 'píngguǒ',
    hanViet: 'BÌNH QUẢ',
    viPhonetic: 'pính guổ',
    hsk: 1,
    zhEx: '我每天吃一个红苹果。',
    zhExPy: 'Wǒ měitiān chī yí gè hóng píngguǒ.',
    zhExVi: 'Mỗi ngày tôi ăn một quả táo đỏ.'
  },
  {
    enKey: 'piano',
    zh: '钢琴',
    zhTrad: '鋼琴',
    pinyin: 'gāngqín',
    hanViet: 'CƯƠNG CẦM',
    viPhonetic: 'cang chín',
    hsk: 4,
    zhEx: '妹妹正在练习弹钢琴。',
    zhExPy: 'Mèimei zhèngzài liànxí tán gāngqín.',
    zhExVi: 'Em gái đang luyện tập chơi đàn dương cầm.'
  },
  {
    enKey: 'rainbow',
    zh: '彩虹',
    zhTrad: '彩虹',
    pinyin: 'cǎihóng',
    hanViet: 'THẢI HỒNG',
    viPhonetic: 'xải húng',
    hsk: 4,
    zhEx: '雨后天空中出现了美丽的彩虹。',
    zhExPy: 'Yǔ hòu tiānkōng zhōng chūxiàn le měilì de cǎihóng.',
    zhExVi: 'Sau cơn mưa trên bầu trời xuất hiện cầu vồng tuyệt đẹp.'
  },
  {
    enKey: 'train',
    zh: '火车',
    zhTrad: '火車',
    pinyin: 'huǒchē',
    hanViet: 'HỎA XA',
    viPhonetic: 'huổ chơ',
    hsk: 2,
    zhEx: '我们坐火车去北京旅游。',
    zhExPy: 'Wǒmen zuò huǒchē qù Běijīng lǚyóu.',
    zhExVi: 'Chúng tôi đi tàu hỏa tới Bắc Kinh du lịch.'
  },
  {
    enKey: 'sun',
    zh: '太阳',
    zhTrad: '太陽',
    pinyin: 'tàiyáng',
    hanViet: 'THÁI DƯƠNG',
    viPhonetic: 'thai yáng',
    hsk: 3,
    zhEx: '早上的太阳真温暖。',
    zhExPy: 'Zǎoshang de tàiyáng zhēn wēnnuǎn.',
    zhExVi: 'Mặt trời buổi sáng thật ấm áp.'
  },
  {
    enKey: 'butterfly',
    zh: '蝴蝶',
    zhTrad: '蝴蝶',
    pinyin: 'húdié',
    hanViet: 'HỒ ĐIỆP',
    viPhonetic: 'hú tiể',
    hsk: 5,
    zhEx: '花丛中飞着一只漂亮的蝴蝶。',
    zhExPy: 'Huācóng zhōng fēizhe yì zhī piàoliang de húdié.',
    zhExVi: 'Giữa khóm hoa có chú bướm xinh đẹp đang bay.'
  }
];

export default function HomeHubPage({
  vocabDatabase = [],
  masteredCards = new Set(),
  stars = 0,
  streakCount = 0,
  currentActor = 'minh_anh',
  currentUser = null,
  canUseDailyPlanner: canUseDailyPlannerProp,
  onNavigateTab,
  onOpenLongman,
  onOpenUserProfile,
  addToast
}) {
  const canUseDailyPlanner =
    canUseDailyPlannerProp !== undefined
      ? Boolean(canUseDailyPlannerProp)
      : currentUser
        ? isMinhAnhPlannerAccount(currentUser)
        : isCurrentUserMinhAnhPlanner();
  const [spotlightIndex, setSpotlightIndex] = useState(0);
  const [showAttendanceDays, setShowAttendanceDays] = useState(false);
  const [showQuestsPanel, setShowQuestsPanel] = useState(false);
  const [showDiscoveryPanel, setShowDiscoveryPanel] = useState(false);

  // Obey global/page-wide "Gấp Gọn / Mở Đủ" broadcasts on Quests & Discovery panels too!
  useEffect(() => {
    const onBulkFold = (ev) => {
      const targetScope = ev?.detail?.scope || '*';
      if (targetScope === '*' || targetScope === 'home_hub') {
        const nextFolded = Boolean(ev?.detail?.folded);
        setShowQuestsPanel(!nextFolded);
        setShowDiscoveryPanel(!nextFolded);
        if (nextFolded) setShowAttendanceDays(false);
      }
    };
    window.addEventListener(SYSTEM_FOLD_BULK_EVENT, onBulkFold);
    return () => window.removeEventListener(SYSTEM_FOLD_BULK_EVENT, onBulkFold);
  }, []);
  const [liveSnap, setLiveSnap] = useState(getUnifiedProgressSnapshot);
  const [sysSnap, setSysSnap] = useState(getLiveSystemSnapshot);
  const [accountInfo, setAccountInfo] = useState(() => getCurrentAccountInfo());
  const [attendanceInfo, setAttendanceInfo] = useState(() => getAccountAttendanceSummary());

  useEffect(() => {
    setLiveSnap(getUnifiedProgressSnapshot());
    const refreshAcct = () => {
      const info = getCurrentAccountInfo();
      setAccountInfo(info);
      setAttendanceInfo(getAccountAttendanceSummary(info.accountId));
    };
    refreshAcct();
    const unsubProg = subscribeLearningProgress(setLiveSnap);
    const unsubSys = subscribeLiveSystemConfig(setSysSnap);
    window.addEventListener(ATTENDANCE_UPDATED_EVENT, refreshAcct);
    window.addEventListener(ACCOUNT_SWITCHED_EVENT, refreshAcct);
    return () => {
      unsubProg();
      unsubSys();
      window.removeEventListener(ATTENDANCE_UPDATED_EVENT, refreshAcct);
      window.removeEventListener(ACCOUNT_SWITCHED_EVENT, refreshAcct);
    };
  }, [currentActor]);

  const handleDailyCheckIn = useCallback(
    (ev) => {
      const res = checkInAccountAttendance(accountInfo.accountId, {
        source: 'manual_checkin',
        displayName: accountInfo.displayName,
        tab: 'home',
        claimBonus: true
      });
      if (res?.bonusAwarded > 0) {
        if (ev?.clientX && ev?.clientY) trigger3DSparkleBurst(ev.clientX, ev.clientY, 14);
        awardLearningStars(res.bonusAwarded, 'daily_attendance_bonus', `Điểm danh riêng: ${accountInfo.displayName}`);
        recordUserAction(
          'attendance',
          `Điểm danh ngày ${res.todayDate} cho ${accountInfo.displayName} (+${res.bonusAwarded}⭐ • Chuỗi ${res.streakDays} ngày)`,
          { important: true, tab: 'home' }
        );
        saveCurrentAccountPartition(accountInfo.accountId);
        setLiveSnap(getUnifiedProgressSnapshot());
        setAttendanceInfo(getAccountAttendanceSummary(accountInfo.accountId));
        addToast?.(
          `🎉 Điểm danh thành công cho ${accountInfo.displayName}! Thưởng +${res.bonusAwarded}⭐ (Chuỗi ${res.streakDays} ngày 🔥)`,
          'success'
        );
      } else {
        setAttendanceInfo(getAccountAttendanceSummary(accountInfo.accountId));
        addToast?.(
          `✅ Tài khoản ${accountInfo.displayName} đã điểm danh hôm nay lúc ${res?.todayFirstCheckInAt
            ? new Date(res.todayFirstCheckInAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
            : 'hôm nay'
          }!`,
          'info'
        );
      }
    },
    [accountInfo, addToast]
  );

  const actorDisplayName =
    accountInfo?.displayName ||
    (currentActor === 'parent_user'
      ? 'Phụ Huynh Bé Minh Anh'
      : currentActor === 'bao_nguyen'
        ? 'Ba Bảo Nguyên'
        : 'Bé Nguyễn Ngọc Minh Anh');

  const nameTokens = actorDisplayName.trim().split(/\s+/);
  const lastActorWord = nameTokens.pop() || actorDisplayName;
  const leadingActorWords = nameTokens.join(' ');

  const masteredEnCount = useMemo(() => {
    if (masteredCards instanceof Set && masteredCards.size > 0) return masteredCards.size;
    if (Array.isArray(masteredCards) && masteredCards.length > 0) return masteredCards.length;
    return liveSnap.enMasteredCount;
  }, [masteredCards, liveSnap.enMasteredCount]);

  const masteredZhCount = liveSnap.zhMasteredCount;
  const effectiveStars = Math.max(Number(stars) || 0, liveSnap.stars || 0);
  const effectiveStreak = Math.max(Number(streakCount) || 0, liveSnap.streakDays || 0);

  const totalEn = vocabDatabase.length || 1500;
  const totalZh = 2310;
  const enPct = Math.min(100, Math.round((masteredEnCount / totalEn) * 100));
  const zhPct = Math.min(100, Math.round((masteredZhCount / totalZh) * 100));

  const currentPair = BILINGUAL_SPOTLIGHT_PAIRS[spotlightIndex % BILINGUAL_SPOTLIGHT_PAIRS.length];
  const matchedEnItem = useMemo(() => {
    const key = currentPair.enKey.toLowerCase();
    return (
      vocabDatabase.find((v) => String(v.word || '').toLowerCase() === key) ||
      vocabDatabase[0] || {
        id: 'spotlight-fallback',
        word: 'Lion',
        ipa: '/ˈlaɪ.ən/',
        vietnamesePhonetic: 'lai-ần',
        meaning: 'Con sư tử',
        level: 'L1',
        example: 'The brave lion roars loudly.',
        exampleVi: 'Chú sư tử dũng cảm gầm vang.',
        emoji: '🦁'
      }
    );
  }, [vocabDatabase, currentPair]);

  const handleNextSpotlight = useCallback(() => {
    setSpotlightIndex((prev) => (prev + 1) % BILINGUAL_SPOTLIGHT_PAIRS.length);
  }, []);

  const rankInfo = liveSnap.rankInfo || {
    rank: 1,
    icon: '🐣',
    title: 'Tân Binh Tập Sự',
    gradient: 'from-pink-400 to-rose-500',
    badgeCls: 'text-pink-200 border-pink-400/45 bg-pink-500/20',
    xp: 0,
    progressPct: 12,
    xpToNext: 400
  };
  const dailyQuests = Array.isArray(liveSnap.dailyQuests) ? liveSnap.dailyQuests : [];
  const smartTip = useMemo(() => getSmartStudyRecommendation(liveSnap), [liveSnap]);

  const handleClaimQuest = useCallback(
    (questId, ev) => {
      const res = claimDailyQuestReward(questId);
      if (res?.ok) {
        if (ev?.clientX && ev?.clientY) {
          trigger3DSparkleBurst(ev.clientX, ev.clientY, 14);
        }
        setLiveSnap(getUnifiedProgressSnapshot());
        addToast?.(`🎁 Tuyệt vời! Nhận thưởng +${res.rewardStars} ⭐ từ nhiệm vụ "${res.title}"!`, 'success');
      }
    },
    [addToast]
  );

  const quickTools = [
    {
      id: 'detailed_path',
      icon: '🗺️',
      title: 'Lộ Trình 6 Cấp Độ',
      subtitle: '4 Giai đoạn • 10 Khóa học',
      accent: 'text-amber-300 border-amber-500/25 hover:border-amber-400/60 bg-amber-950/15'
    },
    {
      id: 'poster',
      icon: '🎨',
      title: 'Khóa Học & 18 Poster',
      subtitle: 'Tranh minh họa sách giáo khoa',
      accent: 'text-pink-300 border-pink-500/25 hover:border-pink-400/60 bg-pink-950/15'
    },
    {
      id: 'longman',
      icon: '📖',
      title: 'Tra Từ Điển Nhanh',
      subtitle: 'Anh–Anh–Việt & IPA tức thì',
      accent: 'text-cyan-300 border-cyan-500/25 hover:border-cyan-400/60 bg-cyan-950/15',
      action: onOpenLongman
    },
    {
      id: 'phonetics',
      icon: '🗣️',
      title: 'Bảng 44 IPA Anh & Pinyin Trung',
      subtitle: 'Khẩu hình chuẩn bản ngữ & 4 thanh điệu',
      accent: 'text-sky-300 border-sky-500/25 hover:border-sky-400/60 bg-sky-950/15'
    },
    {
      id: 'english_theory',
      icon: '📚',
      title: 'Lý Thuyết Tiếng Anh A0–C2',
      subtitle: '14 chuyên đề song ngữ, bảng đối chiếu & IELTS',
      accent: 'text-amber-300 border-amber-500/25 hover:border-amber-400/60 bg-amber-950/15'
    },
    {
      id: 'chinese_theory',
      icon: '🏮',
      title: 'Lý Thuyết Tiếng Trung HSK 1–9',
      subtitle: '14 chuyên đề, 62 lượng từ, 214 bộ thủ & 60 thành ngữ',
      accent: 'text-rose-300 border-rose-500/25 hover:border-rose-400/60 bg-rose-950/15'
    },
    {
      id: 'chinese_writing',
      icon: '✍️',
      title: 'Tập Viết Chữ Hán & 214 Bộ Thủ',
      subtitle: 'Mô phỏng nét viết từng nét & chấm bút thuận',
      accent: 'text-emerald-300 border-emerald-500/25 hover:border-emerald-400/60 bg-emerald-950/15'
    },
    {
      id: 'super_arena',
      icon: '🧠',
      title: 'Siêu Game & Bài Tập 3,000+',
      subtitle: '8 Game 3D (Cờ Tỉ Phú), 300 Ải & BXH',
      accent: 'text-pink-200 border-pink-400/55 hover:border-amber-300 bg-gradient-to-r from-pink-950/35 to-indigo-950/35'
    },
    {
      id: 'memory_game',
      icon: '🃏',
      title: 'Game Lật Thẻ 3D',
      subtitle: '10 cấp độ trí nhớ & đấu PvP',
      accent: 'text-violet-300 border-violet-500/30 hover:border-violet-400/65 bg-violet-950/20'
    },
    {
      id: 'games',
      icon: '🎮',
      title: 'Đấu Trường Phản Xạ',
      subtitle: 'Quiz & Mini-Game tốc độ cao',
      accent: 'text-indigo-300 border-indigo-500/30 hover:border-indigo-400/65 bg-indigo-950/20'
    },
    canUseDailyPlanner
      ? {
        id: 'daily_planner',
        icon: '📅',
        title: 'Kế Hoạch Hằng Ngày & Chuông iPhone',
        subtitle: 'Việc làm, học tập, ăn uống • Nạp Excel & Báo thức Cute',
        accent: 'text-pink-200 border-pink-400/45 hover:border-pink-300 bg-pink-950/25'
      }
      : {
        id: 'chinese_dict',
        icon: '🀄',
        title: 'Kho 10,896 Từ HSK 1–9 (200 Bài)',
        subtitle: '0 từ trùng • 100% Icon, Phiên âm & Đọc tiếng Việt',
        accent: 'text-rose-200 border-rose-400/45 hover:border-rose-300 bg-rose-950/25'
      },
    {
      id: 'video_academy',
      icon: '🎬',
      title: 'Học Viện Video Anh – Trung HD',
      subtitle: '100 bài giảng mới nhất & luyện phát âm',
      accent: 'text-fuchsia-300 border-fuchsia-500/25 hover:border-fuchsia-400/60 bg-fuchsia-950/15'
    },
    {
      id: 'video_composer',
      icon: '✍️',
      title: 'Soạn Thảo Video → Văn Bản AI',
      subtitle: 'Nhập YouTube/file tạo giáo trình, Quiz & xuất Word',
      accent: 'text-amber-200 border-amber-400/35 hover:border-amber-300/70 bg-amber-950/20'
    },
    {
      id: 'co_study',
      icon: '👥',
      title: 'Phòng Học & Chơi 2 Máy (P2P)',
      subtitle: 'Kết nối bạn học cùng thi đấu Real-Time',
      accent: 'text-cyan-300 border-cyan-500/25 hover:border-cyan-400/60 bg-cyan-950/15'
    },
    {
      id: 'study_clock_3d',
      icon: '⏱️',
      title: 'Đồng Hồ Đếm Giờ Học Tập 3D',
      subtitle: 'Pomodoro 3D, Chuông Siêu To & Gia Sư AI quản lý',
      accent: 'text-cyan-200 border-cyan-400/45 hover:border-amber-300 bg-cyan-950/25',
      action: () => openStudyClockStudio({ tab: 'clock' })
    },
    {
      id: 'ai_copilot_hub',
      icon: '🤖',
      title: 'Gia Sư AI Song Ngữ Siêu Cấp',
      subtitle: 'Giải bài từng bước, phân tích 5 trục & nhắc học',
      accent: 'text-fuchsia-200 border-fuchsia-400/45 hover:border-cyan-300 bg-fuchsia-950/25',
      action: () => openAiCopilot({ view: 'chat' })
    }
  ];

  const completedQuestsCount = dailyQuests.filter((q) => q.completed || q.claimed).length;
  const claimableQuestsCount = dailyQuests.filter((q) => q.completed && !q.claimed).length;

  return (
    <div className="cq-container w-full mx-auto py-1 sm:py-2 space-y-4 sm:space-y-5 animate-fadeIn font-sans">
      {/* 1. CLEAN FOCUSED COMMAND HERO (KAWAII CANDY-GLASS PRO • PHONE, TABLET & DESKTOP) */}
      <section className="studio-surface kawaii-hero-card rounded-[26px] sm:rounded-[32px] p-4 sm:p-6 lg:p-7 relative overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-pink-400 via-amber-300 to-cyan-400 opacity-90" />
        <div aria-hidden="true" className="pointer-events-none absolute -top-20 -right-16 w-64 h-64 rounded-full" style={{ background: 'radial-gradient(circle, rgba(244, 114, 182, 0.22) 0%, rgba(244, 114, 182, 0) 70%)' }} />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -left-16 w-64 h-64 rounded-full" style={{ background: 'radial-gradient(circle, rgba(34, 211, 238, 0.18) 0%, rgba(34, 211, 238, 0) 70%)' }} />

        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-center">
          {/* Left: Concise Greeting + Rank + 3 Primary CTAs */}
          <div className="lg:col-span-7 space-y-3.5 text-center lg:text-left flex flex-col items-center lg:items-start min-w-0">
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2">
              <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-black whitespace-nowrap shadow-sm ${rankInfo.badgeCls}`}>
                <span>{rankInfo.icon}</span>
                <span>{rankInfo.title}</span>
                <span className="font-mono-code opacity-85">• {rankInfo.xp.toLocaleString('en-US')} XP</span>
              </div>
              {onOpenUserProfile && (
                <button
                  type="button"
                  onClick={onOpenUserProfile}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/[0.08] hover:bg-pink-400/20 border border-pink-200/25 text-[11px] font-extrabold text-pink-100 cursor-pointer transition active:scale-95"
                >
                  <Award className="h-3.5 w-3.5 text-amber-300 shrink-0" />
                  <span>Hồ sơ &amp; Huy hiệu</span>
                </button>
              )}
            </div>

            <div className="space-y-1.5 w-full">
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-black font-heading tracking-tight text-white leading-tight text-balance">
                Xin chào,{' '}
                {leadingActorWords && (
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-pink-300 to-amber-200">
                    {leadingActorWords}{' '}
                  </span>
                )}
                <span className="inline-flex items-center gap-1 whitespace-nowrap">
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-300 to-amber-200">
                    {lastActorWord}
                  </span>
                  <span>👋</span>
                </span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-xl mx-auto lg:mx-0 text-pretty">
                <strong className="text-cyan-300">{totalEn.toLocaleString('en-US')} từ Anh 3D</strong> •{' '}
                <strong className="text-rose-300">{totalZh.toLocaleString('en-US')} từ HSK 3.0</strong> •{' '}
                <strong className="text-emerald-300">Siêu Trí Tuệ 3D</strong>
              </p>

              {rankInfo.nextRank && (
                <div className="max-w-sm mx-auto lg:mx-0 pt-1 space-y-1">
                  <div className="flex items-center justify-between text-[10.5px] font-bold text-slate-300">
                    <span>Tiến độ thăng hạng</span>
                    <span className="font-mono-code text-amber-300">Còn {rankInfo.xpToNext} XP → {rankInfo.nextRank.icon}</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-950/85 border border-pink-200/15 overflow-hidden p-[1px]">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${rankInfo.gradient} transition-all duration-500`}
                      style={{ width: `${Math.max(8, rankInfo.progressPct)}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* 4 Symmetric Primary Learning Actions (2×2 on mobile, 4×1 on tablet/desktop) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5 w-full pt-1">
              <button
                type="button"
                onClick={() => onNavigateTab?.('flashcards')}
                className="min-h-[46px] px-3 py-2.5 rounded-2xl bg-gradient-to-r from-cyan-400 via-sky-500 to-indigo-500 text-white font-black text-xs sm:text-[13px] flex items-center justify-center gap-1.5 shadow-[0_8px_20px_rgba(56,189,248,0.3)] hover:brightness-110 hover:-translate-y-0.5 active:scale-95 transition-all cursor-pointer touch-manipulation"
              >
                <BookOpen className="h-4 w-4 shrink-0" />
                <span className="truncate">Anh Ngữ 3D</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigateTab?.('chinese_dict')}
                className="min-h-[46px] px-3 py-2.5 rounded-2xl bg-gradient-to-r from-pink-500 via-rose-500 to-amber-400 text-white font-black text-xs sm:text-[13px] flex items-center justify-center gap-1.5 shadow-[0_8px_20px_rgba(244,114,182,0.32)] hover:brightness-110 hover:-translate-y-0.5 active:scale-95 transition-all cursor-pointer touch-manipulation"
              >
                <span className="shrink-0">🀄</span>
                <span className="truncate">Tiếng Trung</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigateTab?.('super_arena')}
                className="min-h-[46px] px-3 py-2.5 rounded-2xl bg-gradient-to-r from-amber-400 via-fuchsia-500 to-violet-600 text-white font-black text-xs sm:text-[13px] flex items-center justify-center gap-1.5 shadow-[0_8px_20px_rgba(192,132,252,0.32)] hover:brightness-110 hover:-translate-y-0.5 active:scale-95 transition-all cursor-pointer touch-manipulation"
              >
                <span className="shrink-0">🧠</span>
                <span className="truncate">Siêu Game</span>
              </button>

              {canUseDailyPlanner ? (
                <button
                  type="button"
                  onClick={() => onNavigateTab?.('daily_planner')}
                  className="min-h-[46px] px-3 py-2.5 rounded-2xl bg-gradient-to-r from-violet-500/25 via-fuchsia-500/20 to-pink-500/25 hover:from-violet-500/35 hover:to-pink-500/35 border border-pink-300/45 text-pink-100 font-black text-xs sm:text-[13px] flex items-center justify-center gap-1.5 shadow-sm hover:-translate-y-0.5 active:scale-95 transition-all cursor-pointer touch-manipulation"
                >
                  <Calendar className="h-4 w-4 text-pink-300 shrink-0" />
                  <span className="truncate">Kế Hoạch</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onNavigateTab?.('memory_game')}
                  className="min-h-[46px] px-3 py-2.5 rounded-2xl bg-gradient-to-r from-violet-500/25 via-fuchsia-500/20 to-pink-500/25 hover:from-violet-500/35 hover:to-pink-500/35 border border-pink-300/45 text-pink-100 font-black text-xs sm:text-[13px] flex items-center justify-center gap-1.5 shadow-sm hover:-translate-y-0.5 active:scale-95 transition-all cursor-pointer touch-manipulation"
                >
                  <span className="shrink-0">🃏</span>
                  <span className="truncate">Lật Thẻ 3D</span>
                </button>
              )}
            </div>
          </div>

          {/* Right: 4 Clean Symmetrical KPI Cards */}
          <div className="lg:col-span-5 grid grid-cols-2 gap-2.5 items-stretch min-w-0 w-full">
            <div className="p-3 sm:p-3.5 rounded-2xl bg-slate-900/80 border border-cyan-500/25 flex flex-col justify-between gap-1.5 min-w-0">
              <div className="flex items-center justify-between gap-1 text-[10.5px] font-black text-cyan-300">
                <span className="truncate">🇬🇧 Anh 3D</span>
                <span className="font-mono-code text-[10px] opacity-90">{enPct}%</span>
              </div>
              <div className="text-lg sm:text-xl font-black text-white font-mono-code leading-none">
                {masteredEnCount} <span className="text-[11px] text-slate-400 font-normal">/ {totalEn.toLocaleString('en-US')}</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-slate-950 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full" style={{ width: `${Math.max(4, enPct)}%` }} />
              </div>
            </div>

            <div className="p-3 sm:p-3.5 rounded-2xl bg-slate-900/80 border border-rose-500/25 flex flex-col justify-between gap-1.5 min-w-0">
              <div className="flex items-center justify-between gap-1 text-[10.5px] font-black text-rose-300">
                <span className="truncate">🇨🇳 Trung HSK</span>
                <span className="font-mono-code text-[10px] opacity-90">{zhPct}%</span>
              </div>
              <div className="text-lg sm:text-xl font-black text-white font-mono-code leading-none">
                {masteredZhCount} <span className="text-[11px] text-slate-400 font-normal">/ {totalZh.toLocaleString('en-US')}</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-slate-950 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-rose-400 to-amber-400 rounded-full" style={{ width: `${Math.max(4, zhPct)}%` }} />
              </div>
            </div>

            <div className="p-3 sm:p-3.5 rounded-2xl bg-slate-900/80 border border-amber-500/25 flex flex-col justify-between gap-1 min-w-0">
              <div className="flex items-center gap-1 text-[10.5px] font-black text-amber-300">
                <Star className="h-3.5 w-3.5 text-amber-300 fill-amber-300 shrink-0" />
                <span className="truncate">Sao Thưởng</span>
              </div>
              <div className="text-lg sm:text-xl font-black text-white font-mono-code leading-none">
                {effectiveStars.toLocaleString('en-US')}
              </div>
              <div className="text-[10px] text-slate-400 font-semibold truncate">
                {liveSnap.hskLessonsDone}/100 bài • {liveSnap.hskExamsPassed} đề
              </div>
            </div>

            <div className="p-3 sm:p-3.5 rounded-2xl bg-slate-900/80 border border-emerald-500/25 flex flex-col justify-between gap-1 min-w-0">
              <div className="flex items-center gap-1 text-[10.5px] font-black text-emerald-300">
                <Flame className="h-3.5 w-3.5 text-emerald-300 shrink-0" />
                <span className="truncate">Chuỗi Ngày</span>
              </div>
              <div className="text-lg sm:text-xl font-black text-white font-mono-code leading-none">
                {effectiveStreak} 🔥
              </div>
              <div className="text-[10px] text-slate-400 font-semibold truncate">
                Kỷ lục {attendanceInfo.longestStreak} ngày
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FOLDABLE DAILY CHECK-IN & SMART COACH STRIP */}
      <FoldableSection
        id="home_checkin_coach"
        scope="home_hub"
        title={
          attendanceInfo.todayCheckedIn
            ? `Điểm Danh Hôm Nay • Chuỗi ${attendanceInfo.streakDays} Ngày 🔥`
            : 'Điểm Danh Hôm Nay (+15⭐) & Gợi Ý AI'
        }
        subtitle={`${smartTip.icon} Gợi ý tiếp theo: ${smartTip.title}`}
        icon={accountInfo.avatar}
        badge={attendanceInfo.todayBonusClaimed ? '✅ Đã nhận +15⭐' : '✨ +15⭐'}
        accent="emerald"
        compactHeader
        defaultOpen={true}
        summaryChips={[
          `Chuỗi ${attendanceInfo.streakDays} ngày`,
          `Tổng ${attendanceInfo.totalDaysCheckedIn} ngày học`,
          smartTip.title
        ]}
      >
        <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <div className="h-9 w-9 rounded-xl bg-emerald-500/15 border border-emerald-400/35 flex items-center justify-center text-lg shrink-0">
              {accountInfo.avatar}
            </div>
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-black text-white truncate">
                {attendanceInfo.todayCheckedIn
                  ? `✅ Đã điểm danh • Chuỗi ${attendanceInfo.streakDays} ngày 🔥`
                  : `📅 Điểm danh hôm nay để nhận ngay +15⭐`}
              </div>
              <div className="text-[11px] text-slate-400 truncate">
                {smartTip.icon} Gợi ý: {smartTip.title}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
            <button
              type="button"
              onClick={() => onNavigateTab?.(smartTip.targetTab)}
              className="px-2.5 py-1.5 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/35 border border-indigo-400/35 text-indigo-200 text-[11px] font-bold flex items-center gap-1 cursor-pointer transition"
            >
              <span>Học gợi ý</span>
              <ArrowRight className="h-3 w-3" />
            </button>

            <button
              type="button"
              onClick={handleDailyCheckIn}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-black cursor-pointer border whitespace-nowrap transition ${attendanceInfo.todayBonusClaimed
                ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
                : 'bg-gradient-to-r from-amber-400 via-pink-400 to-fuchsia-400 text-slate-950 border-white/80 shadow'
                }`}
            >
              {attendanceInfo.todayBonusClaimed ? '✅ +15⭐' : '✨ Điểm Danh +15⭐'}
            </button>

            <button
              type="button"
              onClick={() => setShowAttendanceDays((v) => !v)}
              className="px-2 py-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-white/10 text-slate-300 text-[11px] font-bold flex items-center gap-1 cursor-pointer transition"
              title="Xem lịch điểm danh 8 ngày gần nhất"
            >
              <span className="hidden sm:inline">8 ngày</span>
              {showAttendanceDays ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>

        {showAttendanceDays && (
          <div className="pt-2.5 border-t border-white/[0.07] flex flex-col sm:flex-row items-center justify-between gap-2.5 animate-fadeIn">
            <span className="text-[11px] text-slate-300">
              Tổng {attendanceInfo.totalDaysCheckedIn} ngày đã học • Tiến độ lưu tự động theo tài khoản <strong>{accountInfo.displayName}</strong>.
            </span>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 shrink-0">
              {(attendanceInfo.days14 || []).slice(-8).map((d) => (
                <div
                  key={d.date}
                  title={`${d.date}${d.checkedIn ? ' • Đã điểm danh' : ' • Chưa điểm danh'}`}
                  className={`w-9 py-1 rounded-xl text-center border text-[10px] ${d.isToday
                    ? 'bg-pink-500/25 border-pink-300/80 text-white font-black'
                    : d.checkedIn
                      ? 'bg-emerald-500/20 border-emerald-400/45 text-emerald-100 font-bold'
                      : 'bg-slate-950/60 border-white/10 text-slate-500'
                    }`}
                >
                  <div className="text-[8.5px] opacity-80">{d.weekday}</div>
                  <div className="text-[10.5px] leading-tight">{d.checkedIn ? '✅' : d.dayNum}</div>
                </div>
              ))}
            </div>
          </div>
        )}
        </div>
      </FoldableSection>

      {/* 3. FOLDABLE PRIMARY 16-CARD QUICK LEARNING HUB (UNIFORM & SYMMETRIC 2×8 / 4×4 — ZERO ORPHAN ROW) */}
      <FoldableSection
        id="home_learning_modules"
        scope="home_hub"
        title="Tất Cả Phân Hệ Học Tập Song Ngữ 3D"
        subtitle="16 phân hệ chia đều 4×4 (Anh 3D, Trung HSK 1–9, Tập Viết Hán Tự, Siêu Game 300 Ải, Đồng Hồ 3D, Video HD...)"
        icon="🧩"
        badge="16 Phân Hệ • 4×4 Chẵn"
        accent="cyan"
        compactHeader
        defaultOpen={true}
        summaryChips={['16 phân hệ đối xứng 4×4', 'Anh 3D • Trung HSK • Tập Viết', 'Siêu Game 300 Ải • AI']}
        headerRight={
          <button
            type="button"
            onClick={() => onNavigateTab?.('intro')}
            className="child-lock-hide text-[11px] font-bold text-slate-300 hover:text-pink-300 cursor-pointer transition"
          >
            Giới thiệu →
          </button>
        }
      >
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-3 items-stretch">
          {quickTools.map((tool) => (
            <button
              key={tool.id}
              type="button"
              onClick={() => (tool.action ? tool.action() : onNavigateTab?.(tool.id))}
              className={`h-full min-h-[96px] sm:min-h-[72px] p-3 sm:p-3.5 rounded-2xl border text-left transition flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-2 sm:gap-3 cursor-pointer group hover:-translate-y-0.5 active:scale-[0.98] touch-manipulation ${tool.accent}`}
            >
              <span className="text-xl sm:text-2xl w-10 h-10 rounded-xl bg-slate-950/85 border border-white/10 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                {tool.icon}
              </span>
              <div className="space-y-0.5 min-w-0 text-center sm:text-left w-full">
                <div className="text-[11.5px] sm:text-[13px] font-black text-white leading-snug line-clamp-2 sm:line-clamp-1">{tool.title}</div>
                <div className="text-[10px] sm:text-[10.5px] text-slate-400 leading-snug line-clamp-1">{tool.subtitle}</div>
              </div>
            </button>
          ))}
        </div>
      </FoldableSection>

      {/* 4. COLLAPSIBLE SECONDARY PANELS (QUESTS & BILINGUAL SPOTLIGHT — ZERO CLUTTER BY DEFAULT) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {/* Panel A: Daily Quests (Collapsible) */}
        <section className="studio-surface rounded-2xl border border-amber-400/25 overflow-hidden">
          <button
            type="button"
            onClick={() => setShowQuestsPanel((v) => !v)}
            className="w-full px-4 py-3 flex items-center justify-between gap-2 text-left cursor-pointer hover:bg-white/[0.03] transition"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-base shrink-0">🎯</span>
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-black text-white truncate flex items-center gap-2">
                  <span>Nhiệm Vụ Hôm Nay ({completedQuestsCount}/{dailyQuests.length || 4})</span>
                  {claimableQuestsCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black">
                      +{claimableQuestsCount} thưởng
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-slate-400 truncate">Hoàn thành mục tiêu nhỏ để nhận tối đa +60⭐/ngày</div>
              </div>
            </div>
            <span className="text-slate-300 shrink-0">
              {showQuestsPanel ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </span>
          </button>

          {showQuestsPanel && (
            <div className="px-3.5 pb-3.5 pt-1 border-t border-white/[0.07] grid grid-cols-1 sm:grid-cols-2 gap-2.5 animate-fadeIn">
              {dailyQuests.map((q) => {
                const pct = Math.min(100, Math.round((q.current / Math.max(1, q.target)) * 100));
                return (
                  <div
                    key={q.id}
                    className={`p-3 rounded-xl border flex flex-col justify-between gap-2 ${q.accent}`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-lg shrink-0">{q.icon}</span>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-black text-white truncate">{q.title}</div>
                        <div className="text-[10px] text-slate-300 truncate">{q.current}/{q.target} • +{q.rewardStars}⭐</div>
                      </div>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-950/90 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-amber-300 via-pink-400 to-cyan-400"
                        style={{ width: `${Math.max(6, pct)}%` }}
                      />
                    </div>
                    {q.claimed ? (
                      <span className="text-center py-1 rounded-lg bg-emerald-500/20 text-emerald-200 text-[10.5px] font-black">
                        ✅ Đã nhận +{q.rewardStars}⭐
                      </span>
                    ) : q.completed ? (
                      <button
                        type="button"
                        onClick={(ev) => handleClaimQuest(q.id, ev)}
                        className="w-full py-1 rounded-lg bg-gradient-to-r from-amber-400 to-pink-500 text-slate-950 text-[10.5px] font-black cursor-pointer"
                      >
                        🎁 Nhận +{q.rewardStars}⭐
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onNavigateTab?.(q.targetTab)}
                        className="w-full py-1 rounded-lg bg-slate-950/80 hover:bg-slate-800 border border-white/15 text-slate-200 text-[10.5px] font-bold cursor-pointer transition"
                      >
                        Thực hiện →
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Panel B: Bilingual Spotlight & HSK 3.0 Deep Shortcuts (Collapsible) */}
        <section className="studio-surface rounded-2xl border border-indigo-400/25 overflow-hidden">
          <button
            type="button"
            onClick={() => setShowDiscoveryPanel((v) => !v)}
            className="w-full px-4 py-3 flex items-center justify-between gap-2 text-left cursor-pointer hover:bg-white/[0.03] transition"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-base shrink-0">✨</span>
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-black text-white truncate">
                  Thẻ Song Ngữ 3D ({matchedEnItem.word} · {currentPair.zh}) &amp; Lối Tắt HSK
                </div>
                <div className="text-[11px] text-slate-400 truncate">Nghe nhanh Anh–Trung, 100 Bài 3.0 &amp; 100 Đề Thi HSK</div>
              </div>
            </div>
            <span className="text-slate-300 shrink-0">
              {showDiscoveryPanel ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </span>
          </button>

          {showDiscoveryPanel && (
            <div className="px-3.5 pb-3.5 pt-2.5 border-t border-white/[0.07] space-y-3 animate-fadeIn">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-slate-950/90 border border-white/10 flex items-center justify-center shrink-0 p-1">
                    <VocabSmartIcon item={matchedEnItem} className="w-9 h-9 text-2xl" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-black text-emerald-300 truncate">{matchedEnItem.meaning}</div>
                    <div className="text-[11px] text-slate-300 truncate">
                      {matchedEnItem.word} ({matchedEnItem.ipa}) • {currentPair.zh} ({currentPair.pinyin})
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => speakWord(matchedEnItem.word, { lang: 'en-US' })}
                    className="p-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500 text-cyan-200 hover:text-slate-950 transition cursor-pointer"
                    title="Nghe Tiếng Anh"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => speakChineseWord(currentPair.zh, matchedEnItem.meaning, { bilingual: false })}
                    className="p-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500 text-rose-200 hover:text-white transition cursor-pointer"
                    title="Nghe Tiếng Trung"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextSpotlight}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-indigo-600 text-slate-200 hover:text-white transition cursor-pointer"
                    title="Đổi từ khác"
                  >
                    <Shuffle className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    try {
                      sessionStorage.setItem('kids_zh_target_section', 'study_abroad_prep');
                      window.dispatchEvent(new CustomEvent('kids-open-zh-section', { detail: { section: 'study_abroad_prep' } }));
                    } catch { }
                    onNavigateTab?.('chinese_dict');
                  }}
                  className="px-2 py-1.5 rounded-xl bg-emerald-600/25 hover:bg-emerald-600/45 border border-emerald-400/35 text-emerald-100 text-[10.5px] font-black cursor-pointer truncate"
                >
                  ✈️ Ôn 3.0 &amp; CSC
                </button>
                <button
                  type="button"
                  onClick={() => {
                    try {
                      sessionStorage.setItem('kids_zh_target_section', 'curriculum_30');
                      window.dispatchEvent(new CustomEvent('kids-open-zh-section', { detail: { section: 'curriculum_30' } }));
                    } catch { }
                    onNavigateTab?.('chinese_dict');
                  }}
                  className="px-2 py-1.5 rounded-xl bg-indigo-600/25 hover:bg-indigo-600/45 border border-indigo-400/35 text-indigo-100 text-[10.5px] font-black cursor-pointer truncate"
                >
                  🎓 100 Bài 3.0
                </button>
                <button
                  type="button"
                  onClick={() => {
                    try {
                      sessionStorage.setItem('kids_zh_target_section', 'exams');
                      window.dispatchEvent(new CustomEvent('kids-open-zh-section', { detail: { section: 'exams' } }));
                    } catch { }
                    onNavigateTab?.('chinese_dict');
                  }}
                  className="px-2 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/35 text-amber-200 text-[10.5px] font-black cursor-pointer truncate"
                >
                  📝 100 Đề Thi
                </button>
                <button
                  type="button"
                  onClick={() => openStudyClockStudio({ tab: 'clock' })}
                  className="px-2 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/35 text-cyan-200 text-[10.5px] font-black cursor-pointer truncate"
                >
                  ⏱️ Đồng Hồ 3D
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
