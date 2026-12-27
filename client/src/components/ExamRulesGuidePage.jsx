import { useState, useMemo, memo, useCallback } from 'react';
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
  XCircle,
  SlidersHorizontal,
  Link2,
  Timer,
  RotateCcw,
  Layers
} from 'lucide-react';
import {
  EXAM_GUIDE_TABS,
  LIVE_SYSTEM_INVENTORY,
  BEGINNER_WALKTHROUGH_STEPS,
  SCORE_CONVERSION_MATRIX,
  HSK_LEVEL_GUIDE_DETAILED,
  IELTS_GUIDE_SECTIONS,
  TOEIC_PARTS_7,
  VSTEP_SECTIONS_GUIDE,
  QUESTION_TYPES_ENCYCLOPEDIA,
  TRAPS_AND_SOLUTIONS_MATRIX,
  ALL_SYSTEM_ECOSYSTEM_LINKS,
  SYSTEM_RULES_REFERENCE,
  RULE_SELF_CHECK_QUIZ,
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

const TONE_BADGE_MAP = {
  rose: 'border-rose-400/45 bg-rose-950/40 text-rose-200',
  sky: 'border-sky-400/45 bg-sky-950/40 text-sky-200',
  amber: 'border-amber-400/45 bg-amber-950/40 text-[#F5D38A]',
  emerald: 'border-emerald-400/45 bg-emerald-950/40 text-emerald-200',
  violet: 'border-violet-400/45 bg-violet-950/40 text-violet-200',
  cyan: 'border-cyan-400/45 bg-cyan-950/40 text-cyan-200'
};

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

const TimerSimulatorWidget = memo(function TimerSimulatorWidget({ onOpenExam }) {
  const [simTrack, setSimTrack] = useState('hsk4');
  const [diffId, setDiffId] = useState('standard');

  const baseTracks = [
    { id: 'hsk1', label: 'HSK 1', baseMin: 40, basePlays: 2, pinyinLocked: false, route: { tab: 'chinese_dict', zhSection: 'exams', hskHub: 'cbt' } },
    { id: 'hsk2', label: 'HSK 2', baseMin: 60, basePlays: 2, pinyinLocked: false, route: { tab: 'chinese_dict', zhSection: 'exams', hskHub: 'legacy100' } },
    { id: 'hsk3', label: 'HSK 3', baseMin: 85, basePlays: 2, pinyinLocked: true, route: { tab: 'chinese_dict', zhSection: 'exams', hskHub: 'cbt' } },
    { id: 'hsk4', label: 'HSK 4', baseMin: 95, basePlays: 1, pinyinLocked: true, route: { tab: 'chinese_dict', zhSection: 'exams', hskHub: 'cbt' } },
    { id: 'hsk6', label: 'HSK 6', baseMin: 135, basePlays: 1, pinyinLocked: true, route: { tab: 'chinese_dict', zhSection: 'exams', hskHub: 'cbt' } },
    { id: 'hsk79', label: 'HSK 7–9', baseMin: 200, basePlays: 1, pinyinLocked: true, route: { tab: 'chinese_dict', zhSection: 'exams', hskHub: 'cbt' } },
    { id: 'ielts', label: 'IELTS', baseMin: 165, basePlays: 1, pinyinLocked: true, route: { tab: 'english_exams', enTrack: 'ielts' } },
    { id: 'toeic', label: 'TOEIC', baseMin: 120, basePlays: 1, pinyinLocked: true, route: { tab: 'english_exams', enTrack: 'toeic' } }
  ];

  const curBase = baseTracks.find((x) => x.id === simTrack) || baseTracks[3];
  const curDiff = EXAM_DIFFICULTY_TIERS.find((t) => t.id === diffId) || EXAM_DIFFICULTY_TIERS[1];
  const finalMin = Math.max(10, Math.round(curBase.baseMin * curDiff.timeMultiplier));
  const finalPlays = Math.min(curBase.basePlays, curDiff.maxAudioPlays);
  const pinyinStatus = curBase.id.startsWith('hsk')
    ? (curBase.pinyinLocked || curDiff.forceHidePinyin ? 'Ẩn khi thi thật' : 'Hiện hỗ trợ')
    : 'Không áp dụng';

  return (
    <div
      data-guide-timer-simulator="true"
      className="rounded-2xl border-2 border-sky-500/45 bg-gradient-to-br from-[#0f172a] via-[#151326] to-[#1a1120] p-4 sm:p-5 space-y-3.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Timer className="h-4 w-4 text-sky-300" />
          <h3 className="text-sm sm:text-base font-black text-white">
            Máy Mô Phỏng Tính Giờ, Tốc Độ Nghe &amp; Luật Pinyin Theo Bậc Độ Khó
          </h3>
        </div>
        <button
          type="button"
          onClick={() => onOpenExam?.(curBase.route)}
          className="px-3 py-1 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-[11px] font-black cursor-pointer"
        >
          Vào thử {curBase.label} →
        </button>
      </div>

      {/* 8 Track Chips (Strictly EVEN 4x2 / 8x1) */}
      <div data-even-grid="true" className="grid grid-cols-4 lg:grid-cols-8 gap-1.5">
        {baseTracks.map((tr) => (
          <button
            key={tr.id}
            type="button"
            onClick={() => setSimTrack(tr.id)}
            className={`py-2 px-1 rounded-lg border text-[11px] font-black cursor-pointer transition-colors ${
              simTrack === tr.id
                ? 'bg-[#F5D38A] text-[#3B171D] border-white'
                : 'bg-black/35 text-slate-200 border-white/15 hover:border-sky-400/60'
            }`}
          >
            {tr.label}
          </button>
        ))}
      </div>

      {/* 8 Difficulty Chips */}
      <div data-even-grid="true" className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-1.5">
        {EXAM_DIFFICULTY_TIERS.map((d) => (
          <button
            key={d.id}
            type="button"
            onClick={() => setDiffId(d.id)}
            className={`py-2 px-1.5 rounded-lg border text-[10.5px] font-extrabold cursor-pointer transition-colors truncate ${
              diffId === d.id
                ? 'bg-[#8B1E24] text-[#FFF8E7] border-[#F5D38A]'
                : 'bg-black/35 text-slate-300 border-white/10 hover:border-amber-400/50'
            }`}
          >
            {d.emoji} {d.shortLabel}
          </button>
        ))}
      </div>

      {/* Live Output Metrics (4 EVEN boxes) */}
      <div data-even-grid="true" className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 text-center">
        <div className="p-3 rounded-xl bg-black/40 border border-emerald-400/35">
          <div className="text-[10px] font-bold uppercase text-emerald-200/80">Thời gian thi</div>
          <div className="text-xl font-black font-mono text-emerald-300 mt-0.5">{finalMin} phút</div>
          <div className="text-[10px] text-slate-300">Gốc {curBase.baseMin}p × {Math.round(curDiff.timeMultiplier * 100)}%</div>
        </div>
        <div className="p-3 rounded-xl bg-black/40 border border-sky-400/35">
          <div className="text-[10px] font-bold uppercase text-sky-200/80">Tốc độ Audio</div>
          <div className="text-xl font-black font-mono text-sky-300 mt-0.5">{curDiff.audioRate}x</div>
          <div className="text-[10px] text-slate-300">Tối đa {finalPlays} lượt nghe</div>
        </div>
        <div className="p-3 rounded-xl bg-black/40 border border-amber-400/35">
          <div className="text-[10px] font-bold uppercase text-amber-200/80">Luật Pinyin</div>
          <div className="text-sm sm:text-base font-black text-[#F5D38A] mt-1">{pinyinStatus}</div>
          <div className="text-[10px] text-slate-300">Tự động theo CTI 3.0</div>
        </div>
        <div className="p-3 rounded-xl bg-black/40 border border-rose-400/35">
          <div className="text-[10px] font-bold uppercase text-rose-200/80">Câu siêu bẫy bơm thêm</div>
          <div className="text-xl font-black font-mono text-rose-300 mt-0.5">+{curDiff.injectHardCount}</div>
          <div className="text-[10px] text-slate-300">Giữ chuẩn 100 câu độc bản</div>
        </div>
      </div>
    </div>
  );
});

const RuleSelfCheckQuizWidget = memo(function RuleSelfCheckQuizWidget() {
  const [answers, setAnswers] = useState({});
  const total = RULE_SELF_CHECK_QUIZ.length;
  const answeredCount = Object.keys(answers).length;
  const correctCount = RULE_SELF_CHECK_QUIZ.filter((q, idx) => answers[idx] === q.correctIndex).length;

  return (
    <div
      data-guide-self-quiz="true"
      className="rounded-2xl border border-[#C99B3B]/55 bg-[#141022] p-4 sm:p-5 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[#F5D38A]" />
          <h3 className="text-sm sm:text-base font-black text-white">
            Kiểm Tra Nhanh 6 Câu: Bạn Đã Nắm Chắc Luật Thi Chưa?
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-500/45 text-emerald-200 text-xs font-mono font-black">
            {correctCount}/{answeredCount} đúng ({total} câu)
          </span>
          {answeredCount > 0 && (
            <button
              type="button"
              onClick={() => setAnswers({})}
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" /> Làm lại
            </button>
          )}
        </div>
      </div>

      <div data-even-grid="true" className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {RULE_SELF_CHECK_QUIZ.map((item, idx) => {
          const picked = answers[idx];
          const done = picked !== undefined;
          return (
            <div key={idx} className="p-3.5 rounded-xl bg-black/30 border border-white/10 space-y-2">
              <div className="text-xs font-black text-[#FFF8E7] leading-snug">
                Câu {idx + 1}: {item.q}
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                {item.options.map((opt, oi) => {
                  const isRight = oi === item.correctIndex;
                  const isPick = picked === oi;
                  let cls = 'bg-[#191326] border-white/10 text-slate-200 hover:border-[#F5D38A]/60';
                  if (done && isRight) cls = 'bg-emerald-950/90 border-emerald-400 text-emerald-100';
                  else if (done && isPick && !isRight) cls = 'bg-rose-950/90 border-rose-400 text-rose-100';
                  return (
                    <button
                      key={oi}
                      type="button"
                      disabled={done}
                      onClick={() => setAnswers((prev) => ({ ...prev, [idx]: oi }))}
                      className={`px-2.5 py-1.5 rounded-lg border text-left text-[11.5px] font-semibold flex items-center gap-2 cursor-pointer disabled:cursor-default ${cls}`}
                    >
                      <span className="font-mono font-black text-[10px] opacity-80">{String.fromCharCode(65 + oi)}.</span>
                      <span className="flex-1">{opt}</span>
                      {done && isRight && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300 shrink-0" />}
                      {done && isPick && !isRight && <XCircle className="h-3.5 w-3.5 text-rose-300 shrink-0" />}
                    </button>
                  );
                })}
              </div>
              {done && (
                <div className="p-2 rounded-lg bg-black/35 border border-emerald-500/30 text-[11px] text-emerald-100 leading-relaxed">
                  💡 {item.explain}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
});

export default function ExamRulesGuidePage({ onNavigateTab }) {
  const [activeTab, setActiveTab] = useState(getInitialGuideTab);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedHskLv, setSelectedHskLv] = useState(1);
  const [formatSkillFilter, setFormatSkillFilter] = useState('all');
  const [openFaqIdx, setOpenFaqIdx] = useState(0);

  const qNorm = useMemo(() => normStr(searchQuery), [searchQuery]);

  /**
   * Unified deep-link navigator that routes cleanly to ANY exact room/sub-tab across the entire app!
   */
  const navigateDeep = useCallback((route = {}) => {
    if (!route?.tab) return;
    try {
      if (route.zhSection) sessionStorage.setItem('kids_zh_target_section', route.zhSection);
      if (route.hskHub) sessionStorage.setItem('kids_hsk_target_hub', route.hskHub);
      if (route.hskPhotoMode) sessionStorage.setItem('kids_hsk_open_photo_mode', route.hskPhotoMode);
      if (route.enTrack) sessionStorage.setItem('kids_en_target_track', route.enTrack);
      if (route.enPhotoMode) sessionStorage.setItem('kids_en_open_photo_mode', route.enPhotoMode);
    } catch {}
    onNavigateTab?.(route.tab);
  }, [onNavigateTab]);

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
      normStr(`${lv.code} ${lv.stage} ${lv.vocab} ${lv.syllables} ${lv.tips} ${lv.parts.map((p) => `${p.name} ${p.desc}`).join(' ')}`).includes(qNorm)
    );
  }, [qNorm]);

  const filteredFormats = useMemo(() => {
    return QUESTION_TYPES_ENCYCLOPEDIA.filter((ft) => {
      if (formatSkillFilter !== 'all' && !normStr(ft.skill).includes(formatSkillFilter)) return false;
      if (!qNorm) return true;
      return normStr(`${ft.exam} ${ft.skill} ${ft.name} ${ft.example} ${ft.trap}`).includes(qNorm);
    });
  }, [formatSkillFilter, qNorm]);

  const filteredTraps = useMemo(() => {
    if (!qNorm) return TRAPS_AND_SOLUTIONS_MATRIX;
    return TRAPS_AND_SOLUTIONS_MATRIX.filter((tr) =>
      normStr(`${tr.skill} ${tr.name} ${tr.example} ${tr.fix}`).includes(qNorm)
    );
  }, [qNorm]);

  const filteredEcosystem = useMemo(() => {
    if (!qNorm) return ALL_SYSTEM_ECOSYSTEM_LINKS;
    return ALL_SYSTEM_ECOSYSTEM_LINKS.filter((lk) =>
      normStr(`${lk.title} ${lk.desc} ${lk.badge}`).includes(qNorm)
    );
  }, [qNorm]);

  const activeHskDetail =
    HSK_LEVEL_GUIDE_DETAILED.find((l) => l.level === selectedHskLv) || HSK_LEVEL_GUIDE_DETAILED[0];

  const totalSearchHits = qNorm
    ? filteredFaqs.length + filteredSystemRules.length + filteredHskLevels.length + filteredFormats.length + filteredTraps.length + filteredEcosystem.length
    : 0;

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
                  Cẩm Nang Siêu Chi Tiết · Liên Kết Toàn Hệ Thống
                </span>
              </div>
              <h1
                className="text-xl sm:text-2xl md:text-3xl font-black text-[#FFFDF7] leading-tight"
                style={{ fontFamily: 'var(--font-coviet-serif)' }}
              >
                BỘ QUY TẮC &amp; HƯỚNG DẪN CẤU TRÚC ĐỀ THI TOÀN TẬP
              </h1>
              <p className="text-xs sm:text-sm text-amber-100/90 leading-relaxed">
                Trang tra cứu độc lập giải thích <strong className="text-[#F5D38A]">từng phần thi, 16 dạng câu hỏi, máy mô phỏng tính giờ, luật nghe audio theo trọng tâm (phát rồi dừng), luật Pinyin, đáp án chuẩn ngôn ngữ đích 100%, 10 cách phá bẫy &amp; kết nối trực tiếp tới 12 phân hệ</strong> của HSK 1–9 (CTI 3.0), IELTS, TOEIC (Topic) và VSTEP B1–C1.
              </p>
            </div>

            <div data-even-grid="true" className="grid grid-cols-2 gap-2 w-full lg:w-auto lg:min-w-[270px] shrink-0">
              <button
                type="button"
                data-exam-touch-btn="true"
                onClick={() => navigateDeep({ tab: 'chinese_dict', zhSection: 'exams', hskHub: 'cbt' })}
                className="px-3.5 py-2.5 rounded-xl bg-[#8B1E24] hover:bg-[#A61C22] border border-[#F5D38A]/70 text-[#FFF8E7] text-xs font-black cursor-pointer inline-flex items-center justify-center gap-1.5 shadow"
              >
                <span>🀄 Phòng Thi HSK</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" />
              </button>
              <button
                type="button"
                data-exam-touch-btn="true"
                onClick={() => navigateDeep({ tab: 'english_exams', enTrack: 'ielts' })}
                className="px-3.5 py-2.5 rounded-xl bg-[#0F294A] hover:bg-[#193b68] border border-sky-400/60 text-white text-xs font-black cursor-pointer inline-flex items-center justify-center gap-1.5 shadow"
              >
                <span>🇬🇧 Đề Tiếng Anh</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" />
              </button>
              <button
                type="button"
                data-exam-touch-btn="true"
                onClick={() => navigateDeep({ tab: 'chinese_dict', zhSection: 'exams', hskPhotoMode: 'exam' })}
                className="px-3.5 py-2 rounded-xl bg-emerald-900/70 hover:bg-emerald-800 border border-emerald-400/50 text-emerald-100 text-xs font-extrabold cursor-pointer inline-flex items-center justify-center gap-1.5"
              >
                <span>📸 Xưởng 1,031 Ảnh</span>
              </button>
              <button
                type="button"
                data-exam-touch-btn="true"
                onClick={() => { try { window.print(); } catch {} }}
                className="px-3.5 py-2 rounded-xl bg-black/35 hover:bg-black/55 border border-[#C99B3B]/55 text-[#F5D38A] text-xs font-extrabold cursor-pointer inline-flex items-center justify-center gap-1.5"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>In PDF</span>
              </button>
            </div>
          </div>

          {/* 6 Even Live Inventory Stat Chips (2x3 mobile / 3x2 / 6x1 desktop) */}
          <div data-even-grid="true" className="grid grid-cols-2 lg:grid-cols-6 gap-2">
            {LIVE_SYSTEM_INVENTORY.map((st) => (
              <div key={st.label} className={`p-2.5 rounded-xl border text-center ${TONE_BADGE_MAP[st.tone] || TONE_BADGE_MAP.amber}`}>
                <div className="text-base sm:text-lg font-black font-mono text-white leading-tight">{st.value}</div>
                <div className="text-[10.5px] font-black mt-0.5 truncate">{st.label}</div>
                <div className="text-[9.5px] opacity-80 truncate">{st.sub}</div>
              </div>
            ))}
          </div>

          {/* Global Live Search across ALL 8 tabs */}
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-amber-300/80 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm toàn bộ cẩm nang: HSK 4, nghe 1 lần, TFNG, YNNG, Pinyin, Word docx, phát theo phần, 语病, 缩写, Part 7, 1000 ảnh..."
              className="w-full pl-10 pr-24 py-2.5 rounded-xl bg-black/45 border border-[#C99B3B]/50 focus:border-[#F5D38A] focus:outline-none text-xs sm:text-sm text-white placeholder-slate-300/80"
            />
            {qNorm && (
              <span className="absolute right-3 top-1/2 -translate-y-1/2 px-2 py-0.5 rounded bg-[#8B1E24] text-[#F5D38A] text-[10.5px] font-mono font-black">
                {totalSearchHits} kết quả
              </span>
            )}
          </div>
        </div>
        <CoVietMeanderStrip tone="gold" />
      </CoVietCornerFrame>

      {/* 2. STRICTLY EVEN 8-TAB NAVIGATION (2x4 mobile / 4x2 tablet / 8x1 desktop — 0 orphan slots!) */}
      <div data-even-grid="true" className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-2">
        {EXAM_GUIDE_TABS.map((tab) => {
          const isCur = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              data-exam-touch-btn="true"
              data-guide-tab={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`p-2.5 rounded-xl border text-center cursor-pointer transition-colors flex flex-col items-center justify-center gap-1 ${
                isCur
                  ? 'bg-[#8B1E24] text-[#FFF8E7] border-[#F5D38A] shadow-lg'
                  : 'bg-[#141022] text-slate-200 border-white/15 hover:border-[#C99B3B]/70'
              }`}
            >
              <span className="text-lg leading-none">{tab.icon}</span>
              <span className="text-[11px] sm:text-xs font-black leading-tight">{tab.shortLabel}</span>
            </button>
          );
        })}
      </div>

      {/* GLOBAL SEARCH QUICK JUMP PANEL */}
      {qNorm && (
        <div className="rounded-2xl border border-amber-400/45 bg-[#141022] p-3.5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-black text-[#F5D38A]">
            <span>🔎 Kết quả tìm nhanh "{searchQuery}" ({totalSearchHits} mục)</span>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="text-[11px] text-slate-300 hover:text-white underline cursor-pointer"
            >
              Xóa tìm kiếm
            </button>
          </div>
          <div data-even-grid="true" className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
            <button type="button" onClick={() => setActiveTab('hsk')} className="p-2 rounded-lg bg-black/35 border border-white/10 hover:border-amber-400 text-left cursor-pointer">
              <strong className="text-white">HSK 1–9:</strong> <span className="text-amber-300 font-mono">{filteredHskLevels.length}</span> bậc
            </button>
            <button type="button" onClick={() => setActiveTab('formats')} className="p-2 rounded-lg bg-black/35 border border-white/10 hover:border-amber-400 text-left cursor-pointer">
              <strong className="text-white">Dạng &amp; Bẫy:</strong> <span className="text-emerald-300 font-mono">{filteredFormats.length + filteredTraps.length}</span> mục
            </button>
            <button type="button" onClick={() => setActiveTab('rules')} className="p-2 rounded-lg bg-black/35 border border-white/10 hover:border-amber-400 text-left cursor-pointer">
              <strong className="text-white">Quy tắc &amp; FAQ:</strong> <span className="text-sky-300 font-mono">{filteredSystemRules.length + filteredFaqs.length}</span> mục
            </button>
            <button type="button" onClick={() => setActiveTab('links')} className="p-2 rounded-lg bg-black/35 border border-white/10 hover:border-amber-400 text-left cursor-pointer">
              <strong className="text-white">Phân hệ app:</strong> <span className="text-rose-300 font-mono">{filteredEcosystem.length}</span> liên kết
            </button>
          </div>
        </div>
      )}

      {/* 3. TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[#594626] bg-[#141022] p-4 sm:p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#F5D38A]" />
              <h2 className="text-sm sm:text-base font-black text-white">
                Lộ Trình 6 Bước Hiểu Trọn Vẹn Phòng Thi (Dành Cho Người Mới Bắt Đầu)
              </h2>
            </div>

            <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
              {BEGINNER_WALKTHROUGH_STEPS.map((st) => (
                <div key={st.step} className="p-3.5 rounded-xl bg-black/30 border border-white/10 flex flex-col justify-between gap-2">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="w-7 h-7 rounded-lg bg-[#8B1E24] border border-[#F5D38A]/60 text-[#FFF8E7] text-xs font-black font-mono flex items-center justify-center shrink-0">
                        {st.step}
                      </span>
                      <span className="text-base">{st.icon}</span>
                      <h3 className="text-xs sm:text-sm font-black text-[#FFF8E7] leading-snug">{st.title}</h3>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">{st.summary}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => st.targetRoute ? navigateDeep(st.targetRoute) : setActiveTab(st.targetTab)}
                    className="self-start text-[11px] font-extrabold text-[#F5D38A] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <span>{st.actionLabel}</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* 4 Exam Families Quick Comparison Cards */}
          <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
            {[
              { id: 'hsk', icon: '🀄', title: 'HSK 1–9 (CTI 3.0)', badge: '1,314 Đề', pts: '200 / 300 / IRT 100', time: '40p → 200p', who: 'Du học Trung Quốc, học bổng CSC, công việc Hoa ngữ.' },
              { id: 'ielts', icon: '🏆', title: 'IELTS Quốc Tế', badge: '500+ Đề', pts: 'Band 0.0 – 9.0', time: '165 phút', who: 'Du học Anh/Úc/Mỹ/Canada, định cư quốc tế, miễn thi.' },
              { id: 'toeic', icon: '💼', title: 'TOEIC 7-Part · Topic', badge: '500+ Đề', pts: '10 – 990 Điểm', time: '120 phút', who: 'Xin việc doanh nghiệp quốc tế, chuẩn đầu ra đại học.' },
              { id: 'vstep', icon: '🇻🇳', title: 'VSTEP B1–C1', badge: '500+ Đề', pts: '0.0 – 10.0', time: '172 phút', who: 'Tốt nghiệp ĐH/Thạc sĩ/Tiến sĩ, thi công chức tại VN.' }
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
          <TimerSimulatorWidget onOpenExam={navigateDeep} />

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
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => navigateDeep({ tab: 'chinese_dict', zhSection: 'exams', hskHub: 'cbt' })}
                  className="px-3 py-1.5 rounded-lg bg-[#8B1E24] hover:bg-[#A61C22] border border-[#F5D38A]/60 text-[#FFF8E7] text-xs font-black cursor-pointer"
                >
                  Mở Phòng Thi HSK →
                </button>
                <button
                  type="button"
                  onClick={() => navigateDeep({ tab: 'chinese_theory' })}
                  className="px-3 py-1.5 rounded-lg bg-[#211A30] hover:bg-[#312648] border border-amber-400/50 text-[#F5D38A] text-xs font-black cursor-pointer"
                >
                  Lý Thuyết HSK →
                </button>
              </div>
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
                  <div className="text-[11px] text-slate-300 mt-0.5">{activeHskDetail.syllables}</div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3 py-1 rounded-lg bg-[#8B1E24] border border-[#F5D38A]/50 text-[#FFF8E7] text-xs font-mono font-black">
                    {activeHskDetail.vocab}
                  </span>
                  {activeHskDetail.linkedTab && (
                    <button
                      type="button"
                      onClick={() => navigateDeep(activeHskDetail.linkedTab)}
                      className="px-3 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-black cursor-pointer"
                    >
                      {activeHskDetail.linkedTab.label} →
                    </button>
                  )}
                </div>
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
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => navigateDeep({ tab: 'english_exams', enTrack: 'ielts' })}
                  className="px-3 py-1.5 rounded-lg bg-[#BE123C] hover:bg-[#9F1239] text-white text-xs font-black cursor-pointer"
                >
                  Thi IELTS Ngay (500 Đề) →
                </button>
                <button
                  type="button"
                  onClick={() => navigateDeep({ tab: 'english_theory' })}
                  className="px-3 py-1.5 rounded-lg bg-[#211A30] border border-sky-400/50 text-sky-200 text-xs font-black cursor-pointer"
                >
                  Lý Thuyết Anh →
                </button>
              </div>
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
              <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                <div className="p-2.5 rounded-lg bg-black/35 border border-white/10">
                  <div className="font-mono font-black text-emerald-300">Đuôi .25 → .5</div>
                  <div className="text-slate-300 mt-0.5">6.25 → <strong>Band 6.5</strong></div>
                </div>
                <div className="p-2.5 rounded-lg bg-black/35 border border-white/10">
                  <div className="font-mono font-black text-amber-300">Đuôi .75 → +1.0</div>
                  <div className="text-slate-300 mt-0.5">6.75 → <strong>Band 7.0</strong></div>
                </div>
                <div className="p-2.5 rounded-lg bg-black/35 border border-white/10">
                  <div className="font-mono font-black text-sky-300">Đuôi .125 → .0</div>
                  <div className="text-slate-300 mt-0.5">6.125 → <strong>Band 6.0</strong></div>
                </div>
                <div className="p-2.5 rounded-lg bg-black/35 border border-white/10">
                  <div className="font-mono font-black text-rose-300">Đuôi .625 → .5</div>
                  <div className="text-slate-300 mt-0.5">6.625 → <strong>Band 6.5</strong></div>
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
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => navigateDeep({ tab: 'english_exams', enTrack: 'toeic' })}
                  className="px-3 py-1.5 rounded-lg bg-[#0F294A] hover:bg-[#193b68] border border-sky-400/50 text-white text-xs font-black cursor-pointer"
                >
                  Thi TOEIC Ngay (500 Đề) →
                </button>
                <button
                  type="button"
                  onClick={() => navigateDeep({ tab: 'english_exams', enTrack: 'toeic', enPhotoMode: 'exam' })}
                  className="px-3 py-1.5 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-black cursor-pointer"
                >
                  📸 Luyện Part 1 Theo Ảnh →
                </button>
              </div>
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
              <strong className="text-sky-300">💡 Quy tắc vàng quản lý 75 phút Reading TOEIC:</strong> Part 5 (10–12 phút) → Part 6 (8–10 phút) → Dành trọn <strong>53–55 phút cho Part 7</strong>. Trong Kids Academy Pro, mỗi bộ đề chuẩn hóa đúng <strong>100 câu độc nhất</strong> phân theo 25 chủ đề thực chiến với 100% phương án tiếng Anh!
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
                onClick={() => navigateDeep({ tab: 'english_exams', enTrack: 'vstep' })}
                className="px-3 py-1.5 rounded-lg bg-[#047857] hover:bg-[#059669] text-white text-xs font-black cursor-pointer"
              >
                Thi VSTEP Ngay (500 Đề) →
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

      {/* 8. TAB 6: 16 QUESTION TYPES ENCYCLOPEDIA & 10 TRAP BREAKERS */}
      {activeTab === 'formats' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[#594626] bg-[#141022] p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-[#F5D38A]" />
                <h2 className="text-sm sm:text-base font-black text-white">
                  Từ Điển 16 Dạng Câu Hỏi Chính Thức (Có Ví Dụ Thật &amp; Nút Mở Đề Ngay)
                </h2>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'all', label: 'Tất cả (16)' },
                  { id: 'listening', label: '🎧 Nghe' },
                  { id: 'reading', label: '📖 Đọc' },
                  { id: 'writing', label: '✍️ Viết/Dịch' },
                  { id: 'speaking', label: '🎙️ Nói' }
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFormatSkillFilter(f.id)}
                    className={`px-2.5 py-1 rounded-lg border text-[11px] font-black cursor-pointer ${
                      formatSkillFilter === f.id
                        ? 'bg-[#F5D38A] text-[#3B171D] border-white'
                        : 'bg-black/35 text-slate-300 border-white/15 hover:border-amber-400/50'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div data-even-grid="true" className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {filteredFormats.map((ft) => (
                <div key={ft.id} className="p-3.5 rounded-xl bg-black/30 border border-white/10 hover:border-[#C99B3B]/60 transition-colors flex flex-col justify-between gap-2.5">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="px-2 py-0.5 rounded bg-[#8B1E24] border border-[#F5D38A]/40 text-[#FFF8E7] text-[10px] font-black">
                        {ft.exam} · {ft.skill}
                      </span>
                      <span className="text-[10.5px] font-mono text-sky-300 font-bold">
                        <Clock className="h-3 w-3 inline mr-0.5" />{ft.timeBudget}
                      </span>
                    </div>
                    <h3 className="text-xs sm:text-sm font-black text-[#F5D38A]">{ft.name}</h3>
                    <div className="p-2 rounded-lg bg-[#191326] border border-white/10 text-[11.5px] text-white font-medium leading-relaxed">
                      <strong>Ví dụ:</strong> {ft.example}
                    </div>
                    <div className="text-[11.5px] text-rose-200/95 leading-relaxed">
                      <strong>⚠️ Bẫy hay dính:</strong> {ft.trap}
                    </div>
                  </div>
                  {ft.link && (
                    <button
                      type="button"
                      onClick={() => navigateDeep(ft.link)}
                      className="self-start px-2.5 py-1 rounded-lg bg-emerald-950/70 hover:bg-emerald-800 border border-emerald-500/45 text-emerald-200 text-[11px] font-extrabold cursor-pointer inline-flex items-center gap-1"
                    >
                      <span>{ft.link.label}</span>
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* 10 Classic Trap-Breakers Matrix */}
          <div className="rounded-2xl border border-[#594626] bg-[#141022] overflow-hidden">
            <div className="px-4 py-3 bg-[#2c1118] border-b border-[#594626] text-xs sm:text-sm font-black text-[#FFF8E7] flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-rose-300" />
              <span>10 Cạm Bẫy Kinh Điển &amp; Cách Phá Bẫy Trong 3 Giây</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse min-w-[640px]">
                <thead>
                  <tr className="bg-black/40 text-[#F5D38A] border-b border-white/10">
                    <th className="px-3 py-2 font-black">Mảng</th>
                    <th className="px-3 py-2 font-black">Tên Cạm Bẫy</th>
                    <th className="px-3 py-2 font-black">Ví Dụ Bẫy Thật</th>
                    <th className="px-3 py-2 font-black">Cách Phá Bẫy Trong 3 Giây</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTraps.map((tr, idx) => (
                    <tr key={tr.id} className={idx % 2 === 0 ? 'bg-black/15 border-t border-white/5' : 'border-t border-white/5'}>
                      <td className="px-3 py-2 font-mono font-black text-sky-300 whitespace-nowrap">{tr.skill}</td>
                      <td className="px-3 py-2 font-bold text-white">{tr.name}</td>
                      <td className="px-3 py-2 text-rose-200">{tr.example}</td>
                      <td className="px-3 py-2 text-emerald-200 font-medium">{tr.fix}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 9. TAB 7: SYSTEM RULES, LIVE TIMER SIMULATOR, 8-TIER DIFFICULTY, QUIZ & FAQ */}
      {activeTab === 'rules' && (
        <div className="space-y-4">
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

          <TimerSimulatorWidget onOpenExam={navigateDeep} />

          {/* 8-Tier Difficulty Table (Live from EXAM_DIFFICULTY_TIERS) */}
          <div className="rounded-2xl border border-[#594626] bg-[#141022] overflow-hidden">
            <div className="px-4 py-3 bg-[#1E172E] border-b border-[#594626] text-xs sm:text-sm font-black text-[#FFF8E7]">
              🔥 Chi Tiết Thang Độ Khó 8 Cấp (Nguồn Chuẩn Trực Tiếp Từ Engine)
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

          <RuleSelfCheckQuizWidget />

          {/* Interactive FAQ Accordion (14 Q&As) */}
          <div className="rounded-2xl border border-[#594626] bg-[#141022] p-4 sm:p-5 space-y-3">
            <h2 className="text-sm sm:text-base font-black text-white flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-[#F5D38A]" />
              <span>Câu Hỏi Thường Gặp ({filteredFaqs.length} FAQ — Giải Đáp Dễ Hiểu)</span>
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

      {/* 10. TAB 8: ALL 12 VERIFIED ECOSYSTEM DEEP-LINKS */}
      {activeTab === 'links' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[#594626] bg-[#141022] p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Link2 className="h-4 w-4 text-[#F5D38A]" />
                <h2 className="text-sm sm:text-base font-black text-white">
                  Bản Đồ Liên Kết Toàn Bộ 12 Phân Hệ Khảo Thí &amp; Học Thuật
                </h2>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-500/40 text-emerald-200 text-[10.5px] font-black">
                Chạm 1 nút mở đúng phòng cần học!
              </span>
            </div>

            <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {filteredEcosystem.map((lk) => (
                <button
                  key={lk.id}
                  type="button"
                  data-guide-deep-link={lk.id}
                  onClick={() => navigateDeep(lk)}
                  className={`p-4 rounded-2xl border text-left cursor-pointer transition-colors hover:border-[#F5D38A] flex flex-col justify-between gap-2.5 ${TONE_BADGE_MAP[lk.tone] || TONE_BADGE_MAP.amber}`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-2xl leading-none">{lk.icon}</span>
                      <span className="px-2 py-0.5 rounded bg-black/40 border border-white/20 text-[10px] font-mono font-black text-white">
                        {lk.badge}
                      </span>
                    </div>
                    <h3 className="text-sm font-black text-white leading-snug">{lk.title}</h3>
                    <p className="text-xs opacity-90 leading-relaxed">{lk.desc}</p>
                  </div>
                  <div className="text-xs font-black text-[#F5D38A] flex items-center gap-1">
                    <span>Mở ngay</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                </button>
              ))}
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
