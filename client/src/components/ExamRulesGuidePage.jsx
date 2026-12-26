import { useState, useMemo, memo } from 'react';
import {
  Search,
  ChevronDown,
  ChevronRight,
  Printer,
  ArrowRight,
  Clock,
  Headphones,
  ShieldCheck,
  Sparkles,
  BookOpen,
  Award,
  AlertTriangle,
  CheckCircle2,
  SlidersHorizontal
} from 'lucide-react';
import {
  EXAM_GUIDE_TABS,
  BEGINNER_WALKTHROUGH_STEPS,
  SCORE_CONVERSION_MATRIX,
  HSK_LEVEL_GUIDE_DETAILED,
  IELTS_GUIDE_SECTIONS,
  TOEIC_PARTS_7,
  VSTEP_SECTIONS_GUIDE,
  SYSTEM_RULES_REFERENCE,
  EXAM_GUIDE_FAQS
} from '../constants/examRulesGuideData.js';
import { EXAM_DIFFICULTY_TIERS } from '../services/examDifficultyLadder.js';
import { CoVietCornerFrame, CoVietMeanderStrip, CoVietRedSeal } from './CoVietExamDecor.jsx';

function convertPctToAllScales(pct = 72) {
  const p = Math.max(0, Math.min(100, Number(pct) || 0));
  const ieltsBand = (Math.round((p / 100) * 18) / 2).toFixed(1);
  const toeicScore = Math.max(10, Math.min(990, Math.round((p * 9.8 + 10) / 5) * 5));
  const vstepRaw = (Math.round((p / 10) * 2) / 2).toFixed(1);
  const vstepNum = Number(vstepRaw);
  const vstepLevel = vstepNum >= 8.5 ? 'C1 (Bậc 5)' : vstepNum >= 6 ? 'B2 (Bậc 4)' : vstepNum >= 4 ? 'B1 (Bậc 3)' : 'Dưới B1';
  const hskTier =
    p >= 92 ? 'HSK 9 (C2)'
    : p >= 84 ? 'HSK 8 (C1+)'
    : p >= 74 ? 'HSK 6–7 (C1)'
    : p >= 62 ? 'HSK 5 (B2)'
    : p >= 50 ? 'HSK 4 (B1+)'
    : p >= 38 ? 'HSK 3 (B1-)'
    : p >= 24 ? 'HSK 2 (A2)'
    : 'HSK 1 (A1)';
  const cefr =
    p >= 90 ? 'C2'
    : p >= 78 ? 'C1'
    : p >= 60 ? 'B2'
    : p >= 42 ? 'B1'
    : p >= 25 ? 'A2'
    : 'A1';
  return { ieltsBand, toeicScore, vstepRaw, vstepLevel, hskTier, cefr };
}

function normStr(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .trim();
}

function getInitialGuideTab() {
  try {
    const saved = sessionStorage.getItem('kids_exam_guide_initial_tab');
    if (saved && EXAM_GUIDE_TABS.some((t) => t.id === saved)) {
      sessionStorage.removeItem('kids_exam_guide_initial_tab');
      return saved;
    }
  } catch {}
  return 'overview';
}

