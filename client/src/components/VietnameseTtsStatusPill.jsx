import { useState, useEffect, useRef } from 'react';
import { X, AlertTriangle, Loader2, CheckCircle2, RefreshCw } from 'lucide-react';

const AUDIO_HEALTH_EVENT_NAME = 'kids-audio-health-changed';
const IDLE_VI_TTS_STATUS = { status: 'idle', percent: 0, message: '' };

/**
 * Global floating Audio Auto-Heal & Vietnamese Neural TTS status pill.
 * Renders `null` at rest (0 DOM overhead). Appears automatically ONLY when:
 *  1. The Audio Self-Healer automatically recovered a broken/stuck playback engine (auto-hides in 3.6s),
 *  2. All automatic playback tiers failed and need 1 click to hard-reset & unlock OS/browser audio, OR
 *  3. Vietnamese Local AI (MMS-TTS-VIE) is downloading/synthesizing on browsers without native vi-VN voices.
 */
export default function VietnameseTtsStatusPill() {
  const [aiStatus, setAiStatus] = useState(IDLE_VI_TTS_STATUS);
  const [missingError, setMissingError] = useState('');
  const [audioHealth, setAudioHealth] = useState(null);
  const [isRepairing, setIsRepairing] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const autoHideTimerRef = useRef(null);

  useEffect(() => {
    const clearAutoHide = () => {
      if (autoHideTimerRef.current) {
        clearTimeout(autoHideTimerRef.current);
        autoHideTimerRef.current = null;
      }
    };

    const onProgress = (e) => {
      const detail = e?.detail;
      if (!detail) return;
      setAiStatus(detail);
      if (['loading_runtime', 'downloading', 'compiling', 'synthesizing', 'error'].includes(detail.status)) {
        setDismissed(false);
        if (detail.status !== 'error') setMissingError('');
      }
    };
    const onMissing = (e) => {
      const msg = e?.detail?.error || 'Không thể phát giọng Việt — kiểm tra mạng hoặc mở bằng Microsoft Edge.';
      setMissingError(msg);
      setDismissed(false);
    };
    const onAudioHealth = (e) => {
      const detail = e?.detail;
      if (!detail) return;
      clearAutoHide();
      if (detail.status === 'healthy') {
        setAudioHealth(null);
        return;
      }
      setAudioHealth(detail);
      setDismissed(false);
      if (detail.status === 'healed') {
        autoHideTimerRef.current = setTimeout(() => {
          setAudioHealth((cur) => (cur?.status === 'healed' ? null : cur));
        }, 3800);
      }
    };

    window.addEventListener('kids-vi-ai-progress', onProgress);
    window.addEventListener('kids-vi-voice-missing', onMissing);
    window.addEventListener(AUDIO_HEALTH_EVENT_NAME, onAudioHealth);
    return () => {
      clearAutoHide();
      window.removeEventListener('kids-vi-ai-progress', onProgress);
      window.removeEventListener('kids-vi-voice-missing', onMissing);
      window.removeEventListener(AUDIO_HEALTH_EVENT_NAME, onAudioHealth);
    };
  }, []);

  const handleOneClickRepair = async () => {
    if (isRepairing) return;
    setIsRepairing(true);
    try {
      const mod = await import('../services/nativeSpeechEngine.js');
      if (audioHealth?.status === 'muted_warning') {
        mod.updateMasterAudioControls?.({ volume: 1.0, lang: 'both', syncBoth: true });
      }
      if (audioHealth?.canReplayLast && typeof mod.replayLastFailedSpeech === 'function') {
        await mod.replayLastFailedSpeech();
      } else {
        mod.resetAudioSubsystemsAndHeal?.({ clearCaches: true });
      }
    } finally {
      setIsRepairing(false);
    }
  };

  const isBusy = ['loading_runtime', 'downloading', 'compiling', 'synthesizing'].includes(aiStatus?.status);
  const isViError = aiStatus?.status === 'error' || Boolean(missingError);
  const isMutedWarning = audioHealth?.status === 'muted_warning';
  const isAudioFailed = audioHealth?.status === 'failed';
  const isAudioHealed = audioHealth?.status === 'healed' && Boolean(audioHealth?.lastHealActionVi);

  if (dismissed || (!isBusy && !isViError && !isAudioFailed && !isMutedWarning && !isAudioHealed)) return null;

  const pct = Math.max(6, Math.min(100, Number(aiStatus?.percent) || 12));
  const showErrorStyle = isViError || isAudioFailed || isMutedWarning;
  const label = isMutedWarning
    ? (audioHealth.lastErrorVi || 'Âm lượng giọng đọc đang tắt ở 0% — bấm "Bật Loa 100%" ngay!')
    : isAudioFailed
    ? (audioHealth.lastErrorVi || 'Phát âm thanh đang bị lỗi — bấm Tự sửa & Đọc lại ngay!')
    : isViError
    ? `🇻🇳 ${missingError || aiStatus?.message || 'Lỗi nạp giọng đọc tiếng Việt'}`
    : isBusy
    ? `🇻🇳 ${aiStatus?.message || 'Đang chuẩn bị giọng đọc tiếng Việt...'}`
    : `Tự sửa âm thanh: ${audioHealth?.lastHealActionVi || 'Đã khôi phục giọng đọc!'}`;

  return (
    <div
      role="status"
      aria-live="polite"
      data-audio-auto-heal-pill="true"
      className="fixed bottom-[calc(env(safe-area-inset-bottom,0px)+84px)] md:bottom-5 left-1/2 -translate-x-1/2 z-[999990] w-[calc(100vw-24px)] max-w-md pointer-events-auto animate-fadeIn"
    >
      <div
        className={`rounded-2xl border px-3.5 py-2.5 shadow-2xl space-y-2 ${
          showErrorStyle
            ? 'bg-rose-950/95 border-rose-400/60 text-rose-100'
            : 'bg-slate-950/95 border-emerald-400/55 text-emerald-100'
        }`}
      >
        <div className="flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            {showErrorStyle ? (
              <AlertTriangle className="h-4 w-4 text-amber-300 shrink-0" />
            ) : isBusy ? (
              <Loader2 className="h-4 w-4 text-emerald-300 animate-spin shrink-0" />
            ) : (
              <CheckCircle2 className="h-4 w-4 text-emerald-300 shrink-0" />
            )}
            <span className="font-bold leading-snug">{label}</span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {isBusy && aiStatus?.percent > 0 && aiStatus?.status === 'downloading' && (
              <span className="font-mono-code text-[11px] font-black text-cyan-300">{aiStatus.percent}%</span>
            )}
            <button
              type="button"
              onClick={() => {
                if (isBusy) {
                  import('../services/nativeSpeechEngine.js').then((m) => m.stopSpeaking?.()).catch(() => {});
                }
                setDismissed(true);
                setMissingError('');
                setAudioHealth(null);
              }}
              className="p-1 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 cursor-pointer"
              title={isBusy ? 'Dừng và ẩn thông báo' : 'Đóng thông báo'}
              aria-label="Đóng thông báo âm thanh"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {(isAudioFailed || isViError || isMutedWarning) && (
          <div className="flex items-center justify-end gap-2 pt-0.5">
            <button
              type="button"
              data-audio-auto-heal-retry-btn="true"
              disabled={isRepairing}
              onClick={handleOneClickRepair}
              className="px-3 py-1 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-[11px] font-black inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60 transition shadow"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isRepairing ? 'animate-spin' : ''}`} />
              <span>
                {isRepairing
                  ? 'Đang tự sửa…'
                  : isMutedWarning
                    ? '🔊 Bật Loa 100% & Đọc lại'
                    : 'Tự sửa & Đọc lại ngay'}
              </span>
            </button>
          </div>
        )}

        {isBusy && (
          <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-cyan-400 to-amber-300 transition-all duration-300"
              style={{ width: `${aiStatus?.status === 'synthesizing' ? 100 : pct}%` }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
