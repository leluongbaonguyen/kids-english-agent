import React, { useState } from 'react';
import {
  Sparkles, ArrowRight, BookOpen, Award, Zap, Volume2, ShieldCheck,
  CheckCircle2, Layers, ExternalLink, FileSpreadsheet, FileText,
  Gamepad2, Star, Heart, Palette, Hash, Leaf, ChevronRight,
  Play, Flame, Trophy, Download, Compass, HelpCircle, Check
} from 'lucide-react';

export default function LandingIntroHero({
  onEnterApp,
  onNavigateTab,
  onOpenAuth,
  onQuickLogin,
  isAuthenticated,
  currentActor
}) {
  const [activeTabPreview, setActiveTabPreview] = useState('all');
  const [copiedLink, setCopiedLink] = useState(false);

  const handleNav = (tabKey = 'flashcards') => {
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
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const levelCards = [
    {
      id: 'L1',
      title: 'Level 1 • Khởi Động',
      subtitle: 'Starter Foundation (4–5 tuổi)',
      count: '143 Từ Độc Bản',
      units: '15 Units',
      color: 'from-amber-500 to-orange-600',
      border: 'border-amber-400/50',
      badge: 'bg-amber-500/20 text-amber-300',
      icon: '🌱',
      desc: 'Bảng chữ cái, đồ vật thân thuộc, gia đình, động vật cưng, các màu sắc cơ bản và đồ chơi yêu thích.'
    },
    {
      id: 'L2',
      title: 'Level 2 • Cơ Bản',
      subtitle: 'Elementary Communication (5–7 tuổi)',
      count: '142 Từ Độc Bản',
      units: '15 Units',
      color: 'from-blue-500 to-cyan-600',
      border: 'border-blue-400/50',
      badge: 'bg-blue-500/20 text-blue-300',
      icon: '🏫',
      desc: 'Trường lớp, dụng cụ học tập, phòng học, hành động hàng ngày, cảm xúc biểu cảm và thức uống.'
    },
    {
      id: 'L3',
      title: 'Level 3 • Mở Rộng',
      subtitle: 'Expanding World (7–9 tuổi)',
      count: '137 Từ Độc Bản',
      units: '15 Units',
      color: 'from-teal-500 to-emerald-600',
      border: 'border-teal-400/50',
      badge: 'bg-teal-500/20 text-teal-300',
      icon: '🌿',
      desc: 'Thiên nhiên bốn mùa, thời tiết, giao thông công cộng, trang thiết bị gia đình và món ăn bổ dưỡng.'
    },
    {
      id: 'L4',
      title: 'Level 4 • Nâng Cao',
      subtitle: 'Advanced Horizons (8–10 tuổi)',
      count: '147 Từ Độc Bản',
      units: '15 Units',
      color: 'from-purple-500 to-indigo-600',
      border: 'border-purple-400/50',
      badge: 'bg-purple-500/20 text-purple-300',
      icon: '🚀',
      desc: 'Nghề nghiệp ước mơ, thành phố hiện đại, danh lam thắng cảnh, thể thao sôi động và nghệ thuật sáng tạo.'
    },
    {
      id: 'L5',
      title: 'Level 5 • Tiên Phong',
      subtitle: 'Pioneer Science (10–12 tuổi)',
      count: '131 Từ Độc Bản',
      units: '15 Units',
      color: 'from-rose-500 to-red-600',
      border: 'border-rose-400/50',
      badge: 'bg-rose-500/20 text-rose-300',
      icon: '🔬',
      desc: 'Khoa học tự nhiên, hệ mặt trời vũ trụ, đại dương sâu thẳm, đa dạng sinh học và phát minh công nghệ.'
    },
    {
      id: 'L6',
      title: 'Level 6 • Quốc Tế',
      subtitle: 'Global Cambridge Mastery (12+ tuổi)',
      count: '125 Từ Độc Bản',
      units: '15 Units',
      color: 'from-cyan-500 to-blue-700',
      border: 'border-cyan-400/50',
      badge: 'bg-cyan-500/20 text-cyan-300',
      icon: '🌍',
      desc: 'Hội nhập thế giới, văn hóa đa quốc gia, kỹ năng thế kỷ 21, chuẩn đầu ra Cambridge Starters / Movers.'
    },
    {
      id: 'BIO',
      title: 'Chuyên Đề • Bách Khoa Sinh Vật',
      subtitle: 'Flora & Fauna of the World',
      count: '114 Từ Độc Bản',
      units: '10 Units',
      color: 'from-emerald-500 to-green-700',
      border: 'border-emerald-400/50',
      badge: 'bg-emerald-500/20 text-emerald-300',
      icon: '🦁',
      desc: 'Phân loại động thực vật toàn cầu: thú ăn thịt, chim di cư, côn trùng thụ phấn, hoa quý & nấm dược liệu kèm 58 Vector SVGs.'
    },
    {
      id: 'COLOR',
      title: 'Chuyên Đề • Sắc Màu Toàn Cầu',
      subtitle: 'Colors of the World Encyclopedia',
      count: '115 Từ Độc Bản',
      units: '10 Units',
      color: 'from-fuchsia-500 to-rose-600',
      border: 'border-fuchsia-400/50',
      badge: 'bg-fuchsia-500/20 text-fuchsia-300',
      icon: '🎨',
      desc: '115 sắc thái màu thế giới: ruby, sapphire, emerald, pastel, neon quang học kèm mã HEX chuẩn và 115 Vector SVGs.'
    },
    {
      id: 'NUM',
      title: 'Chuyên Đề • Số Đếm & Thứ Tự',
      subtitle: 'Numbers & Ordinals Encyclopedia',
      count: '118 Khái Niệm',
      units: '10 Units',
      color: 'from-amber-400 via-yellow-500 to-amber-600',
      border: 'border-amber-400/60',
      badge: 'bg-amber-500/20 text-amber-300',
      icon: '🔢',
      desc: 'Số đếm 0–11, teens, tens, đại số lớn (million, billion, infinity), số thứ tự 1st–100th, phân số, bội số, chữ số La Mã I–M.'
    },
    {
      id: 'ENC',
      title: 'Bách Khoa • Thế Giới Kỳ Thú',
      subtitle: 'World Encyclopedia',
      count: '230 Từ Độc Bản',
      units: '20 Units',
      color: 'from-sky-500 via-indigo-500 to-purple-600',
      border: 'border-sky-400/50',
      badge: 'bg-sky-500/20 text-sky-300',
      icon: '🪐',
      desc: '20 chuyên đề bách khoa: Khủng long tiền sử, vũ trụ thiên hà, ẩm thực, nhạc cụ, siêu xe, kỳ quan nhân loại & phẩm chất tâm hồn.'
    }
  ];

  return (
    <div className="relative w-full min-h-screen min-h-[100dvh] bg-[#070a14] text-white font-sans overflow-x-clip selection:bg-pink-500 selection:text-white">
      
      {/* LIGHTWEIGHT AMBIENT GRADIENT BACKGROUND (NO HEAVY GPU BLUR LAYERS) */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div
          className="absolute inset-0 opacity-85"
          style={{
            backgroundImage:
              'radial-gradient(at 15% 10%, rgba(6, 182, 212, 0.16) 0px, transparent 52%), radial-gradient(at 85% 20%, rgba(236, 72, 153, 0.15) 0px, transparent 48%), radial-gradient(at 50% 90%, rgba(99, 102, 241, 0.14) 0px, transparent 55%)'
          }}
        />
      </div>

      {/* TOP NAVIGATION BAR: 2-TIER ADAPTIVE ANCHOR (ZERO FIXED-HEIGHT CLIPPING) */}
      <header className="sticky top-0 z-50 w-full bg-[#060913]/95 backdrop-blur-md border-b border-white/[0.08] shadow-xl pt-[env(safe-area-inset-top,0px)]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5 flex flex-col gap-2">
          {/* Tier 1: Brand Left · Non-wrapping Action Buttons Right */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            {/* Brand Logo */}
            <button
              type="button"
              onClick={() => handleNav('home')}
              className="flex items-center gap-2.5 cursor-pointer select-none group min-w-0 text-left"
            >
              <div className="relative flex h-9 w-9 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-tr from-cyan-500 via-indigo-600 to-pink-500 text-lg sm:text-2xl shadow-lg border border-white/30 group-hover:scale-105 transition duration-200">
                <span>🦄</span>
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm sm:text-lg lg:text-xl font-black tracking-tight text-white font-heading bg-gradient-to-r from-white via-cyan-100 to-pink-200 bg-clip-text text-transparent whitespace-nowrap">
                    KIDS ACADEMY PRO
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 text-[10px] font-black uppercase tracking-wider whitespace-nowrap shrink-0">
                    V7.0 Song Ngữ
                  </span>
                </div>
                <p className="text-[10px] sm:text-xs text-slate-300 font-semibold hidden md:block truncate max-w-md">
                  Học Viện Song Ngữ Anh 3D &amp; Tiếng Trung HSK 1–6 Toàn Diện
                </p>
              </div>
            </button>

            {/* Action Header Buttons (wrap-safe, whitespace-nowrap on every button) */}
            <div className="flex items-center justify-end gap-2 shrink-0 flex-wrap">
              {!isAuthenticated ? (
                <button
                  type="button"
                  onClick={() => onOpenAuth ? onOpenAuth() : handleNav('auth')}
                  className="px-3.5 py-2 rounded-xl text-xs font-black bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-cyan-500/35 hover:border-cyan-400 transition cursor-pointer flex items-center gap-1.5 shadow-md whitespace-nowrap shrink-0 touch-anchor-btn"
                  title="Đăng nhập tài khoản"
                >
                  <span>🔑</span>
                  <span>Đăng Nhập</span>
                </button>
              ) : (
                <div className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-cyan-500/10 border border-cyan-400/30 text-cyan-200 text-xs font-bold whitespace-nowrap shrink-0">
                  <span>👧</span>
                  <span>Bé Minh Anh</span>
                </div>
              )}

              <button
                type="button"
                onClick={handleCopyShare}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-slate-900/90 hover:bg-slate-800 text-slate-300 border border-slate-700 transition cursor-pointer whitespace-nowrap shrink-0 touch-anchor-btn"
                title="Chia sẻ đường dẫn"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" /> : <ExternalLink className="w-3.5 h-3.5 shrink-0" />}
                <span>{copiedLink ? 'Đã sao chép!' : 'Chia Sẻ'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!isAuthenticated && onQuickLogin) {
                    onQuickLogin('minh_anh');
                  } else if (onEnterApp) {
                    onEnterApp();
                  } else {
                    handleNav('home');
                  }
                }}
                className="px-4 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-black text-slate-950 bg-gradient-to-r from-cyan-300 via-pink-300 to-amber-300 hover:scale-105 active:scale-95 transition-all shadow-lg border border-white/50 cursor-pointer flex items-center gap-1.5 group whitespace-nowrap shrink-0 touch-anchor-btn"
              >
                <span>{isAuthenticated ? 'Quay Lại Trung Tâm 🚀' : 'Vào Trung Tâm 🚀'}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform shrink-0" />
              </button>
            </div>
          </div>

          {/* Tier 2: Evenly Divided 5-Column Section Anchor Rail (Desktop & Tablet) */}
          <nav
            aria-label="Mục giới thiệu"
            className="hidden md:grid grid-cols-5 gap-2 pt-2 border-t border-white/[0.06] w-full text-xs font-bold text-slate-300"
          >
            {[
              { id: 'stats', label: 'Quy Mô 3,736+ Từ' },
              { id: 'curriculum', label: '10 Cấp Độ Anh Ngữ' },
              { id: 'galleries', label: '3 Triển Lãm SVG' },
              { id: 'features', label: 'Công Nghệ AI & HSK' },
              { id: 'exports', label: 'Xuất Tài Liệu' }
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => document.getElementById(item.id)?.scrollIntoView({ behavior: 'smooth' })}
                className="w-full py-1.5 px-2 rounded-xl bg-slate-900/60 hover:bg-slate-800/80 border border-white/[0.05] hover:border-cyan-400/40 text-center hover:text-cyan-300 transition cursor-pointer whitespace-nowrap truncate"
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="relative z-10 pt-10 sm:pt-14 pb-14 sm:pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex flex-col items-center text-center">
        
        {/* Child Dedicated VIP Badge */}
        <div className="inline-flex items-center gap-2.5 px-4 sm:px-5 py-2 rounded-full bg-white/[0.06] border border-cyan-400/35 text-cyan-200 text-xs sm:text-sm font-black mb-6 shadow-lg">
          <Heart className="w-4 h-4 text-pink-400 fill-pink-400" />
          <span>Dành Riêng Cho Bé Nguyễn Ngọc Minh Anh & Học Viên Song Ngữ</span>
          <Sparkles className="w-4 h-4 text-amber-300" />
        </div>

        {/* Main Title */}
        <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-black tracking-tight leading-[1.14] text-white font-heading max-w-5xl">
          HỌC VIỆN SONG NGỮ 3D
          <span className="block mt-2 text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-pink-300 to-amber-200">
            ANH NGỮ & TIẾNG TRUNG V7.0
          </span>
        </h1>

        {/* Subtitle */}
        <p className="max-w-3xl mt-5 sm:mt-6 text-sm sm:text-base md:text-lg text-slate-300 leading-relaxed font-medium">
          Tích hợp <span className="text-cyan-300 font-black">1,500 từ Tiếng Anh 3D</span>, <span className="text-rose-300 font-black">2,310 từ Tiếng Trung HSK 3.0 &amp; Du học TQ</span>, <span className="text-indigo-300 font-black">100 bài Giáo Trình 3.0 (500 bài tập)</span>, <span className="text-emerald-300 font-black">Ôn thi 5 Kỹ Năng &amp; Cẩm nang CSC</span> &amp; Giọng Đọc Bản Ngữ Neural! 🌟
        </p>

        {/* Hero CTA Action Group: Focal Primary CTA + Symmetric 2x2 / 4x1 Module Grid */}
        <div className="w-full max-w-4xl mx-auto mt-8 sm:mt-9 space-y-4">
          <div className="flex justify-center">
            <button
              onClick={() => {
                if (!isAuthenticated && onQuickLogin) {
                  onQuickLogin('minh_anh');
                } else {
                  handleNav('home');
                }
              }}
              className="px-7 sm:px-10 py-3.5 sm:py-4 rounded-2xl text-sm sm:text-base font-black text-slate-950 bg-gradient-to-r from-cyan-300 via-pink-300 to-amber-300 shadow-xl border border-white hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2.5 cursor-pointer group touch-anchor-btn"
            >
              <Play className="w-5 h-5 fill-slate-950 text-slate-950 shrink-0" />
              <span>MỞ TRUNG TÂM HỌC TẬP V7.0</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform shrink-0" />
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 w-full">
            <button
              onClick={() => handleNav('flashcards')}
              className="w-full px-2.5 sm:px-4 py-3 sm:py-3.5 rounded-2xl text-xs sm:text-sm font-black text-white bg-slate-900/90 hover:bg-slate-800 border border-cyan-500/40 shadow-lg transition-all flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer touch-anchor-btn"
            >
              <BookOpen className="w-4 h-4 text-cyan-400 shrink-0" />
              <span>1,500 Từ Anh 3D</span>
            </button>

            <button
              onClick={() => handleNav('chinese_dict')}
              className="w-full px-2.5 sm:px-4 py-3 sm:py-3.5 rounded-2xl text-xs sm:text-sm font-black text-white bg-gradient-to-r from-rose-900/90 to-amber-950/90 hover:from-rose-800 hover:to-amber-800 border border-amber-400/50 shadow-lg transition-all flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer touch-anchor-btn"
            >
              <span className="text-base shrink-0">🀄</span>
              <span>2,310 Từ Trung</span>
            </button>

            <button
              onClick={() => handleNav('memory_game')}
              className="w-full px-2.5 sm:px-4 py-3 sm:py-3.5 rounded-2xl text-xs sm:text-sm font-black text-white bg-slate-900/90 hover:bg-slate-800 border border-pink-400/50 shadow-lg transition-all flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer touch-anchor-btn"
            >
              <span className="text-base shrink-0">🃏</span>
              <span>Lật Thẻ Anh 3D</span>
            </button>

            <button
              onClick={() => handleNav('zh_flip_game')}
              className="w-full px-2.5 sm:px-4 py-3 sm:py-3.5 rounded-2xl text-xs sm:text-sm font-black text-white bg-gradient-to-r from-indigo-900/90 to-rose-900/90 hover:from-indigo-800 hover:to-rose-800 border border-rose-400/50 shadow-lg transition-all flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer touch-anchor-btn"
            >
              <span className="text-base shrink-0">🎴</span>
              <span>Lật Thẻ Trung</span>
            </button>
          </div>
        </div>

        {/* Feature Highlights Pills (Symmetric 1 / 2x2 / 4x1 Grid) */}
        <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-2.5 w-full max-w-5xl mx-auto mt-9 text-xs font-bold text-slate-300">
          <span className="px-3 py-2 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-center justify-center gap-1.5 text-center">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="truncate">3,736+ Từ Song Ngữ</span>
          </span>
          <span className="px-3 py-2 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-center justify-center gap-1.5 text-center">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="truncate">532 Icon 3D Pixar</span>
          </span>
          <span className="px-3 py-2 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-center justify-center gap-1.5 text-center">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="truncate">100 Bài 3.0 &amp; 100 Đề</span>
          </span>
          <span className="px-3 py-2 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-center justify-center gap-1.5 text-center">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="truncate">SRS SuperMemo SM-2</span>
          </span>
        </div>

      </section>

      {/* STATS SECTION */}
      <section id="stats" className="relative z-10 py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-slate-800/80">
        <div className="text-center space-y-2 mb-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-400/40 text-amber-300 text-xs font-black uppercase">
            <Trophy className="w-3.5 h-3.5" />
            <span>QUY MÔ HỆ THỐNG SONG NGỮ V7.0</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-white">
            Các Con Số Thực Tế Toàn Hệ Thống
          </h2>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          
          <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-cyan-500/50 transition text-center space-y-1">
            <div className="text-2xl sm:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400">
              1,500
            </div>
            <div className="text-xs font-bold text-white">Từ Vựng Tiếng Anh</div>
            <div className="text-[11px] text-slate-400 font-medium">L1–L6 & 4 Bách Khoa</div>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-rose-500/50 transition text-center space-y-1">
            <div className="text-2xl sm:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-rose-400 to-amber-400">
              2,310
            </div>
            <div className="text-xs font-bold text-white">Từ Trung HSK 3.0</div>
            <div className="text-[11px] text-slate-400 font-medium">Bậc 1–9 &amp; Du học CSC</div>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-amber-500/50 transition text-center space-y-1">
            <div className="text-2xl sm:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-yellow-400">
              100 Bài
            </div>
            <div className="text-xs font-bold text-white">Giáo Trình HSK 3.0</div>
            <div className="text-[11px] text-slate-400 font-medium">500 bài tập &amp; 100 đề thi</div>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-emerald-500/50 transition text-center space-y-1">
            <div className="text-2xl sm:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-400">
              532
            </div>
            <div className="text-xs font-bold text-white">Icon 3D Pixar</div>
            <div className="text-[11px] text-slate-400 font-medium">Phủ cả Anh & Trung</div>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-purple-500/50 transition text-center space-y-1">
            <div className="text-2xl sm:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-400">
              140+
            </div>
            <div className="text-xs font-bold text-white">Bài Học & 18 Poster</div>
            <div className="text-[11px] text-slate-400 font-medium">Sách giáo khoa trực quan</div>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-pink-500/50 transition text-center space-y-1">
            <div className="text-2xl sm:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-rose-400">
              SM-2
            </div>
            <div className="text-xs font-bold text-white">Trí Nhớ SRS & AI</div>
            <div className="text-[11px] text-slate-400 font-medium">Chấm phát âm bản ngữ</div>
          </div>

        </div>
      </section>

      {/* CURRICULUM SECTION */}
      <section id="curriculum" className="relative z-10 py-12 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-slate-800/80">
        <div className="text-center space-y-2 mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-400/40 text-purple-300 text-xs font-black uppercase">
            <BookOpen className="w-3.5 h-3.5" />
            <span>LỘ TRÌNH 10 CẤP ĐỘ BÀI BẢN</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-white">
            Cấu Trúc Khóa Học Chuẩn Quốc Tế
          </h2>
          <p className="max-w-2xl mx-auto text-xs sm:text-sm text-slate-300">
            Khám phá 6 Cấp độ học đường nền tảng (L1 đến L6) kết hợp 3 Đại Chuyên Đề Bách Khoa (BIO, COLOR, NUM) và Đại Bách Khoa Toàn Thư Thế Giới (ENC).
          </p>
        </div>

        {[levelCards.slice(0, 6), levelCards.slice(6)].map((group, groupIdx) => (
          <div
            key={groupIdx}
            className={`grid grid-cols-1 sm:grid-cols-2 ${
              group.length === 6 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'
            } gap-5 sm:gap-6 ${groupIdx > 0 ? 'mt-6' : ''}`}
          >
            {group.map((lvl) => (
              <div
                key={lvl.id}
                onClick={() => handleNav('flashcards')}
                className={`p-6 rounded-3xl bg-slate-900/80 border ${lvl.border} hover:scale-[1.02] transition-all duration-300 shadow-xl flex flex-col justify-between cursor-pointer group hover:bg-slate-900`}
              >
                <div>
                  {/* Card Top */}
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span className="text-3xl p-2 rounded-2xl bg-slate-950/80 border border-slate-800 shadow-md vocab-emoji">
                      {lvl.icon}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase whitespace-nowrap ${lvl.badge}`}>
                        {lvl.units}
                      </span>
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase bg-slate-800 text-slate-200 whitespace-nowrap">
                        {lvl.count}
                      </span>
                    </div>
                  </div>

                  {/* Title */}
                  <h3 className="text-lg sm:text-xl font-black text-white group-hover:text-pink-300 transition">
                    {lvl.title}
                  </h3>
                  <div className="text-xs font-semibold text-slate-400 mt-0.5">
                    {lvl.subtitle}
                  </div>

                  {/* Description */}
                  <p className="text-xs sm:text-[13px] text-slate-300/90 leading-relaxed mt-3 font-normal">
                    {lvl.desc}
                  </p>
                </div>

                {/* Card Bottom CTA */}
                <div className="pt-4 mt-4 border-t border-slate-800 flex items-center justify-between text-xs font-black text-pink-300 group-hover:text-pink-200">
                  <span>Vào Khám Phá Thẻ Học</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            ))}
          </div>
        ))}
      </section>

      {/* INTERACTIVE GALLERIES SECTION */}
      <section id="galleries" className="relative z-10 py-12 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-slate-800/80">
        <div className="text-center space-y-2 mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/40 text-cyan-300 text-xs font-black uppercase">
            <Palette className="w-3.5 h-3.5" />
            <span>KHÔNG GIAN TRẢI NGHIỆM ĐỘC QUYỀN</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-white">
            Bộ 3 Phòng Triển Lãm Vector Tương Tác
          </h2>
          <p className="max-w-2xl mx-auto text-xs sm:text-sm text-slate-300">
            Ba trang web triển lãm trực quan chuyên sâu với âm thanh giọng đọc bản ngữ, tra cứu thời gian thực và toàn bộ Vector SVG minh họa sắc nét.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Gallery 1: Flora Fauna */}
          <div className="relative rounded-3xl p-6 bg-gradient-to-b from-emerald-950/40 to-slate-900 border border-emerald-500/40 shadow-2xl flex flex-col justify-between group hover:border-emerald-400 transition-all">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-4xl">🦁</span>
                <span className="px-3 py-1 rounded-full text-[11px] font-black uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                  120 Loài Sinh Vật
                </span>
              </div>
              <h3 className="text-xl font-black text-white group-hover:text-emerald-300 transition">
                Phòng Triển Lãm Động Thực Vật Toàn Cầu
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed mt-2.5">
                Bách khoa sinh thái học với 58 vector SVG minh họa các loài thú, chim muông, côn trùng, nấm, thảo mộc quý hiếm trên khắp địa cầu.
              </p>
            </div>
            <a
              href="/flora_fauna_gallery.html"
              target="_blank"
              rel="noreferrer"
              className="mt-6 w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition cursor-pointer shadow-lg"
            >
              <span>Mở Triển Lãm Sinh Vật</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>

          {/* Gallery 2: Colors */}
          <div className="relative rounded-3xl p-6 bg-gradient-to-b from-fuchsia-950/40 to-slate-900 border border-fuchsia-500/40 shadow-2xl flex flex-col justify-between group hover:border-fuchsia-400 transition-all">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-4xl">🎨</span>
                <span className="px-3 py-1 rounded-full text-[11px] font-black uppercase bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-400/30">
                  120 Sắc Thái HEX
                </span>
              </div>
              <h3 className="text-xl font-black text-white group-hover:text-fuchsia-300 transition">
                Phòng Triển Lãm Sắc Màu Thế Giới
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed mt-2.5">
                Khám phá 120 màu sắc hội họa & quang học: ruby, sapphire, ngọc bích, neon, ánh kim, pastel kèm mã màu HEX và vector minh họa.
              </p>
            </div>
            <a
              href="/colors_gallery.html"
              target="_blank"
              rel="noreferrer"
              className="mt-6 w-full py-3 rounded-2xl bg-fuchsia-600 hover:bg-fuchsia-500 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition cursor-pointer shadow-lg"
            >
              <span>Mở Triển Lãm Sắc Màu</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>

          {/* Gallery 3: Numbers */}
          <div className="relative rounded-3xl p-6 bg-gradient-to-b from-amber-950/40 to-slate-900 border border-amber-500/40 shadow-2xl flex flex-col justify-between group hover:border-amber-400 transition-all">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-4xl">🔢</span>
                <span className="px-3 py-1 rounded-full text-[11px] font-black uppercase bg-amber-500/20 text-amber-300 border border-amber-400/30">
                  120 Khái Niệm Số Học
                </span>
              </div>
              <h3 className="text-xl font-black text-white group-hover:text-amber-300 transition">
                Phòng Triển Lãm Số Đếm & Số Thứ Tự
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed mt-2.5">
                Toàn cảnh số đếm 0–11, tròn chục, triệu, tỷ, vô cực, số thứ tự 1st–100th, phân số, bội số, tá, thế kỷ và chữ số La Mã I–M.
              </p>
            </div>
            <a
              href="/numbers_gallery.html"
              target="_blank"
              rel="noreferrer"
              className="mt-6 w-full py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition cursor-pointer shadow-lg"
            >
              <span>Mở Triển Lãm Số Học</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>

        </div>
      </section>

      {/* CORE FEATURES SECTION */}
      <section id="features" className="relative z-10 py-12 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-slate-800/80">
        <div className="text-center space-y-2 mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pink-500/10 border border-pink-400/40 text-pink-300 text-xs font-black uppercase">
            <Zap className="w-3.5 h-3.5" />
            <span>CÔNG NGHỆ & SƯ PHẠM VƯỢT TRỘI</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-white">
            Học Tiếng Anh Thật Vui & Hiệu Quả Gấp 5 Lần
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          
          <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 hover:border-pink-500/50 transition space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-pink-500/20 border border-pink-400/40 flex items-center justify-center text-pink-300 text-2xl">
              🎤
            </div>
            <h3 className="text-lg font-black text-white">Trợ Lý AI Chấm Phát Âm 1-Kèm-1</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Trí tuệ nhân tạo lắng nghe giọng nói của bé qua micro, phân tích độ chính xác theo từng âm vị (Phoneme Analysis) và phản hồi tức thì với điểm sao động viên.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 hover:border-purple-500/50 transition space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-purple-500/20 border border-purple-400/40 flex items-center justify-center text-purple-300 text-2xl">
              🧠
            </div>
            <h3 className="text-lg font-black text-white">Trí Nhớ Dài Hạn SRS SuperMemo SM-2</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Thuật toán lặp lại ngắt quãng (Spaced Repetition) tự động tính toán thời điểm vàng bé sắp quên từ vựng để nhắc ôn tập lại, giúp khắc sâu vào trí nhớ dài hạn.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 hover:border-cyan-500/50 transition space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-cyan-300 text-2xl">
              🎮
            </div>
            <h3 className="text-lg font-black text-white">Trung Tâm Bài Tập & Mini-Games</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Kho trò chơi tương tác phong phú: Ghép từ với tranh, Nghe âm thanh đoán nghĩa, Thử thách phản xạ tốc độ và Đố vui trắc nghiệm củng cố kiến thức sinh động.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 hover:border-amber-500/50 transition space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300 text-2xl">
              🎨
            </div>
            <h3 className="text-lg font-black text-white">18 Poster Sách Giáo Khoa Khổ Lớn</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Toàn bộ kho từ vựng cốt lõi L1–L6 được thiết kế thành các trang poster tuyệt đẹp như sách giáo khoa quốc tế, mỗi trang tập trung từ vựng trực quan với hình ảnh sinh động.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 hover:border-emerald-500/50 transition space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-300 text-2xl">
              📊
            </div>
            <h3 className="text-lg font-black text-white">Bảng Theo Dõi Tiến Độ Phụ Huynh</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Báo cáo minh bạch số từ bé đã làm chủ, chuỗi ngày học liên tục (Streak), tỷ lệ phát âm chuẩn và các từ vựng cần ôn tập thêm để ba mẹ đồng hành cùng con.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 hover:border-rose-500/50 transition space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/20 border border-rose-400/40 flex items-center justify-center text-rose-300 text-2xl">
              💎
            </div>
            <h3 className="text-lg font-black text-white">100% Vector SVG Bespoke Chuẩn Mực</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Từng biểu tượng và minh họa từ vựng đều được vẽ riêng theo tỉ lệ chuẩn học đường, không sử dụng icon cẩu thả hay sai loài sinh vật/màu sắc.
            </p>
          </div>

        </div>
      </section>

      {/* EXPORTS & DOWNLOADS SECTION */}
      <section id="exports" className="relative z-10 py-12 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-slate-800/80">
        <div className="rounded-3xl p-8 sm:p-12 bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-white/15 shadow-2xl flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="space-y-4 max-w-2xl text-center lg:text-left">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 text-xs font-black uppercase">
              <Download className="w-3.5 h-3.5" />
              <span>HỆ THỐNG XUẤT BẢN TÀI LIỆU CHUẨN</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-white">
              Tải Toàn Bộ Cơ Sở Dữ Liệu & Sách Bài Tập In Ấn
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Hệ thống tự động biên soạn và đồng bộ hóa toàn bộ 1,500 từ vựng ra hai định dạng chuẩn mực cao cấp: file Excel 14 sheets phân loại chi tiết và file Word bài tập A4 in màu cho bé học tại bàn!
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full lg:w-auto shrink-0">
            <a
              href="/Kids_English_Vocabulary_Full_Database.xlsx"
              download
              className="w-full px-6 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2.5 transition shadow-lg cursor-pointer whitespace-nowrap touch-anchor-btn"
            >
              <FileSpreadsheet className="w-4 h-4 shrink-0" />
              <span>Tải File Excel (.xlsx)</span>
            </a>

            <a
              href="/Kids_English_V6_Full_Vocab_Exercises.docx"
              download
              className="w-full px-6 py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2.5 transition shadow-lg cursor-pointer whitespace-nowrap touch-anchor-btn"
            >
              <FileText className="w-4 h-4 shrink-0" />
              <span>Tải Sách Word (.docx)</span>
            </a>
          </div>
        </div>
      </section>

      {/* FINAL CALL TO ACTION */}
      <section className="relative z-10 py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto text-center space-y-6">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-pink-500/20 border border-pink-400/50 text-pink-200 text-xs font-black">
          <span>✨</span>
          <span>Bắt Đầu Ngay Hôm Nay Để Chắp Cánh Tương Lai Cho Con</span>
          <span>✨</span>
        </div>

        <h2 className="text-3xl sm:text-5xl font-black text-white font-heading">
          Sẵn Sàng Cho Hành Trình Chinh Phục Song Ngữ?
        </h2>

        <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto font-medium">
          Chỉ 15 phút mỗi ngày cùng Kids Academy Pro giúp bé tự tin phát âm Tiếng Anh 3D & thông thạo Tiếng Trung HSK 1–6 một cách tự nhiên!
        </p>

        <div className="pt-4">
          <button
            onClick={() => {
              if (!isAuthenticated && onQuickLogin) {
                onQuickLogin('minh_anh');
              } else {
                handleNav('home');
              }
            }}
            className="px-10 sm:px-14 py-4 sm:py-5 rounded-full text-base sm:text-xl font-black text-slate-950 bg-gradient-to-r from-cyan-300 via-pink-300 to-amber-300 hover:scale-105 active:scale-95 transition-all shadow-2xl border-2 border-white cursor-pointer inline-flex items-center gap-3 group"
          >
            <span>BẮT ĐẦU VÀO TRUNG TÂM HỌC TẬP 🚀</span>
            <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform" />
          </button>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="relative z-10 py-8 px-4 sm:px-6 lg:px-8 border-t border-slate-800 text-center text-xs text-slate-400 space-y-2">
        <div className="flex items-center justify-center gap-2 text-slate-300 font-bold">
          <span>🦄 Kids Academy Pro V7.0 Bilingual Studio</span>
          <span>•</span>
          <span>Designed &amp; Architected with Love for Minh Anh</span>
        </div>
        <p className="text-slate-500">
          Công nghệ: React 18, Vite, TailwindCSS, Web Speech API, SuperMemo SM-2 SRS, 532 Pixar 3D Icons &amp; 100 Đề HSK.
        </p>
      </footer>

    </div>
  );
}
