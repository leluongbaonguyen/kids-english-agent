import { useState, useEffect, useCallback, useRef } from 'react';
import { RefreshCw, Volume2, ShieldCheck, Calculator, Type, Clock } from 'lucide-react';
import { fetchWithTimeout } from '../services/apiClient.js';

/**
 * SecurityCaptchaBox — Cryptographic Server-Signed Visual / Math CAPTCHA Widget (v128)
 *
 * - Fetches single-use HMAC-SHA256 signed SVG challenge from `/api/v1/auth/captcha`
 * - Supports 1-tap switch between 5-character visual security code & Vietnamese math challenge
 * - Supports accessible audio readout via nativeSpeechEngine
 * - Automatically mounts Cloudflare Turnstile widget if `turnstileSiteKey` is configured on server
 */
export default function SecurityCaptchaBox({
  scope = 'login',
  refreshKey = 0,
  answer = '',
  onAnswerChange,
  onChallengeReady,
  onTurnstileToken,
  accent = 'rose'
}) {
  const [mode, setMode] = useState('code'); // 'code' | 'math'
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [challenge, setChallenge] = useState(null);
  const [remainSec, setRemainSec] = useState(180);
  const [speaking, setSpeaking] = useState(false);
  const turnstileRef = useRef(null);
  const turnstileWidgetIdRef = useRef(null);

  const loadChallenge = useCallback(async (targetMode = mode) => {
    setLoading(true);
    setErrorMsg('');
    try {
      const url = `/api/v1/auth/captcha?scope=${encodeURIComponent(scope)}&mode=${encodeURIComponent(targetMode)}&_t=${Date.now()}`;
      const res = await fetchWithTimeout(url, { method: 'GET', cache: 'no-store' }, 8000);
      const json = await res.json().catch(() => null);
      const data = json?.data || null;
      if (!res.ok || !data?.captchaToken) {
        setErrorMsg(json?.error || 'Không tải được mã bảo mật CAPTCHA. Bấm làm mới để thử lại.');
        setChallenge(null);
        onChallengeReady?.({ captchaToken: '', captchaRequired: true, wafShieldMode: 'standard' });
        return;
      }
      setChallenge(data);
      setRemainSec(Number(data.expiresInSec) || 180);
      onAnswerChange?.('');
      onChallengeReady?.({
        captchaToken: data.captchaToken,
        captchaRequired: data.captchaRequired !== false,
        wafShieldMode: data.wafShieldMode || 'standard',
        turnstileSiteKey: data.turnstileSiteKey || ''
      });
    } catch {
      setErrorMsg('Mất kết nối máy chủ CAPTCHA. Vui lòng bấm làm mới.');
      setChallenge(null);
    } finally {
      setLoading(false);
    }
  }, [mode, scope, onAnswerChange, onChallengeReady]);

  useEffect(() => {
    loadChallenge(mode);
  }, [refreshKey, mode, scope]);

  // Live TTL countdown so user sees exact expiry before hitting Submit
  useEffect(() => {
    if (!challenge?.captchaToken) return undefined;
    const id = setInterval(() => {
      setRemainSec((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [challenge?.captchaToken]);

  // Optional Cloudflare Turnstile explicit render when backend supplies turnstileSiteKey
  useEffect(() => {
    const siteKey = String(challenge?.turnstileSiteKey || '').trim();
    if (!siteKey || !turnstileRef.current || typeof window === 'undefined') return undefined;
    let cancelled = false;
    const mountWidget = () => {
      if (cancelled || !window.turnstile || !turnstileRef.current) return;
      try {
        if (turnstileWidgetIdRef.current !== null) {
          window.turnstile.remove(turnstileWidgetIdRef.current);
        }
        turnstileWidgetIdRef.current = window.turnstile.render(turnstileRef.current, {
          sitekey: siteKey,
          action: scope,
          theme: 'dark',
          callback: (tok) => onTurnstileToken?.(tok || ''),
          'expired-callback': () => onTurnstileToken?.('')
        });
      } catch {}
    };
    if (window.turnstile) {
      mountWidget();
    } else if (!document.querySelector('script[data-cf-turnstile="true"]')) {
      const s = document.createElement('script');
      s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      s.async = true;
      s.defer = true;
      s.dataset.cfTurnstile = 'true';
      s.onload = mountWidget;
      document.head.appendChild(s);
    }
    return () => {
      cancelled = true;
    };
  }, [challenge?.turnstileSiteKey, scope, onTurnstileToken]);

  const handleReadAudio = async () => {
    if (!challenge?.audioTextVi || speaking) return;
    setSpeaking(true);
    try {
      const mod = await import('../services/nativeSpeechEngine.js');
      await mod.speakNativeText(challenge.audioTextVi, { lang: 'vi-VN' });
    } catch {} finally {
      setSpeaking(false);
    }
  };

  if (challenge && challenge.captchaRequired === false) {
    return (
      <div
        data-security-captcha-box="true"
        className="rounded-2xl border border-emerald-400/35 bg-emerald-950/35 px-3 py-2 flex items-center justify-between gap-2 text-[11px] text-emerald-200"
      >
        <span className="inline-flex items-center gap-1.5 font-bold">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span>Siêu Tường Lửa Edge WAF đang bảo vệ trực tiếp</span>
        </span>
        <span className="font-mono text-[10px] text-emerald-300/90 uppercase">{challenge.wafShieldMode || 'standard'}</span>
      </div>
    );
  }

  const borderTone = accent === 'amber'
    ? 'border-amber-400/45 bg-slate-950/85'
    : 'border-amber-300/45 bg-slate-950/85';

  return (
    <div
      data-security-captcha-box="true"
      data-captcha-scope={scope}
      className={`rounded-2xl border ${borderTone} p-3 space-y-2.5 text-xs`}
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <div className="flex items-center gap-1.5 text-[11px] font-black text-amber-200">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span>MÃ BẢO MẬT CAPTCHA CHỐNG BOT</span>
        </div>
        <div className="flex items-center gap-1">
          <span
            className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md font-mono text-[10px] font-black border ${
              remainSec <= 25
                ? 'bg-rose-500/20 border-rose-400/50 text-rose-200'
                : 'bg-emerald-500/15 border-emerald-400/35 text-emerald-200'
            }`}
          >
            <Clock className="w-2.5 h-2.5" />
            <span>{remainSec}s</span>
          </span>
          <button
            type="button"
            onClick={() => setMode((m) => (m === 'code' ? 'math' : 'code'))}
            className="px-2 py-0.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-white/15 text-[10px] font-black text-amber-200 inline-flex items-center gap-1 cursor-pointer"
            title="Chuyển đổi giữa mã chữ bảo mật và câu hỏi toán học"
          >
            {mode === 'code' ? <Calculator className="w-3 h-3" /> : <Type className="w-3 h-3" />}
            <span>{mode === 'code' ? 'Toán' : 'Ký tự'}</span>
          </button>
          <button
            type="button"
            onClick={handleReadAudio}
            disabled={speaking || !challenge?.audioTextVi}
            className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-white/15 text-cyan-200 disabled:opacity-40 cursor-pointer"
            title="Nghe đọc mã CAPTCHA"
            aria-label="Nghe đọc mã CAPTCHA"
          >
            <Volume2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            data-security-captcha-refresh="true"
            onClick={() => loadChallenge(mode)}
            disabled={loading}
            className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-white/15 text-amber-200 disabled:opacity-40 cursor-pointer"
            title="Tải mã CAPTCHA mới"
            aria-label="Tải mã CAPTCHA mới"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* SVG Challenge Image + Input Row */}
      <div className="grid grid-cols-1 sm:grid-cols-[1.15fr_1fr] gap-2 items-center">
        <div className="relative h-[62px] rounded-xl overflow-hidden border border-amber-300/45 bg-[#2a0714] flex items-center justify-center">
          {loading ? (
            <span className="text-[11px] font-bold text-amber-200">⏳ Đang ký mã HMAC...</span>
          ) : challenge?.svgDataUri ? (
            <img
              src={challenge.svgDataUri}
              alt="Mã bảo mật CAPTCHA"
              data-security-captcha-img="true"
              className="w-full h-full object-contain select-none pointer-events-none"
              draggable={false}
            />
          ) : (
            <button
              type="button"
              onClick={() => loadChallenge(mode)}
              className="text-[11px] font-bold text-rose-200 underline cursor-pointer px-2"
            >
              Bấm tải lại mã CAPTCHA
            </button>
          )}
        </div>

        <div className="space-y-1">
          <input
            type="text"
            value={answer}
            onChange={(e) => onAnswerChange?.(e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 8))}
            data-security-captcha-input="true"
            autoComplete="off"
            spellCheck={false}
            placeholder={mode === 'math' ? 'Nhập kết quả...' : 'Nhập 5 ký tự...'}
            className="w-full h-[42px] px-3 rounded-xl border border-amber-300/45 bg-slate-900 text-white font-mono font-black tracking-[0.22em] text-center text-sm uppercase focus:outline-none focus:border-amber-300 select-text"
          />
          <div className="text-[9.5px] text-slate-400 flex items-center justify-between px-0.5">
            <span>{mode === 'math' ? 'Tính kết quả số' : 'Không phân biệt hoa/thường'}</span>
            <span className="text-emerald-400 font-mono font-bold">1-USE HMAC</span>
          </div>
        </div>
      </div>

      {remainSec === 0 && (
        <div className="text-[10.5px] font-bold text-rose-300 flex items-center justify-between gap-2">
          <span>⏰ Mã CAPTCHA đã hết hạn.</span>
          <button
            type="button"
            onClick={() => loadChallenge(mode)}
            className="underline text-amber-300 font-black cursor-pointer"
          >
            Lấy mã mới ngay
          </button>
        </div>
      )}

      {errorMsg && (
        <div className="text-[10.5px] font-bold text-rose-300">{errorMsg}</div>
      )}

      {challenge?.turnstileSiteKey && (
        <div ref={turnstileRef} className="pt-1 flex justify-center" />
      )}
    </div>
  );
}
