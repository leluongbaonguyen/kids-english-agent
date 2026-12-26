import { useState, useMemo, useEffect, useCallback, useRef, memo } from 'react';
import {
  Award,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Clock,
  Play,
  RotateCcw,
  Search,
  Volume2,
  ArrowLeft,
  Flag,
  Sparkles,
  Trash2,
  BarChart3,
  Shuffle,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Mic,
  Square,
  Lightbulb,
  Sliders,
  Globe,
  FileText
} from 'lucide-react';
import {
  ENGLISH_TRACK_META,
  ENGLISH_SKILL_META,
  ENGLISH_TOPICS_25,
  ENGLISH_CBT_EVENT,
  getEnglishExamCatalog,
  getAllEnglishExamsSummary,
  buildOfficialEnglishSectionTimers,
  evaluateEnglishQuestion,
  computeEnglishExamScore,
  countEnglishWords
} from '../constants/englishExamsBlueprint.js';
import { buildEnglishExamFromMeta } from '../services/englishExamContentBank.js';
import {
  loadEnglishCbtHistory,
  getBestEnglishScoreById,
  recordEnglishCbtAttempt,
  deleteEnglishCbtAttempt,
  loadEnglishWrongBook,
  removeEnglishWrongItem,
  clearEnglishWrongBook,
  buildEnglishWrongBookDrill
} from '../services/englishExamStorageService.js';
import { speakEnglishInstant, stopSpeaking } from '../services/nativeSpeechEngine.js';
import { playExamBellCue } from '../services/examAudioStudio.js';
import {
  startUniversalSpeechCapture,
  listAudioInputDevices,
  scanAndSelectWorkingMic,
  getPreferredMicDeviceId,
  setPreferredMicDeviceId,
  getRawMicMode,
  setRawMicMode
} from '../services/speechCaptureEngine.js';
import { SpeechPronunciationReportCard } from './SpeechAssessmentStudio.jsx';
import ExamAudioPlayerBar from './ExamAudioPlayerBar.jsx';
import ExamVisualArtwork from './ExamVisualArtwork.jsx';
import {
  CoVietMeanderStrip,
  CoVietRedSeal,
  CoVietCornerFrame,
  CoVietLiveTimerStrip,
  CoVietTimeReportTable
} from './CoVietExamDecor.jsx';
import { scrollToTop, scrollToVocabCards } from '../utils/scrollHelper.js';
import { openGlobalMistakeNotebook } from '../services/mistakeNotebookService.js';
import { saveAutopilotResume } from '../services/systemAutopilotEngine.js';

const EXAMS_PER_PAGE = 16; // Strict multiple of 2 & 4 (zero orphan rows!)

const TRACK_EXAM_CHROME = {
  ielts: {
    barBg: 'bg-[#1E293B] border-slate-700',
    brandBadge: 'bg-[#BE123C] text-white',
    brandText: 'IELTS · COMPUTER-DELIVERED TEST',
    accentBtn: 'bg-[#BE123C] hover:bg-[#9F1239] text-white',
    activeChip: 'bg-[#BE123C] text-white border-[#BE123C]',
    certHeader: 'from-[#1E293B] to-[#334155]'
  },
  toeic: {
    barBg: 'bg-[#0F294A] border-[#1E3A5F]',
    brandBadge: 'bg-[#0284C7] text-white',
    brandText: 'ETS TOEIC® · LISTENING & READING CBT',
    accentBtn: 'bg-[#0F294A] hover:bg-[#1E3A5F] text-white',
    activeChip: 'bg-[#0F294A] text-white border-[#0F294A]',
    certHeader: 'from-[#0F294A] to-[#1E3A8A]'
  },
  vstep: {
    barBg: 'bg-[#0B3B69] border-[#155E95]',
    brandBadge: 'bg-[#047857] text-white',
    brandText: 'MOET VSTEP.3-5 · BÀI THI TIẾNG ANH 6 BẬC',
    accentBtn: 'bg-[#0B3B69] hover:bg-[#092d52] text-white',
    activeChip: 'bg-[#0B3B69] text-white border-[#0B3B69]',
    certHeader: 'from-[#0B3B69] to-[#065F46]'
  }
};

