import { useState, useMemo, useCallback, useEffect } from 'react';
import {
  ArrowRight,
  BookOpen,
  Volume2,
  Shuffle,
  Flame,
  Star,
  ChevronDown,
  ChevronUp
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
  isCurrentUserMinhAnhPlanner,
  canAccessSystemOperations,
  isCurrentUserSystemOpsAllowed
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
import MobileNativeHomeApp from './MobileNativeHomeApp.jsx';
import { DailyHomeworkReminderBanner } from './DailyHomeworkStudioModal.jsx';
import { Mascot50ShowcaseStrip } from './Mascot50GalleryModal.jsx';
import { NewYear2027GreetingCard } from './NewYear2027FestiveLayer.jsx';
import RoleActorSyncBanner from './RoleActorSyncBanner.jsx';
import StageDedicatedHomeWorkspace from './StageDedicatedHomeWorkspace.jsx';
import { openQuickNoteAppShortcut } from './QuickNoteAppShortcut.jsx';
import SystemGrowthChartsPanel from './SystemGrowthChartsPanel.jsx';
import { triggerAutoRead } from '../services/globalAutoReadEngine.js';
import {
  getAutopilotConfig,
  isAutopilotFeatureActive,
  subscribeAutopilot,
  getLatestAutopilotResume
} from '../services/systemAutopilotEngine.js';
import {
  getLocalSubscriptionState,
  subscribeSubscriptionState,
  openSubscriptionUpgradeModal,
  getTierMeta
} from '../services/subscriptionTierEngine.js';
import {
  getSavedUserVisualConfig,
  subscribeVisualStudio,
  applyVisualStudioToDocument
} from '../services/visualEffectsStudioService.js';
import { KAWAII_BACKDROPS_CATALOG, resolveKawaiiBackdrop } from '../constants/kawaiiBackdropsCatalog.js';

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
  const canAccessSystemOps = currentUser
    ? canAccessSystemOperations(currentUser)
    : isCurrentUserSystemOpsAllowed();
  const [spotlightIndex, setSpotlightIndex] = useState(0);
  const [showAttendanceDays, setShowAttendanceDays] = useState(false);
  const [showQuestsPanel, setShowQuestsPanel] = useState(false);
  const [showDiscoveryPanel, setShowDiscoveryPanel] = useState(false);
  const [showExtrasShelf, setShowExtrasShelf] = useState(false);
  const [mobileExamDrawerOpen, setMobileExamDrawerOpen] = useState(false);
  const [activeMatryoshkaId, setActiveMatryoshkaId] = useState(''); // '' | 'english' | 'chinese' | 'arena' | 'studio' | 'all'

  // Obey global/page-wide "Gấp Gọn / Mở Đủ" broadcasts on Quests & Discovery panels too!
  useEffect(() => {
    const onBulkFold = (ev) => {
      const targetScope = ev?.detail?.scope || '*';
      if (targetScope === '*' || targetScope === 'home_hub') {
        const nextFolded = Boolean(ev?.detail?.folded);
        setShowExtrasShelf(!nextFolded);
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
  const [subState, setSubState] = useState(() => getLocalSubscriptionState());
  const [visualCfg, setVisualCfg] = useState(() => getSavedUserVisualConfig());

  useEffect(() => subscribeGarden500((next) => setGardenAlert(getGardenDailyAlertSnapshot(next))), []);
  useEffect(() => subscribeSubscriptionState(setSubState), []);
  useEffect(() => subscribeVisualStudio(setVisualCfg), []);

  const homeTierMeta = getTierMeta(subState?.tier || 'basic');
  const homeActiveBackdrop = resolveKawaiiBackdrop(visualCfg?.effectiveBackdropId);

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
    setSpotlightIndex((prev) => {
      const nextIdx = (prev + 1) % BILINGUAL_SPOTLIGHT_PAIRS.length;
      const nextPair = BILINGUAL_SPOTLIGHT_PAIRS[nextIdx];
      if (nextPair?.enKey) {
        triggerAutoRead(nextPair.enKey, { lang: 'en', delayMs: 120, source: 'home_spotlight' });
      }
      return nextIdx;
    });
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
    <div className="cq-container w-full mx-auto py-0.5 space-y-2.5 animate-fadeIn font-sans">
      {/* DEDICATED STANDALONE NATIVE MOBILE APP HOME (<768px — Completely distinct from Desktop Web!) */}
      <div className="md:hidden">
        <MobileNativeHomeApp
          vocabDatabase={vocabDatabase}
          masteredCards={masteredCards}
          masteredEnCount={masteredEnCount}
          masteredZhCount={masteredZhCount}
          enPct={enPct}
          zhPct={zhPct}
          effectiveStars={effectiveStars}
          effectiveStreak={effectiveStreak}
          learnerShortName={lastActorWord || learner.shortName || 'Bạn nhỏ'}
          liveSnap={liveSnap}
          attendanceInfo={attendanceInfo}
          dailyQuests={dailyQuests}
          gardenAlert={gardenAlert}
          canUseDailyPlanner={canUseDailyPlanner}
          canAccessSystemOps={canAccessSystemOps}
          onDailyCheckIn={handleDailyCheckIn}
          onClaimQuest={handleClaimQuest}
          onNavigateTab={onNavigateTab}
          onOpenLongman={onOpenLongman}
          addToast={addToast}
        />
      </div>

      {/* DESKTOP & TABLET STUDIO WEB HUB (>=768px — Refined Rose-Pink Minimalist Luxury!) */}
      <div className="hidden md:block space-y-2.5">
      {/* Continuous Daily Homework Reminder Banner (Synced to SQLite 2,000 Exercises & Teacher Grading!) */}
      <DailyHomeworkReminderBanner />

      {/* 1. LUMINOUS ROSE-PEARL GREETING HERO & EVEN QUICK LAUNCH BAR */}
      <section className="studio-surface kawaii-hero-card rounded-2xl p-4 sm:p-5 relative overflow-x-clip">
        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          {/* Left 7 Cols: Radiant Greeting Spotlight + Refined Primary Actions */}
          <div className="lg:col-span-7 space-y-3 text-left min-w-0">
            <div
              data-luminous-greeting="true"
              className="kids-luminous-greeting flex items-center gap-3.5 w-full"
            >
              {canAccessSystemOps ? (
                <button
                  type="button"
                  data-home-theme-mascot={activeMotif.mascot50Id || activeMotif.id}
                  onClick={() => window.dispatchEvent(new CustomEvent('kids-open-mascot50-gallery'))}
                  className="kids-mascot-luminous-frame relative shrink-0 w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center cursor-pointer hover:scale-105 transition-transform"
                  title={`${activeMotif.mascotName} — Bấm để chọn trong 50 Linh Vật 2D Động Cổ Tích & Vũ Trụ!`}
                >
                  <ThemeMascotArt motifId={activeMotif.mascot50Id || activeMotif.id} size={48} />
                  <span
                    aria-hidden="true"
                    className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-gradient-to-br from-pink-400 to-rose-500 text-[10px] text-white flex items-center justify-center shadow ring-2 ring-[#160d2d]"
                  >
                    ✨
                  </span>
                </button>
              ) : (
                <div
                  data-home-theme-mascot={activeMotif.mascot50Id || activeMotif.id}
                  className="kids-mascot-luminous-frame relative shrink-0 w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center select-none"
                  title={activeMotif.mascotName}
                >
                  <ThemeMascotArt motifId={activeMotif.mascot50Id || activeMotif.id} size={48} />
                </div>
              )}

              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex items-center justify-between sm:justify-start gap-2.5 flex-wrap">
                  <h2
                    data-preserve-size="true"
                    className="text-lg sm:text-[22px] font-black font-heading tracking-tight text-white leading-tight truncate"
                  >
                    <span className="text-white/95">Xin chào, </span>
                    <span className="kids-luminous-name">
                      {leadingActorWords ? `${leadingActorWords} ${lastActorWord}` : lastActorWord}
                    </span>{' '}
                    <span className="inline-block">👋</span>
                  </h2>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black whitespace-nowrap kids-rank-pill-rose">
                    <span>{rankInfo.icon}</span>
                    <span>{rankInfo.title}</span>
                  </span>
                </div>

                <div className="flex items-center gap-3 max-w-md">
                  <div className="flex-1 h-2.5 rounded-full bg-[#120926]/80 border border-pink-300/40 overflow-hidden">
                    <div
                      className="h-full rounded-full kids-xp-bar-fill transition-all duration-500"
                      style={{ width: `${Math.max(10, rankInfo.progressPct || 100)}%` }}
                    />
                  </div>
                  <span className="text-[11.5px] font-mono-code font-black text-pink-200 whitespace-nowrap">
                    {rankInfo.xp.toLocaleString('en-US')} XP
                  </span>
                </div>
              </div>
            </div>

            {/* 4 Sleek Cohesive Rose-Pink Luxury Launch Buttons */}
            <div data-even-mobile="true" className="hidden sm:grid grid-cols-2 sm:grid-cols-4 gap-2 w-full">
              <button
                type="button"
                onClick={() => onNavigateTab?.('flashcards')}
                className="rose-btn-primary h-9 px-2.5 rounded-xl font-black text-[11.5px] flex items-center justify-center gap-1.5 cursor-pointer touch-manipulation whitespace-nowrap hover:brightness-110 transition"
              >
                <BookOpen className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">Anh 3D</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigateTab?.('chinese_dict')}
                className="rose-btn-soft h-9 px-2.5 rounded-xl font-black text-[11.5px] flex items-center justify-center gap-1.5 cursor-pointer touch-manipulation whitespace-nowrap hover:brightness-115 transition"
              >
                <span className="shrink-0">🀄</span>
                <span className="truncate">Tiếng Trung</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigateTab?.('super_arena')}
                className="rose-btn-soft h-9 px-2.5 rounded-xl font-black text-[11.5px] flex items-center justify-center gap-1.5 cursor-pointer touch-manipulation whitespace-nowrap hover:brightness-115 transition"
              >
                <span className="shrink-0">🧠</span>
                <span className="truncate">Game 3D</span>
              </button>

              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent('kids-open-community-chat', { detail: { channel: 'general' } }))}
                className="rose-btn-soft h-9 px-2.5 rounded-xl font-black text-[11.5px] flex items-center justify-center gap-1.5 cursor-pointer touch-manipulation whitespace-nowrap hover:brightness-115 transition"
              >
                <span className="shrink-0">💬</span>
                <span className="truncate">Chat Chung</span>
              </button>
            </div>
          </div>

          {/* Right 5 Cols: 4 Airy Rose-Glass KPI Tiles + Direct 20-Backdrop & 3-Tier Bar */}
          <div className="lg:col-span-5 space-y-2.5 min-w-0 w-full">
            <div data-even-mobile="true" className="hidden sm:grid grid-cols-4 gap-1 sm:gap-1.5 md:gap-2.5 items-stretch min-w-0 w-full">
              <div className="kawaii-kpi-card p-2.5 rounded-2xl flex flex-col justify-between gap-1 min-w-0">
                <div className="flex items-center justify-between gap-1 text-[10px] font-black text-pink-200">
                  <span className="truncate">🇬🇧 Anh</span>
                  <span className="font-mono-code">{enPct}%</span>
                </div>
                <div className="text-base font-black text-white font-mono-code leading-none">
                  {masteredEnCount}
                </div>
                <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-pink-400 to-rose-300 rounded-full" style={{ width: `${Math.max(8, enPct)}%` }} />
                </div>
              </div>

              <div className="kawaii-kpi-card p-2.5 rounded-2xl flex flex-col justify-between gap-1 min-w-0">
                <div className="flex items-center justify-between gap-1 text-[10px] font-black text-pink-200">
                  <span className="truncate">🇨🇳 HSK</span>
                  <span className="font-mono-code">{zhPct}%</span>
                </div>
                <div className="text-base font-black text-white font-mono-code leading-none">
                  {masteredZhCount}
                </div>
                <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-rose-400 to-fuchsia-300 rounded-full" style={{ width: `${Math.max(8, zhPct)}%` }} />
                </div>
              </div>

              <div className="kawaii-kpi-card p-2.5 rounded-2xl flex flex-col justify-between gap-1 min-w-0">
                <div className="flex items-center gap-1 text-[10px] font-black text-pink-200">
                  <Star className="h-3 w-3 text-pink-300 fill-pink-300 shrink-0" />
                  <span className="truncate">Sao</span>
                </div>
                <div className="text-base font-black text-white font-mono-code leading-none truncate">
                  {effectiveStars.toLocaleString('en-US')}
                </div>
                <div className="text-[9.5px] text-pink-200/80 font-semibold truncate">
                  {liveSnap.hskExamsPassed} đề đạt
                </div>
              </div>

              <div className="kawaii-kpi-card p-2.5 rounded-2xl flex flex-col justify-between gap-1 min-w-0">
                <div className="flex items-center gap-1 text-[10px] font-black text-pink-200">
                  <Flame className="h-3 w-3 text-rose-400 shrink-0" />
                  <span className="truncate">Chuỗi</span>
                </div>
                <div className="text-base font-black text-white font-mono-code leading-none">
                  {effectiveStreak} 🔥
                </div>
                <div className="text-[9.5px] text-pink-200/80 font-semibold truncate">
                  Max {attendanceInfo.longestStreak}d
                </div>
              </div>
            </div>

            {/* Direct 1-Tap 20 Backdrops Switcher (Admin Only) + 3-Tier Plan Quick Strip */}
            <div className={`grid ${canAccessSystemOps ? 'grid-cols-2' : 'grid-cols-1'} gap-2`}>
              {canAccessSystemOps && (
                <button
                  type="button"
                  data-home-quick-backdrop-btn="true"
                  onClick={() => window.dispatchEvent(new CustomEvent('kids-open-backdrop-studio'))}
                  className="px-3 py-2 rounded-xl bg-white/[0.06] hover:bg-pink-500/18 border border-pink-300/40 text-left flex items-center justify-between gap-2 cursor-pointer transition"
                  title="Mở bảng chọn 20 Bộ Nền Nghệ Thuật & Hiệu Ứng"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-4 h-4 rounded-full shrink-0 border border-white/70"
                      style={{ background: homeActiveBackdrop?.previewSwatch || '#f472b6' }}
                    />
                    <div className="min-w-0">
                      <div className="text-[10.5px] font-black text-white truncate">🎨 20 Nền &amp; Hiệu Ứng</div>
                      <div className="text-[9.5px] text-pink-200/85 truncate">{homeActiveBackdrop?.name}</div>
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-pink-300 shrink-0" />
                </button>
              )}

              <button
                type="button"
                data-home-quick-tier-btn="true"
                onClick={() => openSubscriptionUpgradeModal({ tier: subState?.tier === 'basic' ? 'advanced' : 'vip_pro' })}
                className="px-3 py-2 rounded-xl bg-gradient-to-r from-pink-500/20 to-fuchsia-500/20 hover:brightness-115 border border-pink-300/55 text-left flex items-center justify-between gap-2 cursor-pointer transition"
                title="Xem 3 Gói Học (Cơ Bản · Nâng Cao · VIP Pro) & Nạp mở khóa"
              >
                <div className="min-w-0">
                  <div className="text-[10.5px] font-black text-white truncate">{homeTierMeta.icon} Gói {homeTierMeta.name}</div>
                  <div className="text-[9.5px] text-pink-200/90 truncate">Cơ Bản · Nâng Cao · VIP</div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-pink-200 shrink-0" />
              </button>
            </div>
          </div>
        </div>

        {/* 1-Tap Full-System Smart Auto-Resume Strip */}
        {autopilotOn && latestResume && latestResume.tab !== 'home' && (
          <div
            data-home-auto-resume="true"
            className="mt-2 pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2"
          >
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="px-1.5 py-0.5 rounded-md bg-emerald-400/20 border border-emerald-300/50 text-emerald-200 text-[9.5px] font-black shrink-0">
                ⚡ TIẾP TỤC
              </span>
              <span className="text-[11.5px] font-black text-white truncate">
                {latestResume.icon} {latestResume.title}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab?.(latestResume.tab)}
              className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-emerald-400 to-cyan-400 hover:brightness-110 text-slate-950 text-[10.5px] font-black inline-flex items-center gap-1 cursor-pointer shrink-0 transition"
            >
              <span>Học tiếp</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        )}
      </section>

      {/* MANDATORY DAILY GARDEN WATERING ALERT (Slim 1-Line Bar) */}
      {gardenAlert?.isMandatoryAlert && (
        <button
          type="button"
          data-daily-garden-alert="true"
          onClick={() => {
            try { sessionStorage.setItem('kids_arena_auto_game', 'garden'); } catch {}
            onNavigateTab?.('super_arena');
          }}
          className="w-full arena-tactile-btn text-left rounded-xl px-3 py-1.5 border border-amber-400/65 bg-gradient-to-r from-rose-950/90 via-amber-950/85 to-emerald-950/85 hover:border-amber-300 transition flex items-center justify-between gap-2 cursor-pointer"
        >
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-sm shrink-0">💧</span>
            <div className="text-[11px] font-black text-amber-100 truncate">
              Tưới cây hằng ngày: {gardenAlert.needsWaterCount} luống thiếu ẩm{gardenAlert.wiltingCount > 0 ? ` (${gardenAlert.wiltingCount} sắp héo!)` : ''} • {gardenAlert.weedCount} ô có cỏ
            </div>
          </div>
          <ArrowRight className="w-3.5 h-3.5 text-amber-300 shrink-0" />
        </button>
      )}

      {/* NEW YEAR 2027 FESTIVE COUNTDOWN & LUCKY RED ENVELOPE (+ 50 Mascots Strip ONLY for System Ops/Admin — hidden from students!) */}
      <NewYear2027GreetingCard compact addToast={addToast} />
      <RoleActorSyncBanner activeActorRole="student" compact />
      {canAccessSystemOps && <Mascot50ShowcaseStrip addToast={addToast} />}

      {/* V132: 4-STAGE DEDICATED LEARNING & WORKING SPACE (Zero-Noise Tailored Foundation + Specialized Pack) */}
      <StageDedicatedHomeWorkspace
        currentUser={currentUser}
        onNavigateTab={onNavigateTab}
        addToast={addToast}
      />

      {/* 1B. QUICK 1-TAP STRIP: BILINGUAL ALPHABET, EXCLUSIVE 3-TIER COURSES & QUICK NOTE APP SHORTCUT */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
        <button
          type="button"
          data-home-alphabet-shortcut="true"
          onClick={() => {
            try { sessionStorage.setItem('kids_phonetics_target_tab', 'alphabet'); } catch {}
            onNavigateTab?.('phonetics');
          }}
          className="rose-luxury-card text-left rounded-2xl px-3.5 py-2.5 border border-pink-300/50 bg-gradient-to-r from-pink-500/20 via-rose-500/15 to-fuchsia-500/20 hover:border-pink-200 transition flex items-center justify-between gap-2.5 cursor-pointer"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-pink-400 to-rose-500 text-white text-base flex items-center justify-center shrink-0 shadow">
              🔤
            </span>
            <div className="min-w-0">
              <div className="text-[12px] font-black text-white leading-tight truncate">Bảng Chữ Cái Việt–Anh–Trung</div>
              <div className="text-[10px] text-pink-200/90 truncate">29 Việt · 26 A–Z · Pinyin · 7 Bài Hát</div>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-pink-200 shrink-0" />
        </button>

        <button
          type="button"
          data-home-exclusive-courses-shortcut="true"
          onClick={() => onNavigateTab?.('detailed_path')}
          className="rose-luxury-card text-left rounded-2xl px-3.5 py-2.5 border border-pink-300/50 bg-gradient-to-r from-fuchsia-500/20 via-purple-500/15 to-pink-500/20 hover:border-pink-200 transition flex items-center justify-between gap-2.5 cursor-pointer"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-fuchsia-400 to-pink-500 text-white text-base flex items-center justify-center shrink-0 shadow">
              💎
            </span>
            <div className="min-w-0">
              <div className="text-[12px] font-black text-white leading-tight truncate">Khóa Học Riêng Biệt 3 Gói</div>
              <div className="text-[10px] text-pink-200/90 truncate">Cơ Bản · 🔒 Nâng Cao · 🔒 VIP Pro</div>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-pink-200 shrink-0" />
        </button>

        <button
          type="button"
          data-home-quick-note-shortcut="true"
          onClick={() => openQuickNoteAppShortcut({ source: 'home_hub' })}
          className="rose-luxury-card text-left rounded-2xl px-3.5 py-2.5 border border-amber-300/55 bg-gradient-to-r from-amber-500/20 via-orange-500/15 to-rose-500/20 hover:border-amber-200 transition flex items-center justify-between gap-2.5 cursor-pointer"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-300 to-orange-500 text-slate-950 text-base flex items-center justify-center shrink-0 shadow">
              📝
            </span>
            <div className="min-w-0">
              <div className="text-[12px] font-black text-white leading-tight truncate">Lối Tắt Note Nhanh (Alt+N)</div>
              <div className="text-[10px] text-amber-200/90 truncate">Ghi chú · Checklist · Nhắc ẩn &amp; Word</div>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-amber-200 shrink-0" />
        </button>

        <button
          type="button"
          data-home-hidden-reminder-shortcut="true"
          onClick={() => (canUseDailyPlanner ? onNavigateTab?.('daily_planner') : openQuickNoteAppShortcut({ source: 'home_reminder' }))}
          className="rose-luxury-card text-left rounded-2xl px-3.5 py-2.5 border border-emerald-300/50 bg-gradient-to-r from-emerald-500/20 via-teal-500/15 to-cyan-500/20 hover:border-emerald-200 transition flex items-center justify-between gap-2.5 cursor-pointer"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 text-slate-950 text-base flex items-center justify-center shrink-0 shadow">
              🔇
            </span>
            <div className="min-w-0">
              <div className="text-[12px] font-black text-white leading-tight truncate">
                {canUseDailyPlanner ? 'Kế Hoạch & Nhắc Ẩn Mọi Máy' : 'Hẹn Giờ Nhắc Ẩn Toàn Thiết Bị'}
              </div>
              <div className="text-[10px] text-emerald-200/90 truncate">Excel Times New Roman · Tự xóa lịch cũ</div>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-emerald-200 shrink-0" />
        </button>
      </div>

      {/* 2. SLEEK 4-CARD EXAM & AI CLINIC STRIP (Cohesive Rose-Pink Luxury Glass!) */}
      <section
        data-exam-center-spotlight="true"
        data-even-grid="true"
        className={`${mobileExamDrawerOpen ? 'grid' : 'hidden sm:grid'} grid-cols-2 lg:grid-cols-4 gap-3`}
      >
        <button
          type="button"
          onClick={() => onNavigateTab?.('english_exams')}
          className="rose-luxury-card text-left rounded-2xl p-3 border border-pink-300/45 bg-[#1b1033]/50 hover:border-pink-300 transition flex items-center gap-2.5 cursor-pointer"
        >
          <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-pink-400 to-rose-500 text-white text-base flex items-center justify-center shrink-0 shadow">
            🏛️
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-[12px] font-black text-white leading-tight truncate">2,000 Đề Anh</div>
            <div className="text-[10px] text-pink-200/85 truncate">IELTS · TOEIC · VSTEP · Cam</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            try { sessionStorage.setItem('kids_zh_target_section', 'exams'); } catch {}
            onNavigateTab?.('chinese_dict');
          }}
          className="rose-luxury-card text-left rounded-2xl p-3 border border-pink-300/45 bg-[#1b1033]/50 hover:border-pink-300 transition flex items-center gap-2.5 cursor-pointer"
        >
          <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-rose-400 to-fuchsia-500 text-white text-base flex items-center justify-center shrink-0 shadow">
            🀄
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-[12px] font-black text-white leading-tight truncate">Thi HSK 1–9</div>
            <div className="text-[10px] text-pink-200/85 truncate">CTI 3.0 · Audio · HSKK</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab?.('exam_guide')}
          data-exam-guide-banner="true"
          className="rose-luxury-card text-left rounded-2xl p-3 border border-pink-300/45 bg-[#1b1033]/50 hover:border-pink-300 transition flex items-center gap-2.5 cursor-pointer"
        >
          <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-fuchsia-400 to-pink-500 text-white text-base flex items-center justify-center shrink-0 shadow">
            📘
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-[12px] font-black text-white leading-tight truncate">Cẩm Nang Thi</div>
            <div className="text-[10px] text-pink-200/85 truncate">Luật thi &amp; quy đổi điểm</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => openGlobalMistakeNotebook({ tab: 'overview', source: 'all' })}
          data-error-clinic-banner="true"
          className="rose-luxury-card text-left rounded-2xl p-3 border border-pink-300/45 bg-[#1b1033]/50 hover:border-pink-300 transition flex items-center gap-2.5 cursor-pointer"
        >
          <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-pink-500 to-purple-500 text-white text-base flex items-center justify-center shrink-0 shadow">
            🩺
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-[12px] font-black text-white leading-tight truncate">Chữa Lỗi AI</div>
            <div className="text-[10px] text-pink-200/85 truncate">Sửa khẩu hình AI 6 tầng</div>
          </div>
        </button>
      </section>

      {/* 3. SLEEK EYE-LEVEL 4-HUB LEARNING GRID (ULTRA-COMPACT 2×2 ON PHONES / 4×1 DESKTOP!) */}
      <section
        data-matryoshka-hub="true"
        className="studio-surface rounded-2xl p-2 sm:p-3.5 space-y-2"
      >
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="text-sm sm:text-base shrink-0">{activeCapsule ? activeCapsule.icon : '✨'}</span>
            <h3 className="text-[11.5px] sm:text-[13.5px] font-black text-white leading-tight truncate">
              {activeCapsule
                ? `${activeCapsule.title} (4 Mục)`
                : activeMatryoshkaId === 'all'
                  ? 'Tất Cả 16 Phân Hệ'
                  : '4 Khu Học Tập'}
            </h3>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {activeMatryoshkaId && (
              <button
                type="button"
                onClick={() => setActiveMatryoshkaId('')}
                className="arena-tactile-btn px-2 py-0.5 sm:py-1 rounded-lg bg-amber-400/20 hover:bg-amber-400/35 border border-amber-300/50 text-amber-100 text-[10px] font-black cursor-pointer whitespace-nowrap"
              >
                ← 4 Khu
              </button>
            )}
            <button
              type="button"
              onClick={() => setActiveMatryoshkaId((cur) => (cur === 'all' ? '' : 'all'))}
              className="px-2 py-0.5 sm:py-1 rounded-lg bg-white/[0.08] hover:bg-white/15 border border-white/15 text-slate-200 text-[10px] font-black cursor-pointer whitespace-nowrap"
            >
              {activeMatryoshkaId === 'all' ? 'Thu Gọn' : '16 Mục'}
            </button>
          </div>
        </div>

        {/* LAYER 1: 4 ULTRA-COMPACT MASTER HUBS (2×2 Mobile / 4×1 Desktop) */}
        {!activeMatryoshkaId && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-1.5 sm:gap-2 items-stretch">
            {matryoshkaCapsules.map((cap) => (
              <button
                key={cap.id}
                type="button"
                data-matryoshka-door={cap.id}
                onClick={() => setActiveMatryoshkaId(cap.id)}
                className={`arena-cute-card arena-tactile-btn h-full p-2 sm:p-3 rounded-xl border bg-gradient-to-br ${cap.gradient} text-left flex sm:flex-col items-center sm:items-stretch justify-start sm:justify-between gap-2 sm:gap-1.5 cursor-pointer`}
              >
                <div className="flex items-center justify-between gap-1.5 shrink-0 sm:w-full">
                  <span className="h-7 w-7 sm:h-8 sm:w-8 rounded-lg kawaii-mascot-badge flex items-center justify-center text-sm sm:text-lg shrink-0">
                    {cap.icon}
                  </span>
                  <span className="hidden sm:inline-block px-1.5 py-0.5 rounded-full bg-slate-950/60 border border-amber-300/35 text-[9px] font-black text-amber-200 whitespace-nowrap">
                    4 mục {cap.mascot}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] sm:text-[13px] font-black text-white leading-tight truncate">{cap.title}</div>
                  <div className="hidden sm:block text-[9.5px] font-semibold text-pink-200/85 truncate">{cap.regionTag}</div>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* LAYER 2: SELECTED FOLDER'S 4 COMPACT CHILD MODULES (2×2 Mobile / 4×1 Desktop) */}
        {activeCapsule && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 items-stretch animate-fadeIn">
            {activeCapsule.children.map((tool) => (
              <button
                key={tool.id}
                type="button"
                onClick={() => (tool.action ? tool.action() : onNavigateTab?.(tool.id))}
                className={`arena-cute-card arena-tactile-btn h-full p-2.5 rounded-xl border text-left flex items-center gap-2 cursor-pointer ${tool.accent}`}
              >
                <span className="text-lg w-8 h-8 rounded-lg bg-slate-950/80 border border-white/15 flex items-center justify-center shrink-0">
                  {tool.icon}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-[11.5px] font-black text-white leading-tight truncate">{tool.title}</div>
                  <div className="text-[9.5px] text-slate-200/80 truncate mt-0.5">{tool.subtitle}</div>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* EXPANDED ALL 16 VIEW (COMPACT GRID: 2-COL MOBILE / 4-COL DESKTOP) */}
        {activeMatryoshkaId === 'all' && (
          <div data-even-mobile="true" className="grid grid-cols-2 md:grid-cols-4 gap-2 items-stretch animate-fadeIn">
            {quickTools.map((tool) => (
              <button
                key={tool.id}
                type="button"
                onClick={() => (tool.action ? tool.action() : onNavigateTab?.(tool.id))}
                className={`arena-tactile-btn h-full p-2 rounded-xl border text-left transition flex items-center gap-2 cursor-pointer ${tool.accent}`}
              >
                <span className="text-base w-7 h-7 rounded-lg bg-slate-950/85 border border-white/10 flex items-center justify-center shrink-0">
                  {tool.icon}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-black text-white leading-tight truncate">{tool.title}</div>
                  <div className="hidden sm:block text-[9.5px] text-slate-300 truncate">{tool.subtitle}</div>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* 4. COLLAPSED-BY-DEFAULT SECONDARY EXTRAS SHELF (Merges Exams/Clinic + Check-in + Quests + Spotlight on Mobile!) */}
      <div className="space-y-1.5">
        <button
          type="button"
          data-home-extras-toggle="true"
          onClick={() => {
            setShowExtrasShelf((v) => {
              const next = !v;
              setMobileExamDrawerOpen(next);
              return next;
            });
          }}
          className="w-full px-2.5 py-1.5 rounded-xl bg-slate-950/25 hover:bg-slate-900/40 border border-white/20 flex items-center justify-between gap-2 text-left cursor-pointer transition"
        >
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="text-xs shrink-0">🎯</span>
            <span className="text-[10.5px] sm:text-[11.5px] font-black text-slate-100 truncate">
              <span className="sm:hidden">Tab ẩn: Đề Thi · Chữa Lỗi · Nhiệm Vụ ({completedQuestsCount}/{dailyQuests.length || 4})</span>
              <span className="hidden sm:inline">Mở rộng: Điểm Danh ({!attendanceInfo.todayBonusClaimed ? '+15⭐' : 'Đã xong'}) • Nhiệm Vụ ({completedQuestsCount}/{dailyQuests.length || 4}) • Thẻ Song Ngữ</span>
            </span>
          </div>
          <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-cyan-200 shrink-0">
            <span>{showExtrasShelf ? 'Ẩn' : 'Mở'}</span>
            {showExtrasShelf ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
          </span>
        </button>

        {showExtrasShelf && (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5 animate-fadeIn">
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
        )}
      </div>

      {/* SYSTEM-WIDE LEARNER GROWTH TRAJECTORY CHART */}
      <SystemGrowthChartsPanel
        variant="learner"
        compact
        stats={{
          xp: rankInfo.xp,
          stars: effectiveStars,
          enMastered: masteredEnCount,
          zhMastered: masteredZhCount,
          streak: effectiveStreak
        }}
      />
      </div>
    </div>
  );
}
