import { useState } from 'react';
import {
  Volume2,
  Sparkles,
  Star,
  Flame,
  Droplets,
  ArrowRight,
  Gift,
  CheckCircle2,
  ShieldCheck,
  Music
} from 'lucide-react';
import { ThemeMascotArt, useActiveLayoutMotif } from '../ThemeMascotArt.jsx';
import { DailyHomeworkReminderBanner } from '../DailyHomeworkStudioModal.jsx';
import { speakVietnameseDetailed } from '../../services/nativeSpeechEngine.js';
import { submitTheoryUnlockRequest } from '../../services/learnerStageEngine.js';

/**
 * PHÂN HỆ 1 ĐỘC LẬP: VƯỜN HỌC TUỔI THƠ 3D (1 TUỔI → LỚP 5 · MẦM NON & TIỂU HỌC)
 *
 * Thiết kế riêng hoàn toàn:
 *  - Chữ to, thẻ bo tròn lớn 24–28px, nút chạm rộng thân thiện với bé nhỏ
 *  - Nổi bật nhất: Bảng Chữ Cái Việt–Anh–Trung & 7 Bài Hát Giọng Em Bé
 *  - Tầng 1 (Cơ bản đúng tuổi): Bảng Chữ Cái + Từ vựng 3D L1–L2 + 18 Poster + HSK 1 nhập môn
 *  - Tầng 2 (Sân chơi riêng): Vườn 500 Cây · PvZ · Lật Thẻ 3D · Video Thiếu Nhi · Lý thuyết an toàn
 *  - Ẩn hoàn toàn IELTS/TOEIC/VSTEP, Dịch Video AI, Công sở gây rối mắt!
 */