const EnglishExamCard = memo(function EnglishExamCard({ exam, best, trackMeta, onSelect }) {
  return (
    <div
      data-exam-card="true"
      className="rounded-2xl border border-slate-700/80 hover:border-amber-400/70 bg-[#121626] p-4 flex flex-col justify-between gap-3 transition-colors shadow-md"
    >
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-1.5">
          <span className="px-2 py-0.5 rounded-md bg-slate-800 border border-slate-600 text-[10.5px] font-extrabold text-slate-100 font-mono">
            {trackMeta.code} #{String(exam.examNumber).padStart(3, '0')}
          </span>
          {best ? (
            <span className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold border ${
              best.passed
                ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/50'
                : 'bg-amber-950/80 text-amber-200 border-amber-500/50'
            }`}>
              {best.headlineScore}
            </span>
          ) : (
            <span className="text-[10.5px] font-bold text-slate-400">{exam.targetBand}</span>
          )}
        </div>

        <h4 className="text-sm font-extrabold text-white leading-snug line-clamp-2">{exam.title}</h4>
        <p className="text-[11.5px] text-slate-300 font-medium leading-snug line-clamp-2">{exam.subtitle}</p>

        <div className="flex flex-wrap gap-1.5 pt-0.5">
          <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-[10px] font-bold text-sky-200">
            {exam.subFormat}
          </span>
          <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-[10px] font-bold text-slate-300">
            {exam.accent} Audio
          </span>
        </div>
      </div>

      <div className="pt-2.5 border-t border-slate-800 space-y-2">
        <div className="flex items-center justify-between text-[11px] text-slate-400 font-semibold">
          <span>100 câu (0 trùng) · {exam.durationMinutes}p</span>
          <span className="truncate max-w-[120px]">{exam.topicVi}</span>
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => onSelect(exam, 'exam')}
            className="px-2.5 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold flex items-center justify-center gap-1 cursor-pointer"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            <span>Thi Thử</span>
          </button>
          <button
            type="button"
            onClick={() => onSelect(exam, 'practice')}
            className="px-2.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-600 text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>Luyện Tập</span>
          </button>
        </div>
      </div>
    </div>
  );
});

const EnglishQuestionBody = memo(function EnglishQuestionBody({
  question,
  qIdx,
  answer,
  onChangeAnswer,
  submitted,
  examMode,
  fontScale,
  audioPlayCount,
  maxAudioPlays,
  onRecordAudioPlay,
  track,
  onOpenLongman,
  paperMode = true
}) {
  const qType = question.type || 'mcq';
  const chrome = TRACK_EXAM_CHROME[track] || TRACK_EXAM_CHROME.ielts;
  const isStrictExam = examMode === 'exam' && !submitted;
  const isPracticeInstant =
    submitted ||
    (examMode === 'practice' &&
      answer !== undefined &&
      answer !== null &&
      answer !== '' &&
      !(typeof answer === 'object' && !answer.text && !answer.recorded));

  const textSizeCls =
    fontScale === 'lg'
      ? 'text-[17px] sm:text-[18.5px] leading-[1.85]'
      : fontScale === 'sm'
      ? 'text-[13px] sm:text-[14px] leading-[1.7]'
      : 'text-[14.5px] sm:text-[15.5px] leading-[1.8]';

  const [showSample, setShowSample] = useState(false);
  const [aiBusy, setAiBusy] = useState(false);

  // Speaking Studio (Universal Speech Capture + Whisper 5-axis)
  const [recording, setRecording] = useState(false);
  const [scoringSpeech, setScoringSpeech] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [micSpectrum, setMicSpectrum] = useState(() => new Array(12).fill(0));
  const [micInterim, setMicInterim] = useState('');
  const [recError, setRecError] = useState('');
  const [timerSec, setTimerSec] = useState(0);
  const [timerPhase, setTimerPhase] = useState('idle');
  const [micDevices, setMicDevices] = useState([]);
  const [selectedMicId, setSelectedMicId] = useState(() => getPreferredMicDeviceId());
  const [rawMicMode, setRawMicModeState] = useState(() => getRawMicMode());
  const [scanningMic, setScanningMic] = useState(false);
  const [scanMsg, setScanMsg] = useState('');
  const captureRef = useRef(null);

  useEffect(() => {
    setShowSample(false);
    setRecError('');
    setMicInterim('');
    setTimerPhase('idle');
    setTimerSec(0);
    setScoringSpeech(false);
    if (captureRef.current) {
      try { captureRef.current.cancel?.(); } catch {}
      captureRef.current = null;
    }
    setRecording(false);
  }, [qIdx, question.id]);

  useEffect(() => {
    if (qType !== 'speaking') return undefined;
    let alive = true;
    listAudioInputDevices().then((list) => {
      if (alive) setMicDevices(list);
    });
    return () => { alive = false; };
  }, [qType]);

  useEffect(() => {
    if (timerPhase === 'idle' || timerSec <= 0) return undefined;
    const id = setInterval(() => {
      setTimerSec((s) => {
        if (s <= 1) {
          setTimerPhase('idle');
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerPhase, timerSec]);

  const startSpeakingRecording = async () => {
    setRecError('');
    setMicInterim('');
    const targetText = String(question.sampleAnswer || question.promptEn || '').trim();
    const maxMs = Math.min(120000, Math.max(15000, (Number(question.speakSec) || 60) * 1000));
    const speechLang = question.accent === 'UK' ? 'en-GB' : question.accent === 'AU' ? 'en-AU' : 'en-US';
    try {
      await playExamBellCue('record_start');
      setRecording(true);
      setTimerPhase('speak');
      setTimerSec(question.speakSec || 60);
      const handle = await startUniversalSpeechCapture({
        lang: speechLang,
        expectedText: targetText,
        autoStopOnSilence: false,
        maxDurationMs: maxMs,
        moduleId: `english_${track}_speaking`,
        deviceId: selectedMicId || undefined,
        rawAudio: rawMicMode,
        onLevel: setMicLevel,
        onSpectrum: setMicSpectrum,
        onInterim: setMicInterim,
        onPhase: (ph) => {
          if (ph === 'scoring') {
            setRecording(false);
            setScoringSpeech(true);
            setTimerPhase('idle');
          }
        },
        onFinish: (result) => {
          captureRef.current = null;
          setRecording(false);
          setScoringSpeech(false);
          setTimerPhase('idle');
          setMicLevel(0);
          playExamBellCue('record_stop');
          const r = result?.rubric || {};
          const toFive = (v) => Math.max(1, Math.min(5, Math.round((Number(v) || 72) / 20)));
          const prev = answer && typeof answer === 'object' ? answer : {};
          onChangeAnswer({
            ...prev,
            recorded: true,
            audioUrl: result?.audioUrl || prev.audioUrl || '',
            transcript: result?.transcript || '',
            speechReport: result || null,
            fluency: toFive(r.fluency ?? result?.score ?? 75),
            lexical: toFive(r.completeness ?? result?.score ?? 75),
            grammar: toFive(r.prosody ?? result?.score ?? 75),
            pronunciation: toFive(r.accuracy ?? result?.score ?? 75)
          });
        },
        onError: (msg) => {
          captureRef.current = null;
          setRecording(false);
          setScoringSpeech(false);
          setTimerPhase('idle');
          setMicLevel(0);
          setRecError(msg || 'Không thu được giọng nói — bấm "Tự Tìm Mic Sống" hoặc chọn tai nghe bên trên.');
        }
      });
      captureRef.current = handle;
    } catch (err) {
      setRecording(false);
      setScoringSpeech(false);
      setTimerPhase('idle');
      setRecError(err?.message || 'Chưa mở được Micro.');
    }
  };

  const stopSpeakingRecording = () => {
    if (captureRef.current) {
      try { captureRef.current.stop?.(); } catch {}
    } else {
      setRecording(false);
      setTimerPhase('idle');
    }
  };

  const handleAutoScanMic = async () => {
    if (scanningMic) return;
    setScanningMic(true);
    setScanMsg('Đang quét Micro trên máy (hãy nói "Hello testing" 2 giây)...');
    setRecError('');
    try {
      const res = await scanAndSelectWorkingMic({
        onProgress: (p) => setScanMsg(`Kiểm tra: ${p.label || 'Micro'} (${p.index}/${p.total})...`)
      });
      const updated = await listAudioInputDevices();
      setMicDevices(updated);
      if (res?.ok && res.selectedDeviceId) {
        setSelectedMicId(res.selectedDeviceId);
        setScanMsg(`Đã chọn Micro hoạt động tốt nhất: ${res.selectedLabel || 'Headset'}`);
      } else {
        setScanMsg(res?.messageVi || 'Chưa phát hiện tín hiệu Micro.');
      }
    } catch {
      setScanMsg('Không thể quét Micro lúc này.');
    } finally {
      setScanningMic(false);
    }
  };

  const askAiExaminer = async () => {
    const userText = String(answer?.text ?? answer ?? '').trim();
    if (!userText || aiBusy) return;
    setAiBusy(true);
    try {
      const { askGlobalAiTutor } = await import('../services/globalAiEngine.js');
      const prompt = [
        `Đóng vai giám khảo ${track.toUpperCase()} quốc tế, chấm chi tiết bài viết sau (${question.section}):`,
        `Đề bài: ${question.promptEn}`,
        `Bài làm thí sinh: "${userText}"`,
        `Chấm theo 4 tiêu chí chuẩn (Task Achievement/Response, Coherence & Cohesion, Lexical Resource, Grammatical Range & Accuracy).`,
        'Trình bày gọn bằng tiếng Việt: (1) Điểm mạnh, (2) 2–3 lỗi cần sửa kèm câu nâng Band 8.0/C1, (3) Ước lượng mức đạt 0–100%.'
      ].join('\n');
      const res = await askGlobalAiTutor({ query: prompt, mode: 'grammar_fix', activeTab: 'english_exams' });
      const pctMatch = res?.reply?.match(/(\d{2,3})\s*%/);
      const estRatio = pctMatch ? Math.max(0.25, Math.min(1, Number(pctMatch[1]) / 100)) : undefined;
      const prev = typeof answer === 'object' && answer !== null ? answer : { text: userText };
      onChangeAnswer({
        ...prev,
        text: userText,
        aiFeedback: res?.reply || 'Không nhận được phản hồi AI.',
        aiProvider: res?.providerLabel || 'AI Examiner',
        ...(estRatio !== undefined ? { aiScoreRatio: estRatio } : {})
      });
    } catch {
      const prev = typeof answer === 'object' && answer !== null ? answer : { text: userText };
      onChangeAnswer({
        ...prev,
        text: userText,
        aiFeedback: 'Giám khảo AI trực tuyến tạm chưa kết nối — hãy đối chiếu trực tiếp với bài mẫu Band 8.5 / C1 bên dưới.'
      });
    } finally {
      setAiBusy(false);
    }
  };

  const hasAudio = Boolean(
    (Array.isArray(question.audioTurns) && question.audioTurns.length > 0) || question.audioText
  );
  const hasLeftPane = Boolean(question.passageEn || question.visual);

  const panelCls = paperMode
    ? 'bg-white border-slate-300 text-slate-900'
    : 'bg-slate-900 border-slate-700 text-slate-100';
  const subPanelCls = paperMode
    ? 'bg-slate-50 border-slate-300 text-slate-800'
    : 'bg-slate-950 border-slate-700 text-slate-200';

  return (
    <div className={hasLeftPane ? 'grid grid-cols-1 lg:grid-cols-2 gap-5 items-start' : 'space-y-4'}>
      {/* LEFT PANE: OFFICIAL ACADEMIC READING PAPER / CHART / BUSINESS DOCUMENT */}
      {hasLeftPane && (
        <div className="space-y-3.5 lg:sticky lg:top-20">
          {question.visual && <ExamVisualArtwork visual={question.visual} />}
          {question.passageEn && (
            <div className={`rounded-xl border p-5 sm:p-6 space-y-3 shadow-sm ${panelCls}`}>
              <div className={`flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b ${paperMode ? 'border-slate-200' : 'border-slate-700'}`}>
                <div className="space-y-0.5">
                  <div className="text-[10.5px] font-extrabold uppercase tracking-wider text-slate-500">
                    Official Reading Text
                  </div>
                  {question.passageTitle && (
                    <h4 className={`text-base sm:text-lg font-extrabold font-serif ${paperMode ? 'text-slate-900' : 'text-white'}`}>
                      {question.passageTitle}
                    </h4>
                  )}
                </div>
                {!isStrictExam && (
                  <button
                    type="button"
                    onClick={() => speakEnglishInstant(question.passageEn.slice(0, 320), { accent: 'UK' })}
                    className={`px-2.5 py-1 rounded-md border text-[11px] font-bold cursor-pointer ${
                      paperMode ? 'bg-slate-50 hover:bg-slate-100 border-slate-300 text-slate-700' : 'bg-slate-800 border-slate-600 text-sky-200'
                    }`}
                  >
                    <Volume2 className="h-3 w-3 inline mr-1" /> Listen excerpt
                  </button>
                )}
              </div>
              <div className={`whitespace-pre-line font-serif ${textSizeCls}`}>
                {question.passageEn}
              </div>
            </div>
          )}
        </div>
      )}

      {/* RIGHT PANE: OFFICIAL QUESTION SHEET */}
      <div className="space-y-4 min-w-0">
        {hasAudio && (
          <ExamAudioPlayerBar
            lang="en"
            input={question.audioTurns ? { audioTurns: question.audioTurns } : question.audioText}
            transcript={question.transcript || question.audioText || ''}
            transcriptVi={question.transcriptVi || ''}
            accent={question.accent || 'UK'}
            introAnnouncement={question.audioIntroEn || ''}
            isStrictExam={isStrictExam && question.skill === 'listening'}
            maxPlays={maxAudioPlays}
            playCount={audioPlayCount}
            onRecordPlay={onRecordAudioPlay}
            submitted={submitted}
            resetKey={`${question.id || qIdx}-${examMode}`}
            paperMode={paperMode}
          />
        )}

        {/* Official Numbered Question Box */}
        <div className={`rounded-xl border p-4 sm:p-5 space-y-2 ${panelCls}`}>
          <div className={`flex flex-wrap items-center justify-between gap-2 pb-2 border-b ${paperMode ? 'border-slate-200' : 'border-slate-700'}`}>
            <div className="flex items-center gap-2 min-w-0">
              <span className={`px-2.5 py-0.5 rounded text-xs font-extrabold shrink-0 ${chrome.brandBadge}`}>
                Question {qIdx + 1}
              </span>
              <span className={`text-xs font-bold truncate ${paperMode ? 'text-slate-700' : 'text-slate-300'}`}>
                {question.section}
              </span>
            </div>
            {!isStrictExam && question.promptEn && (
              <button
                type="button"
                onClick={() => speakEnglishInstant(question.promptEn, { accent: question.accent || 'UK' })}
                className={`px-2 py-0.5 rounded-md border text-[11px] font-bold cursor-pointer inline-flex items-center gap-1 ${
                  paperMode ? 'bg-slate-50 hover:bg-slate-100 border-slate-300 text-slate-700' : 'bg-slate-800 border-slate-600 text-sky-200'
                }`}
              >
                <Volume2 className="h-3 w-3" />
                <span>Read</span>
              </button>
            )}
          </div>
          <div className={`font-semibold whitespace-pre-line pt-1 ${textSizeCls}`}>
            {question.promptEn}
          </div>
        </div>

        {/* 1. MCQ / TFNG / YNNG — Classic Optical Radio Bubbles */}
        {(qType === 'mcq' || qType === 'tfng' || qType === 'ynng' || qType === 'matching') && (
          <div
            data-even-grid="true"
            className={`grid grid-cols-1 ${(question.options || []).length === 3 || (question.options?.[0]?.text?.length || 0) > 48 ? '' : 'sm:grid-cols-2'} gap-2.5`}
          >
            {(question.options || []).map((opt, oIdx) => {
              const isSelected = answer === oIdx;
              const isCorrect = oIdx === question.correctIndex;
              const letter = opt.id || String.fromCharCode(65 + oIdx);
              let cls = paperMode
                ? 'border-slate-300 bg-white hover:border-slate-500 hover:bg-slate-50 text-slate-900'
                : 'border-slate-700 bg-slate-900 hover:border-slate-500 text-slate-100';
              let badgeCls = paperMode
                ? 'bg-slate-100 border-slate-300 text-slate-700'
                : 'bg-slate-800 border-slate-600 text-slate-200';

              if (submitted || (examMode === 'practice' && answer !== undefined && answer !== null)) {
                if (isCorrect) {
                  cls = paperMode ? 'border-emerald-600 bg-emerald-50 text-emerald-950' : 'border-emerald-500 bg-emerald-950/60 text-emerald-100';
                  badgeCls = 'bg-emerald-600 border-emerald-700 text-white';
                } else if (isSelected && !isCorrect) {
                  cls = paperMode ? 'border-rose-600 bg-rose-50 text-rose-950' : 'border-rose-500 bg-rose-950/60 text-rose-100';
                  badgeCls = 'bg-rose-600 border-rose-700 text-white';
                }
              } else if (isSelected) {
                cls = paperMode ? 'border-slate-900 bg-blue-50 text-slate-950' : 'border-amber-400 bg-amber-500/15 text-white';
                badgeCls = 'bg-slate-900 border-slate-900 text-white';
              }

              return (
                <button
                  key={opt.id || oIdx}
                  type="button"
                  disabled={submitted || (examMode === 'practice' && answer !== undefined && answer !== null)}
                  onClick={() => onChangeAnswer(oIdx)}
                  className={`p-3.5 rounded-xl border-2 text-left flex items-center gap-3 cursor-pointer transition-colors disabled:cursor-default ${cls}`}
                >
                  <span className={`w-8 h-8 rounded-full border flex items-center justify-center font-extrabold text-xs shrink-0 ${badgeCls}`}>
                    {letter}
                  </span>
                  <span className="text-sm font-semibold leading-snug flex-1">{opt.text}</span>
                  {(submitted || (examMode === 'practice' && answer !== undefined)) && isCorrect && (
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                  )}
                  {(submitted || (examMode === 'practice' && answer !== undefined)) && isSelected && !isCorrect && (
                    <XCircle className="h-5 w-5 text-rose-600 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* 2. GAP FILL */}
        {qType === 'gap_fill' && (
          <div className={`p-4 rounded-xl border space-y-2.5 ${panelCls}`}>
            {question.hintVi && !isStrictExam && (
              <div className={`text-xs font-semibold ${paperMode ? 'text-slate-600' : 'text-amber-200'}`}>
                Gợi ý: {question.hintVi}
              </div>
            )}
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                disabled={submitted}
                value={typeof answer === 'string' ? answer : ''}
                onChange={(e) => onChangeAnswer(e.target.value)}
                placeholder="Type your exact answer here..."
                className={`flex-1 px-4 py-2.5 rounded-lg border-2 text-base font-bold focus:outline-none ${
                  paperMode
                    ? 'bg-white border-slate-400 focus:border-slate-900 text-slate-900 placeholder-slate-400'
                    : 'bg-slate-950 border-slate-600 focus:border-amber-400 text-white placeholder-slate-500'
                }`}
              />
              {submitted && (
                <div className="px-3.5 py-2 rounded-lg bg-emerald-50 border border-emerald-400 text-xs font-bold text-emerald-900 flex items-center">
                  Official Key: <strong className="text-sm ml-1.5">{question.correctAnswer}</strong>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 3. WRITING TASK 1 & TASK 2 — Clean Word-Processor Exam Sheet */}
        {qType === 'writing' && (() => {
          const curText = String(answer?.text ?? answer ?? '');
          const words = countEnglishWords(curText);
          const minW = Number(question.minWords) || 150;
          const vocabList = Array.isArray(question.targetVocabulary) ? question.targetVocabulary : [];
          return (
            <div className={`p-4 rounded-xl border space-y-3 ${panelCls}`}>
              {vocabList.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-bold">Academic Cohesive Devices:</span>
                  {vocabList.map((vw) => {
                    const hit = curText.toLowerCase().includes(vw.toLowerCase());
                    return (
                      <button
                        key={vw}
                        type="button"
                        onClick={() => speakEnglishInstant(vw, { accent: 'UK' })}
                        className={`px-2.5 py-0.5 rounded border text-xs font-bold cursor-pointer ${
                          hit
                            ? 'bg-emerald-600 text-white border-emerald-700'
                            : paperMode ? 'bg-slate-100 text-slate-900 border-slate-300' : 'bg-slate-800 text-slate-200 border-slate-600'
                        }`}
                      >
                        {hit ? '✓ ' : ''}{vw}
                      </button>
                    );
                  })}
                </div>
              )}

              <textarea
                rows={minW >= 200 ? 10 : 7}
                disabled={submitted}
                value={curText}
                onChange={(e) => {
                  const prev = typeof answer === 'object' && answer !== null ? answer : {};
                  onChangeAnswer({ ...prev, text: e.target.value });
                }}
                placeholder={`Write your formal English response here (minimum ${minW} words)...`}
                className={`w-full p-4 rounded-lg border-2 text-sm sm:text-[15px] leading-relaxed focus:outline-none ${
                  paperMode
                    ? 'bg-[#FFFDF9] border-slate-300 focus:border-slate-900 text-slate-900 placeholder-slate-400'
                    : 'bg-slate-950 border-slate-700 focus:border-amber-400 text-white placeholder-slate-500'
                }`}
              />

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className={`font-extrabold font-mono ${words >= minW ? 'text-emerald-700' : 'text-amber-700'}`}>
                  Word Count: {words} / minimum {minW} words
                </span>

                <div className="flex items-center gap-2 flex-wrap">
                  {(!isStrictExam || submitted) && question.sampleAnswer && (
                    <button
                      type="button"
                      onClick={() => setShowSample((v) => !v)}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 text-xs font-bold cursor-pointer"
                    >
                      {showSample ? 'Ẩn bài mẫu' : 'Model Answer (Band 8.5 / C1)'}
                    </button>
                  )}

                  {words >= 20 && (!isStrictExam || submitted) && (
                    <button
                      type="button"
                      disabled={aiBusy}
                      onClick={askAiExaminer}
                      className={`px-3 py-1.5 rounded-lg text-xs font-extrabold flex items-center gap-1 cursor-pointer disabled:opacity-50 ${chrome.accentBtn}`}
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>{aiBusy ? 'AI Examiner đang chấm...' : 'Giám Khảo AI Chấm Band'}</span>
                    </button>
                  )}
                </div>
              </div>

              {answer?.aiFeedback && (
                <div className={`p-3.5 rounded-lg border text-xs whitespace-pre-line leading-relaxed space-y-1 ${subPanelCls}`}>
                  <div className="font-extrabold">Examiner Feedback ({answer.aiProvider || 'AI'}):</div>
                  <div>{answer.aiFeedback}</div>
                </div>
              )}

              {(showSample || submitted) && question.sampleAnswer && (
                <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-300 text-slate-900 space-y-2 text-xs leading-relaxed">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-extrabold text-emerald-900">Model Answer (Band 8.5 / C1 Standard):</span>
                    <button
                      type="button"
                      onClick={() => speakEnglishInstant(question.sampleAnswer.slice(0, 380), { accent: 'UK' })}
                      className="px-2.5 py-1 rounded bg-slate-900 text-white text-[11px] font-bold cursor-pointer"
                    >
                      <Volume2 className="h-3 w-3 inline mr-1" /> Listen Model
                    </button>
                  </div>
                  <div className="text-sm font-serif whitespace-pre-line leading-relaxed">{question.sampleAnswer}</div>
                </div>
              )}
            </div>
          );
        })()}

        {/* 4. SPEAKING STUDIO */}
        {qType === 'speaking' && (() => {
          const cur = answer && typeof answer === 'object' ? answer : {};
          return (
            <div className={`p-4 rounded-xl border space-y-3 ${panelCls}`}>
              <div className={`flex flex-wrap items-center gap-2 pb-2.5 border-b text-xs ${paperMode ? 'border-slate-200' : 'border-slate-700'}`}>
                <select
                  value={selectedMicId || 'auto'}
                  onChange={(e) => setSelectedMicId(setPreferredMicDeviceId(e.target.value))}
                  className={`flex-1 min-w-[180px] px-2.5 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                    paperMode ? 'bg-white border-slate-300 text-slate-900' : 'bg-slate-950 border-slate-700 text-white'
                  }`}
                >
                  <option value="auto">Tự chọn Micro phần cứng tốt nhất (Khuyên dùng)</option>
                  {micDevices.map((d) => (
                    <option key={d.deviceId} value={d.deviceId}>{d.label}</option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={scanningMic || recording}
                  onClick={handleAutoScanMic}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1 cursor-pointer disabled:opacity-45"
                >
                  <Search className="h-3.5 w-3.5" />
                  <span>{scanningMic ? 'Đang quét...' : 'Tự Tìm Mic Sống'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRawMicModeState(setRawMicMode(!rawMicMode))}
                  className={`px-2.5 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1 cursor-pointer ${
                    rawMicMode ? 'bg-amber-500 text-slate-950 border-amber-600' : 'bg-slate-100 text-slate-700 border-slate-300'
                  }`}
                >
                  <Sliders className="h-3.5 w-3.5" />
                  <span>Thu Thô</span>
                </button>
              </div>

              {scanMsg && (
                <div className="p-2.5 rounded-lg bg-blue-50 border border-blue-200 text-xs text-blue-900 font-semibold">
                  {scanMsg}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  {!recording ? (
                    <button
                      type="button"
                      disabled={submitted || scoringSpeech}
                      onClick={startSpeakingRecording}
                      className={`px-4 py-2 rounded-lg text-xs font-extrabold flex items-center gap-1.5 cursor-pointer disabled:opacity-45 ${chrome.accentBtn}`}
                    >
                      <Mic className="h-4 w-4" />
                      <span>{scoringSpeech ? 'AI Whisper đang chấm 5 trục...' : `Ghi Âm & Chấm AI (${question.speakSec || 60}s)`}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={stopSpeakingRecording}
                      className="px-4 py-2 rounded-lg bg-amber-500 text-slate-950 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Square className="h-3.5 w-3.5 fill-current" />
                      <span>Dừng &amp; Chấm ({timerSec}s)</span>
                    </button>
                  )}

                  {!recording && !submitted && (
                    <button
                      type="button"
                      onClick={() => {
                        setTimerPhase('prep');
                        setTimerSec(question.prepSec || 60);
                      }}
                      className="px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 text-xs font-bold cursor-pointer"
                    >
                      Đếm giờ chuẩn bị ({question.prepSec || 60}s)
                    </button>
                  )}
                </div>

                {timerPhase === 'prep' && timerSec > 0 && (
                  <span className="px-2.5 py-1 rounded bg-slate-900 text-white text-xs font-mono font-bold">
                    Prep: {timerSec}s
                  </span>
                )}
              </div>

              {recording && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-300 space-y-2 text-rose-950">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span>Recording ({question.accent || 'UK'} Whisper AI)...</span>
                    <span className="font-mono">{Math.round(micLevel * 100)}%</span>
                  </div>
                  <div className="flex items-end gap-1 h-7">
                    {micSpectrum.map((v, i) => (
                      <div
                        key={i}
                        className="flex-1 rounded-t bg-slate-900"
                        style={{ height: `${Math.max(12, Math.min(100, Math.round((Number(v) || 0) * 100)))}%` }}
                      />
                    ))}
                  </div>
                  {micInterim && <div className="text-xs font-semibold">Live: {micInterim}</div>}
                </div>
              )}

              {recError && (
                <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-300 text-xs text-amber-900 font-semibold">
                  {recError}
                </div>
              )}

              {cur.speechReport && (
                <SpeechPronunciationReportCard
                  result={cur.speechReport}
                  compact={false}
                  onPlaySample={question.sampleAnswer ? () => speakEnglishInstant(question.sampleAnswer, { accent: question.accent || 'UK' }) : undefined}
                  onRetry={!submitted ? startSpeakingRecording : undefined}
                />
              )}

              <div className={`p-3 rounded-lg border space-y-2 ${subPanelCls}`}>
                <div className="text-xs font-bold">Official Speaking Criteria (1–5):</div>
                <div data-even-grid="true" className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { key: 'fluency', label: 'Fluency & Coherence' },
                    { key: 'lexical', label: 'Lexical Resource' },
                    { key: 'grammar', label: 'Grammar Range' },
                    { key: 'pronunciation', label: 'Pronunciation' }
                  ].map((crit) => (
                    <div key={crit.key} className={`p-2 rounded-lg border space-y-1 ${panelCls}`}>
                      <div className="text-[10.5px] font-bold truncate">{crit.label}</div>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((sc) => (
                          <button
                            key={sc}
                            type="button"
                            disabled={submitted}
                            onClick={() => onChangeAnswer({ ...cur, [crit.key]: sc })}
                            className={`flex-1 py-1 rounded text-xs font-bold border cursor-pointer ${
                              Number(cur[crit.key]) === sc
                                ? 'bg-slate-900 text-white border-slate-900'
                                : 'bg-slate-100 text-slate-700 border-slate-300'
                            }`}
                          >
                            {sc}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {(!isStrictExam || submitted) && question.sampleAnswer && (
                <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-300 text-slate-900 space-y-1.5 text-xs leading-relaxed">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-extrabold text-emerald-900">Band 8.5 / C1 Sample Response:</span>
                    <button
                      type="button"
                      onClick={() => speakEnglishInstant(question.sampleAnswer, { accent: question.accent || 'UK' })}
                      className="px-2.5 py-1 rounded bg-slate-900 text-white text-[11px] font-bold cursor-pointer"
                    >
                      <Volume2 className="h-3 w-3 inline mr-1" /> Listen Sample
                    </button>
                  </div>
                  <div className="text-sm font-serif">{question.sampleAnswer}</div>
                </div>
              )}
            </div>
          );
        })()}

        {/* Strategy & Academic Vocab */}
        {!isStrictExam && (question.examTipVi || (question.vocabHighlights && question.vocabHighlights.length > 0)) && (
          <div className={`p-3.5 rounded-xl border space-y-2 text-xs ${subPanelCls}`}>
            {question.examTipVi && (
              <div className="flex items-start gap-2 leading-relaxed">
                <Lightbulb className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                <span><strong>Chiến thuật phòng thi:</strong> {question.examTipVi}</span>
              </div>
            )}
            {Array.isArray(question.vocabHighlights) && question.vocabHighlights.length > 0 && (
              <div className={`flex flex-wrap items-center gap-1.5 pt-2 border-t ${paperMode ? 'border-slate-200' : 'border-slate-700'}`}>
                <span className="text-[11px] font-bold">Academic Vocab (click to hear):</span>
                {question.vocabHighlights.map((vh, i) => (
                  <button
                    key={`${vh.term}-${i}`}
                    type="button"
                    onClick={() => speakEnglishInstant(vh.term, { accent: question.accent || 'UK' })}
                    onDoubleClick={() => onOpenLongman?.(vh.term.split(' ')[0])}
                    className={`px-2 py-0.5 rounded border text-[11px] font-bold cursor-pointer ${
                      paperMode ? 'bg-white hover:bg-slate-100 border-slate-300 text-slate-900' : 'bg-slate-800 border-slate-600 text-white'
                    }`}
                  >
                    {vh.term} {vh.ipa ? `${vh.ipa}` : ''} · {vh.vi}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Explanation */}
        {isPracticeInstant && question.explanation && (
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-300 text-xs sm:text-sm text-amber-950 leading-relaxed space-y-1">
            <div className="font-extrabold text-amber-900">Giải Thích Chi Tiết:</div>
            <div>{question.explanation}</div>
          </div>
        )}
      </div>
    </div>
  );
});

export default function EnglishProExamSuite({ onNavigateTab, onOpenLongman, addToast }) {
  const [hubTab, setHubTab] = useState('ielts');
  const [searchQuery, setSearchQuery] = useState('');
  const [topicFilter, setTopicFilter] = useState('all');
  const [formatFilter, setFormatFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);

  const [history, setHistory] = useState(() => loadEnglishCbtHistory());
  const [wrongBook, setWrongBook] = useState(() => loadEnglishWrongBook());
  const [wrongTrackFilter, setWrongTrackFilter] = useState('all');

  const [preExamLobby, setPreExamLobby] = useState(null);
  const [activeExam, setActiveExam] = useState(null);
  const [examMode, setExamMode] = useState('practice');
  const [paperMode, setPaperMode] = useState(true); // Official White Exam Paper default!
  const [currentQIdx, setCurrentQIdx] = useState(0);
  const [sheetPage, setSheetPage] = useState(0);
  const [answers, setAnswers] = useState({});
  const [flaggedMap, setFlaggedMap] = useState({});
  const [audioPlays, setAudioPlays] = useState({});
  const [fontScale, setFontScale] = useState('md');
  const [submitted, setSubmitted] = useState(false);
  const [lastSummary, setLastSummary] = useState(null);
  const [reviewFilter, setReviewFilter] = useState('all');
  const [confirmWarn, setConfirmWarn] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [totalBudgetSec, setTotalBudgetSec] = useState(7200);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [sectionBudgetSec, setSectionBudgetSec] = useState({});
  const [sectionLeftSec, setSectionLeftSec] = useState({});
  const [sectionElapsedSec, setSectionElapsedSec] = useState({});
  const [questionTimeMap, setQuestionTimeMap] = useState({});
  const [timeWarningBanner, setTimeWarningBanner] = useState('');
  const warnedMilestonesRef = useRef(new Set());
  const [aiReviewMap, setAiReviewMap] = useState({});
  const [aiReviewBusy, setAiReviewBusy] = useState(null);

  const totals = useMemo(() => getAllEnglishExamsSummary(), []);

  useEffect(() => {
    const sync = () => {
      setHistory(loadEnglishCbtHistory());
      setWrongBook(loadEnglishWrongBook());
    };
    window.addEventListener(ENGLISH_CBT_EVENT, sync);
    window.addEventListener('kids-vault-restored', sync);
    return () => {
      window.removeEventListener(ENGLISH_CBT_EVENT, sync);
      window.removeEventListener('kids-vault-restored', sync);
      stopSpeaking();
    };
  }, []);

  const bestByExamId = useMemo(() => getBestEnglishScoreById(history), [history]);
  const activeTrack = hubTab === 'toeic' || hubTab === 'vstep' ? hubTab : 'ielts';
  const activeTrackMeta = ENGLISH_TRACK_META[activeTrack];
  const fullTrackCatalog = useMemo(() => getEnglishExamCatalog(activeTrack), [activeTrack]);

  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return fullTrackCatalog.filter((ex) => {
      if (topicFilter !== 'all' && ex.topicId !== topicFilter) return false;
      if (formatFilter !== 'all' && ex.subFormat !== formatFilter) return false;
      const best = bestByExamId[ex.id];
      if (statusFilter === 'done' && !best) return false;
      if (statusFilter === 'passed' && (!best || !best.passed)) return false;
      if (statusFilter === 'todo' && best) return false;
      if (!q) return true;
      return `${ex.examNumber} ${ex.id} ${ex.title} ${ex.subtitle} ${ex.topicName} ${ex.topicVi} ${ex.targetBand}`.toLowerCase().includes(q);
    });
  }, [fullTrackCatalog, topicFilter, formatFilter, statusFilter, searchQuery, bestByExamId]);

  useEffect(() => {
    setCurrentPage(1);
  }, [hubTab, topicFilter, formatFilter, statusFilter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredCatalog.length / EXAMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const visibleExams = useMemo(() => {
    const start = (safePage - 1) * EXAMS_PER_PAGE;
    return filteredCatalog.slice(start, start + EXAMS_PER_PAGE);
  }, [filteredCatalog, safePage]);

  const launchBuiltExam = useCallback((examObj, mode = 'practice') => {
    stopSpeaking();
    const timers = examObj.sectionTimers || buildOfficialEnglishSectionTimers(examObj.track, examObj.questions || []);
    const initElapsed = {};
    Object.keys(timers.budgetSec).forEach((sk) => { initElapsed[sk] = 0; });
    warnedMilestonesRef.current = new Set();

    setPreExamLobby(null);
    setActiveExam(examObj);
    setExamMode(mode);
    setCurrentQIdx(0);
    setSheetPage(0);
    setAnswers({});
    setFlaggedMap({});
    setAudioPlays({});
    setSubmitted(false);
    setLastSummary(null);
    setReviewFilter('all');
    setConfirmWarn(false);
    setAiReviewMap({});
    setSectionBudgetSec(timers.budgetSec);
    setSectionLeftSec({ ...timers.budgetSec });
    setSectionElapsedSec(initElapsed);
    setQuestionTimeMap({});
    setTimeWarningBanner('');
    setTotalBudgetSec(timers.totalSec);
    setSecondsLeft(timers.totalSec);
    setElapsedSec(0);
    scrollToTop(true);
  }, []);

  const handleSelectExamCard = useCallback((examMeta, mode = 'practice') => {
    if (mode === 'exam') {
      setPreExamLobby({ meta: examMeta, mode: 'exam', fullLength: false });
      scrollToTop(true);
      return;
    }
    launchBuiltExam(buildEnglishExamFromMeta(examMeta, { fullLength: false }), 'practice');
  }, [launchBuiltExam]);

  const handleSubmitExam = useCallback(() => {
    if (!activeExam || submitted) return;
    stopSpeaking();
    const summary = computeEnglishExamScore(activeExam, answers);
    const rec = recordEnglishCbtAttempt({
      exam: activeExam,
      answers,
      mode: examMode,
      elapsedSec,
      scoreSummary: summary
    });
    setHistory(rec.history);
    setWrongBook(loadEnglishWrongBook());
    setLastSummary({ ...summary, wrongAdded: rec.wrongAdded });
    setSubmitted(true);
    setConfirmWarn(false);
    addToast?.(`Kết quả quy đổi: ${summary.headlineScore} (${summary.cefr})`, 'success');
    scrollToTop(true);
  }, [activeExam, submitted, answers, examMode, elapsedSec, addToast]);

  const submitRef = useRef(handleSubmitExam);
  submitRef.current = handleSubmitExam;

  useEffect(() => {
    setSheetPage(Math.floor(currentQIdx / 24));
  }, [currentQIdx]);

  useEffect(() => {
    if (!activeExam || submitted) return undefined;
    const curSkill = activeExam.questions?.[currentQIdx]?.skill || 'reading';
    saveAutopilotResume('english_exams', {
      tab: 'english_exams',
      title: `${activeExam.title} (Câu ${currentQIdx + 1}/${activeExam.questions.length})`,
      subtitle: `${String(activeExam.track).toUpperCase()} · ${examMode === 'exam' ? 'Thi CBT' : 'Luyện tập'}`,
      icon: '🏛️'
    });
    const timer = setInterval(() => {
      setElapsedSec((e) => e + 1);
      setSectionElapsedSec((prev) => ({ ...prev, [curSkill]: (prev[curSkill] || 0) + 1 }));
      setQuestionTimeMap((prev) => ({ ...prev, [currentQIdx]: (prev[currentQIdx] || 0) + 1 }));
      if (examMode === 'exam') {
        setSecondsLeft((s) => {
          const next = Math.max(0, s - 1);
          if (next === 300 && !warnedMilestonesRef.current.has('en_5m')) {
            warnedMilestonesRef.current.add('en_5m');
            setTimeWarningBanner('Thông báo phòng thi: Còn đúng 5 phút cuối cùng — hãy kiểm tra toàn bộ 100 câu!');
            playExamBellCue('exam_bell');
          } else if (next === 60 && !warnedMilestonesRef.current.has('en_1m')) {
            warnedMilestonesRef.current.add('en_1m');
            setTimeWarningBanner('Còn 1 phút cuối cùng — hệ thống sẽ tự động thu bài khi đồng hồ về 00:00!');
            playExamBellCue('exam_bell');
          }
          return next;
        });
        setSectionLeftSec((prev) => {
          const curVal = prev[curSkill];
          if (typeof curVal !== 'number') return prev;
          return { ...prev, [curSkill]: Math.max(0, curVal - 1) };
        });
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [activeExam, submitted, examMode, currentQIdx]);

  useEffect(() => {
    if (activeExam && !submitted && examMode === 'exam' && secondsLeft <= 0) {
      submitRef.current?.();
    }
  }, [activeExam, submitted, examMode, secondsLeft]);

  const formatTimer = (sec) => {
    const h = Math.floor(Math.max(0, sec) / 3600);
    const m = Math.floor((Math.max(0, sec) % 3600) / 60);
    const s = Math.max(0, sec) % 60;
    return h > 0
      ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
      : `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const askAiDeepReview = async (q, idx) => {
    const key = q.id || `q-${idx}`;
    if (aiReviewBusy) return;
    setAiReviewBusy(key);
    try {
      const { askGlobalAiTutor } = await import('../services/globalAiEngine.js');
      const prompt = [
        `Giải thích chuyên sâu câu ${String(activeExam.track).toUpperCase()} (${q.section}):`,
        `Câu hỏi: ${q.promptEn}`,
        q.options ? `Đáp án: ${q.options.map((o, i) => `${String.fromCharCode(65 + i)}. ${o.text}`).join(' | ')}` : '',
        `Giải thích chuẩn: ${q.explanation}`,
        'Phân tích thêm cấu trúc ngữ pháp, bẫy gây nhiễu (distractor) và 2 từ đồng nghĩa Paraphrase cần ghi nhớ.'
      ].filter(Boolean).join('\n');
      const res = await askGlobalAiTutor({ query: prompt, mode: 'tutor', activeTab: 'english_exams' });
      setAiReviewMap((p) => ({ ...p, [key]: res?.reply || q.explanation }));
    } catch {
      setAiReviewMap((p) => ({ ...p, [key]: 'AI trực tuyến tạm chưa kết nối — hãy xem giải thích chi tiết phía trên.' }));
    } finally {
      setAiReviewBusy(null);
    }
  };

  // =========================================================================
  // PRE-EXAM OFFICIAL CBT LOBBY (Crisp White Official Candidate Briefing)
  // =========================================================================
  if (preExamLobby && !activeExam) {
    const { meta, fullLength } = preExamLobby;
    const tMeta = ENGLISH_TRACK_META[meta.track];
    const chrome = TRACK_EXAM_CHROME[meta.track] || TRACK_EXAM_CHROME.ielts;
    return (
      <div className="max-w-3xl mx-auto rounded-2xl border border-slate-300 bg-white text-slate-900 overflow-hidden shadow-2xl">
        <div className={`px-6 py-4 text-white flex items-center justify-between gap-2 ${chrome.barBg}`}>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-300">{chrome.brandText}</div>
            <div className="text-base sm:text-lg font-extrabold mt-0.5">Candidate Instructions &amp; Room Check</div>
          </div>
          <button
            type="button"
            onClick={() => setPreExamLobby(null)}
            className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-bold text-white cursor-pointer"
          >
            ← Quay lại kho đề
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="space-y-1">
            <h2 className="text-xl font-extrabold text-slate-900">{meta.title}</h2>
            <p className="text-xs sm:text-sm text-slate-600 font-medium">{meta.subtitle}</p>
          </div>

          <div data-even-grid="true" className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center">
              <div className="text-lg font-extrabold text-slate-900 font-mono">100 câu</div>
              <div className="text-[10.5px] text-slate-500 font-bold uppercase">Khác nhau 100%</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center">
              <div className="text-lg font-extrabold text-slate-900 font-mono">{meta.durationMinutes} min</div>
              <div className="text-[10.5px] text-slate-500 font-bold uppercase">Time Allowed</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center">
              <div className="text-lg font-extrabold text-slate-900 font-mono">{tMeta.scaleLabel}</div>
              <div className="text-[10.5px] text-slate-500 font-bold uppercase">Official Scale</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center">
              <div className="text-lg font-extrabold text-slate-900 font-mono">{meta.accent} / Mix</div>
              <div className="text-[10.5px] text-slate-500 font-bold uppercase">Audio Accent</div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5 text-xs">
            <div className="font-extrabold text-slate-900 flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-700" />
              <span>Cấu trúc bài thi 100 câu chuẩn quốc tế (0 câu trùng):</span>
            </div>
            <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setPreExamLobby((p) => ({ ...p, fullLength: false }))}
                className={`p-3 rounded-xl border-2 text-left cursor-pointer ${
                  !fullLength ? 'border-slate-900 bg-white text-slate-900 shadow-sm' : 'border-slate-200 bg-slate-100 text-slate-600'
                }`}
              >
                <div className="font-extrabold text-xs">100 Câu Tiêu Chuẩn ({meta.durationMinutes} phút)</div>
                <div className="text-[11px] text-slate-500 mt-0.5">Đủ 100 câu phân bố chuẩn Listening · Reading · Writing · Speaking &amp; biểu đồ.</div>
              </button>
              <button
                type="button"
                onClick={() => setPreExamLobby((p) => ({ ...p, fullLength: true }))}
                className={`p-3 rounded-xl border-2 text-left cursor-pointer ${
                  fullLength ? 'border-slate-900 bg-white text-slate-900 shadow-sm' : 'border-slate-200 bg-slate-100 text-slate-600'
                }`}
              >
                <div className="font-extrabold text-xs">100 Câu Học Thuật Chuyên Sâu ({Math.min(150, meta.durationMinutes + 30)} phút)</div>
                <div className="text-[11px] text-slate-500 mt-0.5">Tăng tỷ trọng bài đọc dài Cambridge/MOET kép &amp; câu hỏi học thuật Band 8.0+.</div>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={() => launchBuiltExam(buildEnglishExamFromMeta(meta, { fullLength }), 'practice')}
              className="px-4 py-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 text-xs font-extrabold cursor-pointer"
            >
              Chế độ Luyện Tập Tự Do
            </button>
            <button
              type="button"
              onClick={() => launchBuiltExam(buildEnglishExamFromMeta(meta, { fullLength }), 'exam')}
              className={`px-6 py-2.5 rounded-lg text-sm font-extrabold cursor-pointer shadow flex items-center gap-1.5 ${chrome.accentBtn}`}
            >
              <Play className="h-4 w-4 fill-current" />
              <span>Start Official Test</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // ACTIVE EXAM RUNNER (100% AUTHENTIC CD-IELTS / ETS TOEIC / MOET VSTEP UI)
  // =========================================================================
  if (activeExam) {
    const tMeta = ENGLISH_TRACK_META[activeExam.track] || ENGLISH_TRACK_META.ielts;
    const chrome = TRACK_EXAM_CHROME[activeExam.track] || TRACK_EXAM_CHROME.ielts;
    const questions = activeExam.questions || [];
    const currentQ = questions[currentQIdx];

    const answeredCount = questions.filter((_, idx) => {
      const r = answers[idx];
      if (r === undefined || r === null || r === '') return false;
      if (typeof r === 'object' && !r.text && !r.recorded && !r.fluency) return false;
      return true;
    }).length;
    const flaggedCount = Object.values(flaggedMap).filter(Boolean).length;

    const skillGroups = [];
    const seenSk = new Map();
    questions.forEach((q, idx) => {
      const sk = q.skill || 'reading';
      if (!seenSk.has(sk)) {
        const g = { skill: sk, firstIdx: idx, indices: [] };
        seenSk.set(sk, g);
        skillGroups.push(g);
      }
      seenSk.get(sk).indices.push(idx);
    });

    return (
      <div className="space-y-4">
        {/* Official Examination Header Chrome (Cổ Việt Heritage × CD-IELTS / ETS TOEIC / MOET VSTEP) */}
        <div className={`sticky top-2 z-30 rounded-2xl border-2 border-[#C99B3B] overflow-hidden shadow-xl text-white ${chrome.barBg}`}>
          <CoVietMeanderStrip tone="gold" />
          <div className="p-3 sm:p-3.5 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => { stopSpeaking(); setActiveExam(null); }}
                className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 border border-[#F5D38A]/35 text-white text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Kho Đề</span>
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${chrome.brandBadge}`}>
                    {chrome.brandText}
                  </span>
                  <CoVietRedSeal text="CỔ VIỆT CBT" />
                  <span className="text-[11px] font-semibold text-[#F5D38A]">
                    {examMode === 'exam' ? 'Official Timed CBT' : 'Practice Mode'}
                  </span>
                </div>
                <h3 className="text-xs sm:text-sm font-serif font-extrabold text-white truncate max-w-[260px] sm:max-w-lg mt-0.5">
                  {activeExam.title}
                </h3>
              </div>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={() => setPaperMode((v) => !v)}
                className="px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 border border-[#F5D38A]/35 text-white text-[11px] font-bold cursor-pointer"
              >
                {paperMode ? 'Giấy Dó Cổ Việt' : 'Mực Đêm Cổ Điển'}
              </button>

              <div className="flex items-center rounded-lg bg-black/25 border border-[#F5D38A]/30 overflow-hidden text-[11px] font-bold">
                {['sm', 'md', 'lg'].map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setFontScale(sz)}
                    className={`px-2 py-1.5 cursor-pointer ${fontScale === sz ? 'bg-[#F5D38A] text-slate-900' : 'text-slate-200 hover:text-white'}`}
                  >
                    {sz === 'sm' ? 'A-' : sz === 'md' ? 'A' : 'A+'}
                  </button>
                ))}
              </div>

              {!submitted && (
                <div className={`px-3 py-1.5 rounded-lg border font-mono font-black text-xs sm:text-sm flex items-center gap-1.5 ${
                  examMode === 'exam' && secondsLeft <= 120
                    ? 'bg-rose-600 border-white text-white'
                    : 'bg-black/35 border-[#F5D38A]/45 text-[#F5D38A]'
                }`}>
                  <Clock className="h-3.5 w-3.5" />
                  <span>{examMode === 'exam' ? formatTimer(secondsLeft) : formatTimer(elapsedSec)}</span>
                </div>
              )}

              {!submitted && (
                <button
                  type="button"
                  onClick={() => {
                    if (answeredCount < questions.length && !confirmWarn) {
                      setConfirmWarn(true);
                      return;
                    }
                    handleSubmitExam();
                  }}
                  className="px-3.5 py-1.5 rounded-lg bg-[#F5D38A] hover:bg-[#FCE2A6] text-slate-950 text-xs font-black cursor-pointer shadow flex items-center gap-1"
                >
                  <Award className="h-3.5 w-3.5" />
                  <span>Submit ({answeredCount}/{questions.length})</span>
                </button>
              )}
            </div>
          </div>
          <CoVietMeanderStrip tone="gold" />
        </div>

        {/* Incomplete Submit Warning */}
        {!submitted && confirmWarn && (
          <div className="rounded-xl border border-amber-400 bg-amber-50 p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-950">
            <div className="flex items-center gap-2 font-bold">
              <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0" />
              <span>Bạn mới làm <strong>{answeredCount}/{questions.length}</strong> câu. Xác nhận nộp bài &amp; quy đổi điểm ngay?</span>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setConfirmWarn(false)} className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-800 font-bold cursor-pointer">
                Làm tiếp
              </button>
              <button type="button" onClick={handleSubmitExam} className="px-3.5 py-1.5 rounded-lg bg-emerald-700 text-white font-bold cursor-pointer">
                Nộp &amp; Chấm điểm
              </button>
            </div>
          </div>
        )}

        {/* OFFICIAL SCORE REPORT CERTIFICATE (White Formal Document) */}
        {submitted && lastSummary && (
          <div className="space-y-4">
            <div className="rounded-2xl border-2 border-slate-300 bg-white text-slate-900 overflow-hidden shadow-xl">
              <div className={`px-6 py-4 bg-gradient-to-r text-white flex flex-wrap items-center justify-between gap-3 ${chrome.certHeader}`}>
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-widest text-slate-300">
                    OFFICIAL TEST REPORT FORM · {tMeta.authority}
                  </div>
                  <h2 className="text-xl sm:text-2xl font-extrabold mt-0.5">{activeExam.title}</h2>
                </div>
                <div className="px-4 py-2 rounded-xl bg-white text-slate-900 text-right shadow">
                  <div className="text-[10px] font-extrabold uppercase text-slate-500">OVERALL RESULT</div>
                  <div className="text-xl sm:text-2xl font-black font-mono text-slate-900">
                    {lastSummary.headlineScore} <span className="text-xs font-extrabold text-emerald-700">({lastSummary.cefr})</span>
                  </div>
                </div>
              </div>

              <div className="p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <div className="text-sm font-extrabold text-slate-900">{lastSummary.verdictLabel}</div>
                    <p className="text-xs text-slate-600">
                      Correct: <strong>{lastSummary.totalCorrect}/{lastSummary.totalQuestions}</strong> ({lastSummary.normalized100}%) · Time: <strong>{formatTimer(elapsedSec)}</strong>
                      {lastSummary.wrongAdded > 0 && (
                        <span className="text-rose-700 font-bold"> · Đã lưu +{lastSummary.wrongAdded} câu sai vào Sổ Câu Sai</span>
                      )}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => launchBuiltExam(activeExam, examMode)}
                      className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Thi Lại Đề Này</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openGlobalMistakeNotebook({ tab: 'questions' })}
                      className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 text-xs font-bold cursor-pointer"
                    >
                      Mở Sổ Lỗi Sai Hệ Thống
                    </button>
                  </div>
                </div>

                <div data-even-grid="true" className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-slate-200">
                  {lastSummary.skills.map((s) => {
                    const sm = ENGLISH_SKILL_META[s.skill] || ENGLISH_SKILL_META.reading;
                    return (
                      <div key={s.skill} className="p-3.5 rounded-xl bg-[#FAF3E3] border border-[#D8C49B] space-y-1.5">
                        <div className="flex items-center justify-between text-xs font-extrabold text-[#1F1915]">
                          <span>{sm.label}</span>
                          <span className="font-mono text-[#8B1E24]">{s.scoreDisplay}</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-[#E8D9B8] overflow-hidden">
                          <div className="h-full rounded-full bg-gradient-to-r from-[#8B1E24] to-[#C99B3B]" style={{ width: `${s.pct}%` }} />
                        </div>
                        <div className="text-[11px] text-[#5C4936]">{s.correct}/{s.total} câu ({s.pct}%)</div>
                      </div>
                    );
                  })}
                </div>

                <CoVietTimeReportTable
                  sectionBudgetSec={sectionBudgetSec}
                  sectionElapsedSec={sectionElapsedSec}
                  skillMetaMap={ENGLISH_SKILL_META}
                  totalElapsedSec={elapsedSec}
                  totalQuestions={questions.length}
                />
              </div>
            </div>

            {/* Detailed Review Sheet */}
            <div className="rounded-2xl border border-slate-300 bg-white text-slate-900 p-5 space-y-3 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">
                <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                  Answer Key Review, Audio Script &amp; Examiner Notes
                </h3>
                <div className="flex items-center gap-1.5">
                  {[
                    { id: 'all', label: `Tất cả (${questions.length})` },
                    { id: 'wrong', label: `Câu sai (${questions.length - lastSummary.totalCorrect})` },
                    { id: 'flagged', label: `Đánh dấu (${flaggedCount})` }
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setReviewFilter(f.id)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                        reviewFilter === f.id
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-slate-50 text-slate-700 border-slate-300'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                {questions.map((q, idx) => {
                  const ev = evaluateEnglishQuestion(q, answers[idx]);
                  const isFlagged = Boolean(flaggedMap[idx]);
                  if (reviewFilter === 'wrong' && ev.correct) return null;
                  if (reviewFilter === 'flagged' && !isFlagged) return null;
                  const aiKey = q.id || `q-${idx}`;
                  const chosen = answers[idx];
                  const userDisp = q.options && chosen !== undefined
                    ? (q.options[chosen]?.text || 'Chưa chọn')
                    : typeof chosen === 'object' && chosen !== null
                    ? (chosen.text || (chosen.recorded ? `Đã thu âm (${ev.note})` : 'Chưa làm'))
                    : (chosen || 'Chưa làm');
                  const rightDisp = q.options
                    ? q.options[q.correctIndex]?.text
                    : (q.correctAnswer || q.sampleAnswer || '');

                  return (
                    <div
                      key={aiKey}
                      className={`p-4 rounded-xl border space-y-2 ${
                        ev.correct ? 'bg-emerald-50/50 border-emerald-300' : 'bg-rose-50/50 border-rose-300'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-slate-900">
                          Question {idx + 1} · {q.section}
                        </span>
                        <span className={`text-xs font-extrabold ${ev.correct ? 'text-emerald-700' : 'text-rose-700'}`}>
                          {ev.correct ? 'Đạt' : `Cần xem lại ${ev.note ? `(${ev.note})` : ''}`}
                        </span>
                      </div>

                      {q.transcript && (
                        <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-800 whitespace-pre-line">
                          <strong>Audio Script:</strong> {q.transcript}
                          {q.transcriptVi && <div className="text-slate-600 mt-1">{q.transcriptVi}</div>}
                        </div>
                      )}

                      <div className="text-sm font-bold text-slate-900 whitespace-pre-line">{q.promptEn}</div>
                      <div className="text-xs text-slate-700 space-y-0.5">
                        <div>Bài làm của bạn: <strong className={ev.correct ? 'text-emerald-700' : 'text-rose-700'}>{userDisp}</strong></div>
                        {rightDisp && <div>Đáp án chuẩn / Mẫu: <strong className="text-emerald-800 whitespace-pre-line">{rightDisp}</strong></div>}
                      </div>
                      {q.explanation && (
                        <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-950 leading-relaxed">
                          <strong>Giải thích:</strong> {q.explanation}
                        </div>
                      )}

                      <div className="flex items-center justify-end">
                        <button
                          type="button"
                          disabled={aiReviewBusy === aiKey}
                          onClick={() => askAiDeepReview(q, idx)}
                          className="px-3 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold cursor-pointer"
                        >
                          <Sparkles className="h-3 w-3 inline mr-1" />
                          {aiReviewBusy === aiKey ? 'Đang hỏi AI...' : 'Giám Khảo AI Phân Tích Sâu'}
                        </button>
                      </div>

                      {aiReviewMap[aiKey] && (
                        <div className="p-3 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-800 whitespace-pre-line leading-relaxed">
                          {aiReviewMap[aiKey]}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* IN-PROGRESS CBT SPLIT-SCREEN EXAM PAPER (Cổ Việt Giấy Dó Heritage) */}
        {!submitted && currentQ && (
          <div className="space-y-3">
            {/* Live Per-Section & Total Real-Time Chronometer */}
            <CoVietLiveTimerStrip
              sectionLabel={ENGLISH_SKILL_META[currentQ.skill || 'reading']?.label || 'Reading'}
              sectionLeftSec={sectionLeftSec[currentQ.skill || 'reading'] ?? secondsLeft}
              sectionBudgetSec={sectionBudgetSec[currentQ.skill || 'reading'] ?? totalBudgetSec}
              totalLeftSec={secondsLeft}
              totalBudgetSec={totalBudgetSec}
              elapsedSec={elapsedSec}
              currentQElapsedSec={questionTimeMap[currentQIdx] || 0}
              targetSecPerQuestion={tMeta.secPerQuestionTarget || 75}
              examMode={examMode}
              paperMode={paperMode}
              warningText={timeWarningBanner}
            />

            {/* Official Section Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
              {skillGroups.map((grp) => {
                const sm = ENGLISH_SKILL_META[grp.skill] || ENGLISH_SKILL_META.reading;
                const active = (currentQ.skill || 'reading') === grp.skill;
                const done = grp.indices.filter((i) => {
                  const r = answers[i];
                  return r !== undefined && r !== null && r !== '' && !(typeof r === 'object' && !r.text && !r.recorded && !r.fluency);
                }).length;
                return (
                  <button
                    key={grp.skill}
                    type="button"
                    onClick={() => { stopSpeaking(); setCurrentQIdx(grp.firstIdx); }}
                    className={`px-3.5 py-2 rounded-lg border text-xs font-extrabold shrink-0 cursor-pointer flex items-center gap-2 ${
                      active
                        ? chrome.activeChip
                        : paperMode
                        ? 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                        : 'bg-slate-900 text-slate-300 border-slate-700 hover:text-white'
                    }`}
                  >
                    <span>{sm.label}</span>
                    <span className="font-mono text-[11px] opacity-85">{done}/{grp.indices.length}</span>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-[1fr_268px] gap-4 items-start">
              {/* Cổ Việt Giấy Dó Official Exam Paper Container */}
              <CoVietCornerFrame paperMode={paperMode} className="p-4 sm:p-6 space-y-4 min-w-0">
                <EnglishQuestionBody
                  question={currentQ}
                  qIdx={currentQIdx}
                  answer={answers[currentQIdx]}
                  onChangeAnswer={(val) => setAnswers((prev) => ({ ...prev, [currentQIdx]: val }))}
                  submitted={submitted}
                  examMode={examMode}
                  fontScale={fontScale}
                  audioPlayCount={audioPlays[currentQIdx] || 0}
                  maxAudioPlays={activeExam.strictAudioPlays || 1}
                  onRecordAudioPlay={() =>
                    setAudioPlays((prev) => ({ ...prev, [currentQIdx]: (prev[currentQIdx] || 0) + 1 }))
                  }
                  track={activeExam.track}
                  onOpenLongman={onOpenLongman}
                  paperMode={paperMode}
                />

                <div className={`pt-3.5 border-t flex flex-wrap items-center justify-between gap-2 ${paperMode ? 'border-slate-300' : 'border-slate-700'}`}>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={currentQIdx === 0}
                      onClick={() => { stopSpeaking(); setCurrentQIdx((i) => Math.max(0, i - 1)); }}
                      className={`px-3.5 py-2 rounded-lg border text-xs font-bold disabled:opacity-40 cursor-pointer flex items-center gap-1 ${
                        paperMode ? 'bg-white hover:bg-slate-100 border-slate-300 text-slate-800' : 'bg-slate-800 border-slate-600 text-white'
                      }`}
                    >
                      <ChevronLeft className="h-4 w-4" />
                      <span>Previous</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setFlaggedMap((prev) => ({ ...prev, [currentQIdx]: !prev[currentQIdx] }))}
                      className={`px-3 py-2 rounded-lg text-xs font-bold border cursor-pointer flex items-center gap-1 ${
                        flaggedMap[currentQIdx]
                          ? 'bg-amber-100 text-amber-900 border-amber-400'
                          : paperMode ? 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100' : 'bg-slate-800 text-slate-300 border-slate-700'
                      }`}
                    >
                      <Flag className="h-3.5 w-3.5" />
                      <span>{flaggedMap[currentQIdx] ? 'Marked for Review' : 'Review'}</span>
                    </button>
                  </div>

                  {currentQIdx < questions.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => { stopSpeaking(); setCurrentQIdx((i) => Math.min(questions.length - 1, i + 1)); }}
                      className={`px-4 py-2 rounded-lg text-xs font-extrabold cursor-pointer flex items-center gap-1 ${chrome.accentBtn}`}
                    >
                      <span>Next Question</span>
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        if (answeredCount < questions.length && !confirmWarn) {
                          setConfirmWarn(true);
                          return;
                        }
                        handleSubmitExam();
                      }}
                      className="px-5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-extrabold cursor-pointer shadow flex items-center gap-1.5"
                    >
                      <Award className="h-4 w-4" />
                      <span>Finish &amp; Score Exam</span>
                    </button>
                  )}
                </div>
              </CoVietCornerFrame>

              {/* Official Question Navigator Sidebar (24-cell Paged for crisp 100-Q navigation) */}
              {(() => {
                const SHEET_SIZE = 24;
                const totalSheetPages = Math.max(1, Math.ceil(questions.length / SHEET_SIZE));
                const safeSheetPage = Math.min(sheetPage, totalSheetPages - 1);
                const sliceStart = safeSheetPage * SHEET_SIZE;
                const sliceQs = questions.slice(sliceStart, sliceStart + SHEET_SIZE);
                return (
                  <aside className={`rounded-2xl border-2 p-4 space-y-3 xl:sticky xl:top-20 shadow-sm ${
                    paperMode ? 'bg-[#FFFDF7] border-[#D4BC8B] text-[#1F1915]' : 'bg-[#15121C] border-[#594626] text-[#F7F1E3]'
                  }`}>
                    <div className="flex items-center justify-between text-xs font-extrabold">
                      <span>Question Palette</span>
                      <span className="font-mono text-slate-600">{answeredCount}/{questions.length}</span>
                    </div>

                    {totalSheetPages > 1 && (
                      <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-2 gap-1">
                        {Array.from({ length: totalSheetPages }).map((_, pIdx) => {
                          const fromN = pIdx * SHEET_SIZE + 1;
                          const toN = Math.min(questions.length, (pIdx + 1) * SHEET_SIZE);
                          const isPg = pIdx === safeSheetPage;
                          return (
                            <button
                              key={pIdx}
                              type="button"
                              onClick={() => setSheetPage(pIdx)}
                              className={`px-2 py-1 rounded-md text-[10.5px] font-extrabold font-mono border cursor-pointer transition ${
                                isPg
                                  ? `${chrome.activeChip}`
                                  : paperMode
                                  ? 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
                                  : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500'
                              }`}
                            >
                              {fromN}–{toN}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    <div data-even-grid="true" className="grid grid-cols-4 sm:grid-cols-6 gap-1.5">
                      {sliceQs.map((q, offset) => {
                        const idx = sliceStart + offset;
                        const r = answers[idx];
                        const isAns = r !== undefined && r !== null && r !== '' && !(typeof r === 'object' && !r.text && !r.recorded && !r.fluency);
                        const isCur = idx === currentQIdx;
                        const isFlag = Boolean(flaggedMap[idx]);
                        return (
                          <button
                            key={q.id || idx}
                            type="button"
                            onClick={() => { stopSpeaking(); setCurrentQIdx(idx); }}
                            className={`relative h-8 rounded-md text-xs font-bold cursor-pointer transition border ${
                              isCur
                                ? `${chrome.activeChip} ring-2 ring-amber-400`
                                : isAns
                                ? paperMode ? 'bg-emerald-100 text-emerald-900 border-emerald-400' : 'bg-emerald-800 text-white border-emerald-500'
                                : paperMode ? 'bg-slate-50 text-slate-700 border-slate-300 hover:border-slate-500' : 'bg-slate-900 text-slate-400 border-slate-700'
                            }`}
                          >
                            {idx + 1}
                            {isFlag && <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-500 border border-white" />}
                          </button>
                        );
                      })}
                    </div>
                    <div className={`pt-2 border-t grid grid-cols-2 gap-1.5 text-[10.5px] font-semibold ${paperMode ? 'border-slate-200 text-slate-600' : 'border-slate-700 text-slate-400'}`}>
                      <div>Đậm: Đang làm</div>
                      <div>Xanh: Đã trả lời</div>
                      <div>Chấm vàng: Xem lại ({flaggedCount})</div>
                      <div>Trắng: Chưa làm</div>
                    </div>
                  </aside>
                );
              })()}
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // EXECUTIVE PRESTIGE 1,500-EXAM INTERNATIONAL ENGLISH HUB
  // =========================================================================
  return (
    <div className="space-y-5">
      <div className="rounded-3xl p-5 sm:p-6 border border-slate-700 bg-gradient-to-br from-[#0e1525] via-[#131b2e] to-[#1a1f36] shadow-xl space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/40 text-amber-200 text-[11px] font-extrabold uppercase tracking-wider">
                <Globe className="h-3.5 w-3.5" />
                <span>International CBT Examination Center</span>
              </span>
              {onNavigateTab && (
                <button
                  type="button"
                  onClick={() => {
                    try { sessionStorage.setItem('kids_zh_target_section', 'exams'); } catch {}
                    onNavigateTab('chinese_dict');
                  }}
                  className="px-3 py-1 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-600 text-[11px] font-bold cursor-pointer"
                >
                  Phòng Thi HSK 1–9 CTI 3.0 →
                </button>
              )}
              {onNavigateTab && (
                <button
                  type="button"
                  onClick={() => onNavigateTab('english_theory')}
                  className="px-3 py-1 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-600 text-[11px] font-bold cursor-pointer"
                >
                  Lý Thuyết Anh A0–C2
                </button>
              )}
            </div>

            <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-white font-heading leading-tight">
              TRUNG TÂM 1,500 BỘ ĐỀ THI CHUẨN QUỐC TẾ: IELTS · TOEIC (TOPIC) · VSTEP
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Mỗi đề thi gồm <strong className="text-amber-300">ĐÚNG 100 CÂU KHÁC NHAU (0 trùng lặp)</strong> trên giấy thi trắng chuẩn quốc tế <strong className="text-white">CD-IELTS (500 đề · Band 0–9)</strong>, <strong className="text-white">ETS TOEIC 7-Part theo 25 Topic (500 đề · 10–990đ)</strong> và <strong className="text-white">MOET VSTEP B1–C1 (500 đề · Thang 10)</strong> — kèm ảnh chụp thực tế DSLR sắc nét, biểu đồ học thuật, tài liệu Email/Memo, Sơ đồ Mind-Map, Studio Audio đa giọng và AI Whisper chấm nói 5 trục.
            </p>
          </div>

          <div data-even-grid="true" className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2 shrink-0 min-w-[240px]">
            <div className="p-3 rounded-xl bg-slate-950/85 border border-slate-700 text-center">
              <div className="text-lg sm:text-xl font-black text-amber-300 font-mono">{totals.total.toLocaleString('en-US')}</div>
              <div className="text-[10px] text-slate-400 font-bold uppercase">Tổng Bộ Đề</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-950/85 border border-slate-700 text-center">
              <div className="text-lg sm:text-xl font-black text-sky-300 font-mono">{totals.topicsCount}</div>
              <div className="text-[10px] text-slate-400 font-bold uppercase">Chủ Đề Topic</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-950/85 border border-slate-700 text-center">
              <div className="text-lg sm:text-xl font-black text-emerald-300 font-mono">{history.length}</div>
              <div className="text-[10px] text-slate-400 font-bold uppercase">Lượt Đã Thi</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-950/85 border border-slate-700 text-center">
              <div className="text-lg sm:text-xl font-black text-rose-300 font-mono">{wrongBook.length}</div>
              <div className="text-[10px] text-slate-400 font-bold uppercase">Sổ Câu Sai</div>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Even Track Tabs */}
      <div data-even-grid="true" className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        {[
          { id: 'ielts', label: 'IELTS Quốc Tế (500 Đề)', sub: 'CD-IELTS · Band 0.0–9.0', activeCls: 'bg-[#BE123C] text-white border-rose-400' },
          { id: 'toeic', label: 'TOEIC · Topic (500 Đề)', sub: 'ETS 7-Part · 25 Chủ Đề · 990đ', activeCls: 'bg-[#0F294A] text-white border-sky-400' },
          { id: 'vstep', label: 'VSTEP B1–C1 (500 Đề)', sub: 'Chuẩn Bộ GD&ĐT · Thang 10.0', activeCls: 'bg-[#0B3B69] text-white border-emerald-400' },
          { id: 'analytics', label: `Lịch Sử & Sổ Sai (${history.length}/${wrongBook.length})`, sub: 'Theo dõi Band/Điểm & ôn lỗi sai', activeCls: 'bg-slate-800 text-white border-amber-400' }
        ].map((t) => {
          const active = hubTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setHubTab(t.id)}
              className={`p-3.5 rounded-xl border text-left cursor-pointer transition-colors ${
                active
                  ? `${t.activeCls} shadow-lg`
                  : 'bg-[#121626] text-slate-200 border-slate-700/80 hover:border-slate-500'
              }`}
            >
              <div className="text-xs sm:text-sm font-extrabold truncate">{t.label}</div>
              <div className={`text-[11px] font-medium mt-0.5 truncate ${active ? 'text-white/85' : 'text-slate-400'}`}>
                {t.sub}
              </div>
            </button>
          );
        })}
      </div>

      {/* TRACK CATALOG VIEW */}
      {hubTab !== 'analytics' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl border border-slate-700 bg-[#121626] flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="text-sm font-extrabold text-white">
                {activeTrackMeta.name} · <span className="text-amber-300">{activeTrackMeta.scaleLabel}</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">{activeTrackMeta.summary}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                const pool = filteredCatalog.length > 0 ? filteredCatalog : fullTrackCatalog;
                handleSelectExamCard(pool[Math.floor(Math.random() * pool.length)], 'exam');
              }}
              className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold cursor-pointer shadow flex items-center gap-1.5 shrink-0"
            >
              <Shuffle className="h-3.5 w-3.5" />
              <span>Bốc Ngẫu Nhiên 1 Đề Thi</span>
            </button>
          </div>

          <div className="rounded-2xl border border-slate-700 bg-[#121626] p-4 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-2.5">
              <div className="relative md:col-span-2">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm số đề (001..500), chủ đề Topic (Environment, Finance, AI, Y tế...)..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-none text-xs sm:text-sm text-white placeholder-slate-400"
                />
              </div>

              <select
                value={topicFilter}
                onChange={(e) => setTopicFilter(e.target.value)}
                className="px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs font-bold text-white cursor-pointer"
              >
                <option value="all">Tất cả 25 Chủ Đề Topic (500 đề)</option>
                {ENGLISH_TOPICS_25.map((tp) => (
                  <option key={tp.id} value={tp.id}>{tp.vi} ({tp.name})</option>
                ))}
              </select>

              <div className="grid grid-cols-2 gap-2">
                {activeTrack === 'ielts' ? (
                  <select
                    value={formatFilter}
                    onChange={(e) => setFormatFilter(e.target.value)}
                    className="px-2.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs font-bold text-white cursor-pointer"
                  >
                    <option value="all">AC + GT</option>
                    <option value="Academic">Academic</option>
                    <option value="General Training">General</option>
                  </select>
                ) : (
                  <div className="px-2.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-[11px] font-bold text-slate-300 flex items-center justify-center gap-1">
                    <FileText className="h-3.5 w-3.5" /> 500 Đề
                  </div>
                )}

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-2.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs font-bold text-white cursor-pointer"
                >
                  <option value="all">Mọi Trạng Thái</option>
                  <option value="todo">Chưa Làm</option>
                  <option value="passed">Đã Đạt</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
              <span>
                Hiển thị <strong className="text-amber-300">{filteredCatalog.length}</strong> / 500 bộ đề {activeTrackMeta.code} · Trang <strong className="text-white">{safePage}/{totalPages}</strong>
              </span>
              {(searchQuery || topicFilter !== 'all' || formatFilter !== 'all' || statusFilter !== 'all') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setTopicFilter('all');
                    setFormatFilter('all');
                    setStatusFilter('all');
                  }}
                  className="text-sky-300 hover:text-sky-200 font-bold cursor-pointer"
                >
                  Đặt lại bộ lọc
                </button>
              )}
            </div>
          </div>

          <div
            id="english-exams-cards-top"
            data-even-grid="true"
            className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
          >
            {visibleExams.map((exam) => (
              <EnglishExamCard
                key={exam.id}
                exam={exam}
                best={bestByExamId[exam.id]}
                trackMeta={activeTrackMeta}
                onSelect={handleSelectExamCard}
              />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2 pb-4">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => { setCurrentPage(1); scrollToVocabCards('english-exams-cards-top', 88); }}
                className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs font-bold text-slate-300 disabled:opacity-40 cursor-pointer"
              >
                « Đầu
              </button>
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => { setCurrentPage((p) => Math.max(1, p - 1)); scrollToVocabCards('english-exams-cards-top', 88); }}
                className="px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs font-bold text-white disabled:opacity-40 cursor-pointer flex items-center gap-1"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Trang Trước</span>
              </button>
              <span className="px-4 py-2 rounded-lg bg-slate-900 border border-amber-400/40 text-xs font-extrabold text-amber-300 font-mono">
                Trang {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => { setCurrentPage((p) => Math.min(totalPages, p + 1)); scrollToVocabCards('english-exams-cards-top', 88); }}
                className="px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs font-bold text-white disabled:opacity-40 cursor-pointer flex items-center gap-1"
              >
                <span>Trang Sau</span>
                <ChevronRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => { setCurrentPage(totalPages); scrollToVocabCards('english-exams-cards-top', 88); }}
                className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs font-bold text-slate-300 disabled:opacity-40 cursor-pointer"
              >
                Cuối »
              </button>
            </div>
          )}
        </div>
      )}

      {/* ANALYTICS & WRONG BOOK */}
      {hubTab === 'analytics' && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-slate-700 bg-[#121626] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-extrabold text-white">Sổ Câu Sai Tiếng Anh Tự Động ({wrongBook.length})</h3>
                <p className="text-xs text-slate-400">
                  Đồng bộ 2 chiều với Sổ Lỗi Sai Hệ Thống. Làm đúng câu nào trong lượt luyện sẽ tự động xóa khỏi sổ.
                </p>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <select
                  value={wrongTrackFilter}
                  onChange={(e) => setWrongTrackFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs font-bold text-white cursor-pointer"
                >
                  <option value="all">Tất cả ({wrongBook.length})</option>
                  <option value="ielts">IELTS</option>
                  <option value="toeic">TOEIC · Topic</option>
                  <option value="vstep">VSTEP</option>
                </select>
                {wrongBook.length > 0 && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        const filtered = wrongTrackFilter === 'all' ? wrongBook : wrongBook.filter((w) => w.track === wrongTrackFilter);
                        if (!filtered.length) return;
                        launchBuiltExam(buildEnglishWrongBookDrill(filtered, wrongTrackFilter.toUpperCase()), 'practice');
                      }}
                      className="px-3.5 py-2 rounded-lg bg-amber-400 text-slate-950 text-xs font-extrabold cursor-pointer"
                    >
                      Luyện Lại Ngay
                    </button>
                    <button
                      type="button"
                      onClick={() => setWrongBook(clearEnglishWrongBook(wrongTrackFilter))}
                      className="px-3 py-2 rounded-lg bg-slate-900 hover:bg-rose-950/60 text-rose-300 border border-rose-500/40 text-xs font-bold cursor-pointer"
                    >
                      Xóa sổ
                    </button>
                  </>
                )}
              </div>
            </div>

            {wrongBook.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">Sổ câu sai đang trống.</div>
            ) : (
              <div className="space-y-2">
                {(wrongTrackFilter === 'all' ? wrongBook : wrongBook.filter((w) => w.track === wrongTrackFilter)).slice(0, 20).map((w) => (
                  <div key={w.key} className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-sky-300">
                        {String(w.track).toUpperCase()} · {w.section} · Sai {w.wrongCount} lần
                      </span>
                      <button
                        type="button"
                        onClick={() => setWrongBook(removeEnglishWrongItem(w.key))}
                        className="text-xs text-emerald-300 font-bold cursor-pointer"
                      >
                        Đã nhớ
                      </button>
                    </div>
                    <div className="text-sm font-bold text-white">{w.question?.promptEn}</div>
                    <div className="text-xs text-slate-300">{w.question?.explanation}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-700 bg-[#121626] p-5 space-y-3">
            <h3 className="text-base font-extrabold text-white flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-emerald-400" />
              <span>Lịch Sử Bài Thi Quốc Tế</span>
            </h3>

            {history.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">
                Chưa có lượt thi nào. Hãy chọn bất kỳ đề nào trong 1,500 đề IELTS / TOEIC / VSTEP để bắt đầu.
              </div>
            ) : (
              <div className="space-y-2.5">
                {history.map((h) => (
                  <div key={h.attemptId} className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-600 text-[10px] font-extrabold text-white uppercase">
                          {h.track}
                        </span>
                        <span className="text-xs sm:text-sm font-bold text-white">{h.title}</span>
                        <span className={`text-xs font-extrabold ${h.passed ? 'text-emerald-300' : 'text-amber-300'}`}>
                          {h.headlineScore} ({h.cefr})
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-3 text-[11px] text-slate-400">
                        <span>{new Date(h.at).toLocaleString('vi-VN')}</span>
                        <span>{formatTimer(h.elapsedSec)}</span>
                        <span>{h.totalCorrect}/{h.totalQuestions} câu đúng</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setHistory(deleteEnglishCbtAttempt(h.attemptId))}
                      className="p-2 rounded-lg bg-slate-900 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 border border-slate-800 cursor-pointer self-end sm:self-center"
                      title="Xóa bản ghi"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
