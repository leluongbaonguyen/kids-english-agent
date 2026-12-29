import { useState, useMemo, useCallback, useEffect } from 'react';
import {
  ShieldCheck,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  Shield,
  AlertTriangle,
  Info,
  ShieldAlert,
  Sparkles
} from 'lucide-react';
import { DeviceIcon, formatShortTime } from './DeviceIcon.jsx';
import { ThemeMascotArt, useActiveLayoutMotif } from './ThemeMascotArt.jsx';
import { ThemeModeToggle } from './ThemeModeToggle.jsx';
import { NewYear2027AuthBanner, NewYear2027MascotArt } from './NewYear2027FestiveLayer.jsx';
import { isNewYearThemeEnabled, subscribeNewYearTheme } from '../services/newYearThemeEngine.js';
import SecurityCaptchaBox from './SecurityCaptchaBox.jsx';
import { THREE_ACTOR_PROFILES } from '../services/roleRealtimeSync.js';
import { extractApiErrorMessage, fetchWithTimeout } from '../services/apiClient.js';
import {
  getDeviceProfile,
  getDeviceHeaders,
  getRememberedLogin,
  setRememberedLogin,
  purgeLegacyPlaintextSecrets
} from '../services/deviceIdentity.js';

export default function AuthGateScreen({ onLoginSuccess, onGoToIntro, addToast }) {
  const [selectedActor, setSelectedActor] = useState('student'); // 'student' | 'teacher' | 'parent'
  const [strictRolePortal, setStrictRolePortal] = useState(false);
  const [username, setUsername] = useState(() => {
    purgeLegacyPlaintextSecrets();
    return getRememberedLogin();
  });
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);
  const [rememberLogin, setRememberLogin] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [remainingAttempts, setRemainingAttempts] = useState(null);
  const [deviceLimitInfo, setDeviceLimitInfo] = useState(null);

  // Server-Signed HMAC CAPTCHA + Optional Cloudflare Turnstile + Bot Honeypot
  const [captchaToken, setCaptchaToken] = useState('');
  const [captchaAnswer, setCaptchaAnswer] = useState('');
  const [captchaRequired, setCaptchaRequired] = useState(true);
  const [wafShieldMode, setWafShieldMode] = useState('standard');
  const [captchaRefreshKey, setCaptchaRefreshKey] = useState(0);
  const [turnstileToken, setTurnstileToken] = useState('');
  const [honeypotVal, setHoneypotVal] = useState('');

  const deviceProfile = useMemo(() => getDeviceProfile(), []);
  const activeMotif = useActiveLayoutMotif();
  const [newYearOn, setNewYearOn] = useState(() => isNewYearThemeEnabled());

  useEffect(() => {
    return subscribeNewYearTheme((enabled) => setNewYearOn(Boolean(enabled)));
  }, []);
  const activeActorMeta = useMemo(
    () => THREE_ACTOR_PROFILES.find((a) => a.id === selectedActor) || THREE_ACTOR_PROFILES[0],
    [selectedActor]
  );

  const handleChallengeReady = useCallback((info) => {
    setCaptchaToken(info?.captchaToken || '');
    setCaptchaRequired(info?.captchaRequired !== false);
    if (info?.wafShieldMode) setWafShieldMode(info.wafShieldMode);
  }, []);

  const handlePasswordKeyState = (ev) => {
    try {
      setCapsLockOn(Boolean(ev.getModifierState && ev.getModifierState('CapsLock')));
    } catch {}
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setDeviceLimitInfo(null);
    setRemainingAttempts(null);

    const cleanId = username.trim();
    if (!cleanId) {
      setErrorMsg('Vui lòng nhập email hoặc tên đăng nhập do Quản trị viên cấp.');
      return;
    }
    if (!password) {
      setErrorMsg('Vui lòng nhập mật khẩu bảo mật.');
      return;
    }
    if (captchaRequired && !captchaAnswer.trim()) {
      setErrorMsg('Vui lòng nhập mã xác thực CAPTCHA chống bot hiển thị phía dưới.');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetchWithTimeout('/api/v1/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getDeviceHeaders()
        },
        body: JSON.stringify({
          email: cleanId,
          username: cleanId,
          password,
          expectedRole: selectedActor,
          strictRolePortal,
          captchaToken,
          captchaAnswer: captchaAnswer.trim(),
          turnstileToken,
          _hp: honeypotVal,
          deviceId: deviceProfile.deviceId,
          deviceName: deviceProfile.deviceName,
          browser: deviceProfile.browser,
          os: deviceProfile.os,
          deviceType: deviceProfile.deviceType
        })
      }, 10000);

      const ct = (response.headers.get('content-type') || '').toLowerCase();
      if (!ct.includes('application/json')) {
        setErrorMsg('Không thể kết nối máy chủ xác thực. Vui lòng kiểm tra kết nối mạng và thử lại.');
        return;
      }

      const result = await response.json().catch(() => null);
      const errCode = result?.code || result?.error?.code || '';

      if (response.status === 409 && errCode === 'MAX_DEVICES_REACHED') {
        const limitData = result?.data || result?.error?.details || {};
        setDeviceLimitInfo({
          maxDevices: limitData.maxDevices || 5,
          activeCount: limitData.activeCount || 5,
          activeDevices: Array.isArray(limitData.activeDevices) ? limitData.activeDevices : []
        });
        const msg = extractApiErrorMessage(result, 'Tài khoản đã đạt giới hạn tối đa 5 thiết bị đăng nhập cùng lúc.');
        setErrorMsg(msg);
        addToast?.(`⛔ ${msg}`, 'error');
        setCaptchaRefreshKey((k) => k + 1);
        return;
      }

      if (!response.ok || (!result?.success && !result?.ok) || !result?.data?.token) {
        const rem = result?.data?.remainingAttempts;
        if (typeof rem === 'number') setRemainingAttempts(rem);
        if (errCode === 'ROLE_PORTAL_MISMATCH' && result?.data?.actualRole) {
          setSelectedActor(result.data.actualRole);
        }
        const msg = extractApiErrorMessage(result, 'Tài khoản hoặc mật khẩu không chính xác.');
        setErrorMsg(msg);
        addToast?.(`❌ ${msg}`, 'error');
        // Always rotate single-use HMAC CAPTCHA token after any failed attempt
        setCaptchaRefreshKey((k) => k + 1);
        return;
      }

      const user = result.data.user || {};
      setRememberedLogin(cleanId, rememberLogin);
      const actorId = user.username || user.id || 'learner';
      setPassword('');
      setCaptchaAnswer('');

      const roleNameVi = user.role === 'teacher'
        ? 'Giáo Viên'
        : user.role === 'parent'
          ? 'Phụ Huynh'
          : user.role === 'admin'
            ? 'Siêu Quản Trị'
            : 'Học Viên';

      if (user.mustChangePassword) {
        addToast?.('🔐 Đăng nhập thành công! Vui lòng đổi mật khẩu mới trong lần đăng nhập đầu tiên.', 'info');
      } else {
        const slotInfo = result.data.maxDevices
          ? ` (Thiết bị ${result.data.activeDevicesCount || 1}/${result.data.maxDevices})`
          : '';
        addToast?.(`🎉 Xác thực Tác Nhân ${roleNameVi}: ${user.displayName || user.name || user.username}!${slotInfo}`, 'success');
      }
      onLoginSuccess(actorId, user, result.data.token);
    } catch {
      setErrorMsg('Không thể kết nối máy chủ xác thực trực tuyến. Vui lòng kiểm tra Internet và thử lại.');
      addToast?.('❌ Mất kết nối máy chủ xác thực.', 'error');
      setCaptchaRefreshKey((k) => k + 1);
    } finally {
      setIsSubmitting(false);
    }
  };

  const actorGradient = selectedActor === 'teacher'
    ? 'from-emerald-500 via-teal-600 to-amber-500'
    : selectedActor === 'parent'
      ? 'from-amber-500 via-rose-500 to-purple-600'
      : 'from-rose-600 via-pink-500 to-amber-500';

  return (
    <div
      data-viewport-modal="true"
      className="auth-gate-backdrop viewport-modal-backdrop fixed inset-0 z-[999920] flex items-center justify-center bg-slate-950/30 p-3 sm:p-4 pt-[max(env(safe-area-inset-top,0px),12px)] pb-[max(env(safe-area-inset-bottom,0px),12px)] animate-fadeIn select-none"
    >
      <div className="viewport-modal-panel studio-surface relative w-full max-w-lg max-h-[95dvh] overflow-y-auto custom-scrollbar rounded-[24px] sm:rounded-3xl p-4 sm:p-6 text-white shadow-2xl space-y-3.5 sm:space-y-4 border-2 border-amber-300/60">
        {/* TOP BAR: SECURITY SHIELD BADGE + THEME TOGGLE */}
        <div className="flex items-center justify-between gap-2 -mb-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/45 text-emerald-200 text-[10px] font-black">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>SIÊU TƯỜNG LỬA WAF ({String(wafShieldMode).toUpperCase()})</span>
          </div>
          <ThemeModeToggle variant="pill" size="sm" addToast={addToast} showLabelOnMobile />
        </div>

        {/* LOGO & SCHOLARLY TÂN XUÂN HEADER */}
        <div className="text-center space-y-2 flex flex-col items-center">
          <div className="relative flex items-center justify-center w-[72px] h-[72px]">
            {newYearOn ? (
              <NewYear2027MascotArt size={70} animated={true} showAura={true} />
            ) : (
              <ThemeMascotArt motifId={activeMotif.mascot50Id || activeMotif.id} size={64} showGlow />
            )}
          </div>
          <NewYear2027AuthBanner />
          <h1 className="text-xl sm:text-2xl font-black font-heading text-white tracking-wide">
            KIDS ACADEMY PRO
          </h1>
        </div>

        {/* CLEAR 3-ACTOR PORTAL SEPARATION SELECTOR */}
        <div
          data-auth-3-actor-selector="true"
          className="rounded-2xl bg-slate-950/75 border border-amber-300/35 p-2.5 space-y-2"
        >
          <div className="flex items-center justify-between gap-2 text-[10px] font-black uppercase tracking-wider text-amber-300">
            <span className="inline-flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              <span>Chọn Đúng Tác Nhân Đăng Nhập (Tách Biệt · Đồng Bộ Tức Thì)</span>
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {THREE_ACTOR_PROFILES.map((actor) => {
              const active = selectedActor === actor.id;
              const activeCls = actor.id === 'teacher'
                ? 'bg-emerald-600/35 border-emerald-300 text-emerald-100 shadow-md'
                : actor.id === 'parent'
                  ? 'bg-amber-600/35 border-amber-300 text-amber-100 shadow-md'
                  : 'bg-rose-600/35 border-pink-300 text-pink-100 shadow-md';
              return (
                <button
                  key={actor.id}
                  type="button"
                  data-auth-actor-tab={actor.id}
                  aria-pressed={active}
                  onClick={() => {
                    setSelectedActor(actor.id);
                    setErrorMsg('');
                  }}
                  className={`py-2 px-2 rounded-xl border text-center transition cursor-pointer ${
                    active ? activeCls : 'bg-slate-900/80 border-white/10 text-slate-300 hover:border-amber-300/40'
                  }`}
                >
                  <div className="text-base leading-none">{actor.emoji}</div>
                  <div className="text-[11px] font-black mt-1">{actor.shortLabel}</div>
                  <div className="text-[9px] opacity-80 font-bold">{actor.badge}</div>
                </button>
              );
            })}
          </div>
          <p className="text-[10.5px] text-amber-100/90 leading-snug px-0.5">
            <strong>{activeActorMeta.emoji} Cổng {activeActorMeta.label}:</strong> {activeActorMeta.portalSummary}
          </p>
        </div>

        {/* LOGIN FORM WITH HONEYPOT + CAPSLOCK + HMAC CAPTCHA */}
        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          {/* Invisible Bot Honeypot Trap (NEVER filled by humans) */}
          <div className="hidden" aria-hidden="true">
            <label htmlFor="ka-auth-hp">Website</label>
            <input
              id="ka-auth-hp"
              name="website_url"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={honeypotVal}
              onChange={(e) => setHoneypotVal(e.target.value)}
            />
          </div>

          <div>
            <label className="text-slate-200 font-bold block mb-1">
              Tên đăng nhập hoặc Email ({activeActorMeta.label}):
            </label>
            <div className="relative">
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                placeholder="Nhập tài khoản được Quản trị viên cấp..."
                className="w-full py-2.5 sm:py-3 pl-10 pr-3.5 rounded-2xl border border-slate-700 bg-slate-950 text-white font-bold focus:outline-none focus:border-amber-300 select-text"
              />
              <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-amber-300/80" />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-slate-200 font-bold">Mật khẩu bảo mật:</label>
              {capsLockOn && (
                <span className="inline-flex items-center gap-1 text-[10px] font-black text-amber-300">
                  <ShieldAlert className="w-3 h-3" />
                  Đang bật Caps Lock!
                </span>
              )}
            </div>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyUp={handlePasswordKeyState}
                onKeyDown={handlePasswordKeyState}
                autoComplete="current-password"
                placeholder="••••••••"
                className="w-full py-2.5 sm:py-3 pl-10 pr-10 rounded-2xl border border-slate-700 bg-slate-950 text-white font-bold focus:outline-none focus:border-amber-300 select-text"
              />
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-amber-300/80" />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                title={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu khi nhập'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* SERVER-SIGNED CRYPTOGRAPHIC CAPTCHA WIDGET */}
          <SecurityCaptchaBox
            scope="login"
            refreshKey={captchaRefreshKey}
            answer={captchaAnswer}
            onAnswerChange={setCaptchaAnswer}
            onChallengeReady={handleChallengeReady}
            onTurnstileToken={setTurnstileToken}
          />

          <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-slate-300">
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={rememberLogin}
                onChange={(e) => setRememberLogin(e.target.checked)}
                className="accent-amber-400 w-3.5 h-3.5"
              />
              <span>Ghi nhớ tên (ẩn MK)</span>
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer" title="Nếu bật, hệ thống chỉ cho phép đăng nhập tài khoản đúng vai trò đang chọn ở trên">
              <input
                type="checkbox"
                checked={strictRolePortal}
                onChange={(e) => setStrictRolePortal(e.target.checked)}
                className="accent-emerald-400 w-3.5 h-3.5"
              />
              <span>Khóa chặt cổng {activeActorMeta.shortLabel}</span>
            </label>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-2xl bg-rose-950/90 border border-rose-500/60 text-rose-100 text-[11.5px] font-bold space-y-1 leading-snug">
              <div className="flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
              {typeof remainingAttempts === 'number' && remainingAttempts > 0 && (
                <div className="text-[10px] text-amber-200 pl-6">
                  🔒 Bảo vệ chống dò mật khẩu: còn <strong>{remainingAttempts}</strong> lần thử trước khi khóa tạm tự động.
                </div>
              )}
            </div>
          )}

          {deviceLimitInfo && (
            <div className="p-3.5 rounded-2xl bg-slate-950/95 border border-amber-400/50 space-y-2.5 text-[11px]">
              <div className="flex items-center justify-between text-amber-200 font-black">
                <span>📱 Đã dùng hết suất thiết bị</span>
                <span className="px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/40 font-mono-code">
                  {deviceLimitInfo.activeCount}/{deviceLimitInfo.maxDevices}
                </span>
              </div>
              <div className="space-y-1.5 max-h-36 overflow-y-auto custom-scrollbar">
                {deviceLimitInfo.activeDevices.map((dev, idx) => (
                  <div key={dev.id || idx} className="p-2 rounded-xl bg-slate-900 border border-white/10 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <DeviceIcon type={dev.deviceType} />
                      <div className="min-w-0">
                        <div className="font-bold text-white truncate">{dev.deviceName}</div>
                        <div className="text-[10px] text-slate-400">
                          Hoạt động: {formatShortTime(dev.lastSeenAt)}
                          {dev.ipAddress ? ` • ${dev.ipAddress}` : ''}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-[10px] text-slate-300 leading-relaxed">
                Hãy đăng xuất bớt trên 1 thiết bị cũ hoặc nhờ Quản trị viên thu hồi phiên từ xa.
              </p>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className={`btn-3d-kawaii w-full py-3.5 rounded-2xl bg-gradient-to-r ${actorGradient} disabled:opacity-60 text-white font-black text-sm flex items-center justify-center gap-2 cursor-pointer border border-amber-200/50 shadow-lg`}
          >
            <Shield className="h-4 w-4" />
            <span>{isSubmitting ? '⏳ ĐANG XÁC THỰC BẢO MẬT...' : `XÁC THỰC VÀO CỔNG ${activeActorMeta.label.toUpperCase()}`}</span>
            {!isSubmitting && <ArrowRight className="h-4 w-4" />}
          </button>
        </form>

        {/* NOTICE: ADMIN-ONLY PROVISIONING & SECURITY STACK TELEMETRY */}
        <div className="p-3 rounded-2xl bg-slate-950/80 border border-amber-300/25 text-[10.5px] text-slate-300 space-y-1.5 leading-relaxed">
          <div className="flex items-start gap-2">
            <Info className="h-3.5 w-3.5 text-amber-300 shrink-0 mt-0.5" />
            <span>
              Hệ thống không hỗ trợ tự đăng ký. Cần cấp tài khoản <strong className="text-white">Học Viên · Giáo Viên · Phụ Huynh</strong> hoặc đặt lại mật khẩu? Liên hệ <strong className="text-amber-200">Quản Trị Viên</strong>.
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-1 text-[10px] text-slate-400 pt-1 border-t border-white/10">
            <span className="truncate">Thiết bị: <strong className="text-cyan-200">{deviceProfile.deviceName}</strong></span>
            <span className="text-emerald-400 font-mono-code font-bold shrink-0">WAF • CAPTCHA • PBKDF2-100K • JWT</span>
          </div>
        </div>

        {/* FOOTER */}
        {onGoToIntro && (
          <div className="flex justify-center border-t border-white/10 pt-2.5">
            <button
              type="button"
              onClick={onGoToIntro}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-gradient-to-r from-rose-600/25 via-amber-500/20 to-pink-500/25 hover:from-rose-600/40 hover:to-amber-500/35 border border-amber-300/50 text-xs text-amber-100 font-black transition cursor-pointer shadow"
            >
              <span>🎬</span>
              <span>Xem Video &amp; Trang Giới Thiệu Tân Xuân</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
