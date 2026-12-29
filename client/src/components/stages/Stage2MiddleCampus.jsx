import {
  BookOpen,
  Flame,
  Star,
  Timer,
  Stethoscope,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Search,
  Users
} from 'lucide-react';
import { DailyHomeworkReminderBanner } from '../DailyHomeworkStudioModal.jsx';
import SystemGrowthChartsPanel from '../SystemGrowthChartsPanel.jsx';
import { openStudyClockStudio } from '../../services/studyTimerService.js';
import { openGlobalMistakeNotebook } from '../../services/mistakeNotebookService.js';

/**
 * PHÂN HỆ 2 ĐỘC LẬP: KHÔNG GIAN HỌC ĐƯỜNG THCS (LỚP 6 → LỚP 9)
 *
 * Thiết kế riêng hoàn toàn (Cyan-Cobalt hiện đại, trưởng thành, sạch sẽ — không trẻ con):
 *  - Thanh mục tiêu học đường: Tiến độ Anh / Trung / Chuỗi ngày / Đồng hồ học 3D
 *  - Tầng 1 (Nền tảng THCS — MỞ FULL 100% LÝ THUYẾT!):
 *      Full Lý Thuyết Anh A0–C2 · Full Lý Thuyết Trung HSK 1–9 · 44 IPA & Pinyin · Từ vựng L2–L4 & HSK 1–3
 *  - Tầng 2 (Chuyên môn THCS — Điểm 10 & Ôn Thi Vào 10):
 *      Luyện đề vào 10 & KET/PET · Tập viết 214 Bộ thủ · Chữa lỗi 6 tầng · Đấu trường 300 ải & Học nhóm 2–6 máy
 *  - Ẩn hoàn toàn mục mầm non (18 Poster bé nhỏ, bài hát trẻ em mặc định) và mục công sở!
 */
