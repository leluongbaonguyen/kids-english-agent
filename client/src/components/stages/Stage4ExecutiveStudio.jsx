import {
  Briefcase,
  Clock,
  Globe,
  Award,
  Timer,
  Search,
  Bot,
  ArrowRight,
  Stethoscope,
  Video,
  StickyNote
} from 'lucide-react';
import { openStudyClockStudio } from '../../services/studyTimerService.js';
import { openGlobalMistakeNotebook } from '../../services/mistakeNotebookService.js';
import { openAiCopilot } from '../../services/aiCoachHub.js';
import { openGlobalZoomClassroom } from '../../services/zoomClassroomService.js';
import { openQuickNoteAppShortcut } from '../QuickNoteAppShortcut.jsx';

/**
 * PHÂN HỆ 4 ĐỘC LẬP: STUDIO THỰC CHIẾN — ĐI LÀM · THI BẰNG · DU HỌC · GIAO TIẾP HẰNG NGÀY (18+)
 *
 * Thiết kế riêng hoàn toàn (Executive Obsidian & Champagne-Gold tối giản, hiệu suất cao):
 *  - ZERO game trẻ em, ZERO poster hoạt hình, ZERO hiệu ứng nhiễu
 *  - Hiển thị rõ thời lượng từng phiên học (5p · 10p · 15p · 25p) phù hợp người bận rộn đi làm
 *  - Tầng 1 (Nền tảng thực chiến — Mở Full 100% Lý Thuyết): 97 Nối–Bỏ từ, Full Lý thuyết Công sở/Kính ngữ, Từ điển
 *  - Tầng 2 (3 Chuyên khu thực chiến):
 *      1. Giao Tiếp Đời Sống & Công Sở (1.000 Tình huống SQLite + Dịch Video họp/bài giảng AI)
 *      2. Thi Lấy Bằng Cấp Tốc (IELTS · TOEIC · VSTEP · HSK 1–9 + Cẩm nang quy đổi)
 *      3. Du Học & Phỏng Vấn Học Bổng CSC
 */
