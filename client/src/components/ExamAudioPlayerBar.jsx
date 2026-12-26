import { useState, useEffect, useMemo, memo } from 'react';
import {
  Volume2,
  Square,
  Eye,
  EyeOff,
  Wrench,
  Bell,
  BellOff,
  Headphones,
  Radio
} from 'lucide-react';
import {
  parseChineseExamAudioTurns,
  parseEnglishExamAudioTurns,
  playExamStudioAudio,
  healAndReplayExamAudio,
  stopExamStudioAudio
} from '../services/examAudioStudio.js';

/**
 * ExamAudioPlayerBar — Official CBT Listening Console for CTI HSK 1–9, CD-IELTS, ETS TOEIC & MOET VSTEP.
 * Renders cleanly on official white exam paper (`paperMode = true`) or dark mode (`paperMode = false`).
 * Zero backdrop-filter, zero infinite CSS loops.
 */
const ExamAudioPlayerBar = memo(function ExamAudioPlayerBar({
  lang = 'zh',
  input = '',
  transcript = '',
  transcriptVi = '',
  accent = 'UK',
  introAnnouncement = '',
  isStrictExam = false,
  allowSlowInStrict = false,
  maxPlays = 99,
  playCount = 0,
  onRecordPlay,
  submitted = false,
  resetKey = '',
  titleLabel = '',
  paperMode = true
}) {
  const [status, setStatus] = useState('idle'); // 'idle' | 'chime' | 'playing' | 'error'
  const [statusNote, setStatusNote] = useState('');
  const [activeTurnIdx, setActiveTurnIdx] = useState(-1);
  const [speed, setSpeed] = useState(1.0);
  const [chimeEnabled, setChimeEnabled] = useState(true);
  const [showTranscript, setShowTranscript] = useState(false);
  const [healing, setHealing] = useState(false);

  const isEn = String(lang).toLowerCase().startsWith('en');

  const turns = useMemo(
    () => (isEn ? parseEnglishExamAudioTurns(input, accent) : parseChineseExamAudioTurns(input)),
    [isEn, input, accent]
  );

  useEffect(() => {
    setStatus('idle');
    setStatusNote('');
    setActiveTurnIdx(-1);
    setShowTranscript(false);
    setSpeed(1.0);
  }, [resetKey]);

  const canReplay = !isStrictExam || playCount < maxPlays;
  const speedLocked = isStrictExam && !allowSlowInStrict;
  const isPlaying = status === 'playing' || status === 'chime';
  const progressPct = isPlaying && turns.length > 0
    ? Math.min(100, Math.round(((Math.max(0, activeTurnIdx) + 1) / turns.length) * 100))
    : 0;

  const handlePlay = async (overrideRate = null) => {
    if (turns.length === 0) return;
    if (isPlaying) {
      stopExamStudioAudio();
      setStatus('idle');
      setActiveTurnIdx(-1);
      return;
    }
    if (!canReplay) return;
    onRecordPlay?.();
    const useRate = overrideRate !== null ? overrideRate : (speedLocked ? 1.0 : speed);
    await playExamStudioAudio({
      lang: isEn ? 'en' : 'zh',
      input,
      accent,
      slow: useRate < 0.85,
      rate: useRate,
      withChime: chimeEnabled,
      introAnnouncement: playCount === 0 ? introAnnouncement : '',
      onStateChange: (nextState, msg) => {
        setStatus(nextState);
        setStatusNote(msg || '');
      },
      onTurnChange: (idx) => setActiveTurnIdx(idx)
    });
  };

  const handlePlaySingleTurn = async (turn, idx) => {
    if (isStrictExam && !submitted) return;
    setActiveTurnIdx(idx);
    await playExamStudioAudio({
      lang: isEn ? 'en' : 'zh',
      input: isEn ? { audioTurns: [turn] } : turn.zh,
      accent: turn.accent || accent,
      slow: speed < 0.85,
      rate: speed,
      withChime: false,
      onStateChange: (nextState, msg) => {
        setStatus(nextState);
        setStatusNote(msg || '');
      },
      onTurnChange: (tIdx) => setActiveTurnIdx(tIdx >= 0 ? idx : -1)
    });
  };

  const handleAutoHeal = async () => {
    if (healing) return;
    setHealing(true);
    setStatus('playing');
    setStatusNote('Đang khôi phục bộ phát âm thanh...');
    try {
      await healAndReplayExamAudio({
        lang: isEn ? 'en' : 'zh',
        input,
        accent,
        rate: speedLocked ? 1.0 : speed,
        onStateChange: (nextState, msg) => {
          setStatus(nextState);
          setStatusNote(msg || '');
        },
        onTurnChange: (idx) => setActiveTurnIdx(idx)
      });
    } finally {
      setHealing(false);
    }
  };

  if (turns.length === 0) return null;

  const activeTurn = activeTurnIdx >= 0 ? turns[activeTurnIdx] : null;
  const headerTitle =
    titleLabel ||
    (isEn
      ? `LISTENING AUDIO TRACK · ${accent} Native (${turns.length} ${turns.length > 1 ? 'turns' : 'segment'})`
      : `听力录音 · CTI Standard Audio (${turns.length > 1 ? `${turns.length} lượt thoại Nam–Nữ` : 'Giọng chuẩn Bắc Kinh'})`);

  return (
    <div
      data-exam-audio-deck="true"
      className={
        paperMode
          ? 'rounded-xl border border-[#D4BC8B] bg-[#FAF3E3] p-2.5 sm:p-3 space-y-2 text-[#1A120B]'
          : 'rounded-xl border border-[#594626] bg-[#131020] p-2.5 sm:p-3 space-y-2 text-[#FAF3E3]'
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <div className="flex items-center gap-2 min-w-0">
          <span className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border ${
            isPlaying
              ? 'bg-emerald-600 text-white border-emerald-500'
              : paperMode
              ? 'bg-[#8B1E24] text-[#FFF8E7] border-[#C99B3B]'
              : 'bg-sky-600 text-white border-sky-400/60'
          }`}>
            {isPlaying ? <Radio className="h-3.5 w-3.5" /> : <Headphones className="h-3.5 w-3.5" />}
          </span>
          <div className="min-w-0">
            <div className={`text-[11.5px] font-extrabold tracking-tight truncate ${paperMode ? 'text-[#1A120B]' : 'text-white'}`}>
              {headerTitle}
            </div>
            <div className={`text-[10.5px] font-semibold truncate ${
              status === 'error'
                ? 'text-rose-400'
                : paperMode
                ? 'text-[#6A533E]'
                : 'text-sky-300'
            }`}>
              {status === 'chime'
                ? 'Chuông hiệu phòng thi...'
                : activeTurn
                ? `Đang phát (${activeTurnIdx + 1}/${turns.length}): ${activeTurn.speakerLabel}`
                : status === 'error'
                ? statusNote || 'Lỗi phát âm — bấm Tự Sửa Âm'
                : isStrictExam
                ? `Quy chế thi thật: nghe tối đa ${maxPlays} lần`
                : 'Chế độ luyện tập: nghe lại không giới hạn'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {isStrictExam ? (
            <span className={`px-2.5 py-1 rounded-md border text-[11px] font-mono font-bold ${
              canReplay
                ? paperMode ? 'bg-white text-slate-800 border-slate-300' : 'bg-slate-800 text-sky-200 border-slate-600'
                : 'bg-rose-50 text-rose-700 border-rose-300'
            }`}>
              Lượt nghe: {playCount}/{maxPlays}
            </span>
          ) : (
            <span className={`px-2.5 py-1 rounded-md border text-[11px] font-bold ${
              paperMode ? 'bg-emerald-50 text-emerald-800 border-emerald-300' : 'bg-emerald-950/60 text-emerald-300 border-emerald-700'
            }`}>
              Nghe tự do
            </span>
          )}

          <button
            type="button"
            onClick={() => setChimeEnabled((v) => !v)}
            className={`px-2 py-1 rounded-md border text-[11px] font-bold cursor-pointer flex items-center gap-1 ${
              chimeEnabled
                ? paperMode ? 'bg-white text-slate-800 border-slate-300' : 'bg-slate-800 text-amber-200 border-slate-600'
                : paperMode ? 'bg-slate-100 text-slate-400 border-slate-200' : 'bg-slate-950 text-slate-500 border-slate-800'
            }`}
          >
            {chimeEnabled ? <Bell className="h-3 w-3" /> : <BellOff className="h-3 w-3" />}
            <span className="hidden sm:inline">Chuông</span>
          </button>
        </div>
      </div>

      {/* Controls — Compact Single-Row High-Contrast Audio Deck */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          disabled={!isPlaying && !canReplay}
          onClick={() => handlePlay(null)}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold flex items-center gap-1.5 border transition ${
            isPlaying
              ? 'bg-rose-700 hover:bg-rose-800 text-white border-rose-400/50 cursor-pointer'
              : canReplay
              ? 'bg-[#8B1E24] hover:bg-[#A61C22] text-[#FFF8E7] border-[#F5D38A]/50 shadow-sm cursor-pointer'
              : 'bg-slate-700/50 text-slate-400 border-slate-600 cursor-not-allowed'
          }`}
        >
          {isPlaying ? <Square className="h-3.5 w-3.5 fill-current" /> : <Volume2 className="h-3.5 w-3.5" />}
          <span>{isPlaying ? 'Dừng Audio' : playCount > 0 ? 'Nghe Lại' : 'Phát Audio Đề Thi'}</span>
        </button>

        {!speedLocked && (
          <div className={`flex items-center rounded-lg border overflow-hidden text-[11px] font-bold ${
            paperMode ? 'bg-white border-slate-300' : 'bg-slate-950 border-slate-700'
          }`}>
            {[
              { val: 0.75, label: '0.75×' },
              { val: 1.0, label: '1.0×' },
              { val: 1.15, label: '1.15×' }
            ].map((sp) => (
              <button
                key={sp.val}
                type="button"
                onClick={() => setSpeed(sp.val)}
                className={`px-2.5 py-1.5 cursor-pointer ${
                  speed === sp.val
                    ? 'bg-slate-900 text-white'
                    : paperMode ? 'text-slate-700 hover:bg-slate-100' : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                {sp.label}
              </button>
            ))}
          </div>
        )}

        <button
          type="button"
          disabled={healing}
          onClick={handleAutoHeal}
          className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-bold flex items-center gap-1 cursor-pointer ${
            status === 'error'
              ? 'bg-amber-500 text-slate-950 border-amber-600'
              : paperMode
              ? 'bg-white hover:bg-slate-100 text-slate-700 border-slate-300'
              : 'bg-slate-800 hover:bg-slate-700 text-amber-200 border-slate-600'
          }`}
        >
          <Wrench className="h-3.5 w-3.5" />
          <span>{healing ? 'Đang sửa...' : 'Tự Sửa Âm'}</span>
        </button>

        {(!isStrictExam || submitted) && (transcript || turns.length > 0) && (
          <button
            type="button"
            onClick={() => setShowTranscript((v) => !v)}
            className={`ml-auto px-2.5 py-1.5 rounded-lg border text-[11px] font-bold flex items-center gap-1 cursor-pointer ${
              paperMode
                ? 'bg-white hover:bg-slate-100 text-slate-700 border-slate-300'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-600'
            }`}
          >
            {showTranscript ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            <span>{showTranscript ? 'Ẩn Tape Script' : 'Xem Tape Script'}</span>
          </button>
        )}
      </div>

      {/* Linear Progress Track */}
      <div className={`h-1.5 rounded-full overflow-hidden ${paperMode ? 'bg-[#E6D6B5]' : 'bg-slate-800'}`}>
        <div
          className={`h-full transition-all duration-300 ${status === 'error' ? 'bg-rose-500' : paperMode ? 'bg-[#8B1E24]' : 'bg-amber-400'}`}
          style={{ width: `${isPlaying ? Math.max(12, progressPct) : playCount > 0 ? 100 : 0}%` }}
        />
      </div>

      {/* Interactive Tape Script */}
      {showTranscript && (!isStrictExam || submitted) && (
        <div className={`rounded-lg border p-3 space-y-1.5 text-xs ${
          paperMode ? 'bg-white border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-700 text-slate-200'
        }`}>
          <div className="font-bold text-[11px] uppercase tracking-wider text-slate-500">
            Audio Tape Script (Bấm từng câu để nghe lại)
          </div>
          {turns.map((t, idx) => (
            <button
              key={`tr-${idx}`}
              type="button"
              onClick={() => handlePlaySingleTurn(t, idx)}
              className={`w-full text-left px-2.5 py-1.5 rounded-md border transition cursor-pointer flex items-start gap-2 ${
                idx === activeTurnIdx
                  ? 'bg-blue-50 border-blue-400 text-slate-900'
                  : paperMode
                  ? 'bg-slate-50 border-slate-200 hover:border-slate-400 text-slate-800'
                  : 'bg-slate-900 border-slate-800 hover:border-slate-600 text-slate-200'
              }`}
            >
              <span className="font-bold text-blue-800 shrink-0">{t.speakerLabel}:</span>
              <span className="leading-relaxed">{isEn ? t.text : t.zh}</span>
            </button>
          ))}
          {transcriptVi && (
            <div className="pt-2 mt-1 border-t border-slate-200 text-slate-600 leading-relaxed">
              <strong>Tóm tắt tiếng Việt:</strong> {transcriptVi}
            </div>
          )}
        </div>
      )}
    </div>
  );
});

export default ExamAudioPlayerBar;
