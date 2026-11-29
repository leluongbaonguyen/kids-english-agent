import React, { useState, useMemo, useCallback, useEffect } from 'react';
import {
  ArrowRight, BookOpen, Compass, Gamepad2, Globe, Sparkles,
  Volume2, Shuffle, Flame, Star, ShieldCheck, Layers, Search,
  Award, GraduationCap, Repeat, Palette
} from 'lucide-react';
import VocabSmartIcon from './VocabSmartIcon.jsx';
import { speakWord, speakChineseWord } from '../services/nativeSpeechEngine.js';
import {
  getUnifiedProgressSnapshot,
  subscribeLearningProgress
} from '../services/learningProgressHub.js';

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
  onOpenUserProfile
}) {
  const [spotlightIndex, setSpotlightIndex] = useState(0);
  const [liveSnap, setLiveSnap] = useState(getUnifiedProgressSnapshot);

  useEffect(() => {
    setLiveSnap(getUnifiedProgressSnapshot());
    return subscribeLearningProgress(setLiveSnap);
  }, []);

  const actorDisplayName =
    currentActor === 'parent_user'
      ? 'Phụ Huynh Bé Minh Anh'
      : currentActor === 'bao_nguyen'
        ? 'Ba Bảo Nguyên'
        : 'Bé Nguyễn Ngọc Minh Anh';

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
      {/* 1. PERSONAL COMMAND HERO BENTO */}
      <section className="studio-surface rounded-3xl p-3.5 sm:p-6 md:p-7 relative overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-cyan-400 via-pink-400 to-amber-400 opacity-85" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-center">
          {/* Welcome & Primary CTA */}
          <div className="lg:col-span-7 space-y-3.5 sm:space-y-4 text-center lg:text-left min-w-0">
            <div className="inline-flex items-center justify-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.06] border border-pink-300/25 text-[11px] sm:text-xs font-bold text-slate-200 mx-auto lg:mx-0 whitespace-nowrap">
              <Sparkles className="h-3.5 w-3.5 text-amber-300 shrink-0" />
              <span>Học Viện Song Ngữ V8.0 • 3D Studio</span>
            </div>

            <div className="space-y-1.5">
              <h2 className="text-[19px] sm:text-3xl font-black font-heading tracking-tight text-white leading-tight">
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
              <p className="text-[11px] sm:text-sm text-slate-300 leading-relaxed max-w-2xl mx-auto lg:mx-0">
                Không gian học tập tích hợp <strong className="text-cyan-300">{totalEn.toLocaleString('en-US')} từ Tiếng Anh 3D</strong>,{' '}
                <strong className="text-rose-300">{totalZh.toLocaleString('en-US')} từ Tiếng Trung HSK 1–6</strong>,{' '}
                <strong className="text-amber-300">100 đề thi HSK</strong> và <strong className="text-emerald-300">SRS SM-2</strong>.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1 w-full">
              <button
                type="button"
                onClick={() => onNavigateTab?.('flashcards')}
                className="w-full px-2.5 sm:px-4 py-2.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-black text-xs sm:text-sm shadow-lg transition flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer active:scale-95 touch-anchor-btn"
              >
                <BookOpen className="h-4 w-4 shrink-0" />
                <span>Anh Ngữ 3D</span>
                <ArrowRight className="hidden sm:inline h-3.5 w-3.5 shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => onNavigateTab?.('chinese_dict')}
                className="w-full px-2.5 sm:px-4 py-2.5 rounded-2xl bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-400 hover:to-amber-400 text-white font-black text-xs sm:text-sm shadow-lg transition flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer active:scale-95 touch-anchor-btn"
              >
                <span className="shrink-0">🀄</span>
                <span>Từ Điển HSK</span>
                <ArrowRight className="hidden sm:inline h-3.5 w-3.5 shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => onNavigateTab?.('zh_flip_game')}
                className="w-full px-2.5 sm:px-4 py-2.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-black text-xs sm:text-sm shadow-lg transition flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer active:scale-95 border border-purple-400/30 touch-anchor-btn"
              >
                <span className="shrink-0">🎴</span>
                <span>Lật Thẻ Trung</span>
                <ArrowRight className="hidden sm:inline h-3.5 w-3.5 shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => onNavigateTab?.('co_study')}
                className="w-full px-2.5 sm:px-4 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-black text-xs sm:text-sm shadow-lg transition flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer active:scale-95 border border-emerald-300/30 touch-anchor-btn"
              >
                <span className="shrink-0">👥</span>
                <span>Học 2 Máy P2P</span>
                <ArrowRight className="hidden sm:inline h-3.5 w-3.5 shrink-0" />
              </button>

              {onOpenUserProfile && (
                <button
                  type="button"
                  onClick={onOpenUserProfile}
                  className="col-span-2 w-full px-4 py-2.5 rounded-2xl bg-slate-900/90 hover:bg-slate-800 border border-pink-300/20 text-slate-200 font-bold text-xs sm:text-sm transition flex items-center justify-center gap-1.5 cursor-pointer touch-anchor-btn"
                >
                  <Award className="h-4 w-4 text-amber-300 shrink-0" />
                  <span>Hồ Sơ Thành Tích &amp; Huy Hiệu</span>
                </button>
              )}
            </div>
          </div>

          {/* Live Mastery Metrics Grid */}
          <div className="lg:col-span-5 grid grid-cols-2 gap-2.5 sm:gap-3 min-w-0">
            <div className="p-3 sm:p-3.5 rounded-2xl bg-slate-900/80 border border-cyan-500/25 space-y-2 min-w-0">
              <div className="flex items-center justify-between gap-1 text-[10.5px] sm:text-[11px] font-bold text-cyan-300">
                <span className="truncate">🇬🇧 Anh Ngữ 3D</span>
                <span className="font-mono-code shrink-0">{enPct}%</span>
              </div>
              <div className="text-lg sm:text-xl font-black text-white font-mono-code">
                {masteredEnCount} <span className="text-xs text-slate-400 font-normal">/ {totalEn.toLocaleString('en-US')}</span>
              </div>
              <div className="h-1.5 rounded-full bg-slate-950 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full" style={{ width: `${Math.max(4, enPct)}%` }} />
              </div>
            </div>

            <div className="p-3 sm:p-3.5 rounded-2xl bg-slate-900/80 border border-rose-500/25 space-y-2 min-w-0">
              <div className="flex items-center justify-between gap-1 text-[10.5px] sm:text-[11px] font-bold text-rose-300">
                <span className="truncate">🇨🇳 Trung HSK</span>
                <span className="font-mono-code shrink-0">{zhPct}%</span>
              </div>
              <div className="text-lg sm:text-xl font-black text-white font-mono-code">
                {masteredZhCount} <span className="text-xs text-slate-400 font-normal">/ {totalZh.toLocaleString('en-US')}</span>
              </div>
              <div className="h-1.5 rounded-full bg-slate-950 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-rose-400 to-amber-400 rounded-full" style={{ width: `${Math.max(4, zhPct)}%` }} />
              </div>
            </div>

            <div className="p-3 sm:p-3.5 rounded-2xl bg-slate-900/80 border border-amber-500/25 flex items-center justify-between gap-2 min-w-0">
              <div className="min-w-0">
                <div className="text-[10.5px] sm:text-[11px] font-bold text-amber-300">Sao Thưởng</div>
                <div className="text-lg sm:text-xl font-black text-white font-mono-code">{effectiveStars.toLocaleString('en-US')}</div>
                <div className="text-[10px] text-slate-400 font-semibold leading-snug">
                  {liveSnap.hskLessonsDone}/100 bài • {liveSnap.hskExamsPassed} đề
                </div>
              </div>
              <div className="h-8 w-8 sm:h-10 sm:w-10 rounded-xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center shrink-0">
                <Star className="h-4 w-4 sm:h-5 sm:w-5 text-amber-300 fill-amber-300" />
              </div>
            </div>

            <div className="p-3 sm:p-3.5 rounded-2xl bg-slate-900/80 border border-emerald-500/25 flex items-center justify-between gap-2 min-w-0">
              <div className="min-w-0">
                <div className="text-[10.5px] sm:text-[11px] font-bold text-emerald-300">Chuỗi Ngày</div>
                <div className="text-lg sm:text-xl font-black text-white font-mono-code">{effectiveStreak}🔥</div>
                <div className="text-[10px] text-slate-400 font-semibold leading-snug">
                  {liveSnap.zhFlipGamesPlayed} ván TQ • {liveSnap.memoryStars}⭐ 3D
                </div>
              </div>
              <div className="h-8 w-8 sm:h-10 sm:w-10 rounded-xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center shrink-0">
                <Flame className="h-4 w-4 sm:h-5 sm:w-5 text-emerald-300" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. CREATIVE BILINGUAL DISCOVERY CARD + 3 SIGNATURE LEARNING WORLDS */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left 5 cols: Interactive Bilingual Spotlight (Real 3D Icon + EN + ZH + Audio!) */}
        <div className="lg:col-span-5 studio-card rounded-3xl p-5 flex flex-col justify-between gap-4 border-indigo-400/25">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/[0.08]">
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
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-indigo-600 text-slate-200 hover:text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
              title="Đổi cặp từ song ngữ Anh – Trung khác"
            >
              <Shuffle className="h-3.5 w-3.5" />
              <span>Đổi Từ</span>
            </button>
          </div>

          {/* 3D Visual Centerpiece + Dual Language Comparison */}
          <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center gap-4 my-auto">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-slate-950/90 border border-white/10 flex items-center justify-center shrink-0 p-2 shadow-inner">
              <VocabSmartIcon item={matchedEnItem} className="w-20 h-20 text-6xl" />
            </div>

            <div className="flex-1 w-full space-y-2.5 text-center sm:text-left lg:text-center xl:text-left">
              <div className="text-xs font-black uppercase tracking-wider text-emerald-300">
                Nghĩa chung: {matchedEnItem.meaning}
              </div>

              {/* English Row */}
              <div className="p-2.5 rounded-2xl bg-slate-950/85 border border-cyan-500/25 flex items-center justify-between gap-2">
                <div className="min-w-0 text-left">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-black text-cyan-300">EN</span>
                    <span className="text-base font-black text-white truncate">{matchedEnItem.word}</span>
                  </div>
                  <div className="text-[11px] font-mono-code text-slate-300 truncate">
                    {matchedEnItem.ipa} • Đọc: <span className="text-pink-300">"{matchedEnItem.vietnamesePhonetic}"</span>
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
              <div className="p-2.5 rounded-2xl bg-slate-950/85 border border-rose-500/25 flex items-center justify-between gap-2">
                <div className="min-w-0 text-left">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-black text-rose-300">ZH</span>
                    <span className="text-lg font-black text-white">{currentPair.zh}</span>
                    <span className="text-xs font-mono-code text-amber-300">{currentPair.pinyin}</span>
                  </div>
                  <div className="text-[11px] text-slate-300 truncate">
                    Hán-Việt: <strong className="text-amber-200">{currentPair.hanViet}</strong> • Đọc:{' '}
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

          <div className="p-3 rounded-2xl bg-slate-950/70 border border-white/[0.06] text-[11px] space-y-1">
            <div className="text-cyan-200 font-semibold">🇬🇧 "{matchedEnItem.example}"</div>
            <div className="text-amber-200 font-semibold">🇨🇳 {currentPair.zhEx} <span className="text-slate-400 font-mono-code">({currentPair.zhExPy})</span></div>
            <div className="text-slate-400 italic">🇻🇳 {currentPair.zhExVi}</div>
          </div>
        </div>

        {/* Right 7 cols: 3 Core Pillars Balanced Vertical Stack */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-4">
          {/* Pillar 1: English 3D */}
          <div
            onClick={() => onNavigateTab?.('flashcards')}
            className="studio-card rounded-3xl p-5 border-cyan-500/30 hover:border-cyan-400/70 cursor-pointer flex flex-col sm:flex-row lg:flex-row items-start sm:items-center justify-between gap-4 group"
          >
            <div className="flex items-start gap-3.5">
              <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-2xl shadow-lg shrink-0">
                🌟
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-base sm:text-lg font-black text-white font-heading group-hover:text-cyan-300 transition">
                    1. Kho Từ Vựng Tiếng Anh 3D ({totalEn.toLocaleString('en-US')} Từ)
                  </h3>
                  <span className="px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-400/30 text-[10px] font-black">
                    532 Icon 3D
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Phân loại 12 chủ đề logic & cấp độ L1–L6 + 4 bộ Bách khoa. Thẻ lật 3D song ngữ, IPA, phiên âm Việt & chấm phát âm AI.
                </p>
              </div>
            </div>
            <span className="w-full sm:w-auto px-3.5 py-2 rounded-xl bg-cyan-500/15 border border-cyan-400/30 text-cyan-200 text-xs font-black shrink-0 flex items-center justify-center gap-1 group-hover:bg-cyan-500 group-hover:text-slate-950 transition">
              <span>Mở Kho</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </div>

          {/* Pillar 2: Chinese HSK 1-6 + 100 HSK 3.0 Lessons + Voice Studio + 100 Mock Exams */}
          <div
            onClick={() => onNavigateTab?.('chinese_dict')}
            className="studio-card rounded-3xl p-5 border-rose-500/30 hover:border-rose-400/70 cursor-pointer flex flex-col sm:flex-row lg:flex-row items-start sm:items-center justify-between gap-4 group"
          >
            <div className="flex items-start gap-3.5 min-w-0">
              <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-rose-500 to-amber-500 flex items-center justify-center text-2xl shadow-lg shrink-0">
                🀄
              </div>
              <div className="space-y-1.5 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-base sm:text-lg font-black text-white font-heading group-hover:text-rose-300 transition">
                    2. Từ Điển Tiếng Trung &amp; Giáo Trình HSK 3.0 ({totalZh.toLocaleString('en-US')} Từ)
                  </h3>
                  <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-200 border border-indigo-400/35 text-[10px] font-black">
                    100 Bài 3.0 (Bậc 1–9)
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-400/30 text-[10px] font-black">
                    100 Đề HSK • 🎙️ Giọng Trung HD
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {totalZh.toLocaleString('en-US')} từ HSK 1–6 &amp; Du học TQ, Tra cứu siêu chi tiết Bộ thủ/Thanh số/Tách câu, Studio Giọng Trung đa vùng, 100 bài Giáo Trình 3.0 &amp; Ôn thi 5 Kỹ Năng CSC.
                </p>
                <div className="grid grid-cols-2 xl:grid-cols-4 gap-2 w-full pt-1">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      try {
                        sessionStorage.setItem('kids_zh_target_section', 'study_abroad_prep');
                        window.dispatchEvent(
                          new CustomEvent('kids-open-zh-section', { detail: { section: 'study_abroad_prep' } })
                        );
                      } catch {}
                      onNavigateTab?.('chinese_dict');
                    }}
                    className="w-full px-2 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600/85 to-cyan-600/85 hover:from-emerald-500 hover:to-cyan-500 border border-emerald-400/40 text-white text-[11px] font-black transition cursor-pointer text-center flex items-center justify-center gap-1 touch-anchor-btn"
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
                        window.dispatchEvent(
                          new CustomEvent('kids-open-zh-section', { detail: { section: 'curriculum_30' } })
                        );
                      } catch {}
                      onNavigateTab?.('chinese_dict');
                    }}
                    className="w-full px-2 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600/80 to-rose-600/80 hover:from-indigo-500 hover:to-rose-500 border border-indigo-400/40 text-white text-[11px] font-black transition cursor-pointer text-center flex items-center justify-center gap-1 touch-anchor-btn"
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
                        window.dispatchEvent(
                          new CustomEvent('kids-open-zh-section', { detail: { section: 'exams' } })
                        );
                      } catch {}
                      onNavigateTab?.('chinese_dict');
                    }}
                    className="w-full px-2 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/30 border border-amber-400/35 text-amber-200 text-[11px] font-black transition cursor-pointer text-center flex items-center justify-center gap-1 touch-anchor-btn"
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
                    className="w-full px-2 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/40 border border-rose-400/40 text-rose-200 text-[11px] font-black transition cursor-pointer text-center flex items-center justify-center gap-1 touch-anchor-btn"
                  >
                    <span className="shrink-0">🎴</span>
                    <span>Lật Thẻ TQ</span>
                  </button>
                </div>
              </div>
            </div>
            <span className="w-full sm:w-auto px-3.5 py-2 rounded-xl bg-rose-500/15 border border-rose-400/30 text-rose-200 text-xs font-black shrink-0 flex items-center justify-center gap-1 group-hover:bg-rose-500 group-hover:text-white transition">
              <span>Vào Học</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </div>

          {/* Pillar 3: Memory Arena & SRS SM-2 */}
          <div
            onClick={() => onNavigateTab?.('memory_game')}
            className="studio-card rounded-3xl p-5 border-emerald-500/30 hover:border-emerald-400/70 cursor-pointer flex flex-col sm:flex-row lg:flex-row items-start sm:items-center justify-between gap-4 group"
          >
            <div className="flex items-start gap-3.5">
              <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-purple-600 flex items-center justify-center text-2xl shadow-lg shrink-0">
                🃏
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-base sm:text-lg font-black text-white font-heading group-hover:text-emerald-300 transition">
                    3. Đấu Trường Trí Nhớ &amp; Ôn Tập SRS
                  </h3>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/30 text-[10px] font-black">
                    SM-2 + PvP
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Vượt 10 cấp độ Game Lật Thẻ 3D, thử thách 100 câu đố phản xạ 15 giây &amp; ôn tập theo chu kỳ khoa học D1–D30.
                </p>
              </div>
            </div>
            <span className="w-full sm:w-auto px-3.5 py-2 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-200 text-xs font-black shrink-0 flex items-center justify-center gap-1 group-hover:bg-emerald-500 group-hover:text-slate-950 transition">
              <span>Vào Đấu</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </div>
      </section>

      {/* 3. QUICK TOOLS STRIP (12 Evenly Balanced Tiles) */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <h3 className="text-sm font-black uppercase tracking-wider text-slate-300 flex items-center gap-2">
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

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {quickTools.map((tool) => (
            <button
              key={tool.id}
              type="button"
              onClick={() => (tool.action ? tool.action() : onNavigateTab?.(tool.id))}
              className={`p-3.5 sm:p-4 rounded-2xl border text-left transition flex items-center gap-3.5 cursor-pointer group ${tool.accent}`}
            >
              <span className="text-2xl p-2 rounded-xl bg-slate-950/80 border border-white/10 shrink-0 group-hover:scale-105 transition-transform">
                {tool.icon}
              </span>
              <div className="min-w-0">
                <div className="text-sm font-black text-white leading-snug">{tool.title}</div>
                <div className="text-[11px] text-slate-400 leading-snug mt-0.5">{tool.subtitle}</div>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
