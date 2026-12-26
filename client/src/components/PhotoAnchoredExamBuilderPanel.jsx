import { useState, useMemo, useCallback } from 'react';
import {
  Camera,
  Play,
  BookOpen,
  Shuffle,
  Volume2,
  CheckCircle2,
  XCircle,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Sparkles,
  Award,
  X
} from 'lucide-react';
import {
  getPhotoExamCatalogStats,
  getMaster1000PhotoSeriesMeta,
  buildMaster1000SeriesExam,
  buildPhotoAnchoredHskExam,
  buildPhotoAnchoredEnglishExam,
  buildPhotoAnchoredExercisePack
} from '../services/photoAnchoredExamEngine.js';
import ExamVisualArtwork from './ExamVisualArtwork.jsx';
import ExamExplanationCard from './ExamExplanationCard.jsx';
import {
  speakEnglishInstant,
  speakEnglishDialogue,
  speakChineseWord,
  speakChineseDialogue,
  stopSpeaking
} from '../services/nativeSpeechEngine.js';

/**
 * PhotoAnchoredExamBuilderPanel (v68)
 * Interactive Studio turning ALL 1,031 verified unique real local photos (32 semantic domains)
 * into ultra-detailed, 100%-meaning-accurate CBT Exams AND Instant Photo Exercise Drills!
 *
 * Strictly zero-lag: no backdrop-filter, no infinite CSS loops, strictly EVEN responsive grids
 * (32 domains divides evenly by 2, 4, and 8 — zero orphan cards on ANY device!).
 */
