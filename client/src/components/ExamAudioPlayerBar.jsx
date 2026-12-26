import { useState, useEffect, useMemo, useRef, memo } from 'react';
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
  buildExamFocusSegments,
  playExamAudioSegment,
  playExamStudioAudio,
  healAndReplayExamAudio,
  stopExamStudioAudio
} from '../services/examAudioStudio.js';

const AUDIO_FOCUS_MODE_KEY = 'kids_exam_audio_focus_mode_v1';

function getSavedAudioFocusMode() {
  if (typeof window === 'undefined') return 'segment';
  try {
    const v = window.localStorage.getItem(AUDIO_FOCUS_MODE_KEY);
    return v === 'full' ? 'full' : 'segment';
  } catch {
    return 'segment';
  }
}

/**
 * ExamAudioPlayerBar — Official CBT Listening Console (HSK 1–9, CD-IELTS, ETS TOEIC & MOET VSTEP)
 * Supports **Focused Segment-by-Segment Playback** ("Phát theo trọng tâm phần thi rồi ngừng, bấm tiếp phát phần kế")
 * AND continuous Full-Track mode!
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
  paperMode = true,
  autoPlayEnabled = false,
  autoPlayKey = ''
}) {
  const [status, setStatus] = useState('idle'); // 'idle' | 'chime' | 'playing' | 'paused_segment' | 'error'
  const [statusNote, setStatusNote] = useState('');
  const [activeTurnIdx, setActiveTurnIdx] = useState(-1);
  const [focusMode, setFocusMode] = useState(() => getSavedAudioFocusMode()); // 'segment' | 'full'
  const [currentSegIdx, setCurrentSegIdx] = useState(0);
  const [doneSegSet, setDoneSegSet] = useState(() => new Set());
  const [speed, setSpeed] = useState(1.0);
  const [chimeEnabled, setChimeEnabled] = useState(true);
  const [showTranscript, setShowTranscript] = useState(false);
  const [healing, setHealing] = useState(false);
  const autoPlayedKeyRef = useRef('');

  const isEn = String(lang).toLowerCase().startsWith('en');

  const turns = useMemo(
    () => (isEn ? parseEnglishExamAudioTurns(input, accent) : parseChineseExamAudioTurns(input)),
    [isEn, input, accent]
  );

  const segments = useMemo(
    () => buildExamFocusSegments({
      lang: isEn ? 'en' : 'zh',
      input,
      accent,
      introAnnouncement: playCount === 0 || !isStrictExam ? introAnnouncement : ''
    }),
    [isEn, input, accent, introAnnouncement, playCount, isStrictExam]
  );

  const changeFocusMode = (nextMode) => {
    stopExamStudioAudio();
    setStatus('idle');
    setActiveTurnIdx(-1);
    setFocusMode(nextMode);
    try { window.localStorage.setItem(AUDIO_FOCUS_MODE_KEY, nextMode); } catch {}
  };

  useEffect(() => {
    setStatus('idle');
    setStatusNote('');
    setActiveTurnIdx(-1);
    setCurrentSegIdx(0);
    setDoneSegSet(new Set());
    setShowTranscript(false);
    setSpeed(1.0);
  }, [resetKey]);

  const canReplay = !isStrictExam || playCount < maxPlays;
  const speedLocked = isStrictExam && !allowSlowInStrict;
  const isPlaying = status === 'playing' || status === 'chime';
  const hasMultipleSegments = segments.length > 1;
  const isSegmentMode = focusMode === 'segment' && hasMultipleSegments;

  const progressPct = isSegmentMode
    ? Math.min(100, Math.round((doneSegSet.size / Math.max(1, segments.length)) * 100))
    : isPlaying && turns.length > 0
    ? Math.min(100, Math.round(((Math.max(0, activeTurnIdx) + 1) / turns.length) * 100))
    : playCount > 0 ? 100 : 0;

  const playSegmentByIndex = async (segIdx, { countPlayIfFirst = false } = {}) => {
    const safeIdx = Math.max(0, Math.min(segments.length - 1, segIdx));
    const seg = segments[safeIdx];
    if (!seg) return;
    if (countPlayIfFirst && safeIdx === 0 && doneSegSet.size === 0) {
      if (!canReplay) return;
      onRecordPlay?.();
    }
    setCurrentSegIdx(safeIdx);
    setActiveTurnIdx(safeIdx);
    await playExamAudioSegment({
      lang: isEn ? 'en' : 'zh',
      segment: seg,
      accent,
      slow: (speedLocked ? 1.0 : speed) < 0.85,
      rate: speedLocked ? 1.0 : speed,
      withChime: chimeEnabled && safeIdx === 0 && doneSegSet.size === 0,
      onStateChange: (nextState, msg) => {
        if (nextState === 'paused_segment') {
          setDoneSegSet((prev) => {
            const next = new Set(prev);
            next.add(safeIdx);
            return next;
          });
          setStatus('paused_segment');
          setStatusNote(
            safeIdx < segments.length - 1
              ? `Đã dừng sau ${seg.shortLabel} (${safeIdx + 1}/${segments.length}) — bấm "Phát Tiếp" để nghe phần kế.`
              : `Đã phát xong toàn bộ ${segments.length}/${segments.length} trọng tâm phần thi!`
          );
          if (safeIdx < segments.length - 1) {
            setCurrentSegIdx(safeIdx + 1);
          }
          setActiveTurnIdx(-1);
          return;
        }
        setStatus(nextState);
        setStatusNote(msg || '');
      }
    });
  };

  // Smooth Auto-Play when advancing to a new listening question (respects Segment Mode & strict maxPlays!)
  useEffect(() => {
    if (!autoPlayEnabled || submitted || !autoPlayKey || turns.length === 0) return undefined;
    if (autoPlayedKeyRef.current === autoPlayKey) return undefined;
    if (isStrictExam && playCount >= maxPlays) return undefined;
    if (playCount > 0) {
      autoPlayedKeyRef.current = autoPlayKey;
      return undefined;
    }
    autoPlayedKeyRef.current = autoPlayKey;
    const t = setTimeout(() => {
      if (focusMode === 'segment' && segments.length > 1) {
        playSegmentByIndex(0, { countPlayIfFirst: true });
      } else {
        onRecordPlay?.();
        playExamStudioAudio({
          lang: isEn ? 'en' : 'zh',
          input,
          accent,
          slow: false,
          rate: speedLocked ? 1.0 : speed,
          withChime: chimeEnabled,
          introAnnouncement: playCount === 0 ? introAnnouncement : '',
          onStateChange: (nextState, msg) => {
            setStatus(nextState);
            setStatusNote(msg || '');
          },
          onTurnChange: (idx) => setActiveTurnIdx(idx)
        });
      }
    }, 340);
    return () => clearTimeout(t);
  }, [autoPlayEnabled, autoPlayKey, submitted]); // eslint-disable-line react-hooks/exhaustive-deps

  const handlePlay = async (overrideRate = null) => {
    if (turns.length === 0) return;
    if (isPlaying) {
      stopExamStudioAudio();
      setStatus('paused_segment');
      setStatusNote('Đã tạm dừng — bấm tiếp tục để phát phần hiện tại.');
      setActiveTurnIdx(-1);
      return;
    }
    if (isSegmentMode) {
      await playSegmentByIndex(currentSegIdx, { countPlayIfFirst: true });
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

  const activeTurn = activeTurnIdx >= 0 ? (isSegmentMode ? segments[activeTurnIdx] : turns[activeTurnIdx]) : null;
  const currentSeg = segments[currentSegIdx] || segments[0];
  const primaryBtnText = isPlaying
    ? 'Dừng'
    : isSegmentMode
    ? doneSegSet.size === 0
      ? `Phát ${currentSeg?.shortLabel || 'P1'}`
      : doneSegSet.size >= segments.length
      ? 'Phát Lại'
      : `Phát Tiếp ${currentSeg?.shortLabel || `P${currentSegIdx + 1}`} (${currentSegIdx + 1}/${segments.length})`
    : playCount > 0
    ? 'Nghe Lại'
    : 'Phát Audio';

  const headerTitle =
    titleLabel ||
    (isEn
      ? `LISTENING · ${accent} Native`
      : '听力录音 · CTI Standard');

  const compactStatusText =
    status === 'chime'
      ? 'Chuông hiệu...'
      : isPlaying && activeTurn
      ? `Đang phát: ${activeTurn.shortLabel || activeTurn.focusTitle || activeTurn.speakerLabel}`
      : status === 'error'
      ? statusNote || 'Lỗi âm thanh — bấm sửa bên dưới'
      : status === 'paused_segment'
      ? currentSegIdx > 0 && doneSegSet.size < segments.length
        ? `Đã dừng sau ${segments[Math.max(0, currentSegIdx - 1)]?.shortLabel || 'P1'} (${doneSegSet.size}/${segments.length})`
        : doneSegSet.size >= segments.length
        ? `Hoàn tất ${segments.length}/${segments.length} phần`
        : 'Đã tạm dừng'
      : isSegmentMode
      ? `Phần ${currentSegIdx + 1}/${segments.length} · tự dừng`
      : isStrictExam
      ? `Tối đa ${maxPlays} lượt nghe`
      : 'Sẵn sàng phát';

  const showRepairBtn = status === 'error' || healing;
  const showTranscriptBtn = (!isStrictExam || submitted) && (transcript || turns.length > 0);
  const segCols = Math.min(6, Math.max(1, segments.length));

  return (
    <div
      data-exam-audio-deck="true"
      className={
        paperMode
          ? 'rounded-xl border border-[#D4BC8B] bg-[#FAF3E3] p-2.5 space-y-1.5 text-[#1A120B]'
          : 'rounded-xl border border-[#594626] bg-[#131020] p-2.5 space-y-1.5 text-[#FAF3E3]'
      }
    >
      {/* Row 1: Single Non-Wrapping Symmetrical Header */}
      <div className="flex items-center justify-between gap-2 min-w-0">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <span className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border ${
            isPlaying
              ? 'bg-emerald-600 text-white border-emerald-500'
              : paperMode
              ? 'bg-[#8B1E24] text-[#FFF8E7] border-[#C99B3B]'
              : 'bg-sky-600 text-white border-sky-400/60'
          }`}>
            {isPlaying ? <Radio className="h-3.5 w-3.5" /> : <Headphones className="h-3.5 w-3.5" />}
          </span>
          <div className="min-w-0 flex-1">
            <div className={`text-[11.5px] font-extrabold tracking-tight leading-tight truncate ${paperMode ? 'text-[#1A120B]' : 'text-white'}`}>
              {headerTitle}
            </div>
            <div className={`text-[10.5px] font-semibold leading-tight truncate ${
              status === 'error'
                ? 'text-rose-400'
                : status === 'paused_segment'
                ? 'text-amber-300'
                : paperMode
                ? 'text-[#6A533E]'
                : 'text-sky-300'
            }`}>
              {compactStatusText}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {isStrictExam && (
            <span className={`h-7 px-2 rounded-lg border text-[11px] font-mono font-extrabold inline-flex items-center justify-center ${
              canReplay
                ? paperMode ? 'bg-white text-slate-800 border-slate-300' : 'bg-slate-800 text-sky-200 border-slate-600'
                : 'bg-rose-950/70 text-rose-200 border-rose-500/50'
            }`}>
              {playCount}/{maxPlays}
            </span>
          )}

          <button
            type="button"
            onClick={() => setChimeEnabled((v) => !v)}
            title={chimeEnabled ? 'Tắt chuông hiệu' : 'Bật chuông hiệu'}
            aria-label={chimeEnabled ? 'Tắt chuông hiệu' : 'Bật chuông hiệu'}
            className={`w-7 h-7 rounded-lg border inline-flex items-center justify-center cursor-pointer shrink-0 ${
              chimeEnabled
                ? paperMode ? 'bg-white text-slate-800 border-slate-300' : 'bg-slate-800 text-amber-200 border-slate-600'
                : paperMode ? 'bg-slate-100 text-slate-400 border-slate-200' : 'bg-slate-950 text-slate-500 border-slate-800'
            }`}
          >
            {chimeEnabled ? <Bell className="h-3.5 w-3.5" /> : <BellOff className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {/* Row 2 & 3: Equal-Width Mode Switcher + Single-Row Equal-Width Segment Pills */}
      {hasMultipleSegments && (
        <div data-audio-focus-stepper="true" className="space-y-1.5">
          <div className={`grid grid-cols-2 rounded-lg border overflow-hidden text-[11px] font-extrabold ${
            paperMode ? 'bg-white border-[#D4BC8B]' : 'bg-slate-950 border-white/15'
          }`}>
            <button
              type="button"
              onClick={() => changeFocusMode('segment')}
              className={`h-7 px-2 cursor-pointer transition-colors truncate ${
                focusMode === 'segment'
                  ? 'bg-[#8B1E24] text-[#FFF8E7]'
                  : paperMode ? 'text-[#5C4936]' : 'text-slate-300 hover:text-white'
              }`}
            >
              Theo Phần (Dừng)
            </button>
            <button
              type="button"
              onClick={() => changeFocusMode('full')}
              className={`h-7 px-2 cursor-pointer transition-colors truncate ${
                focusMode === 'full'
                  ? 'bg-[#8B1E24] text-[#FFF8E7]'
                  : paperMode ? 'text-[#5C4936]' : 'text-slate-300 hover:text-white'
              }`}
            >
              Toàn Bộ
            </button>
          </div>

          {isSegmentMode && (
            <div
              data-audio-equal-segments="true"
              className="grid gap-1"
              style={{ gridTemplateColumns: `repeat(${segCols}, minmax(0, 1fr))` }}
            >
              {segments.map((seg, idx) => {
                const isActive = idx === activeTurnIdx && isPlaying;
                const isNext = !isPlaying && idx === currentSegIdx;
                const isDone = doneSegSet.has(idx);
                const pillText = segments.length >= 5 && seg.shortLabel === 'Mở đầu' ? 'Đầu' : seg.shortLabel;
                return (
                  <button
                    key={`seg-${idx}`}
                    type="button"
                    data-audio-segment-pill={idx}
                    onClick={() => playSegmentByIndex(idx, { countPlayIfFirst: doneSegSet.size === 0 })}
                    title={isStrictExam && !submitted ? seg.focusTitle : `${seg.focusTitle}: ${seg.text.slice(0, 80)}`}
                    className={`h-7 px-1 rounded-md border text-[11px] font-extrabold truncate cursor-pointer transition-colors ${
                      isActive
                        ? 'bg-emerald-500 text-slate-950 border-white shadow'
                        : isNext
                        ? 'bg-[#F5D38A] text-[#3B171D] border-[#C99B3B]'
                        : isDone
                        ? 'bg-emerald-950/70 text-emerald-200 border-emerald-500/45'
                        : paperMode
                        ? 'bg-white text-[#5C4936] border-[#D4BC8B]'
                        : 'bg-slate-900 text-slate-300 border-white/15 hover:border-amber-400/50'
                    }`}
                  >
                    {isDone ? '✓ ' : ''}{pillText}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Row 4: Symmetrical Equal-Height Primary Play + Optional Speed Selector (Zero Orphans!) */}
      <div className={speedLocked ? 'grid grid-cols-1 gap-1.5' : 'grid grid-cols-2 gap-1.5'}>
        <button
          type="button"
          data-exam-touch-btn="true"
          disabled={!isPlaying && !isSegmentMode && !canReplay}
          onClick={() => {
            if (isSegmentMode && doneSegSet.size >= segments.length && !isPlaying) {
              setDoneSegSet(new Set());
              playSegmentByIndex(0, { countPlayIfFirst: false });
            } else {
              handlePlay(null);
            }
          }}
          className={`h-8 px-3 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1.5 border transition truncate ${
            isPlaying
              ? 'bg-rose-700 hover:bg-rose-800 text-white border-rose-400/50 cursor-pointer'
              : (isSegmentMode || canReplay)
              ? 'bg-[#8B1E24] hover:bg-[#A61C22] text-[#FFF8E7] border-[#F5D38A]/50 shadow-sm cursor-pointer'
              : 'bg-slate-700/50 text-slate-400 border-slate-600 cursor-not-allowed'
          }`}
        >
          {isPlaying ? <Square className="h-3.5 w-3.5 fill-current shrink-0" /> : <Volume2 className="h-3.5 w-3.5 shrink-0" />}
          <span className="truncate">{primaryBtnText}</span>
        </button>

        {!speedLocked && (
          <div
            className={`h-8 grid rounded-lg border overflow-hidden text-[11px] font-bold ${
              paperMode ? 'bg-white border-slate-300' : 'bg-slate-950 border-slate-700'
            }`}
            style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}
          >
            {[
              { val: 0.75, label: '0.75×' },
              { val: 1.0, label: '1.0×' },
              { val: 1.15, label: '1.15×' }
            ].map((sp) => (
              <button
                key={sp.val}
                type="button"
                onClick={() => setSpeed(sp.val)}
                className={`h-full px-1 cursor-pointer transition-colors ${
                  speed === sp.val
                    ? 'bg-slate-800 text-white'
                    : paperMode ? 'text-slate-700 hover:bg-slate-100' : 'text-slate-300 hover:bg-slate-800/70'
                }`}
              >
                {sp.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Contextual Actions ONLY when actually needed (Repair on Error / Transcript when allowed) */}
      {(showRepairBtn || showTranscriptBtn) && (
        <div className={showRepairBtn && showTranscriptBtn ? 'grid grid-cols-2 gap-1.5' : 'grid grid-cols-1 gap-1.5'}>
          {showRepairBtn && (
            <button
              type="button"
              disabled={healing}
              onClick={handleAutoHeal}
              className="h-8 px-3 rounded-lg border text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer bg-amber-500 text-slate-950 border-amber-600"
            >
              <Wrench className="h-3.5 w-3.5 shrink-0" />
              <span>{healing ? 'Đang sửa...' : 'Tự Sửa Âm'}</span>
            </button>
          )}

          {showTranscriptBtn && (
            <button
              type="button"
              onClick={() => setShowTranscript((v) => !v)}
              className={`h-8 px-3 rounded-lg border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                paperMode
                  ? 'bg-white hover:bg-slate-100 text-slate-700 border-slate-300'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-600'
              }`}
            >
              {showTranscript ? <EyeOff className="h-3.5 w-3.5 shrink-0" /> : <Eye className="h-3.5 w-3.5 shrink-0" />}
              <span>{showTranscript ? 'Ẩn Tape Script' : 'Xem Tape Script'}</span>
            </button>
          )}
        </div>
      )}

      {/* Row 5: Segmented Linear Progress Track */}
      {isSegmentMode ? (
        <div className="flex items-center gap-1.5">
          {segments.map((seg, idx) => {
            const isActive = idx === activeTurnIdx && isPlaying;
            const isDone = doneSegSet.has(idx);
            return (
              <div
                key={`bar-${idx}`}
                className={`h-1.5 flex-1 rounded-full transition-colors ${
                  isActive
                    ? 'bg-amber-400'
                    : isDone
                    ? 'bg-emerald-500'
                    : paperMode ? 'bg-[#E6D6B5]' : 'bg-slate-800'
                }`}
              />
            );
          })}
        </div>
      ) : (
        <div className={`h-1.5 rounded-full overflow-hidden ${paperMode ? 'bg-[#E6D6B5]' : 'bg-slate-800'}`}>
          <div
            className={`h-full transition-all duration-300 ${status === 'error' ? 'bg-rose-500' : paperMode ? 'bg-[#8B1E24]' : 'bg-amber-400'}`}
            style={{ width: `${isPlaying ? Math.max(12, progressPct) : playCount > 0 ? 100 : 0}%` }}
          />
        </div>
      )}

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
