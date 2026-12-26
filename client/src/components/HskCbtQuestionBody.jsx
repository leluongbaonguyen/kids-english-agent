import { useState, useEffect, useRef, memo } from 'react';
import {
  Volume2,
  Mic,
  Square,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Sparkles,
  Clock,
  Lightbulb,
  BookOpen,
  Search,
  Sliders
} from 'lucide-react';
import { speakChineseWord } from '../services/nativeSpeechEngine.js';
import {
  playExamStudioAudio,
  playExamBellCue,
  extractAudioSourceText
} from '../services/examAudioStudio.js';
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
import { CoVietDialogueCard, CoVietRedSeal } from './CoVietExamDecor.jsx';
import { countCjkChars } from '../constants/hskCbtBlueprints.js';

export function playQuestionAudio(input = '', slow = false) {
  const text = extractAudioSourceText(input, 'zh');
  if (!text) return Promise.resolve(false);
  return playExamStudioAudio({
    lang: 'zh',
    input: text,
    slow,
    withChime: false
  });
}

function inferHskVisualArtwork(question, qIdx, level, isStrictExam = false) {
  if (question?.visual && question.visual.uniqueId && question.visual.type === 'editorial_vector') {
    return question.visual;
  }
  return compileUniqueVisualForQuestion({
    question,
    qIdx,
    examId: `hsk_lv${level}`,
    lang: 'zh',
    isStrictExam
  });
}