export default function Stage1KidsWorld({
  stageAccess,
  learnerName = 'Bạn nhỏ',
  effectiveStars = 0,
  effectiveStreak = 0,
  enPct = 0,
  zhPct = 0,
  attendanceInfo,
  dailyQuests = [],
  gardenAlert,
  onDailyCheckIn,
  onClaimQuest,
  onNavigateTab,
  addToast
}) {
  const activeMotif = useActiveLayoutMotif();
  const [reqSent, setReqSent] = useState(false);
  const checkedInToday = Boolean(attendanceInfo?.checkedInToday);

  const openPhoneticsSubTab = (subTab) => {
    try {
      sessionStorage.setItem('kids_phonetics_target_tab', subTab);
    } catch {}
    onNavigateTab?.('phonetics');
  };

  const handleVoiceGreet = () => {
    speakVietnameseDetailed(
      `Chào bé ${learnerName}! Hôm nay chúng mình cùng hát bảng chữ cái thật vui và học từ vựng 3D nhé!`,
      { slow: false, delayMs: 0 }
    );
  };

  const handleAskParentMoreTheory = async () => {
    try {
      await submitTheoryUnlockRequest({
        requestKind: 'full_theory',
        targetKey: 'kids_foundation_plus',
        targetLabel: 'Mở thêm kiến thức Lý Thuyết Tiểu Học cho bé Cấp 1',
        reason: 'Bé muốn học thêm bài lý thuyết nâng cao cùng Ba Mẹ.'
      });
      setReqSent(true);
      addToast?.('💌 Đã gửi lời nhắn xin Ba Mẹ & Admin mở thêm Lý Thuyết cho bé!', 'success');
    } catch (err) {
      addToast?.(err?.message || 'Chưa gửi được yêu cầu.', 'error');
    }
  };

  return (
    <div data-independent-stage-ui="stage_1_kids" className="w-full space-y-4 animate-fadeIn">
      {/* 1. KHUNG CHÀO BÉ SIÊU DỄ THƯƠNG & NÚT ĐỌC CHÀO + ĐIỂM DANH */}
      <section className="stage1-world-shell p-4 sm:p-6 shadow-2xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-[24px] bg-gradient-to-br from-pink-500/35 via-amber-400/25 to-fuchsia-500/35 border-2 border-pink-300/75 flex items-center justify-center shrink-0 shadow-lg">
              <ThemeMascotArt motifId={activeMotif.mascot50Id || activeMotif.id} size={58} />
            </div>
            <div className="min-w-0 space-y-1">
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-pink-500/30 border border-pink-300/70 text-[11px] font-black text-pink-100">
                <span>🧸</span>
                <span>PHÂN HỆ 1 · VƯỜN HỌC TUỔI THƠ (1 TUỔI → LỚP 5)</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-white leading-tight">
                Chào bé {learnerName}! 🌸 Hôm nay học &amp; chơi gì nào?
              </h1>
              <div className="flex flex-wrap items-center gap-2 text-xs font-black">
                <span className="px-2.5 py-1 rounded-full bg-amber-400/20 border border-amber-300/55 text-amber-200 inline-flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-amber-300 text-amber-300" />
                  <span>{effectiveStars.toLocaleString('en-US')} Sao</span>
                </span>
                <span className="px-2.5 py-1 rounded-full bg-emerald-400/20 border border-emerald-300/55 text-emerald-200 inline-flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5 text-orange-300" />
                  <span>{effectiveStreak} ngày ngoan</span>
                </span>
                <span className="px-2.5 py-1 rounded-full bg-cyan-400/20 border border-cyan-300/50 text-cyan-100">
                  🇬🇧 {enPct}% · 🇨🇳 {zhPct}%
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleVoiceGreet}
              className="px-4 py-3 rounded-2xl bg-gradient-to-r from-amber-400 to-pink-400 text-slate-950 font-black text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer shadow-lg active:scale-95 transition"
            >
              <Volume2 className="w-4 h-4" />
              <span>Nghe Cô Chào Bé</span>
            </button>
            <button
              type="button"
              onClick={onDailyCheckIn}
              className={`px-4 py-3 rounded-2xl font-black text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer border-2 transition ${
                checkedInToday
                  ? 'bg-emerald-500/25 border-emerald-300/70 text-emerald-100'
                  : 'bg-gradient-to-r from-pink-500 to-rose-500 border-white/75 text-white shadow-lg'
              }`}
            >
              {checkedInToday ? <CheckCircle2 className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
              <span>{checkedInToday ? 'Đã Điểm Danh ⭐' : 'Điểm Danh +15 ⭐'}</span>
            </button>
          </div>
        </div>

        {/* NÚT NỔI BẬT #1 CHO BÉ 1 TUỔI – LỚP 5: BẢNG CHỮ CÁI & 7 BÀI HÁT EM BÉ */}
        <button
          type="button"
          onClick={() => openPhoneticsSubTab('alphabet')}
          className="w-full p-4 sm:p-5 rounded-[24px] bg-gradient-to-r from-pink-500/35 via-amber-400/30 to-cyan-400/30 hover:brightness-110 border-2 border-amber-300/75 text-left flex flex-wrap items-center justify-between gap-3 cursor-pointer shadow-xl transition"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <span className="w-14 h-14 rounded-2xl bg-gradient-to-br from-pink-400 via-rose-400 to-amber-300 text-3xl flex items-center justify-center shrink-0 shadow-lg">
              🔤
            </span>
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-300 text-slate-950 text-[10px] font-black uppercase mb-1">
                <Music className="w-3 h-3" /> BÀI HỌC ĐẦU TIÊN CHO BÉ 1 TUỔI → LỚP 5
              </div>
              <div className="text-base sm:text-lg font-black text-white leading-snug">
                Bảng Chữ Cái Việt (29) · Anh (26 A–Z) · Trung (Pinyin) &amp; 7 Bài Hát Giọng Em Bé
              </div>
              <div className="text-xs text-pink-100/90 mt-0.5">
                Chạm từng chữ cái là hát &amp; đọc to giọng em bé siêu đáng yêu — học vui không áp lực!
              </div>
            </div>
          </div>
          <span className="px-4 py-2.5 rounded-2xl bg-white text-slate-950 font-black text-xs sm:text-sm inline-flex items-center gap-1.5 shrink-0 shadow">
            <span>Hát &amp; Học Ngay</span>
            <ArrowRight className="w-4 h-4" />
          </span>
        </button>

        {gardenAlert?.isMandatoryAlert && (
          <button
            type="button"
            onClick={() => {
              try { sessionStorage.setItem('kids_arena_auto_game', 'garden'); } catch {}
              onNavigateTab?.('super_arena');
            }}
            className="w-full px-4 py-2.5 rounded-2xl bg-amber-500/20 border-2 border-amber-300/65 text-amber-100 text-xs sm:text-sm font-black flex items-center justify-between gap-2 cursor-pointer"
          >
            <span className="flex items-center gap-2 truncate">
              <Droplets className="w-4 h-4 text-cyan-300 shrink-0" />
              <span className="truncate">
                🌻 Khu Vườn của bé đang cần tưới nước ({gardenAlert.needsWaterCount} luống hoa)!
              </span>
            </span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        )}
      </section>

      <DailyHomeworkReminderBanner compact />

      {/* 2. TẦNG 1: KIẾN THỨC CƠ BẢN CHUẨN CHO BÉ (2x2 THẺ LỚN TRỰC QUAN) */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-sm sm:text-base font-black text-amber-200 flex items-center gap-2">
            <span>🌱</span>
            <span>1. Bài Học Cơ Bản Dành Riêng Cho Bé (1 Tuổi → Lớp 5)</span>
          </h2>
          <span className="text-[11px] font-bold text-pink-200/85 hidden sm:inline">Hình ảnh lớn · Tự động đọc từng từ</span>
        </div>

        <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            {
              id: 'k_alpha',
              icon: '🔤',
              title: 'Bảng Chữ Cái & Hát',
              sub: '29 chữ Việt · 26 A–Z · Pinyin thanh điệu · 7 bài hát em bé',
              badge: 'Cơ bản #1',
              onClick: () => openPhoneticsSubTab('alphabet')
            },
            {
              id: 'k_vocab',
              icon: '🧸',
              title: 'Từ Vựng 3D (L1–L2)',
              sub: 'Màu sắc, Con vật, Hoa quả, Gia đình — chạm hình phát âm chuẩn',
              badge: 'Hình ảnh 3D',
              onClick: () => onNavigateTab?.('flashcards')
            },
            {
              id: 'k_poster',
              icon: '🎨',
              title: '18 Poster Tranh Kể Chuyện',
              sub: 'Tranh minh họa rực rỡ giúp bé nhớ từ vựng tự nhiên như xem sách tranh',
              badge: 'Trực quan',
              onClick: () => onNavigateTab?.('poster')
            },
            {
              id: 'k_zh',
              icon: '🐼',
              title: 'Tiếng Trung Nhập Môn',
              sub: 'Gấu Trúc dạy HSK 1 gần gũi, phát âm Bắc Kinh & mẹo đọc tiếng Việt',
              badge: 'HSK 1 Bé',
              onClick: () => onNavigateTab?.('chinese_dict')
            }
          ].map((tile) => (
            <button
              key={tile.id}
              type="button"
              onClick={tile.onClick}
              className="stage1-kids-tile p-4 sm:p-5 text-left flex flex-col justify-between gap-3 min-h-[148px] cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="w-12 h-12 rounded-2xl bg-pink-500/25 border border-pink-300/50 text-3xl flex items-center justify-center">
                  {tile.icon}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-amber-300/20 border border-amber-300/55 text-[10.5px] font-black text-amber-200">
                  {tile.badge}
                </span>
              </div>
              <div className="space-y-1">
                <div className="text-sm sm:text-base font-black text-white">{tile.title}</div>
                <div className="text-xs text-pink-100/85 leading-relaxed">{tile.sub}</div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 3. TẦNG 2: SÂN CHƠI HỌC VUI & KIẾN THỨC ĐÚNG ĐỘ TUỔI (2x2) */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-sm sm:text-base font-black text-pink-200 flex items-center gap-2">
            <span>🎡</span>
            <span>2. Sân Chơi Học Vui 3D &amp; Góc An Toàn Của Bé</span>
          </h2>
          <span className="text-[11px] font-bold text-emerald-200/85 hidden sm:inline">Vừa chơi vừa thuộc bài · Đã ẩn mục khó gây rối</span>
        </div>

        <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            {
              id: 'k_garden',
              icon: '🌻',
              title: 'Vườn 500 Cây & PvZ',
              sub: 'Trả lời câu hỏi dễ thương để trồng hoa, tưới cây & bảo vệ khu vườn',
              badge: 'Siêu vui',
              onClick: () => onNavigateTab?.('super_arena')
            },
            {
              id: 'k_memory',
              icon: '🃏',
              title: 'Lật Thẻ Trí Nhớ 3D',
              sub: 'Ghép cặp tranh – nghe tiếng Anh & nhận mưa sao thưởng',
              badge: 'Trí nhớ',
              onClick: () => onNavigateTab?.('memory_game')
            },
            {
              id: 'k_video',
              icon: '🎬',
              title: 'Video Thiếu Nhi HD',
              sub: 'Video hoạt hình & bài giảng phát âm dễ hiểu cho bé tiểu học',
              badge: 'Nghe nhìn',
              onClick: () => onNavigateTab?.('video_academy')
            },
            {
              id: 'k_path',
              icon: '🗺️',
              title: 'Bản Đồ 140 Bài Học',
              sub: 'Đi từng bước nhỏ từ L1 → L2 cùng linh vật đồng hành',
              badge: 'Lộ trình',
              onClick: () => onNavigateTab?.('detailed_path')
            }
          ].map((tile) => (
            <button
              key={tile.id}
              type="button"
              onClick={tile.onClick}
              className="stage1-kids-tile p-4 sm:p-5 text-left flex flex-col justify-between gap-3 min-h-[144px] cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="w-12 h-12 rounded-2xl bg-cyan-500/20 border border-cyan-300/45 text-3xl flex items-center justify-center">
                  {tile.icon}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-pink-500/25 border border-pink-300/55 text-[10.5px] font-black text-pink-100">
                  {tile.badge}
                </span>
              </div>
              <div className="space-y-1">
                <div className="text-sm sm:text-base font-black text-white">{tile.title}</div>
                <div className="text-xs text-slate-200/85 leading-relaxed">{tile.sub}</div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 4. LÁ CHẮN LÝ THUYẾT AN TOÀN (CHỈ MỞ ĐÚNG TUỔI — PHỤ HUYNH / ADMIN DUYỆT MỞ THÊM) */}
      <section className="rounded-3xl border-2 border-emerald-400/40 bg-[#18123a]/95 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <ShieldCheck className="w-6 h-6 text-emerald-300 shrink-0 mt-0.5" />
          <div className="space-y-0.5 text-xs">
            <div className="font-black text-emerald-200">
              🛡️ Chế Độ Bảo Vệ Kiến Thức Đúng Độ Tuổi (1 Tuổi → Lớp 5)
            </div>
            <div className="text-slate-200/90 leading-relaxed">
              Đang mở <strong>{stageAccess.allowedEnDomainIds.length}/16</strong> chuyên đề Lý Thuyết Anh &amp;{' '}
              <strong>{stageAccess.allowedZhDomainIds.length}/16</strong> chuyên đề Lý Thuyết Trung phù hợp tuổi bé. Đã ẩn các mục thi IELTS/TOEIC/VSTEP &amp; công sở để bé tập trung tối đa.
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onNavigateTab?.('english_theory')}
            className="px-3.5 py-2 rounded-xl bg-cyan-500/25 border border-cyan-300/55 text-cyan-100 text-xs font-black cursor-pointer"
          >
            📖 Xem Lý Thuyết Đúng Tuổi
          </button>
          {!stageAccess.isFullTheoryOpen && (
            <button
              type="button"
              disabled={reqSent}
              onClick={handleAskParentMoreTheory}
              className="px-3.5 py-2 rounded-xl bg-pink-500/30 border border-pink-300/60 text-white text-xs font-black cursor-pointer disabled:opacity-60"
            >
              {reqSent ? '✓ Đã Gửi Xin Ba Mẹ' : '💌 Xin Ba Mẹ / Admin Mở Thêm'}
            </button>
          )}
        </div>
      </section>

      {/* 5. NHIỆM VỤ NHẬN SAO HÔM NAY CHO BÉ */}
      {dailyQuests.length > 0 && (
        <section className="rounded-3xl border border-pink-300/35 bg-[#1b1138]/90 p-4 space-y-2.5">
          <div className="text-xs sm:text-sm font-black text-amber-200 flex items-center gap-1.5">
            <Gift className="w-4 h-4 text-pink-300" />
            <span>🎁 Nhiệm Vụ Nhận Sao Hôm Nay ({dailyQuests.filter((q) => q.completed || q.claimed).length}/{dailyQuests.length})</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {dailyQuests.slice(0, 4).map((q) => (
              <div
                key={q.id}
                className="p-3 rounded-2xl bg-slate-950/70 border border-white/10 flex items-center justify-between gap-2 text-xs"
              >
                <div className="min-w-0">
                  <div className="font-black text-white truncate">{q.icon} {q.title}</div>
                  <div className="text-[10.5px] text-pink-200/80">{q.current}/{q.target} · +{q.rewardStars} ⭐</div>
                </div>
                {q.completed && !q.claimed ? (
                  <button
                    type="button"
                    onClick={() => onClaimQuest?.(q)}
                    className="px-2.5 py-1.5 rounded-xl bg-amber-400 text-slate-950 font-black text-[10.5px] cursor-pointer shrink-0"
                  >
                    Nhận ⭐
                  </button>
                ) : (
                  <span className="text-[11px] font-black text-emerald-300 shrink-0">
                    {q.claimed ? '✅' : `${Math.min(100, Math.round((q.current / Math.max(1, q.target)) * 100))}%`}
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
