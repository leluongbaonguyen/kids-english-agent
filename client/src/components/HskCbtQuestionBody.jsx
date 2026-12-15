import { useState, useEffect, useRef, memo } from 'react';
import {
  Volume2,
  Mic,
  Square,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Sparkles,
  Eye,
  EyeOff,
  Clock
} from 'lucide-react';
import { speakChineseWord, speakChineseDialogue } from '../services/nativeSpeechEngine.js';
import { countCjkChars } from '../constants/hskCbtBlueprints.js';

/**
 * Parse multi-turn Chinese audio scripts ("男：...\n女：...\n问：...") into speaker turns
 * so listening dialogues use alternating Beijing/Taiwan male & female voices.
 */
function parseAudioDialogueTurns(rawText = '') {
  const clean = String(rawText || '').replace(/[★＿_]+/g, ' ').trim();
  if (!clean) return [];
  const lines = clean.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const turns = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const m = line.match(/^([^：:]{1,8})[：:](.+)$/);
    if (m) {
      const sp = m[1].trim();
      const zh = m[2].trim();
      const isMale = /男|专家|先生|老师|教授|陈|林|张|王/.test(sp) && !/女|主持|小美|小敏|小芳|小雪|小丽/.test(sp);
      const isHost = /问|主持|旁白/.test(sp);
      turns.push({
        zh: isHost && sp === '问' ? `请问，${zh}` : zh,
        gender: isHost ? 'female' : (isMale ? 'male' : 'female')
      });
    } else {
      turns.push({ zh: line, gender: i % 2 === 0 ? 'female' : 'male' });
    }
  }
  return turns;
}

