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
  FileText,
  FileDown,
  KeyRound,
  LayoutGrid,
  X,
  BellOff,
  Bell,
  SlidersHorizontal
} from 'lucide-react';
import {
  ENGLISH_TRACK_META,
  ENGLISH_SKILL_META,
  ENGLISH_TOPICS_25,
  ENGLISH_CBT_EVENT,
  getEnglishExamCatalog,
  getEnglishSectionSuperCatalog,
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
import { speakEnglishInstant, stopSpeaking, scheduleAfterSpeech } from '../services/nativeSpeechEngine.js';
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
import ExamExplanationCard from './ExamExplanationCard.jsx';
import { compileUniqueVisualForQuestion } from '../services/examUniqueVisualEngine.js';
import {
  CoVietMeanderStrip,
  CoVietRedSeal,
  CoVietCornerFrame,
  CoVietLiveTimerStrip,
  CoVietTimeReportTable,
  CoVietExamDraftBanner,
  CoVietQuickShortcutBar,
  CoVietPrintCertButton,
  CoVietDifficultyLadderBar
} from './CoVietExamDecor.jsx';
import { saveExamDraft, loadExamDraft, clearExamDraft } from '../services/examDraftRecovery.js';
import PhotoAnchoredExamBuilderPanel from './PhotoAnchoredExamBuilderPanel.jsx';
import {
  DEFAULT_EXAM_DIFFICULTY,
  applyDifficultyToExam
} from '../services/examDifficultyLadder.js';
import { ExamAutoFlowBar, ExamAutoAdvanceBanner } from './ExamAutoFlowBar.jsx';
import { ExamDetailedResultStudio } from './ExamDetailedResultStudio.jsx';
import { analyzeExamAttempt, buildRetrySubsetExam } from '../services/examResultAnalytics.js';
import { scrollToTop, scrollToVocabCards } from '../utils/scrollHelper.js';
import { openGlobalMistakeNotebook, recordDetailedMistake, beginMistakeBatch, endMistakeBatch } from '../services/mistakeNotebookService.js';
import {
  getAutopilotConfig,
  updateAutopilotConfig,
  subscribeAutopilot,
  isAutopilotFeatureActive,
  saveAutopilotResume
} from '../services/systemAutopilotEngine.js';
import {
  getLocalSubscriptionState,
  subscribeSubscriptionState,
  getEffectiveUserTier,
  isAdminUnrestricted,
  evaluateExamSuiteAccess,
  evaluateCapabilityAccess,
  openSubscriptionUpgradeModal
} from '../services/subscriptionTierEngine.js';
import {
  enterExamSession,
  exitExamSession,
  toggleExamDndMode,
  getExamDndState,
  subscribeExamDnd
} from '../services/examFocusDndEngine.js';

const EXAMS_PER_PAGE = 16; // Strict multiple of 2 & 4 (zero orphan rows!)

const TRACK_EXAM_CHROME = {
  ielts: {
    barBg: 'bg-[#1f1238] border-pink-400/50',
    brandBadge: 'exam-hall-pill-active text-white',
    brandText: 'IELTS · COMPUTER-DELIVERED TEST',
    accentBtn: 'exam-hall-play-btn text-white',
    activeChip: 'exam-hall-pill-active text-white border-pink-300/70',
    certHeader: 'from-[#281346] to-[#441752]'
  },
  toeic: {
    barBg: 'bg-[#19153b] border-pink-400/50',
    brandBadge: 'bg-gradient-to-r from-sky-500 to-fuchsia-500 text-white',
    brandText: 'ETS TOEIC® · LISTENING & READING CBT',
    accentBtn: 'exam-hall-play-btn text-white',
    activeChip: 'exam-hall-pill-active text-white border-pink-300/70',
    certHeader: 'from-[#1a1842] to-[#3c1957]'
  },
  vstep: {
    barBg: 'bg-[#171738] border-pink-400/50',
    brandBadge: 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white',
    brandText: 'MOET VSTEP.3-5 · BÀI THI TIẾNG ANH 6 BẬC',
    accentBtn: 'exam-hall-play-btn text-white',
    activeChip: 'exam-hall-pill-active text-white border-pink-300/70',
    certHeader: 'from-[#172042] to-[#2c1a4d]'
  },
  cambridge: {
    barBg: 'bg-[#261142] border-pink-400/50',
    brandBadge: 'exam-hall-pill-active text-white',
    brandText: 'CAMBRIDGE ENGLISH · HSG & CHUYÊN ANH CBT',
    accentBtn: 'exam-hall-play-btn text-white',
    activeChip: 'exam-hall-pill-active text-white border-pink-300/70',
    certHeader: 'from-[#33134c] to-[#5a1756]'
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
            className="exam-hall-play-btn px-2.5 py-2 rounded-xl text-white text-xs font-extrabold flex items-center justify-center gap-1 cursor-pointer"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            <span>Thi Thử</span>
          </button>
          <button
            type="button"
            onClick={() => onSelect(exam, 'practice')}
            className="px-2.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-pink-300/35 text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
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
  paperMode = false,
  autoPlayAudio = false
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
      ? 'text-[17px] sm:text-[18.5px] leading-[1.55]'
      : fontScale === 'sm'
      ? 'text-[13.5px] sm:text-[14px] leading-[1.45]'
      : 'text-[14.5px] sm:text-[16px] leading-[1.48]';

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

  const hasAudio =
    question.skill === 'listening' &&
    Boolean(
      (Array.isArray(question.audioTurns) && question.audioTurns.length > 0) || question.audioText
    );
  const resolvedEnVisual = (question.visual && (question.visual.uniqueId || ['bar_chart', 'line_chart', 'table_matrix', 'business_doc', 'mind_map', 'process_flow'].includes(question.visual.type)))
    ? question.visual
    : compileUniqueVisualForQuestion({
        question,
        qIdx,
        examId: `en_${track}`,
        lang: 'en',
        isStrictExam
      });
  const hasLeftPane = Boolean(question.passageEn || resolvedEnVisual);

  const panelCls = paperMode
    ? 'bg-[#FFFBFD] border-pink-200 text-[#1f122b]'
    : 'exam-q-surface-dark border-pink-300/35 text-[#fdf7fb]';
  const subPanelCls = paperMode
    ? 'bg-[#fdf4fa] border-pink-200 text-[#2b1739]'
    : 'bg-[#140d26]/75 border-pink-300/25 text-slate-100';

  return (
    <div
      data-viewport-exam-body="true"
      className={hasLeftPane ? 'grid grid-cols-1 lg:grid-cols-2 gap-3 items-start' : 'space-y-2.5'}
    >
      {/* LEFT 50% PANE: OFFICIAL ACADEMIC READING PAPER / DSLR PHOTO / CHART / BUSINESS DOC (Never clips photos!) */}
      {hasLeftPane && (
        <div
          className={
            question.passageEn
              ? 'space-y-2.5 min-w-0 lg:max-h-[76vh] lg:overflow-y-auto lg:pr-1 custom-scrollbar'
              : 'space-y-2.5 min-w-0'
          }
        >
          {resolvedEnVisual && (
            <ExamVisualArtwork
              visual={resolvedEnVisual}
              compact={true}
              paperMode={paperMode}
              strictMask={isStrictExam && question.skill === 'listening'}
            />
          )}
          {question.passageEn && (
            <div className={`rounded-xl border p-4 sm:p-5 space-y-2.5 shadow-sm ${panelCls}`}>
              <div className={`flex flex-wrap items-center justify-between gap-2 pb-2 border-b ${paperMode ? 'border-[#E6D6B5]' : 'border-[#4B3A20]'}`}>
                <div className="space-y-0.5">
                  <div className={`text-[10.5px] font-extrabold uppercase tracking-wider ${paperMode ? 'text-[#8B1E24]' : 'text-amber-300'}`}>
                    Official Reading Text
                  </div>
                  {question.passageTitle && (
                    <h4
                      className={`text-base sm:text-lg font-extrabold ${paperMode ? 'text-[#1A120B]' : 'text-white'}`}
                      style={{ fontFamily: 'var(--font-coviet-serif)' }}
                    >
                      {question.passageTitle}
                    </h4>
                  )}
                </div>
                {!isStrictExam && (
                  <button
                    type="button"
                    onClick={() => speakEnglishInstant(question.passageEn.slice(0, 320), { accent: 'UK' })}
                    className={`px-2.5 py-1 rounded-md border text-[11px] font-bold cursor-pointer ${
                      paperMode ? 'bg-[#FAF3E3] hover:bg-[#F2E5C9] border-[#D4BC8B] text-[#7A1C22]' : 'bg-slate-800 border-slate-600 text-amber-200'
                    }`}
                  >
                    <Volume2 className="h-3 w-3 inline mr-1" /> Listen excerpt
                  </button>
                )}
              </div>
              <div className={`whitespace-pre-line font-medium ${textSizeCls}`} style={{ fontFamily: 'var(--font-coviet-serif)' }}>
                {question.passageEn}
              </div>
            </div>
          )}
        </div>
      )}

      {/* RIGHT 50% PANE: ZERO-CLIP AUDIO + PROMINENT QUESTION STEM + ALL 4 OPTIONS FULLY VISIBLE */}
      <div data-no-clip-answers="true" className="space-y-2 min-w-0">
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
            autoPlayEnabled={autoPlayAudio && question.skill === 'listening'}
            autoPlayKey={`${question.id || qIdx}-${examMode}`}
          />
        )}

        {/* Official Numbered Question Box */}
        <div className={`rounded-xl border p-2.5 space-y-1 ${panelCls}`}>
          <div className={`flex flex-wrap items-center justify-between gap-2 pb-1 border-b ${paperMode ? 'border-[#E6D6B5]' : 'border-[#4B3A20]'}`}>
            <div className="flex items-center gap-2 min-w-0 flex-wrap">
              <CoVietRedSeal text={`Q${qIdx + 1}`} sub="OFFICIAL" />
              <span className={`text-xs font-extrabold truncate ${paperMode ? 'text-[#6A4A2E]' : 'text-amber-300'}`}>
                {question.section}
              </span>
            </div>
            {!isStrictExam && question.promptEn && (
              <button
                type="button"
                onClick={() => speakEnglishInstant(question.promptEn, { accent: question.accent || 'UK' })}
                className={`px-2 py-0.5 rounded-md border text-[11px] font-bold cursor-pointer inline-flex items-center gap-1 ${
                  paperMode ? 'bg-[#FAF3E3] hover:bg-[#F2E5C9] border-[#D4BC8B] text-[#7A1C22]' : 'bg-slate-800 border-slate-600 text-amber-200'
                }`}
              >
                <Volume2 className="h-3 w-3" />
                <span>Read</span>
              </button>
            )}
          </div>
          <div className={`font-bold whitespace-pre-line pt-0.5 ${textSizeCls}`}>
            {question.promptEn}
          </div>
        </div>

        {/* 1. MCQ / TFNG / YNNG — Viewport-Fitted 2×2 High-Contrast Optical Bubbles */}
        {(qType === 'mcq' || qType === 'tfng' || qType === 'ynng' || qType === 'matching') && (
          <div
            data-even-grid="true"
            className={`grid grid-cols-1 ${(question.options || []).length === 3 || ((typeof question.options?.[0] === 'string' ? question.options[0].length : question.options?.[0]?.text?.length) || 0) > 125 ? '' : 'sm:grid-cols-2'} gap-2`}
          >
            {(question.options || []).map((opt, oIdx) => {
              const isSelected = answer === oIdx;
              const isCorrect = oIdx === question.correctIndex;
              const optText = typeof opt === 'string' ? opt : (opt?.text || opt?.label || '');
              const letter = (typeof opt === 'object' && opt?.id) ? opt.id : String.fromCharCode(65 + oIdx);
              let cls = paperMode
                ? 'border-pink-200 bg-white hover:border-pink-400 hover:bg-pink-50/70 text-[#1f122b]'
                : 'exam-opt-idle-dark border-pink-300/30';
              let badgeCls = paperMode
                ? 'bg-pink-50 border-pink-300 text-pink-700'
                : 'bg-pink-500/15 border-pink-300/45 text-pink-200';

              if (submitted || (examMode === 'practice' && answer !== undefined && answer !== null)) {
                if (isCorrect) {
                  cls = paperMode ? 'border-emerald-600 bg-emerald-50 text-emerald-950' : 'border-emerald-400 bg-emerald-950/65 text-emerald-50';
                  badgeCls = 'bg-emerald-600 border-emerald-500 text-white';
                } else if (isSelected && !isCorrect) {
                  cls = paperMode ? 'border-rose-600 bg-rose-50 text-rose-950' : 'border-rose-400 bg-rose-950/65 text-rose-50';
                  badgeCls = 'bg-rose-600 border-rose-500 text-white';
                }
              } else if (isSelected) {
                cls = paperMode ? 'border-pink-500 bg-pink-50 text-[#1f122b] ring-2 ring-pink-300/60' : 'exam-opt-selected-dark ring-2 ring-pink-400/50';
                badgeCls = 'exam-hall-pill-active border-pink-200 text-white';
              }

              return (
                <button
                  key={(typeof opt === 'object' && opt?.id) ? opt.id : oIdx}
                  type="button"
                  disabled={submitted || (examMode === 'practice' && answer !== undefined && answer !== null)}
                  onClick={() => onChangeAnswer(oIdx)}
                  className={`p-2 sm:p-2.5 rounded-xl border-2 text-left flex items-center gap-2 cursor-pointer transition-colors disabled:cursor-default ${cls}`}
                >
                  <span className={`w-7 h-7 rounded-full border-2 flex items-center justify-center font-black text-xs shrink-0 ${badgeCls}`}>
                    {letter}
                  </span>
                  <span className="text-[13px] sm:text-[13.5px] font-bold leading-snug flex-1">{optText}</span>
                  {(submitted || (examMode === 'practice' && answer !== undefined)) && isCorrect && (
                    <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0" />
                  )}
                  {(submitted || (examMode === 'practice' && answer !== undefined)) && isSelected && !isCorrect && (
                    <XCircle className="h-5 w-5 text-rose-700 shrink-0" />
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
                <div className={`p-4 rounded-lg border space-y-2 text-xs leading-relaxed ${
                  paperMode
                    ? 'bg-emerald-50 border-emerald-300 text-slate-900'
                    : 'bg-[#0F221C] border-emerald-500/45 text-emerald-50'
                }`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className={`font-extrabold ${paperMode ? 'text-emerald-900' : 'text-emerald-300'}`}>Model Answer (Band 8.5 / C1 Standard):</span>
                    <button
                      type="button"
                      onClick={() => speakEnglishInstant(question.sampleAnswer.slice(0, 380), { accent: 'UK' })}
                      className="px-2.5 py-1 rounded bg-emerald-700 hover:bg-emerald-600 text-white text-[11px] font-bold cursor-pointer"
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
                <div className={`p-3.5 rounded-lg border space-y-1.5 text-xs leading-relaxed ${
                  paperMode
                    ? 'bg-emerald-50 border-emerald-300 text-slate-900'
                    : 'bg-[#0F221C] border-emerald-500/45 text-emerald-50'
                }`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className={`font-extrabold ${paperMode ? 'text-emerald-900' : 'text-emerald-300'}`}>Band 8.5 / C1 Sample Response:</span>
                    <button
                      type="button"
                      onClick={() => speakEnglishInstant(question.sampleAnswer, { accent: question.accent || 'UK' })}
                      className="px-2.5 py-1 rounded bg-emerald-700 hover:bg-emerald-600 text-white text-[11px] font-bold cursor-pointer"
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

        {/* Strategy & Academic Vocab (hidden once answered to avoid duplicating ExplanationCard) */}
        {!isStrictExam && !isPracticeInstant && (question.examTipVi || (question.vocabHighlights && question.vocabHighlights.length > 0)) && (
          <div className={`p-3 rounded-xl border space-y-2 text-xs ${subPanelCls}`}>
            {question.examTipVi && (
              <div className="flex items-start gap-2 leading-relaxed">
                <Lightbulb className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                <span><strong>Chiến thuật phòng thi:</strong> {question.examTipVi}</span>
              </div>
            )}
            {Array.isArray(question.vocabHighlights) && question.vocabHighlights.length > 0 && (
              <div className="grid grid-cols-2 gap-1.5 pt-1.5 border-t border-current/10">
                {question.vocabHighlights.slice(0, 4).map((vh, i) => (
                  <button
                    key={`${vh.term}-${i}`}
                    type="button"
                    onClick={() => speakEnglishInstant(vh.term, { accent: question.accent || 'UK' })}
                    onDoubleClick={() => onOpenLongman?.(vh.term.split(' ')[0])}
                    className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-bold text-left cursor-pointer truncate ${
                      paperMode ? 'bg-white hover:bg-slate-100 border-slate-300 text-slate-900' : 'bg-slate-800/90 hover:bg-slate-700 border-slate-600 text-white'
                    }`}
                  >
                    {vh.term}{vh.ipa ? ` ${vh.ipa}` : ''} · {vh.vi}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Ultra-Crisp Post-Answer Explanation Card (No Raw Asterisks, Dual Theme) */}
        {isPracticeInstant && (question.explanation || question.explanationVi) && (
          <>
            <ExamExplanationCard
              question={question}
              isCorrect={
                ['mcq', 'tfng', 'ynng', 'matching'].includes(qType) && answer !== undefined && answer !== null
                  ? Number(answer) === Number(question.correctIndex)
                  : null
              }
              correctLabel={
                ['mcq', 'tfng', 'ynng', 'matching'].includes(qType) && Array.isArray(question.options) && question.options[question.correctIndex]
                  ? `${typeof question.options[question.correctIndex] === 'object' ? (question.options[question.correctIndex].id || String.fromCharCode(65 + question.correctIndex)) : String.fromCharCode(65 + question.correctIndex)}`
                  : ''
              }
              paperMode={paperMode}
              lang="en"
            />
            {Array.isArray(question.vocabHighlights) && question.vocabHighlights.length > 0 && (
              <div className="grid grid-cols-2 gap-1.5">
                {question.vocabHighlights.slice(0, 4).map((vh, i) => (
                  <button
                    key={`${vh.term}-${i}`}
                    type="button"
                    onClick={() => speakEnglishInstant(vh.term, { accent: question.accent || 'UK' })}
                    onDoubleClick={() => onOpenLongman?.(vh.term.split(' ')[0])}
                    className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-bold text-left cursor-pointer truncate ${
                      paperMode
                        ? 'bg-white hover:bg-slate-100 border-[#D4BC8B] text-[#1A120B]'
                        : 'bg-[#1B1726] hover:bg-[#272138] border-[#594626] text-amber-200'
                    }`}
                  >
                    {vh.term}{vh.ipa ? ` ${vh.ipa}` : ''} · {vh.vi || vh.meaning}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
});

export default function EnglishProExamSuite({ onNavigateTab, onOpenLongman, addToast }) {
  const [hubTab, setHubTab] = useState(() => {
    try {
      const target = sessionStorage.getItem('kids_en_target_track');
      if (target && ['ielts', 'toeic', 'vstep', 'cambridge', 'analytics'].includes(target)) {
        sessionStorage.removeItem('kids_en_target_track');
        return target;
      }
    } catch {}
    return 'ielts';
  });
  const [sectionCatalogMode, setSectionCatalogMode] = useState('full'); // 'full' | 'listening' | 'reading' | 'writing' | 'speaking'
  const [searchQuery, setSearchQuery] = useState('');
  const [topicFilter, setTopicFilter] = useState('all');
  const [formatFilter, setFormatFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [mobileExamExtrasOpen, setMobileExamExtrasOpen] = useState(false);

  const [photoBuilderMode, setPhotoBuilderMode] = useState(() => {
    try {
      const pm = sessionStorage.getItem('kids_en_open_photo_mode');
      if (pm === 'exam' || pm === 'drill') {
        sessionStorage.removeItem('kids_en_open_photo_mode');
        return pm;
      }
    } catch {}
    return null;
  }); // null | 'exam' | 'drill'
  const [history, setHistory] = useState(() => loadEnglishCbtHistory());
  const [wrongBook, setWrongBook] = useState(() => loadEnglishWrongBook());
  const [wrongTrackFilter, setWrongTrackFilter] = useState('all');
  const [savedDraft, setSavedDraft] = useState(() => loadExamDraft('english'));
  const [sheetFilter, setSheetFilter] = useState('all');
  const [mobilePaletteOpen, setMobilePaletteOpen] = useState(false);
  const [mobileDisplayToolsOpen, setMobileDisplayToolsOpen] = useState(false);
  const [examDndActive, setExamDndActive] = useState(() => getExamDndState().active);
  const [selectedDifficulty, setSelectedDifficulty] = useState(DEFAULT_EXAM_DIFFICULTY);
  const [subState, setSubState] = useState(() => getLocalSubscriptionState());
  useEffect(() => subscribeSubscriptionState(setSubState), []);
  const currentUserObj = useMemo(() => {
    try { return JSON.parse(localStorage.getItem('v5_user_info') || 'null'); } catch { return null; }
  }, []);
  const effectiveUserTier = getEffectiveUserTier(currentUserObj);
  const adminUnrestrictedTier = isAdminUnrestricted(currentUserObj);
  const [autoReadFeedback, setAutoReadFeedback] = useState(true);
  const [autoAdvanceState, setAutoAdvanceState] = useState(null);
  const [lobbyExportBusy, setLobbyExportBusy] = useState('');
  const [sourceExamBeforeRetry, setSourceExamBeforeRetry] = useState(null);
  const [autopilotCfg, setAutopilotCfg] = useState(() => getAutopilotConfig());
  const autoAdvanceTimerRef = useRef(null);
  const autoAdvanceIntervalRef = useRef(null);

  useEffect(() => subscribeAutopilot(setAutopilotCfg), []);

  const [preExamLobby, setPreExamLobby] = useState(null);
  const [activeExam, setActiveExam] = useState(null);
  const [examMode, setExamMode] = useState('practice');
  const [paperMode, setPaperMode] = useState(false); // Cosmic Dark Cổ Việt Mực Đêm default!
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
    const unsubDnd = subscribeExamDnd((st) => setExamDndActive(Boolean(st?.active)));
    window.addEventListener(ENGLISH_CBT_EVENT, sync);
    window.addEventListener('kids-vault-restored', sync);
    return () => {
      unsubDnd();
      exitExamSession();
      window.removeEventListener(ENGLISH_CBT_EVENT, sync);
      window.removeEventListener('kids-vault-restored', sync);
      stopSpeaking();
    };
  }, []);

  // Automatically engage Exam Do-Not-Disturb Focus Mode while actively taking an English exam
  useEffect(() => {
    if (activeExam && !submitted) {
      enterExamSession({
        examTitle: activeExam.title || String(activeExam.track || 'IELTS').toUpperCase(),
        examLang: 'en',
        examMode
      });
    } else {
      exitExamSession();
    }
  }, [activeExam, submitted, examMode]);

  const bestByExamId = useMemo(() => getBestEnglishScoreById(history), [history]);
  const activeTrack = hubTab === 'toeic' || hubTab === 'vstep' ? hubTab : 'ielts';
  const activeTrackMeta = ENGLISH_TRACK_META[activeTrack];
  const fullTrackCatalog = useMemo(() => {
    if (sectionCatalogMode !== 'full' && activeTrackMeta.skills.includes(sectionCatalogMode)) {
      return getEnglishSectionSuperCatalog(activeTrack, sectionCatalogMode);
    }
    return getEnglishExamCatalog(activeTrack);
  }, [activeTrack, activeTrackMeta, sectionCatalogMode]);

  useEffect(() => {
    setSectionCatalogMode('full');
  }, [hubTab]);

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
  }, [hubTab, sectionCatalogMode, topicFilter, formatFilter, statusFilter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredCatalog.length / EXAMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const visibleExams = useMemo(() => {
    const start = (safePage - 1) * EXAMS_PER_PAGE;
    return filteredCatalog.slice(start, start + EXAMS_PER_PAGE);
  }, [filteredCatalog, safePage]);

  const cancelAutoAdvance = useCallback(() => {
    if (autoAdvanceTimerRef.current) {
      if (typeof autoAdvanceTimerRef.current === 'function') autoAdvanceTimerRef.current();
      else clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
    if (autoAdvanceIntervalRef.current) {
      clearInterval(autoAdvanceIntervalRef.current);
      autoAdvanceIntervalRef.current = null;
    }
    setAutoAdvanceState(null);
  }, []);

  const cancelAutoAdvanceRef = useRef(cancelAutoAdvance);
  cancelAutoAdvanceRef.current = cancelAutoAdvance;

  useEffect(() => () => cancelAutoAdvance(), [cancelAutoAdvance]);

  const launchBuiltExam = useCallback((examObj, mode = 'practice', diffOverride = null) => {
    const diffId = diffOverride || selectedDifficulty || DEFAULT_EXAM_DIFFICULTY;
    if (!examObj?.isWrongBookDrill) {
      const numMatch = String(examObj?.code || examObj?.id || '').match(/(\d+)/);
      const examIdx = Number(examObj?.number || examObj?.index || (numMatch ? numMatch[1] : 1)) || 1;
      const examGate = evaluateExamSuiteAccess({
        suite: examObj?.track || 'ielts',
        examIndex: examIdx,
        difficulty: diffId,
        userTier: effectiveUserTier,
        isAdmin: adminUnrestrictedTier
      });
      if (!examGate.allowed) {
        addToast?.(examGate.summaryText, 'warning');
        openSubscriptionUpgradeModal({ tier: examGate.requiredTier, reason: examGate.summaryText });
        return;
      }
    }
    stopSpeaking();
    cancelAutoAdvanceRef.current?.();
    const readyExam = (examObj?.isWrongBookDrill || examObj?.isPhotoAnchored) ? examObj : applyDifficultyToExam(examObj, diffId, 'en');
    if (!readyExam.isWrongBookDrill) {
      setSourceExamBeforeRetry(readyExam);
    }
    const timers = readyExam.sectionTimers || buildOfficialEnglishSectionTimers(readyExam.track, readyExam.questions || []);
    const initElapsed = {};
    Object.keys(timers.budgetSec).forEach((sk) => { initElapsed[sk] = 0; });
    warnedMilestonesRef.current = new Set();

    setPreExamLobby(null);
    setActiveExam(readyExam);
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
  }, [selectedDifficulty]);

  const handleSelectExamCard = useCallback((examMeta, mode = 'practice') => {
    const numMatch = String(examMeta?.code || examMeta?.id || '').match(/(\d+)/);
    const examIdx = Number(examMeta?.number || examMeta?.index || (numMatch ? numMatch[1] : 1)) || 1;
    const examGate = evaluateExamSuiteAccess({
      suite: examMeta?.track || 'ielts',
      examIndex: examIdx,
      difficulty: selectedDifficulty || DEFAULT_EXAM_DIFFICULTY,
      userTier: effectiveUserTier,
      isAdmin: adminUnrestrictedTier
    });
    if (!examGate.allowed) {
      addToast?.(examGate.summaryText, 'warning');
      openSubscriptionUpgradeModal({ tier: examGate.requiredTier, reason: examGate.summaryText });
      return;
    }
    if (mode === 'exam') {
      setPreExamLobby({ meta: examMeta, mode: 'exam', fullLength: false });
      scrollToTop(true);
      return;
    }
    launchBuiltExam(buildEnglishExamFromMeta(examMeta, { fullLength: false }), 'practice');
  }, [launchBuiltExam, selectedDifficulty, effectiveUserTier, adminUnrestrictedTier, addToast]);

  const handleSubmitExam = useCallback(() => {
    if (!activeExam || submitted) return;
    stopSpeaking();
    cancelAutoAdvanceRef.current?.();
    const summary = computeEnglishExamScore(activeExam, answers);
    const rec = recordEnglishCbtAttempt({
      exam: activeExam,
      answers,
      mode: examMode,
      elapsedSec,
      scoreSummary: summary
    });
    // Sync wrong English questions into Global Mistake Notebook Pro cleanly (batched: 1 single write!)
    beginMistakeBatch();
    try {
      const qs = Array.isArray(activeExam.questions) ? activeExam.questions : [];
      qs.forEach((q, qi) => {
        const chosenVal = answers[qi];
        const ev = evaluateEnglishQuestion(q, chosenVal);
        if (!ev?.correct) {
          const rawOpts = Array.isArray(q.options) ? q.options : [];
          const correctText =
            typeof q.correctAnswer === 'string' && q.correctAnswer.trim()
              ? q.correctAnswer
              : rawOpts[Number(q.correctIndex)]?.text || String(q.sampleAnswer || '');
          const chosenText =
            typeof chosenVal === 'number' && rawOpts[chosenVal]
              ? (rawOpts[chosenVal]?.text || '')
              : String(chosenVal?.text || chosenVal || '(Bỏ trống)');
          recordDetailedMistake({
            exercise: {
              uid: `en_cbt:${activeExam.id}:${q.id ?? qi}`,
              mode: 'grammar_theory',
              lang: 'en',
              level: `${String(activeExam.track || 'ielts').toUpperCase()}`,
              tier: activeExam.track === 'vstep' ? 6 : 8,
              term: q.vocabHighlights?.[0]?.term || q.section || 'Exam Question',
              phonetic: q.vocabHighlights?.[0]?.ipa || '',
              meaning: q.vocabHighlights?.[0]?.vi || '',
              prompt: q.promptEn || `Question #${qi + 1}`,
              subPrompt: [q.section, q.passageTitle].filter(Boolean).join(' • '),
              sentence: q.audioText || q.transcript || '',
              sentenceVi: q.transcriptVi || q.explanation || '',
              explanation: q.explanation || '',
              answerDisplay: correctText,
              options: rawOpts.map((o, oi) => ({
                id: `en_${oi}`,
                label: o?.text || String(o),
                sub: '',
                isCorrect: oi === Number(q.correctIndex)
              }))
            },
            chosenAnswer: chosenText,
            elapsedSec: Math.max(1, Math.round(Number(questionTimeMap[qi]) || (Number(elapsedSec) / Math.max(1, qs.length)))),
            source: 'english_exams',
            sourceLabel: `🇬🇧 ${activeExam.title || String(activeExam.track || 'IELTS').toUpperCase()}`
          });
        }
      });
    } catch {} finally {
      endMistakeBatch();
    }
    clearExamDraft('english');
    setSavedDraft(null);
    setHistory(rec.history);
    setWrongBook(loadEnglishWrongBook());
    setLastSummary({ ...summary, wrongAdded: rec.wrongAdded });
    setSubmitted(true);
    setConfirmWarn(false);
    setMobilePaletteOpen(false);
    addToast?.(`Kết quả quy đổi: ${summary.headlineScore} (${summary.cefr})`, 'success');
    scrollToTop(true);
  }, [activeExam, submitted, answers, examMode, elapsedSec, questionTimeMap, addToast]);

  const handleJumpNextNow = useCallback(() => {
    const qsLen = activeExam?.questions?.length || 0;
    cancelAutoAdvance();
    stopSpeaking();
    setCurrentQIdx((i) => Math.min(Math.max(0, qsLen - 1), i + 1));
  }, [activeExam, cancelAutoAdvance]);

  const handleAnswerSelect = useCallback((val, qIdxOverride = null) => {
    if (!activeExam || submitted) return;
    const targetIdx = qIdxOverride !== null ? qIdxOverride : currentQIdx;
    const qs = activeExam.questions || [];
    const q = qs[targetIdx];
    if (!q) return;

    setAnswers((prev) => ({ ...prev, [targetIdx]: val }));
    cancelAutoAdvance();

    const isSingleChoice =
      Array.isArray(q.options) &&
      q.options.length >= 2 &&
      typeof val === 'number';

    if (
      !isSingleChoice ||
      targetIdx >= qs.length - 1 ||
      !isAutopilotFeatureActive('autoAdvance')
    ) {
      return;
    }

    const ev = examMode === 'practice' ? evaluateEnglishQuestion(q, val) : null;
    const verdict = ev ? (ev.correct ? 'correct' : 'wrong') : 'selected';
    const baseMs = Math.max(850, Number(autopilotCfg.examAdvanceMs) || 1600);
    const totalMs = verdict === 'wrong' ? Math.max(baseMs + 900, 2400) : baseMs;

    if (examMode === 'practice' && autoReadFeedback && ev && !ev.correct && q.options?.[Number(q.correctIndex)]?.text) {
      try {
        speakEnglishInstant(q.options[Number(q.correctIndex)].text, { accent: q.accent || 'UK' });
      } catch {}
    }

    const startTs = Date.now();
    setAutoAdvanceState({
      active: true,
      remainingMs: totalMs,
      totalMs,
      waitingSpeech: false,
      verdict,
      nextNumber: targetIdx + 2
    });

    autoAdvanceIntervalRef.current = setInterval(() => {
      const rem = Math.max(0, totalMs - (Date.now() - startTs));
      setAutoAdvanceState((prev) => (prev?.active ? { ...prev, remainingMs: rem } : null));
    }, 100);

    autoAdvanceTimerRef.current = scheduleAfterSpeech(
      () => {
        cancelAutoAdvance();
        setCurrentQIdx((i) => Math.min(qs.length - 1, i + 1));
      },
      {
        minDelayMs: totalMs,
        settleMs: 360,
        onWaitingStateChange: (waiting) => {
          setAutoAdvanceState((prev) => (prev?.active ? { ...prev, waitingSpeech: waiting } : null));
        }
      }
    );
  }, [activeExam, submitted, currentQIdx, examMode, autopilotCfg.examAdvanceMs, autoReadFeedback, cancelAutoAdvance]);

  const handleAnswerSelectRef = useRef(handleAnswerSelect);
  handleAnswerSelectRef.current = handleAnswerSelect;

  const handleLobbyExportDocx = useCallback(async (meta, fullLength, mode) => {
    if (!meta || lobbyExportBusy) return;
    const docGate = evaluateCapabilityAccess('docx_export', {
      userTier: effectiveUserTier,
      isAdmin: adminUnrestrictedTier
    });
    if (!docGate.allowed) {
      addToast?.(docGate.summaryText, 'warning');
      openSubscriptionUpgradeModal({ tier: docGate.requiredTier, reason: docGate.summaryText });
      return;
    }
    setLobbyExportBusy(mode);
    try {
      const built = buildEnglishExamFromMeta(meta, { fullLength });
      const timers = buildOfficialEnglishSectionTimers(built.track, built.questions || []);
      const { exportExamToWordDocx } = await import('../services/examWordExporter.js');
      const res = exportExamToWordDocx({
        exam: built,
        mode,
        lang: 'en',
        sectionBudgetSec: timers.budgetSec,
        skillMetaMap: ENGLISH_SKILL_META
      });
      if (res?.ok) addToast?.(`Đã xuất file Word: ${res.fileName}`, 'success');
    } catch (err) {
      addToast?.(err?.message || 'Chưa thể xuất file Word lúc này.', 'error');
    } finally {
      setLobbyExportBusy('');
    }
  }, [lobbyExportBusy, addToast]);

  const lastDiagnostics = useMemo(() => {
    if (!submitted || !activeExam || !lastSummary) return null;
    const tMetaLocal = ENGLISH_TRACK_META[activeExam.track] || ENGLISH_TRACK_META.ielts;
    return analyzeExamAttempt({
      exam: activeExam,
      answers,
      flaggedMap,
      questionTimeMap,
      sectionBudgetSec,
      sectionElapsedSec,
      summary: lastSummary,
      evaluateFn: evaluateEnglishQuestion,
      skillMetaMap: ENGLISH_SKILL_META,
      lang: 'en',
      totalElapsedSec: elapsedSec,
      targetSecPerQuestion: tMetaLocal.secPerQuestionTarget || 60
    });
  }, [submitted, activeExam, lastSummary, answers, flaggedMap, questionTimeMap, sectionBudgetSec, sectionElapsedSec, elapsedSec]);

  const submitRef = useRef(handleSubmitExam);
  submitRef.current = handleSubmitExam;

  const handleResumeEnglishDraft = useCallback(() => {
    if (!savedDraft?.examMeta) {
      clearExamDraft('english');
      setSavedDraft(null);
      return;
    }
    const built = buildEnglishExamFromMeta(savedDraft.examMeta, { fullLength: false });
    launchBuiltExam(built, savedDraft.examMode || 'practice');
    setAnswers(savedDraft.answers || {});
    setFlaggedMap(savedDraft.flaggedMap || {});
    setCurrentQIdx(Math.min((built.questions?.length || 100) - 1, savedDraft.currentQIdx || 0));
    if (savedDraft.secondsLeft > 0) setSecondsLeft(savedDraft.secondsLeft);
    if (savedDraft.elapsedSec > 0) setElapsedSec(savedDraft.elapsedSec);
    if (savedDraft.sectionLeftSec && Object.keys(savedDraft.sectionLeftSec).length > 0) setSectionLeftSec(savedDraft.sectionLeftSec);
    if (savedDraft.sectionElapsedSec && Object.keys(savedDraft.sectionElapsedSec).length > 0) setSectionElapsedSec(savedDraft.sectionElapsedSec);
    addToast?.(`Đã khôi phục bài thi tại câu #${(savedDraft.currentQIdx || 0) + 1}`, 'success');
  }, [savedDraft, launchBuiltExam, addToast]);

  // Pro Auto-Save English Exam Draft
  useEffect(() => {
    if (!activeExam || submitted || activeExam.isWrongBookDrill) return;
    const qs = activeExam.questions || [];
    const ansCnt = qs.filter((_, idx) => {
      const r = answers[idx];
      if (r === undefined || r === null || r === '') return false;
      if (typeof r === 'object' && !r.text && !r.recorded && !r.fluency) return false;
      return true;
    }).length;
    if (ansCnt === 0 && currentQIdx === 0) return;
    saveExamDraft('english', {
      examId: activeExam.id,
      examTitle: activeExam.title,
      examKind: activeExam.isSectionSuper ? 'section_super' : 'full',
      examMeta: {
        id: activeExam.id,
        track: activeExam.track,
        focusSkill: activeExam.focusSkill || null,
        isSectionSuper: Boolean(activeExam.isSectionSuper),
        examNumber: activeExam.examNumber,
        seed: activeExam.seed,
        title: activeExam.title,
        subtitle: activeExam.subtitle,
        topicId: activeExam.topicId,
        topicName: activeExam.topicName,
        topicVi: activeExam.topicVi,
        subFormat: activeExam.subFormat,
        targetBand: activeExam.targetBand,
        accent: activeExam.accent,
        durationMinutes: activeExam.durationMinutes,
        skills: activeExam.skills,
        strictAudioPlays: activeExam.strictAudioPlays
      },
      examMode,
      currentQIdx,
      totalQuestions: qs.length,
      answeredCount: ansCnt,
      answers,
      flaggedMap,
      secondsLeft,
      totalBudgetSec,
      elapsedSec,
      sectionBudgetSec,
      sectionLeftSec,
      sectionElapsedSec
    });
    setSavedDraft(loadExamDraft('english'));
  }, [activeExam, submitted, answers, flaggedMap, currentQIdx, examMode]); // eslint-disable-line react-hooks/exhaustive-deps

  // Pro Keyboard Shortcuts (1-4 / A-D select option, Left/Right nav, F flag)
  useEffect(() => {
    if (!activeExam || submitted) return undefined;
    const onKeyDown = (e) => {
      const tag = String(e.target?.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target?.isContentEditable) return;
      const qs = activeExam.questions || [];
      const q = qs[currentQIdx];
      if (!q) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        stopSpeaking();
        cancelAutoAdvanceRef.current?.();
        setCurrentQIdx((i) => Math.min(qs.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stopSpeaking();
        cancelAutoAdvanceRef.current?.();
        setCurrentQIdx((i) => Math.max(0, i - 1));
      } else if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        setFlaggedMap((p) => ({ ...p, [currentQIdx]: !p[currentQIdx] }));
      } else if (e.key.toLowerCase() === 'r' && (q.audioText || q.transcript)) {
        e.preventDefault();
        speakEnglishInstant(q.audioText || q.transcript, { accent: q.accent || 'UK' });
      } else if (Array.isArray(q.options) && q.options.length > 0) {
        const keyMap = { '1': 0, '2': 1, '3': 2, '4': 3, a: 0, b: 1, c: 2, d: 3 };
        const picked = keyMap[e.key.toLowerCase()];
        if (picked !== undefined && picked < q.options.length) {
          const isPracticeLocked = examMode === 'practice' && answers[currentQIdx] !== undefined && answers[currentQIdx] !== null;
          if (!isPracticeLocked) {
            e.preventDefault();
            handleAnswerSelectRef.current?.(picked, currentQIdx);
          }
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeExam, submitted, currentQIdx, examMode, answers]);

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
  // PRE-EXAM OFFICIAL CBT LOBBY (High-Contrast Cosmic Dark Heritage Briefing)
  // =========================================================================
  if (preExamLobby && !activeExam) {
    const { meta, fullLength } = preExamLobby;
    const tMeta = ENGLISH_TRACK_META[meta.track];
    const chrome = TRACK_EXAM_CHROME[meta.track] || TRACK_EXAM_CHROME.ielts;
    return (
      <div
        data-exam-hall-root="true"
        data-exam-lobby-card="true"
        data-coviet-paper="dark"
        className="max-w-4xl mx-auto rounded-2xl overflow-hidden shadow-2xl"
      >
        <div className="px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-2 border-b border-pink-300/30">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-2xl bg-gradient-to-br from-pink-500 to-fuchsia-600 text-white flex items-center justify-center text-lg shadow shrink-0">🦉</span>
            <div>
              <div className="text-[10.5px] font-extrabold uppercase tracking-wider text-pink-300">{chrome.brandText}</div>
              <div className="text-sm sm:text-base font-black mt-0.5">Candidate Instructions &amp; Room Check</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setPreExamLobby(null)}
            className="h-8 px-3 rounded-xl bg-white/10 hover:bg-white/20 border border-pink-300/35 text-xs font-extrabold cursor-pointer"
          >
            ← Quay lại kho đề
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-4">
          <div className="space-y-1.5">
            <h2 className="text-lg sm:text-xl font-black text-[#F5D38A] leading-snug">{meta.title}</h2>
            <p className="text-xs sm:text-sm text-slate-200 font-medium">{meta.subtitle}</p>
          </div>

          <div data-even-grid="true" className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="p-3 rounded-xl bg-[#1D172E] border border-[#594626] text-center">
              <div className="text-base sm:text-lg font-black text-white font-mono whitespace-nowrap">100 câu</div>
              <div className="text-[10px] text-amber-200/85 font-extrabold uppercase mt-0.5">Khác nhau 100%</div>
            </div>
            <div className="p-3 rounded-xl bg-[#1D172E] border border-[#594626] text-center">
              <div className="text-base sm:text-lg font-black text-sky-300 font-mono whitespace-nowrap">{meta.durationMinutes} phút</div>
              <div className="text-[10px] text-amber-200/85 font-extrabold uppercase mt-0.5">Time Allowed</div>
            </div>
            <div className="p-3 rounded-xl bg-[#1D172E] border border-[#594626] text-center">
              <div className="text-sm sm:text-base font-black text-emerald-300 font-mono whitespace-nowrap">{tMeta.scaleLabel.replace(/\s*–\s*/, '–')}</div>
              <div className="text-[10px] text-amber-200/85 font-extrabold uppercase mt-0.5">Official Scale</div>
            </div>
            <div className="p-3 rounded-xl bg-[#1D172E] border border-[#594626] text-center">
              <div className="text-base sm:text-lg font-black text-amber-300 font-mono whitespace-nowrap">{meta.accent} / Mix</div>
              <div className="text-[10px] text-amber-200/85 font-extrabold uppercase mt-0.5">Audio Accent</div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#1A1528] border border-[#4B3A20] space-y-3 text-xs">
            <div className="font-black text-[#F5D38A] flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
              <span>Cấu trúc bài thi 100 câu chuẩn quốc tế (0 câu trùng):</span>
            </div>
            <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setPreExamLobby((p) => ({ ...p, fullLength: false }))}
                className={`p-3.5 rounded-xl border-2 text-left cursor-pointer transition-colors ${
                  !fullLength
                    ? 'border-[#F5D38A] bg-[#261D36] text-white shadow'
                    : 'border-white/15 bg-[#120E1C] text-slate-300 hover:border-amber-400/50'
                }`}
              >
                <div className="font-black text-xs text-[#F5D38A]">100 Câu Tiêu Chuẩn ({meta.durationMinutes} phút)</div>
                <div className="text-[11px] text-slate-200/90 mt-1 leading-relaxed">Đủ 100 câu phân bố chuẩn Listening · Reading · Writing · Speaking &amp; biểu đồ.</div>
              </button>
              <button
                type="button"
                onClick={() => setPreExamLobby((p) => ({ ...p, fullLength: true }))}
                className={`p-3.5 rounded-xl border-2 text-left cursor-pointer transition-colors ${
                  fullLength
                    ? 'border-[#F5D38A] bg-[#261D36] text-white shadow'
                    : 'border-white/15 bg-[#120E1C] text-slate-300 hover:border-amber-400/50'
                }`}
              >
                <div className="font-black text-xs text-[#F5D38A]">100 Câu Học Thuật Chuyên Sâu ({Math.min(150, meta.durationMinutes + 30)} phút)</div>
                <div className="text-[11px] text-slate-200/90 mt-1 leading-relaxed">Tăng tỷ trọng bài đọc dài Cambridge/MOET kép &amp; câu hỏi học thuật Band 8.0+.</div>
              </button>
            </div>
          </div>

          {/* Ultra-Detailed 2×2 Luxury Action Deck (Primary Launch + Word Export) */}
          <div className="space-y-3 pt-4 border-t border-[#4B3A20]">
            {/* Row 1: 2 Large Primary Exam Launch Cards */}
            <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                data-exam-touch-btn="true"
                onClick={() => launchBuiltExam(buildEnglishExamFromMeta(meta, { fullLength }), 'practice')}
                style={{ minHeight: '72px' }}
                className="p-3.5 sm:p-4 rounded-2xl bg-[#1F1830] hover:bg-[#2B2142] border-2 border-[#C99B3B]/65 text-left flex items-center gap-3.5 cursor-pointer transition-colors shadow-lg"
              >
                <span className="w-11 h-11 rounded-xl bg-[#34264E] border border-[#F5D38A]/45 text-[#F5D38A] flex items-center justify-center shrink-0">
                  <BookOpen className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1 space-y-0.5">
                  <span className="block text-sm sm:text-[15px] font-black text-[#F5D38A] leading-tight">
                    Chế Độ Luyện Tập Tự Do
                  </span>
                  <span className="block text-[11.5px] text-slate-300 leading-snug">
                    Không áp lực giờ · Xem giải thích, đáp án &amp; từ vựng ngay
                  </span>
                </span>
              </button>

              <button
                type="button"
                data-exam-touch-btn="true"
                onClick={() => launchBuiltExam(buildEnglishExamFromMeta(meta, { fullLength }), 'exam')}
                style={{ minHeight: '72px' }}
                className={`p-3.5 sm:p-4 rounded-2xl border-2 border-[#F5D38A]/65 text-left flex items-center gap-3.5 cursor-pointer shadow-xl transition-colors ${chrome.accentBtn}`}
              >
                <span className="w-11 h-11 rounded-xl bg-white/20 border border-white/35 text-white flex items-center justify-center shrink-0">
                  <Play className="h-5 w-5 fill-current" />
                </span>
                <span className="min-w-0 flex-1 space-y-0.5">
                  <span className="block text-sm sm:text-[15.5px] font-black text-white leading-tight">
                    Start Official Test
                  </span>
                  <span className="block text-[11.5px] text-white/90 leading-snug">
                    Thi thật {fullLength ? Math.min(150, meta.durationMinutes + 30) : meta.durationMinutes} phút · Chuông hiệu &amp; chấm điểm {tMeta.scaleLabel.replace(/\s*–\s*/, '–')}
                  </span>
                </span>
              </button>
            </div>

            {/* Row 2: 2 Detailed Word (.docx) Export Cards */}
            <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                data-exam-touch-btn="true"
                disabled={Boolean(lobbyExportBusy)}
                onClick={() => handleLobbyExportDocx(meta, fullLength, 'exam_paper')}
                style={{ minHeight: '62px' }}
                className="p-3 sm:p-3.5 rounded-2xl bg-[#131F38] hover:bg-[#1C2D50] border border-sky-400/45 text-left flex items-center gap-3 cursor-pointer transition-colors disabled:opacity-55"
              >
                <span className="w-10 h-10 rounded-xl bg-sky-500/20 border border-sky-400/40 text-sky-300 flex items-center justify-center shrink-0">
                  <FileDown className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1 space-y-0.5">
                  <span className="block text-xs sm:text-[13.5px] font-extrabold text-sky-100 leading-tight">
                    {lobbyExportBusy === 'exam_paper' ? 'Đang xuất file Word...' : 'Xuất Đề Thi Word (.docx)'}
                  </span>
                  <span className="block text-[11px] text-slate-300 leading-snug">
                    Bản in sạch chuẩn A4 · Đầy đủ 100 câu &amp; phiếu trả lời
                  </span>
                </span>
              </button>

              <button
                type="button"
                data-exam-touch-btn="true"
                disabled={Boolean(lobbyExportBusy)}
                onClick={() => handleLobbyExportDocx(meta, fullLength, 'answer_key')}
                style={{ minHeight: '62px' }}
                className="p-3 sm:p-3.5 rounded-2xl bg-[#281E12] hover:bg-[#382917] border border-amber-400/50 text-left flex items-center gap-3 cursor-pointer transition-colors disabled:opacity-55"
              >
                <span className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-300 flex items-center justify-center shrink-0">
                  <KeyRound className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1 space-y-0.5">
                  <span className="block text-xs sm:text-[13.5px] font-extrabold text-amber-200 leading-tight">
                    {lobbyExportBusy === 'answer_key' ? 'Đang xuất đáp án...' : 'Xuất Đáp Án & Lời Giải (.docx)'}
                  </span>
                  <span className="block text-[11px] text-slate-300 leading-snug">
                    Ma trận đáp án, Tape Script &amp; giải thích chi tiết
                  </span>
                </span>
              </button>
            </div>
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
      <div data-exam-hall-root="true" className="space-y-2.5 sm:space-y-3">
        {/* Compact Cute Theme-Synced Sticky English Exam Top Bar + 1-Tap Do-Not-Disturb Toggle */}
        <div
          data-exam-sticky-bar="true"
          className={`sticky top-[var(--mob-exam-sticky-top)] md:top-2 z-30 rounded-2xl overflow-hidden shadow-xl ${chrome.barBg}`}
        >
          <CoVietMeanderStrip tone="gold" />
          <div className="px-2.5 py-2 sm:px-3.5 sm:py-2.5 space-y-1.5">
            {/* Row 1: Back · Cute Owl Emblem + Compact Title · Clock · Submit */}
            <div className="flex items-center justify-between gap-1.5 min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 flex-1">
                <button
                  type="button"
                  onClick={() => {
                    stopSpeaking();
                    exitExamSession();
                    setActiveExam(null);
                  }}
                  className="exam-header-btn h-8 px-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-pink-300/35 text-xs font-extrabold flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Kho Đề</span>
                </button>
                <span className="w-7 h-7 rounded-xl bg-gradient-to-br from-pink-500 to-violet-600 text-white flex items-center justify-center text-sm shrink-0 shadow-sm" aria-hidden="true">
                  🦉
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className={`px-2 py-0.5 rounded-full text-[9.5px] font-black uppercase tracking-wider truncate max-w-[190px] sm:max-w-none ${chrome.brandBadge}`}>
                      {chrome.brandText}
                    </span>
                    <span className="hidden md:inline-flex">
                      <CoVietRedSeal text="CBT HD" />
                    </span>
                    {activeExam.difficultyMeta && (
                      <span className={`hidden sm:inline-flex px-2 py-0.5 rounded-full border text-[10px] font-black ${activeExam.difficultyMeta.badgeCls}`}>
                        {activeExam.difficultyMeta.emoji} {activeExam.difficultyMeta.shortLabel}
                      </span>
                    )}
                  </div>
                  <h3 className="exam-header-title text-[11.5px] sm:text-xs font-extrabold truncate mt-0.5">
                    {activeExam.title}
                  </h3>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {!submitted && (
                  <div className={`h-8 px-2.5 rounded-xl border font-mono font-black text-xs flex items-center gap-1 ${
                    examMode === 'exam' && secondsLeft <= 120
                      ? 'bg-rose-600 border-white text-white'
                      : 'bg-black/30 border-pink-300/40 text-pink-200'
                  }`}>
                    <Clock className="h-3.5 w-3.5 shrink-0" />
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
                    className="exam-hall-play-btn h-8 px-2.5 sm:px-3.5 rounded-xl text-white text-[11.5px] font-black cursor-pointer shadow flex items-center gap-1"
                  >
                    <Award className="h-3.5 w-3.5 shrink-0" />
                    <span className="hidden sm:inline">Submit</span>
                    <span className="sm:hidden">Nộp</span>
                    <span className="font-mono">({answeredCount}/{questions.length})</span>
                  </button>
                )}
              </div>
            </div>

            {/* Row 2: Compact Cute Focus DND Pill + Display Controls */}
            <div className="flex items-center justify-between gap-1.5 flex-wrap">
              <div className="flex items-center gap-1.5 flex-wrap">
                {!submitted && (
                  <button
                    type="button"
                    data-exam-dnd-toggle="true"
                    data-dnd-active={examDndActive ? 'true' : 'false'}
                    onClick={() => {
                      const next = toggleExamDndMode();
                      addToast?.(
                        next.active
                          ? '🔕 Đã BẬT chế độ Không Làm Phiền khi thi (ẩn thanh điều hướng, AI nổi & tạm dừng nhạc nền).'
                          : '🔔 Đã TẮT chế độ Không Làm Phiền — hiện lại thanh hệ thống.',
                        'info'
                      );
                    }}
                    className={`h-7 px-2.5 rounded-full border text-[10.5px] font-black inline-flex items-center gap-1 cursor-pointer transition-colors ${
                      examDndActive ? 'exam-dnd-pill-on' : 'exam-dnd-pill-off'
                    }`}
                    title="Bật/Tắt chế độ Không Làm Phiền khi thi"
                  >
                    {examDndActive ? <BellOff className="h-3 w-3 shrink-0" /> : <Bell className="h-3 w-3 shrink-0" />}
                    <span>{examDndActive ? 'Không Làm Phiền: BẬT' : 'Không Làm Phiền: TẮT'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setMobileDisplayToolsOpen((v) => !v)}
                  className="sm:hidden exam-header-btn h-7 px-2 rounded-full border border-pink-300/35 bg-white/10 text-[10.5px] font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <SlidersHorizontal className="h-3 w-3" />
                  <span>Giao diện &amp; Chữ</span>
                </button>
              </div>

              <div className={`${mobileDisplayToolsOpen ? 'flex' : 'hidden sm:flex'} items-center gap-1.5 flex-wrap`}>
                <button
                  type="button"
                  onClick={() => setPaperMode((v) => !v)}
                  className="exam-header-btn h-7 px-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-pink-300/35 text-[10.5px] font-bold cursor-pointer"
                >
                  {paperMode ? '🌸 Giấy Sáng' : '✨ Đồng Bộ Hệ Thống'}
                </button>

                <div className="flex items-center h-7 rounded-full bg-black/25 border border-pink-300/30 overflow-hidden text-[10.5px] font-bold">
                  {['sm', 'md', 'lg'].map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setFontScale(sz)}
                      className={`h-full px-2 cursor-pointer ${fontScale === sz ? 'exam-hall-pill-active text-white' : 'text-pink-100 hover:bg-white/10'}`}
                    >
                      {sz === 'sm' ? 'A-' : sz === 'md' ? 'A' : 'A+'}
                    </button>
                  ))}
                </div>
              </div>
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

        {/* ULTRA-DETAILED RESULT REPORT, ERROR ANALYSIS, RETRY HUB & 3-MODE WORD (.DOCX) EXPORTER */}
        {submitted && lastSummary && lastDiagnostics && (
          <ExamDetailedResultStudio
            exam={activeExam}
            summary={lastSummary}
            diagnostics={lastDiagnostics}
            lang="en"
            skillMetaMap={ENGLISH_SKILL_META}
            sectionBudgetSec={sectionBudgetSec}
            sectionElapsedSec={sectionElapsedSec}
            onRetryFull={() => launchBuiltExam(sourceExamBeforeRetry || activeExam, examMode)}
            onRetrySubset={(mode, skill, category) => {
              const subset = buildRetrySubsetExam({
                sourceExam: activeExam,
                diagnostics: lastDiagnostics,
                mode,
                skill,
                category
              });
              if (!subset) {
                addToast?.('Không còn câu hỏi phù hợp để làm lại ở chế độ này!', 'info');
                return;
              }
              launchBuiltExam(subset, 'practice');
            }}
            onRetrySingleQuestion={(idx) => {
              const it = lastDiagnostics.items[idx];
              if (!it) return;
              const oneQExam = buildRetrySubsetExam({
                sourceExam: activeExam,
                diagnostics: { ...lastDiagnostics, items: [it] },
                mode: 'wrong_and_empty',
                customTitle: `[Retry Q${it.number}] ${activeExam.title}`
              });
              if (oneQExam) launchBuiltExam(oneQExam, 'practice');
            }}
            onPlayAudio={(q) => speakEnglishInstant(q.audioText || q.transcript || q.promptEn, { accent: q.accent || 'UK' })}
            onAskAiExplain={askAiDeepReview}
            aiExplainMap={aiReviewMap}
            aiBusyId={aiReviewBusy}
            onSecondaryAction={() => openGlobalMistakeNotebook({ tab: 'questions' })}
            secondaryLabel="Mở Sổ Lỗi Sai Hệ Thống"
            addToast={addToast}
          />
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
              answeredPct={Math.round((answeredCount / Math.max(1, questions.length)) * 100)}
              examMode={examMode}
              paperMode={paperMode}
              warningText={timeWarningBanner}
            />

            {/* Official Section Tabs (Momentum touch scroll on mobile) */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 mobile-chip-rail">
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
                    data-exam-touch-btn="true"
                    onClick={() => { cancelAutoAdvance(); stopSpeaking(); setCurrentQIdx(grp.firstIdx); }}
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
              <button
                type="button"
                data-exam-touch-btn="true"
                onClick={() => setMobilePaletteOpen(true)}
                className="xl:hidden px-3 py-2 rounded-lg border border-[#F5D38A]/70 bg-[#2A1922] text-[#F5D38A] text-xs font-black shrink-0 cursor-pointer inline-flex items-center gap-1.5 ml-auto"
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span>Palette {answeredCount}/{questions.length}</span>
              </button>
            </div>

            {/* Auto-Play & Auto-Advance Controller */}
            <ExamAutoFlowBar
              autoSpeak={Boolean(autopilotCfg.masterEnabled && autopilotCfg.autoSpeak)}
              autoAdvance={Boolean(autopilotCfg.masterEnabled && autopilotCfg.autoAdvance)}
              autoReadFeedback={autoReadFeedback}
              delayMs={autopilotCfg.examAdvanceMs || 1600}
              onToggleAutoSpeak={() => updateAutopilotConfig({ masterEnabled: true, autoSpeak: !autopilotCfg.autoSpeak })}
              onToggleAutoAdvance={() => {
                if (autopilotCfg.autoAdvance) cancelAutoAdvance();
                updateAutopilotConfig({ masterEnabled: true, autoAdvance: !autopilotCfg.autoAdvance });
              }}
              onToggleAutoReadFeedback={() => setAutoReadFeedback((v) => !v)}
              onChangeDelayMs={(ms) => updateAutopilotConfig({ examAdvanceMs: ms })}
              paperMode={paperMode}
            />

            <div className="grid grid-cols-1 xl:grid-cols-[1fr_268px] gap-4 items-start">
              {/* Cổ Việt Giấy Dó Official Exam Paper Container */}
              <CoVietCornerFrame paperMode={paperMode} className="p-2.5 sm:p-3.5 space-y-2 min-w-0">
                <EnglishQuestionBody
                  question={currentQ}
                  qIdx={currentQIdx}
                  answer={answers[currentQIdx]}
                  onChangeAnswer={(val) => handleAnswerSelect(val, currentQIdx)}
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
                  autoPlayAudio={Boolean(autopilotCfg.masterEnabled && autopilotCfg.autoSpeak)}
                />

                {/* Live Auto-Advance Countdown Banner */}
                <ExamAutoAdvanceBanner
                  state={autoAdvanceState}
                  onSkipNow={handleJumpNextNow}
                  onCancel={cancelAutoAdvance}
                  paperMode={paperMode}
                />

                <div className={`pt-2.5 border-t flex flex-wrap items-center justify-between gap-2 ${paperMode ? 'border-slate-300' : 'border-slate-700'}`}>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      data-exam-touch-btn="true"
                      disabled={currentQIdx === 0}
                      onClick={() => { cancelAutoAdvance(); stopSpeaking(); setCurrentQIdx((i) => Math.max(0, i - 1)); }}
                      className={`px-3 sm:px-3.5 py-2 rounded-lg border text-xs font-bold disabled:opacity-40 cursor-pointer flex items-center gap-1 ${
                        paperMode ? 'bg-white hover:bg-slate-100 border-slate-300 text-slate-800' : 'bg-slate-800 border-slate-600 text-white'
                      }`}
                    >
                      <ChevronLeft className="h-4 w-4" />
                      <span className="hidden sm:inline">Previous</span>
                      <span className="sm:hidden">Prev</span>
                    </button>
                    <button
                      type="button"
                      data-exam-touch-btn="true"
                      onClick={() => setFlaggedMap((prev) => ({ ...prev, [currentQIdx]: !prev[currentQIdx] }))}
                      className={`px-3 py-2 rounded-lg text-xs font-bold border cursor-pointer flex items-center gap-1 ${
                        flaggedMap[currentQIdx]
                          ? 'bg-amber-100 text-amber-900 border-amber-400'
                          : paperMode ? 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100' : 'bg-slate-800 text-slate-300 border-slate-700'
                      }`}
                    >
                      <Flag className="h-3.5 w-3.5" />
                      <span>{flaggedMap[currentQIdx] ? 'Flagged' : 'Review'}</span>
                    </button>
                    <button
                      type="button"
                      data-exam-touch-btn="true"
                      onClick={() => setMobilePaletteOpen(true)}
                      className="xl:hidden px-2.5 py-2 rounded-lg border border-[#C99B3B]/70 bg-[#2A1922] text-[#F5D38A] text-xs font-extrabold cursor-pointer inline-flex items-center gap-1"
                      aria-label="Open Question Palette"
                    >
                      <LayoutGrid className="h-3.5 w-3.5" />
                      <span className="font-mono">{currentQIdx + 1}/{questions.length}</span>
                    </button>
                  </div>

                  {currentQIdx < questions.length - 1 ? (
                    <button
                      type="button"
                      data-exam-touch-btn="true"
                      onClick={() => { cancelAutoAdvance(); stopSpeaking(); setCurrentQIdx((i) => Math.min(questions.length - 1, i + 1)); }}
                      className={`px-4 py-2 rounded-lg text-xs font-extrabold cursor-pointer flex items-center gap-1 ${chrome.accentBtn}`}
                    >
                      <span className="hidden sm:inline">Next Question</span>
                      <span className="sm:hidden">Next</span>
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      data-exam-touch-btn="true"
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
                      <span>Finish &amp; Score</span>
                    </button>
                  )}
                </div>

                <CoVietQuickShortcutBar paperMode={paperMode} hasAudio={currentQ.skill === 'listening' && Boolean(currentQ.audioTurns?.length || currentQ.audioText)} />
              </CoVietCornerFrame>

              {/* Official Question Navigator Sidebar (Smart Filter + 24-cell Even 4×6 Paged) */}
              {(() => {
                const SHEET_SIZE = 24;
                const isItemAnswered = (idx) => {
                  const r = answers[idx];
                  return r !== undefined && r !== null && r !== '' && !(typeof r === 'object' && !r.text && !r.recorded && !r.fluency);
                };
                const filteredIndices = questions
                  .map((_, idx) => idx)
                  .filter((idx) => {
                    if (sheetFilter === 'unanswered') return !isItemAnswered(idx);
                    if (sheetFilter === 'flagged') return Boolean(flaggedMap[idx]);
                    return true;
                  });
                const totalSheetPages = Math.max(1, Math.ceil(filteredIndices.length / SHEET_SIZE));
                const safeSheetPage = Math.min(sheetPage, totalSheetPages - 1);
                const sliceIndices = filteredIndices.slice(safeSheetPage * SHEET_SIZE, (safeSheetPage + 1) * SHEET_SIZE);
                const nextUnansweredIdx = questions.findIndex((_, idx) => idx > currentQIdx && !isItemAnswered(idx));
                const firstUnansweredIdx = nextUnansweredIdx >= 0 ? nextUnansweredIdx : questions.findIndex((_, idx) => !isItemAnswered(idx));

                const paletteInner = (
                  <>
                    <div className="flex items-center justify-between text-xs font-extrabold">
                      <span>Question Palette</span>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[#F5D38A]">{answeredCount}/{questions.length}</span>
                        {mobilePaletteOpen && (
                          <button
                            type="button"
                            onClick={() => setMobilePaletteOpen(false)}
                            className="xl:hidden p-1 rounded-lg bg-white/10 text-white cursor-pointer"
                            aria-label="Close Question Palette"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-1.5">
                      {[
                        { id: 'all', label: `All (${questions.length})` },
                        { id: 'unanswered', label: `Empty (${questions.length - answeredCount})` },
                        { id: 'flagged', label: `Flag (${flaggedCount})` }
                      ].map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => { setSheetFilter(f.id); setSheetPage(0); }}
                          className={`px-2 py-1.5 rounded-md text-[10.5px] font-extrabold border cursor-pointer ${
                            sheetFilter === f.id
                              ? `${chrome.activeChip}`
                              : paperMode
                              ? 'bg-[#FAF3E3] text-[#4A3B2C] border-[#D8C49B]'
                              : 'bg-slate-900 text-slate-300 border-slate-700'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                      <button
                        type="button"
                        disabled={firstUnansweredIdx < 0}
                        onClick={() => {
                          if (firstUnansweredIdx >= 0) {
                            cancelAutoAdvance();
                            stopSpeaking();
                            setCurrentQIdx(firstUnansweredIdx);
                            setMobilePaletteOpen(false);
                          }
                        }}
                        className={`px-2 py-1.5 rounded-md text-[10.5px] font-extrabold border disabled:opacity-40 cursor-pointer ${
                          paperMode
                            ? 'border-[#C99B3B] bg-[#F5D38A]/45 text-[#7A1C22] hover:bg-[#F5D38A]/70'
                            : 'border-[#C99B3B] bg-[#3A2C16] text-[#F5D38A] hover:bg-[#4D3B1D]'
                        }`}
                      >
                        → Next Empty
                      </button>
                    </div>

                    {totalSheetPages > 1 && (
                      <div
                        className="grid gap-1"
                        style={{ gridTemplateColumns: `repeat(${Math.min(5, totalSheetPages)}, minmax(0, 1fr))` }}
                      >
                        {Array.from({ length: totalSheetPages }).map((_, pIdx) => {
                          const fromN = pIdx * SHEET_SIZE + 1;
                          const toN = Math.min(filteredIndices.length, (pIdx + 1) * SHEET_SIZE);
                          const isPg = pIdx === safeSheetPage;
                          return (
                            <button
                              key={pIdx}
                              type="button"
                              onClick={() => setSheetPage(pIdx)}
                              className={`px-0.5 py-1 rounded-md text-[9.5px] font-extrabold font-mono border cursor-pointer transition whitespace-nowrap ${
                                isPg
                                  ? `${chrome.activeChip}`
                                  : paperMode
                                  ? 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
                                  : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500'
                              }`}
                            >
                              {sheetFilter === 'all' ? `${fromN}–${toN}` : `Page ${pIdx + 1}`}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    <div data-even-grid="true" className="grid grid-cols-4 sm:grid-cols-6 gap-1.5">
                      {sliceIndices.map((idx) => {
                        const q = questions[idx];
                        const isAns = isItemAnswered(idx);
                        const isCur = idx === currentQIdx;
                        const isFlag = Boolean(flaggedMap[idx]);
                        return (
                          <button
                            key={q?.id || idx}
                            type="button"
                            onClick={() => {
                              cancelAutoAdvance();
                              stopSpeaking();
                              setCurrentQIdx(idx);
                              setMobilePaletteOpen(false);
                            }}
                            className={`relative h-9 xl:h-8 rounded-md text-xs font-extrabold font-mono cursor-pointer transition border ${
                              isCur
                                ? `${chrome.activeChip} ring-2 ring-amber-400`
                                : isAns
                                ? paperMode ? 'bg-emerald-100 text-emerald-950 border-emerald-500' : 'bg-emerald-800 text-white border-emerald-500'
                                : paperMode ? 'bg-white text-[#3B2B1E] border-[#D4BC8B] hover:border-[#8B1E24]' : 'bg-slate-900 text-slate-300 border-slate-700'
                            }`}
                          >
                            {idx + 1}
                            {isFlag && <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-500 border border-white" />}
                          </button>
                        );
                      })}
                    </div>
                    <div className={`pt-2 border-t grid grid-cols-2 gap-1 text-[10px] font-bold ${paperMode ? 'border-[#E6D6B5] text-[#5C4936]' : 'border-slate-700 text-slate-300'}`}>
                      <div>Đỏ: Đang làm</div>
                      <div>Xanh: Đã trả lời</div>
                      <div>Chấm vàng: Xem lại ({flaggedCount})</div>
                      <div>{paperMode ? 'Trắng: Chưa làm' : 'Xám: Chưa làm'}</div>
                    </div>
                  </>
                );

                return (
                  <>
                    <aside className={`hidden xl:block rounded-2xl border p-3.5 space-y-2.5 xl:sticky xl:top-20 shadow-sm ${
                      paperMode ? 'bg-[#FFFBFD] border-pink-200 text-[#1f122b]' : 'exam-q-surface-dark border-pink-300/35 text-pink-50'
                    }`}>
                      {paletteInner}
                    </aside>

                    {mobilePaletteOpen && (
                      <div
                        className="xl:hidden fixed inset-0 z-[110] bg-black/75 flex items-end justify-center"
                        onClick={() => setMobilePaletteOpen(false)}
                      >
                        <div
                          data-mobile-exam-palette="true"
                          className={`w-full max-h-[82dvh] overflow-y-auto rounded-t-3xl border-t-2 border-pink-400/60 p-4 pb-[calc(env(safe-area-inset-bottom,0px)+20px)] space-y-3 shadow-2xl ${
                            paperMode ? 'bg-[#FFFBFD] text-[#1f122b]' : 'bg-[#170f2e] text-pink-50'
                          }`}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="mx-auto w-12 h-1 rounded-full bg-pink-400/60" />
                          {paletteInner}
                        </div>
                      </div>
                    )}
                  </>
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
    <div data-exam-hall-root="true" className="space-y-4">
      <CoVietExamDraftBanner
        draft={savedDraft}
        onResume={handleResumeEnglishDraft}
        onDiscard={() => {
          clearExamDraft('english');
          setSavedDraft(null);
        }}
      />

      {/* Mobile Ultra-Slim 1-Row Unified Exam Bar (Hides giant CoViet Hero, 4 KPIs, Difficulty & Photo Cards until tapped!) */}
      <div className="sm:hidden flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-2xl border border-pink-300/40 bg-[#1a1030]/75">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="text-sm shrink-0">🦉</span>
          <span className="text-[11.5px] font-black truncate">3,400 Đề IELTS·TOEIC·VSTEP·Cambridge</span>
        </div>
        <button
          type="button"
          data-mobile-exam-more-tabs="true"
          onClick={() => setMobileExamExtrasOpen((v) => !v)}
          className="px-2 py-0.5 rounded-full bg-pink-500/20 border border-pink-300/45 text-[10px] font-black text-pink-200 shrink-0 cursor-pointer whitespace-nowrap"
        >
          {mobileExamExtrasOpen ? '▲ Ẩn' : '▾ Mở rộng'}
        </button>
      </div>

      <div className={`${mobileExamExtrasOpen ? 'space-y-2.5' : 'hidden sm:block sm:space-y-4'}`}>
      <div data-exam-hero-banner="true" className="rounded-3xl overflow-hidden shadow-xl">
        <CoVietMeanderStrip tone="gold" />
        <div className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <CoVietRedSeal text="KHẢO THÍ QUỐC TẾ" sub="CỔ VIỆT CBT" />
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/40 text-amber-200 text-[11px] font-extrabold uppercase tracking-wider">
                <Globe className="h-3.5 w-3.5" />
                <span>3,400 Bộ Đề (2,000 Full + 1,400 Siêu Đề Từng Phần)</span>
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
              {onNavigateTab && (
                <button
                  type="button"
                  onClick={() => {
                    try { sessionStorage.setItem('kids_exam_guide_initial_tab', activeTrack); } catch {}
                    onNavigateTab('exam_guide');
                  }}
                  className="px-3 py-1 rounded-full bg-[#8B1E24] hover:bg-[#A61C22] border border-[#F5D38A]/60 text-[#FFF8E7] text-[11px] font-black cursor-pointer"
                >
                  📘 Quy Tắc &amp; Cấu Trúc Đề Thi
                </button>
              )}
            </div>

            <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-white leading-tight" style={{ fontFamily: 'var(--font-coviet-serif)' }}>
              TRUNG TÂM 3,400 BỘ ĐỀ THI QUỐC TẾ: IELTS · TOEIC · VSTEP · CAMBRIDGE HSG
            </h1>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
              Bao gồm <strong className="text-[#F5D38A]">2,000 Đề Tổng Hợp (500 IELTS · 500 TOEIC · 500 VSTEP · +500 Cambridge &amp; Học Sinh Giỏi MỚI)</strong> + <strong className="text-emerald-300">1,400 Siêu Đề Chuyên Từng Phần (100 đề/phần)</strong> — mỗi đề đúng <strong className="text-white">100 câu độc nhất</strong>, đồng hồ thời gian thật từng phần, lưu nháp tự động &amp; giao diện Giấy Dó Cổ Việt vừa màn hình.
            </p>
          </div>

          <div data-even-grid="true" className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2 shrink-0 w-full lg:w-auto lg:min-w-[240px]">
            <div className="p-3 rounded-xl bg-slate-950/85 border border-[#C99B3B]/45 text-center">
              <div className="text-lg sm:text-xl font-black text-[#F5D38A] font-mono">{totals.grandTotal.toLocaleString('en-US')}</div>
              <div className="text-[10px] text-slate-300 font-bold uppercase">Tổng Siêu Đề</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-950/85 border border-[#C99B3B]/45 text-center">
              <div className="text-lg sm:text-xl font-black text-sky-300 font-mono">100 / Phần</div>
              <div className="text-[10px] text-slate-300 font-bold uppercase">Đề Chuyên Phần</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-950/85 border border-[#C99B3B]/45 text-center">
              <div className="text-lg sm:text-xl font-black text-emerald-300 font-mono">{history.length}</div>
              <div className="text-[10px] text-slate-300 font-bold uppercase">Lượt Đã Thi</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-950/85 border border-[#C99B3B]/45 text-center">
              <div className="text-lg sm:text-xl font-black text-rose-300 font-mono">{wrongBook.length}</div>
              <div className="text-[10px] text-slate-300 font-bold uppercase">Sổ Câu Sai</div>
            </div>
          </div>
        </div>
        <CoVietMeanderStrip tone="gold" />
      </div>

      {/* 8-Tier Progressive Difficulty Ladder ("Cơ Bản -> Địa Ngục -> Thiên Ngân Hà -> Siêu Cấp Vũ Trụ") */}
      <CoVietDifficultyLadderBar selectedId={selectedDifficulty} onSelect={setSelectedDifficulty} />

      {/* 1,031-Photo Anchored Exam & Exercise Studio Launcher (Strictly 2 EVEN Columns) */}
      <div data-even-grid="true" className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        <button
          type="button"
          data-open-photo-exam="en"
          onClick={() => setPhotoBuilderMode((m) => (m === 'exam' ? null : 'exam'))}
          className={`p-3.5 rounded-xl border-2 text-left cursor-pointer transition-colors ${
            photoBuilderMode === 'exam'
              ? 'bg-[#0F294A] border-sky-300 text-white shadow-lg'
              : 'bg-[#12192c] border-sky-500/50 text-slate-100 hover:border-sky-300'
          }`}
        >
          <div className="text-xs sm:text-sm font-black">📸 Xưởng Bộ Đề Thi Ảnh Thực Tế Tiếng Anh (1.031 Ảnh)</div>
          <div className="text-[11px] opacity-85 mt-0.5">Tạo đề IELTS / TOEIC / VSTEP 20–100 câu 1-đối-1 sát nghĩa · 32 chủ đề · 0 lặp ảnh</div>
        </button>
        <button
          type="button"
          data-open-photo-drill="en"
          onClick={() => setPhotoBuilderMode((m) => (m === 'drill' ? null : 'drill'))}
          className={`p-3.5 rounded-xl border-2 text-left cursor-pointer transition-colors ${
            photoBuilderMode === 'drill'
              ? 'bg-emerald-800 border-emerald-300 text-white shadow-lg'
              : 'bg-[#11201d] border-emerald-500/45 text-emerald-100 hover:border-emerald-300'
          }`}
        >
          <div className="text-xs sm:text-sm font-black">🎯 Bài Tập Nhanh Gắn Ảnh Thực Tế (Tự Chấm Ngay)</div>
          <div className="text-[11px] opacity-85 mt-0.5">Luyện 12 / 20 / 32 / 48 câu theo ảnh · Audio bản ngữ, Từ vựng & Ngữ pháp</div>
        </button>
      </div>
      </div>

      {photoBuilderMode && (
        <PhotoAnchoredExamBuilderPanel
          key={`en_${photoBuilderMode}`}
          lang="en"
          defaultMode={photoBuilderMode}
          defaultTrack={hubTab === 'analytics' ? 'toeic' : hubTab}
          onLaunchExam={(built, mode) => {
            setPhotoBuilderMode(null);
            launchBuiltExam(built, mode);
          }}
          onClose={() => setPhotoBuilderMode(null)}
          addToast={addToast}
        />
      )}

      {/* 4 Even International Exam Track Tabs + Dedicated Analytics Button */}
      <div className="space-y-2">
        <div data-even-grid="true" className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          {[
            { id: 'ielts', label: 'IELTS Quốc Tế (500 Đề)', sub: 'CD-IELTS · Band 0.0–9.0', activeCls: 'bg-[#BE123C] text-white border-rose-400' },
            { id: 'toeic', label: 'TOEIC · Topic (500 Đề)', sub: 'ETS 7-Part · 25 Chủ Đề · 990đ', activeCls: 'bg-[#0F294A] text-white border-sky-400' },
            { id: 'vstep', label: 'VSTEP B1–C1 (500 Đề)', sub: 'Chuẩn Bộ GD&ĐT · Thang 10.0', activeCls: 'bg-[#0B3B69] text-white border-emerald-400' },
            { id: 'cambridge', label: '🎓 Cambridge · HSG (+500 Mới)', sub: 'Starters→FCE & Chuyên Anh · 200đ', activeCls: 'bg-[#be185d] text-white border-pink-300' }
          ].map((t) => {
            const active = hubTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                data-exam-track-tab={t.id}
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

        <button
          type="button"
          onClick={() => setHubTab(hubTab === 'analytics' ? 'ielts' : 'analytics')}
          className={`w-full px-4 py-2 rounded-xl border text-xs font-extrabold flex items-center justify-between cursor-pointer transition ${
            hubTab === 'analytics'
              ? 'bg-amber-400/20 border-amber-300 text-amber-100'
              : 'bg-[#121626] border-slate-700/80 text-slate-200 hover:border-amber-400/60'
          }`}
        >
          <span>📊 Lịch Sử Thi &amp; Sổ Câu Sai Cá Nhân ({history.length} lượt thi · {wrongBook.length} câu cần ôn)</span>
          <span>{hubTab === 'analytics' ? '← Quay về Kho 2,000 Đề' : 'Mở Thống Kê →'}</span>
        </button>
      </div>

      {/* TRACK CATALOG VIEW */}
      {hubTab !== 'analytics' && (
        <div className="space-y-4">
          {/* Strictly EVEN Section Super-Exam Switcher (500 Full + 100 Super Exams per Section + Random) */}
          <div
            data-even-grid="true"
            className={`grid grid-cols-2 ${activeTrackMeta.skills.length === 2 ? 'lg:grid-cols-4' : 'lg:grid-cols-6'} gap-2`}
          >
            <button
              type="button"
              onClick={() => setSectionCatalogMode('full')}
              className={`p-3 rounded-xl border text-left cursor-pointer transition ${
                sectionCatalogMode === 'full'
                  ? 'bg-[#8B1E24] text-[#FFF8E7] border-[#F5D38A] shadow'
                  : 'bg-[#121626] text-slate-200 border-slate-700 hover:border-[#C99B3B]'
              }`}
            >
              <div className="text-xs font-extrabold">🏛️ 500 Đề Full</div>
              <div className="text-[10.5px] opacity-85 mt-0.5">Đủ kỹ năng · 100 câu/đề</div>
            </button>
            {activeTrackMeta.skills.map((sk) => {
              const sm = ENGLISH_SKILL_META[sk] || ENGLISH_SKILL_META.reading;
              const active = sectionCatalogMode === sk;
              return (
                <button
                  key={sk}
                  type="button"
                  onClick={() => setSectionCatalogMode(sk)}
                  className={`p-3 rounded-xl border text-left cursor-pointer transition ${
                    active
                      ? 'bg-[#F5D38A] text-[#3B171D] border-white font-black shadow'
                      : 'bg-[#121626] text-slate-200 border-slate-700 hover:border-[#C99B3B]'
                  }`}
                >
                  <div className="text-xs font-extrabold truncate">{sm.icon} +100 {sm.label.split(' ')[0]}</div>
                  <div className={`text-[10.5px] mt-0.5 ${active ? 'text-[#5D1015] font-bold' : 'text-slate-400'}`}>
                    100 siêu đề · 100 câu
                  </div>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                const pool = filteredCatalog.length > 0 ? filteredCatalog : fullTrackCatalog;
                handleSelectExamCard(pool[Math.floor(Math.random() * pool.length)], 'exam');
              }}
              className="p-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 border border-amber-200 text-left cursor-pointer shadow"
            >
              <div className="text-xs font-black flex items-center gap-1"><Shuffle className="h-3.5 w-3.5" /> Bốc Ngẫu Nhiên</div>
              <div className="text-[10.5px] font-bold mt-0.5">Thi ngay 1 đề chuẩn</div>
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