export default function Stage4ExecutiveStudio({
  learnerName = 'Học viên',
  effectiveStreak = 0,
  enPct = 0,
  zhPct = 0,
  masteredEnCount = 0,
  masteredZhCount = 0,
  onNavigateTab,
  onOpenLongman
}) {
  return (
    <div data-independent-stage-ui="stage_4_pro_abroad" className="w-full space-y-4 animate-fadeIn">
      {/* 1. EXECUTIVE BRIEFING & MICRO-SESSION LAUNCHER */}
      <section className="stage4-executive-shell p-4 sm:p-5 shadow-2xl space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/60 text-[10.5px] font-black text-amber-200 inline-flex items-center gap-1">
                <Briefcase className="w-3.5 h-3.5" />
                <span>PHÂN HỆ 4 · ĐI LÀM · THI BẰNG · DU HỌC · GIAO TIẾP (18+ STUDIO)</span>
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-teal-500/20 border border-teal-400/55 text-[10.5px] font-black text-teal-200">
                ✅ FULL 100% LÝ THUYẾT · KHÔNG GIAN TỐI GIẢN KHÔNG NHIỄU
              </span>
            </div>
            <h1 className="text-lg sm:text-2xl font-black text-white leading-tight">
              Studio Thực Chiến Song Ngữ — {learnerName}
            </h1>
            <p className="text-xs text-slate-300 max-w-3xl">
              Tối ưu từng phút rảnh cho người đi làm, ứng viên thi chứng chỉ &amp; chuẩn bị du học: giao tiếp thực tế 1.000 tình huống, 97 mẫu nối âm bản xứ, thi lấy bằng IELTS/TOEIC/VSTEP/HSK 1–9 và phỏng vấn du học CSC.
            </p>
          </div>

          {/* 1-Click Micro-Session Time Presets for Busy Adults */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onNavigateTab?.('daily_scenarios')}
              className="px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer shadow"
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Phiên 10p: Giao Tiếp</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab?.('english_exams')}
              className="px-3.5 py-2.5 rounded-xl bg-teal-500/20 border border-teal-400/55 text-teal-100 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Award className="w-3.5 h-3.5 text-teal-300" />
              <span>Phiên 25p: Thi Bằng</span>
            </button>
            <button
              type="button"
              onClick={() => openStudyClockStudio({ tab: 'clock' })}
              className="px-3 py-2.5 rounded-xl bg-slate-900 border border-amber-300/35 text-amber-100 text-xs font-black inline-flex items-center gap-1 cursor-pointer"
            >
              <Timer className="w-3.5 h-3.5 text-amber-300" />
              <span>Focus Timer</span>
            </button>
          </div>
        </div>

        {/* Clean Executive Status Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-white/10 text-xs">
          <div className="flex flex-wrap items-center gap-3 font-bold text-slate-200">
            <span>🇬🇧 Anh Ngữ: <strong className="text-amber-300 font-mono-code">{masteredEnCount} từ ({enPct}%)</strong></span>
            <span>🇨🇳 Hoa Ngữ: <strong className="text-teal-300 font-mono-code">{masteredZhCount} từ ({zhPct}%)</strong></span>
            <span>🔥 Duy trì: <strong className="text-white font-mono-code">{effectiveStreak} ngày</strong></span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {onOpenLongman && (
              <button type="button" onClick={onOpenLongman} className="px-2.5 py-1 rounded-lg bg-slate-900 border border-white/15 text-slate-200 hover:text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer">
                <Search className="w-3 h-3 text-amber-300" /> Tra Longman
              </button>
            )}
            <button type="button" onClick={() => openQuickNoteAppShortcut()} className="px-2.5 py-1 rounded-lg bg-slate-900 border border-white/15 text-slate-200 hover:text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer">
              <StickyNote className="w-3 h-3 text-teal-300" /> Note nhanh
            </button>
            <button type="button" onClick={() => openGlobalZoomClassroom()} className="px-2.5 py-1 rounded-lg bg-slate-900 border border-white/15 text-slate-200 hover:text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer">
              <Video className="w-3 h-3 text-cyan-300" /> Lớp Zoom
            </button>
          </div>
        </div>
      </section>

      {/* 2. TẦNG 1: NỀN TẢNG THỰC CHIẾN CỐT LÕI (MỞ FULL 100% LÝ THUYẾT) */}
      <section className="space-y-2">
        <div className="flex items-center justify-between px-0.5">
          <h2 className="text-xs sm:text-sm font-black text-amber-200 uppercase tracking-wide">
            1. Nền Tảng Thực Chiến &amp; Lý Thuyết Đầy Đủ (Mở 100%)
          </h2>
          <span className="text-[11px] text-slate-400 font-bold hidden sm:inline">Học ngắn — áp dụng ngay vào công việc &amp; giao tiếp</span>
        </div>

        <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            {
              id: 'p_conn',
              icon: '🗣️',
              time: '10p',
              title: '97 Mẫu Nối Từ – Nuốt Âm – Bỏ Từ',
              sub: 'Nghe kịp đồng nghiệp nước ngoài & nói tự nhiên không còn bị cứng kiểu sách vở',
              onClick: () => {
                try { sessionStorage.setItem('kids_phonetics_target_tab', 'connected'); } catch {}
                onNavigateTab?.('phonetics');
              }
            },
            {
              id: 'p_en_th',
              icon: '📖',
              title: 'Full Lý Thuyết Anh & Công Sở AI',
              time: '10p',
              sub: 'Mở 16/16 chuyên đề: Ngữ pháp chuẩn A0–C2, Email/Họp công sở 2026 & sửa 12 lỗi Việt',
              onClick: () => onNavigateTab?.('english_theory')
            },
            {
              id: 'p_zh_th',
              icon: '🏮',
              title: 'Full Lý Thuyết Hoa Ngữ & Kính Ngữ',
              time: '10p',
              sub: 'Mở 16/16 chuyên đề: Kính ngữ thương mại (敬语), HSK 1–9, 24 cặp Hán–Việt giả bạn',
              onClick: () => onNavigateTab?.('chinese_theory')
            },
            {
              id: 'p_dict',
              icon: '🀄',
              title: 'Từ Điển Chuyên Ngành & 11k Từ HSK',
              time: '5p',
              sub: 'Tra nhanh từ Anh–Trung, phát âm chuẩn Bắc Kinh & ví dụ bối cảnh thực tế',
              onClick: () => onNavigateTab?.('chinese_dict')
            }
          ].map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={c.onClick}
              className="stage4-executive-card p-4 text-left flex flex-col justify-between gap-2.5 min-h-[128px] cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xl">{c.icon}</span>
                <span className="px-2 py-0.5 rounded-md bg-amber-400/15 border border-amber-300/40 text-[10px] font-black text-amber-200 inline-flex items-center gap-0.5">
                  <Clock className="w-2.5 h-2.5" /> {c.time}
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

      {/* 3. TẦNG 2: 4 PHÂN KHU MỤC TIÊU (GIAO TIẾP · THI BẰNG · DU HỌC · CÔNG VIỆC) */}
      <section className="space-y-2">
        <div className="flex items-center justify-between px-0.5">
          <h2 className="text-xs sm:text-sm font-black text-teal-200 uppercase tracking-wide flex items-center gap-1.5">
            <Globe className="w-4 h-4 text-teal-300" />
            <span>2. Chuyên Khu Thực Chiến: Giao Tiếp · Chứng Chỉ · Du Học · Dịch Video</span>
          </h2>
        </div>

        <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            {
              id: 'p_scen',
              icon: '🎭',
              tag: 'Giao tiếp hằng ngày',
              time: '12p',
              title: '1.000 Tình Huống Đời Sống & Công Sở',
              sub: 'Sân bay, khách sạn, đàm phán đối tác, bệnh viện, nhà hàng — luyện đối thoại 2 chiều',
              onClick: () => onNavigateTab?.('daily_scenarios')
            },
            {
              id: 'p_exams',
              icon: '🏆',
              tag: 'Thi lấy bằng',
              time: '25p',
              title: 'Luyện Bằng IELTS · TOEIC · VSTEP',
              sub: '2.000+ bộ đề sát kỳ thi thật, bấm giờ chuẩn, chấm điểm & xuất đề Word ôn offline',
              onClick: () => onNavigateTab?.('english_exams')
            },
            {
              id: 'p_abroad',
              icon: '✈️',
              tag: 'Du học & CSC',
              time: '15p',
              title: 'Luyện Thi HSK 1–9 & Du Học Trung Quốc',
              sub: 'Phòng thi CBT HSK 1–9, bộ phỏng vấn học bổng CSC & Cẩm nang quy đổi bằng',
              onClick: () => {
                try { sessionStorage.setItem('kids_zh_target_section', 'study_abroad_prep'); } catch {}
                onNavigateTab?.('chinese_dict');
              }
            },
            {
              id: 'p_video',
              icon: '🎬',
              tag: 'Công việc AI',
              time: '15p',
              title: 'Dịch Video Chuyên Ngành & Shadowing',
              sub: 'Tách phụ đề song ngữ từ video hội thảo/YouTube/MP4 bằng Whisper AI & lưu tài liệu',
              onClick: () => onNavigateTab?.('video_composer')
            }
          ].map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={c.onClick}
              className="stage4-executive-card p-4 text-left flex flex-col justify-between gap-2.5 min-h-[136px] cursor-pointer"
            >
              <div className="flex items-center justify-between gap-1.5">
                <span className="text-xl">{c.icon}</span>
                <div className="flex items-center gap-1">
                  <span className="px-2 py-0.5 rounded-md bg-teal-500/20 border border-teal-400/45 text-[9.5px] font-black text-teal-200">
                    {c.tag}
                  </span>
                  <span className="px-1.5 py-0.5 rounded-md bg-white/10 text-[9.5px] font-bold text-amber-200">
                    {c.time}
                  </span>
                </div>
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

      {/* 4. THANH CÔNG CỤ HIỆU SUẤT CAO (4 NÚT CHẴN) */}
      <section data-even-grid="true" className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        <button
          type="button"
          onClick={() => openGlobalMistakeNotebook({ tab: 'overview', source: 'all' })}
          className="stage4-executive-card p-3 text-left flex items-center gap-2.5 cursor-pointer"
        >
          <Stethoscope className="w-5 h-5 text-rose-300 shrink-0" />
          <div className="min-w-0">
            <div className="text-xs font-black text-white truncate">Sửa Lỗi Phát Âm AI</div>
            <div className="text-[10.5px] text-slate-400 truncate">Chấm khẩu hình &amp; 6 tầng</div>
          </div>
        </button>
        <button
          type="button"
          onClick={() => onNavigateTab?.('exam_guide')}
          className="stage4-executive-card p-3 text-left flex items-center gap-2.5 cursor-pointer"
        >
          <Award className="w-5 h-5 text-amber-300 shrink-0" />
          <div className="min-w-0">
            <div className="text-xs font-black text-white truncate">Cẩm Nang Đề Thi</div>
            <div className="text-[10.5px] text-slate-400 truncate">Quy đổi HSK·IELTS·TOEIC</div>
          </div>
        </button>
        <button
          type="button"
          onClick={() => onNavigateTab?.('video_academy')}
          className="stage4-executive-card p-3 text-left flex items-center gap-2.5 cursor-pointer"
        >
          <Video className="w-5 h-5 text-teal-300 shrink-0" />
          <div className="min-w-0">
            <div className="text-xs font-black text-white truncate">100 Video Bài Giảng</div>
            <div className="text-[10.5px] text-slate-400 truncate">Nghe chủ động rảnh tay</div>
          </div>
        </button>
        <button
          type="button"
          onClick={() => openAiCopilot({ view: 'chat' })}
          className="stage4-executive-card p-3 text-left flex items-center gap-2.5 cursor-pointer"
        >
          <Bot className="w-5 h-5 text-cyan-300 shrink-0" />
          <div className="min-w-0">
            <div className="text-xs font-black text-white truncate">Trợ Lý AI Song Ngữ</div>
            <div className="text-[10.5px] text-slate-400 truncate">Viết email &amp; dịch nhanh</div>
          </div>
        </button>
      </section>
    </div>
  );
}
