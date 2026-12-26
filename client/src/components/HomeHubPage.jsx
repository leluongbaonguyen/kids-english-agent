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
import { openGlobalMistakeNotebook } from '../services/mistakeNotebookService.js';
import { getGardenDailyAlertSnapshot, subscribeGarden500 } from '../services/garden500Catalog.js';
import { useLearnerIdentity } from '../services/learnerIdentityEngine.js';
import FoldableSection from './FoldableSection.jsx';
import { SYSTEM_FOLD_BULK_EVENT } from '../services/systemFoldEngine.js';
import { ThemeMascotArt, useActiveLayoutMotif } from './ThemeMascotArt.jsx';
import {
  getAutopilotConfig,
  isAutopilotFeatureActive,
  subscribeAutopilot,
  getLatestAutopilotResume
} from '../services/systemAutopilotEngine.js';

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
  const learner = useLearnerIdentity(currentUser, currentActor);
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
  const [activeMatryoshkaId, setActiveMatryoshkaId] = useState(''); // '' | 'english' | 'chinese' | 'arena' | 'studio' | 'all'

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
  const [latestResume, setLatestResume] = useState(() => getLatestAutopilotResume());
  const [autopilotOn, setAutopilotOn] = useState(() => Boolean(getAutopilotConfig().masterEnabled));
  const [gardenAlert, setGardenAlert] = useState(() => getGardenDailyAlertSnapshot());

  useEffect(() => subscribeGarden500((next) => setGardenAlert(getGardenDailyAlertSnapshot(next))), []);

  useEffect(() => {
    const unsubAuto = subscribeAutopilot((cfg) => {
      setAutopilotOn(Boolean(cfg.masterEnabled));
      setLatestResume(getLatestAutopilotResume());
    });
    return unsubAuto;
  }, []);

  // Full-System Autopilot: automatically claim completed daily quests & silent check-in bonus!
  useEffect(() => {
    if (!isAutopilotFeatureActive('autoMaintainSmooth')) return;
    let totalAutoStars = 0;
    const snap = getUnifiedProgressSnapshot();
    const claimables = (snap.dailyQuests || []).filter((q) => q.completed && !q.claimed);
    claimables.forEach((q) => {
      const res = claimDailyQuestReward(q.id);
      if (res?.ok) totalAutoStars += Number(res.rewardStars || 0);
    });
    if (totalAutoStars > 0) {
      setLiveSnap(getUnifiedProgressSnapshot());
      addToast?.(`⚡ Tự động nhận +${totalAutoStars} ⭐ thưởng nhiệm vụ hằng ngày đã hoàn thành!`, 'success');
    }
  }, [currentActor, addToast]);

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

  const actorDisplayName = learner.displayName || accountInfo?.displayName || 'Học Viên';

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
      title: 'IPA, Pinyin & Nối–Bỏ Từ Giao Tiếp',
      subtitle: '44 IPA, Pinyin 21×36 & 97 mẫu Nối từ • Nuốt âm • Bỏ từ',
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
      id: 'daily_scenarios',
      icon: '🎭',
      title: '1,000 Tình Huống Đời Sống (SQLite)',
      subtitle: '20 chủ đề thực tế • Bấm từ tra nghĩa & nét viết',
      accent: 'text-amber-200 border-amber-400/50 hover:border-pink-300 bg-gradient-to-r from-amber-950/35 to-rose-950/35'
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
      title: 'Dịch Thuật Video AI Song Ngữ',
      subtitle: 'Tự động dịch phụ đề YouTube/MP4, Whisper AI & xuất Word',
      accent: 'text-amber-200 border-amber-400/35 hover:border-amber-300/70 bg-amber-950/20'
    },
    {
      id: 'co_study',
      icon: '👥',
      title: 'Phòng Học & Chơi 2–6 Máy',
      subtitle: 'Kết nối bạn học cùng thi đấu Real-Time',
      accent: 'text-cyan-300 border-cyan-500/25 hover:border-cyan-400/60 bg-cyan-950/15'
    },
    {
      id: 'ai_copilot_hub',
      icon: '🤖',
      title: 'Gia Sư AI & Đồng Hồ 3D',
      subtitle: 'Giải bài từng bước, Pomodoro 3D & nhắc học',
      accent: 'text-fuchsia-200 border-fuchsia-400/45 hover:border-cyan-300 bg-fuchsia-950/25',
      action: () => openAiCopilot({ view: 'chat' })
    }
  ];

  const completedQuestsCount = dailyQuests.filter((q) => q.completed || q.claimed).length;
  const claimableQuestsCount = dailyQuests.filter((q) => q.completed && !q.claimed).length;
  const activeMotif = useActiveLayoutMotif();

  // Matryoshka ("Búp Bê Nga") Strictly Even 4 Master Doors × 4 Child Modules = 16 Modules!
  const matryoshkaCapsules = useMemo(() => [
    {
      id: 'english',
      icon: '🇬🇧',
      mascot: '🦁',
      title: 'Lâu Đài Anh Ngữ 3D',
      regionTag: 'Bắc – Trung – Nam • A0→C2',
      desc: 'Kho từ 3D, Lộ trình 6 Cấp, 18 Poster & Lý thuyết A0–C2',
      gradient: 'from-cyan-500/30 via-sky-500/20 to-indigo-600/30 border-cyan-300/50',
      children: [
        { id: 'flashcards', icon: '🌟', title: 'Kho Từ Vựng Anh 3D', subtitle: '1,500+ từ minh họa 3D & giọng bản ngữ', accent: 'text-cyan-200 border-cyan-400/40 bg-cyan-950/30' },
        { id: 'detailed_path', icon: '🗺️', title: 'Lộ Trình 6 Cấp Độ', subtitle: '4 Giai đoạn • 140 Units bài bản', accent: 'text-amber-200 border-amber-400/40 bg-amber-950/30' },
        { id: 'poster', icon: '🎨', title: 'Khóa Học & 18 Poster', subtitle: 'Tranh minh họa sách giáo khoa 3D', accent: 'text-pink-200 border-pink-400/40 bg-pink-950/30' },
        { id: 'english_theory', icon: '📚', title: 'Lý Thuyết Anh A0–C2', subtitle: '14 chuyên đề song ngữ & IELTS', accent: 'text-indigo-200 border-indigo-400/40 bg-indigo-950/30' }
      ]
    },
    {
      id: 'chinese',
      icon: '🏮',
      mascot: '🐉',
      title: 'Học Viện Hoa Ngữ HSK',
      regionTag: 'HSK 1–9 • 1,000 Tình Huống',
      desc: '10,896 Từ HSK 1–9, 1,000 Tình Huống SQLite, Tập Viết & Lý Thuyết',
      gradient: 'from-rose-500/30 via-pink-500/20 to-amber-500/30 border-rose-300/50',
      children: [
        { id: 'chinese_dict', icon: '🀄', title: '10,896 Từ HSK 1–9', subtitle: '0 từ trùng • Phiên âm & Đọc Việt', accent: 'text-rose-200 border-rose-400/45 bg-rose-950/30' },
        { id: 'daily_scenarios', icon: '🎭', title: '1,000 Tình Huống Đời Sống', subtitle: '20 chủ đề SQLite • Từ điển & Nét viết', accent: 'text-amber-200 border-amber-400/50 bg-amber-950/35' },
        { id: 'chinese_writing', icon: '✍️', title: 'Tập Viết & 214 Bộ Thủ', subtitle: 'Chấm bút thuận từng nét chuẩn Ô Mễ', accent: 'text-emerald-200 border-emerald-400/40 bg-emerald-950/30' },
        { id: 'chinese_theory', icon: '🏮', title: 'Lý Thuyết HSK 1–9', subtitle: '62 lượng từ, ngữ pháp & 60 thành ngữ', accent: 'text-sky-200 border-sky-400/40 bg-sky-950/30' }
      ]
    },
    {
      id: 'arena',
      icon: '🎮',
      mascot: '👑',
      title: 'Đấu Trường & Kết Nối',
      regionTag: '300 Ải • 2–6 Người • Chat',
      desc: '8 Siêu Game 3D, Lật Thẻ, Phòng 2–6 Người & Chat Chung 🇻🇳',
      gradient: 'from-fuchsia-500/30 via-purple-500/25 to-pink-500/30 border-fuchsia-300/50',
      children: [
        { id: 'super_arena', icon: '🧠', title: '300 Ải & 8 Siêu Game', subtitle: 'Khủng Long 10 Boss • Cờ Tỉ Phú 3D', accent: 'text-pink-200 border-pink-400/50 bg-pink-950/35' },
        { id: 'co_study', icon: '👥', title: 'Phòng Game 2–6 Người', subtitle: 'Chơi & học chung thông suốt mọi mạng', accent: 'text-cyan-200 border-cyan-400/45 bg-cyan-950/30' },
        {
          id: 'community_chat_open',
          icon: '💬',
          title: 'Kênh Chat Chung 🇻🇳',
          subtitle: 'Chat trực tiếp Học Viên & Phụ Huynh',
          accent: 'text-amber-200 border-amber-300/50 bg-amber-950/30',
          action: () => window.dispatchEvent(new CustomEvent('kids-open-community-chat', { detail: { channel: 'general' } }))
        },
        { id: 'memory_game', icon: '🃏', title: 'Game Lật Thẻ 3D', subtitle: '10 cấp độ trí nhớ & đấu PvP online', accent: 'text-violet-200 border-violet-400/45 bg-violet-950/30' }
      ]
    },
    {
      id: 'studio',
      icon: '🎬',
      mascot: '🤖',
      title: 'Video, AI & Tiện Ích',
      regionTag: '100 Video • Gia Sư AI',
      desc: 'Học viện Video HD, Soạn Thảo AI, Đồng Hồ 3D & Từ Điển',
      gradient: 'from-emerald-500/28 via-teal-500/20 to-cyan-500/30 border-emerald-300/50',
      children: [
        { id: 'video_academy', icon: '🎬', title: '100 Video Anh–Trung HD', subtitle: 'Bài giảng chuẩn & luyện phát âm', accent: 'text-fuchsia-200 border-fuchsia-400/40 bg-fuchsia-950/30' },
        { id: 'video_composer', icon: '✍️', title: 'Dịch Thuật Video AI', subtitle: 'Tự dịch phụ đề YouTube/MP4 & xuất Word', accent: 'text-amber-200 border-amber-400/40 bg-amber-950/30' },
        canUseDailyPlanner
          ? { id: 'daily_planner', icon: '📅', title: 'Kế Hoạch & Chuông iPhone', subtitle: 'Việc làm, học tập & báo thức cute', accent: 'text-pink-200 border-pink-400/45 bg-pink-950/30' }
          : { id: 'study_clock_3d', icon: '⏱️', title: 'Đồng Hồ Học Tập 3D', subtitle: 'Pomodoro 3D & Gia Sư AI quản lý', accent: 'text-cyan-200 border-cyan-400/45 bg-cyan-950/30', action: () => openStudyClockStudio({ tab: 'clock' }) },
        {
          id: 'ai_copilot_hub',
          icon: '🤖',
          title: 'Gia Sư AI & Từ Điển',
          subtitle: 'Giải bài từng bước & tra từ tức thì',
          accent: 'text-emerald-200 border-emerald-400/45 bg-emerald-950/30',
          action: () => openAiCopilot({ view: 'chat' })
        }
      ]
    }
  ], [canUseDailyPlanner]);

  const activeCapsule = matryoshkaCapsules.find((c) => c.id === activeMatryoshkaId) || null;

  return (
    <div className="cq-container w-full mx-auto py-0.5 sm:py-2 space-y-3 sm:space-y-4 animate-fadeIn font-sans">
      {/* 1. STRICTLY SYMMETRIC 50/50 EVEN HERO (6+6 EQUAL HALVES — COMPACT NATIVE MOBILE HEADER!) */}
      <section className="studio-surface kawaii-hero-card rounded-[20px] sm:rounded-[26px] p-3 sm:p-5 relative overflow-x-clip">
        <div className="hidden sm:block absolute top-0 inset-x-0 h-[3px] rounded-t-[26px] bg-gradient-to-r from-amber-300 via-rose-400 to-cyan-400 opacity-90" />

        <div className="relative grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-5 items-stretch">
          {/* Left Equal Half (50%): Dynamic System Mascot Medallion + Greeting + 4 EVEN 3D Buttons */}
          <div className="space-y-2.5 sm:space-y-3 text-left flex flex-col justify-between items-stretch lg:items-start min-w-0">
            <div className="flex flex-row items-center lg:items-start gap-3 sm:gap-3.5 w-full">
              <div
                data-home-theme-mascot={activeMotif.id}
                className="relative shrink-0 w-[56px] h-[56px] sm:w-[76px] sm:h-[76px] rounded-[18px] sm:rounded-[22px] kawaii-mascot-badge flex items-center justify-center"
                title={`${activeMotif.mascotName} — ${activeMotif.mascotGreeting || activeMotif.name}`}
              >
                <ThemeMascotArt motifId={activeMotif.id} size={48} className="sm:hidden" />
                <ThemeMascotArt motifId={activeMotif.id} size={62} className="hidden sm:block" />
                <span className="hidden sm:inline-block absolute -bottom-1.5 px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-300 to-rose-400 text-slate-950 text-[8.5px] font-black shadow whitespace-nowrap">
                  {activeMotif.icon} #{String(activeMotif.number).padStart(2, '0')}
                </span>
              </div>

              <div className="space-y-1.5 sm:space-y-2 min-w-0 flex-1 w-full flex flex-col items-start">
                <div className="flex flex-wrap items-center justify-start gap-1.5">
                  <div className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/55 text-[10px] font-black text-amber-100 whitespace-nowrap">
                    <span>🇻🇳</span>
                    <span>{activeMotif.name} • {activeMotif.mascotName}</span>
                  </div>
                  <div className={`inline-flex items-center gap-1 px-2 sm:px-2.5 py-0.5 rounded-full border text-[9.5px] sm:text-[10px] font-black whitespace-nowrap shadow-sm ${rankInfo.badgeCls}`}>
                    <span>{rankInfo.icon}</span>
                    <span>{rankInfo.title}</span>
                    <span className="font-mono-code opacity-85">• {rankInfo.xp.toLocaleString('en-US')} XP</span>
                  </div>
                </div>

                <div className="space-y-1 w-full">
                  <h2 className="text-[17px] sm:text-2xl lg:text-[26px] font-black font-heading tracking-tight text-white leading-tight text-balance">
                    Xin chào,{' '}
                    {leadingActorWords && (
                      <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-pink-200 to-cyan-200">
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
                  <p className="hidden sm:block text-xs text-slate-200/90 leading-snug">
                    {activeMotif.mascotGreeting || `${totalEn.toLocaleString('en-US')} Anh 3D • ${totalZh.toLocaleString('en-US')} HSK 3.0 • 300 Ải`}
                  </p>

                  {rankInfo.nextRank && (
                    <div className="w-full max-w-sm pt-0.5 sm:pt-1 space-y-1">
                      <div className="flex items-center justify-between text-[9.5px] sm:text-[10px] font-bold text-slate-300">
                        <span>Thăng hạng</span>
                        <span className="font-mono-code text-amber-300">Còn {rankInfo.xpToNext} XP → {rankInfo.nextRank.icon}</span>
                      </div>
                      <div className="h-1.5 sm:h-2 rounded-full bg-slate-950/85 border border-pink-200/15 overflow-hidden p-[1px]">
                        <div
                          className={`h-full rounded-full bg-gradient-to-r ${rankInfo.gradient} transition-all duration-500`}
                          style={{ width: `${Math.max(8, rankInfo.progressPct)}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* 4 Symmetric Primary Learning Actions (Chunky 3D Kawaii Pressable Buttons — 2×2 Even!) */}
            <div className="grid grid-cols-2 gap-2 sm:gap-2.5 w-full pt-0.5">
              <button
                type="button"
                onClick={() => onNavigateTab?.('flashcards')}
                className="arena-tactile-btn arena-btn-3d min-h-[42px] sm:min-h-[44px] px-2.5 sm:px-3 py-2 rounded-xl sm:rounded-2xl bg-gradient-to-r from-cyan-400 via-sky-500 to-indigo-500 border-2 border-cyan-200/70 text-white font-black text-xs sm:text-[13px] flex items-center justify-center gap-1.5 cursor-pointer touch-manipulation whitespace-nowrap"
              >
                <BookOpen className="h-4 w-4 shrink-0" />
                <span>Anh Ngữ 3D</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigateTab?.('chinese_dict')}
                className="arena-tactile-btn arena-btn-3d min-h-[42px] sm:min-h-[44px] px-2.5 sm:px-3 py-2 rounded-xl sm:rounded-2xl bg-gradient-to-r from-pink-500 via-rose-500 to-amber-400 border-2 border-pink-200/70 text-white font-black text-xs sm:text-[13px] flex items-center justify-center gap-1.5 cursor-pointer touch-manipulation whitespace-nowrap"
              >
                <span className="shrink-0">🀄</span>
                <span>Tiếng Trung</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigateTab?.('super_arena')}
                className="arena-tactile-btn arena-btn-3d min-h-[42px] sm:min-h-[44px] px-2.5 sm:px-3 py-2 rounded-xl sm:rounded-2xl bg-gradient-to-r from-amber-400 via-fuchsia-500 to-violet-600 border-2 border-amber-200/75 text-white font-black text-xs sm:text-[13px] flex items-center justify-center gap-1.5 cursor-pointer touch-manipulation whitespace-nowrap"
              >
                <span className="shrink-0">🧠</span>
                <span>300 Ải &amp; Game</span>
              </button>

              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent('kids-open-community-chat', { detail: { channel: 'general' } }))}
                className="arena-tactile-btn min-h-[42px] sm:min-h-[44px] px-2.5 sm:px-3 py-2 rounded-xl sm:rounded-2xl bg-gradient-to-r from-emerald-500/45 via-teal-500/40 to-cyan-500/45 border-2 border-emerald-300/65 text-emerald-50 font-black text-xs sm:text-[13px] flex items-center justify-center gap-1.5 cursor-pointer touch-manipulation whitespace-nowrap"
              >
                <span className="shrink-0">💬</span>
                <span>Chat Chung 🇻🇳</span>
              </button>
            </div>
          </div>

          {/* Right Equal Half (50%): 4 Clean Symmetrical Luminous Candy-Plush KPI Cards (2×2 Even!) */}
          <div className="grid grid-cols-2 gap-2 sm:gap-2.5 items-stretch min-w-0 w-full">
            <div className="kawaii-kpi-card p-2.5 sm:p-3.5 rounded-2xl bg-[#1a1545]/85 border-2 border-cyan-300/35 flex flex-col justify-between gap-1.5 min-w-0">
              <div className="flex items-center justify-between gap-1 text-[10px] sm:text-[10.5px] font-black text-cyan-200">
                <span className="truncate">🇬🇧 Anh 3D</span>
                <span className="px-1.5 py-0.5 rounded-full bg-cyan-400/20 font-mono-code text-[9.5px] sm:text-[10px]">{enPct}%</span>
              </div>
              <div className="text-base sm:text-xl font-black text-white font-mono-code leading-none">
                {masteredEnCount} <span className="text-[10px] sm:text-[11px] text-slate-300 font-normal">/ {totalEn.toLocaleString('en-US')}</span>
              </div>
              <div className="w-full h-1.5 sm:h-2 rounded-full bg-slate-950/80 overflow-hidden p-[1px]">
                <div className="h-full bg-gradient-to-r from-cyan-300 to-sky-400 rounded-full" style={{ width: `${Math.max(6, enPct)}%` }} />
              </div>
            </div>

            <div className="kawaii-kpi-card p-2.5 sm:p-3.5 rounded-2xl bg-[#271544]/85 border-2 border-rose-300/35 flex flex-col justify-between gap-1.5 min-w-0">
              <div className="flex items-center justify-between gap-1 text-[10px] sm:text-[10.5px] font-black text-rose-200">
                <span className="truncate">🇨🇳 Trung HSK</span>
                <span className="px-1.5 py-0.5 rounded-full bg-rose-400/20 font-mono-code text-[9.5px] sm:text-[10px]">{zhPct}%</span>
              </div>
              <div className="text-base sm:text-xl font-black text-white font-mono-code leading-none">
                {masteredZhCount} <span className="text-[10px] sm:text-[11px] text-slate-300 font-normal">/ {totalZh.toLocaleString('en-US')}</span>
              </div>
              <div className="w-full h-1.5 sm:h-2 rounded-full bg-slate-950/80 overflow-hidden p-[1px]">
                <div className="h-full bg-gradient-to-r from-pink-400 to-amber-300 rounded-full" style={{ width: `${Math.max(6, zhPct)}%` }} />
              </div>
            </div>

            <div className="kawaii-kpi-card p-2.5 sm:p-3.5 rounded-2xl bg-[#271d3d]/85 border-2 border-amber-300/35 flex flex-col justify-between gap-1 min-w-0">
              <div className="flex items-center gap-1 text-[10px] sm:text-[10.5px] font-black text-amber-200">
                <Star className="h-3.5 w-3.5 text-amber-300 fill-amber-300 shrink-0" />
                <span className="truncate">Sao Thưởng</span>
              </div>
              <div className="text-base sm:text-xl font-black text-amber-100 font-mono-code leading-none">
                {effectiveStars.toLocaleString('en-US')}
              </div>
              <div className="text-[9.5px] sm:text-[10px] text-amber-200/80 font-semibold truncate">
                {liveSnap.hskLessonsDone}/100 bài • {liveSnap.hskExamsPassed} đề
              </div>
            </div>

            <div className="kawaii-kpi-card p-2.5 sm:p-3.5 rounded-2xl bg-[#152840]/85 border-2 border-emerald-300/35 flex flex-col justify-between gap-1 min-w-0">
              <div className="flex items-center gap-1 text-[10px] sm:text-[10.5px] font-black text-emerald-200">
                <Flame className="h-3.5 w-3.5 text-emerald-300 shrink-0" />
                <span className="truncate">Chuỗi Ngày</span>
              </div>
              <div className="text-base sm:text-xl font-black text-emerald-100 font-mono-code leading-none">
                {effectiveStreak} 🔥
              </div>
              <div className="text-[9.5px] sm:text-[10px] text-emerald-200/80 font-semibold truncate">
                Kỷ lục {attendanceInfo.longestStreak} ngày
              </div>
            </div>
          </div>
        </div>

        {/* 1-Tap Full-System Smart Auto-Resume Strip */}
        {autopilotOn && latestResume && latestResume.tab !== 'home' && (
          <div
            data-home-auto-resume="true"
            className="mt-3.5 pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2.5"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="px-2 py-0.5 rounded-lg bg-emerald-400/20 border border-emerald-300/50 text-emerald-200 text-[10px] font-black shrink-0">
                ⚡ TỰ ĐỘNG NHỚ BÀI
              </span>
              <span className="text-xs font-black text-white truncate">
                {latestResume.icon} {latestResume.title}
              </span>
              {latestResume.subtitle && (
                <span className="hidden sm:inline text-[11px] text-slate-300 truncate">
                  • {latestResume.subtitle}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab?.(latestResume.tab)}
              className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 hover:brightness-110 text-slate-950 text-xs font-black inline-flex items-center gap-1 cursor-pointer shrink-0 shadow transition"
            >
              <span>Tiếp tục ngay</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </section>

      {/* MANDATORY DAILY GARDEN WATERING ALERT (Cross-System Sync from 500-Plant 3D Garden) */}
      {gardenAlert?.isMandatoryAlert && (
        <button
          type="button"
          data-daily-garden-alert="true"
          onClick={() => {
            try { sessionStorage.setItem('kids_arena_auto_game', 'garden'); } catch {}
            onNavigateTab?.('super_arena');
          }}
          className="w-full arena-tactile-btn text-left rounded-[18px] px-3.5 py-2.5 border-2 border-amber-400/70 bg-gradient-to-r from-rose-950/95 via-amber-950/90 to-emerald-950/90 hover:border-amber-300 transition flex items-center justify-between gap-2.5 cursor-pointer"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-amber-400/25 border border-amber-300/60 text-lg flex items-center justify-center shrink-0">
              💧
            </span>
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-black text-amber-100 truncate">
                🚨 BẮT BUỘC TƯỚI CÂY HẰNG NGÀY: {gardenAlert.needsWaterCount} luống thiếu ẩm{gardenAlert.wiltingCount > 0 ? ` (${gardenAlert.wiltingCount} sắp héo!)` : ''}
              </div>
              <div className="text-[10.5px] text-emerald-100/85 truncate">
                Vườn 500 loài 3D • {gardenAlert.weedCount} ô mọc cỏ • Bấm để tưới nước &amp; nhổ cỏ ngay!
              </div>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-amber-300 shrink-0" />
        </button>
      )}

      {/* 1.5 INTERNATIONAL EXAM CENTER SPOTLIGHT (Strictly Even 2-Column Balanced Banner!) */}
      <section
        data-exam-center-spotlight="true"
        data-even-grid="true"
        className="grid grid-cols-1 md:grid-cols-2 gap-3"
      >
        <button
          type="button"
          onClick={() => onNavigateTab?.('english_exams')}
          className="arena-tactile-btn text-left rounded-[18px] sm:rounded-[20px] p-3 sm:p-4 border-2 border-amber-300/50 bg-gradient-to-br from-[#14173a] via-[#1f143b] to-[#2c1528] hover:border-amber-300 transition flex items-center justify-between gap-2.5 sm:gap-3 cursor-pointer"
        >
          <div className="flex items-center sm:items-start gap-2.5 sm:gap-3 min-w-0">
            <span className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-gradient-to-br from-amber-400 to-rose-500 text-slate-950 text-lg sm:text-xl flex items-center justify-center shrink-0">
              🏛️
            </span>
            <div className="min-w-0 space-y-0.5 sm:space-y-1">
              <div className="hidden sm:flex items-center gap-1.5 flex-wrap">
                <span className="px-2 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/45 text-amber-200 text-[9.5px] font-black uppercase">
                  1,500 Bộ Đề Quốc Tế
                </span>
                <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 text-[9.5px] font-black">
                  Audio · Biểu đồ · AI Nói
                </span>
              </div>
              <h3 className="text-[13px] sm:text-base font-black text-white leading-tight truncate">
                IELTS (500) · TOEIC/Topic (500) · VSTEP (500)
              </h3>
              <p className="hidden sm:block text-[11px] text-slate-300 line-clamp-1">
                Quy đổi Band 0–9, TOEIC 990 &amp; VSTEP B1–C1 chuẩn phòng thi CBT
              </p>
            </div>
          </div>
          <ArrowRight className="h-5 w-5 text-amber-300 shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => {
            try { sessionStorage.setItem('kids_zh_target_section', 'exams'); } catch {}
            onNavigateTab?.('chinese_dict');
          }}
          className="arena-tactile-btn text-left rounded-[18px] sm:rounded-[20px] p-3 sm:p-4 border-2 border-rose-300/50 bg-gradient-to-br from-[#23102f] via-[#1c1336] to-[#111d36] hover:border-rose-300 transition flex items-center justify-between gap-2.5 sm:gap-3 cursor-pointer"
        >
          <div className="flex items-center sm:items-start gap-2.5 sm:gap-3 min-w-0">
            <span className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-gradient-to-br from-rose-500 to-amber-400 text-white text-lg sm:text-xl flex items-center justify-center shrink-0">
              🀄
            </span>
            <div className="min-w-0 space-y-0.5 sm:space-y-1">
              <div className="hidden sm:flex items-center gap-1.5 flex-wrap">
                <span className="px-2 py-0.5 rounded-full bg-rose-500/20 border border-rose-400/45 text-rose-200 text-[9.5px] font-black uppercase">
                  CTI HSK 3.0 Mới Nhất
                </span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-[9.5px] font-black">
                  Studio Audio · Ảnh · HSKK AI
                </span>
              </div>
              <h3 className="text-[13px] sm:text-base font-black text-white leading-tight truncate">
                Phòng Thi HSK 1–9 CBT &amp; 100 Đề HSK 2–3
              </h3>
              <p className="hidden sm:block text-[11px] text-slate-300 line-clamp-1">
                Đa giọng Nam–Nữ Bắc Kinh, tự sửa lỗi phát âm &amp; đề thích ứng 10,896 từ
              </p>
            </div>
          </div>
          <ArrowRight className="h-5 w-5 text-rose-300 shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab?.('exam_guide')}
          data-exam-guide-banner="true"
          className="arena-tactile-btn text-left rounded-[20px] px-4 py-3 border border-amber-300/45 bg-gradient-to-r from-[#241118] via-[#1c142a] to-[#112036] hover:border-amber-300 transition flex items-center justify-between gap-3 cursor-pointer shadow"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-[#8B1E24] border border-[#F5D38A]/60 text-[#FFF8E7] text-lg flex items-center justify-center shrink-0">
              📘
            </span>
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-black text-[#FFF8E7] truncate">
                Cẩm Nang &amp; Bộ Quy Tắc Đề Thi
              </div>
              <div className="hidden sm:block text-[11px] text-amber-100/80 truncate">
                HSK 1–9 · IELTS · TOEIC · VSTEP &amp; quy đổi điểm
              </div>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-[#F5D38A] shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => openGlobalMistakeNotebook({ tab: 'overview', source: 'all' })}
          data-error-clinic-banner="true"
          className="arena-tactile-btn text-left rounded-[20px] px-4 py-3 border border-emerald-400/50 bg-gradient-to-r from-[#102624] via-[#131a34] to-[#261226] hover:border-emerald-300 transition flex items-center justify-between gap-3 cursor-pointer shadow"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-emerald-500/25 border border-emerald-300/60 text-emerald-100 text-lg flex items-center justify-center shrink-0">
              🩺
            </span>
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-black text-white truncate flex items-center gap-1.5">
                <span className="truncate">Chữa Lỗi &amp; Phát Âm AI</span>
                <span className="px-1.5 py-0.5 rounded-full bg-emerald-400 text-slate-950 text-[9px] font-black shrink-0">
                  MỚI
                </span>
              </div>
              <div className="hidden sm:block text-[11px] text-emerald-100/85 truncate">
                Phân tích đáp án 6 tầng, sửa khẩu hình EN/ZH &amp; thu âm chấm ngay
              </div>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-emerald-300 shrink-0" />
        </button>
      </section>

      {/* 2. NESTED 4-HUB DISCOVERY ARCHITECTURE (4 EVEN HUBS → CLICK DRILLS INTO 4 EVEN SUB-MODULES = 16 TOTAL!) */}
      <section
        data-matryoshka-hub="true"
        className="studio-surface rounded-[20px] sm:rounded-[26px] p-3.5 sm:p-5 space-y-3 sm:space-y-3.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-lg sm:text-xl shrink-0">{activeCapsule ? activeCapsule.icon : '✨'}</span>
            <div className="min-w-0">
              <h3 className="text-[13.5px] sm:text-base font-black text-white leading-tight truncate">
                {activeCapsule
                  ? `${activeCapsule.title} (4 Phân Hệ)`
                  : activeMatryoshkaId === 'all'
                    ? 'Tất Cả 16 Phân Hệ (Lưới Chẵn)'
                    : '4 Khu Học Tập Chính'}
              </h3>
              <p className="hidden sm:block text-[11px] text-slate-300 truncate">
                {activeCapsule
                  ? 'Chọn 1 trong 4 phân hệ bên dưới để vào học ngay'
                  : 'Mở từng lớp gọn gàng — 4 nhóm lớn × 4 chức năng con cân bằng chẵn'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {activeMatryoshkaId && (
              <button
                type="button"
                onClick={() => setActiveMatryoshkaId('')}
                className="arena-tactile-btn px-2.5 sm:px-3 py-1.5 rounded-xl bg-amber-400/20 hover:bg-amber-400/35 border border-amber-300/50 text-amber-100 text-[11px] font-black cursor-pointer whitespace-nowrap"
              >
                ← 4 Khu
              </button>
            )}
            <button
              type="button"
              onClick={() => setActiveMatryoshkaId((cur) => (cur === 'all' ? '' : 'all'))}
              className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-white/[0.08] hover:bg-white/15 border border-white/15 text-slate-200 text-[11px] font-black cursor-pointer whitespace-nowrap"
            >
              {activeMatryoshkaId === 'all' ? 'Thu Gọn' : 'Xem 16 Mục'}
            </button>
          </div>
        </div>

        {/* LAYER 1: 4 EVEN MASTER HUBS (2×2 Mobile/Tablet / 4×1 Desktop — ZERO vertical bloat!) */}
        {!activeMatryoshkaId && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3 items-stretch">
            {matryoshkaCapsules.map((cap) => (
              <button
                key={cap.id}
                type="button"
                data-matryoshka-door={cap.id}
                onClick={() => setActiveMatryoshkaId(cap.id)}
                className={`arena-cute-card arena-tactile-btn h-full p-3 sm:p-4 rounded-2xl border-2 bg-gradient-to-br ${cap.gradient} text-left flex flex-col justify-between gap-2.5 sm:gap-3 cursor-pointer`}
              >
                <div className="space-y-1.5 sm:space-y-2">
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="h-9 w-9 sm:h-11 sm:w-11 rounded-xl sm:rounded-2xl kawaii-mascot-badge flex items-center justify-center text-xl sm:text-2xl shrink-0">
                      {cap.icon}
                    </span>
                    <span className="px-1.5 sm:px-2 py-0.5 rounded-full bg-slate-950/75 border border-amber-300/35 text-[9px] sm:text-[9.5px] font-black text-amber-200 whitespace-nowrap">
                      4 mục {cap.mascot}
                    </span>
                  </div>
                  <div>
                    <div className="text-[13px] sm:text-[15px] font-black text-white leading-snug line-clamp-2">{cap.title}</div>
                    <div className="text-[9.5px] sm:text-[10.5px] font-bold text-pink-200/90 mt-0.5 truncate">{cap.regionTag}</div>
                  </div>
                  <p className="hidden sm:block text-[11px] text-slate-200/90 leading-relaxed line-clamp-2">{cap.desc}</p>
                </div>
                <div className="w-full py-1.5 px-2 sm:px-3 rounded-xl bg-slate-950/65 border border-white/15 text-center text-[10.5px] sm:text-[11px] font-black text-cyan-200">
                  Mở →
                </div>
              </button>
            ))}
          </div>
        )}

        {/* LAYER 2: SELECTED FOLDER'S EXACT 4 EVEN CHILD MODULES (2×2 Mobile / 4×1 Desktop) */}
        {activeCapsule && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3 items-stretch animate-fadeIn">
            {activeCapsule.children.map((tool) => (
              <button
                key={tool.id}
                type="button"
                onClick={() => (tool.action ? tool.action() : onNavigateTab?.(tool.id))}
                className={`arena-cute-card arena-tactile-btn h-full min-h-[104px] sm:min-h-[116px] p-3 sm:p-3.5 rounded-2xl border-2 text-left flex flex-col justify-between gap-2 cursor-pointer ${tool.accent}`}
              >
                <span className="text-xl sm:text-2xl w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-slate-950/80 border border-white/15 flex items-center justify-center shrink-0">
                  {tool.icon}
                </span>
                <div className="space-y-0.5 min-w-0">
                  <div className="text-xs sm:text-sm font-black text-white leading-snug">{tool.title}</div>
                  <div className="text-[10px] sm:text-[10.5px] text-slate-200/85 leading-snug line-clamp-2">{tool.subtitle}</div>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* EXPANDED ALL 16 VIEW (8×2 MOBILE / 4×4 DESKTOP — STRICTLY EVEN ZERO-ORPHAN GRID!) */}
        {activeMatryoshkaId === 'all' && (
          <div data-even-mobile="true" className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-3 items-stretch animate-fadeIn">
            {quickTools.map((tool) => (
              <button
                key={tool.id}
                type="button"
                onClick={() => (tool.action ? tool.action() : onNavigateTab?.(tool.id))}
                className={`arena-tactile-btn h-full min-h-[76px] sm:min-h-[84px] p-2.5 sm:p-3 rounded-2xl border text-left transition flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-1.5 sm:gap-3 cursor-pointer ${tool.accent}`}
              >
                <span className="text-xl sm:text-2xl w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-slate-950/85 border border-white/10 flex items-center justify-center shrink-0">
                  {tool.icon}
                </span>
                <div className="space-y-0.5 min-w-0 text-center sm:text-left w-full">
                  <div className="text-[11.5px] sm:text-[13px] font-black text-white leading-snug line-clamp-2 sm:line-clamp-1">{tool.title}</div>
                  <div className="hidden sm:block text-[10.5px] text-slate-300 leading-snug line-clamp-1">{tool.subtitle}</div>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* 3. EXACT 2 COMPACT UTILITY FOLDERS (CHECK-IN & QUESTS | BILINGUAL SPOTLIGHT — BOTH CLOSED BY DEFAULT!) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {/* Folder A: Unified Daily Check-in + AI Coach Tip + Daily Quests */}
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
                  <span>Điểm Danh &amp; Nhiệm Vụ ({completedQuestsCount}/{dailyQuests.length || 4})</span>
                  {(!attendanceInfo.todayBonusClaimed || claimableQuestsCount > 0) && (
                    <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black shrink-0">
                      {!attendanceInfo.todayBonusClaimed ? '+15⭐' : `+${claimableQuestsCount} quà`}
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-slate-300 truncate">
                  Chuỗi {attendanceInfo.streakDays} ngày 🔥 • Gợi ý: {smartTip.title}
                </div>
              </div>
            </div>
            <span className="text-slate-300 shrink-0">
              {showQuestsPanel ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </span>
          </button>

          {showQuestsPanel && (
            <div className="px-3.5 pb-3.5 pt-2.5 border-t border-white/[0.07] space-y-3 animate-fadeIn">
              {/* Check-in + Coach Quick Row */}
              <div className="p-2.5 rounded-xl bg-slate-950/65 border border-emerald-400/25 flex flex-wrap items-center justify-between gap-2">
                <div className="text-[11px] font-bold text-emerald-100 truncate">
                  {attendanceInfo.todayCheckedIn
                    ? `✅ Đã điểm danh • ${attendanceInfo.totalDaysCheckedIn} ngày tích lũy`
                    : '📅 Bấm điểm danh hôm nay để nhận ngay +15⭐'}
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onNavigateTab?.(smartTip.targetTab)}
                    className="px-2.5 py-1 rounded-lg bg-indigo-500/25 hover:bg-indigo-500/40 border border-indigo-400/35 text-indigo-100 text-[10.5px] font-bold cursor-pointer"
                  >
                    {smartTip.icon} Học gợi ý
                  </button>
                  <button
                    type="button"
                    onClick={handleDailyCheckIn}
                    className={`px-2.5 py-1 rounded-lg text-[10.5px] font-black cursor-pointer border ${
                      attendanceInfo.todayBonusClaimed
                        ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200'
                        : 'bg-gradient-to-r from-amber-400 to-pink-400 text-slate-950 border-white/80'
                    }`}
                  >
                    {attendanceInfo.todayBonusClaimed ? '✅ +15⭐' : '✨ Điểm Danh +15⭐'}
                  </button>
                </div>
              </div>

              <div data-even-mobile="true" className="grid grid-cols-2 gap-2">
                {dailyQuests.map((q) => {
                  const pct = Math.min(100, Math.round((q.current / Math.max(1, q.target)) * 100));
                  return (
                    <div
                      key={q.id}
                      className={`p-2.5 sm:p-3 rounded-xl border flex flex-col justify-between gap-1.5 sm:gap-2 ${q.accent}`}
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
            </div>
          )}
        </section>

        {/* Folder B: Bilingual Spotlight & HSK 3.0 Deep Shortcuts (Closed by Default) */}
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
                  Thẻ Song Ngữ ({matchedEnItem.word} · {currentPair.zh}) &amp; Lối Tắt HSK
                </div>
                <div className="text-[11px] text-slate-300 truncate">Nghe nhanh Anh–Trung, 100 Bài 3.0 &amp; 100 Đề Thi HSK</div>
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
