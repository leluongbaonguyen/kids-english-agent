import {
  GraduationCap,
  BookOpen,
  Award,
  Timer,
  Search,
  Stethoscope,
  ArrowRight,
  Bot,
  FileText,
  Users
} from 'lucide-react';
import { DailyHomeworkReminderBanner } from '../DailyHomeworkStudioModal.jsx';
import SystemGrowthChartsPanel from '../SystemGrowthChartsPanel.jsx';
import { openStudyClockStudio } from '../../services/studyTimerService.js';
import { openGlobalMistakeNotebook } from '../../services/mistakeNotebookService.js';
import { openAiCopilot } from '../../services/aiCoachHub.js';

/**
 * PHÂN HỆ 3 ĐỘC LẬP: GIẢNG ĐƯỜNG HỌC THUẬT & KHẢO THÍ (LỚP 10 → ĐẠI HỌC)
 *
 * Thiết kế riêng hoàn toàn (Indigo-Gold Học Thuật, bố cục 2 cột Nghiên cứu & Khảo thí):
 *  - Loại bỏ hoàn toàn game trẻ em, poster mầm non, hiệu ứng thiếu nhi gây mất tập trung
 *  - Cột Trái (8 cột):
 *      1) Tầng Nền Tảng Học Thuật — Mở Full 100% Lý Thuyết Anh A0–C2 & Trung HSK 1–9 + 97 Nối âm
 *      2) Trung Tâm Khảo Thí: IELTS 6.5–8.5+, TOEIC 750–990, VSTEP B1–C1, THPT/HSG & CBT HSK 1–9
 *  - Cột Phải (4 cột):
 *      Bàn Nghiên Cứu & Chữa Lỗi Chuyên Sâu (Sổ lỗi 6 tầng, Dịch Video AI, Cẩm nang đề, Biểu đồ)
 */
