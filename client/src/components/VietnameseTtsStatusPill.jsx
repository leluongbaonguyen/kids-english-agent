import { useState, useEffect } from 'react';
import { X, AlertTriangle, Loader2 } from 'lucide-react';

const IDLE_VI_TTS_STATUS = { status: 'idle', percent: 0, message: '' };

/**
 * Global floating status pill for Vietnamese Neural TTS (MMS-TTS-VIE).
 * Renders `null` at rest (0 DOM overhead). Appears automatically whenever ANY page
 * triggers Vietnamese speech on a browser without native vi-VN voices (e.g. Chrome on Windows)
 * so the learner always sees live download / synthesis progress or clear error recovery.
 */
export default function VietnameseTtsStatusPill() {
  const [aiStatus, setAiStatus] = useState(IDLE_VI_TTS_STATUS);
  const [missingError, setMissingError] = useState('');
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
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
    window.addEventListener('kids-vi-ai-progress', onProgress);
    window.addEventListener('kids-vi-voice-missing', onMissing);
    return () => {
      window.removeEventListener('kids-vi-ai-progress', onProgress);
      window.removeEventListener('kids-vi-voice-missing', onMissing);
    };
  }, []);

  const isBusy = ['loading_runtime', 'downloading', 'compiling', 'synthesizing'].includes(aiStatus?.status);
  const isError = aiStatus?.status === 'error' || Boolean(missingError);

  if (dismissed || (!isBusy && !isError)) return null;

  const pct = Math.max(6, Math.min(100, Number(aiStatus?.percent) || 12));
  const label = isError
    ? (missingError || aiStatus?.message || 'Lỗi nạp giọng đọc tiếng Việt')
    : (aiStatus?.message || 'Đang chuẩn bị giọng đọc tiếng Việt...');

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-[calc(env(safe-area-inset-bottom,0px)+84px)] md:bottom-5 left-1/2 -translate-x-1/2 z-[999990] w-[calc(100vw-24px)] max-w-md pointer-events-auto animate-fadeIn"
    >
      <div className={`rounded-2xl border px-3.5 py-2.5 shadow-2xl space-y-1.5 ${
        isError
          ? 'bg-rose-950/95 border-rose-400/60 text-rose-100'
          : 'bg-slate-950/95 border-emerald-400/55 text-emerald-100'
      }`}>
        <div className="flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            {isError ? (
              <AlertTriangle className="h-4 w-4 text-amber-300 shrink-0" />
            ) : (
              <Loader2 className="h-4 w-4 text-emerald-300 animate-spin shrink-0" />
            )}
            <span className="font-bold truncate">🇻🇳 {label}</span>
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
              }}
              className="p-1 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 cursor-pointer"
              title={isBusy ? 'Dừng và ẩn thông báo' : 'Đóng thông báo'}
              aria-label="Đóng thông báo giọng Việt"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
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
