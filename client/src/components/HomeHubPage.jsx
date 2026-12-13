import React, { useState, useMemo, useCallback, useEffect } from 'react';
import {
  ArrowRight,
  BookOpen,
  Sparkles,
  Volume2,
  Shuffle,
  Flame,
  Star,
  Layers,
  Award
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
  ACCOUNT_SWITCHED_EVENT
} from '../services/accountSessionEngine.js';
import { recordUserAction } from '../services/userStateVault.js';
import { getLiveSystemSnapshot, subscribeLiveSystemConfig } from '../services/liveSystemConfig.js';
import { trigger3DSparkleBurst } from './Global3DMotionEngine.jsx';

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
  onNavigateTab,
  onOpenLongman,
  onOpenUserProfile,
  addToast
}) {
  const [spotlightIndex, setSpotlightIndex] = useState(0);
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
          `✅ Tài khoản ${accountInfo.displayName} đã điểm danh hôm nay lúc ${
            res?.todayFirstCheckInAt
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
      id: 'review_cycles',
      icon: '🔁',
      title: 'Ôn Tập Chu Kỳ SRS',
      subtitle: 'Thuật toán trí nhớ SM-2',
      accent: 'text-emerald-300 border-emerald-500/25 hover:border-emerald-400/60 bg-emerald-950/15'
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
      id: 'phonetics_en',
      icon: '🇬🇧',
      title: 'Bảng 44 Âm IPA Anh',
      subtitle: 'Nguyên âm, phụ âm & khẩu hình',
      accent: 'text-sky-300 border-sky-500/25 hover:border-sky-400/60 bg-sky-950/15',
      action: () => {
        try {
          sessionStorage.setItem('kids_phonetics_target_tab', 'en');
          window.dispatchEvent(new CustomEvent('kids-open-phonetics-tab', { detail: { tab: 'en' } }));
        } catch {}
        onNavigateTab?.('phonetics');
      }
    },
    {
      id: 'phonetics_zh',
      icon: '🇨🇳',
      title: 'Bảng Pinyin Trung 21×36',
      subtitle: 'Thanh mẫu, vận mẫu & biến điệu',
      accent: 'text-rose-300 border-rose-500/25 hover:border-rose-400/60 bg-rose-950/15',
      action: () => {
        try {
          sessionStorage.setItem('kids_phonetics_target_tab', 'zh');
          window.dispatchEvent(new CustomEvent('kids-open-phonetics-tab', { detail: { tab: 'zh' } }));
        } catch {}
        onNavigateTab?.('phonetics');
      }
    },
    {
      id: 'english_theory',
      icon: '📚',
      title: 'Lý Thuyết Tiếng Anh A0–C2',
      subtitle: '10 chuyên đề ngữ pháp, bẫy thi & IELTS',
      accent: 'text-amber-300 border-amber-500/25 hover:border-amber-400/60 bg-amber-950/15'
    },
    {
      id: 'chinese_theory',
      icon: '🏮',
      title: 'Lý Thuyết Tiếng Trung HSK 1–9',
      subtitle: 'Ngữ pháp, lượng từ, 214 bộ thủ & thành ngữ',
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
      id: 'daily_planner',
      icon: '📅',
      title: 'Kế Hoạch Hằng Ngày & Chuông iPhone',
      subtitle: 'Việc làm, học tập, ăn uống • Nạp Excel & Báo thức Cute',
      accent: 'text-pink-200 border-pink-400/45 hover:border-pink-300 bg-pink-950/25'
    },
    {
      id: 'video_academy',
      icon: '🎬',
      title: 'Học Viện Video Anh – Trung HD',
      subtitle: '16+ bài giảng chi tiết & luyện phát âm',
      accent: 'text-fuchsia-300 border-fuchsia-500/25 hover:border-fuchsia-400/60 bg-fuchsia-950/15'
    },
    {
      id: 'zh_flip_game',
      icon: '🎴',
      title: 'Game Lật Thẻ Tiếng Trung HSK',
      subtitle: '6 chế độ ghép thẻ, AI Panda & màu thanh',
      accent: 'text-rose-300 border-rose-500/25 hover:border-rose-400/60 bg-rose-950/15'
    },
    {
      id: 'co_study',
      icon: '👥',
      title: 'Phòng Học & Chơi 2 Máy (P2P)',
      subtitle: 'Kết nối bạn học cùng thi đấu Real-Time',
      accent: 'text-cyan-300 border-cyan-500/25 hover:border-cyan-400/60 bg-cyan-950/15'
    }
  ];

  return (
    <div className="cq-container w-full max-w-7xl mx-auto py-2 space-y-6 animate-fadeIn font-sans">
      {/* 1. PERSONAL COMMAND HERO BENTO (100% CENTERED & EVENLY DIVIDED) */}
      <section className="studio-surface rounded-3xl p-4 sm:p-6 md:p-7 relative overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-cyan-400 via-pink-400 to-amber-400 opacity-85" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-center">
          {/* Welcome & Primary CTA — Symmetrically Centered 3D Stage on ALL Screens */}
          <div className="lg:col-span-7 space-y-4 text-center flex flex-col items-center min-w-0">
            <div className="flex flex-wrap items-center justify-center gap-2">
              <div className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1 rounded-full bg-white/[0.07] border border-pink-300/30 text-[11px] sm:text-xs font-bold text-slate-200 whitespace-nowrap shadow">
                <Sparkles className="h-3.5 w-3.5 text-amber-300 shrink-0" />
                <span>{sysSnap?.systemConfig?.heroBadge || 'Học Viện Song Ngữ V10.0 • 3D Ultra Studio'}</span>
              </div>
              <div className={`inline-flex items-center justify-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-black whitespace-nowrap shadow ${rankInfo.badgeCls}`}>
                <span>{rankInfo.icon}</span>
                <span>Hạng {rankInfo.rank}: {rankInfo.title}</span>
                <span className="font-mono-code opacity-85">({rankInfo.xp.toLocaleString('en-US')} XP)</span>
              </div>
            </div>

            {/* 3D Floating Kawaii Mascot Orb + Dual-Axis Holographic Orbit Rings */}
            <div className="relative flex items-center justify-center w-18 h-18 sm:w-22 sm:h-22 my-0.5">
              <div className="holo-3d-ring absolute inset-0 rounded-full border-2 border-pink-300/55 shadow-[0_0_24px_rgba(244,114,182,0.45)]" />
              <div className="holo-3d-ring-alt absolute inset-1 rounded-full border-2 border-cyan-300/45 shadow-[0_0_20px_rgba(56,189,248,0.4)]" />
              <div className={`icon-3d-float w-14 h-14 sm:w-16 sm:h-16 rounded-3xl bg-gradient-to-br ${rankInfo.gradient} border-2 border-white/70 flex items-center justify-center text-3xl sm:text-4xl shadow-xl`}>
                {rankInfo.icon}
              </div>
            </div>

            <div className="space-y-2 max-w-2xl mx-auto">
              <h2 className="text-[20px] sm:text-3xl font-black font-heading tracking-tight text-white leading-tight text-balance">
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
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-xl mx-auto text-pretty">
                Không gian học tập tích hợp <strong className="text-cyan-300">{totalEn.toLocaleString('en-US')} từ Tiếng Anh 3D</strong>,{' '}
                <strong className="text-rose-300">{totalZh.toLocaleString('en-US')} từ Tiếng Trung HSK 1–6</strong>,{' '}
                <strong className="text-amber-300">100 đề thi HSK</strong> và <strong className="text-emerald-300">SRS SM-2</strong>.
              </p>

              {/* Rank XP Progress Pill */}
              {rankInfo.nextRank && (
                <div className="max-w-sm mx-auto pt-1 space-y-1">
                  <div className="flex items-center justify-between text-[10px] font-bold text-slate-300 px-1">
                    <span>{rankInfo.icon} {rankInfo.title}</span>
                    <span className="font-mono-code text-amber-300">Còn {rankInfo.xpToNext} XP → {rankInfo.nextRank.icon} {rankInfo.nextRank.title}</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-950/90 border border-white/10 overflow-hidden p-0.5">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${rankInfo.gradient} transition-all duration-500`}
                      style={{ width: `${Math.max(8, rankInfo.progressPct)}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1 w-full max-w-xl mx-auto">
              <button
                type="button"
                onClick={() => onNavigateTab?.('flashcards')}
                className="btn-3d-kawaii w-full px-3 sm:px-4 py-2.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer touch-anchor-btn"
              >
                <BookOpen className="h-4 w-4 shrink-0" />
                <span>Anh Ngữ 3D</span>
                <ArrowRight className="hidden sm:inline h-3.5 w-3.5 shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => onNavigateTab?.('chinese_dict')}
                className="btn-3d-kawaii w-full px-3 sm:px-4 py-2.5 rounded-2xl bg-gradient-to-r from-rose-500 to-amber-500 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer touch-anchor-btn"
              >
                <span className="shrink-0">🀄</span>
                <span>Từ Điển HSK</span>
                <ArrowRight className="hidden sm:inline h-3.5 w-3.5 shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => onNavigateTab?.('zh_flip_game')}
                className="btn-3d-kawaii w-full px-3 sm:px-4 py-2.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer border border-purple-300/35 touch-anchor-btn"
              >
                <span className="shrink-0">🎴</span>
                <span>Lật Thẻ Trung</span>
                <ArrowRight className="hidden sm:inline h-3.5 w-3.5 shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => onNavigateTab?.('co_study')}
                className="btn-3d-kawaii w-full px-3 sm:px-4 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer border border-emerald-300/35 touch-anchor-btn"
              >
                <span className="shrink-0">👥</span>
                <span>Học 2 Máy P2P</span>
                <ArrowRight className="hidden sm:inline h-3.5 w-3.5 shrink-0" />
              </button>

              {onOpenUserProfile && (
                <button
                  type="button"
                  onClick={onOpenUserProfile}
                  className="btn-3d-kawaii col-span-2 w-full px-4 py-2.5 rounded-2xl bg-slate-900/95 hover:bg-slate-800 border border-pink-300/30 text-slate-100 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer touch-anchor-btn"
                >
                  <Award className="h-4 w-4 text-amber-300 shrink-0" />
                  <span>Hồ Sơ Thành Tích &amp; Huy Hiệu</span>
                </button>
              )}
            </div>
          </div>

          {/* Live Mastery Metrics Grid — 4 Identical Symmetrical 3D Tilt Cards */}
          <div className="lg:col-span-5 grid grid-cols-2 gap-3 items-stretch min-w-0 w-full">
            <div className="card-3d-tilt p-3.5 sm:p-4 rounded-2xl bg-slate-900/85 border border-cyan-500/30 flex flex-col items-center justify-between text-center gap-2 min-w-0 h-full">
              <div className="inline-flex items-center justify-center gap-1.5 text-[11px] font-black text-cyan-300">
                <span>🇬🇧 Anh Ngữ 3D</span>
                <span className="px-1.5 py-0.5 rounded-md bg-cyan-500/15 font-mono-code text-[10px]">{enPct}%</span>
              </div>
              <div className="text-xl sm:text-2xl font-black text-white font-mono-code leading-none">
                {masteredEnCount} <span className="text-xs text-slate-400 font-normal">/ {totalEn.toLocaleString('en-US')}</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-slate-950 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full" style={{ width: `${Math.max(4, enPct)}%` }} />
              </div>
            </div>

            <div className="card-3d-tilt p-3.5 sm:p-4 rounded-2xl bg-slate-900/85 border border-rose-500/30 flex flex-col items-center justify-between text-center gap-2 min-w-0 h-full">
              <div className="inline-flex items-center justify-center gap-1.5 text-[11px] font-black text-rose-300">
                <span>🇨🇳 Trung HSK</span>
                <span className="px-1.5 py-0.5 rounded-md bg-rose-500/15 font-mono-code text-[10px]">{zhPct}%</span>
              </div>
              <div className="text-xl sm:text-2xl font-black text-white font-mono-code leading-none">
                {masteredZhCount} <span className="text-xs text-slate-400 font-normal">/ {totalZh.toLocaleString('en-US')}</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-slate-950 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-rose-400 to-amber-400 rounded-full" style={{ width: `${Math.max(4, zhPct)}%` }} />
              </div>
            </div>

            <div className="card-3d-tilt p-3.5 sm:p-4 rounded-2xl bg-slate-900/85 border border-amber-500/30 flex flex-col items-center justify-between text-center gap-1.5 min-w-0 h-full">
              <div className="inline-flex items-center justify-center gap-1.5 text-[11px] font-black text-amber-300">
                <Star className="h-3.5 w-3.5 text-amber-300 fill-amber-300 shrink-0" />
                <span>Sao Thưởng</span>
              </div>
              <div className="text-xl sm:text-2xl font-black text-white font-mono-code leading-none">
                {effectiveStars.toLocaleString('en-US')}
              </div>
              <div className="text-[10.5px] text-slate-400 font-semibold leading-snug">
                {liveSnap.hskLessonsDone}/100 bài • {liveSnap.hskExamsPassed} đề
              </div>
            </div>

            <div className="card-3d-tilt p-3.5 sm:p-4 rounded-2xl bg-slate-900/85 border border-emerald-500/30 flex flex-col items-center justify-between text-center gap-1.5 min-w-0 h-full">
              <div className="inline-flex items-center justify-center gap-1.5 text-[11px] font-black text-emerald-300">
                <Flame className="h-3.5 w-3.5 text-emerald-300 shrink-0" />
                <span>Chuỗi Ngày</span>
              </div>
              <div className="text-xl sm:text-2xl font-black text-white font-mono-code leading-none">
                {effectiveStreak} 🔥
              </div>
              <div className="text-[10.5px] text-slate-400 font-semibold leading-snug">
                {liveSnap.zhFlipGamesPlayed} ván TQ • {liveSnap.memoryStars}⭐ 3D
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 1.25 PER-ACCOUNT ISOLATED DAILY ATTENDANCE & AUTO-SAVE STATUS STRIP (V14.0) */}
      <section className="studio-surface rounded-3xl p-4 sm:p-5 border border-emerald-400/35">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-emerald-500/25 via-cyan-500/20 to-pink-500/25 border border-emerald-300/50 flex items-center justify-center text-2xl shrink-0 shadow">
              {accountInfo.avatar}
            </div>
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/45 text-emerald-200 text-[10px] font-black uppercase">
                  📅 Điểm Danh Riêng Từng Tài Khoản
                </span>
                <span className="px-2 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/35 text-cyan-200 text-[10px] font-bold">
                  ⏱️ Tự về Intro sau 3p rời hệ thống / tắt chạy nền
                </span>
              </div>
              <h3 className="text-sm sm:text-base font-black text-white truncate">
                {accountInfo.displayName} • Chuỗi{' '}
                <span className="text-amber-300">{attendanceInfo.streakDays} ngày 🔥</span>{' '}
                <span className="text-xs font-bold text-slate-300">
                  (Kỷ lục {attendanceInfo.longestStreak} • Tổng {attendanceInfo.totalDaysCheckedIn} ngày)
                </span>
              </h3>
              <p className="text-[11px] text-slate-300">
                {attendanceInfo.todayCheckedIn
                  ? `✅ Đã điểm danh hôm nay lúc ${
                      attendanceInfo.todayFirstCheckInAt
                        ? new Date(attendanceInfo.todayFirstCheckInAt).toLocaleTimeString('vi-VN', {
                            hour: '2-digit',
                            minute: '2-digit'
                          })
                        : 'vừa xong'
                    } • Mọi thao tác quan trọng của tài khoản này tự động lưu vào Vault.`
                  : '⏳ Bấm Điểm Danh Hôm Nay để ghi nhận sổ riêng cho tài khoản này & nhận +15⭐!'}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
            {/* Compact 7-day attendance strip */}
            <div className="grid grid-cols-7 gap-1">
              {(attendanceInfo.days14 || []).slice(-7).map((d) => (
                <div
                  key={d.date}
                  title={`${d.date}${d.checkedIn ? ' • Đã điểm danh' : ' • Chưa điểm danh'}`}
                  className={`w-9 py-1 rounded-xl text-center border text-[10px] ${
                    d.isToday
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

            <button
              type="button"
              onClick={handleDailyCheckIn}
              className={`btn-3d-kawaii px-4 py-2.5 rounded-2xl text-xs font-black cursor-pointer border whitespace-nowrap shrink-0 ${
                attendanceInfo.todayBonusClaimed
                  ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                  : 'bg-gradient-to-r from-amber-400 via-pink-400 to-fuchsia-400 text-slate-950 border-white/80 shadow-lg'
              }`}
            >
              {attendanceInfo.todayBonusClaimed ? '✅ Đã Điểm Danh (+15⭐)' : '✨ Điểm Danh +15⭐'}
            </button>
          </div>
        </div>
      </section>

      {/* 1.5 SMART AI STUDY COACH & 4 DAILY QUESTS BENTO (3D KAWAII REWARD ENGINE) */}
      <section className="studio-surface rounded-3xl p-4 sm:p-6 space-y-4">
        <div className="flex flex-col items-center text-center gap-2 border-b border-white/[0.08] pb-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-200 text-[10.5px] font-black uppercase tracking-wider">
            <span>{smartTip.icon}</span>
            <span>{smartTip.badge}</span>
          </span>
          <h3 className="text-base sm:text-xl font-black text-white font-heading text-balance">
            {smartTip.title}
          </h3>
          <p className="text-xs text-slate-300 max-w-2xl text-pretty">{smartTip.desc}</p>
          <button
            type="button"
            onClick={() => onNavigateTab?.(smartTip.targetTab)}
            className="btn-3d-kawaii mt-1 px-5 py-2 rounded-2xl bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-500 text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>{smartTip.cta}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="space-y-2.5">
          <div className="text-center text-xs font-black uppercase tracking-wider text-pink-200">
            🎯 4 Nhiệm Vụ Học Tập Hôm Nay (Nhận Thưởng +60 ⭐ Mỗi Ngày)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-stretch">
            {dailyQuests.map((q) => {
              const pct = Math.min(100, Math.round((q.current / Math.max(1, q.target)) * 100));
              return (
                <div
                  key={q.id}
                  className={`card-3d-tilt h-full p-4 rounded-2xl border flex flex-col items-center justify-between text-center gap-2.5 ${q.accent}`}
                >
                  <div className="space-y-1 flex flex-col items-center">
                    <span className="text-2xl">{q.icon}</span>
                    <div className="text-xs sm:text-sm font-black text-white">{q.title}</div>
                    <div className="text-[11px] text-slate-300">{q.subtitle}</div>
                  </div>

                  <div className="w-full space-y-1">
                    <div className="flex items-center justify-between text-[10px] font-mono-code font-bold text-slate-300">
                      <span>{q.current}/{q.target}</span>
                      <span className="text-amber-300">+{q.rewardStars} ⭐</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-950/90 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-amber-300 via-pink-400 to-cyan-400 transition-all duration-500"
                        style={{ width: `${Math.max(6, pct)}%` }}
                      />
                    </div>
                  </div>

                  {q.claimed ? (
                    <span className="w-full py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-[11px] font-black">
                      ✅ Đã Nhận +{q.rewardStars} ⭐
                    </span>
                  ) : q.completed ? (
                    <button
                      type="button"
                      onClick={(ev) => handleClaimQuest(q.id, ev)}
                      className="btn-3d-kawaii w-full py-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-pink-500 text-slate-950 text-[11px] font-black cursor-pointer"
                    >
                      🎁 Nhận Thưởng +{q.rewardStars} ⭐
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onNavigateTab?.(q.targetTab)}
                      className="w-full py-1.5 rounded-xl bg-slate-950/80 hover:bg-slate-800 border border-white/15 text-slate-200 text-[11px] font-bold cursor-pointer transition"
                    >
                      Thực Hiện Ngay →
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. CREATIVE BILINGUAL DISCOVERY CARD + 3 SIGNATURE LEARNING WORLDS (CENTERED & SYMMETRICAL) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left 5 cols: Interactive Bilingual Spotlight */}
        <div className="lg:col-span-5 studio-card rounded-3xl p-5 flex flex-col justify-between gap-4 border-indigo-400/25 text-center">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/[0.08]">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-xl bg-indigo-500/20 border border-indigo-400/40 text-indigo-200 text-[11px] font-black uppercase tracking-wider">
                ✨ Thẻ Song Ngữ 3D
              </span>
              <span className="text-[11px] font-mono-code text-slate-400">
                #{spotlightIndex + 1}/{BILINGUAL_SPOTLIGHT_PAIRS.length}
              </span>
            </div>
            <button
              type="button"
              onClick={handleNextSpotlight}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-indigo-600 text-slate-200 hover:text-white text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
              title="Đổi cặp từ song ngữ Anh – Trung khác"
            >
              <Shuffle className="h-3.5 w-3.5" />
              <span>Đổi Từ</span>
            </button>
          </div>

          <div className="flex flex-col items-center gap-3.5 my-auto w-full">
            <div className="relative flex items-center justify-center w-28 h-28">
              <div className="holo-3d-ring absolute inset-0 rounded-full border border-cyan-300/45 shadow-[0_0_24px_rgba(56,189,248,0.28)]" />
              <div className="icon-3d-float w-24 h-24 rounded-3xl bg-slate-950/90 border border-pink-300/25 flex items-center justify-center shrink-0 p-2 shadow-2xl">
                <VocabSmartIcon item={matchedEnItem} className="w-20 h-20 text-6xl" />
              </div>
            </div>

            <div className="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-xs font-black uppercase tracking-wider text-emerald-300">
              Nghĩa chung: {matchedEnItem.meaning}
            </div>

            <div className="w-full grid grid-cols-1 gap-2.5">
              {/* English Row */}
              <div className="p-3 rounded-2xl bg-slate-950/85 border border-cyan-500/25 flex items-center justify-between gap-2">
                <div className="flex-1 min-w-0 text-center pl-8">
                  <div className="flex items-center justify-center gap-1.5">
                    <span className="text-[10px] font-black text-cyan-300">EN</span>
                    <span className="text-base font-black text-white truncate">{matchedEnItem.word}</span>
                  </div>
                  <div className="text-[11px] font-mono-code text-slate-300 truncate">
                    {matchedEnItem.ipa} • <span className="text-pink-300">"{matchedEnItem.vietnamesePhonetic}"</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => speakWord(matchedEnItem.word, { lang: 'en-US' })}
                  className="p-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500 text-cyan-200 hover:text-slate-950 transition shrink-0 cursor-pointer"
                  title="Nghe phát âm Tiếng Anh"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
              </div>

              {/* Chinese Row */}
              <div className="p-3 rounded-2xl bg-slate-950/85 border border-rose-500/25 flex items-center justify-between gap-2">
                <div className="flex-1 min-w-0 text-center pl-8">
                  <div className="flex items-center justify-center gap-1.5">
                    <span className="text-[10px] font-black text-rose-300">ZH</span>
                    <span className="text-lg font-black text-white">{currentPair.zh}</span>
                    <span className="text-xs font-mono-code text-amber-300">{currentPair.pinyin}</span>
                  </div>
                  <div className="text-[11px] text-slate-300 truncate">
                    Hán-Việt: <strong className="text-amber-200">{currentPair.hanViet}</strong> •{' '}
                    <span className="text-emerald-300">"{currentPair.viPhonetic}"</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => speakChineseWord(currentPair.zh, matchedEnItem.meaning, { bilingual: false })}
                  className="p-2 rounded-xl bg-rose-500/20 hover:bg-rose-500 text-rose-200 hover:text-white transition shrink-0 cursor-pointer"
                  title="Nghe phát âm Tiếng Trung"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-slate-950/70 border border-white/[0.06] text-[11px] space-y-1 text-center">
            <div className="text-cyan-200 font-semibold">🇬🇧 "{matchedEnItem.example}"</div>
            <div className="text-amber-200 font-semibold">🇨🇳 {currentPair.zhEx} <span className="text-slate-400 font-mono-code">({currentPair.zhExPy})</span></div>
            <div className="text-slate-400 italic">🇻🇳 {currentPair.zhExVi}</div>
          </div>
        </div>

        {/* Right 7 cols: 3 Core Pillars Symmetrically Centered Stack */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-4">
          {/* Pillar 1 */}
          <div
            onClick={() => onNavigateTab?.('flashcards')}
            className="studio-card rounded-3xl p-5 border-cyan-500/30 hover:border-cyan-400/70 cursor-pointer flex flex-col items-center text-center justify-between gap-3 group"
          >
            <div className="flex flex-wrap items-center justify-center gap-2">
              <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-xl shadow-lg shrink-0">
                🌟
              </div>
              <h3 className="text-base sm:text-lg font-black text-white font-heading group-hover:text-cyan-300 transition">
                1. Kho Từ Vựng Tiếng Anh 3D ({totalEn.toLocaleString('en-US')} Từ)
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-400/30 text-[10px] font-black">
                532 Icon 3D
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed max-w-2xl">
              Phân loại 12 chủ đề logic &amp; cấp độ L1–L6 + 4 bộ Bách khoa. Thẻ lật 3D song ngữ, IPA, phiên âm Việt &amp; chấm phát âm AI.
            </p>
            <span className="w-full sm:w-48 px-4 py-2 rounded-xl bg-cyan-500/15 border border-cyan-400/35 text-cyan-200 text-xs font-black flex items-center justify-center gap-1.5 group-hover:bg-cyan-500 group-hover:text-slate-950 transition">
              <span>Mở Kho Anh Ngữ</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </div>

          {/* Pillar 2 */}
          <div
            onClick={() => onNavigateTab?.('chinese_dict')}
            className="studio-card rounded-3xl p-5 border-rose-500/30 hover:border-rose-400/70 cursor-pointer flex flex-col items-center text-center justify-between gap-3 group"
          >
            <div className="flex flex-wrap items-center justify-center gap-2">
              <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-rose-500 to-amber-500 flex items-center justify-center text-xl shadow-lg shrink-0">
                🀄
              </div>
              <h3 className="text-base sm:text-lg font-black text-white font-heading group-hover:text-rose-300 transition">
                2. Từ Điển Tiếng Trung &amp; Giáo Trình HSK 3.0 ({totalZh.toLocaleString('en-US')} Từ)
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-200 border border-indigo-400/35 text-[10px] font-black">
                100 Bài 3.0 • 100 Đề HSK
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed max-w-2xl">
              {totalZh.toLocaleString('en-US')} từ HSK 1–6 &amp; Du học TQ, tra cứu Bộ thủ/Thanh số/Tách câu, Studio Giọng Trung HD &amp; Ôn thi 5 Kỹ Năng CSC.
            </p>
            <div className="grid grid-cols-2 xl:grid-cols-4 gap-2 w-full pt-0.5">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  try {
                    sessionStorage.setItem('kids_zh_target_section', 'study_abroad_prep');
                    window.dispatchEvent(new CustomEvent('kids-open-zh-section', { detail: { section: 'study_abroad_prep' } }));
                  } catch {}
                  onNavigateTab?.('chinese_dict');
                }}
                className="w-full px-2 py-2 rounded-xl bg-gradient-to-r from-emerald-600/85 to-cyan-600/85 hover:from-emerald-500 hover:to-cyan-500 border border-emerald-400/40 text-white text-[11px] font-black transition cursor-pointer flex items-center justify-center gap-1 touch-anchor-btn"
              >
                <span className="shrink-0">✈️</span>
                <span>Ôn 3.0 &amp; CSC</span>
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  try {
                    sessionStorage.setItem('kids_zh_target_section', 'curriculum_30');
                    window.dispatchEvent(new CustomEvent('kids-open-zh-section', { detail: { section: 'curriculum_30' } }));
                  } catch {}
                  onNavigateTab?.('chinese_dict');
                }}
                className="w-full px-2 py-2 rounded-xl bg-gradient-to-r from-indigo-600/80 to-rose-600/80 hover:from-indigo-500 hover:to-rose-500 border border-indigo-400/40 text-white text-[11px] font-black transition cursor-pointer flex items-center justify-center gap-1 touch-anchor-btn"
              >
                <span className="shrink-0">🎓</span>
                <span>100 Bài 3.0</span>
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  try {
                    sessionStorage.setItem('kids_zh_target_section', 'exams');
                    window.dispatchEvent(new CustomEvent('kids-open-zh-section', { detail: { section: 'exams' } }));
                  } catch {}
                  onNavigateTab?.('chinese_dict');
                }}
                className="w-full px-2 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/30 border border-amber-400/35 text-amber-200 text-[11px] font-black transition cursor-pointer flex items-center justify-center gap-1 touch-anchor-btn"
              >
                <span className="shrink-0">📝</span>
                <span>100 Đề Thi</span>
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onNavigateTab?.('zh_flip_game');
                }}
                className="w-full px-2 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/40 border border-rose-400/40 text-rose-200 text-[11px] font-black transition cursor-pointer flex items-center justify-center gap-1 touch-anchor-btn"
              >
                <span className="shrink-0">🎴</span>
                <span>Lật Thẻ TQ</span>
              </button>
            </div>
          </div>

          {/* Pillar 3 */}
          <div
            onClick={() => onNavigateTab?.('memory_game')}
            className="studio-card rounded-3xl p-5 border-emerald-500/30 hover:border-emerald-400/70 cursor-pointer flex flex-col items-center text-center justify-between gap-3 group"
          >
            <div className="flex flex-wrap items-center justify-center gap-2">
              <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-emerald-500 to-purple-600 flex items-center justify-center text-xl shadow-lg shrink-0">
                🃏
              </div>
              <h3 className="text-base sm:text-lg font-black text-white font-heading group-hover:text-emerald-300 transition">
                3. Đấu Trường Trí Nhớ &amp; Ôn Tập SRS
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/30 text-[10px] font-black">
                SM-2 + PvP
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed max-w-2xl">
              Vượt 10 cấp độ Game Lật Thẻ 3D, thử thách 100 câu đố phản xạ 15 giây &amp; ôn tập theo chu kỳ khoa học D1–D30.
            </p>
            <span className="w-full sm:w-48 px-4 py-2 rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-emerald-200 text-xs font-black flex items-center justify-center gap-1.5 group-hover:bg-emerald-500 group-hover:text-slate-950 transition">
              <span>Vào Đấu Trường</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </div>
      </section>

      {/* 3. QUICK TOOLS STRIP (12 Evenly Balanced Centered Bento Cards: 2x6 / 3x4 / 4x3) */}
      <section className="space-y-3.5">
        <div className="flex flex-col sm:flex-row items-center justify-center sm:justify-between gap-2 px-1 text-center">
          <h3 className="text-sm font-black uppercase tracking-wider text-slate-200 flex items-center justify-center gap-2">
            <Layers className="h-4 w-4 text-cyan-400 shrink-0" />
            <span>Điều Hướng Học Tập Nhanh</span>
          </h3>
          <button
            type="button"
            onClick={() => onNavigateTab?.('intro')}
            className="child-lock-hide text-xs font-bold text-pink-300 hover:text-pink-200 cursor-pointer"
          >
            Xem Trang Giới Thiệu Hệ Thống →
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 items-stretch">
          {quickTools.map((tool) => (
            <button
              key={tool.id}
              type="button"
              onClick={() => (tool.action ? tool.action() : onNavigateTab?.(tool.id))}
              className={`card-3d-tilt h-full p-4 rounded-2xl border text-center transition flex flex-col items-center justify-center gap-2 cursor-pointer group ${tool.accent}`}
            >
              <span className="text-2xl w-11 h-11 rounded-2xl bg-slate-950/85 border border-white/10 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                {tool.icon}
              </span>
              <div className="space-y-0.5 min-w-0">
                <div className="text-xs sm:text-sm font-black text-white leading-snug">{tool.title}</div>
                <div className="text-[10.5px] sm:text-[11px] text-slate-400 leading-snug">{tool.subtitle}</div>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