export function playQuestionAudio(text = '', slow = false) {
  const clean = String(text || '').replace(/[★＿_]+/g, ' ').trim();
  if (!clean) return;
  if (clean.includes('\n') || /[男女问][：:]/.test(clean)) {
    const turns = parseAudioDialogueTurns(clean);
    if (turns.length > 1) {
      speakChineseDialogue(turns, slow ? { slow: true, zhRate: 0.72 } : { zhMode: 'natural' });
      return;
    }
  }
  speakChineseWord(clean, '', slow ? { slow: true } : { zhMode: 'natural' });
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
  const isPracticeInstant = submitted || (examMode === 'practice' && answer !== undefined && answer !== null && answer !== '' && !(Array.isArray(answer) && answer.length === 0));
  const audioSource = question.audioText || (question.skill === 'listening' ? question.promptZh : '');
  const canReplayAudio = !isStrictExam || audioPlayCount < maxAudioPlays;

  const textSizeCls =
    fontScale === 'lg'
      ? 'text-xl sm:text-2xl leading-relaxed'
      : fontScale === 'sm'
        ? 'text-sm sm:text-base leading-relaxed'
        : 'text-base sm:text-lg leading-relaxed';

  // Local transcript toggle for practice / post-submit review
  const [showTranscript, setShowTranscript] = useState(false);
  const [showWritingSample, setShowWritingSample] = useState(false);

  // Mic recording state for `speaking`
  const [recording, setRecording] = useState(false);
  const [recError, setRecError] = useState('');
  const [timerSec, setTimerSec] = useState(0);
  const [timerPhase, setTimerPhase] = useState('idle'); // 'idle' | 'prep' | 'speak'
  const mediaRecRef = useRef(null);
  const chunksRef = useRef([]);

  // AI grading state (optional on-demand click, lazy imports globalAiEngine)
  const [aiBusy, setAiBusy] = useState(false);

  useEffect(() => {
    setShowTranscript(false);
    setShowWritingSample(false);
    setRecError('');
    setTimerPhase('idle');
    setTimerSec(0);
    if (mediaRecRef.current && mediaRecRef.current.state === 'recording') {
      try { mediaRecRef.current.stop(); } catch {}
    }
    setRecording(false);
  }, [qIdx, question.id]);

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
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setRecError('Trình duyệt hiện tại không hỗ trợ ghi âm trực tiếp; bạn hãy nói to và tự chấm 3 tiêu chí bên dưới.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunksRef.current = [];
      mr.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      mr.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: mr.mimeType || 'audio/webm' });
        const url = URL.createObjectURL(blob);
        const prev = answer && typeof answer === 'object' ? answer : {};
        if (prev.audioUrl) {
          try { URL.revokeObjectURL(prev.audioUrl); } catch {}
        }
        onChangeAnswer({
          ...prev,
          recorded: true,
          audioUrl: url,
          pronunciation: prev.pronunciation || 4,
          fluency: prev.fluency || 4,
          content: prev.content || 4
        });
      };
      mediaRecRef.current = mr;
      mr.start();
      setRecording(true);
      setTimerPhase('speak');
      setTimerSec(question.speakSec || 60);
    } catch {
      setRecError('Chưa cấp quyền Micro — hãy nói to câu trả lời rồi tự đánh giá theo 3 tiêu chí & bài mẫu.');
    }
  };

  const stopSpeakingRecording = () => {
    if (mediaRecRef.current && mediaRecRef.current.state === 'recording') {
      try { mediaRecRef.current.stop(); } catch {}
    }
    setRecording(false);
    setTimerPhase('idle');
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

  const handlePlayAudio = (slow = false) => {
    if (!audioSource) return;
    if (isStrictExam && audioPlayCount >= maxAudioPlays) return;
    onRecordAudioPlay?.();
    playQuestionAudio(audioSource, slow);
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

  return (
    <div className={hasPassage ? 'grid grid-cols-1 lg:grid-cols-2 gap-4 items-start' : 'space-y-4'}>
      {/* LEFT PANE: READING PASSAGE (Split-screen CBT when passageZh exists!) */}
      {hasPassage && (
        <div className="rounded-2xl border border-emerald-400/30 bg-slate-950/95 p-4 sm:p-5 space-y-3 lg:sticky lg:top-20">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
            <span className="text-xs font-black uppercase text-emerald-300">
              📄 Văn Bản Đọc Hiểu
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

      {/* RIGHT PANE (OR SINGLE PANE): AUDIO + PROMPT + INTERACTIVE INPUT */}
      <div className="space-y-4 min-w-0">
        {/* Audio Player Bar (for listening OR repeat speaking) */}
        {audioSource && (
          <div className="p-3.5 rounded-2xl border border-sky-400/35 bg-sky-950/25 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  disabled={!canReplayAudio}
                  onClick={() => handlePlayAudio(false)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 transition ${
                    canReplayAudio
                      ? 'bg-gradient-to-r from-sky-500 to-cyan-500 hover:brightness-110 text-slate-950 cursor-pointer shadow'
                      : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <Volume2 className="h-4 w-4" />
                  <span>{audioPlayCount > 0 ? 'Nghe Lại Audio' : 'Phát Audio Đề Thi'}</span>
                </button>

                {(!isStrictExam || level <= 2) && (
                  <button
                    type="button"
                    disabled={!canReplayAudio}
                    onClick={() => handlePlayAudio(true)}
                    className="px-2.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 text-amber-200 border border-amber-400/40 text-xs font-black cursor-pointer disabled:opacity-40"
                    title="Nghe chậm rõ âm"
                  >
                    🐢 Chậm
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 text-[11px] font-bold">
                {isStrictExam && question.skill === 'listening' ? (
                  <span className={`px-2.5 py-1 rounded-lg border font-mono-code ${
                    canReplayAudio ? 'bg-slate-900 text-cyan-200 border-cyan-500/35' : 'bg-rose-950/60 text-rose-300 border-rose-500/45'
                  }`}>
                    Lượt nghe: {audioPlayCount}/{maxAudioPlays}
                  </span>
                ) : (
                  <span className="text-sky-300">🎧 Nghe tự do (Luyện tập)</span>
                )}

                {(!isStrictExam || submitted) && question.transcriptZh && (
                  <button
                    type="button"
                    onClick={() => setShowTranscript((v) => !v)}
                    className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 text-[11px] font-black flex items-center gap-1 cursor-pointer hover:border-sky-400"
                  >
                    {showTranscript ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                    <span>{showTranscript ? 'Ẩn lời thoại' : 'Xem lời thoại'}</span>
                  </button>
                )}
              </div>
            </div>

            {showTranscript && (!isStrictExam || submitted) && question.transcriptZh && (
              <div className="p-3 rounded-xl bg-slate-950/90 border border-white/10 text-xs sm:text-sm text-cyan-100 whitespace-pre-line leading-relaxed">
                📝 <strong>Lời thoại audio:</strong> {question.transcriptZh}
              </div>
            )}
          </div>
        )}

        {/* Question Prompt */}
        <div className="p-4 sm:p-5 rounded-2xl bg-slate-950/90 border border-white/10 space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs font-black text-amber-300">
            <span>Câu {qIdx + 1} · {question.section}</span>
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
          <div className={`grid grid-cols-1 ${qType === 'error_spot' || qType === 'mcq' && (question.options?.[0]?.text?.length || 0) > 36 ? '' : 'sm:grid-cols-2'} gap-2.5`}>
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

            {/* Tray showing constructed sentence */}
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

            {/* Available token tiles */}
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
              <div className="pt-2 border-t border-white/10 text-xs text-emerald-300 font-bold">
                ✅ Đáp án chuẩn: <span className="text-white text-sm">{question.correctAnswer}</span>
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
                <div className="px-3.5 py-2 rounded-xl bg-emerald-950/60 border border-emerald-400/50 text-xs font-black text-emerald-200 flex items-center">
                  Đáp án: <span className="text-white text-base ml-1.5">{question.correctAnswer}</span>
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
                      <span
                        key={rw}
                        className={`px-2 py-0.5 rounded-lg text-xs font-black border ${
                          hit
                            ? 'bg-emerald-500/25 text-emerald-200 border-emerald-400/50'
                            : 'bg-slate-900 text-slate-300 border-slate-700'
                        }`}
                      >
                        {hit ? '✓ ' : ''}{rw}
                      </span>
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
                <div className="p-3.5 rounded-xl bg-emerald-950/35 border border-emerald-400/40 space-y-1 text-xs leading-relaxed">
                  <div className="font-black text-emerald-300">✨ Bài mẫu chuẩn tham khảo:</div>
                  <div className="text-white text-sm font-semibold whitespace-pre-line">{question.sampleAnswer}</div>
                  {question.sampleVi && question.targetLang !== 'vi' && (
                    <div className="text-emerald-200/90 pt-1 border-t border-white/10">🇻🇳 {question.sampleVi}</div>
                  )}
                </div>
              )}
            </div>
          );
        })()}

        {/* 6. SPEAKING (HSKK / Speaking HSK 3–9) */}
        {qType === 'speaking' && (() => {
          const cur = answer && typeof answer === 'object' ? answer : {};
          return (
            <div className="p-4 rounded-2xl border border-rose-400/35 bg-slate-950/95 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  {!recording ? (
                    <button
                      type="button"
                      disabled={submitted}
                      onClick={startSpeakingRecording}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 hover:brightness-110 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer disabled:opacity-45 shadow"
                    >
                      <Mic className="h-4 w-4" />
                      <span>Bấm Ghi Âm ({question.speakSec || 60}s)</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={stopSpeakingRecording}
                      className="px-4 py-2 rounded-xl bg-amber-400 text-slate-950 text-xs font-black flex items-center gap-1.5 cursor-pointer shadow"
                    >
                      <Square className="h-3.5 w-3.5 fill-current" />
                      <span>Dừng Ghi ({timerSec}s)</span>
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

              {recError && (
                <div className="p-2.5 rounded-xl bg-amber-950/40 border border-amber-400/40 text-xs text-amber-200">
                  ⚠️ {recError}
                </div>
              )}

              {cur.audioUrl && (
                <div className="p-2.5 rounded-xl bg-slate-900 border border-white/10 space-y-1">
                  <div className="text-[11px] font-black text-emerald-300">🔊 Bản thu âm của bạn:</div>
                  <audio controls src={cur.audioUrl} className="w-full h-9" />
                </div>
              )}

              {/* 3-Criteria Self-Rating Rubric */}
              <div className="p-3 rounded-xl bg-slate-900/90 border border-white/10 space-y-2">
                <div className="text-xs font-black text-rose-200">
                  📊 Tự chấm điểm HSKK (mỗi tiêu chí 1–5 điểm):
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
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
