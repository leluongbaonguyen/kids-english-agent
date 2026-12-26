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
  Layers
} from 'lucide-react';
import {
  ENGLISH_TRACK_META,
  ENGLISH_SKILL_META,
  ENGLISH_TOPICS_25,
  ENGLISH_CBT_EVENT,
  getEnglishExamCatalog,
  getAllEnglishExamsSummary,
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
import {
  speakEnglishInstant,
  stopSpeaking
} from '../services/nativeSpeechEngine.js';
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
import { scrollToTop, scrollToVocabCards } from '../utils/scrollHelper.js';
import { openGlobalMistakeNotebook } from '../services/mistakeNotebookService.js';
import { saveAutopilotResume } from '../services/systemAutopilotEngine.js';

const EXAMS_PER_PAGE = 16; // Strict multiple of 2 & 4 -> zero orphan cards on all breakpoints!

const EnglishExamCard = memo(function EnglishExamCard({ exam, best, trackMeta, onSelect }) {
  return (
    <div
      data-exam-card="true"
      className="rounded-3xl border border-white/10 hover:border-amber-400/60 bg-[#141024] p-4 flex flex-col justify-between gap-3 transition-colors shadow-lg"
    >
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-1.5">
          <span className={`px-2.5 py-0.5 rounded-lg text-[10px] font-black border ${trackMeta.badge}`}>
            {exam.topicIcon} {trackMeta.code} · #{String(exam.examNumber).padStart(3, '0')}
          </span>
          {best ? (
            <span
              className={`px-2 py-0.5 rounded-lg text-[10px] font-black border ${
                best.passed
                  ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/45'
                  : 'bg-amber-500/20 text-amber-200 border-amber-400/45'
              }`}
            >
              🏆 {best.headlineScore}
            </span>
          ) : (
            <span className="text-[10px] font-bold text-slate-400">{exam.targetBand}</span>
          )}
        </div>

        <h4 className="text-sm font-black text-white leading-snug line-clamp-2">{exam.title}</h4>
        <p className="text-[11px] text-amber-200/90 font-semibold leading-snug line-clamp-2">{exam.subtitle}</p>

        <div className="flex flex-wrap gap-1 pt-0.5">
          <span className="px-1.5 py-0.5 rounded bg-slate-950 border border-white/10 text-[9.5px] font-bold text-cyan-200">
            {exam.subFormat}
          </span>
          <span className="px-1.5 py-0.5 rounded bg-slate-950 border border-white/10 text-[9.5px] font-bold text-pink-200">
            🎙️ {exam.accent}
          </span>
          {(exam.skills || []).map((sk) => {
            const sm = ENGLISH_SKILL_META[sk];
            if (!sm) return null;
            return (
              <span key={sk} className={`px-1.5 py-0.5 rounded text-[9.5px] font-black border ${sm.bg} ${sm.color}`}>
                {sm.icon}
              </span>
            );
          })}
        </div>
      </div>

      <div className="pt-2.5 border-t border-white/10 space-y-2">
        <div className="flex items-center justify-between text-[10.5px] text-slate-400 font-bold">
          <span>⏱️ {exam.durationMinutes}p CBT</span>
          <span>🌐 {exam.topicVi}</span>
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => onSelect(exam, 'exam')}
            className="px-2.5 py-2 rounded-xl bg-gradient-to-r from-amber-400 via-orange-400 to-rose-500 hover:brightness-110 text-slate-950 text-xs font-black flex items-center justify-center gap-1 cursor-pointer shadow"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            <span>Thi Thử</span>
          </button>
          <button
            type="button"
            onClick={() => onSelect(exam, 'practice')}
            className="px-2.5 py-2 rounded-xl bg-slate-800 hover:bg-cyan-500 text-cyan-200 hover:text-slate-950 border border-cyan-500/35 text-xs font-black flex items-center justify-center gap-1 cursor-pointer transition-colors"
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
  onOpenLongman
}) {
  const qType = question.type || 'mcq';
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
      ? 'text-lg sm:text-xl leading-relaxed'
      : fontScale === 'sm'
      ? 'text-xs sm:text-sm leading-relaxed'
      : 'text-sm sm:text-base leading-relaxed';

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
    setScanMsg('Đang quét Micro (hãy nói "Hello testing" 2 giây)...');
    setRecError('');
    try {
      const res = await scanAndSelectWorkingMic({
        onProgress: (p) => setScanMsg(`Kiểm tra: ${p.label || 'Micro'} (${p.index}/${p.total})...`)
      });
      const updated = await listAudioInputDevices();
      setMicDevices(updated);
      if (res?.ok && res.selectedDeviceId) {
        setSelectedMicId(res.selectedDeviceId);
        setScanMsg(`✅ Đã chọn Micro tốt nhất: ${res.selectedLabel || 'Headset'}`);
      } else {
        setScanMsg(res?.messageVi || '⚠️ Chưa phát hiện tín hiệu Micro.');
      }
    } catch {
      setScanMsg('⚠️ Không thể quét Micro lúc này.');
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
        aiFeedback: 'Giám khảo AI trực tuyến hiện chưa sẵn sàng — hãy so sánh trực tiếp với bài mẫu Band 8.5 / C1 bên dưới.'
      });
    } finally {
      setAiBusy(false);
    }
  };

  const hasAudio = Boolean(
    (Array.isArray(question.audioTurns) && question.audioTurns.length > 0) ||
      question.audioText
  );
  const hasLeftPane = Boolean(question.passageEn || question.visual);

  return (
    <div className={hasLeftPane ? 'grid grid-cols-1 lg:grid-cols-2 gap-4 items-start' : 'space-y-4'}>
      {/* LEFT PANE: Visual Chart/Photo/Document/Mind-Map + Reading Passage */}
      {hasLeftPane && (
        <div className="space-y-3 lg:sticky lg:top-20">
          {question.visual && <ExamVisualArtwork visual={question.visual} />}
          {question.passageEn && (
            <div className="rounded-2xl border border-emerald-400/30 bg-slate-950/95 p-4 sm:p-5 space-y-2.5">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/10">
                <span className="text-xs font-black uppercase text-emerald-300">
                  📄 Official Reading Passage
                </span>
                {!isStrictExam && (
                  <button
                    type="button"
                    onClick={() => speakEnglishInstant(question.passageEn.slice(0, 320), { accent: 'UK' })}
                    className="px-2 py-0.5 rounded-lg bg-sky-500/20 text-sky-200 border border-sky-400/35 text-[10.5px] font-black cursor-pointer"
                  >
                    <Volume2 className="h-3 w-3 inline mr-1" /> Nghe đoạn đầu
                  </button>
                )}
              </div>
              <div className={`text-slate-100 font-medium whitespace-pre-line ${textSizeCls}`}>
                {question.passageEn}
              </div>
            </div>
          )}
        </div>
      )}

      {/* RIGHT PANE: Studio Audio + Prompt + Interactive Response */}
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
          />
        )}

        {/* Question Prompt */}
        <div className="p-4 sm:p-5 rounded-2xl bg-slate-950/95 border border-white/10 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-black text-amber-300">
            <span>Question {qIdx + 1} · {question.section}</span>
            {!isStrictExam && question.promptEn && (
              <button
                type="button"
                onClick={() => speakEnglishInstant(question.promptEn, { accent: question.accent || 'UK' })}
                className="px-2 py-0.5 rounded-lg bg-sky-500/15 hover:bg-sky-400 hover:text-slate-950 text-sky-200 border border-sky-400/35 text-[10.5px] font-black cursor-pointer inline-flex items-center gap-1"
              >
                <Volume2 className="h-3 w-3" />
                <span>Đọc đề</span>
              </button>
            )}
          </div>
          <div className={`font-bold text-white whitespace-pre-line ${textSizeCls}`}>
            {question.promptEn}
          </div>
        </div>

        {/* 1. MCQ / TFNG / YNNG */}
        {(qType === 'mcq' || qType === 'tfng' || qType === 'ynng' || qType === 'matching') && (
          <div
            data-even-grid="true"
            className={`grid grid-cols-1 ${(question.options || []).length === 3 || (question.options?.[0]?.text?.length || 0) > 48 ? '' : 'sm:grid-cols-2'} gap-2.5`}
          >
            {(question.options || []).map((opt, oIdx) => {
              const isSelected = answer === oIdx;
              const isCorrect = oIdx === question.correctIndex;
              let cls = 'border-slate-800 bg-slate-950/90 hover:border-amber-400/60 text-white';
              if (submitted || (examMode === 'practice' && answer !== undefined && answer !== null)) {
                if (isCorrect) cls = 'border-emerald-400 bg-emerald-950/60 text-emerald-100';
                else if (isSelected && !isCorrect) cls = 'border-rose-500 bg-rose-950/60 text-rose-100';
              } else if (isSelected) {
                cls = 'border-amber-400 bg-amber-500/20 text-amber-100';
              }
              return (
                <button
                  key={opt.id || oIdx}
                  type="button"
                  disabled={submitted || (examMode === 'practice' && answer !== undefined && answer !== null)}
                  onClick={() => onChangeAnswer(oIdx)}
                  className={`p-3.5 rounded-2xl border-2 text-left flex items-center gap-3 cursor-pointer transition-colors disabled:cursor-default ${cls}`}
                >
                  <span className="w-8 h-8 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center font-black text-sm shrink-0">
                    {opt.id || String.fromCharCode(65 + oIdx)}
                  </span>
                  <span className="text-sm font-bold leading-snug flex-1">{opt.text}</span>
                  {(submitted || (examMode === 'practice' && answer !== undefined)) && isCorrect && (
                    <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
                  )}
                  {(submitted || (examMode === 'practice' && answer !== undefined)) && isSelected && !isCorrect && (
                    <XCircle className="h-5 w-5 text-rose-400 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* 2. GAP FILL (IELTS Form/Summary Completion) */}
        {qType === 'gap_fill' && (
          <div className="p-4 rounded-2xl border border-amber-400/35 bg-slate-950/95 space-y-2.5">
            {question.hintVi && !isStrictExam && (
              <div className="text-xs font-bold text-amber-200">💡 {question.hintVi}</div>
            )}
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                disabled={submitted}
                value={typeof answer === 'string' ? answer : ''}
                onChange={(e) => onChangeAnswer(e.target.value)}
                placeholder="Type your exact English answer (check spelling)..."
                className="flex-1 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 focus:border-amber-400 focus:outline-none text-base font-black text-white placeholder-slate-500"
              />
              {submitted && (
                <div className="px-3.5 py-2 rounded-xl bg-emerald-950/60 border border-emerald-400/50 text-xs font-black text-emerald-200 flex items-center">
                  Key: <span className="text-white text-sm ml-1.5">{question.correctAnswer}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 3. WRITING TASK 1 & TASK 2 */}
        {qType === 'writing' && (() => {
          const curText = String(answer?.text ?? answer ?? '');
          const words = countEnglishWords(curText);
          const minW = Number(question.minWords) || 150;
          const vocabList = Array.isArray(question.targetVocabulary) ? question.targetVocabulary : [];
          return (
            <div className="p-4 rounded-2xl border border-amber-400/35 bg-slate-950/95 space-y-3">
              {vocabList.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-black text-amber-200">Từ nối / học thuật nên dùng:</span>
                  {vocabList.map((vw) => {
                    const hit = curText.toLowerCase().includes(vw.toLowerCase());
                    return (
                      <button
                        key={vw}
                        type="button"
                        onClick={() => speakEnglishInstant(vw, { accent: 'UK' })}
                        className={`px-2 py-0.5 rounded-lg text-xs font-black border cursor-pointer ${
                          hit
                            ? 'bg-emerald-500/25 text-emerald-200 border-emerald-400/50'
                            : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-amber-400'
                        }`}
                      >
                        {hit ? '✓ ' : '🔊 '}{vw}
                      </button>
                    );
                  })}
                </div>
              )}

              <textarea
                rows={minW >= 200 ? 9 : 6}
                disabled={submitted}
                value={curText}
                onChange={(e) => {
                  const prev = typeof answer === 'object' && answer !== null ? answer : {};
                  onChangeAnswer({ ...prev, text: e.target.value });
                }}
                placeholder={`Write your formal English response here (target >= ${minW} words)...`}
                className="w-full p-3.5 rounded-xl bg-slate-900 border border-slate-700 focus:border-amber-400 focus:outline-none text-sm sm:text-base text-white placeholder-slate-500 leading-relaxed"
              />

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className={`font-black font-mono-code ${words >= minW ? 'text-emerald-300' : 'text-amber-300'}`}>
                  Word Count: {words} / min {minW} words
                </span>

                <div className="flex items-center gap-2 flex-wrap">
                  {(!isStrictExam || submitted) && question.sampleAnswer && (
                    <button
                      type="button"
                      onClick={() => setShowSample((v) => !v)}
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-200 text-xs font-black cursor-pointer"
                    >
                      {showSample ? 'Ẩn bài mẫu' : '📖 Bài mẫu Band 8.5 / C1'}
                    </button>
                  )}

                  {words >= 20 && (!isStrictExam || submitted) && (
                    <button
                      type="button"
                      disabled={aiBusy}
                      onClick={askAiExaminer}
                      className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500 hover:brightness-110 text-white text-xs font-black flex items-center gap-1 cursor-pointer disabled:opacity-50"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>{aiBusy ? 'Giám khảo AI đang chấm...' : 'AI Chấm Band & Sửa Lỗi'}</span>
                    </button>
                  )}
                </div>
              </div>

              {answer?.aiFeedback && (
                <div className="p-3 rounded-xl bg-fuchsia-950/35 border border-fuchsia-400/40 text-xs text-fuchsia-100 whitespace-pre-line leading-relaxed space-y-1">
                  <div className="font-black text-fuchsia-300">🤖 Nhận xét {answer.aiProvider || 'AI Examiner'}:</div>
                  <div>{answer.aiFeedback}</div>
                </div>
              )}

              {(showSample || submitted) && question.sampleAnswer && (
                <div className="p-3.5 rounded-xl bg-emerald-950/35 border border-emerald-400/40 space-y-2 text-xs leading-relaxed">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-black text-emerald-300">✨ Model Answer (Band 8.5 / C1):</span>
                    <button
                      type="button"
                      onClick={() => speakEnglishInstant(question.sampleAnswer.slice(0, 380), { accent: 'UK' })}
                      className="px-2 py-0.5 rounded-lg bg-emerald-500/20 text-emerald-200 border border-emerald-400/35 text-[10.5px] font-black cursor-pointer"
                    >
                      <Volume2 className="h-3 w-3 inline mr-1" /> Nghe bài mẫu
                    </button>
                  </div>
                  <div className="text-white text-sm font-medium whitespace-pre-line">{question.sampleAnswer}</div>
                </div>
              )}
            </div>
          );
        })()}

        {/* 4. SPEAKING STUDIO (IELTS Parts 1–3 & VSTEP Parts 1–3) */}
        {qType === 'speaking' && (() => {
          const cur = answer && typeof answer === 'object' ? answer : {};
          return (
            <div className="p-4 rounded-2xl border border-rose-400/40 bg-slate-950/95 space-y-3">
              <div className="flex flex-wrap items-center gap-2 pb-2 border-b border-white/10 text-[11px]">
                <select
                  value={selectedMicId || 'auto'}
                  onChange={(e) => setSelectedMicId(setPreferredMicDeviceId(e.target.value))}
                  className="flex-1 min-w-[180px] px-2.5 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold text-white cursor-pointer"
                >
                  <option value="auto">🎙️ Tự chọn Micro tốt nhất (Khuyên dùng)</option>
                  {micDevices.map((d) => (
                    <option key={d.deviceId} value={d.deviceId}>
                      {d.isBluetoothHeadset ? '🎧 ' : d.isVirtual ? '⚠️ ' : '🎙️ '}{d.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={scanningMic || recording}
                  onClick={handleAutoScanMic}
                  className="px-2.5 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/35 text-cyan-200 border border-cyan-400/40 font-black flex items-center gap-1 cursor-pointer disabled:opacity-45"
                >
                  <Search className="h-3.5 w-3.5" />
                  <span>{scanningMic ? 'Đang quét...' : 'Tự Tìm Mic Sống'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRawMicModeState(setRawMicMode(!rawMicMode))}
                  className={`px-2.5 py-1.5 rounded-xl border font-black flex items-center gap-1 cursor-pointer ${
                    rawMicMode
                      ? 'bg-amber-400 text-slate-950 border-amber-200'
                      : 'bg-slate-900 text-slate-300 border-slate-700'
                  }`}
                >
                  <Sliders className="h-3.5 w-3.5" />
                  <span>Thu Thô</span>
                </button>
              </div>

              {scanMsg && (
                <div className="p-2 rounded-xl bg-cyan-950/40 border border-cyan-400/35 text-xs text-cyan-100 font-bold">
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
                      className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 hover:brightness-110 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer disabled:opacity-45 shadow"
                    >
                      <Mic className="h-4 w-4" />
                      <span>{scoringSpeech ? '⏳ AI Whisper đang chấm 5 trục...' : `Ghi Âm & Chấm AI (${question.speakSec || 60}s)`}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={stopSpeakingRecording}
                      className="px-4 py-2.5 rounded-xl bg-amber-400 text-slate-950 text-xs font-black flex items-center gap-1.5 cursor-pointer shadow"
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
                      className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-200 text-xs font-black cursor-pointer"
                    >
                      ⏳ Đếm giờ chuẩn bị ({question.prepSec || 60}s)
                    </button>
                  )}
                </div>

                {timerPhase === 'prep' && timerSec > 0 && (
                  <span className="px-2.5 py-1 rounded-lg bg-cyan-500/20 text-cyan-200 border border-cyan-400/40 text-xs font-mono-code font-black">
                    Chuẩn bị: {timerSec}s
                  </span>
                )}
              </div>

              {recording && (
                <div className="p-3 rounded-xl bg-rose-950/35 border border-rose-400/45 space-y-2">
                  <div className="flex items-center justify-between text-xs font-black text-rose-200">
                    <span>🎙️ Đang thu âm tiếng Anh ({question.accent || 'UK'} Native Whisper AI)...</span>
                    <span className="font-mono-code text-amber-300">{Math.round(micLevel * 100)}%</span>
                  </div>
                  <div className="flex items-end gap-1 h-8">
                    {micSpectrum.map((v, i) => (
                      <div
                        key={i}
                        className="flex-1 rounded-t bg-gradient-to-t from-rose-500 to-amber-300"
                        style={{ height: `${Math.max(12, Math.min(100, Math.round((Number(v) || 0) * 100)))}%` }}
                      />
                    ))}
                  </div>
                  {micInterim && <div className="text-xs text-cyan-200 font-bold">📝 Live: {micInterim}</div>}
                </div>
              )}

              {recError && (
                <div className="p-2.5 rounded-xl bg-amber-950/40 border border-amber-400/40 text-xs text-amber-200">
                  ⚠️ {recError}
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

              {/* 4-Criteria Official IELTS / VSTEP Speaking Rubric */}
              <div className="p-3 rounded-xl bg-slate-900/90 border border-white/10 space-y-2">
                <div className="text-xs font-black text-rose-200">
                  📊 4 Tiêu Chí Chuẩn Giám Khảo (1–5 điểm — Tự điền sau khi AI chấm):
                </div>
                <div data-even-grid="true" className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { key: 'fluency', label: 'Fluency & Coherence' },
                    { key: 'lexical', label: 'Lexical Resource' },
                    { key: 'grammar', label: 'Grammar Range' },
                    { key: 'pronunciation', label: 'Pronunciation' }
                  ].map((crit) => (
                    <div key={crit.key} className="p-2 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                      <div className="text-[10.5px] font-bold text-slate-300 truncate">{crit.label}</div>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((sc) => (
                          <button
                            key={sc}
                            type="button"
                            disabled={submitted}
                            onClick={() => onChangeAnswer({ ...cur, [crit.key]: sc })}
                            className={`flex-1 py-1 rounded-lg text-xs font-black border cursor-pointer ${
                              Number(cur[crit.key]) === sc
                                ? 'bg-rose-500 text-white border-rose-300'
                                : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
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
                <div className="p-3.5 rounded-xl bg-emerald-950/35 border border-emerald-400/40 space-y-1.5 text-xs leading-relaxed">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-black text-emerald-300">🎙️ Band 8.5 / C1 Sample Response:</span>
                    <button
                      type="button"
                      onClick={() => speakEnglishInstant(question.sampleAnswer, { accent: question.accent || 'UK' })}
                      className="px-2.5 py-1 rounded-lg bg-rose-500/20 text-rose-200 text-[11px] font-black cursor-pointer"
                    >
                      <Volume2 className="h-3 w-3 inline mr-1" /> Nghe Mẫu Bản Ngữ
                    </button>
                  </div>
                  <div className="text-white text-sm font-medium">{question.sampleAnswer}</div>
                </div>
              )}
            </div>
          );
        })()}

        {/* Strategy Tip + Clickable Academic Vocabulary */}
        {!isStrictExam && (question.examTipVi || (question.vocabHighlights && question.vocabHighlights.length > 0)) && (
          <div className="p-3 rounded-2xl bg-indigo-950/30 border border-indigo-400/30 space-y-2 text-xs">
            {question.examTipVi && (
              <div className="flex items-start gap-2 text-indigo-100 leading-relaxed">
                <Lightbulb className="h-4 w-4 text-amber-300 shrink-0 mt-0.5" />
                <span><strong className="text-amber-300">Chiến thuật phòng thi:</strong> {question.examTipVi}</span>
              </div>
            )}
            {Array.isArray(question.vocabHighlights) && question.vocabHighlights.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-white/10">
                <span className="text-[10.5px] font-black text-cyan-300">📚 Từ học thuật (bấm nghe/tra):</span>
                {question.vocabHighlights.map((vh, i) => (
                  <button
                    key={`${vh.term}-${i}`}
                    type="button"
                    onClick={() => {
                      speakEnglishInstant(vh.term, { accent: question.accent || 'UK' });
                    }}
                    onDoubleClick={() => onOpenLongman?.(vh.term.split(' ')[0])}
                    className="px-2 py-0.5 rounded-lg bg-slate-900 hover:bg-cyan-500/25 border border-cyan-400/35 text-[11px] font-bold text-white cursor-pointer"
                    title="Bấm để nghe phát âm · Bấm đúp tra từ điển"
                  >
                    🔊 {vh.term} {vh.ipa ? `${vh.ipa}` : ''} · {vh.vi}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Instant Explanation */}
        {isPracticeInstant && question.explanation && (
          <div className="p-3.5 rounded-2xl bg-amber-950/35 border border-amber-400/40 text-xs sm:text-sm text-amber-100 leading-relaxed space-y-1">
            <div className="font-black text-amber-300">💡 Giải Thích Siêu Chi Tiết:</div>
            <div>{question.explanation}</div>
          </div>
        )}
      </div>
    </div>
  );
});

export default function EnglishProExamSuite({ onNavigateTab, onOpenLongman, addToast }) {
  const [hubTab, setHubTab] = useState('ielts'); // 'ielts' | 'toeic' | 'vstep' | 'analytics'
  const [searchQuery, setSearchQuery] = useState('');
  const [topicFilter, setTopicFilter] = useState('all');
  const [formatFilter, setFormatFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);

  const [history, setHistory] = useState(() => loadEnglishCbtHistory());
  const [wrongBook, setWrongBook] = useState(() => loadEnglishWrongBook());
  const [wrongTrackFilter, setWrongTrackFilter] = useState('all');

  // Pre-exam Lobby & Active Runner
  const [preExamLobby, setPreExamLobby] = useState(null); // { meta, mode, fullLength }
  const [activeExam, setActiveExam] = useState(null);
  const [examMode, setExamMode] = useState('practice');
  const [currentQIdx, setCurrentQIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [flaggedMap, setFlaggedMap] = useState({});
  const [audioPlays, setAudioPlays] = useState({});
  const [fontScale, setFontScale] = useState('md');
  const [submitted, setSubmitted] = useState(false);
  const [lastSummary, setLastSummary] = useState(null);
  const [reviewFilter, setReviewFilter] = useState('all');
  const [confirmWarn, setConfirmWarn] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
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
    setPreExamLobby(null);
    setActiveExam(examObj);
    setExamMode(mode);
    setCurrentQIdx(0);
    setAnswers({});
    setFlaggedMap({});
    setAudioPlays({});
    setSubmitted(false);
    setLastSummary(null);
    setReviewFilter('all');
    setConfirmWarn(false);
    setAiReviewMap({});
    setSecondsLeft((examObj.durationMinutes || 35) * 60);
    setElapsedSec(0);
    scrollToTop(true);
  }, []);

  const handleSelectExamCard = useCallback((examMeta, mode = 'practice') => {
    if (mode === 'exam') {
      setPreExamLobby({ meta: examMeta, mode: 'exam', fullLength: false });
      scrollToTop(true);
      return;
    }
    const built = buildEnglishExamFromMeta(examMeta, { fullLength: false });
    launchBuiltExam(built, 'practice');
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
    addToast?.(`🏆 Đã chấm xong: ${summary.headlineScore} (${summary.verdictLabel})`, 'success');
    scrollToTop(true);
  }, [activeExam, submitted, answers, examMode, elapsedSec, addToast]);

  const submitRef = useRef(handleSubmitExam);
  submitRef.current = handleSubmitExam;

  useEffect(() => {
    if (!activeExam || submitted) return undefined;
    saveAutopilotResume('english_exams', {
      tab: 'english_exams',
      title: `${activeExam.title} (Câu ${currentQIdx + 1}/${activeExam.questions.length})`,
      subtitle: `${String(activeExam.track).toUpperCase()} · ${examMode === 'exam' ? 'Thi CBT' : 'Luyện tập'}`,
      icon: '🏛️'
    });
    const timer = setInterval(() => {
      setElapsedSec((e) => e + 1);
      if (examMode === 'exam') setSecondsLeft((s) => Math.max(0, s - 1));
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
        'Phân tích thêm cấu trúc ngữ pháp ăn điểm, bẫy gây nhiễu (distractor) và 2 từ đồng nghĩa Paraphrase cần ghi nhớ.'
      ].filter(Boolean).join('\n');
      const res = await askGlobalAiTutor({ query: prompt, mode: 'tutor', activeTab: 'english_exams' });
      setAiReviewMap((p) => ({ ...p, [key]: res?.reply || q.explanation }));
    } catch {
      setAiReviewMap((p) => ({ ...p, [key]: 'AI trực tuyến tạm chưa kết nối — hãy xem giải thích chi tiết ngay phía trên.' }));
    } finally {
      setAiReviewBusy(null);
    }
  };

  // =========================================================================
  // PRE-EXAM OFFICIAL CBT LOBBY
  // =========================================================================
  if (preExamLobby && !activeExam) {
    const { meta, fullLength } = preExamLobby;
    const tMeta = ENGLISH_TRACK_META[meta.track];
    return (
      <div className="max-w-3xl mx-auto rounded-[28px] border border-amber-400/45 bg-[#120e22] p-5 sm:p-7 shadow-2xl space-y-5">
        <div className="flex items-center justify-between gap-2">
          <span className={`px-3 py-1 rounded-full text-xs font-black border ${tMeta.badge}`}>
            {tMeta.emoji} Phòng Chờ Thi CBT · {tMeta.code} ({tMeta.authority})
          </span>
          <button
            type="button"
            onClick={() => setPreExamLobby(null)}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-black text-slate-200 cursor-pointer"
          >
            ← Quay lại kho 1,500 đề
          </button>
        </div>

        <div className="space-y-1.5">
          <h2 className="text-xl sm:text-2xl font-black text-white">{meta.title}</h2>
          <p className="text-xs sm:text-sm text-amber-200 font-semibold">{meta.subtitle}</p>
        </div>

        <div data-even-grid="true" className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="p-3 rounded-2xl bg-slate-950 border border-white/10 text-center">
            <div className="text-lg font-black text-amber-300 font-mono-code">
              {fullLength ? Math.min(90, meta.durationMinutes * 2) : meta.durationMinutes} phút
            </div>
            <div className="text-[10px] text-slate-400 font-bold uppercase">Đồng hồ CBT</div>
          </div>
          <div className="p-3 rounded-2xl bg-slate-950 border border-white/10 text-center">
            <div className="text-lg font-black text-cyan-300 font-mono-code">{tMeta.scaleLabel}</div>
            <div className="text-[10px] text-slate-400 font-bold uppercase">Thang điểm chuẩn</div>
          </div>
          <div className="p-3 rounded-2xl bg-slate-950 border border-white/10 text-center">
            <div className="text-lg font-black text-emerald-300 font-mono-code">{meta.accent} / Mix</div>
            <div className="text-[10px] text-slate-400 font-bold uppercase">Giọng bản ngữ</div>
          </div>
          <div className="p-3 rounded-2xl bg-slate-950 border border-white/10 text-center">
            <div className="text-lg font-black text-sky-300 font-mono-code">1 lần</div>
            <div className="text-[10px] text-slate-400 font-bold uppercase">Nghe thi thật</div>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-950/90 border border-white/10 space-y-2.5 text-xs text-slate-200">
          <div className="font-black text-white flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <span>Chọn độ dài &amp; quy chế phòng thi:</span>
          </div>
          <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setPreExamLobby((p) => ({ ...p, fullLength: false }))}
              className={`p-3 rounded-2xl border-2 text-left cursor-pointer ${
                !fullLength ? 'border-amber-400 bg-amber-500/15 text-white' : 'border-slate-800 bg-slate-900 text-slate-300'
              }`}
            >
              <div className="font-black text-xs">⚡ Chuẩn Mô Phỏng CBT ({meta.durationMinutes} phút)</div>
              <div className="text-[11px] text-slate-400 mt-0.5">Đủ tất cả kỹ năng, biểu đồ, audio &amp; chấm quy đổi Band/Điểm ngay.</div>
            </button>
            <button
              type="button"
              onClick={() => setPreExamLobby((p) => ({ ...p, fullLength: true }))}
              className={`p-3 rounded-2xl border-2 text-left cursor-pointer ${
                fullLength ? 'border-cyan-400 bg-cyan-500/15 text-white' : 'border-slate-800 bg-slate-900 text-slate-300'
              }`}
            >
              <div className="font-black text-xs">🏛️ Chuyên Sâu Mở Rộng ({Math.min(90, meta.durationMinutes * 2)} phút)</div>
              <div className="text-[11px] text-slate-400 mt-0.5">Tăng cường thêm bài đọc học thuật, ngữ pháp Part 5 &amp; câu hỏi nghe.</div>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={() => launchBuiltExam(buildEnglishExamFromMeta(meta, { fullLength }), 'practice')}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-200 text-xs font-black cursor-pointer"
          >
            🎓 Đổi sang Luyện Tập tự do
          </button>
          <button
            type="button"
            onClick={() => launchBuiltExam(buildEnglishExamFromMeta(meta, { fullLength }), 'exam')}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 via-orange-400 to-rose-500 hover:brightness-110 text-slate-950 text-sm font-black cursor-pointer shadow-lg flex items-center gap-1.5"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>Vào Phòng Thi Ngay</span>
          </button>
        </div>
      </div>
    );
  }

  // =========================================================================
  // ACTIVE EXAM RUNNER & OFFICIAL CERTIFICATE SCORE REPORT
  // =========================================================================
  if (activeExam) {
    const tMeta = ENGLISH_TRACK_META[activeExam.track] || ENGLISH_TRACK_META.ielts;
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
        {/* Sticky CBT Top Control Bar */}
        <div className="sticky top-2 z-30 rounded-3xl border border-amber-400/40 bg-[#0d0a1a] p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-2.5 shadow-xl">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => { stopSpeaking(); setActiveExam(null); }}
              className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-black flex items-center gap-1 cursor-pointer shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Kho 1,500 Đề</span>
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className={`px-2 py-0.5 rounded-md text-[10px] font-black border ${tMeta.badge}`}>
                  {tMeta.code}
                </span>
                <span className="text-[11px] font-bold text-cyan-300">
                  {examMode === 'exam' ? '⏱️ Phòng Thi CBT Chuẩn' : '🎓 Luyện Tập Chi Tiết'}
                </span>
              </div>
              <h3 className="text-xs sm:text-sm font-black text-white truncate max-w-[260px] sm:max-w-lg mt-0.5">
                {activeExam.title}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <div className="flex items-center rounded-xl bg-slate-900 border border-slate-700 overflow-hidden text-[11px] font-black">
              {['sm', 'md', 'lg'].map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setFontScale(sz)}
                  className={`px-2 py-1.5 cursor-pointer ${fontScale === sz ? 'bg-amber-400 text-slate-950' : 'text-slate-300 hover:text-white'}`}
                >
                  {sz === 'sm' ? 'A-' : sz === 'md' ? 'A' : 'A+'}
                </button>
              ))}
            </div>

            {!submitted && (
              <div className={`px-3 py-1.5 rounded-xl border font-mono-code font-black text-xs sm:text-sm flex items-center gap-1.5 ${
                examMode === 'exam' && secondsLeft <= 120
                  ? 'bg-rose-950/90 border-rose-400 text-rose-200'
                  : 'bg-slate-900 border-slate-700 text-emerald-200'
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
                className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 hover:brightness-110 text-slate-950 text-xs font-black cursor-pointer shadow flex items-center gap-1"
              >
                <Award className="h-3.5 w-3.5" />
                <span>Nộp Bài ({answeredCount}/{questions.length})</span>
              </button>
            )}
          </div>
        </div>

        {/* Incomplete Submit Warning */}
        {!submitted && confirmWarn && (
          <div className="rounded-2xl border border-amber-400/60 bg-amber-950/50 p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-amber-100 font-bold">
              <AlertTriangle className="h-4 w-4 text-amber-300 shrink-0" />
              <span>Bạn mới làm <strong>{answeredCount}/{questions.length}</strong> câu. Xác nhận nộp bài &amp; quy đổi điểm ngay?</span>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setConfirmWarn(false)} className="px-3 py-1.5 rounded-xl bg-slate-800 text-white font-black cursor-pointer">
                Làm tiếp
              </button>
              <button type="button" onClick={handleSubmitExam} className="px-3.5 py-1.5 rounded-xl bg-emerald-400 text-slate-950 font-black cursor-pointer">
                Chấm điểm ngay
              </button>
            </div>
          </div>
        )}

        {/* OFFICIAL SCORE CERTIFICATE REPORT & REVIEW */}
        {submitted && lastSummary && (
          <div className="space-y-4">
            <div className={`rounded-3xl p-5 sm:p-6 border-2 shadow-2xl space-y-4 ${
              lastSummary.passed
                ? 'border-emerald-400 bg-gradient-to-br from-emerald-950/70 via-slate-900 to-cyan-950/40'
                : 'border-amber-400 bg-gradient-to-br from-amber-950/60 via-slate-900 to-rose-950/40'
            }`}>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-xs font-black uppercase tracking-wider text-amber-300">
                    {tMeta.emoji} PHIẾU BÁO ĐIỂM CHUẨN {tMeta.code} · {tMeta.authority}
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-black text-white">
                    Kết Quả Quy Đổi:{' '}
                    <span className={lastSummary.verdictColor}>{lastSummary.headlineScore}</span>
                    <span className="ml-2 px-2.5 py-0.5 rounded-xl bg-white/10 text-sm font-black text-cyan-200">
                      CEFR {lastSummary.cefr}
                    </span>
                  </h2>
                  <div className={`text-sm font-black ${lastSummary.verdictColor}`}>
                    👑 {lastSummary.verdictLabel}
                  </div>
                  <p className="text-xs text-slate-300">
                    Đúng <strong className="text-white">{lastSummary.totalCorrect}/{lastSummary.totalQuestions}</strong> câu ({lastSummary.normalized100}%) ·
                    Thời gian: <strong className="text-cyan-300">{formatTimer(elapsedSec)}</strong>
                    {lastSummary.wrongAdded > 0 && (
                      <span className="text-rose-300 font-bold"> · Đã lưu +{lastSummary.wrongAdded} câu sai vào Sổ Câu Sai &amp; Mistake Notebook Pro</span>
                    )}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => launchBuiltExam(activeExam, examMode)}
                    className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Thi Lại Đề Này</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openGlobalMistakeNotebook({ tab: 'questions' })}
                    className="px-4 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500 text-rose-200 hover:text-white border border-rose-400/45 text-xs font-black cursor-pointer"
                  >
                    📕 Mở Sổ Lỗi Sai Hệ Thống
                  </button>
                </div>
              </div>

              <div data-even-grid="true" className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 pt-2 border-t border-white/10">
                {lastSummary.skills.map((s) => {
                  const sm = ENGLISH_SKILL_META[s.skill] || ENGLISH_SKILL_META.reading;
                  return (
                    <div key={s.skill} className="p-3 rounded-2xl bg-slate-950/90 border border-white/10 space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-black">
                        <span className={sm.color}>{sm.icon} {sm.label}</span>
                        <span className="text-white font-mono-code">{s.scoreDisplay}</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                        <div className={`h-full rounded-full bg-gradient-to-r ${sm.bar}`} style={{ width: `${s.pct}%` }} />
                      </div>
                      <div className="text-[10.5px] text-slate-400">{s.correct}/{s.total} câu ({s.pct}%)</div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Detailed Review */}
            <div className="rounded-3xl border border-white/10 bg-[#141022] p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm sm:text-base font-black text-white">
                  📋 Chữa Bài Siêu Chi Tiết, Transcript &amp; Phân Tích AI
                </h3>
                <div className="flex items-center gap-1.5">
                  {[
                    { id: 'all', label: `Tất cả (${questions.length})` },
                    { id: 'wrong', label: `Câu sai (${questions.length - lastSummary.totalCorrect})` },
                    { id: 'flagged', label: `Đánh dấu 🚩 (${flaggedCount})` }
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setReviewFilter(f.id)}
                      className={`px-2.5 py-1 rounded-xl text-xs font-black border cursor-pointer ${
                        reviewFilter === f.id
                          ? 'bg-amber-400 text-slate-950 border-white'
                          : 'bg-slate-900 text-slate-300 border-slate-700'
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
                      className={`p-4 rounded-2xl border space-y-2 ${
                        ev.correct ? 'bg-emerald-950/20 border-emerald-500/40' : 'bg-rose-950/25 border-rose-500/45'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-black text-white">
                          Question {idx + 1} · {q.section} {isFlagged ? '🚩' : ''}
                        </span>
                        <span className={`text-xs font-black ${ev.correct ? 'text-emerald-300' : 'text-rose-300'}`}>
                          {ev.correct ? '✅ Đạt' : `❌ Cần xem lại ${ev.note ? `(${ev.note})` : ''}`}
                        </span>
                      </div>

                      {q.transcript && (
                        <div className="p-2.5 rounded-xl bg-sky-950/30 border border-sky-400/25 text-xs text-sky-100 whitespace-pre-line">
                          🎧 <strong>Transcript:</strong> {q.transcript}
                          {q.transcriptVi && <div className="text-emerald-200 mt-1">🇻🇳 {q.transcriptVi}</div>}
                        </div>
                      )}

                      <div className="text-sm font-bold text-white whitespace-pre-line">{q.promptEn}</div>
                      <div className="text-xs text-slate-200 space-y-0.5">
                        <div>Bạn làm: <strong className={ev.correct ? 'text-emerald-300' : 'text-rose-300'}>{userDisp}</strong></div>
                        {rightDisp && <div>Đáp án chuẩn / Mẫu: <strong className="text-emerald-300 whitespace-pre-line">{rightDisp}</strong></div>}
                      </div>
                      {q.explanation && (
                        <div className="p-2.5 rounded-xl bg-slate-950/90 border border-slate-800 text-xs text-amber-100 leading-relaxed">
                          💡 <strong>Giải thích:</strong> {q.explanation}
                        </div>
                      )}

                      <div className="flex items-center justify-end">
                        <button
                          type="button"
                          disabled={aiReviewBusy === aiKey}
                          onClick={() => askAiDeepReview(q, idx)}
                          className="px-2.5 py-1 rounded-xl bg-fuchsia-500/20 hover:bg-fuchsia-500 text-fuchsia-200 hover:text-white border border-fuchsia-400/35 text-[11px] font-black cursor-pointer"
                        >
                          <Sparkles className="h-3 w-3 inline mr-1" />
                          {aiReviewBusy === aiKey ? 'Đang hỏi AI...' : 'Hỏi Giám Khảo AI Phân Tích Sâu'}
                        </button>
                      </div>

                      {aiReviewMap[aiKey] && (
                        <div className="p-3 rounded-xl bg-fuchsia-950/35 border border-fuchsia-400/40 text-xs text-fuchsia-100 whitespace-pre-line leading-relaxed">
                          🤖 {aiReviewMap[aiKey]}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* IN-PROGRESS CBT SPLIT-SCREEN WORKSPACE */}
        {!submitted && currentQ && (
          <div className="space-y-3">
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
                    className={`px-3 py-1.5 rounded-2xl border text-xs font-black shrink-0 cursor-pointer flex items-center gap-1.5 ${
                      active ? `${sm.bg} ${sm.color} shadow` : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                    }`}
                  >
                    <span>{sm.icon} {sm.label}</span>
                    <span className="font-mono-code text-[10.5px] opacity-85">{done}/{grp.indices.length}</span>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-[1fr_250px] gap-4 items-start">
              <div className="rounded-3xl border border-white/15 bg-[#141022] p-4 sm:p-5 space-y-4 shadow-xl min-w-0">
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
                />

                <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={currentQIdx === 0}
                      onClick={() => { stopSpeaking(); setCurrentQIdx((i) => Math.max(0, i - 1)); }}
                      className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-black disabled:opacity-40 cursor-pointer flex items-center gap-1"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      <span>Câu Trước</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setFlaggedMap((prev) => ({ ...prev, [currentQIdx]: !prev[currentQIdx] }))}
                      className={`px-3 py-2 rounded-xl text-xs font-black border cursor-pointer flex items-center gap-1 ${
                        flaggedMap[currentQIdx]
                          ? 'bg-fuchsia-500/25 text-fuchsia-200 border-fuchsia-400'
                          : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-fuchsia-400/50'
                      }`}
                    >
                      <Flag className="h-3.5 w-3.5" />
                      <span>{flaggedMap[currentQIdx] ? 'Đã đánh dấu 🚩' : 'Đánh dấu'}</span>
                    </button>
                  </div>

                  {currentQIdx < questions.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => { stopSpeaking(); setCurrentQIdx((i) => Math.min(questions.length - 1, i + 1)); }}
                      className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-black cursor-pointer flex items-center gap-1"
                    >
                      <span>Câu Tiếp Theo</span>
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
                      className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 text-slate-950 text-xs font-black cursor-pointer shadow-lg flex items-center gap-1.5"
                    >
                      <Award className="h-4 w-4" />
                      <span>Nộp Bài &amp; Quy Đổi Điểm</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Right Sidebar: Even 4/6 Question Palette */}
              <aside className="rounded-3xl border border-white/10 bg-[#141022] p-4 space-y-3 xl:sticky xl:top-20">
                <div className="flex items-center justify-between text-xs font-black text-white">
                  <span>🗺️ Phiếu Câu Hỏi</span>
                  <span className="font-mono-code text-cyan-300">{answeredCount}/{questions.length}</span>
                </div>
                <div data-even-grid="true" className="grid grid-cols-4 sm:grid-cols-6 gap-1.5">
                  {questions.map((q, idx) => {
                    const r = answers[idx];
                    const isAns = r !== undefined && r !== null && r !== '' && !(typeof r === 'object' && !r.text && !r.recorded && !r.fluency);
                    const isCur = idx === currentQIdx;
                    const isFlag = Boolean(flaggedMap[idx]);
                    return (
                      <button
                        key={q.id || idx}
                        type="button"
                        onClick={() => { stopSpeaking(); setCurrentQIdx(idx); }}
                        className={`relative h-8 rounded-xl text-xs font-black cursor-pointer transition ${
                          isCur
                            ? 'bg-amber-400 text-slate-950 ring-2 ring-white'
                            : isAns
                            ? 'bg-emerald-500/30 text-emerald-100 border border-emerald-400/50'
                            : 'bg-slate-900 text-slate-400 border border-slate-800 hover:border-cyan-400/50'
                        }`}
                      >
                        {idx + 1}
                        {isFlag && <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-fuchsia-400 border border-slate-950" />}
                      </button>
                    );
                  })}
                </div>
                <div className="pt-2 border-t border-white/10 grid grid-cols-2 gap-1.5 text-[10px] text-slate-400 font-bold">
                  <div>🟨 Đang làm</div>
                  <div>🟩 Đã làm</div>
                  <div>🟪 Xem lại ({flaggedCount})</div>
                  <div>⬛ Chưa làm</div>
                </div>
              </aside>
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // MAIN LUXURY 1,500-EXAM INTERNATIONAL ENGLISH HUB
  // =========================================================================
  return (
    <div className="space-y-5">
      {/* Royal Prestige Hero Banner */}
      <div className="rounded-[28px] p-5 sm:p-6 border border-amber-400/45 bg-gradient-to-br from-[#0c1228] via-[#191233] to-[#281322] shadow-2xl space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-300/45 text-amber-200 text-[11px] font-black uppercase tracking-wider">
                <Globe className="h-3.5 w-3.5" />
                <span>Học Viện Khảo Thí Tiếng Anh Quốc Tế · Chuẩn CBT</span>
              </span>
              {onNavigateTab && (
                <button
                  type="button"
                  onClick={() => {
                    try { sessionStorage.setItem('kids_zh_target_section', 'exams'); } catch {}
                    onNavigateTab('chinese_dict');
                  }}
                  className="px-3 py-1 rounded-full bg-rose-500/20 hover:bg-rose-500 text-rose-200 hover:text-white border border-rose-400/45 text-[11px] font-black cursor-pointer transition"
                >
                  🀄 Sang Phòng Thi HSK 1–9 CTI 3.0 →
                </button>
              )}
              {onNavigateTab && (
                <button
                  type="button"
                  onClick={() => onNavigateTab('english_theory')}
                  className="px-3 py-1 rounded-full bg-cyan-500/20 hover:bg-cyan-500 text-cyan-200 hover:text-slate-950 border border-cyan-400/45 text-[11px] font-black cursor-pointer transition"
                >
                  📖 Lý Thuyết Anh A0–C2
                </button>
              )}
            </div>

            <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-white font-heading leading-tight">
              KHO 1,500 BỘ ĐỀ THI TIẾNG ANH CHUẨN QUỐC TẾ: IELTS · TOEIC (TOPIC) · VSTEP
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Trọn bộ <strong className="text-rose-300">500 Đề IELTS (Band 0.0–9.0)</strong>, <strong className="text-cyan-300">500 Đề TOEIC ETS 7-Part theo 25 Topic (10–990đ)</strong> và <strong className="text-emerald-300">500 Đề VSTEP Bộ GD&amp;ĐT (B1/B2/C1)</strong> — trang bị <strong className="text-amber-300">Studio Audio đa giọng Anh–Mỹ–Úc</strong>, biểu đồ số liệu SVG, Email/Memo thực tế, sơ đồ Mind-Map, <strong className="text-pink-300">AI Whisper chấm nói 5 trục</strong> &amp; liên kết tự động với Sổ Lỗi Sai và Từ Điển.
            </p>
          </div>

          <div data-even-grid="true" className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2 shrink-0 min-w-[240px]">
            <div className="p-2.5 sm:p-3 rounded-2xl bg-slate-950/90 border border-amber-400/40 text-center">
              <div className="text-lg sm:text-xl font-black text-amber-300 font-mono-code">{totals.total.toLocaleString('en-US')}</div>
              <div className="text-[9.5px] text-slate-400 font-bold uppercase">Tổng Bộ Đề</div>
            </div>
            <div className="p-2.5 sm:p-3 rounded-2xl bg-slate-950/90 border border-cyan-400/40 text-center">
              <div className="text-lg sm:text-xl font-black text-cyan-300 font-mono-code">{totals.topicsCount}</div>
              <div className="text-[9.5px] text-slate-400 font-bold uppercase">Chủ Đề Topic</div>
            </div>
            <div className="p-2.5 sm:p-3 rounded-2xl bg-slate-950/90 border border-emerald-400/40 text-center">
              <div className="text-lg sm:text-xl font-black text-emerald-300 font-mono-code">{history.length}</div>
              <div className="text-[9.5px] text-slate-400 font-bold uppercase">Lượt Đã Thi</div>
            </div>
            <div className="p-2.5 sm:p-3 rounded-2xl bg-slate-950/90 border border-rose-400/40 text-center">
              <div className="text-lg sm:text-xl font-black text-rose-300 font-mono-code">{wrongBook.length}</div>
              <div className="text-[9.5px] text-slate-400 font-bold uppercase">Sổ Câu Sai</div>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Even Master Track Switcher Tabs */}
      <div data-even-grid="true" className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        {[
          { id: 'ielts', icon: '🏆', label: 'IELTS Quốc Tế (500 Đề)', sub: 'Band 0–9 · Academic & GT', grad: 'from-rose-500 to-amber-500' },
          { id: 'toeic', icon: '💼', label: 'TOEIC · Topic (500 Đề)', sub: 'ETS 7-Part · 25 Chủ Đề · 990đ', grad: 'from-cyan-400 to-indigo-500' },
          { id: 'vstep', icon: '🇻🇳', label: 'VSTEP B1–C1 (500 Đề)', sub: 'Chuẩn Bộ GD&ĐT · Thang 10', grad: 'from-emerald-400 to-teal-500' },
          { id: 'analytics', icon: '📊', label: `Lịch Sử & Sổ Sai (${history.length}/${wrongBook.length})`, sub: 'Phân tích tiến độ & luyện lỗi', grad: 'from-fuchsia-500 to-pink-500' }
        ].map((t) => {
          const active = hubTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setHubTab(t.id)}
              className={`p-3 rounded-2xl border text-left cursor-pointer transition-colors ${
                active
                  ? `bg-gradient-to-r ${t.grad} text-slate-950 border-white/80 shadow-lg`
                  : 'bg-[#141024] text-slate-200 border-white/10 hover:border-amber-400/50'
              }`}
            >
              <div className="text-xs sm:text-sm font-black flex items-center gap-1.5">
                <span>{t.icon}</span>
                <span className="truncate">{t.label}</span>
              </div>
              <div className={`text-[10.5px] font-bold mt-0.5 truncate ${active ? 'text-slate-900' : 'text-slate-400'}`}>
                {t.sub}
              </div>
            </button>
          );
        })}
      </div>

      {/* TRACK CATALOG VIEW (IELTS 500 | TOEIC/TOPIC 500 | VSTEP 500) */}
      {hubTab !== 'analytics' && (
        <div className="space-y-4">
          {/* Official Track Specification Strip + Random Quick-Launch */}
          <div className="p-4 rounded-2xl border border-cyan-400/35 bg-slate-950/90 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="text-sm font-black text-white">
                {activeTrackMeta.emoji} {activeTrackMeta.name} · <span className="text-amber-300">{activeTrackMeta.scaleLabel}</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">{activeTrackMeta.summary}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0 flex-wrap">
              <button
                type="button"
                onClick={() => {
                  const pool = filteredCatalog.length > 0 ? filteredCatalog : fullTrackCatalog;
                  const chosen = pool[Math.floor(Math.random() * pool.length)];
                  handleSelectExamCard(chosen, 'exam');
                }}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-rose-500 hover:brightness-110 text-slate-950 text-xs font-black cursor-pointer shadow flex items-center gap-1.5"
              >
                <Shuffle className="h-3.5 w-3.5" />
                <span>Chọn Ngẫu Nhiên 1 Đề Thi Ngay</span>
              </button>
            </div>
          </div>

          {/* Search & Topic Filter Toolbar */}
          <div className="rounded-3xl border border-white/10 bg-[#141024] p-4 space-y-3 shadow-lg">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-2.5">
              <div className="relative md:col-span-2">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={`Tìm số đề (001..500), chủ đề Topic (Environment, Finance, AI, Y tế...)...`}
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-none text-xs sm:text-sm text-white placeholder-slate-400"
                />
              </div>

              <select
                value={topicFilter}
                onChange={(e) => setTopicFilter(e.target.value)}
                className="px-3 py-2.5 rounded-2xl bg-slate-950 border border-slate-700 text-xs font-bold text-white cursor-pointer"
              >
                <option value="all">🌐 Tất Cả 25 Chủ Đề Topic (500 đề)</option>
                {ENGLISH_TOPICS_25.map((tp) => (
                  <option key={tp.id} value={tp.id}>
                    {tp.icon} {tp.vi} ({tp.name})
                  </option>
                ))}
              </select>

              <div className="grid grid-cols-2 gap-2">
                {activeTrack === 'ielts' ? (
                  <select
                    value={formatFilter}
                    onChange={(e) => setFormatFilter(e.target.value)}
                    className="px-2.5 py-2.5 rounded-2xl bg-slate-950 border border-slate-700 text-xs font-bold text-white cursor-pointer"
                  >
                    <option value="all">📚 AC + GT</option>
                    <option value="Academic">🎓 Academic</option>
                    <option value="General Training">✈️ General</option>
                  </select>
                ) : (
                  <div className="px-2.5 py-2.5 rounded-2xl bg-slate-950/70 border border-slate-800 text-[11px] font-black text-cyan-300 flex items-center justify-center">
                    <Layers className="h-3.5 w-3.5 mr-1" /> 500 Đề Chuẩn
                  </div>
                )}

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-2.5 py-2.5 rounded-2xl bg-slate-950 border border-slate-700 text-xs font-bold text-white cursor-pointer"
                >
                  <option value="all">📋 Mọi Trạng Thái</option>
                  <option value="todo">🆕 Chưa Làm</option>
                  <option value="passed">🏆 Đã Đạt</option>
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
                  className="text-cyan-300 hover:text-cyan-200 font-black cursor-pointer"
                >
                  ↺ Đặt lại bộ lọc
                </button>
              )}
            </div>
          </div>

          {/* Strictly Even 16-Card Exam Grid (1 -> 2 -> 4 cols) */}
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

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2 pb-4">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => { setCurrentPage(1); scrollToVocabCards('english-exams-cards-top', 88); }}
                className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-black text-slate-300 disabled:opacity-40 cursor-pointer"
              >
                « Đầu
              </button>
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => { setCurrentPage((p) => Math.max(1, p - 1)); scrollToVocabCards('english-exams-cards-top', 88); }}
                className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-black text-white disabled:opacity-40 cursor-pointer flex items-center gap-1"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Trang Trước</span>
              </button>
              <span className="px-4 py-2 rounded-xl bg-slate-900 border border-amber-400/35 text-xs font-black text-amber-300 font-mono-code">
                Trang {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => { setCurrentPage((p) => Math.min(totalPages, p + 1)); scrollToVocabCards('english-exams-cards-top', 88); }}
                className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-black text-white disabled:opacity-40 cursor-pointer flex items-center gap-1"
              >
                <span>Trang Sau</span>
                <ChevronRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => { setCurrentPage(totalPages); scrollToVocabCards('english-exams-cards-top', 88); }}
                className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-black text-slate-300 disabled:opacity-40 cursor-pointer"
              >
                Cuối »
              </button>
            </div>
          )}
        </div>
      )}

      {/* ANALYTICS, HISTORY & WRONG BOOK TAB */}
      {hubTab === 'analytics' && (
        <div className="space-y-5">
          {/* Wrong-Answer Notebook */}
          <div className="rounded-3xl border border-rose-400/35 bg-[#141024] p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-black text-white">📕 Sổ Câu Sai Tiếng Anh Tự Động ({wrongBook.length})</h3>
                <p className="text-xs text-slate-300">
                  Mọi câu làm sai trong IELTS, TOEIC &amp; VSTEP đều tự đồng bộ về đây và sang Sổ Lỗi Sai Hệ Thống. Làm đúng lại sẽ tự xóa!
                </p>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <select
                  value={wrongTrackFilter}
                  onChange={(e) => setWrongTrackFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-xs font-bold text-white cursor-pointer"
                >
                  <option value="all">Tất cả ({wrongBook.length})</option>
                  <option value="ielts">🏆 IELTS</option>
                  <option value="toeic">💼 TOEIC · Topic</option>
                  <option value="vstep">🇻🇳 VSTEP</option>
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
                      className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-rose-500 to-amber-500 text-slate-950 text-xs font-black cursor-pointer shadow"
                    >
                      🔥 Luyện Lại Ngay
                    </button>
                    <button
                      type="button"
                      onClick={() => setWrongBook(clearEnglishWrongBook(wrongTrackFilter))}
                      className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-rose-950/60 text-rose-300 border border-rose-500/35 text-xs font-black cursor-pointer"
                    >
                      Xóa sổ
                    </button>
                  </>
                )}
              </div>
            </div>

            {wrongBook.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">
                Sổ câu sai đang trống — hoàn thành một bài thi IELTS, TOEIC hoặc VSTEP để theo dõi chi tiết từng điểm yếu!
              </div>
            ) : (
              <div className="space-y-2">
                {(wrongTrackFilter === 'all' ? wrongBook : wrongBook.filter((w) => w.track === wrongTrackFilter)).slice(0, 20).map((w) => (
                  <div key={w.key} className="p-3.5 rounded-2xl bg-slate-950/90 border border-white/10 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-black text-cyan-300">
                        {String(w.track).toUpperCase()} · {w.section} · Sai {w.wrongCount} lần
                      </span>
                      <button
                        type="button"
                        onClick={() => setWrongBook(removeEnglishWrongItem(w.key))}
                        className="text-xs text-emerald-300 font-black cursor-pointer"
                      >
                        ✓ Đã nhớ
                      </button>
                    </div>
                    <div className="text-sm font-bold text-white">{w.question?.promptEn}</div>
                    <div className="text-xs text-amber-100/90">💡 {w.question?.explanation}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Attempt History */}
          <div className="rounded-3xl border border-white/10 bg-[#141024] p-4 sm:p-5 space-y-3">
            <h3 className="text-base font-black text-white flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-emerald-300" />
              <span>Lịch Sử Thi Quốc Tế (Đồng Bộ Tài Khoản &amp; Cloud Vault)</span>
            </h3>

            {history.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">
                Chưa có lượt thi nào. Hãy chọn bất kỳ đề nào trong 1,500 đề IELTS / TOEIC / VSTEP để bắt đầu!
              </div>
            ) : (
              <div className="space-y-2.5">
                {history.map((h) => (
                  <div key={h.attemptId} className="p-3.5 rounded-2xl bg-slate-950/90 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-black border ${(ENGLISH_TRACK_META[h.track] || ENGLISH_TRACK_META.ielts).badge}`}>
                          {String(h.track).toUpperCase()}
                        </span>
                        <span className="text-xs sm:text-sm font-black text-white">{h.title}</span>
                        <span className={`text-xs font-black ${h.passed ? 'text-emerald-300' : 'text-amber-300'}`}>
                          🏆 {h.headlineScore} ({h.cefr})
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-2 text-[11px] text-slate-400">
                        <span>🕒 {new Date(h.at).toLocaleString('vi-VN')}</span>
                        <span>⏱️ {formatTimer(h.elapsedSec)}</span>
                        <span>✅ {h.totalCorrect}/{h.totalQuestions} câu</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setHistory(deleteEnglishCbtAttempt(h.attemptId))}
                      className="p-2 rounded-xl bg-slate-900 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 border border-slate-800 cursor-pointer self-end sm:self-center"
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