export default function Stage2MiddleCampus({
  learnerName = 'Học viên',
  effectiveStars = 0,
  effectiveStreak = 0,
  enPct = 0,
  zhPct = 0,
  masteredEnCount = 0,
  masteredZhCount = 0,
  attendanceInfo,
  rankInfo,
  onDailyCheckIn,
  onNavigateTab,
  onOpenLongman
}) {
  const checkedInToday = Boolean(attendanceInfo?.checkedInToday);

  return (
    <div data-independent-stage-ui="stage_2_middle" className="w-full space-y-4 animate-fadeIn">
      {/* 1. CAMPUS COMMAND HEADER (GỌN SẠCH — TẬP TRUNG MỤC TIÊU THCS) */}
      <section className="stage2-campus-shell p-4 sm:p-5 shadow-2xl space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/25 border border-cyan-300/65 text-[10.5px] font-black text-cyan-100">
                🚀 PHÂN HỆ 2 · KHÔNG GIAN HỌC ĐƯỜNG THCS (LỚP 6 → LỚP 9)
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/55 text-[10.5px] font-black text-emerald-200">
                ✅ ĐÃ MỞ FULL 100% LÝ THUYẾT (32/32 CHUYÊN ĐỀ)
              </span>
            </div>
            <h1 className="text-lg sm:text-2xl font-black text-white leading-tight">
              Chào {learnerName}! Bứt Phá Điểm 10 THCS &amp; Ôn Thi Vào Lớp 10
            </h1>
            <p className="text-xs text-cyan-100/80 max-w-2xl">
              Không gian thiết kế riêng cho học sinh Lớp 6–9: nắm chắc 100% ngữ pháp cốt lõi Anh–Trung, sửa phát âm chuẩn IPA/Pinyin, tập viết 214 bộ thủ và luyện đề KET/PET/Vào 10.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onDailyCheckIn}
              className={`px-3.5 py-2.5 rounded-xl text-xs font-black border inline-flex items-center gap-1.5 cursor-pointer ${
                checkedInToday
                  ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200'
                  : 'bg-gradient-to-r from-cyan-500 to-emerald-500 border-white/60 text-slate-950 shadow'
              }`}
            >
              {checkedInToday ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Sparkles className="w-3.5 h-3.5" />}
              <span>{checkedInToday ? 'Đã điểm danh' : 'Điểm danh +15 ⭐'}</span>
            </button>
            <button
              type="button"
              onClick={() => openStudyClockStudio({ tab: 'clock' })}
              className="px-3.5 py-2.5 rounded-xl bg-slate-900/90 border border-cyan-400/45 text-cyan-100 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Timer className="w-3.5 h-3.5 text-cyan-300" />
              <span>Đồng Hồ Học 3D</span>
            </button>
            {onOpenLongman && (
              <button
                type="button"
                onClick={onOpenLongman}
                className="px-3.5 py-2.5 rounded-xl bg-slate-900/90 border border-emerald-400/45 text-emerald-100 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Search className="w-3.5 h-3.5 text-emerald-300" />
                <span>Tra Từ Nhanh</span>
              </button>
            )}
          </div>
        </div>

        {/* 4 EVEN PERSONAL PERFORMANCE METRICS */}
        <div data-even-grid="true" className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          <div className="p-3 rounded-2xl bg-[#071528]/90 border border-cyan-400/30 space-y-1">
            <div className="flex justify-between text-[11px] font-black text-cyan-200">
              <span>🇬🇧 Anh Ngữ THCS</span>
              <span className="font-mono-code">{enPct}%</span>
            </div>
            <div className="text-lg font-black text-white font-mono-code">{masteredEnCount} từ</div>
            <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div className="h-full bg-gradient-to-r from-cyan-400 to-sky-400" style={{ width: `${Math.max(8, enPct)}%` }} />
            </div>
          </div>
          <div className="p-3 rounded-2xl bg-[#071528]/90 border border-emerald-400/30 space-y-1">
            <div className="flex justify-between text-[11px] font-black text-emerald-200">
              <span>🇨🇳 Hoa Ngữ HSK 1–4</span>
              <span className="font-mono-code">{zhPct}%</span>
            </div>
            <div className="text-lg font-black text-white font-mono-code">{masteredZhCount} từ</div>
            <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div className="h-full bg-gradient-to-r from-emerald-400 to-teal-300" style={{ width: `${Math.max(8, zhPct)}%` }} />
            </div>
          </div>
          <div className="p-3 rounded-2xl bg-[#071528]/90 border border-sky-400/30 flex flex-col justify-between">
            <div className="text-[11px] font-black text-sky-200 flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-amber-300" /> Chuỗi Tự Học
            </div>
            <div className="text-lg font-black text-white font-mono-code">{effectiveStreak} ngày</div>
            <div className="text-[10px] text-slate-300">Kỷ lục: {attendanceInfo?.longestStreak || effectiveStreak} ngày</div>
          </div>
          <div className="p-3 rounded-2xl bg-[#071528]/90 border border-amber-400/30 flex flex-col justify-between">
            <div className="text-[11px] font-black text-amber-200 flex items-center gap-1">
              <Star className="w-3.5 h-3.5 fill-amber-300 text-amber-300" /> Điểm Thành Tích
            </div>
            <div className="text-lg font-black text-white font-mono-code">{effectiveStars.toLocaleString('en-US')} ⭐</div>
            <div className="text-[10px] text-emerald-300 font-bold">Lý thuyết: Mở 100%</div>
          </div>
        </div>
      </section>

      <DailyHomeworkReminderBanner compact />

      {/* 2. TẦNG 1: NỀN TẢNG CỐT LÕI THCS (MỞ FULL 100% LÝ THUYẾT ANH–TRUNG) */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-sm sm:text-base font-black text-cyan-200 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-cyan-300" />
            <span>1. Nền Tảng Cốt Lõi THCS — Mở Toàn Bộ Lý Thuyết (A0–C2 &amp; HSK 1–9)</span>
          </h2>
        </div>

        <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            {
              id: 'm_en_theory',
              icon: '📖',
              title: 'Full Lý Thuyết Tiếng Anh',
              sub: '16/16 chuyên đề: 12 Thì, Bị Động, Câu Điều Kiện, Mệnh Đề Quan Hệ & Lỗi hay sai',
              badge: 'Mở 100%',
              onClick: () => onNavigateTab?.('english_theory')
            },
            {
              id: 'm_zh_theory',
              icon: '🏮',
              title: 'Full Lý Thuyết Tiếng Trung',
              sub: '16/16 chuyên đề: 的·地·得, Động thái 了·着·过, 7 Bổ ngữ, Câu 把/被 & Lượng từ',
              badge: 'Mở 100%',
              onClick: () => onNavigateTab?.('chinese_theory')
            },
            {
              id: 'm_phonetics',
              icon: '🗣️',
              title: '44 Âm IPA & Pinyin Chuẩn',
              sub: 'Quy tắc đuôi -s/-es, -ed, trọng âm thi vào 10 & biến điệu Pinyin',
              badge: 'Ngữ âm gốc',
              onClick: () => {
                try { sessionStorage.setItem('kids_phonetics_target_tab', 'en'); } catch {}
                onNavigateTab?.('phonetics');
              }
            },
            {
              id: 'm_vocab',
              icon: '📚',
              title: 'Từ Vựng L2–L4 & HSK 1–3',
              sub: 'Hệ thống hóa 1.500 từ Anh & 11.000 từ HSK 3.0 kèm ví dụ đặt câu',
              badge: 'A2–B1',
              onClick: () => onNavigateTab?.('flashcards')
            }
          ].map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={c.onClick}
              className="stage2-campus-card p-4 text-left flex flex-col justify-between gap-2.5 min-h-[136px] cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-2xl">{c.icon}</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-[10px] font-black text-emerald-200">
                  {c.badge}
                </span>
              </div>
              <div className="space-y-1">
                <div className="text-sm font-black text-white">{c.title}</div>
                <div className="text-[11.5px] text-slate-300 leading-snug">{c.sub}</div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 3. TẦNG 2: CHUYÊN MÔN THCS — ÔN THI VÀO 10, KET/PET, TẬP VIẾT & CHỮA LỖI */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-sm sm:text-base font-black text-emerald-200">
            🎯 2. Chuyên Môn Riêng Lớp 6 → Lớp 9 (Ôn Thi Vào 10 · KET/PET · 214 Bộ Thủ)
          </h2>
        </div>

        <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            {
              id: 'm_exams',
              icon: '🏛️',
              title: 'Luyện Đề Vào 10 & KET/PET',
              sub: 'Kho đề Cambridge HSG + Ngữ pháp trọng tâm có chấm điểm & giải thích chi tiết',
              badge: 'Trọng tâm',
              onClick: () => onNavigateTab?.('english_exams')
            },
            {
              id: 'm_writing',
              icon: '✍️',
              title: 'Tập Viết & 214 Bộ Thủ',
              sub: 'Viết từng nét trên ô Mễ Tự Cách 米, chiết tự bộ thủ giúp nhớ chữ Hán lâu',
              badge: 'Hoa Ngữ',
              onClick: () => onNavigateTab?.('chinese_writing')
            },
            {
              id: 'm_clinic',
              icon: '🩺',
              title: 'Phòng Chữa Lỗi Sai 6 Tầng',
              sub: 'Phân tích tận gốc lỗi sai đáp án & lỗi phát âm để không bao giờ sai lại',
              badge: 'AI Chữa Lỗi',
              onClick: () => openGlobalMistakeNotebook({ tab: 'overview', source: 'all' })
            },
            {
              id: 'm_arena',
              icon: '🧠',
              title: 'Đấu Trường 300 Ải & Bạn Bè',
              sub: 'Luyện phản xạ 2.000+ bài tập đa dạng & thi đua 2–6 máy cùng bạn học',
              badge: '300 Ải',
              onClick: () => onNavigateTab?.('super_arena')
            }
          ].map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={c.onClick}
              className="stage2-campus-card p-4 text-left flex flex-col justify-between gap-2.5 min-h-[136px] cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-2xl">{c.icon}</span>
                <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-400/50 text-[10px] font-black text-cyan-200">
                  {c.badge}
                </span>
              </div>
              <div className="space-y-1">
                <div className="text-sm font-black text-white flex items-center justify-between gap-1">
                  <span className="truncate">{c.title}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
                </div>
                <div className="text-[11.5px] text-slate-300 leading-snug">{c.sub}</div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 4. TIỆN ÍCH BỔ TRỢ GỌN SẠCH + BIỂU ĐỒ TĂNG TRƯỞNG CÁ NHÂN */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
        <div className="lg:col-span-5 stage2-campus-card p-4 space-y-2.5">
          <div className="text-xs font-black text-cyan-200 uppercase tracking-wide">⚡ Lối Tắt Học Nhanh THCS</div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <button type="button" onClick={() => onNavigateTab?.('daily_scenarios')} className="p-2.5 rounded-xl bg-slate-950/75 border border-white/10 hover:border-cyan-400/50 text-left font-bold text-white cursor-pointer">
              🎭 Tình Huống Giao Tiếp
            </button>
            <button type="button" onClick={() => onNavigateTab?.('video_academy')} className="p-2.5 rounded-xl bg-slate-950/75 border border-white/10 hover:border-cyan-400/50 text-left font-bold text-white cursor-pointer">
              🎬 100 Video Bài Giảng
            </button>
            <button type="button" onClick={() => onNavigateTab?.('chinese_dict')} className="p-2.5 rounded-xl bg-slate-950/75 border border-white/10 hover:border-cyan-400/50 text-left font-bold text-white cursor-pointer">
              🀄 Từ Điển HSK 3.0
            </button>
            <button type="button" onClick={() => onNavigateTab?.('co_study')} className="p-2.5 rounded-xl bg-slate-950/75 border border-white/10 hover:border-cyan-400/50 text-left font-bold text-white cursor-pointer flex items-center gap-1">
              <Users className="w-3.5 h-3.5 text-cyan-300" /> Học Nhóm 2–6 Máy
            </button>
          </div>
          <button
            type="button"
            onClick={() => openGlobalMistakeNotebook({ tab: 'overview', source: 'all' })}
            className="w-full py-2.5 px-3 rounded-xl bg-emerald-500/20 border border-emerald-400/50 text-emerald-100 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Stethoscope className="w-3.5 h-3.5" />
            <span>Mở Sổ Chữa Lỗi &amp; Luyện Phát Âm Cá Nhân</span>
          </button>
        </div>
        <div className="lg:col-span-7">
          <SystemGrowthChartsPanel
            variant="learner"
            compact
            stats={{
              xp: rankInfo?.xp || 0,
              stars: effectiveStars,
              streak: effectiveStreak,
              enWords: masteredEnCount,
              zhWords: masteredZhCount
            }}
          />
        </div>
      </div>
    </div>
  );
}
