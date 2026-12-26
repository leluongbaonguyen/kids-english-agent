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
import { countCjkChars } from '../constants/hskCbtBlueprints.js';

/**
 * Unified, bulletproof audio launcher — safely handles EITHER a raw string OR a question object `q`.
 * Permanently fixes the `[object Object]` HSK listening bug!
 */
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

/**
 * Automatically infer rich editorial scene artwork for HSK 1-3 & legacy picture-matching
 * questions when bespoke `question.visual` metadata isn't explicitly attached.
 */
function inferHskVisualArtwork(question, level) {
  if (question?.visual) return question.visual;
  const sec = String(question?.section || '').toLowerCase();
  const text = `${question?.audioText || ''} ${question?.promptZh || ''} ${question?.passageZh || ''}`;
  const isPictureTask =
    question?.type === 'matching' ||
    sec.includes('nhìn tranh') ||
    sec.includes('听句选图') ||
    sec.includes('看图');
  if (!isPictureTask && level > 2) return null;
  if (!isPictureTask && question?.skill !== 'listening') return null;

  let sceneKey = 'school';
  let focalEmoji = '🀄';
  let clockTime = '';
  let priceTag = '';

  if (/医院|医生|生病|发烧|感冒|药/.test(text)) { sceneKey = 'hospital'; focalEmoji = '🩺'; }
  else if (/下雨|雨伞/.test(text)) { sceneKey = 'weather_rain'; focalEmoji = '🌧️'; }
  else if (/下雪|大雪|零下/.test(text)) { sceneKey = 'weather_snow'; focalEmoji = '❄️'; }
  else if (/太阳|晴天|暖和|很热/.test(text)) { sceneKey = 'weather_sun'; focalEmoji = '☀️'; }
  else if (/高铁|火车|地铁|公交|出租车/.test(text)) { sceneKey = 'train'; focalEmoji = '🚄'; }
  else if (/机场|飞机|护照|机票/.test(text)) { sceneKey = 'airport'; focalEmoji = '✈️'; }
  else if (/饭馆|做晚饭|烤鸭|面条|吃/.test(text)) { sceneKey = 'restaurant'; focalEmoji = '🍜'; }
  else if (/咖啡|茶|牛奶|面包/.test(text)) { sceneKey = 'cafe'; focalEmoji = '🍵'; }
  else if (/西瓜|苹果|香蕉|水果|超市/.test(text)) { sceneKey = 'market'; focalEmoji = '🍉'; }
  else if (/商店|毛衣|皮鞋|衣服|裙子|打折|块钱/.test(text)) { sceneKey = 'shopping'; focalEmoji = '🛍️'; }
  else if (/图书馆|看书|作业|学校|教室/.test(text)) { sceneKey = 'library'; focalEmoji = '📚'; }
  else if (/爬山|公园|跑步|踢足球|太极/.test(text)) { sceneKey = 'park'; focalEmoji = '🌳'; }
  else if (/上班|公司|办公室|电脑/.test(text)) { sceneKey = 'office'; focalEmoji = '💼'; }

  const timeMatch = text.match(/(\d{1,2}:\d{2})/);
  if (timeMatch) clockTime = timeMatch[1];
  else if (/九点半/.test(text)) clockTime = '09:30';
  else if (/十点一刻/.test(text)) clockTime = '10:15';
  else if (/七点半/.test(text)) clockTime = '07:30';
  else if (/八点/.test(text)) clockTime = '08:00';

  const priceMatch = text.match(/(\d+)\s*(?:块|元)/);
  if (priceMatch) priceTag = `${priceMatch[1]} 元`;

  if (!isPictureTask && !clockTime && !priceTag) return null;

  return {
    type: 'scene',
    sceneKey,
    focalEmoji,
    clockTime,
    priceTag,
    badge: `HSK ${level === 7 ? '7–9' : level} · Minh Họa Ngữ Cảnh`,
    caption: question.section || 'Tình huống thực tế HSK 3.0',
    subCaption: 'Quan sát bối cảnh trực quan kết hợp nghe / đọc từ khóa chính',
    elements: (question.options || []).slice(0, 4).map((o, idx) => `${o.emoji || String.fromCharCode(65 + idx)} ${String(o.text || '').slice(0, 20)}`)
  };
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
  onHidePassageNow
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
    (question.skill === 'listening' || question.audioText || qType === 'speaking');

  const resolvedVisual = inferHskVisualArtwork(question, level);

  const textSizeCls =
    fontScale === 'lg'
      ? 'text-xl sm:text-2xl leading-relaxed'
      : fontScale === 'sm'
      ? 'text-sm sm:text-base leading-relaxed'
      : 'text-base sm:text-lg leading-relaxed';

  const [showWritingSample, setShowWritingSample] = useState(false);

  // Pro Universal Speech Capture state for HSKK Speaking
  const [recording, setRecording] = useState(false);
  const [scoringSpeech, setScoringSpeech] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [micSpectrum, setMicSpectrum] = useState(() => new Array(12).fill(0));
  const [micInterim, setMicInterim] = useState('');
  const [recError, setRecError] = useState('');
  const [timerSec, setTimerSec] = useState(0);
  const [timerPhase, setTimerPhase] = useState('idle'); // 'idle' | 'prep' | 'speak'
  const [micDevices, setMicDevices] = useState([]);
  const [selectedMicId, setSelectedMicId] = useState(() => getPreferredMicDeviceId());
  const [rawMicMode, setRawMicModeState] = useState(() => getRawMicMode());
  const [scanningMic, setScanningMic] = useState(false);
  const [scanMsg, setScanMsg] = useState('');
  const captureHandleRef = useRef(null);

  // AI grading state (optional on-demand click, lazy imports globalAiEngine)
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

  // Load mic devices when on a Speaking question
  useEffect(() => {
    if (qType !== 'speaking') return undefined;
    let alive = true;
    listAudioInputDevices().then((list) => {
      if (alive) setMicDevices(list);
    });
    return () => { alive = false; };
  }, [qType]);

  // Countdown for speaking prep / speak phases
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
        onLevel: (lvl) => setMicLevel(lvl),
        onSpectrum: (bins) => setMicSpectrum(bins),
        onInterim: (txt) => setMicInterim(txt),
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
    setScanMsg('Đang quét tất cả Micro trên máy (hãy nói "Nǐ hǎo" 2 giây)...');
    setRecError('');
    try {
      const res = await scanAndSelectWorkingMic({
        onProgress: (p) => setScanMsg(`Đang kiểm tra: ${p.label || 'Micro'} (${p.index}/${p.total})...`)
      });
      const updated = await listAudioInputDevices();
      setMicDevices(updated);
      if (res?.ok && res.selectedDeviceId) {
        setSelectedMicId(res.selectedDeviceId);
        setScanMsg(`✅ Đã chọn Micro hoạt động tốt nhất: ${res.selectedLabel || 'Headset'}`);
      } else {
        setScanMsg(res?.messageVi || '⚠️ Chưa thấy Micro phát tín hiệu — kiểm tra xem Windows có đang tắt tiếng Micro không.');
      }
    } catch {
      setScanMsg('⚠️ Không thể quét Micro lúc này.');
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
        'Hãy nhận xét ngắn gọn bằng tiếng Việt theo 3 ý: (1) Điểm mạnh, (2) Lỗi dùng từ/ngữ pháp cần sửa kèm câu sửa chuẩn, (3) Chấm tham khảo thang 0–100%.'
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
        aiFeedback: 'Chế độ AI trực tuyến tạm chưa sẵn sàng; hãy đối chiếu trực tiếp với bài mẫu & từ khóa bắt buộc bên dưới.'
      });
    } finally {
      setAiBusy(false);
    }
  };

  // Word-order token availability helper (matches duplicates safely!)
  const chosenTokens = qType === 'word_order' && Array.isArray(answer) ? answer : [];
  const usedTokenIndices = new Set();
  if (qType === 'word_order' && Array.isArray(question.tokens)) {
    for (const tok of chosenTokens) {
      const freeIdx = question.tokens.findIndex((t, idx) => t === tok && !usedTokenIndices.has(idx));
      if (freeIdx >= 0) usedTokenIndices.add(freeIdx);
    }
  }

  // Passage visibility (HSK 6 memory summary hides passage after countdown expires during exam mode)
  const hasPassage = Boolean(question.passageZh);
  const hidePassageNow = hasPassage && Boolean(question.memoryReadSec) && memoryHidden && !submitted;
  const hasLeftPane = hasPassage || Boolean(resolvedVisual && (level >= 4 || resolvedVisual.type === 'line_chart' || resolvedVisual.type === 'bar_chart'));

  return (
    <div className={hasLeftPane ? 'grid grid-cols-1 lg:grid-cols-2 gap-4 items-start' : 'space-y-4'}>
      {/* LEFT PANE: READING PASSAGE &/OR OFFICIAL VISUAL CHART (Split-screen CBT!) */}
      {hasLeftPane && (
        <div className="space-y-3 lg:sticky lg:top-20">
          {resolvedVisual && (
            <ExamVisualArtwork visual={resolvedVisual} />
          )}

          {hasPassage && (
            <div className="rounded-2xl border border-emerald-400/30 bg-slate-950/95 p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
                <span className="text-xs font-black uppercase text-emerald-300">
                  📄 Văn Bản Đọc Hiểu CTI 3.0
                </span>
                {question.memoryReadSec && !submitted && (
                  <div className="flex items-center gap-2">
                    {!memoryHidden ? (
                      <>
                        <span className="px-2.5 py-0.5 rounded-lg bg-amber-500/20 text-amber-200 border border-amber-400/40 text-xs font-mono-code font-black flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          Đọc ghi nhớ: {Math.floor((memorySecondsLeft || 0) / 60)}:{String((memorySecondsLeft || 0) % 60).padStart(2, '0')}
                        </span>
                        <button
                          type="button"
                          onClick={onHidePassageNow}
                          className="px-2.5 py-1 rounded-lg bg-rose-500/25 hover:bg-rose-500 text-rose-100 text-[11px] font-black cursor-pointer"
                        >
                          Ẩn đề để viết tóm tắt →
                        </button>
                      </>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-lg bg-rose-500/20 text-rose-200 border border-rose-400/40 text-xs font-black">
                        🙈 Đã ẩn bài gốc (chuẩn thi HSK 6)
                      </span>
                    )}
                  </div>
                )}
              </div>

              {hidePassageNow ? (
                <div className="py-10 text-center space-y-2">
                  <div className="text-4xl">✍️</div>
                  <div className="text-sm font-black text-white">Đã hết thời gian đọc ghi nhớ văn bản HSK 6</div>
                  <p className="text-xs text-slate-400">
                    Hãy tự viết lại bài tóm tắt (~120–160 chữ Hán) bằng ngôn ngữ của bạn ở khung bên phải.
                    {examMode === 'practice' && ' (Ở chế độ Luyện Tập bạn có thể nộp bài để đối chiếu lại văn bản gốc.)'}
                  </p>
                </div>
              ) : (
                <>
                  <div className={`text-slate-100 font-semibold whitespace-pre-line ${textSizeCls}`}>
                    {question.passageZh}
                  </div>
                  {showPinyinHint && question.passagePinyin && (
                    <div className="pt-2 border-t border-white/10 text-xs text-cyan-300/90 leading-relaxed">
                      💡 {question.passagePinyin}
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      )}

      {/* RIGHT PANE (OR SINGLE PANE): VISUAL + STUDIO AUDIO + PROMPT + INTERACTIVE INPUT */}
      <div className="space-y-4 min-w-0">
        {/* Visual Illustration for HSK 1–3 Picture Matching / Listening Scenes */}
        {!hasLeftPane && resolvedVisual && (
          <ExamVisualArtwork visual={resolvedVisual} />
        )}

        {/* Pro Studio CBT Audio Player Deck (multi-voice, chime, progress, 1-click Auto-Heal) */}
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
          />
        )}

        {/* Question Prompt */}
        <div className="p-4 sm:p-5 rounded-2xl bg-slate-950/90 border border-white/10 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-black text-amber-300">
            <span>Câu {qIdx + 1} · {question.section}</span>
            {!isStrictExam && question.promptZh && /[\u4E00-\u9FFF]/.test(question.promptZh) && (
              <button
                type="button"
                onClick={() => playQuestionAudio(question.promptZh, false)}
                className="px-2 py-0.5 rounded-lg bg-sky-500/15 hover:bg-sky-400 hover:text-slate-950 text-sky-200 border border-sky-400/35 text-[10.5px] font-black cursor-pointer inline-flex items-center gap-1 transition"
                title="Đọc câu hỏi bằng giọng chuẩn Bắc Kinh"
              >
                <Volume2 className="h-3 w-3" />
                <span>Đọc câu hỏi</span>
              </button>
            )}
          </div>
          <div className={`font-black text-white whitespace-pre-line ${textSizeCls}`}>
            {question.promptZh}
          </div>
          {showPinyinHint && question.promptPinyin && (
            <div className="pt-1.5 border-t border-white/10 text-xs sm:text-sm text-cyan-300 font-medium leading-relaxed">
              {question.promptPinyin}
            </div>
          )}
        </div>

        {/* 1. MCQ / MATCHING / TRUE_FALSE / ERROR_SPOT */}
        {(qType === 'mcq' || qType === 'matching' || qType === 'true_false' || qType === 'error_spot') && (
          <div
            data-even-grid="true"
            className={`grid grid-cols-1 ${qType === 'error_spot' || (qType === 'mcq' && (question.options?.[0]?.text?.length || 0) > 36) ? '' : 'sm:grid-cols-2'} gap-2.5`}
          >
            {(question.options || []).map((opt, oIdx) => {
              const isSelected = answer === oIdx;
              const isCorrect = oIdx === question.correctIndex;
              let cls = 'border-slate-800 bg-slate-950/85 hover:border-amber-400/60 text-white';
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
                    {opt.emoji || String.fromCharCode(65 + oIdx)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm sm:text-base font-bold leading-snug">{opt.text}</div>
                    {(showPinyinHint || submitted || (examMode === 'practice' && answer !== undefined)) && (opt.pinyin || opt.vi) && (
                      <div className="text-[11px] text-cyan-300/90 mt-0.5 leading-snug">
                        {opt.pinyin ? `${opt.pinyin}` : ''}{opt.pinyin && opt.vi ? ' · ' : ''}{opt.vi || ''}
                      </div>
                    )}
                  </div>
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

        {/* 2. WORD ORDER (连词成句) */}
        {qType === 'word_order' && (
          <div className="space-y-3 p-4 rounded-2xl border border-amber-400/30 bg-slate-950/90">
            <div className="flex items-center justify-between gap-2 text-xs font-black text-amber-200">
              <span>🧩 Bấm các thẻ từ theo đúng trật tự câu hoàn chỉnh:</span>
              {!submitted && chosenTokens.length > 0 && (
                <button
                  type="button"
                  onClick={() => onChangeAnswer([])}
                  className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-black cursor-pointer flex items-center gap-1"
                >
                  <RotateCcw className="h-3 w-3" /> Xóa xếp lại
                </button>
              )}
            </div>

            <div className="min-h-[54px] p-2.5 rounded-xl border border-dashed border-cyan-400/45 bg-slate-900/90 flex flex-wrap items-center gap-2">
              {chosenTokens.length === 0 ? (
                <span className="text-xs text-slate-500">Bấm lần lượt vào các thẻ từ bên dưới...</span>
              ) : (
                chosenTokens.map((tok, pos) => (
                  <button
                    key={`${tok}-${pos}`}
                    type="button"
                    disabled={submitted}
                    onClick={() => onChangeAnswer(chosenTokens.filter((_, i) => i !== pos))}
                    className="px-3 py-1.5 rounded-xl bg-cyan-500/25 border border-cyan-400 text-white text-sm sm:text-base font-black cursor-pointer hover:bg-rose-500/30 hover:border-rose-400 disabled:cursor-default"
                    title="Bấm để bỏ thẻ này"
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
                    className={`px-3.5 py-2 rounded-xl border text-sm sm:text-base font-black transition ${
                      used
                        ? 'bg-slate-900 text-slate-600 border-slate-800 cursor-not-allowed'
                        : 'bg-slate-800 hover:bg-amber-500 text-white hover:text-slate-950 border-slate-600 cursor-pointer shadow'
                    }`}
                  >
                    {tok}
                  </button>
                );
              })}
            </div>

            {submitted && (
              <div className="pt-2 border-t border-white/10 text-xs text-emerald-300 font-bold flex items-center justify-between gap-2 flex-wrap">
                <span>✅ Đáp án chuẩn: <span className="text-white text-sm">{question.correctAnswer}</span></span>
                <button
                  type="button"
                  onClick={() => speakChineseWord(question.correctAnswer, '', { zhMode: 'natural' })}
                  className="px-2.5 py-1 rounded-lg bg-sky-500/20 text-sky-200 border border-sky-400/35 text-[11px] font-black cursor-pointer"
                >
                  <Volume2 className="h-3 w-3 inline mr-1" /> Nghe câu chuẩn
                </button>
              </div>
            )}
          </div>
        )}

        {/* 3. SENTENCE ORDER A-B-C (排列顺序 · HSK 4 & 7–9) */}
        {qType === 'sentence_order' && (() => {
          const picked = Array.isArray(answer) ? answer : [];
          return (
            <div className="space-y-2.5 p-4 rounded-2xl border border-cyan-400/30 bg-slate-950/90">
              <div className="flex items-center justify-between gap-2 text-xs font-black text-cyan-200">
                <span>
                  🔢 Thứ tự đã chọn:{' '}
                  <span className="font-mono-code text-amber-300 text-sm">
                    {picked.length ? picked.join(' → ') : 'Chưa chọn (bấm lần lượt 3 câu)'}
                  </span>
                </span>
                {!submitted && picked.length > 0 && (
                  <button
                    type="button"
                    onClick={() => onChangeAnswer([])}
                    className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-black cursor-pointer"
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
                        if (rank >= 0) {
                          onChangeAnswer(picked.filter((id) => id !== sent.id));
                        } else if (picked.length < 3) {
                          onChangeAnswer([...picked, sent.id]);
                        }
                      }}
                      className={`w-full p-3.5 rounded-2xl border-2 text-left flex items-start gap-3 cursor-pointer transition-colors ${
                        rank >= 0
                          ? 'bg-cyan-950/50 border-cyan-400 text-white'
                          : 'bg-slate-900/90 border-slate-800 hover:border-amber-400/60 text-slate-100'
                      }`}
                    >
                      <span className={`w-8 h-8 rounded-xl flex items-center justify-center font-black text-sm shrink-0 border ${
                        rank >= 0 ? 'bg-cyan-400 text-slate-950 border-white' : 'bg-slate-950 text-amber-300 border-slate-700'
                      }`}>
                        {rank >= 0 ? `${rank + 1}·${sent.id}` : sent.id}
                      </span>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="text-sm sm:text-base font-bold leading-relaxed">{sent.zh}</div>
                        {showPinyinHint && sent.py && (
                          <div className="text-xs text-cyan-300/90 font-mono-code">{sent.py}</div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <div className="pt-2 border-t border-white/10 text-xs text-emerald-300 font-bold">
                  ✅ Thứ tự đúng: <span className="font-mono-code text-white text-sm">{question.correctOrder}</span>
                </div>
              )}
            </div>
          );
        })()}

        {/* 4. FILL INPUT (Gõ chữ Hán theo Pinyin / Tự luận ngắn HSK 7–9) */}
        {qType === 'fill_input' && (
          <div className="p-4 rounded-2xl border border-amber-400/30 bg-slate-950/90 space-y-2.5">
            {question.hintVi && (
              <div className="text-xs font-bold text-amber-200">💡 {question.hintVi}</div>
            )}
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                disabled={submitted}
                value={typeof answer === 'string' ? answer : ''}
                onChange={(e) => onChangeAnswer(e.target.value)}
                placeholder="Gõ trực tiếp chữ Hán bằng bộ gõ Pinyin (VD: 学校)..."
                className="flex-1 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 focus:border-amber-400 focus:outline-none text-base font-black text-white placeholder-slate-500"
              />
              {submitted && (
                <div className="px-3.5 py-2 rounded-xl bg-emerald-950/60 border border-emerald-400/50 text-xs font-black text-emerald-200 flex items-center gap-2">
                  <span>Đáp án: <span className="text-white text-base ml-1">{question.correctAnswer}</span></span>
                  <button
                    type="button"
                    onClick={() => speakChineseWord(question.correctAnswer, '', { zhMode: 'natural' })}
                    className="p-1 rounded-lg bg-sky-500/20 text-sky-200 cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 5. WRITING & TRANSLATION (HSK 4/5/6/7–9) */}
        {(qType === 'writing' || qType === 'translation') && (() => {
          const curText = String(answer?.text ?? answer ?? '');
          const isViTarget = question.targetLang === 'vi';
          const count = isViTarget
            ? (curText.trim() ? curText.trim().split(/\s+/).length : 0)
            : countCjkChars(curText);
          const minChars = Number(question.minChars) || 12;
          const reqWords = Array.isArray(question.requiredWords) ? question.requiredWords : [];

          return (
            <div className="p-4 rounded-2xl border border-fuchsia-400/30 bg-slate-950/95 space-y-3">
              {reqWords.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-black text-fuchsia-200">Từ khóa cần dùng:</span>
                  {reqWords.map((rw) => {
                    const hit = curText.toLowerCase().includes(rw.toLowerCase());
                    return (
                      <button
                        key={rw}
                        type="button"
                        onClick={() => /[\u4E00-\u9FFF]/.test(rw) && speakChineseWord(rw, '', { zhMode: 'natural' })}
                        className={`px-2 py-0.5 rounded-lg text-xs font-black border cursor-pointer ${
                          hit
                            ? 'bg-emerald-500/25 text-emerald-200 border-emerald-400/50'
                            : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-amber-400'
                        }`}
                      >
                        {hit ? '✓ ' : ''}{rw}
                      </button>
                    );
                  })}
                </div>
              )}

              <textarea
                rows={minChars >= 100 ? 7 : 4}
                disabled={submitted}
                value={curText}
                onChange={(e) => {
                  const prev = typeof answer === 'object' && answer !== null ? answer : {};
                  onChangeAnswer({ ...prev, text: e.target.value });
                }}
                placeholder={isViTarget ? 'Nhập bản dịch tiếng Việt tự nhiên, chuẩn xác...' : 'Nhập câu / đoạn văn tiếng Trung hoàn chỉnh...'}
                className="w-full p-3.5 rounded-xl bg-slate-900 border border-slate-700 focus:border-fuchsia-400 focus:outline-none text-sm sm:text-base text-white placeholder-slate-500 leading-relaxed"
              />

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className={`font-bold font-mono-code ${count >= minChars ? 'text-emerald-300' : 'text-amber-300'}`}>
                  Độ dài: {count} / tối thiểu {minChars} {isViTarget ? 'từ' : 'chữ Hán'}
                </span>

                <div className="flex items-center gap-2 flex-wrap">
                  {(!isStrictExam || submitted) && question.sampleAnswer && (
                    <button
                      type="button"
                      onClick={() => setShowWritingSample((v) => !v)}
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-200 text-xs font-black cursor-pointer"
                    >
                      {showWritingSample ? 'Ẩn bài mẫu' : '📖 Xem bài mẫu tham khảo'}
                    </button>
                  )}

                  {curText.trim().length >= 4 && (!isStrictExam || submitted) && (
                    <button
                      type="button"
                      disabled={aiBusy}
                      onClick={askAiFeedback}
                      className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500 hover:brightness-110 text-white text-xs font-black flex items-center gap-1 cursor-pointer disabled:opacity-50"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>{aiBusy ? 'AI đang chấm...' : 'AI Chấm & Góp Ý'}</span>
                    </button>
                  )}
                </div>
              </div>

              {answer?.aiFeedback && (
                <div className="p-3 rounded-xl bg-fuchsia-950/35 border border-fuchsia-400/40 text-xs text-fuchsia-100 whitespace-pre-line leading-relaxed space-y-1">
                  <div className="font-black text-fuchsia-300">🤖 Nhận xét {answer.aiProvider || 'AI'}:</div>
                  <div>{answer.aiFeedback}</div>
                </div>
              )}

              {(showWritingSample || submitted) && question.sampleAnswer && (
                <div className="p-3.5 rounded-xl bg-emerald-950/35 border border-emerald-400/40 space-y-1.5 text-xs leading-relaxed">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-black text-emerald-300">✨ Bài mẫu chuẩn tham khảo:</span>
                    {!isViTarget && (
                      <button
                        type="button"
                        onClick={() => speakChineseWord(question.sampleAnswer, '', { zhMode: 'natural' })}
                        className="px-2 py-0.5 rounded-lg bg-emerald-500/20 text-emerald-200 border border-emerald-400/35 text-[10.5px] font-black cursor-pointer"
                      >
                        <Volume2 className="h-3 w-3 inline mr-1" /> Nghe bài mẫu
                      </button>
                    )}
                  </div>
                  <div className="text-white text-sm font-semibold whitespace-pre-line">{question.sampleAnswer}</div>
                  {question.sampleVi && question.targetLang !== 'vi' && (
                    <div className="text-emerald-200/90 pt-1 border-t border-white/10">🇻🇳 {question.sampleVi}</div>
                  )}
                </div>
              )}
            </div>
          );
        })()}

        {/* 6. SPEAKING (HSKK / Speaking HSK 3–9 powered by Universal Speech Capture + Whisper 5-Axis Scoring!) */}
        {qType === 'speaking' && (() => {
          const cur = answer && typeof answer === 'object' ? answer : {};
          return (
            <div className="p-4 rounded-2xl border border-rose-400/40 bg-slate-950/95 space-y-3">
              {/* Mic Device Selector & 1-Click Auto-Scan Strip */}
              <div className="flex flex-wrap items-center gap-2 pb-2 border-b border-white/10 text-[11px]">
                <select
                  value={selectedMicId || 'auto'}
                  onChange={(e) => {
                    const next = setPreferredMicDeviceId(e.target.value);
                    setSelectedMicId(next);
                  }}
                  className="flex-1 min-w-[180px] px-2.5 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold text-white cursor-pointer"
                  aria-label="Chọn Micro thu âm HSKK"
                >
                  <option value="auto">🎙️ Tự chọn Micro phần cứng tốt nhất (Khuyên dùng)</option>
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
                  title="Tắt bộ lọc ồn trình duyệt khi dùng tai nghe Bluetooth hoặc Micro nhỏ"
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
                      <span>{scoringSpeech ? '⏳ AI Whisper đang chấm 5 trục...' : `Bấm Ghi Âm & Chấm AI (${question.speakSec || 45}s)`}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={stopSpeakingRecording}
                      className="px-4 py-2.5 rounded-xl bg-amber-400 text-slate-950 text-xs font-black flex items-center gap-1.5 cursor-pointer shadow"
                    >
                      <Square className="h-3.5 w-3.5 fill-current" />
                      <span>Dừng &amp; Chấm Điểm ({timerSec}s)</span>
                    </button>
                  )}

                  {!recording && !submitted && (
                    <button
                      type="button"
                      onClick={() => {
                        setTimerPhase('prep');
                        setTimerSec(question.prepSec || 30);
                      }}
                      className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-200 text-xs font-black cursor-pointer"
                    >
                      ⏳ Đếm giờ chuẩn bị ({question.prepSec || 30}s)
                    </button>
                  )}
                </div>

                {timerPhase === 'prep' && timerSec > 0 && (
                  <span className="px-2.5 py-1 rounded-lg bg-cyan-500/20 text-cyan-200 border border-cyan-400/40 text-xs font-mono-code font-black">
                    Đang chuẩn bị: {timerSec}s
                  </span>
                )}
              </div>

              {/* Live 12-Band Spectrum while Recording */}
              {recording && (
                <div className="p-3 rounded-xl bg-rose-950/35 border border-rose-400/45 space-y-2">
                  <div className="flex items-center justify-between text-xs font-black text-rose-200">
                    <span>🎙️ Đang thu âm tiếng Trung (DSP Auto-Gain + Whisper v3)...</span>
                    <span className="font-mono-code text-amber-300">{Math.round(micLevel * 100)}%</span>
                  </div>
                  <div className="flex items-end gap-1 h-8">
                    {micSpectrum.map((v, i) => (
                      <div
                        key={i}
                        className="flex-1 rounded-t bg-gradient-to-t from-rose-500 to-amber-300 transition-all duration-75"
                        style={{ height: `${Math.max(12, Math.min(100, Math.round((Number(v) || 0) * 100)))}%` }}
                      />
                    ))}
                  </div>
                  {micInterim && (
                    <div className="text-xs text-cyan-200 font-bold">📝 Nhận diện trực tiếp: {micInterim}</div>
                  )}
                </div>
              )}

              {recError && (
                <div className="p-2.5 rounded-xl bg-amber-950/40 border border-amber-400/40 text-xs text-amber-200">
                  ⚠️ {recError}
                </div>
              )}

              {/* AI 5-Axis Whisper Pronunciation Report Card */}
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

              {cur.audioUrl && !cur.speechReport && (
                <div className="p-2.5 rounded-xl bg-slate-900 border border-white/10 space-y-1">
                  <div className="text-[11px] font-black text-emerald-300">🔊 Bản thu âm của bạn:</div>
                  <audio controls src={cur.audioUrl} className="w-full h-9" />
                </div>
              )}

              {/* 3-Criteria HSKK Rubric (Auto-filled by AI, manually fine-tunable) */}
              <div className="p-3 rounded-xl bg-slate-900/90 border border-white/10 space-y-2">
                <div className="text-xs font-black text-rose-200">
                  📊 Bảng Điểm Chuẩn HSKK (1–5 điểm/tiêu chí — Tự động điền sau khi AI chấm):
                </div>
                <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {[
                    { key: 'pronunciation', label: 'Phát âm & Thanh điệu' },
                    { key: 'fluency', label: 'Độ trôi chảy' },
                    { key: 'content', label: 'Đủ ý & Ngữ pháp' }
                  ].map((crit) => (
                    <div key={crit.key} className="p-2 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                      <div className="text-[11px] font-bold text-slate-300">{crit.label}</div>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((score) => (
                          <button
                            key={score}
                            type="button"
                            disabled={submitted}
                            onClick={() => onChangeAnswer({ ...cur, [crit.key]: score })}
                            className={`flex-1 py-1 rounded-lg text-xs font-black border cursor-pointer ${
                              Number(cur[crit.key]) === score
                                ? 'bg-rose-500 text-white border-rose-300'
                                : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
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
                <div className="p-3.5 rounded-xl bg-emerald-950/35 border border-emerald-400/40 space-y-1 text-xs leading-relaxed">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-black text-emerald-300">🎙️ Câu trả lời mẫu chuẩn HSKK:</span>
                    <button
                      type="button"
                      onClick={() => speakChineseWord(question.sampleAnswer, '', { zhMode: 'natural' })}
                      className="px-2.5 py-1 rounded-lg bg-rose-500/20 text-rose-200 text-[11px] font-black cursor-pointer"
                    >
                      <Volume2 className="h-3 w-3 inline mr-1" /> Nghe Mẫu
                    </button>
                  </div>
                  <div className="text-white text-sm font-semibold">{question.sampleAnswer}</div>
                  {question.sampleVi && <div className="text-emerald-200/90">🇻🇳 {question.sampleVi}</div>}
                </div>
              )}
            </div>
          );
        })()}

        {/* CTI Exam-Hall Strategy Tip & Clickable Vocabulary Chips (Practice & Review) */}
        {!isStrictExam && (question.examTipVi || (question.vocabHighlights && question.vocabHighlights.length > 0)) && (
          <div className="p-3 rounded-2xl bg-indigo-950/30 border border-indigo-400/30 space-y-2 text-xs">
            {question.examTipVi && (
              <div className="flex items-start gap-2 text-indigo-100 leading-relaxed">
                <Lightbulb className="h-4 w-4 text-amber-300 shrink-0 mt-0.5" />
                <span><strong className="text-amber-300">Chiến thuật CTI 3.0:</strong> {question.examTipVi}</span>
              </div>
            )}
            {Array.isArray(question.vocabHighlights) && question.vocabHighlights.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-white/10">
                <span className="text-[10.5px] font-black text-cyan-300 inline-flex items-center gap-1">
                  <BookOpen className="h-3 w-3" /> Từ khóa (bấm để nghe):
                </span>
                {question.vocabHighlights.map((vh, i) => (
                  <button
                    key={`${vh.zh}-${i}`}
                    type="button"
                    onClick={() => speakChineseWord(vh.zh, '', { zhMode: 'natural' })}
                    className="px-2 py-0.5 rounded-lg bg-slate-900 hover:bg-cyan-500/25 border border-cyan-400/35 text-[11px] font-bold text-white cursor-pointer transition"
                    title="Bấm nghe phát âm chuẩn Bắc Kinh"
                  >
                    🔊 {vh.zh}{vh.py ? ` (${vh.py})` : ''}{vh.vi ? ` · ${vh.vi}` : ''}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Instant Explanation (in practice mode once answered, or after submit) */}
        {isPracticeInstant && (
          <div className="p-3.5 rounded-2xl bg-amber-950/35 border border-amber-400/40 text-xs sm:text-sm text-amber-100 leading-relaxed space-y-1">
            <div className="font-black text-amber-300">💡 Giải Thích Chi Tiết:</div>
            <div>{question.explanation}</div>
          </div>
        )}
      </div>
    </div>
  );
});

export default HskCbtQuestionBody;
