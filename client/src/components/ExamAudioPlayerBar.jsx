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
 * ExamAudioPlayerBar — Unified Studio CBT Listening Deck for HSK 1–9, IELTS, TOEIC & VSTEP.
 * - Live speaker turn indicator & progress bar (zero infinite animations, zero backdrop-filter)
 * - Official CTI / Cambridge / ETS / MOET bell chime toggle
 * - Strict exam play-count enforcement + speed lock in real Exam Mode
 * - 1-click Auto-Heal button calling `resetAudioSubsystemsAndHeal`
 * - Turn-by-turn clickable transcript (available in Practice & Post-Submit Review)
 */
const ExamAudioPlayerBar = memo(function ExamAudioPlayerBar({
  lang = 'zh', // 'zh' | 'en'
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
  titleLabel = ''
}) {
  const [status, setStatus] = useState('idle'); // 'idle' | 'chime' | 'playing' | 'error'
  const [statusNote, setStatusNote] = useState('');
  const [activeTurnIdx, setActiveTurnIdx] = useState(-1);
  const [speed, setSpeed] = useState(1.0); // 0.75 | 1.0 | 1.15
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
    setStatusNote('Đang reset bộ phát âm & nạp lại giọng chuẩn...');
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
      ? `Studio Listening Track · ${accent} Native (${turns.length} lượt thoại)`
      : `Băng Ghi Âm Phòng Thi CTI · ${turns.length > 1 ? `${turns.length} lượt thoại Nam–Nữ` : 'Chuẩn Bắc Kinh'}`);

  return (
    <div
      data-exam-audio-deck="true"
      className="rounded-2xl border border-sky-400/40 bg-gradient-to-br from-[#0b182c] via-[#0d1428] to-[#121226] p-3.5 sm:p-4 space-y-3 shadow-lg"
    >
      {/* Top Row: Studio Deck Header + Play Count + Chime Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 border ${
            isPlaying
              ? 'bg-emerald-400 text-slate-950 border-emerald-200'
              : 'bg-sky-500/20 text-sky-300 border-sky-400/40'
          }`}>
            {isPlaying ? <Radio className="h-4 w-4" /> : <Headphones className="h-4 w-4" />}
          </span>
          <div className="min-w-0">
            <div className="text-xs font-black text-white truncate">{headerTitle}</div>
            <div className="text-[10.5px] font-bold text-sky-300 truncate">
              {status === 'chime'
                ? '🔔 Chuông hiệu phòng thi...'
                : activeTurn
                ? `🎙️ Đang phát (${activeTurnIdx + 1}/${turns.length}): ${activeTurn.speakerLabel}`
                : status === 'error'
                ? `⚠️ ${statusNote || 'Lỗi phát âm — bấm Tự Sửa ngay'}`
                : isStrictExam
                ? `Chế độ thi thật · Nghe tối đa ${maxPlays} lần`
                : 'Chế độ luyện tập · Nghe lại không giới hạn & chỉnh tốc độ'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {isStrictExam ? (
            <span className={`px-2.5 py-1 rounded-xl border text-[11px] font-mono-code font-black ${
              canReplay
                ? 'bg-slate-900 text-cyan-200 border-cyan-400/40'
                : 'bg-rose-950/70 text-rose-200 border-rose-400/50'
            }`}>
              Lượt nghe: {playCount}/{maxPlays}
            </span>
          ) : (
            <span className="px-2.5 py-1 rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-emerald-200 text-[10.5px] font-black">
              🎧 Nghe Tự Do
            </span>
          )}

          <button
            type="button"
            onClick={() => setChimeEnabled((v) => !v)}
            title={chimeEnabled ? 'Đang bật chuông phòng thi trước khi đọc' : 'Đang tắt chuông phòng thi'}
            className={`px-2 py-1 rounded-xl border text-[10.5px] font-black cursor-pointer flex items-center gap-1 ${
              chimeEnabled
                ? 'bg-amber-500/20 border-amber-400/40 text-amber-200'
                : 'bg-slate-900 border-slate-700 text-slate-400'
            }`}
          >
            {chimeEnabled ? <Bell className="h-3 w-3" /> : <BellOff className="h-3 w-3" />}
            <span className="hidden sm:inline">Chuông</span>
          </button>
        </div>
      </div>

      {/* Interactive Controls + Progress Bar */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={!isPlaying && !canReplay}
          onClick={() => handlePlay(null)}
          className={`px-4 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 transition shadow ${
            isPlaying
              ? 'bg-rose-500 hover:bg-rose-400 text-white cursor-pointer'
              : canReplay
              ? 'bg-gradient-to-r from-sky-400 to-cyan-400 hover:brightness-110 text-slate-950 cursor-pointer'
              : 'bg-slate-800 text-slate-500 cursor-not-allowed'
          }`}
        >
          {isPlaying ? <Square className="h-3.5 w-3.5 fill-current" /> : <Volume2 className="h-4 w-4" />}
          <span>
            {isPlaying
              ? 'Dừng Phát'
              : playCount > 0
              ? 'Nghe Lại Audio'
              : 'Phát Audio Đề Thi'}
          </span>
        </button>

        {/* Speed Selector */}
        {!speedLocked && (
          <div className="flex items-center rounded-xl bg-slate-950 border border-slate-700 overflow-hidden text-[11px] font-black">
            {[
              { val: 0.75, label: '🐢 0.75×' },
              { val: 1.0, label: '1.0×' },
              { val: 1.15, label: '⚡ 1.15×' }
            ].map((sp) => (
              <button
                key={sp.val}
                type="button"
                onClick={() => setSpeed(sp.val)}
                className={`px-2.5 py-1.5 cursor-pointer transition-colors ${
                  speed === sp.val
                    ? 'bg-amber-400 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {sp.label}
              </button>
            ))}
          </div>
        )}

        {/* 1-Click Auto-Heal Audio Repair Button */}
        <button
          type="button"
          disabled={healing}
          onClick={handleAutoHeal}
          title="Tự động sửa lỗi kẹt loa, chuyển tai nghe Bluetooth hoặc lỗi phát âm trình duyệt rồi phát lại"
          className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-black flex items-center gap-1 cursor-pointer transition ${
            status === 'error'
              ? 'bg-amber-400 text-slate-950 border-amber-200 shadow'
              : 'bg-slate-900 hover:bg-amber-500/20 text-amber-200 border-amber-400/35'
          }`}
        >
          <Wrench className="h-3.5 w-3.5" />
          <span>{healing ? 'Đang sửa...' : 'Tự Sửa Âm'}</span>
        </button>

        {/* Transcript Toggle (Hidden during strict exam until submitted) */}
        {(!isStrictExam || submitted) && (transcript || turns.length > 0) && (
          <button
            type="button"
            onClick={() => setShowTranscript((v) => !v)}
            className="ml-auto px-2.5 py-1.5 rounded-xl bg-slate-900 hover:border-sky-400 border border-slate-700 text-slate-200 text-[11px] font-black flex items-center gap-1 cursor-pointer"
          >
            {showTranscript ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            <span>{showTranscript ? 'Ẩn lời thoại' : 'Xem lời thoại'}</span>
          </button>
        )}
      </div>

      {/* Turn-by-Turn Visual Progress Bar */}
      <div className="space-y-1.5">
        <div className="h-1.5 rounded-full bg-slate-900 overflow-hidden border border-white/5">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              status === 'error'
                ? 'bg-rose-500'
                : 'bg-gradient-to-r from-sky-400 via-cyan-400 to-emerald-400'
            }`}
            style={{ width: `${isPlaying ? Math.max(12, progressPct) : playCount > 0 ? 100 : 0}%` }}
          />
        </div>

        {turns.length > 1 && (
          <div className="flex flex-wrap gap-1.5">
            {turns.map((t, idx) => {
              const active = idx === activeTurnIdx;
              return (
                <button
                  key={`${t.speaker}-${idx}`}
                  type="button"
                  disabled={isStrictExam && !submitted}
                  onClick={() => handlePlaySingleTurn(t, idx)}
                  className={`px-2 py-0.5 rounded-lg text-[10px] font-black border transition ${
                    active
                      ? 'bg-cyan-400 text-slate-950 border-white shadow'
                      : 'bg-slate-950/80 text-slate-300 border-white/10 hover:border-sky-400/50'
                  } ${isStrictExam && !submitted ? 'cursor-default' : 'cursor-pointer'}`}
                >
                  {idx + 1}. {t.speakerLabel}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Detailed Interactive Transcript Drawer */}
      {showTranscript && (!isStrictExam || submitted) && (
        <div className="rounded-xl bg-slate-950/95 border border-sky-400/25 p-3 space-y-2 text-xs">
          <div className="font-black text-sky-300 flex items-center justify-between">
            <span>📝 Kịch Bản Audio Chi Tiết (Bấm từng câu để nghe lại)</span>
          </div>
          <div className="space-y-1.5">
            {turns.map((t, idx) => (
              <button
                key={`tr-${idx}`}
                type="button"
                onClick={() => handlePlaySingleTurn(t, idx)}
                className={`w-full text-left p-2 rounded-xl border transition cursor-pointer flex items-start gap-2 ${
                  idx === activeTurnIdx
                    ? 'bg-sky-500/20 border-sky-400 text-white'
                    : 'bg-slate-900/80 border-white/5 hover:border-sky-400/40 text-slate-200'
                }`}
              >
                <span className="px-1.5 py-0.5 rounded-md bg-slate-950 border border-sky-400/30 text-[10px] font-black text-sky-300 shrink-0 mt-0.5">
                  {t.speakerLabel}
                </span>
                <span className="leading-relaxed font-medium">{isEn ? t.text : t.zh}</span>
              </button>
            ))}
          </div>
          {transcriptVi && (
            <div className="pt-2 border-t border-white/10 text-emerald-200/90 leading-relaxed">
              🇻🇳 <strong>Dịch nghĩa:</strong> {transcriptVi}
            </div>
          )}
        </div>
      )}
    </div>
  );
});

export default ExamAudioPlayerBar;
