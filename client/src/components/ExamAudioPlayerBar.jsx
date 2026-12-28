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
  Radio,
  Sparkles,
  Download,
  Loader2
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
import {
  getCrystalAudioEnabled,
  setCrystalAudioEnabled,
  buildCrystalExamAudioFile,
  playCrystalWavUrl,
  stopCrystalAudioPlayback,
  downloadCrystalWavFile
} from '../services/examCrystalAudioEngine.js';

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
 * ExamAudioPlayerBar — Crystal-Clear Studio Listening Console (HSK 1–9 · IELTS · TOEIC · VSTEP · Cambridge)
 *  - Focused Segment-by-Segment Playback ("Phát theo trọng tâm phần thi rồi ngừng, bấm tiếp phát phần kế")
 *  - Crystal HD Audio Mode (`✨ HD Siêu Rõ`): generates & caches studio-mastered 16-bit PCM `.wav`
 *    with 75Hz rumble cut + 3kHz consonant/tone articulation EQ + broadcast leveling!
 *  - 1-Click Downloadable Crystal Audio File (`📥 .WAV`) so students/teachers can save ultra-clear exam audio.
 *  - Theme-Synced translucent Velvet-Rose glass design (zero muddy brown/burgundy clashes).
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
  const [crystalHd, setCrystalHd] = useState(() => getCrystalAudioEnabled());
  const [wavBuilding, setWavBuilding] = useState(false);
  const [wavBadgeText, setWavBadgeText] = useState('');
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

  const toggleCrystalHd = () => {
    const next = setCrystalAudioEnabled(!crystalHd);
    setCrystalHd(next);
    setWavBadgeText(next ? '3kHz HD Siêu Rõ' : 'Chuẩn Phòng Thi');
  };

  useEffect(() => {
    stopCrystalAudioPlayback();
    setStatus('idle');
    setStatusNote('');
    setActiveTurnIdx(-1);
    setCurrentSegIdx(0);
    setDoneSegSet(new Set());
    setShowTranscript(false);
    setSpeed(1.0);
    setWavBadgeText('');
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
    const effectiveRate = speedLocked ? 1.0 : speed;
    await playExamAudioSegment({
      lang: isEn ? 'en' : 'zh',
      segment: seg,
      accent,
      slow: effectiveRate < 0.85,
      rate: effectiveRate,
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

  // Play Crystal-Clear Mastered WAV (for Full Track when Crystal HD is ON & authenticated) with instant fallback
  const playFullTrackWithCrystalHd = async (useRate) => {
    if (crystalHd) {
      try {
        setStatus('chime');
        setStatusNote('Đang xử lý âm thanh Studio HD 3kHz...');
        const built = await buildCrystalExamAudioFile({
          lang: isEn ? 'en' : 'zh',
          input,
          accent,
          introAnnouncement: playCount === 0 ? introAnnouncement : '',
          includeChime: chimeEnabled
        });
        if (built?.ok && built.hasNeuralVoice && built.blobUrl) {
          setWavBadgeText(`WAV HD · ${built.durationSec}s`);
          setStatus('playing');
          setActiveTurnIdx(0);
          setStatusNote('Đang phát file WAV Studio Siêu Rõ (3kHz Crystal DSP)...');
          const started = playCrystalWavUrl(built.blobUrl, {
            rate: useRate,
            onEnd: () => {
              setActiveTurnIdx(-1);
              setStatus('idle');
              setStatusNote('');
            },
            onError: () => {
              // Seamless fallback to live studio speech
              playExamStudioAudio({
                lang: isEn ? 'en' : 'zh',
                input,
                accent,
                slow: useRate < 0.85,
                rate: useRate,
                withChime: false,
                introAnnouncement: playCount === 0 ? introAnnouncement : '',
                onStateChange: (ns, msg) => { setStatus(ns); setStatusNote(msg || ''); },
                onTurnChange: (idx) => setActiveTurnIdx(idx)
              });
            }
          });
          if (started) return true;
        }
      } catch {}
    }

    return playExamStudioAudio({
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

  const handleDownloadCrystalWav = async () => {
    if (wavBuilding || turns.length === 0) return;
    setWavBuilding(true);
    setStatusNote('Đang đóng gói file âm thanh WAV siêu rõ...');
    try {
      const res = await buildCrystalExamAudioFile({
        lang: isEn ? 'en' : 'zh',
        input,
        accent,
        introAnnouncement,
        includeChime: chimeEnabled,
        onProgress: (_, msg) => {
          if (msg) setStatusNote(msg);
        }
      });
      if (res?.ok) {
        const fname = `kids-academy-${isEn ? accent.toLowerCase() : 'hsk'}-crystal-${String(resetKey || 'audio').slice(0, 24)}`;
        downloadCrystalWavFile(res, fname);
        setWavBadgeText(`Đã tải WAV (${res.durationSec}s)`);
        setStatusNote(
          res.hasNeuralVoice
            ? `Đã tải file âm thanh phòng thu siêu rõ (.wav · ${res.durationSec}s)!`
            : `Đã tải file âm thanh hiệu lệnh chuẩn phòng thi (.wav · ${res.durationSec}s)!`
        );
      }
    } catch {
      setStatusNote('Không thể tạo file âm thanh lúc này — vui lòng thử lại.');
    } finally {
      setWavBuilding(false);
    }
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
        playFullTrackWithCrystalHd(speedLocked ? 1.0 : speed);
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
    await playFullTrackWithCrystalHd(useRate);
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
      ? `🎧 LISTENING HD · ${accent} Native`
      : '🎧 听力录音 HD · CTI Standard');

  const compactStatusText =
    status === 'chime'
      ? statusNote || 'Chuông hiệu...'
      : isPlaying && activeTurn
      ? `Đang phát: ${activeTurn.shortLabel || activeTurn.focusTitle || activeTurn.speakerLabel}`
      : isPlaying && statusNote
      ? statusNote
      : status === 'error'
      ? statusNote || 'Lỗi âm thanh — bấm sửa bên dưới'
      : status === 'paused_segment'
      ? currentSegIdx > 0 && doneSegSet.size < segments.length
        ? `Đã dừng sau ${segments[Math.max(0, currentSegIdx - 1)]?.shortLabel || 'P1'} (${doneSegSet.size}/${segments.length})`
        : doneSegSet.size >= segments.length
        ? `Hoàn tất ${segments.length}/${segments.length} phần`
        : 'Đã tạm dừng'
      : wavBadgeText
      ? wavBadgeText
      : isSegmentMode
      ? `Phần ${currentSegIdx + 1}/${segments.length} · tự dừng`
      : isStrictExam
      ? `Tối đa ${maxPlays} lượt nghe · HD Siêu Rõ`
      : 'Sẵn sàng phát · Studio HD 3kHz';

  const showRepairBtn = status === 'error' || healing;
  const showTranscriptBtn = (!isStrictExam || submitted) && (transcript || turns.length > 0);
  const segCols = Math.min(6, Math.max(1, segments.length));

  return (
    <div
      data-exam-audio-deck="true"
      data-crystal-audio-bar="true"
      className={
        paperMode
          ? 'exam-audio-deck-paper rounded-2xl border p-2.5 space-y-1.5'
          : 'exam-audio-deck-synced rounded-2xl border p-2.5 space-y-1.5'
      }
    >
      {/* Row 1: Ultra-Tidy Header + Live Equalizer + Crystal HD Pill + WAV Export + Bell */}
      <div className="flex items-center justify-between gap-1.5 min-w-0">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <span className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 border ${
            isPlaying
              ? 'bg-emerald-500 text-slate-950 border-emerald-300 shadow-sm'
              : 'exam-audio-icon-badge'
          }`}>
            {isPlaying ? <Radio className="h-3.5 w-3.5" /> : <Headphones className="h-3.5 w-3.5" />}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className={`text-[11px] font-extrabold tracking-tight leading-tight truncate ${paperMode ? 'text-[#24132f]' : 'text-white'}`}>
                {headerTitle}
              </span>
              {isPlaying && (
                <span className="exam-eq-bars" aria-hidden="true">
                  <i /><i /><i /><i />
                </span>
              )}
            </div>
            <div className={`text-[10px] font-semibold leading-tight truncate ${
              status === 'error'
                ? 'text-rose-400'
                : status === 'paused_segment'
                ? 'text-amber-300'
                : paperMode
                ? 'text-pink-700'
                : 'text-pink-200/90'
            }`}>
              {compactStatusText}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {/* Crystal Clear HD 3kHz Toggle */}
          <button
            type="button"
            data-crystal-hd-toggle="true"
            onClick={toggleCrystalHd}
            title="Bật/tắt chế độ âm thanh phòng thu siêu rõ (lọc tạp âm + tăng rõ phụ âm 3kHz)"
            className={`h-7 px-2 rounded-lg border text-[10px] font-black inline-flex items-center gap-1 cursor-pointer transition-colors ${
              crystalHd
                ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/55'
                : paperMode
                ? 'bg-white text-slate-600 border-pink-200'
                : 'bg-white/5 text-slate-300 border-white/15'
            }`}
          >
            <Sparkles className="h-3 w-3 shrink-0" />
            <span>HD</span>
          </button>

          {/* 1-Click Download Real Crystal-Clear .WAV Audio File */}
          {(!isStrictExam || submitted) && (
            <button
              type="button"
              data-download-crystal-wav="true"
              disabled={wavBuilding}
              onClick={handleDownloadCrystalWav}
              title="Tạo & tải xuống file âm thanh phòng thu siêu rõ (.wav)"
              aria-label="Tải file âm thanh WAV siêu rõ"
              className={`h-7 px-2 rounded-lg border text-[10px] font-extrabold inline-flex items-center gap-1 cursor-pointer transition-colors disabled:opacity-50 ${
                paperMode
                  ? 'bg-white hover:bg-pink-50 text-pink-700 border-pink-200'
                  : 'bg-pink-500/15 hover:bg-pink-500/25 text-pink-100 border-pink-300/40'
              }`}
            >
              {wavBuilding ? <Loader2 className="h-3 w-3 animate-spin" /> : <Download className="h-3 w-3" />}
              <span className="hidden sm:inline">.WAV</span>
            </button>
          )}

          {isStrictExam && (
            <span className={`h-7 px-2 rounded-lg border text-[10.5px] font-mono font-extrabold inline-flex items-center justify-center ${
              canReplay
                ? paperMode ? 'bg-white text-pink-800 border-pink-200' : 'bg-white/10 text-pink-100 border-pink-300/35'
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
                ? paperMode ? 'bg-white text-pink-700 border-pink-200' : 'bg-white/10 text-pink-200 border-pink-300/35'
                : paperMode ? 'bg-slate-100 text-slate-400 border-slate-200' : 'bg-black/25 text-slate-500 border-white/10'
            }`}
          >
            {chimeEnabled ? <Bell className="h-3.5 w-3.5" /> : <BellOff className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {/* Row 2 & 3: Compact Equal-Width Mode Switcher + Segment Pills */}
      {hasMultipleSegments && (
        <div data-audio-focus-stepper="true" className="space-y-1">
          <div className={`grid grid-cols-2 rounded-xl border overflow-hidden text-[10.5px] font-extrabold ${
            paperMode ? 'bg-white border-pink-200' : 'bg-black/25 border-pink-300/25'
          }`}>
            <button
              type="button"
              onClick={() => changeFocusMode('segment')}
              className={`h-7 px-2 cursor-pointer transition-colors truncate ${
                focusMode === 'segment'
                  ? 'exam-hall-pill-active text-white'
                  : paperMode ? 'text-slate-600' : 'text-slate-300 hover:text-white'
              }`}
            >
              Theo Phần (Dừng)
            </button>
            <button
              type="button"
              onClick={() => changeFocusMode('full')}
              className={`h-7 px-2 cursor-pointer transition-colors truncate ${
                focusMode === 'full'
                  ? 'exam-hall-pill-active text-white'
                  : paperMode ? 'text-slate-600' : 'text-slate-300 hover:text-white'
              }`}
            >
              Toàn Bộ (HD)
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
                    className={`h-7 px-1 rounded-lg border text-[10.5px] font-extrabold truncate cursor-pointer transition-colors ${
                      isActive
                        ? 'bg-emerald-400 text-slate-950 border-white shadow'
                        : isNext
                        ? 'bg-pink-400/25 text-pink-100 border-pink-300/70'
                        : isDone
                        ? 'bg-emerald-950/65 text-emerald-200 border-emerald-400/45'
                        : paperMode
                        ? 'bg-white text-slate-700 border-pink-200'
                        : 'bg-white/5 text-slate-300 border-white/15 hover:border-pink-300/60'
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

      {/* Row 4: Symmetrical Equal-Height Primary Play + Speed Selector */}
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
          className={`h-8 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 border transition truncate ${
            isPlaying
              ? 'bg-rose-600 hover:bg-rose-700 text-white border-rose-300/60 cursor-pointer'
              : (isSegmentMode || canReplay)
              ? 'exam-hall-play-btn bg-[#8B1E24] text-white border-pink-300/50 shadow-sm cursor-pointer'
              : 'bg-slate-700/50 text-slate-400 border-slate-600 cursor-not-allowed'
          }`}
        >
          {isPlaying ? <Square className="h-3.5 w-3.5 fill-current shrink-0" /> : <Volume2 className="h-3.5 w-3.5 shrink-0" />}
          <span className="truncate">{primaryBtnText}</span>
        </button>

        {!speedLocked && (
          <div
            className={`h-8 grid rounded-xl border overflow-hidden text-[11px] font-bold ${
              paperMode ? 'bg-white border-pink-200' : 'bg-black/25 border-pink-300/25'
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
                    ? 'exam-hall-speed-active text-white'
                    : paperMode ? 'text-slate-700 hover:bg-pink-50' : 'text-slate-300 hover:bg-white/10'
                }`}
              >
                {sp.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Contextual Actions ONLY when actually needed */}
      {(showRepairBtn || showTranscriptBtn) && (
        <div className={showRepairBtn && showTranscriptBtn ? 'grid grid-cols-2 gap-1.5' : 'grid grid-cols-1 gap-1.5'}>
          {showRepairBtn && (
            <button
              type="button"
              disabled={healing}
              onClick={handleAutoHeal}
              className="h-8 px-3 rounded-xl border text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer bg-amber-400 text-slate-950 border-amber-300"
            >
              <Wrench className="h-3.5 w-3.5 shrink-0" />
              <span>{healing ? 'Đang sửa...' : 'Tự Sửa Âm'}</span>
            </button>
          )}

          {showTranscriptBtn && (
            <button
              type="button"
              onClick={() => setShowTranscript((v) => !v)}
              className={`h-8 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                paperMode
                  ? 'bg-white hover:bg-pink-50 text-slate-700 border-pink-200'
                  : 'bg-white/8 hover:bg-white/14 text-pink-50 border-pink-300/30'
              }`}
            >
              {showTranscript ? <EyeOff className="h-3.5 w-3.5 shrink-0" /> : <Eye className="h-3.5 w-3.5 shrink-0" />}
              <span>{showTranscript ? 'Ẩn Tape Script' : 'Xem Tape Script'}</span>
            </button>
          )}
        </div>
      )}

      {/* Row 5: Sleek Progress Track */}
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
                    ? 'bg-emerald-400'
                    : paperMode ? 'bg-pink-100' : 'bg-white/10'
                }`}
              />
            );
          })}
        </div>
      ) : (
        <div className={`h-1.5 rounded-full overflow-hidden ${paperMode ? 'bg-pink-100' : 'bg-white/10'}`}>
          <div
            className={`h-full transition-all duration-300 ${status === 'error' ? 'bg-rose-500' : 'exam-audio-progress-fill bg-amber-400'}`}
            style={{ width: `${isPlaying ? Math.max(12, progressPct) : playCount > 0 ? 100 : 0}%` }}
          />
        </div>
      )}

      {/* Interactive Tape Script */}
      {showTranscript && (!isStrictExam || submitted) && (
        <div className={`rounded-xl border p-2.5 space-y-1.5 text-xs ${
          paperMode ? 'bg-white border-pink-200 text-slate-800' : 'bg-black/35 border-pink-300/25 text-slate-100'
        }`}>
          <div className="font-bold text-[10.5px] uppercase tracking-wider text-pink-300">
            Audio Tape Script (Bấm từng câu để nghe lại)
          </div>
          {turns.map((t, idx) => (
            <button
              key={`tr-${idx}`}
              type="button"
              onClick={() => handlePlaySingleTurn(t, idx)}
              className={`w-full text-left px-2.5 py-1.5 rounded-lg border transition cursor-pointer flex items-start gap-2 ${
                idx === activeTurnIdx
                  ? 'bg-pink-500/20 border-pink-400 text-white'
                  : paperMode
                  ? 'bg-pink-50/50 border-pink-200 hover:border-pink-400 text-slate-800'
                  : 'bg-white/5 border-white/10 hover:border-pink-300/50 text-slate-100'
              }`}
            >
              <span className="font-bold text-pink-300 shrink-0">{t.speakerLabel}:</span>
              <span className="leading-relaxed">{isEn ? t.text : t.zh}</span>
            </button>
          ))}
          {transcriptVi && (
            <div className="pt-1.5 mt-1 border-t border-white/10 text-slate-300 leading-relaxed">
              <strong>Tóm tắt tiếng Việt:</strong> {transcriptVi}
            </div>
          )}
        </div>
      )}
    </div>
  );
});

export default ExamAudioPlayerBar;