const ScoreConverterWidget = memo(function ScoreConverterWidget() {
  const [pct, setPct] = useState(70);
  const res = useMemo(() => convertPctToAllScales(pct), [pct]);

  return (
    <div
      data-guide-score-converter="true"
      className="rounded-2xl border-2 border-[#C99B3B]/60 bg-gradient-to-br from-[#1b1224] via-[#13172b] to-[#1a1019] p-4 sm:p-5 space-y-4 shadow-xl"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-[#F5D38A]" />
          <h3 className="text-sm sm:text-base font-black text-white">
            Máy Tính Quy Đổi Điểm &amp; Bậc Năng Lực Tương Đương
          </h3>
        </div>
        <span className="px-2.5 py-0.5 rounded-full bg-[#8B1E24] border border-[#F5D38A]/50 text-[#FFF8E7] text-xs font-mono font-black">
          Mức đạt: {pct}% · CEFR {res.cefr}
        </span>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[11px] font-bold text-amber-200/85">
          <span>Kéo thanh để xem quy đổi tức thì:</span>
          <span className="font-mono">{pct} / 100%</span>
        </div>
        <input
          type="range"
          min="10"
          max="100"
          step="1"
          value={pct}
          onChange={(e) => setPct(Number(e.target.value))}
          aria-label="Kéo tỷ lệ phần trăm đúng để quy đổi điểm"
          className="w-full accent-[#C99B3B] cursor-pointer h-2"
        />
      </div>

      <div data-even-grid="true" className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        <div className="p-3 rounded-xl bg-black/35 border border-rose-400/40 text-center">
          <div className="text-[10px] font-bold uppercase text-rose-200/80">IELTS Band</div>
          <div className="text-xl sm:text-2xl font-black font-mono text-white mt-0.5">{res.ieltsBand}</div>
          <div className="text-[10.5px] text-rose-200 font-semibold">Thang 0.0 – 9.0</div>
        </div>
        <div className="p-3 rounded-xl bg-black/35 border border-sky-400/40 text-center">
          <div className="text-[10px] font-bold uppercase text-sky-200/80">TOEIC ETS</div>
          <div className="text-xl sm:text-2xl font-black font-mono text-white mt-0.5">{res.toeicScore}</div>
          <div className="text-[10.5px] text-sky-200 font-semibold">Thang 10 – 990</div>
        </div>
        <div className="p-3 rounded-xl bg-black/35 border border-emerald-400/40 text-center">
          <div className="text-[10px] font-bold uppercase text-emerald-200/80">VSTEP MOET</div>
          <div className="text-xl sm:text-2xl font-black font-mono text-white mt-0.5">{res.vstepRaw}</div>
          <div className="text-[10.5px] text-emerald-200 font-semibold">{res.vstepLevel}</div>
        </div>
        <div className="p-3 rounded-xl bg-black/35 border border-amber-400/40 text-center">
          <div className="text-[10px] font-bold uppercase text-amber-200/80">CTI HSK 3.0</div>
          <div className="text-lg sm:text-xl font-black font-mono text-[#F5D38A] mt-0.5">{res.hskTier}</div>
          <div className="text-[10.5px] text-amber-200 font-semibold">Tương đương CEFR {res.cefr}</div>
        </div>
      </div>
    </div>
  );
});

export default function ExamRulesGuidePage({ onNavigateTab }) {
  const [activeTab, setActiveTab] = useState(getInitialGuideTab);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedHskLv, setSelectedHskLv] = useState(1);
  const [openFaqIdx, setOpenFaqIdx] = useState(0);

  const qNorm = useMemo(() => normStr(searchQuery), [searchQuery]);

  const openHskSuite = () => {
    try { sessionStorage.setItem('kids_zh_target_section', 'exams'); } catch {}
    onNavigateTab?.('chinese_dict');
  };

  const filteredFaqs = useMemo(() => {
    if (!qNorm) return EXAM_GUIDE_FAQS;
    return EXAM_GUIDE_FAQS.filter((f) => normStr(`${f.q} ${f.a}`).includes(qNorm));
  }, [qNorm]);

  const filteredSystemRules = useMemo(() => {
    if (!qNorm) return SYSTEM_RULES_REFERENCE;
    return SYSTEM_RULES_REFERENCE.filter((r) => normStr(`${r.title} ${r.rule}`).includes(qNorm));
  }, [qNorm]);

  const filteredHskLevels = useMemo(() => {
    if (!qNorm) return HSK_LEVEL_GUIDE_DETAILED;
    return HSK_LEVEL_GUIDE_DETAILED.filter((lv) =>
      normStr(`${lv.code} ${lv.stage} ${lv.vocab} ${lv.tips} ${lv.parts.map((p) => `${p.name} ${p.desc}`).join(' ')}`).includes(qNorm)
    );
  }, [qNorm]);

  const activeHskDetail =
    HSK_LEVEL_GUIDE_DETAILED.find((l) => l.level === selectedHskLv) || HSK_LEVEL_GUIDE_DETAILED[0];

  return (
    <div data-exam-rules-guide-page="true" className="space-y-4 sm:space-y-5 pb-6">
      {/* 1. MUSEUM-GRADE CỔ VIỆT HERO BANNER */}
      <CoVietCornerFrame paperMode={false} className="shadow-2xl">
        <CoVietMeanderStrip tone="gold" />
        <div className="p-4 sm:p-6 bg-gradient-to-br from-[#2d0c14] via-[#1c1328] to-[#0f172a] space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-2 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <CoVietRedSeal text="CẨM NANG KHẢO THÍ" sub="HSK · IELTS · TOEIC · VSTEP" size="lg" />
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/45 text-emerald-200 text-[10.5px] font-black">
                  Giải thích từ số 0 — ai đọc cũng hiểu!
                </span>
              </div>
              <h1
                className="text-xl sm:text-2xl md:text-3xl font-black text-[#FFFDF7] leading-tight"
                style={{ fontFamily: 'var(--font-coviet-serif)' }}
              >
                BỘ QUY TẮC &amp; HƯỚNG DẪN CẤU TRÚC ĐỀ THI TOÀN TẬP
              </h1>
              <p className="text-xs sm:text-sm text-amber-100/90 leading-relaxed">
                Trang tra cứu độc lập giải thích <strong className="text-[#F5D38A]">từng phần thi, từng dạng câu hỏi, cách tính giờ, luật nghe audio theo trọng tâm (phát rồi dừng), luật Pinyin, thang điểm &amp; mẹo tránh bẫy</strong> cho toàn bộ hệ thống HSK 1–9 (CTI 3.0), IELTS, TOEIC (Topic) và VSTEP B1–C1.
              </p>
            </div>

            <div data-even-grid="true" className="grid grid-cols-2 gap-2 w-full lg:w-auto lg:min-w-[260px] shrink-0">
              <button
                type="button"
                data-exam-touch-btn="true"
                onClick={openHskSuite}
                className="px-3.5 py-2.5 rounded-xl bg-[#8B1E24] hover:bg-[#A61C22] border border-[#F5D38A]/70 text-[#FFF8E7] text-xs font-black cursor-pointer inline-flex items-center justify-center gap-1.5 shadow"
              >
                <span>🀄 Phòng Thi HSK</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" />
              </button>
              <button
                type="button"
                data-exam-touch-btn="true"
                onClick={() => onNavigateTab?.('english_exams')}
                className="px-3.5 py-2.5 rounded-xl bg-[#0F294A] hover:bg-[#193b68] border border-sky-400/60 text-white text-xs font-black cursor-pointer inline-flex items-center justify-center gap-1.5 shadow"
              >
                <span>🇬🇧 Đề Tiếng Anh</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" />
              </button>
              <button
                type="button"
                data-exam-touch-btn="true"
                onClick={() => { try { window.print(); } catch {} }}
                className="col-span-2 px-3.5 py-2 rounded-xl bg-black/35 hover:bg-black/55 border border-[#C99B3B]/55 text-[#F5D38A] text-xs font-extrabold cursor-pointer inline-flex items-center justify-center gap-1.5"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>In / Lưu Toàn Bộ Cẩm Nang PDF</span>
              </button>
            </div>
          </div>

          {/* Live Search across entire rulebook */}
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-amber-300/80 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm nhanh: HSK 4, nghe 1 lần, TFNG, YNNG, Pinyin, Word docx, phát theo phần, 语病, 缩写, TOEIC Part 7..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-black/45 border border-[#C99B3B]/50 focus:border-[#F5D38A] focus:outline-none text-xs sm:text-sm text-white placeholder-slate-300/80"
            />
          </div>
        </div>
        <CoVietMeanderStrip tone="gold" />
      </CoVietCornerFrame>

      {/* 2. STRICTLY EVEN 6-TAB NAVIGATION (2×3 mobile / 6×1 desktop — zero odd rows!) */}
      <div data-even-grid="true" className="grid grid-cols-2 lg:grid-cols-6 gap-2">
        {EXAM_GUIDE_TABS.map((tab) => {
          const isCur = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              data-exam-touch-btn="true"
              data-guide-tab={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`p-2.5 sm:p-3 rounded-xl border text-center cursor-pointer transition-colors flex flex-col items-center justify-center gap-1 ${
                isCur
                  ? 'bg-[#8B1E24] text-[#FFF8E7] border-[#F5D38A] shadow-lg'
                  : 'bg-[#141022] text-slate-200 border-white/15 hover:border-[#C99B3B]/70'
              }`}
            >
              <span className="text-lg leading-none">{tab.icon}</span>
              <span className="text-xs font-black leading-tight">{tab.shortLabel}</span>
            </button>
          );
        })}
      </div>

      {/* 3. TAB 1: OVERVIEW (BEGINNER 6-STEP WALKTHROUGH + 4 EXAM FAMILIES + SCORE CONVERTER) */}
      {activeTab === 'overview' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[#594626] bg-[#141022] p-4 sm:p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#F5D38A]" />
              <h2 className="text-sm sm:text-base font-black text-white">
                Lộ Trình 6 Bước Hiểu Trọn Vẹn Phòng Thi (Dành Cho Người Mới Bắt Đầu)
              </h2>
            </div>

            <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {BEGINNER_WALKTHROUGH_STEPS.map((st) => (
                <div key={st.step} className="p-3.5 rounded-xl bg-black/30 border border-white/10 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="w-7 h-7 rounded-lg bg-[#8B1E24] border border-[#F5D38A]/60 text-[#FFF8E7] text-xs font-black font-mono flex items-center justify-center shrink-0">
                      {st.step}
                    </span>
                    <span className="text-base">{st.icon}</span>
                    <h3 className="text-xs sm:text-sm font-black text-[#FFF8E7] leading-snug">{st.title}</h3>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{st.summary}</p>
                </div>
              ))}
            </div>
          </div>

          {/* 4 Exam Families Quick Comparison Cards */}
          <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
            {[
              { id: 'hsk', icon: '🀄', title: 'HSK 1–9 (CTI 3.0)', badge: 'Tiếng Trung', pts: '200 / 300 / IRT 100', time: '40p → 200p', who: 'Du học Trung Quốc, học bổng CSC, công việc Hoa ngữ.' },
              { id: 'ielts', icon: '🏆', title: 'IELTS Quốc Tế', badge: 'Academic & GT', pts: 'Band 0.0 – 9.0', time: '165 phút', who: 'Du học Anh/Úc/Mỹ/Canada, định cư quốc tế, miễn thi.' },
              { id: 'toeic', icon: '💼', title: 'TOEIC 7-Part · Topic', badge: 'ETS Công Sở', pts: '10 – 990 Điểm', time: '120 phút', who: 'Xin việc doanh nghiệp quốc tế, chuẩn đầu ra đại học.' },
              { id: 'vstep', icon: '🇻🇳', title: 'VSTEP B1–C1', badge: 'Bộ GD&ĐT VN', pts: '0.0 – 10.0', time: '172 phút', who: 'Tốt nghiệp ĐH/Thạc sĩ/Tiến sĩ, thi công chức tại VN.' }
            ].map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={() => setActiveTab(card.id)}
                className="p-4 rounded-2xl border border-[#594626] bg-[#161224] hover:border-[#F5D38A] text-left cursor-pointer transition-colors space-y-2 flex flex-col justify-between"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-2xl">{card.icon}</span>
                    <span className="px-2 py-0.5 rounded bg-[#8B1E24]/80 border border-[#F5D38A]/40 text-[#FFF8E7] text-[10px] font-black">
                      {card.badge}
                    </span>
                  </div>
                  <h3 className="text-sm font-black text-white">{card.title}</h3>
                  <div className="text-[11px] font-mono font-bold text-[#F5D38A]">
                    {card.pts} · {card.time}
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{card.who}</p>
                </div>
                <div className="text-xs font-extrabold text-amber-300 flex items-center gap-1 pt-1">
                  <span>Xem cấu trúc chi tiết</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </div>
              </button>
            ))}
          </div>

          <ScoreConverterWidget />

          {/* Cross-System Score Matrix */}
          <div className="rounded-2xl border border-[#594626] bg-[#141022] overflow-hidden">
            <div className="px-4 py-3 bg-[#1E172E] border-b border-[#594626] flex items-center gap-2 text-xs sm:text-sm font-black text-[#FFF8E7]">
              <Award className="h-4 w-4 text-[#F5D38A]" />
              <span>Bảng Quy Đổi Chuẩn Tham Khảo Quốc Tế (CEFR ↔ IELTS ↔ TOEIC ↔ VSTEP ↔ HSK)</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse min-w-[540px]">
                <thead>
                  <tr className="bg-black/40 text-[#F5D38A] border-b border-white/10">
                    <th className="px-3.5 py-2.5 font-black">CEFR</th>
                    <th className="px-3.5 py-2.5 font-black">Mô Tả</th>
                    <th className="px-3.5 py-2.5 font-black">IELTS</th>
                    <th className="px-3.5 py-2.5 font-black">TOEIC</th>
                    <th className="px-3.5 py-2.5 font-black">VSTEP</th>
                    <th className="px-3.5 py-2.5 font-black">HSK 3.0</th>
                  </tr>
                </thead>
                <tbody>
                  {SCORE_CONVERSION_MATRIX.map((row, idx) => (
                    <tr key={row.cefr} className={idx % 2 === 0 ? 'bg-black/15 border-t border-white/5' : 'bg-white/[0.02] border-t border-white/5'}>
                      <td className="px-3.5 py-2.5 font-mono font-black text-[#F5D38A]">{row.cefr}</td>
                      <td className="px-3.5 py-2.5 font-semibold text-white">{row.levelVi}</td>
                      <td className="px-3.5 py-2.5 font-mono text-rose-200">{row.ielts}</td>
                      <td className="px-3.5 py-2.5 font-mono text-sky-200">{row.toeic}</td>
                      <td className="px-3.5 py-2.5 font-mono text-emerald-200">{row.vstep}</td>
                      <td className="px-3.5 py-2.5 font-mono text-amber-200">{row.hsk}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 4. TAB 2: HSK 1–9 (CTI 3.0) EXHAUSTIVE GUIDE */}
      {activeTab === 'hsk' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[#594626] bg-[#141022] p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm sm:text-base font-black text-white">
                Cấu Trúc Đề Thi HSK 1–9 (Chuẩn CTI HSK 3.0 Mới Nhất — Đủ 7 Bậc)
              </h2>
              <button
                type="button"
                onClick={openHskSuite}
                className="px-3 py-1.5 rounded-lg bg-[#8B1E24] hover:bg-[#A61C22] border border-[#F5D38A]/60 text-[#FFF8E7] text-xs font-black cursor-pointer"
              >
                Mở Phòng Thi HSK →
              </button>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto mobile-chip-rail pb-1">
              {filteredHskLevels.map((lv) => (
                <button
                  key={lv.level}
                  type="button"
                  data-exam-touch-btn="true"
                  onClick={() => setSelectedHskLv(lv.level)}
                  className={`px-3.5 py-2 rounded-xl border text-xs font-black shrink-0 cursor-pointer transition-colors ${
                    selectedHskLv === lv.level
                      ? 'bg-[#F5D38A] text-[#3B171D] border-white shadow'
                      : 'bg-black/35 text-slate-200 border-white/15 hover:border-amber-400/60'
                  }`}
                >
                  {lv.code} ({lv.cefr})
                </button>
              ))}
            </div>

            {/* Selected HSK Tier Spotlight */}
            <div className="rounded-2xl border-2 border-[#C99B3B]/60 bg-black/30 p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#F5D38A]">{activeHskDetail.stage}</div>
                  <h3 className="text-lg sm:text-xl font-black text-white">{activeHskDetail.code} — {activeHskDetail.cefr}</h3>
                </div>
                <span className="px-3 py-1 rounded-lg bg-[#8B1E24] border border-[#F5D38A]/50 text-[#FFF8E7] text-xs font-mono font-black">
                  {activeHskDetail.vocab}
                </span>
              </div>

              <div data-even-grid="true" className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 text-center text-xs">
                <div className="p-2.5 rounded-xl bg-white/[0.04] border border-white/10">
                  <div className="text-[10px] text-slate-400 font-bold uppercase">Tổng thời gian</div>
                  <div className="text-sm font-black font-mono text-white mt-0.5">{activeHskDetail.duration}</div>
                </div>
                <div className="p-2.5 rounded-xl bg-white/[0.04] border border-white/10">
                  <div className="text-[10px] text-slate-400 font-bold uppercase">Thang / Đạt</div>
                  <div className="text-sm font-black font-mono text-emerald-300 mt-0.5">{activeHskDetail.maxScore} ({activeHskDetail.passScore})</div>
                </div>
                <div className="p-2.5 rounded-xl bg-white/[0.04] border border-white/10">
                  <div className="text-[10px] text-slate-400 font-bold uppercase">Luật nghe audio</div>
                  <div className="text-xs font-black text-sky-300 mt-0.5">{activeHskDetail.audioRule}</div>
                </div>
                <div className="p-2.5 rounded-xl bg-white/[0.04] border border-white/10">
                  <div className="text-[10px] text-slate-400 font-bold uppercase">Luật Pinyin</div>
                  <div className="text-xs font-black text-amber-300 mt-0.5">{activeHskDetail.pinyinRule}</div>
                </div>
              </div>

              <div className="space-y-2.5">
                {activeHskDetail.parts.map((pt) => (
                  <div key={pt.code} className="p-3 rounded-xl bg-[#191326] border border-white/10 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs sm:text-sm font-black text-[#FFF8E7]">
                        Phần {pt.code} · {pt.name}
                      </span>
                      <span className="text-[11px] font-mono font-bold text-[#F5D38A]">
                        <Clock className="h-3 w-3 inline mr-1" />{pt.time} · {pt.points}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">{pt.desc}</p>
                  </div>
                ))}
              </div>

              <div className="p-3 rounded-xl bg-emerald-950/35 border border-emerald-500/40 text-xs text-emerald-100 leading-relaxed">
                <strong className="text-emerald-300">💡 Chiến thuật ăn điểm {activeHskDetail.code}: </strong>
                {activeHskDetail.tips}
              </div>
            </div>
          </div>

          {/* Full 7-Tier Quick Summary Table */}
          <div className="rounded-2xl border border-[#594626] bg-[#141022] overflow-hidden">
            <div className="px-4 py-3 bg-[#1E172E] border-b border-[#594626] text-xs sm:text-sm font-black text-[#FFF8E7]">
              Bảng So Sánh Nhanh Toàn Bộ 7 Bậc HSK 1–9
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse min-w-[640px]">
                <thead>
                  <tr className="bg-black/40 text-[#F5D38A] border-b border-white/10">
                    <th className="px-3 py-2 font-black">Cấp Độ</th>
                    <th className="px-3 py-2 font-black">Từ Vựng</th>
                    <th className="px-3 py-2 font-black">Thời Gian</th>
                    <th className="px-3 py-2 font-black">Nghe Audio</th>
                    <th className="px-3 py-2 font-black">Pinyin</th>
                    <th className="px-3 py-2 font-black">Điểm Đạt</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredHskLevels.map((lv, idx) => (
                    <tr key={lv.level} className={idx % 2 === 0 ? 'bg-black/15 border-t border-white/5' : 'border-t border-white/5'}>
                      <td className="px-3 py-2 font-black text-white">{lv.code}</td>
                      <td className="px-3 py-2 text-amber-200">{lv.vocab}</td>
                      <td className="px-3 py-2 font-mono text-slate-200">{lv.duration}</td>
                      <td className="px-3 py-2 text-sky-200">{lv.audioRule}</td>
                      <td className="px-3 py-2 text-slate-300">{lv.pinyinRule}</td>
                      <td className="px-3 py-2 font-mono text-emerald-300">{lv.passScore} / {lv.maxScore}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 5. TAB 3: IELTS GUIDE */}
      {activeTab === 'ielts' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[#594626] bg-[#141022] p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base sm:text-lg font-black text-white">Cấu Trúc Đề Thi IELTS (Academic &amp; General Training)</h2>
                <p className="text-xs text-slate-300">Chuẩn Cambridge · British Council · IDP · Thang Band 0.0 – 9.0 (Tổng 165 phút)</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab?.('english_exams')}
                className="px-3 py-1.5 rounded-lg bg-[#BE123C] hover:bg-[#9F1239] text-white text-xs font-black cursor-pointer"
              >
                Thi IELTS Ngay →
              </button>
            </div>

            <div data-even-grid="true" className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {IELTS_GUIDE_SECTIONS.map((sec) => (
                <div key={sec.skill} className="p-4 rounded-xl bg-black/30 border border-white/10 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2">
                    <span className="text-sm font-black text-white">{sec.icon} {sec.skill}</span>
                    <span className="text-[11px] font-mono font-bold text-[#F5D38A]">{sec.duration} · {sec.officialQ}</span>
                  </div>
                  <div className="text-[11px] font-bold text-sky-300">{sec.audioRule}</div>
                  <div className="space-y-2">
                    {sec.parts.map((pt) => (
                      <div key={pt.part} className="p-2.5 rounded-lg bg-[#191326] border border-white/10 text-xs space-y-0.5">
                        <div className="font-black text-amber-200">{pt.part}</div>
                        <div className="text-slate-300 leading-relaxed">{pt.desc}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Golden Rounding Rule Callout */}
            <div className="p-4 rounded-xl bg-[#1E172E] border-2 border-[#C99B3B]/60 space-y-2 text-xs">
              <div className="font-black text-[#F5D38A] text-sm">📐 Quy Tắc Làm Tròn Điểm Overall IELTS Chính Thức</div>
              <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div className="p-2.5 rounded-lg bg-black/35 border border-white/10">
                  <div className="font-mono font-black text-emerald-300">Trung bình .25 → .5</div>
                  <div className="text-slate-300 mt-0.5">Ví dụ: 6.25 làm tròn thành <strong>Band 6.5</strong></div>
                </div>
                <div className="p-2.5 rounded-lg bg-black/35 border border-white/10">
                  <div className="font-mono font-black text-amber-300">Trung bình .75 → +1.0</div>
                  <div className="text-slate-300 mt-0.5">Ví dụ: 6.75 làm tròn thành <strong>Band 7.0</strong></div>
                </div>
                <div className="p-2.5 rounded-lg bg-black/35 border border-white/10">
                  <div className="font-mono font-black text-sky-300">Trung bình .125 / .625</div>
                  <div className="text-slate-300 mt-0.5">Làm tròn xuống .0 / .5 gần nhất (6.125 → <strong>6.0</strong>)</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 6. TAB 4: TOEIC 7-PART GUIDE */}
      {activeTab === 'toeic' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[#594626] bg-[#141022] p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base sm:text-lg font-black text-white">Cấu Trúc TOEIC ETS 7-Part &amp; 25 Chủ Đề Công Sở (10–990 Điểm)</h2>
                <p className="text-xs text-slate-300">Listening 45 phút (5–495đ) + Reading 75 phút (5–495đ) = Tổng 120 phút</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab?.('english_exams')}
                className="px-3 py-1.5 rounded-lg bg-[#0F294A] hover:bg-[#193b68] border border-sky-400/50 text-white text-xs font-black cursor-pointer"
              >
                Thi TOEIC Ngay →
              </button>
            </div>

            <div className="overflow-x-auto rounded-xl border border-white/10">
              <table className="w-full text-left text-xs border-collapse min-w-[620px]">
                <thead>
                  <tr className="bg-[#0F294A] text-white border-b border-sky-400/40">
                    <th className="px-3.5 py-2.5 font-black">Phần</th>
                    <th className="px-3.5 py-2.5 font-black">Kỹ Năng</th>
                    <th className="px-3.5 py-2.5 font-black">Số Câu Gốc</th>
                    <th className="px-3.5 py-2.5 font-black">Dạng Đề</th>
                    <th className="px-3.5 py-2.5 font-black">Mẹo Né Bẫy Thực Chiến</th>
                  </tr>
                </thead>
                <tbody>
                  {TOEIC_PARTS_7.map((p, idx) => (
                    <tr key={p.part} className={idx % 2 === 0 ? 'bg-black/20 border-t border-white/5' : 'bg-white/[0.02] border-t border-white/5'}>
                      <td className="px-3.5 py-2.5 font-mono font-black text-[#F5D38A] whitespace-nowrap">{p.part}</td>
                      <td className="px-3.5 py-2.5 font-bold text-sky-300 whitespace-nowrap">{p.skill}</td>
                      <td className="px-3.5 py-2.5 font-mono text-slate-200 whitespace-nowrap">{p.count}</td>
                      <td className="px-3.5 py-2.5 font-bold text-white">{p.type}</td>
                      <td className="px-3.5 py-2.5 text-slate-300 leading-relaxed">{p.tip}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-3.5 rounded-xl bg-sky-950/35 border border-sky-400/40 text-xs text-sky-100 leading-relaxed">
              <strong className="text-sky-300">💡 Quy tắc vàng quản lý 75 phút Reading TOEIC:</strong> Part 5 (10–12 phút) → Part 6 (8–10 phút) → Dành trọn <strong>53–55 phút cho Part 7</strong>. Trong phòng thi Kids Academy Pro, mỗi bộ đề chuẩn hóa đúng <strong>100 câu độc nhất</strong> phân theo 25 chủ đề thực chiến giúp luyện tập trọn vẹn mà không bị mệt quá sức!
            </div>
          </div>
        </div>
      )}

      {/* 7. TAB 5: VSTEP B1–C1 GUIDE */}
      {activeTab === 'vstep' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[#594626] bg-[#141022] p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base sm:text-lg font-black text-white">Cấu Trúc VSTEP.3-5 Chuẩn Bộ GD&amp;ĐT Việt Nam (B1 · B2 · C1)</h2>
                <p className="text-xs text-slate-300">Tổng thời gian ~172 phút · Thang điểm 0.0 – 10.0 làm tròn 0.5 · Chung 1 bài thi phân 3 bậc</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab?.('english_exams')}
                className="px-3 py-1.5 rounded-lg bg-[#047857] hover:bg-[#059669] text-white text-xs font-black cursor-pointer"
              >
                Thi VSTEP Ngay →
              </button>
            </div>

            <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {VSTEP_SECTIONS_GUIDE.map((s) => (
                <div key={s.skill} className="p-4 rounded-xl bg-black/30 border border-emerald-400/30 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-black text-white">{s.icon} {s.skill}</span>
                    <span className="text-[11px] font-mono font-bold text-emerald-300">{s.time}</span>
                  </div>
                  <div className="text-[11px] font-bold text-amber-300">{s.officialCount}</div>
                  <p className="text-xs text-slate-300 leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>

            <div data-even-grid="true" className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 text-center text-xs">
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-600">
                <div className="font-mono font-black text-slate-300">0.0 – 3.5</div>
                <div className="font-bold text-slate-400 mt-0.5">Chưa đạt B1</div>
              </div>
              <div className="p-3 rounded-xl bg-sky-950/50 border border-sky-400/50">
                <div className="font-mono font-black text-sky-300">4.0 – 5.5</div>
                <div className="font-bold text-white mt-0.5">Đạt B1 (Bậc 3)</div>
              </div>
              <div className="p-3 rounded-xl bg-emerald-950/50 border border-emerald-400/50">
                <div className="font-mono font-black text-emerald-300">6.0 – 8.0</div>
                <div className="font-bold text-white mt-0.5">Đạt B2 (Bậc 4)</div>
              </div>
              <div className="p-3 rounded-xl bg-amber-950/50 border border-amber-400/60">
                <div className="font-mono font-black text-[#F5D38A]">8.5 – 10.0</div>
                <div className="font-bold text-white mt-0.5">Đạt C1 (Bậc 5)</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 8. TAB 6: SYSTEM RULES, 8-TIER DIFFICULTY, AUDIO FLOW & FAQ */}
      {activeTab === 'rules' && (
        <div className="space-y-4">
          {/* Core Rules Reference Grid */}
          <div className="rounded-2xl border border-[#594626] bg-[#141022] p-4 sm:p-5 space-y-3">
            <h2 className="text-sm sm:text-base font-black text-white flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <span>Bộ Quy Tắc Vận Hành Phòng Thi Kids Academy Pro</span>
            </h2>
            <div data-even-grid="true" className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredSystemRules.map((item) => (
                <div key={item.title} className="p-3.5 rounded-xl bg-black/30 border border-white/10 space-y-1.5">
                  <div className="text-xs sm:text-sm font-black text-[#F5D38A] flex items-center gap-2">
                    <span>{item.icon}</span>
                    <span>{item.title}</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{item.rule}</p>
                </div>
              ))}
            </div>
          </div>

          {/* 8-Tier Difficulty Table */}
          <div className="rounded-2xl border border-[#594626] bg-[#141022] overflow-hidden">
            <div className="px-4 py-3 bg-[#1E172E] border-b border-[#594626] text-xs sm:text-sm font-black text-[#FFF8E7]">
              🔥 Chi Tiết Thang Độ Khó 8 Cấp (Từ Cơ Bản → Siêu Cấp Vũ Trụ)
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse min-w-[580px]">
                <thead>
                  <tr className="bg-black/40 text-[#F5D38A] border-b border-white/10">
                    <th className="px-3 py-2 font-black">Cấp</th>
                    <th className="px-3 py-2 font-black">Tên Bậc</th>
                    <th className="px-3 py-2 font-black">Chuẩn CEFR</th>
                    <th className="px-3 py-2 font-black">Tỷ Lệ Giờ</th>
                    <th className="px-3 py-2 font-black">Tốc Độ Nghe</th>
                    <th className="px-3 py-2 font-black">Đặc Điểm</th>
                  </tr>
                </thead>
                <tbody>
                  {EXAM_DIFFICULTY_TIERS.map((t, idx) => (
                    <tr key={t.id} className={idx % 2 === 0 ? 'bg-black/15 border-t border-white/5' : 'border-t border-white/5'}>
                      <td className="px-3 py-2 font-mono font-black text-amber-300">LV{t.rank}</td>
                      <td className="px-3 py-2 font-bold text-white whitespace-nowrap">{t.emoji} {t.shortLabel}</td>
                      <td className="px-3 py-2 font-mono text-slate-300">{t.cefrLabel}</td>
                      <td className="px-3 py-2 font-mono text-emerald-300">{Math.round(t.timeMultiplier * 100)}%</td>
                      <td className="px-3 py-2 font-mono text-sky-300">{t.audioRate}x</td>
                      <td className="px-3 py-2 text-slate-300">{t.summaryVi}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Do's and Don'ts */}
          <div data-even-grid="true" className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="p-4 rounded-2xl bg-emerald-950/25 border border-emerald-500/40 space-y-2 text-xs">
              <div className="font-black text-emerald-300 flex items-center gap-1.5 text-sm">
                <CheckCircle2 className="h-4 w-4" /> NÊN LÀM ĐỂ TĂNG ĐIỂM NHANH
              </div>
              <ul className="space-y-1.5 text-emerald-100/90 list-disc list-inside leading-relaxed">
                <li>Đọc nhanh câu hỏi và 4 đáp án A–D trước khi bấm phát phần nghe.</li>
                <li>Dùng chế độ <strong>Theo Phần (Dừng)</strong> khi luyện nghe yếu để bắt trọn từng lượt thoại.</li>
                <li>Luôn gắn cờ (<kbd className="px-1 rounded bg-black/30">F</kbd>) các câu phân vân thay vì đứng hình quá 90 giây.</li>
                <li>Sau khi nộp bài, bấm <strong>Làm Lại Chỉ Câu Sai</strong> ngay để khóa kiến thức.</li>
              </ul>
            </div>
            <div className="p-4 rounded-2xl bg-rose-950/25 border border-rose-500/40 space-y-2 text-xs">
              <div className="font-black text-rose-300 flex items-center gap-1.5 text-sm">
                <AlertTriangle className="h-4 w-4" /> LỖI CẦN TRÁNH TRONG PHÒNG THI
              </div>
              <ul className="space-y-1.5 text-rose-100/90 list-disc list-inside leading-relaxed">
                <li>Đừng chọn đáp án ngay khi nghe trúng 1 từ giống chữ ở câu đầu (bẫy đổi ý câu cuối!).</li>
                <li>Đừng phụ thuộc Pinyin quá lâu nếu mục tiêu là thi HSK 3–9 thật.</li>
                <li>Đừng bỏ trống câu trắc nghiệm ở 3 phút cuối — hãy dùng nút <strong>→ Câu trống</strong>.</li>
                <li>Đừng nhầm giới hạn từ IELTS Gap-fill (quá số từ cho phép = 0 điểm câu đó).</li>
              </ul>
            </div>
          </div>

          {/* Interactive FAQ Accordion */}
          <div className="rounded-2xl border border-[#594626] bg-[#141022] p-4 sm:p-5 space-y-3">
            <h2 className="text-sm sm:text-base font-black text-white flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-[#F5D38A]" />
              <span>Câu Hỏi Thường Gặp (FAQ — Giải Đáp Dễ Hiểu)</span>
            </h2>
            <div className="space-y-2">
              {filteredFaqs.map((faq, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div key={idx} className="rounded-xl border border-white/10 bg-black/30 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                      className="w-full px-3.5 py-3 text-left flex items-center justify-between gap-2 text-xs sm:text-sm font-extrabold text-[#FFF8E7] hover:bg-white/[0.03] cursor-pointer"
                    >
                      <span>{faq.q}</span>
                      <ChevronDown className={`h-4 w-4 text-[#F5D38A] shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                    </button>
                    {isOpen && (
                      <div className="px-3.5 pb-3 pt-1 border-t border-white/10 text-xs text-slate-300 leading-relaxed">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
              {filteredFaqs.length === 0 && (
                <div className="text-xs text-slate-400 text-center py-4">Không tìm thấy câu hỏi khớp từ khóa "{searchQuery}".</div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Always-visible FAQ preview on search inside any tab */}
      {qNorm && activeTab !== 'rules' && filteredFaqs.length > 0 && (
        <div className="rounded-2xl border border-amber-400/35 bg-[#141022] p-4 space-y-2">
          <div className="text-xs font-black text-[#F5D38A] flex items-center gap-1.5">
            <Headphones className="h-3.5 w-3.5" />
            <span>Kết quả liên quan trong FAQ ({filteredFaqs.length})</span>
          </div>
          {filteredFaqs.slice(0, 3).map((faq, i) => (
            <div key={i} className="p-2.5 rounded-lg bg-black/30 border border-white/10 text-xs space-y-0.5">
              <div className="font-extrabold text-white">{faq.q}</div>
              <div className="text-slate-300">{faq.a}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