export default function PhotoAnchoredExamBuilderPanel({
  lang = 'zh',
  defaultMode = 'exam',
  defaultTrack = 'toeic',
  defaultLevel = 3,
  onLaunchExam,
  onClose,
  addToast
}) {
  const isZh = lang === 'zh';
  const stats = useMemo(() => getPhotoExamCatalogStats(), []);
  const masterSeries = useMemo(() => getMaster1000PhotoSeriesMeta(), []);
  const [studioMode, setStudioMode] = useState(defaultMode); // 'exam' | 'drill'
  const [domainFilter, setDomainFilter] = useState('all');
  const [hskLevel, setHskLevel] = useState(Math.min(7, Math.max(1, Number(defaultLevel) || 3)));
  const [enTrack, setEnTrack] = useState(defaultTrack || 'toeic');
  const [questionCount, setQuestionCount] = useState(20);
  const [drillCount, setDrillCount] = useState(12);
  const [seed, setSeed] = useState(1);

  // Inline Interactive Drill State
  const [activeDrill, setActiveDrill] = useState(null);
  const [drillIdx, setDrillIdx] = useState(0);
  const [drillAnswers, setDrillAnswers] = useState({});
  const [drillFinished, setDrillFinished] = useState(false);

  const countOptions = studioMode === 'exam' ? [20, 40, 60, 100] : [12, 20, 32, 48];

  const handleLaunchCbt = useCallback((mode = 'exam') => {
    stopSpeaking();
    const built = isZh
      ? buildPhotoAnchoredHskExam({ domainFilter, level: hskLevel, questionCount, seed })
      : buildPhotoAnchoredEnglishExam({ track: enTrack, domainFilter, questionCount, seed });
    addToast?.(`Đã tạo đề ảnh thực tế ${built.questions.length} câu độc bản (0 lặp ảnh)!`, 'success');
    onLaunchExam?.(built, mode);
  }, [isZh, domainFilter, hskLevel, enTrack, questionCount, seed, onLaunchExam, addToast]);

  const handleStartDrill = useCallback((customSeed = null) => {
    stopSpeaking();
    const useSeed = customSeed ?? seed;
    const pack = buildPhotoAnchoredExercisePack({
      lang,
      domainFilter,
      count: drillCount,
      level: hskLevel,
      track: enTrack,
      seed: useSeed
    });
    setActiveDrill(pack);
    setDrillIdx(0);
    setDrillAnswers({});
    setDrillFinished(false);
  }, [lang, domainFilter, drillCount, hskLevel, enTrack, seed]);

  const handleRetryWrongDrill = useCallback(() => {
    if (!activeDrill) return;
    const wrongQs = activeDrill.questions.filter((q, i) => drillAnswers[i] !== q.correctIndex);
    if (wrongQs.length === 0) return;
    setActiveDrill({ ...activeDrill, id: `${activeDrill.id}_retry`, questions: wrongQs, count: wrongQs.length });
    setDrillIdx(0);
    setDrillAnswers({});
    setDrillFinished(false);
  }, [activeDrill, drillAnswers]);

  const handlePlayAudio = useCallback((q) => {
    if (!q?.audioText) return;
    stopSpeaking();
    if (isZh) {
      if (Array.isArray(q.dialogueTurns) && q.dialogueTurns.length > 0) {
        speakChineseDialogue(q.dialogueTurns, { rate: 0.94 });
      } else {
        speakChineseWord(q.audioText.replace(/^(男|女)：/gm, ''), '', { rate: 0.94 });
      }
    } else if (Array.isArray(q.audioTurns) && q.audioTurns.length > 0) {
      speakEnglishDialogue(q.audioTurns, { rate: 0.95 });
    } else {
      speakEnglishInstant(q.audioText, { rate: 0.95 });
    }
  }, [isZh]);

  const drillSummary = useMemo(() => {
    if (!activeDrill) return { total: 0, answered: 0, correct: 0 };
    const total = activeDrill.questions.length;
    let answered = 0;
    let correct = 0;
    activeDrill.questions.forEach((q, i) => {
      if (drillAnswers[i] !== undefined) {
        answered += 1;
        if (drillAnswers[i] === q.correctIndex) correct += 1;
      }
    });
    return { total, answered, correct };
  }, [activeDrill, drillAnswers]);

  const curDrillQ = activeDrill?.questions?.[drillIdx] || null;
  const curPicked = curDrillQ ? drillAnswers[drillIdx] : undefined;

  return (
    <section
      data-photo-exam-builder="true"
      className="rounded-2xl border-2 border-[#C99B3B]/70 bg-[#120F1D] p-4 sm:p-5 space-y-4 shadow-2xl text-[#FAF3E3]"
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#4B3A20] pb-3.5">
        <div className="space-y-1 min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md bg-[#8B1E24] border border-[#F5D38A]/50 text-[#FFF8E7] text-[10.5px] font-black uppercase tracking-wider flex items-center gap-1">
              <Camera className="h-3 w-3" />
              <span>Xưởng Đề Thi & Bài Tập Ảnh Thực Tế</span>
            </span>
            <span className="px-2 py-0.5 rounded-md bg-emerald-950/90 border border-emerald-500/50 text-emerald-200 text-[10.5px] font-extrabold font-mono">
              {stats.totalPhotos} Ảnh Độc Bản · {stats.domainCount} Chủ Đề
            </span>
          </div>
          <h3 className="text-base sm:text-lg font-black text-[#F5D38A] leading-snug">
            {isZh
              ? 'Tạo Bộ Đề Thi & Bài Tập HSK Gắn Ảnh 1-Đối-1 Đúng Nghĩa Tuyệt Đối'
              : 'Tạo Bộ Đề Thi & Bài Tập Tiếng Anh Gắn Ảnh 1-Đối-1 Đúng Nghĩa Tuyệt Đối'}
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            Mỗi câu hỏi gắn trực tiếp với <strong>1 bức ảnh thật duy nhất</strong> từ kho {stats.heroPhotos} ảnh HD + {stats.poolPhotos} ảnh WebP, kèm hội thoại đa vai, từ vựng Pinyin/EN–VI, ngữ pháp trọng tâm và giải thích chi tiết từng đáp án.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            data-exam-touch-btn="true"
            onClick={() => setSeed((s) => s + 1)}
            className="px-3 py-2 rounded-xl bg-[#211A30] hover:bg-[#312648] border border-[#C99B3B]/60 text-[#F5D38A] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
          >
            <Shuffle className="h-3.5 w-3.5" />
            <span>Bộ ảnh mới #{seed}</span>
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng xưởng đề ảnh thực tế"
              className="p-2 rounded-xl bg-[#211A30] hover:bg-[#3A2E52] border border-white/15 text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Mode Switcher — Strictly 2 EVEN Columns */}
      <div data-even-grid="true" className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => { setStudioMode('exam'); setActiveDrill(null); }}
          className={`p-3 rounded-xl border-2 text-left cursor-pointer transition-colors ${
            studioMode === 'exam'
              ? 'bg-[#8B1E24] border-[#F5D38A] text-[#FFF8E7] shadow-lg'
              : 'bg-[#1A1528] border-white/15 text-slate-200 hover:border-[#C99B3B]'
          }`}
        >
          <div className="text-xs sm:text-sm font-black flex items-center gap-1.5">
            <Award className="h-4 w-4 shrink-0" />
            <span>Tạo Bộ Đề Thi CBT</span>
          </div>
          <div className="text-[10.5px] opacity-85 mt-0.5">20 / 40 / 60 / 100 câu · Chấm điểm & Xuất Word</div>
        </button>

        <button
          type="button"
          onClick={() => setStudioMode('drill')}
          className={`p-3 rounded-xl border-2 text-left cursor-pointer transition-colors ${
            studioMode === 'drill'
              ? 'bg-emerald-800 border-emerald-300 text-white shadow-lg'
              : 'bg-[#1A1528] border-white/15 text-slate-200 hover:border-emerald-400'
          }`}
        >
          <div className="text-xs sm:text-sm font-black flex items-center gap-1.5">
            <Sparkles className="h-4 w-4 shrink-0" />
            <span>Luyện Bài Tập Nhanh</span>
          </div>
          <div className="text-[10.5px] opacity-85 mt-0.5">12 / 20 / 32 / 48 bài · Tự chấm & Giải thích ngay</div>
        </button>
      </div>

      {/* Inline Drill Runner */}
      {activeDrill && curDrillQ ? (
        <div className="rounded-2xl border border-[#594626] bg-[#161224] p-3.5 sm:p-4 space-y-4">
          {/* Drill Progress Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
            <div className="text-xs font-extrabold text-[#F5D38A]">
              Bài tập #{drillIdx + 1} / {drillSummary.total} · Đúng: <span className="text-emerald-300 font-mono">{drillSummary.correct}</span>/{drillSummary.answered}
            </div>
            <div className="flex items-center gap-2">
              {curDrillQ.skill === 'listening' && curDrillQ.audioText && (
                <button
                  type="button"
                  onClick={() => handlePlayAudio(curDrillQ)}
                  data-exam-touch-btn="true"
                  className="px-3 py-1.5 rounded-lg bg-[#8B1E24] hover:bg-[#a6262e] border border-[#F5D38A]/50 text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>Nghe Hội Thoại</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setActiveDrill(null)}
                className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold cursor-pointer"
              >
                Chọn lại chủ đề
              </button>
            </div>
          </div>

          {drillFinished ? (
            <div className="text-center space-y-4 py-6">
              <div className="inline-flex items-center justify-center h-16 w-16 rounded-2xl bg-emerald-900/60 border-2 border-emerald-400 text-emerald-300 text-2xl font-black font-mono">
                {Math.round((drillSummary.correct / Math.max(1, drillSummary.total)) * 100)}%
              </div>
              <div className="space-y-1">
                <h4 className="text-lg font-black text-[#F5D38A]">Hoàn Thành Bộ Bài Tập Ảnh Thực Tế!</h4>
                <p className="text-sm text-slate-300">
                  Bạn trả lời đúng <strong className="text-emerald-300">{drillSummary.correct}/{drillSummary.total}</strong> câu độc bản.
                </p>
              </div>
              <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-w-md mx-auto">
                {drillSummary.correct < drillSummary.total ? (
                  <button
                    type="button"
                    onClick={handleRetryWrongDrill}
                    className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>Làm Lại {drillSummary.total - drillSummary.correct} Câu Sai</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleLaunchCbt('exam')}
                    className="px-4 py-2.5 rounded-xl bg-[#8B1E24] hover:bg-[#a6262e] text-white font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Award className="h-4 w-4" />
                    <span>Thử Sức Đề Thi CBT</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => { const ns = seed + 1; setSeed(ns); handleStartDrill(ns); }}
                  className="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Shuffle className="h-4 w-4" />
                  <span>Bộ Ảnh Mới Khác</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
              {/* Left: Full 16:9 Zero-Crop Photo + Optional Reading Passage */}
              <div className="space-y-2">
                <ExamVisualArtwork visual={curDrillQ.visual} compact={false} paperMode={false} />
                {(curDrillQ.passageZh || curDrillQ.passageEn) && (
                  <div className="rounded-xl border border-amber-500/35 bg-[#1b1526] p-3 space-y-1 text-xs">
                    <div className="font-extrabold text-amber-300">
                      {isZh ? '📖 阅读材料 · Văn bản đọc hiểu:' : '📖 Reading Excerpt:'}
                    </div>
                    <div className="whitespace-pre-line text-slate-100 leading-relaxed" style={isZh ? { fontFamily: 'var(--font-zh)' } : undefined}>
                      {curDrillQ.passageZh || curDrillQ.passageEn}
                    </div>
                  </div>
                )}
                {curPicked !== undefined && curDrillQ.skill === 'listening' && curDrillQ.audioText && (
                  <div className="rounded-xl border border-sky-500/30 bg-[#10192b] p-3 space-y-1 text-xs">
                    <div className="font-extrabold text-sky-300">🎧 Nội dung hội thoại / Script:</div>
                    <div className="whitespace-pre-line text-slate-100 leading-relaxed">
                      {curDrillQ.transcriptZh || curDrillQ.transcript || curDrillQ.audioText}
                    </div>
                  </div>
                )}
              </div>

              {/* Right: Prompt, Options A-D, Instant Feedback & Vocab */}
              <div className="space-y-3">
                <div className="rounded-xl border border-[#4B3A20] bg-[#1E1830] p-3.5 space-y-1.5">
                  <div className="text-[10.5px] font-extrabold text-amber-300 uppercase tracking-wide">
                    {curDrillQ.section}
                  </div>
                  <div className="text-sm sm:text-base font-black text-white leading-snug">
                    {isZh ? curDrillQ.promptZh : curDrillQ.promptEn}
                  </div>
                  <div className="text-xs text-slate-300 leading-snug">
                    {curDrillQ.promptVi}
                  </div>
                </div>

                {/* Canonical Option Objects A-D (safe fallback for strings) */}
                <div className="grid grid-cols-1 gap-2">
                  {(curDrillQ.options || []).map((opt, oi) => {
                    const isPicked = curPicked === oi;
                    const isRight = oi === curDrillQ.correctIndex;
                    const revealed = curPicked !== undefined;
                    const optText = typeof opt === 'string' ? opt : (opt?.text || '');
                    const optPinyin = typeof opt === 'object' ? (opt?.pinyin || '') : '';
                    const optVi = typeof opt === 'object' ? (opt?.vi || '') : '';
                    const letter = (typeof opt === 'object' && opt?.id) ? opt.id : String.fromCharCode(65 + oi);
                    let cls = 'bg-[#1D182C] border-white/15 text-slate-100 hover:border-[#F5D38A]/70';
                    if (revealed && isRight) cls = 'bg-emerald-950/90 border-emerald-400 text-emerald-100';
                    else if (revealed && isPicked && !isRight) cls = 'bg-rose-950/90 border-rose-400 text-rose-100';
                    return (
                      <button
                        key={letter || oi}
                        type="button"
                        data-exam-touch-btn="true"
                        disabled={revealed}
                        onClick={() => setDrillAnswers((prev) => ({ ...prev, [drillIdx]: oi }))}
                        className={`w-full px-3.5 py-2.5 rounded-xl border-2 text-left text-xs sm:text-sm font-bold flex items-center gap-2.5 transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                      >
                        <span className="h-6 w-6 rounded-full bg-black/30 border border-white/25 flex items-center justify-center text-[11px] font-black shrink-0">
                          {letter}
                        </span>
                        <div className="flex-1 min-w-0">
                          <div className="leading-snug" style={isZh ? { fontFamily: 'var(--font-zh)' } : undefined}>{optText}</div>
                          {((isZh && hskLevel <= 2 && optPinyin) || (revealed && (optPinyin || optVi))) && (
                            <div className="text-[11px] font-semibold text-amber-200/90 mt-0.5 leading-snug">
                              {optPinyin}{revealed && optVi ? `${optPinyin ? ' · ' : ''}${optVi}` : ''}
                            </div>
                          )}
                        </div>
                        {revealed && isRight && <CheckCircle2 className="h-4 w-4 text-emerald-300 shrink-0" />}
                        {revealed && isPicked && !isRight && <XCircle className="h-4 w-4 text-rose-300 shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                {/* Instant Rich Feedback (Formatted Dual-Theme Card — Zero Raw Asterisks!) */}
                {curPicked !== undefined && (
                  <div className="space-y-2">
                    <ExamExplanationCard
                      question={curDrillQ}
                      isCorrect={curPicked === curDrillQ.correctIndex}
                      correctLabel={String.fromCharCode(65 + curDrillQ.correctIndex)}
                      paperMode={false}
                      lang={isZh ? 'zh' : 'en'}
                    />
                    {Array.isArray(curDrillQ.vocabHighlights) && curDrillQ.vocabHighlights.length > 0 && (
                      <div className="grid grid-cols-2 gap-1.5">
                        {curDrillQ.vocabHighlights.slice(0, 4).map((v, vi) => (
                          <button
                            key={vi}
                            type="button"
                            onClick={() => isZh ? speakChineseWord(v.zh || '', '', { rate: 0.94 }) : speakEnglishInstant(v.term || '', { rate: 0.95 })}
                            className="rounded-lg bg-[#1A1528] hover:bg-[#27203A] border border-white/15 px-2.5 py-1.5 text-left cursor-pointer"
                          >
                            <div className="text-xs font-black text-[#F5D38A] truncate">{v.zh || v.term}</div>
                            <div className="text-[10.5px] text-slate-300 truncate">{v.py ? `${v.py} · ` : ''}{v.vi || v.meaning}</div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Navigation */}
                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    data-exam-touch-btn="true"
                    disabled={drillIdx === 0}
                    onClick={() => setDrillIdx((i) => Math.max(0, i - 1))}
                    className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-white text-xs font-extrabold flex items-center gap-1 cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span>Câu trước</span>
                  </button>

                  {drillIdx < drillSummary.total - 1 ? (
                    <button
                      type="button"
                      data-exam-touch-btn="true"
                      onClick={() => setDrillIdx((i) => Math.min(drillSummary.total - 1, i + 1))}
                      className="px-4 py-2 rounded-xl bg-[#8B1E24] hover:bg-[#a6262e] text-white text-xs font-extrabold flex items-center gap-1 cursor-pointer"
                    >
                      <span>Câu tiếp theo</span>
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      data-exam-touch-btn="true"
                      onClick={() => setDrillFinished(true)}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black flex items-center gap-1 cursor-pointer"
                    >
                      <Award className="h-4 w-4" />
                      <span>Xem Tổng Kết</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Configuration & 32-Domain Visual Picker */
        <div className="space-y-4">
          <div data-even-grid="true" className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* Level / Track Selector */}
            <div className="rounded-xl border border-white/10 bg-[#1A1528] p-3 space-y-2">
              <div className="text-[11px] font-extrabold text-[#F5D38A] uppercase">
                {isZh ? 'Chọn cấp độ HSK' : 'Chọn chuẩn chứng chỉ Tiếng Anh'}
              </div>
              {isZh ? (
                <div className="grid grid-cols-4 gap-1.5">
                  {[1, 2, 3, 4, 5, 6, 7].map((lv) => (
                    <button
                      key={lv}
                      type="button"
                      onClick={() => setHskLevel(lv)}
                      className={`py-2 rounded-lg text-xs font-black border cursor-pointer ${
                        hskLevel === lv
                          ? 'bg-[#8B1E24] border-[#F5D38A] text-white'
                          : 'bg-[#120F1D] border-white/15 text-slate-300 hover:border-[#C99B3B]'
                      }`}
                    >
                      {lv === 7 ? 'HSK 7–9' : `HSK ${lv}`}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setHskLevel(3)}
                    className="py-2 rounded-lg text-[10px] font-bold border border-emerald-500/40 bg-emerald-950/50 text-emerald-200 cursor-pointer"
                  >
                    Chuẩn 3.0
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'ielts', label: 'IELTS', sub: 'Band 0–9' },
                    { id: 'toeic', label: 'TOEIC', sub: '10–990đ' },
                    { id: 'vstep', label: 'VSTEP', sub: 'B1–C1' }
                  ].map((tr) => (
                    <button
                      key={tr.id}
                      type="button"
                      onClick={() => setEnTrack(tr.id)}
                      className={`py-2 rounded-lg border text-center cursor-pointer ${
                        enTrack === tr.id
                          ? 'bg-[#0F294A] border-sky-400 text-white'
                          : 'bg-[#120F1D] border-white/15 text-slate-300 hover:border-sky-400/60'
                      }`}
                    >
                      <div className="text-xs font-black">{tr.label}</div>
                      <div className="text-[10px] opacity-80">{tr.sub}</div>
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setSeed((s) => s + 1)}
                    className="py-2 rounded-lg border border-emerald-500/40 bg-emerald-950/50 text-emerald-200 text-center cursor-pointer hover:border-emerald-300"
                  >
                    <div className="text-xs font-black">Đổi Ảnh</div>
                    <div className="text-[10px] opacity-85">Bộ #{seed}</div>
                  </button>
                </div>
              )}
            </div>

            {/* Question Count Selector — Strictly 4 EVEN Options */}
            <div className="rounded-xl border border-white/10 bg-[#1A1528] p-3 space-y-2">
              <div className="text-[11px] font-extrabold text-[#F5D38A] uppercase">
                Số câu hỏi độc bản (0 lặp ảnh trong cùng bộ)
              </div>
              <div className="grid grid-cols-4 gap-2">
                {countOptions.map((n) => {
                  const active = (studioMode === 'exam' ? questionCount : drillCount) === n;
                  return (
                    <button
                      key={n}
                      type="button"
                      onClick={() => studioMode === 'exam' ? setQuestionCount(n) : setDrillCount(n)}
                      className={`py-2 rounded-lg border text-center cursor-pointer ${
                        active
                          ? 'bg-amber-400 border-amber-200 text-slate-950 font-black'
                          : 'bg-[#120F1D] border-white/15 text-slate-200 font-bold hover:border-amber-400/60'
                      }`}
                    >
                      <div className="text-sm font-mono font-black">{n}</div>
                      <div className="text-[10px]">câu ảnh</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Domain Filter Strip + Strictly EVEN 32-Domain Thumbnail Grid (2 / 4 / 8 cols = 0 orphans!) */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-extrabold text-[#F5D38A]">
                Chọn Chủ Đề Hình Ảnh ({domainFilter === 'all' ? 'Tất cả 32 chủ đề · 1.031 ảnh' : stats.domains.find((d) => d.id === domainFilter)?.labelVi})
              </div>
              <button
                type="button"
                onClick={() => setDomainFilter('all')}
                className={`px-3 py-1 rounded-lg text-[11px] font-extrabold border cursor-pointer ${
                  domainFilter === 'all'
                    ? 'bg-emerald-700 border-emerald-300 text-white'
                    : 'bg-[#1A1528] border-white/15 text-slate-300 hover:border-emerald-400'
                }`}
              >
                Tất cả 32 chủ đề (Khuyên dùng)
              </button>
            </div>

            <div data-even-grid="true" className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-2 max-h-[290px] overflow-y-auto pr-1">
              {stats.domains.map((dom) => {
                const selected = domainFilter === dom.id;
                return (
                  <button
                    key={dom.id}
                    type="button"
                    onClick={() => setDomainFilter(dom.id)}
                    className={`rounded-xl border overflow-hidden text-left cursor-pointer transition-colors ${
                      selected
                        ? 'border-amber-300 bg-[#2a1f16] ring-1 ring-amber-300'
                        : 'border-white/15 bg-[#181426] hover:border-[#C99B3B]'
                    }`}
                  >
                    <div className="aspect-video w-full bg-black overflow-hidden">
                      <img
                        src={dom.previewUrl}
                        alt={dom.labelVi}
                        loading="lazy"
                        className="w-full h-full object-cover block"
                      />
                    </div>
                    <div className="p-1.5">
                      <div className="text-[10.5px] font-extrabold text-white truncate">{dom.labelVi}</div>
                      <div className="text-[9.5px] font-mono text-amber-300">{dom.count} ảnh</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Primary Launch CTA Buttons — Strictly 2 EVEN Columns */}
          <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            {studioMode === 'exam' ? (
              <>
                <button
                  type="button"
                  data-exam-touch-btn="true"
                  onClick={() => handleLaunchCbt('exam')}
                  className="px-4 py-3 rounded-xl bg-[#8B1E24] hover:bg-[#a6262e] border-2 border-[#F5D38A] text-[#FFF8E7] text-xs sm:text-sm font-black flex items-center justify-center gap-2 cursor-pointer shadow-lg"
                >
                  <Play className="h-4 w-4" />
                  <span>Bắt Đầu Thi CBT ({questionCount} Câu Ảnh Thực Tế)</span>
                </button>
                <button
                  type="button"
                  data-exam-touch-btn="true"
                  onClick={() => handleLaunchCbt('practice')}
                  className="px-4 py-3 rounded-xl bg-[#211A30] hover:bg-[#312648] border-2 border-[#C99B3B]/70 text-[#F5D38A] text-xs sm:text-sm font-black flex items-center justify-center gap-2 cursor-pointer"
                >
                  <BookOpen className="h-4 w-4" />
                  <span>Vào Phòng Luyện Có Giải Thích Ngay</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  data-exam-touch-btn="true"
                  onClick={() => handleStartDrill()}
                  className="px-4 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-600 border-2 border-emerald-300 text-white text-xs sm:text-sm font-black flex items-center justify-center gap-2 cursor-pointer shadow-lg"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Mở {drillCount} Bài Tập Theo Ảnh Ngay</span>
                </button>
                <button
                  type="button"
                  data-exam-touch-btn="true"
                  onClick={() => { const ns = seed + 1; setSeed(ns); handleStartDrill(ns); }}
                  className="px-4 py-3 rounded-xl bg-[#211A30] hover:bg-[#312648] border-2 border-emerald-400/50 text-emerald-200 text-xs sm:text-sm font-black flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Shuffle className="h-4 w-4" />
                  <span>Trộn Bộ {drillCount} Ảnh Mới Ngẫu Nhiên</span>
                </button>
              </>
            )}
          </div>

          {/* Complete 10 × 100 = 1,000 Unique Photos Master Series (0 Overlap Across All 10 Exams!) */}
          <div className="rounded-xl border border-[#C99B3B]/50 bg-[#171224] p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-black text-[#F5D38A]">
                👑 Chuỗi 10 Đề Phủ Trọn 1.000 Ảnh Thực Tế (10 × 100 = 1.000 Câu · 0 Lặp Xuyên Suốt)
              </div>
              <span className="px-2 py-0.5 rounded bg-emerald-950/80 border border-emerald-500/40 text-[10px] font-bold text-emerald-200">
                {isZh
                  ? `Cấu trúc CTI HSK ${hskLevel === 7 ? '7–9' : hskLevel} · 100% Chữ Hán (汉字)`
                  : enTrack === 'toeic'
                  ? 'ETS TOEIC 7-Part (P1–P7) · 100% EN'
                  : enTrack === 'ielts'
                  ? 'Cambridge IELTS 4-Skill · 100% EN'
                  : 'MOET VSTEP B1–C1 · 100% EN'}
              </span>
            </div>
            <div data-even-grid="true" className="grid grid-cols-2 md:grid-cols-5 gap-2">
              {masterSeries.map((s) => (
                <button
                  key={s.part}
                  type="button"
                  data-master1000-part={s.part}
                  onClick={() => {
                    stopSpeaking();
                    const built = buildMaster1000SeriesExam({
                      part: s.part,
                      lang,
                      level: hskLevel,
                      track: enTrack
                    });
                    addToast?.(`Mở Đề ${s.part}/10 — 100 ảnh độc bản (#${s.startPhoto}–#${s.endPhoto})`, 'success');
                    onLaunchExam?.(built, studioMode === 'drill' ? 'practice' : 'exam');
                  }}
                  className="rounded-xl border border-white/15 hover:border-amber-300 bg-[#110e1b] overflow-hidden text-left cursor-pointer transition-colors"
                >
                  <div className="aspect-video w-full bg-black overflow-hidden">
                    <img src={s.previewUrl} alt={`Đề ${s.part}/10`} loading="lazy" className="w-full h-full object-cover block" />
                  </div>
                  <div className="p-2 space-y-0.5">
                    <div className="text-[11px] font-black text-[#F5D38A]">Đề {s.part}/10 · 100 câu</div>
                    <div className="text-[10px] font-mono text-slate-300">Ảnh #{s.startPhoto}–#{s.endPhoto} · {s.domainCount} chủ đề</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