export default function Stage3AcademicHall({
  learnerName = 'Sinh viên',
  effectiveStars = 0,
  effectiveStreak = 0,
  enPct = 0,
  zhPct = 0,
  masteredEnCount = 0,
  masteredZhCount = 0,
  liveSnap,
  rankInfo,
  onNavigateTab,
  onOpenLongman
}) {
  return (
    <div data-independent-stage-ui="stage_3_hs_uni" className="w-full space-y-4 animate-fadeIn">
      {/* 1. ACADEMIC EXAM HALL HEADER */}
      <section className="stage3-academic-shell p-4 sm:p-5 shadow-2xl space-y-3.5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/25 border border-indigo-300/65 text-[10.5px] font-black text-indigo-100 inline-flex items-center gap-1">
                <GraduationCap className="w-3.5 h-3.5 text-amber-300" />
                <span>PHÂN HỆ 3 · GIẢNG ĐƯỜNG HỌC THUẬT &amp; KHẢO THÍ (LỚP 10 → ĐẠI HỌC)</span>
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/55 text-[10.5px] font-black text-emerald-200">
                ✅ FULL 100% LÝ THUYẾT HỌC THUẬT A0–C2 &amp; HSK 1–9
              </span>
            </div>
            <h1 className="text-lg sm:text-2xl font-black text-white leading-tight">
              Không Gian Luyện Thi &amp; Nghiên Cứu Học Thuật — {learnerName}
            </h1>
            <p className="text-xs text-indigo-100/80 max-w-3xl">
              Tập trung cao độ cho học sinh THPT &amp; Sinh viên Đại học: luyện đề chuẩn IELTS · TOEIC · VSTEP · THPT/HSG · HSK 1–9 CTI 3.0, ngữ pháp nâng cao C1–C2, nối âm bản xứ và dịch bài giảng AI.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => openStudyClockStudio({ tab: 'clock' })}
              className="px-3.5 py-2 rounded-xl bg-indigo-500/25 border border-indigo-300/55 text-indigo-100 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Timer className="w-3.5 h-3.5 text-amber-300" />
              <span>Pomodoro Thi Cử</span>
            </button>
            {onOpenLongman && (
              <button
                type="button"
                onClick={onOpenLongman}
                className="px-3.5 py-2 rounded-xl bg-slate-900 border border-amber-300/45 text-amber-200 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Search className="w-3.5 h-3.5" />
                <span>Từ Điển Longman</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => openAiCopilot({ view: 'chat' })}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-amber-500 text-slate-950 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer shadow"
            >
              <Bot className="w-3.5 h-3.5" />
              <span>Gia Sư Học Thuật AI</span>
            </button>
          </div>
        </div>

        {/* Academic KPI Strip */}
        <div data-even-grid="true" className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          <div className="px-3 py-2 rounded-xl bg-slate-950/75 border border-indigo-400/25 flex items-center justify-between">
            <span className="text-indigo-200 font-bold">🇬🇧 Học thuật EN</span>
            <span className="font-mono-code font-black text-white">{masteredEnCount} từ ({enPct}%)</span>
          </div>
          <div className="px-3 py-2 rounded-xl bg-slate-950/75 border border-amber-400/25 flex items-center justify-between">
            <span className="text-amber-200 font-bold">🇨🇳 HSK 3.0</span>
            <span className="font-mono-code font-black text-white">{masteredZhCount} từ ({zhPct}%)</span>
          </div>
          <div className="px-3 py-2 rounded-xl bg-slate-950/75 border border-emerald-400/25 flex items-center justify-between">
            <span className="text-emerald-200 font-bold">🏛️ Đề HSK đạt</span>
            <span className="font-mono-code font-black text-white">{liveSnap?.hskExamsPassed || 0} đề</span>
          </div>
          <div className="px-3 py-2 rounded-xl bg-slate-950/75 border border-violet-400/25 flex items-center justify-between">
            <span className="text-violet-200 font-bold">🔥 Kỷ luật học</span>
            <span className="font-mono-code font-black text-white">{effectiveStreak} ngày</span>
          </div>
        </div>
      </section>

      <DailyHomeworkReminderBanner compact />

      {/* 2. BỐ CỤC 2 CỘT HỌC THUẬT (TRÁI 8 CỘT: NỀN TẢNG + KHẢO THÍ | PHẢI 4 CỘT: NGHIÊN CỨU) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* LEFT 8 COLS */}
        <div className="xl:col-span-8 space-y-4">
          {/* Layer A: Full Theory & Academic Foundation */}
          <section className="space-y-2">
            <h2 className="text-xs sm:text-sm font-black text-amber-200 uppercase tracking-wide flex items-center gap-1.5 px-0.5">
              <BookOpen className="w-4 h-4 text-amber-300" />
              <span>1. Nền Tảng Học Thuật Bắt Buộc (Mở Full 100% Lý Thuyết)</span>
            </h2>
            <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {[
                {
                  id: 'u_en_th',
                  icon: '📖',
                  title: 'Full Lý Thuyết Tiếng Anh (A0 → C2)',
                  sub: '14 Đảo ngữ, Giả định, Nominalization, Paraphrase Writing Band 8.5+ & sửa 12 lỗi Việt',
                  badge: 'Mở 16/16',
                  onClick: () => onNavigateTab?.('english_theory')
                },
                {
                  id: 'u_zh_th',
                  icon: '🏮',
                  title: 'Full Lý Thuyết Tiếng Trung (HSK 1 → 9)',
                  sub: '8 Loại Câu Phức, Hư Từ, 4 Dạng Câu Bệnh (病句), Cú Pháp Luận Văn & Hán–Việt Giả Bạn',
                  badge: 'Mở 16/16',
                  onClick: () => onNavigateTab?.('chinese_theory')
                },
                {
                  id: 'u_conn',
                  icon: '🎙️',
                  title: '44 IPA & 97 Quy Tắc Nối Từ – Bỏ Từ',
                  sub: 'Bắt trọn âm nối/nuốt âm trong bài thi Nghe IELTS/TOEIC tốc độ bản xứ',
                  badge: 'Nghe–Nói',
                  onClick: () => {
                    try { sessionStorage.setItem('kids_phonetics_target_tab', 'connected'); } catch {}
                    onNavigateTab?.('phonetics');
                  }
                },
                {
                  id: 'u_vocab',
                  icon: '📚',
                  title: 'Từ Vựng Học Thuật L4–L6 & 11.000 Từ HSK',
                  sub: 'Collocations học thuật, gốc từ Latin–Hy Lạp & từ vựng HSK 3.0 Bậc 3–9',
                  badge: 'B2–C2',
                  onClick: () => onNavigateTab?.('flashcards')
                }
              ].map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={c.onClick}
                  className="stage3-academic-card p-3.5 text-left flex flex-col justify-between gap-2 min-h-[112px] cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xl">{c.icon}</span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/45 text-[10px] font-black text-emerald-200">
                      {c.badge}
                    </span>
                  </div>
                  <div>
                    <div className="text-xs sm:text-sm font-black text-white">{c.title}</div>
                    <div className="text-[11px] text-slate-300 mt-0.5 leading-snug">{c.sub}</div>
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* Layer B: High-Stakes Exam Center */}
          <section className="space-y-2">
            <h2 className="text-xs sm:text-sm font-black text-indigo-200 uppercase tracking-wide flex items-center gap-1.5 px-0.5">
              <Award className="w-4 h-4 text-indigo-300" />
              <span>2. Trung Tâm Khảo Thí &amp; Nghiên Cứu Chuyên Sâu (Lớp 10 → Đại Học)</span>
            </h2>
            <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {[
                {
                  id: 'u_exams',
                  icon: '🏛️',
                  title: '2.000+ Đề IELTS · TOEIC · VSTEP · HSG',
                  sub: 'Phòng thi chuẩn giờ thực, chữa lỗi 6 tầng & xuất file Word (.docx) đầy đủ đáp án',
                  badge: 'Chủ lực',
                  onClick: () => onNavigateTab?.('english_exams')
                },
                {
                  id: 'u_hsk_cbt',
                  icon: '🀄',
                  title: 'Phòng Thi CBT HSK 1–9 (CTI 3.0)',
                  sub: '100+ bộ đề chuẩn CTI 3.0, nghe theo phần, ẩn/hiện Pinyin & học bổng du học CSC',
                  badge: 'HSK 1–9',
                  onClick: () => {
                    try { sessionStorage.setItem('kids_zh_target_section', 'exams'); } catch {}
                    onNavigateTab?.('chinese_dict');
                  }
                },
                {
                  id: 'u_guide',
                  icon: '📘',
                  title: 'Cẩm Nang Cấu Trúc & Quy Tắc Đề Thi',
                  sub: 'Thang điểm Band 0–9, 7-Part TOEIC, VSTEP B1–C1 & mẹo né bẫy kinh điển',
                  badge: 'Chiến thuật',
                  onClick: () => onNavigateTab?.('exam_guide')
                },
                {
                  id: 'u_vid_ai',
                  icon: '✍️',
                  title: 'Dịch Thuật Video Bài Giảng AI (Whisper)',
                  sub: 'Chuyển bài giảng đại học / YouTube thành phụ đề song ngữ, thẻ từ & file Word',
                  badge: 'AI Studio',
                  onClick: () => onNavigateTab?.('video_composer')
                }
              ].map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={c.onClick}
                  className="stage3-academic-card p-3.5 text-left flex flex-col justify-between gap-2 min-h-[112px] cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xl">{c.icon}</span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/50 text-[10px] font-black text-amber-200">
                      {c.badge}
                    </span>
                  </div>
                  <div>
                    <div className="text-xs sm:text-sm font-black text-white flex items-center justify-between gap-1">
                      <span className="truncate">{c.title}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                    </div>
                    <div className="text-[11px] text-slate-300 mt-0.5 leading-snug">{c.sub}</div>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* RIGHT 4 COLS: RESEARCH TOOLS & GROWTH ANALYTICS */}
        <aside className="xl:col-span-4 space-y-3">
          <div className="stage3-academic-card p-4 space-y-2.5">
            <div className="text-xs font-black text-amber-200 uppercase tracking-wide flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5" />
              <span>Bàn Công Cụ Nghiên Cứu &amp; Chữa Lỗi</span>
            </div>
            <div className="space-y-2 text-xs">
              <button
                type="button"
                onClick={() => openGlobalMistakeNotebook({ tab: 'overview', source: 'all' })}
                className="w-full p-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/45 text-left flex items-center justify-between gap-2 cursor-pointer"
              >
                <span className="font-black text-rose-100 flex items-center gap-1.5">
                  <Stethoscope className="w-4 h-4 text-rose-300" /> Chữa Lỗi Sai 6 Tầng &amp; Phát Âm AI
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-rose-300" />
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab?.('chinese_writing')}
                className="w-full p-2.5 rounded-xl bg-slate-950/75 hover:bg-indigo-950/80 border border-white/10 text-left flex items-center justify-between gap-2 cursor-pointer font-bold text-white"
              >
                <span>✍️ Tập Viết Hán Tự &amp; 214 Bộ Thủ</span>
                <ArrowRight className="w-3.5 h-3.5 text-indigo-300" />
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab?.('daily_scenarios')}
                className="w-full p-2.5 rounded-xl bg-slate-950/75 hover:bg-indigo-950/80 border border-white/10 text-left flex items-center justify-between gap-2 cursor-pointer font-bold text-white"
              >
                <span>🎭 1.000 Tình Huống Học Thuật &amp; Đời Sống</span>
                <ArrowRight className="w-3.5 h-3.5 text-indigo-300" />
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab?.('video_academy')}
                className="w-full p-2.5 rounded-xl bg-slate-950/75 hover:bg-indigo-950/80 border border-white/10 text-left flex items-center justify-between gap-2 cursor-pointer font-bold text-white"
              >
                <span>🎬 100 Video Bài Giảng Chuyên Sâu HD</span>
                <ArrowRight className="w-3.5 h-3.5 text-indigo-300" />
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab?.('co_study')}
                className="w-full p-2.5 rounded-xl bg-slate-950/75 hover:bg-indigo-950/80 border border-white/10 text-left flex items-center justify-between gap-2 cursor-pointer font-bold text-white"
              >
                <span className="inline-flex items-center gap-1.5"><Users className="w-3.5 h-3.5 text-cyan-300" /> Phòng Ôn Nhóm 2–6 Máy</span>
                <ArrowRight className="w-3.5 h-3.5 text-indigo-300" />
              </button>
            </div>
          </div>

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
        </aside>
      </div>
    </div>
  );
}