export const HskCbtQuestionBody = memo(function HskCbtQuestionBody({
  question,
  qIdx,
  answer,
  onChangeAnswer,
  submitted,
  examMode,
  showPinyinHint,
  fontScale = 'md',
  maxAudioPlays = 99,
  audioPlayCount = 0,
  onRecordAudioPlay,
  level = 1,
  memorySecondsLeft = null,
  memoryHidden = false,
  onHidePassageNow,
  paperMode = false,
  autoPlayAudio = false
}) {
  const qType = question.type || 'mcq';
  const isStrictExam = examMode === 'exam' && !submitted;
  const isPracticeInstant =
    submitted ||
    (examMode === 'practice' &&
      answer !== undefined &&
      answer !== null &&
      answer !== '' &&
      !(Array.isArray(answer) && answer.length === 0));

  const audioSource = extractAudioSourceText(question, 'zh');
  const shouldShowAudio =
    Boolean(audioSource) &&
    (question.skill === 'listening' || qType === 'speaking');

  const resolvedVisual = inferHskVisualArtwork(question, qIdx, level, isStrictExam);

  const textSizeCls =
    fontScale === 'lg'
      ? 'text-[21px] sm:text-[24px] leading-[1.7] tracking-[0.02em]'
      : fontScale === 'sm'
      ? 'text-[16px] sm:text-[17.5px] leading-[1.6] tracking-[0.015em]'
      : 'text-[18.5px] sm:text-[21px] leading-[1.65] tracking-[0.02em]';

  const [showWritingSample, setShowWritingSample] = useState(false);

  // Universal Speech Capture for HSKK Speaking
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
  const captureHandleRef = useRef(null);
  const [aiBusy, setAiBusy] = useState(false);

  useEffect(() => {
    setShowWritingSample(false);
    setRecError('');
    setMicInterim('');
    setTimerPhase('idle');
    setTimerSec(0);
    setScoringSpeech(false);
    if (captureHandleRef.current) {
      try { captureHandleRef.current.cancel?.(); } catch {}
      captureHandleRef.current = null;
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
    const targetText = String(question.audioText || question.sampleAnswer || question.promptZh || '').trim();
    const maxMs = Math.min(90000, Math.max(12000, (Number(question.speakSec) || 45) * 1000));

    try {
      await playExamBellCue('record_start');
      setRecording(true);
      setTimerPhase('speak');
      setTimerSec(question.speakSec || 45);

      const handle = await startUniversalSpeechCapture({
        lang: 'zh-CN',
        expectedText: targetText,
        autoStopOnSilence: false,
        maxDurationMs: maxMs,
        moduleId: `hsk_cbt_lv${level}`,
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
          captureHandleRef.current = null;
          setRecording(false);
          setScoringSpeech(false);
          setTimerPhase('idle');
          setMicLevel(0);
          playExamBellCue('record_stop');

          const rubric = result?.rubric || {};
          const toFive = (v) => Math.max(1, Math.min(5, Math.round((Number(v) || 70) / 20)));
          const prev = answer && typeof answer === 'object' ? answer : {};
          onChangeAnswer({
            ...prev,
            recorded: true,
            audioUrl: result?.audioUrl || prev.audioUrl || '',
            transcript: result?.transcript || '',
            speechReport: result || null,
            pronunciation: toFive(rubric.accuracy ?? result?.score ?? 75),
            fluency: toFive(rubric.fluency ?? result?.score ?? 75),
            content: toFive(rubric.completeness ?? result?.score ?? 75)
          });
        },
        onError: (msg) => {
          captureHandleRef.current = null;
          setRecording(false);
          setScoringSpeech(false);
          setTimerPhase('idle');
          setMicLevel(0);
          setRecError(msg || 'Không thu được giọng nói — bấm "Tự Tìm Mic Sống" hoặc chọn Mic tai nghe bên trên.');
        }
      });
      captureHandleRef.current = handle;
    } catch (err) {
      setRecording(false);
      setScoringSpeech(false);
      setTimerPhase('idle');
      setRecError(err?.message || 'Chưa mở được Micro — hãy kiểm tra quyền truy cập Micro hoặc đổi sang tai nghe.');
    }
  };

  const stopSpeakingRecording = () => {
    if (captureHandleRef.current) {
      try { captureHandleRef.current.stop?.(); } catch {}
    } else {
      setRecording(false);
      setTimerPhase('idle');
    }
  };

  const handleAutoScanMic = async () => {
    if (scanningMic) return;
    setScanningMic(true);
    setScanMsg('Đang quét Micro trên máy (nói "Nǐ hǎo" 2 giây)...');
    setRecError('');
    try {
      const res = await scanAndSelectWorkingMic({
        onProgress: (p) => setScanMsg(`Đang kiểm tra: ${p.label || 'Micro'} (${p.index}/${p.total})...`)
      });
      const updated = await listAudioInputDevices();
      setMicDevices(updated);
      if (res?.ok && res.selectedDeviceId) {
        setSelectedMicId(res.selectedDeviceId);
        setScanMsg(`Đã chọn Micro tốt nhất: ${res.selectedLabel || 'Headset'}`);
      } else {
        setScanMsg(res?.messageVi || 'Chưa phát hiện tín hiệu Micro.');
      }
    } catch {
      setScanMsg('Không thể quét Micro lúc này.');
    } finally {
      setScanningMic(false);
    }
  };

  const askAiFeedback = async () => {
    const userText = String(answer?.text ?? answer ?? '').trim();
    if (!userText || aiBusy) return;
    setAiBusy(true);
    try {
      const { askGlobalAiTutor } = await import('../services/globalAiEngine.js');
      const prompt = [
        `Chấm nhanh bài thi ${question.section} (HSK cấp ${level === 7 ? '7–9' : level}):`,
        `Đề bài: ${question.promptZh} ${question.promptPinyin || ''}`,
        question.passageZh ? `Đoạn gốc: ${question.passageZh.slice(0, 500)}` : '',
        `Bài làm của thí sinh: "${userText}"`,
        `Đáp án mẫu: "${question.sampleAnswer || ''}"`,
        'Nhận xét ngắn gọn bằng tiếng Việt theo 3 ý: (1) Điểm mạnh, (2) Lỗi dùng từ/ngữ pháp cần sửa kèm câu sửa chuẩn, (3) Điểm tham khảo thang 0–100%.'
      ].filter(Boolean).join('\n');
      const res = await askGlobalAiTutor({ query: prompt, mode: 'grammar_fix', activeTab: 'chinese_dict' });
      const pctMatch = res?.reply?.match(/(\d{2,3})\s*%/);
      const estRatio = pctMatch ? Math.max(0.2, Math.min(1, Number(pctMatch[1]) / 100)) : undefined;
      const prev = typeof answer === 'object' && answer !== null ? answer : { text: userText };
      onChangeAnswer({
        ...prev,
        text: userText,
        aiFeedback: res?.reply || 'Không nhận được phản hồi AI.',
        aiProvider: res?.providerLabel || 'AI',
        ...(estRatio !== undefined ? { aiScoreRatio: estRatio } : {})
      });
    } catch {
      const prev = typeof answer === 'object' && answer !== null ? answer : { text: userText };
      onChangeAnswer({
        ...prev,
        text: userText,
        aiFeedback: 'Chế độ AI trực tuyến tạm chưa sẵn sàng; hãy đối chiếu trực tiếp với bài mẫu bên dưới.'
      });
    } finally {
      setAiBusy(false);
    }
  };

  const chosenTokens = qType === 'word_order' && Array.isArray(answer) ? answer : [];
  const usedTokenIndices = new Set();
  if (qType === 'word_order' && Array.isArray(question.tokens)) {
    for (const tok of chosenTokens) {
      const freeIdx = question.tokens.findIndex((t, idx) => t === tok && !usedTokenIndices.has(idx));
      if (freeIdx >= 0) usedTokenIndices.add(freeIdx);
    }
  }

  const hasPassage = Boolean(question.passageZh);
  const hidePassageNow = hasPassage && Boolean(question.memoryReadSec) && memoryHidden && !submitted;
  const hasDialogueTurns = Array.isArray(question.dialogueTurns) && question.dialogueTurns.length > 0;
  const shouldShowDialogueCard =
    hasDialogueTurns &&
    (question.skill !== 'listening' || !isStrictExam || submitted);

  // Viewport-Fitted Split Cockpit: put photo/chart/passage/dialogue in Left 50% pane so ALL 4 options fit on ONE screen!
  const hasLeftPane = Boolean(hasPassage || resolvedVisual || shouldShowDialogueCard);

  // Official Cổ Việt Giấy Dó Paper vs Classic Dark Ink Tokens (High-Contrast Prominent Ink)
  const panelCls = paperMode
    ? 'bg-[#FFFDF8] border-[#D4BC8B] text-[#1A120B]'
    : 'bg-[#171321] border-[#594626] text-[#FAF3E3]';
  const subPanelCls = paperMode
    ? 'bg-[#FAF3E3] border-[#DFC99E] text-[#261B12]'
    : 'bg-[#120F1A] border-[#3F311B] text-slate-100';
  const mutedText = paperMode ? 'text-[#6A533E]' : 'text-amber-200/80';

  return (
    <div
      data-viewport-exam-body="true"
      className={hasLeftPane ? 'grid grid-cols-1 lg:grid-cols-2 gap-4 items-start' : 'space-y-3.5'}
    >
      {/* LEFT 50% PANE: Sticky DSLR PHOTO / CHART / DIALOGUE / OFFICIAL CTI READING TEXT (Never leaves blank void!) */}
      {hasLeftPane && (
        <div
          className={
            hasPassage || shouldShowDialogueCard
              ? 'space-y-2.5 min-w-0 lg:sticky lg:top-4 lg:max-h-[78vh] lg:overflow-y-auto lg:pr-1 custom-scrollbar'
              : 'space-y-2.5 min-w-0 lg:sticky lg:top-4'
          }
        >
          {resolvedVisual && (
            <ExamVisualArtwork
              visual={resolvedVisual}
              compact={true}
              paperMode={paperMode}
              strictMask={isStrictExam && question.skill === 'listening'}
            />
          )}

          {shouldShowDialogueCard && (
            <CoVietDialogueCard
              turns={question.dialogueTurns}
              showPinyin={showPinyinHint}
              paperMode={paperMode}
              onPlayTurn={!isStrictExam ? (lineZh) => playQuestionAudio(lineZh, false) : undefined}
              title={question.skill === 'listening' ? '听力对话实录 · Hội Thoại Nam–Nữ' : '阅读情景对话 · Hội Thoại Thực Tế'}
            />
          )}

          {hasPassage && (
            <div className={`rounded-xl border p-4 space-y-2.5 shadow-sm ${panelCls}`}>
              <div className={`flex flex-wrap items-center justify-between gap-2 pb-2 border-b ${paperMode ? 'border-[#E6D6B5]' : 'border-[#4B3A20]'}`}>
                <span className={`text-xs font-extrabold uppercase tracking-wider ${paperMode ? 'text-[#8B1E24]' : 'text-amber-300'}`}>
                  阅读材料 · Văn Bản Đề Thi CTI
                </span>
                {question.memoryReadSec && !submitted && (
                  <div className="flex items-center gap-2">
                    {!memoryHidden ? (
                      <>
                        <span className="px-2.5 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300 text-xs font-mono font-bold flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {Math.floor((memorySecondsLeft || 0) / 60)}:{String((memorySecondsLeft || 0) % 60).padStart(2, '0')}
                        </span>
                        <button
                          type="button"
                          onClick={onHidePassageNow}
                          className="px-2.5 py-1 rounded bg-[#8B1E24] hover:bg-[#70161b] text-white text-[11px] font-bold cursor-pointer"
                        >
                          Ẩn đề để viết →
                        </button>
                      </>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded bg-rose-100 text-rose-800 border border-rose-300 text-xs font-bold">
                        Đã ẩn bài gốc (chuẩn HSK 6)
                      </span>
                    )}
                  </div>
                )}
              </div>

              {hidePassageNow ? (
                <div className="py-8 text-center space-y-2">
                  <div className={`text-sm font-extrabold ${paperMode ? 'text-[#1A120B]' : 'text-white'}`}>
                    Đã hết thời gian đọc ghi nhớ văn bản HSK 6 (缩写)
                  </div>
                  <p className={`text-xs ${mutedText}`}>
                    Hãy viết lại bài tóm tắt (~120–160 chữ Hán) bằng ngôn ngữ của bạn ở khung giấy viết bên phải.
                  </p>
                </div>
              ) : (
                <>
                  <div
                    className={`whitespace-pre-line font-semibold ${textSizeCls}`}
                    style={{ fontFamily: 'var(--font-zh)' }}
                  >
                    {question.passageZh}
                  </div>
                  {showPinyinHint && question.passagePinyin && (
                    <div className={`pt-2 border-t text-xs font-semibold leading-relaxed ${paperMode ? 'border-[#E6D6B5] text-[#8B1E24]' : 'border-[#4B3A20] text-amber-300'}`}>
                      {question.passagePinyin}
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      )}

      {/* RIGHT 50% PANE (OR FULL WIDTH): ZERO-CLIP AUDIO + PROMINENT QUESTION STEM + ALL 4 OPTIONS FULLY VISIBLE */}
      <div data-no-clip-answers="true" className="space-y-2.5 min-w-0">
        {shouldShowAudio && (
          <ExamAudioPlayerBar
            lang="zh"
            input={audioSource}
            transcript={question.transcriptZh || audioSource}
            introAnnouncement={question.audioIntroZh || ''}
            isStrictExam={isStrictExam && question.skill === 'listening'}
            allowSlowInStrict={level <= 2}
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

        {/* Official Numbered Question Stem — Cổ Việt Red Seal + Prominent High-Contrast Ink */}
        <div className={`rounded-xl border p-3 space-y-1.5 ${panelCls}`}>
          <div className={`flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b ${paperMode ? 'border-[#E6D6B5]' : 'border-[#4B3A20]'}`}>
            <div className="flex items-center gap-2 flex-wrap">
              <CoVietRedSeal text={`第 ${qIdx + 1} 题`} sub={`CÂU ${qIdx + 1}`} />
              <span className={`text-xs font-extrabold ${paperMode ? 'text-[#6A4A2E]' : 'text-amber-300'}`}>
                {question.section}
              </span>
            </div>
            {!isStrictExam && question.promptZh && /[\u4E00-\u9FFF]/.test(question.promptZh) && (
              <button
                type="button"
                onClick={() => playQuestionAudio(question.promptZh, false)}
                className={`px-2.5 py-1 rounded-md border text-[11px] font-bold cursor-pointer inline-flex items-center gap-1 ${
                  paperMode
                    ? 'bg-[#FAF3E3] hover:bg-[#F2E5C9] border-[#D4BC8B] text-[#7A1C22]'
                    : 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-amber-200'
                }`}
              >
                <Volume2 className="h-3 w-3" />
                <span>Đọc câu hỏi</span>
              </button>
            )}
          </div>
          <div
            className={`font-extrabold whitespace-pre-line pt-0.5 ${textSizeCls}`}
            style={{ fontFamily: 'var(--font-zh)' }}
          >
            {question.promptZh}
          </div>
          {showPinyinHint && question.promptPinyin && (
            <div className={`pt-1 text-xs sm:text-sm font-bold leading-relaxed ${paperMode ? 'text-[#8B1E24]' : 'text-amber-300'}`}>
              {question.promptPinyin}
            </div>
          )}
        </div>

        {/* 1. MCQ / MATCHING / TRUE_FALSE / ERROR_SPOT — High-Contrast Prominent Optical Bubbles */}
        {(qType === 'mcq' || qType === 'matching' || qType === 'true_false' || qType === 'error_spot') && (
          <div
            data-even-grid="true"
            className={`grid grid-cols-1 ${qType === 'error_spot' || (qType === 'mcq' && ((typeof question.options?.[0] === 'string' ? question.options[0].length : question.options?.[0]?.text?.length) || 0) > 34) ? '' : 'sm:grid-cols-2'} gap-2.5`}
          >
            {(question.options || []).map((opt, oIdx) => {
              const isSelected = answer === oIdx;
              const isCorrect = oIdx === question.correctIndex;
              const optText = typeof opt === 'string' ? opt : (opt?.text || opt?.label || '');
              const optPinyin = typeof opt === 'object' ? (opt?.pinyin || '') : '';
              const optVi = typeof opt === 'object' ? (opt?.vi || '') : '';
              const letter = (typeof opt === 'object' && opt?.id) ? opt.id : String.fromCharCode(65 + oIdx);
              let cls = paperMode
                ? 'border-[#D4BC8B] bg-white hover:border-[#8B1E24] hover:bg-[#FAF3E3] text-[#1A120B]'
                : 'border-[#4A3B28] bg-[#1B1726] hover:border-amber-400 text-[#FAF3E3]';
              let badgeCls = paperMode
                ? 'bg-[#FAF3E3] border-[#C99B3B] text-[#7A1C22]'
                : 'bg-[#262035] border-[#7A5E2B] text-amber-200';

              if (submitted || (examMode === 'practice' && answer !== undefined && answer !== null)) {
                if (isCorrect) {
                  cls = paperMode ? 'border-emerald-700 bg-emerald-50 text-emerald-950' : 'border-emerald-500 bg-emerald-950/60 text-emerald-100';
                  badgeCls = 'bg-emerald-700 border-emerald-800 text-white';
                } else if (isSelected && !isCorrect) {
                  cls = paperMode ? 'border-rose-700 bg-rose-50 text-rose-950' : 'border-rose-500 bg-rose-950/60 text-rose-100';
                  badgeCls = 'bg-rose-700 border-rose-800 text-white';
                }
              } else if (isSelected) {
                cls = paperMode ? 'border-[#8B1E24] bg-[#FDF1E8] text-[#1A120B] ring-2 ring-[#C99B3B]/60' : 'border-amber-400 bg-amber-500/20 text-white ring-2 ring-amber-400/40';
                badgeCls = 'bg-[#8B1E24] border-[#6F1319] text-[#FFF8E7]';
              }

              return (
                <button
                  key={(typeof opt === 'object' && opt?.id) ? opt.id : oIdx}
                  type="button"
                  disabled={submitted || (examMode === 'practice' && answer !== undefined && answer !== null)}
                  onClick={() => onChangeAnswer(oIdx)}
                  className={`p-2.5 sm:p-3 rounded-xl border-2 text-left flex items-center gap-2.5 cursor-pointer transition-colors disabled:cursor-default ${cls}`}
                >
                  <span className={`w-8 h-8 rounded-full border-2 flex items-center justify-center font-black text-xs sm:text-sm shrink-0 ${badgeCls}`}>
                    {letter}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[15px] sm:text-[16px] font-extrabold leading-snug" style={{ fontFamily: 'var(--font-zh)' }}>
                      {optText}
                    </div>
                    {(showPinyinHint || submitted || (examMode === 'practice' && answer !== undefined)) && (optPinyin || ((submitted || (examMode === 'practice' && answer !== undefined)) && optVi)) && (
                      <div className={`text-xs font-semibold mt-0.5 leading-snug ${paperMode ? 'text-[#7A1C22]' : 'text-amber-200'}`}>
                        {optPinyin ? `${optPinyin}` : ''}
                        {(submitted || (examMode === 'practice' && answer !== undefined)) && optVi ? `${optPinyin ? ' · ' : ''}${optVi}` : ''}
                      </div>
                    )}
                  </div>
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

        {/* 2. WORD ORDER (连词成句) */}
        {qType === 'word_order' && (
          <div className={`space-y-3 p-4 rounded-xl border ${panelCls}`}>
            <div className="flex items-center justify-between gap-2 text-xs font-bold">
              <span>连词成句 · Bấm lần lượt từng thẻ từ để ghép câu chuẩn ngữ pháp:</span>
              {!submitted && chosenTokens.length > 0 && (
                <button
                  type="button"
                  onClick={() => onChangeAnswer([])}
                  className="px-2.5 py-1 rounded-md bg-slate-200 hover:bg-slate-300 text-slate-800 text-[11px] font-bold cursor-pointer flex items-center gap-1"
                >
                  <RotateCcw className="h-3 w-3" /> Xếp lại
                </button>
              )}
            </div>

            <div className={`min-h-[54px] p-2.5 rounded-lg border-2 border-dashed flex flex-wrap items-center gap-2 ${subPanelCls}`}>
              {chosenTokens.length === 0 ? (
                <span className={`text-xs ${mutedText}`}>Bấm vào các thẻ từ bên dưới theo đúng trật tự...</span>
              ) : (
                chosenTokens.map((tok, pos) => (
                  <button
                    key={`${tok}-${pos}`}
                    type="button"
                    disabled={submitted}
                    onClick={() => onChangeAnswer(chosenTokens.filter((_, i) => i !== pos))}
                    className="px-3 py-1.5 rounded-lg bg-[#8B1E24] text-white text-sm sm:text-base font-bold cursor-pointer disabled:cursor-default"
                    style={{ fontFamily: 'var(--font-zh)' }}
                  >
                    {tok}
                  </button>
                ))
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {(question.tokens || []).map((tok, i) => {
                const used = usedTokenIndices.has(i);
                return (
                  <button
                    key={`${tok}-${i}`}
                    type="button"
                    disabled={used || submitted}
                    onClick={() => onChangeAnswer([...chosenTokens, tok])}
                    className={`px-3.5 py-2 rounded-lg border text-sm sm:text-base font-bold transition ${
                      used
                        ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                        : paperMode
                        ? 'bg-white hover:bg-slate-900 text-slate-900 hover:text-white border-slate-400 cursor-pointer'
                        : 'bg-slate-800 hover:bg-slate-700 text-white border-slate-600 cursor-pointer'
                    }`}
                    style={{ fontFamily: 'var(--font-zh)' }}
                  >
                    {tok}
                  </button>
                );
              })}
            </div>

            {submitted && (
              <div className="pt-2 border-t border-slate-200 text-xs text-emerald-700 font-bold flex items-center justify-between gap-2 flex-wrap">
                <span>Đáp án chuẩn: <strong className="text-sm">{question.correctAnswer}</strong></span>
                <button
                  type="button"
                  onClick={() => speakChineseWord(question.correctAnswer, '', { zhMode: 'natural' })}
                  className="px-2.5 py-1 rounded bg-slate-900 text-white text-[11px] font-bold cursor-pointer"
                >
                  <Volume2 className="h-3 w-3 inline mr-1" /> Nghe câu chuẩn
                </button>
              </div>
            )}
          </div>
        )}

        {/* 3. SENTENCE ORDER A-B-C */}
        {qType === 'sentence_order' && (() => {
          const picked = Array.isArray(answer) ? answer : [];
          return (
            <div className={`space-y-2.5 p-4 rounded-xl border ${panelCls}`}>
              <div className="flex items-center justify-between gap-2 text-xs font-bold">
                <span>
                  排列顺序 · Thứ tự đã chọn:{' '}
                  <span className="font-mono text-[#8B1E24] text-sm">
                    {picked.length ? picked.join(' → ') : 'Chưa chọn (bấm lần lượt 3 câu)'}
                  </span>
                </span>
                {!submitted && picked.length > 0 && (
                  <button
                    type="button"
                    onClick={() => onChangeAnswer([])}
                    className="px-2.5 py-1 rounded bg-slate-200 text-slate-800 text-[11px] font-bold cursor-pointer"
                  >
                    Đặt lại
                  </button>
                )}
              </div>

              <div className="space-y-2">
                {(question.sentences || []).map((sent) => {
                  const rank = picked.indexOf(sent.id);
                  return (
                    <button
                      key={sent.id}
                      type="button"
                      disabled={submitted}
                      onClick={() => {
                        if (rank >= 0) onChangeAnswer(picked.filter((id) => id !== sent.id));
                        else if (picked.length < 3) onChangeAnswer([...picked, sent.id]);
                      }}
                      className={`w-full p-3.5 rounded-xl border-2 text-left flex items-start gap-3 cursor-pointer ${
                        rank >= 0
                          ? paperMode ? 'bg-blue-50 border-blue-700 text-slate-900' : 'bg-blue-950/50 border-blue-400 text-white'
                          : paperMode ? 'bg-white border-slate-300 hover:border-slate-500 text-slate-900' : 'bg-slate-900 border-slate-700 text-slate-100'
                      }`}
                    >
                      <span className={`w-8 h-8 rounded-full flex items-center justify-center font-extrabold text-xs shrink-0 border ${
                        rank >= 0 ? 'bg-blue-700 text-white border-blue-800' : 'bg-slate-100 text-slate-800 border-slate-300'
                      }`}>
                        {rank >= 0 ? `${rank + 1}·${sent.id}` : sent.id}
                      </span>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="text-sm sm:text-base font-bold leading-relaxed" style={{ fontFamily: 'var(--font-zh)' }}>{sent.zh}</div>
                        {showPinyinHint && sent.py && (
                          <div className={`text-xs font-mono ${mutedText}`}>{sent.py}</div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <div className="pt-2 border-t border-slate-200 text-xs text-emerald-700 font-bold">
                  Thứ tự chuẩn: <span className="font-mono text-sm">{question.correctOrder}</span>
                </div>
              )}
            </div>
          );
        })()}

        {/* 4. FILL INPUT */}
        {qType === 'fill_input' && (
          <div className={`p-4 rounded-xl border space-y-2.5 ${panelCls}`}>
            {question.hintVi && (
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
                placeholder="Gõ chữ Hán bằng bộ gõ Pinyin (VD: 学校)..."
                className={`flex-1 px-4 py-2.5 rounded-lg border text-base font-bold focus:outline-none ${
                  paperMode
                    ? 'bg-white border-slate-400 focus:border-[#8B1E24] text-slate-900 placeholder-slate-400'
                    : 'bg-slate-950 border-slate-600 focus:border-amber-400 text-white placeholder-slate-500'
                }`}
                style={{ fontFamily: 'var(--font-zh)' }}
              />
              {submitted && (
                <div className="px-3.5 py-2 rounded-lg bg-emerald-50 border border-emerald-400 text-xs font-bold text-emerald-900 flex items-center gap-2">
                  <span>Đáp án: <strong className="text-base ml-1">{question.correctAnswer}</strong></span>
                  <button
                    type="button"
                    onClick={() => speakChineseWord(question.correctAnswer, '', { zhMode: 'natural' })}
                    className="p-1 rounded bg-slate-900 text-white cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 5. WRITING & TRANSLATION — Official Manuscript Writing Sheet */}
        {(qType === 'writing' || qType === 'translation') && (() => {
          const curText = String(answer?.text ?? answer ?? '');
          const isViTarget = question.targetLang === 'vi';
          const count = isViTarget
            ? (curText.trim() ? curText.trim().split(/\s+/).length : 0)
            : countCjkChars(curText);
          const minChars = Number(question.minChars) || 12;
          const reqWords = Array.isArray(question.requiredWords) ? question.requiredWords : [];

          return (
            <div className={`p-4 rounded-xl border space-y-3 ${panelCls}`}>
              {reqWords.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-bold">指定词语 · Từ khóa bắt buộc:</span>
                  {reqWords.map((rw) => {
                    const hit = curText.toLowerCase().includes(rw.toLowerCase());
                    return (
                      <button
                        key={rw}
                        type="button"
                        onClick={() => /[\u4E00-\u9FFF]/.test(rw) && speakChineseWord(rw, '', { zhMode: 'natural' })}
                        className={`px-2.5 py-0.5 rounded border text-xs font-bold cursor-pointer ${
                          hit
                            ? 'bg-emerald-600 text-white border-emerald-700'
                            : paperMode
                            ? 'bg-slate-100 text-slate-900 border-slate-300 hover:border-slate-500'
                            : 'bg-slate-800 text-slate-200 border-slate-600'
                        }`}
                      >
                        {hit ? '✓ ' : ''}{rw}
                      </button>
                    );
                  })}
                </div>
              )}

              <textarea
                rows={minChars >= 100 ? 8 : 5}
                disabled={submitted}
                value={curText}
                onChange={(e) => {
                  const prev = typeof answer === 'object' && answer !== null ? answer : {};
                  onChangeAnswer({ ...prev, text: e.target.value });
                }}
                placeholder={isViTarget ? 'Nhập bản dịch tiếng Việt chuẩn mực...' : '在此输入您的中文作答内容 (Nhập bài viết tiếng Trung vào khung giấy thi)...'}
                className={`w-full p-4 rounded-lg border-2 text-sm sm:text-base leading-relaxed focus:outline-none ${
                  paperMode
                    ? 'bg-[#FFFDF7] border-slate-300 focus:border-[#8B1E24] text-slate-900 placeholder-slate-400'
                    : 'bg-slate-950 border-slate-700 focus:border-amber-400 text-white placeholder-slate-500'
                }`}
                style={{ fontFamily: isViTarget ? 'var(--font-body)' : 'var(--font-zh)' }}
              />

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className={`font-bold font-mono ${count >= minChars ? 'text-emerald-700' : 'text-amber-700'}`}>
                  字数统计 · Độ dài: {count} / tối thiểu {minChars} {isViTarget ? 'từ' : 'chữ Hán'}
                </span>

                <div className="flex items-center gap-2 flex-wrap">
                  {(!isStrictExam || submitted) && question.sampleAnswer && (
                    <button
                      type="button"
                      onClick={() => setShowWritingSample((v) => !v)}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 text-xs font-bold cursor-pointer"
                    >
                      {showWritingSample ? 'Ẩn bài mẫu' : 'Xem bài mẫu chuẩn'}
                    </button>
                  )}

                  {curText.trim().length >= 4 && (!isStrictExam || submitted) && (
                    <button
                      type="button"
                      disabled={aiBusy}
                      onClick={askAiFeedback}
                      className="px-3 py-1.5 rounded-lg bg-[#8B1E24] hover:bg-[#70161b] text-white text-xs font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>{aiBusy ? 'AI đang chấm...' : 'Giám Khảo AI Chấm Bài'}</span>
                    </button>
                  )}
                </div>
              </div>

              {answer?.aiFeedback && (
                <div className={`p-3.5 rounded-lg border text-xs whitespace-pre-line leading-relaxed space-y-1 ${subPanelCls}`}>
                  <div className="font-extrabold text-[#8B1E24]">Nhận xét {answer.aiProvider || 'Giám khảo AI'}:</div>
                  <div>{answer.aiFeedback}</div>
                </div>
              )}

              {(showWritingSample || submitted) && question.sampleAnswer && (
                <div className={`p-4 rounded-lg border space-y-1.5 text-xs leading-relaxed ${
                  paperMode
                    ? 'bg-emerald-50 border-emerald-300 text-slate-900'
                    : 'bg-[#0F221C] border-emerald-500/45 text-emerald-50'
                }`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className={`font-extrabold ${paperMode ? 'text-emerald-900' : 'text-emerald-300'}`}>参考范文 · Bài Mẫu Chuẩn Tham Khảo:</span>
                    {!isViTarget && (
                      <button
                        type="button"
                        onClick={() => speakChineseWord(question.sampleAnswer, '', { zhMode: 'natural' })}
                        className="px-2.5 py-1 rounded bg-emerald-700 hover:bg-emerald-600 text-white text-[11px] font-bold cursor-pointer"
                      >
                        <Volume2 className="h-3 w-3 inline mr-1" /> Nghe bài mẫu
                      </button>
                    )}
                  </div>
                  <div className="text-sm font-medium whitespace-pre-line" style={{ fontFamily: 'var(--font-zh)' }}>{question.sampleAnswer}</div>
                  {question.sampleVi && question.targetLang !== 'vi' && (
                    <div className={`pt-1.5 border-t ${paperMode ? 'text-emerald-900/90 border-emerald-200' : 'text-emerald-200/90 border-emerald-500/25'}`}>{question.sampleVi}</div>
                  )}
                </div>
              )}
            </div>
          );
        })()}

        {/* 6. SPEAKING (HSKK Studio powered by Universal Speech Capture + Whisper 5-Axis) */}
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
                    <option key={d.deviceId} value={d.deviceId}>
                      {d.label}
                    </option>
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
                      className="px-4 py-2 rounded-lg bg-[#8B1E24] hover:bg-[#70161b] text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer disabled:opacity-45"
                    >
                      <Mic className="h-4 w-4" />
                      <span>{scoringSpeech ? 'AI Whisper đang chấm 5 trục...' : `Ghi Âm HSKK & Chấm AI (${question.speakSec || 45}s)`}</span>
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
                        setTimerSec(question.prepSec || 30);
                      }}
                      className="px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 text-xs font-bold cursor-pointer"
                    >
                      Đếm giờ chuẩn bị ({question.prepSec || 30}s)
                    </button>
                  )}
                </div>

                {timerPhase === 'prep' && timerSec > 0 && (
                  <span className="px-2.5 py-1 rounded bg-slate-900 text-white text-xs font-mono font-bold">
                    Chuẩn bị: {timerSec}s
                  </span>
                )}
              </div>

              {recording && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-300 space-y-2 text-rose-950">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span>Đang thu âm tiếng Trung (Whisper AI)...</span>
                    <span className="font-mono">{Math.round(micLevel * 100)}%</span>
                  </div>
                  <div className="flex items-end gap-1 h-7">
                    {micSpectrum.map((v, i) => (
                      <div
                        key={i}
                        className="flex-1 rounded-t bg-[#8B1E24]"
                        style={{ height: `${Math.max(12, Math.min(100, Math.round((Number(v) || 0) * 100)))}%` }}
                      />
                    ))}
                  </div>
                  {micInterim && <div className="text-xs font-semibold">Nhận diện: {micInterim}</div>}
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
                  onPlaySample={
                    question.sampleAnswer || question.audioText
                      ? () => speakChineseWord(question.audioText || question.sampleAnswer, '', { zhMode: 'natural' })
                      : undefined
                  }
                  onRetry={!submitted ? startSpeakingRecording : undefined}
                />
              )}

              <div className={`p-3 rounded-lg border space-y-2 ${subPanelCls}`}>
                <div className="text-xs font-bold">Tiêu chí chấm điểm HSKK (1–5 điểm):</div>
                <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {[
                    { key: 'pronunciation', label: 'Phát âm & Thanh điệu' },
                    { key: 'fluency', label: 'Độ trôi chảy' },
                    { key: 'content', label: 'Đủ ý & Ngữ pháp' }
                  ].map((crit) => (
                    <div key={crit.key} className={`p-2 rounded-lg border space-y-1 ${panelCls}`}>
                      <div className="text-[11px] font-bold">{crit.label}</div>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((score) => (
                          <button
                            key={score}
                            type="button"
                            disabled={submitted}
                            onClick={() => onChangeAnswer({ ...cur, [crit.key]: score })}
                            className={`flex-1 py-1 rounded text-xs font-bold border cursor-pointer ${
                              Number(cur[crit.key]) === score
                                ? 'bg-[#8B1E24] text-white border-[#8B1E24]'
                                : 'bg-slate-100 text-slate-700 border-slate-300 hover:bg-slate-200'
                            }`}
                          >
                            {score}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {(!isStrictExam || submitted) && question.sampleAnswer && (
                <div className={`p-3.5 rounded-lg border space-y-1 text-xs leading-relaxed ${
                  paperMode
                    ? 'bg-emerald-50 border-emerald-300 text-slate-900'
                    : 'bg-[#0F221C] border-emerald-500/45 text-emerald-50'
                }`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className={`font-extrabold ${paperMode ? 'text-emerald-900' : 'text-emerald-300'}`}>Câu trả lời mẫu HSKK:</span>
                    <button
                      type="button"
                      onClick={() => speakChineseWord(question.sampleAnswer, '', { zhMode: 'natural' })}
                      className="px-2.5 py-1 rounded bg-emerald-700 hover:bg-emerald-600 text-white text-[11px] font-bold cursor-pointer"
                    >
                      <Volume2 className="h-3 w-3 inline mr-1" /> Nghe Mẫu
                    </button>
                  </div>
                  <div className="text-sm font-medium" style={{ fontFamily: 'var(--font-zh)' }}>{question.sampleAnswer}</div>
                  {question.sampleVi && <div className={paperMode ? 'text-emerald-900/90' : 'text-emerald-200/90'}>{question.sampleVi}</div>}
                </div>
              )}
            </div>
          );
        })()}

        {/* Strategy & Vocabulary Strip (Practice & Review) */}
        {!isStrictExam && !isPracticeInstant && (question.examTipVi || (question.vocabHighlights && question.vocabHighlights.length > 0)) && (
          <div className={`p-3 rounded-xl border space-y-2 text-xs ${subPanelCls}`}>
            {question.examTipVi && (
              <div className="flex items-start gap-2 leading-relaxed">
                <Lightbulb className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                <span><strong>Chiến thuật CTI 3.0:</strong> {question.examTipVi}</span>
              </div>
            )}
            {Array.isArray(question.vocabHighlights) && question.vocabHighlights.length > 0 && (
              <div className="grid grid-cols-2 gap-1.5 pt-1.5 border-t border-current/10">
                {question.vocabHighlights.slice(0, 4).map((vh, i) => (
                  <button
                    key={`${vh.zh}-${i}`}
                    type="button"
                    onClick={() => speakChineseWord(vh.zh, '', { zhMode: 'natural' })}
                    className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-bold text-left cursor-pointer truncate ${
                      paperMode
                        ? 'bg-white hover:bg-slate-100 border-slate-300 text-slate-900'
                        : 'bg-slate-800/90 hover:bg-slate-700 border-slate-600 text-white'
                    }`}
                  >
                    {vh.zh}{vh.py ? ` · ${vh.py}` : ''}{vh.vi ? ` — ${vh.vi}` : ''}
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
                ['mcq', 'matching', 'true_false', 'error_spot'].includes(qType) && answer !== undefined && answer !== null
                  ? Number(answer) === Number(question.correctIndex)
                  : null
              }
              correctLabel={
                ['mcq', 'matching', 'true_false', 'error_spot'].includes(qType) && Array.isArray(question.options) && question.options[question.correctIndex]
                  ? `${typeof question.options[question.correctIndex] === 'object' ? (question.options[question.correctIndex].id || String.fromCharCode(65 + question.correctIndex)) : String.fromCharCode(65 + question.correctIndex)}`
                  : ''
              }
              paperMode={paperMode}
              lang="zh"
            />
            {Array.isArray(question.vocabHighlights) && question.vocabHighlights.length > 0 && (
              <div className="grid grid-cols-2 gap-1.5">
                {question.vocabHighlights.slice(0, 4).map((vh, i) => (
                  <button
                    key={`${vh.zh}-${i}`}
                    type="button"
                    onClick={() => speakChineseWord(vh.zh, '', { zhMode: 'natural' })}
                    className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-bold text-left cursor-pointer truncate ${
                      paperMode
                        ? 'bg-white hover:bg-slate-100 border-[#D4BC8B] text-[#1A120B]'
                        : 'bg-[#1B1726] hover:bg-[#272138] border-[#594626] text-[#F5D38A]'
                    }`}
                  >
                    <span>{vh.zh}</span>
                    {vh.py ? <span className="opacity-80 font-semibold"> ({vh.py})</span> : null}
                    {vh.vi ? <span className="opacity-85"> · {vh.vi}</span> : null}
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

export default HskCbtQuestionBody;
