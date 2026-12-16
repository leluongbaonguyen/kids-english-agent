import { useState, useMemo } from 'react';
import {
  ShieldCheck,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  Shield,
  Monitor,
  Smartphone,
  Tablet,
  AlertTriangle,
  Info
} from 'lucide-react';
import { extractApiErrorMessage, fetchWithTimeout } from '../services/apiClient.js';
import {
  getDeviceProfile,
  getDeviceHeaders,
  getRememberedLogin,
  setRememberedLogin,
  purgeLegacyPlaintextSecrets
} from '../services/deviceIdentity.js';

function DeviceIcon({ type }) {
  if (type === 'mobile') return <Smartphone className="h-4 w-4 text-cyan-300 shrink-0" />;
  if (type === 'tablet') return <Tablet className="h-4 w-4 text-purple-300 shrink-0" />;
  return <Monitor className="h-4 w-4 text-amber-300 shrink-0" />;
}

function formatShortTime(iso) {
  if (!iso) return 'Vừa xong';
  try {
    return new Date(iso).toLocaleString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: '2-digit'
    });
  } catch {
    return String(iso);
  }
}

export default function AuthGateScreen({ onLoginSuccess, onGoToIntro, onOpenAdminLogin, addToast }) {
  const [username, setUsername] = useState(() => {
    purgeLegacyPlaintextSecrets();
    return getRememberedLogin();
  });
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberLogin, setRememberLogin] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [deviceLimitInfo, setDeviceLimitInfo] = useState(null);

  const deviceProfile = useMemo(() => getDeviceProfile(), []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setDeviceLimitInfo(null);

    const cleanId = username.trim();
    if (!cleanId) {
      setErrorMsg('Vui lòng nhập email hoặc tên đăng nhập do Quản trị viên cấp.');
      return;
    }
    if (!password) {
      setErrorMsg('Vui lòng nhập mật khẩu bảo mật.');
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
        return;
      }

      if (!response.ok || (!result?.success && !result?.ok) || !result?.data?.token) {
        const msg = extractApiErrorMessage(result, 'Tài khoản hoặc mật khẩu không chính xác.');
        setErrorMsg(msg);
        addToast?.(`❌ ${msg}`, 'error');
        return;
      }

      const user = result.data.user || {};
      setRememberedLogin(cleanId, rememberLogin);
      // Persist v5_user_info BEFORE v5_auth_token so Vault hook sees mustChangePassword accurately
      localStorage.setItem('v5_user_info', JSON.stringify(user));
      localStorage.setItem('kids_authenticated', 'true');
      localStorage.setItem('v5_auth_token', result.data.token);

      const actorId = user.username || user.id || 'learner';
      localStorage.setItem('kids_active_actor', actorId);
      setPassword('');

      if (user.mustChangePassword) {
        addToast?.('🔐 Đăng nhập thành công! Vui lòng đổi mật khẩu mới trong lần đăng nhập đầu tiên.', 'info');
      } else {
        const slotInfo = result.data.maxDevices
          ? ` (Thiết bị ${result.data.activeDevicesCount || 1}/${result.data.maxDevices})`
          : '';
        addToast?.(`🎉 Chào mừng ${user.displayName || user.name || user.username}!${slotInfo}`, 'success');
      }
      onLoginSuccess(actorId, user, result.data.token);
    } catch {
      setErrorMsg('Không thể kết nối máy chủ xác thực trực tuyến. Vui lòng kiểm tra Internet và thử lại.');
      addToast?.('❌ Mất kết nối máy chủ xác thực.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      data-viewport-modal="true"
      className="viewport-modal-backdrop fixed inset-0 z-[999920] flex items-center justify-center bg-slate-950/60 backdrop-blur-md p-3 sm:p-4 pt-[max(env(safe-area-inset-top,0px),12px)] pb-[max(env(safe-area-inset-bottom,0px),12px)] animate-fadeIn select-none"
    >
      <div className="viewport-modal-panel studio-surface relative w-full max-w-md max-h-[92dvh] overflow-y-auto custom-scrollbar rounded-3xl p-5 sm:p-7 text-white shadow-2xl space-y-5 border-2 border-pink-300/45">
        {/* LOGO & TITLE */}
        <div className="text-center space-y-2.5 flex flex-col items-center">
          <div className="relative flex items-center justify-center w-20 h-20">
            <div className="holo-3d-ring absolute inset-0 rounded-full border-2 border-pink-300/65 shadow-[0_0_22px_rgba(244,114,182,0.5)]" />
            <div className="holo-3d-ring-alt absolute inset-1 rounded-full border-2 border-cyan-300/55 shadow-[0_0_20px_rgba(56,189,248,0.4)]" />
            <div className="icon-3d-float relative w-14 h-14 rounded-2xl overflow-hidden shadow-xl border-2 border-white/80">
              <img src="/icons/icon-192.png" alt="Kids Academy 3D" className="w-full h-full object-cover" />
            </div>
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-[10.5px] font-black tracking-wide">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>ĐĂNG NHẬP BẢO MẬT • TỐI ĐA 5 THIẾT BỊ</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black font-heading text-white tracking-wide">
            KIDS ACADEMY PRO
          </h1>
          <p className="text-xs text-slate-300 font-medium leading-relaxed">
            Vui lòng đăng nhập bằng tài khoản do <strong className="text-amber-200">Quản Trị Viên</strong> cấp để vào học và đồng bộ tiến độ trên tối đa 5 thiết bị.
          </p>
        </div>

        {/* LOGIN FORM */}
        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          <div>
            <label className="text-slate-300 font-bold block mb-1">Tên đăng nhập hoặc Email:</label>
            <div className="relative">
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                placeholder="Nhập tài khoản được cấp..."
                className="w-full p-3 rounded-2xl border border-slate-700 bg-slate-950 text-white font-bold pl-10 focus:outline-none focus:border-pink-400 select-text"
              />
              <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            </div>
          </div>

          <div>
            <label className="text-slate-300 font-bold block mb-1">Mật khẩu bảo mật:</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                placeholder="••••••••"
                className="w-full p-3 pr-10 rounded-2xl border border-slate-700 bg-slate-950 text-white font-bold pl-10 focus:outline-none focus:border-pink-400 select-text"
              />
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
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

          <div className="flex items-center justify-between gap-2 text-[11px] text-slate-300">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={rememberLogin}
                onChange={(e) => setRememberLogin(e.target.checked)}
                className="accent-pink-500 w-3.5 h-3.5"
              />
              <span>Ghi nhớ tên đăng nhập (ẩn mật khẩu)</span>
            </label>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-2xl bg-rose-950/85 border border-rose-500/55 text-rose-100 text-[11.5px] font-bold flex items-start gap-2 leading-snug">
              <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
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
              <div className="space-y-1.5 max-h-40 overflow-y-auto custom-scrollbar">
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
                Hãy đăng xuất bớt trên 1 thiết bị ở danh sách trên (trong mục <strong>Hồ sơ → Bảo mật → Thiết bị</strong>) hoặc nhờ Quản trị viên thu hồi phiên từ xa.
              </p>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-3d-kawaii w-full py-3.5 rounded-2xl bg-gradient-to-r from-pink-500 via-purple-600 to-indigo-600 disabled:opacity-60 text-white font-black text-sm flex items-center justify-center gap-2 cursor-pointer border border-white/30"
          >
            <Shield className="h-4 w-4" />
            <span>{isSubmitting ? '⏳ ĐANG XÁC THỰC...' : 'XÁC THỰC & ĐĂNG NHẬP'}</span>
            {!isSubmitting && <ArrowRight className="h-4 w-4" />}
          </button>
        </form>

        {/* NOTICE: ADMIN-ONLY PROVISIONING & DEVICE INFO */}
        <div className="p-3 rounded-2xl bg-slate-950/75 border border-cyan-400/25 text-[10.5px] text-slate-300 space-y-1.5 leading-relaxed">
          <div className="flex items-start gap-2">
            <Info className="h-3.5 w-3.5 text-cyan-300 shrink-0 mt-0.5" />
            <span>
              Hệ thống không hỗ trợ tự đăng ký. Chưa có tài khoản hoặc quên mật khẩu? Vui lòng liên hệ <strong className="text-white">Quản Trị Viên</strong> để được cấp tài khoản / mật khẩu tạm.
            </span>
          </div>
          <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-white/10">
            <span className="truncate">Thiết bị này: <strong className="text-cyan-200">{deviceProfile.deviceName}</strong></span>
            <span className="text-emerald-400 font-mono-code font-bold shrink-0 ml-2">PBKDF2 + JWT</span>
          </div>
        </div>

        {/* FOOTER */}
        {(onGoToIntro || onOpenAdminLogin) && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-3">
            {onGoToIntro ? (
              <button
                type="button"
                onClick={onGoToIntro}
                className="text-xs text-pink-300 font-bold hover:underline cursor-pointer"
              >
                ◀ Xem Trang Giới Thiệu
              </button>
            ) : <span />}
            {onOpenAdminLogin && (
              <button
                type="button"
                onClick={onOpenAdminLogin}
                className="text-xs text-amber-300 font-bold hover:underline cursor-pointer"
              >
                🛡️ Cổng Admin
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
