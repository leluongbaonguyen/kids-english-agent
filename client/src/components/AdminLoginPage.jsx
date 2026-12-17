import { useState, useMemo } from 'react';
import {
  ShieldCheck,
  Crown,
  Lock,
  UserCheck,
  Eye,
  EyeOff,
  ArrowRight,
  Monitor,
  Smartphone,
  Tablet,
  AlertTriangle,
  KeyRound,
  HelpCircle,
  LogIn
} from 'lucide-react';
import { extractApiErrorMessage, fetchWithTimeout } from '../services/apiClient.js';
import {
  getDeviceProfile,
  getDeviceHeaders,
  purgeLegacyPlaintextSecrets,
  isRealJwtToken
} from '../services/deviceIdentity.js';

const ADMIN_REMEMBER_USER_KEY = 'kids_admin_remembered_user_v1';

function getRememberedAdminUsername() {
  try {
    return localStorage.getItem(ADMIN_REMEMBER_USER_KEY) || '';
  } catch {
    return '';
  }
}

function setRememberedAdminUsername(val, remember) {
  try {
    if (remember && val) {
      localStorage.setItem(ADMIN_REMEMBER_USER_KEY, String(val).trim());
    } else {
      localStorage.removeItem(ADMIN_REMEMBER_USER_KEY);
    }
  } catch {}
}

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

/**
 * Standalone Super Admin Authentication Portal (#/admin | /admin | /admin-login).
 * Enforces strict server-verified `role === 'admin'`, revokes accidental student logins,
 * supports 5-device concurrency inspection & mandatory first-login password change.
 */
export default function AdminLoginPage({
  isAuthenticated = false,
  currentUser = null,
  onLoginSuccess,
  onEnterAdminDashboard,
  onGoToStudentAuth,
  onGoToIntro,
  addToast
}) {
  const [username, setUsername] = useState(() => {
    purgeLegacyPlaintextSecrets();
    return getRememberedAdminUsername();
  });
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberAdminUser, setRememberAdminUser] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [deviceLimitInfo, setDeviceLimitInfo] = useState(null);
  const [showRecoveryGuide, setShowRecoveryGuide] = useState(false);

  const deviceProfile = useMemo(() => getDeviceProfile(), []);
  const alreadyAdmin = Boolean(isAuthenticated && currentUser?.role === 'admin');
  const currentStudentSession = Boolean(isAuthenticated && currentUser && currentUser.role !== 'admin');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setDeviceLimitInfo(null);

    const cleanId = username.trim();
    if (!cleanId) {
      setErrorMsg('Vui lòng nhập tên đăng nhập hoặc email Quản trị viên.');
      return;
    }
    if (!password) {
      setErrorMsg('Vui lòng nhập mật khẩu Quản trị viên.');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetchWithTimeout('/api/v1/auth/admin-portal-login', {
        method: 'POST',
        credentials: 'same-origin',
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
        setErrorMsg('Không thể kết nối máy chủ xác thực Admin. Vui lòng kiểm tra mạng và thử lại.');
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
        const msg = extractApiErrorMessage(result, 'Tài khoản Admin đã đạt giới hạn 5 thiết bị đăng nhập cùng lúc.');
        setErrorMsg(msg);
        addToast?.(`⛔ ${msg}`, 'error');
        return;
      }

      if (!response.ok || (!result?.success && !result?.ok) || !result?.data?.token) {
        const msg = extractApiErrorMessage(result, 'Tên đăng nhập hoặc mật khẩu Admin không chính xác.');
        setErrorMsg(msg);
        addToast?.(`❌ ${msg}`, 'error');
        return;
      }

      const user = result.data.user || {};
      const token = result.data.token;

      // Enforce strict admin-only entry on this dedicated portal
      if (user.role !== 'admin') {
        if (isRealJwtToken(token)) {
          fetch('/api/v1/auth/logout', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
              ...getDeviceHeaders()
            },
            body: JSON.stringify({ allDevices: false })
          }).catch(() => {});
        }
        const denyMsg = '⛔ Tài khoản này thuộc quyền Học viên, không có quyền Quản trị viên (Admin). Vui lòng dùng Cổng Đăng Nhập Học Viên.';
        setErrorMsg(denyMsg);
        addToast?.(denyMsg, 'warning');
        return;
      }

      setRememberedAdminUsername(cleanId, rememberAdminUser);
      localStorage.setItem('v5_user_info', JSON.stringify(user));
      localStorage.setItem('kids_authenticated', 'true');
      localStorage.setItem('v5_auth_token', token);
      const actorId = user.username || user.id || 'bao_nguyen';
      localStorage.setItem('kids_active_actor', actorId);
      setPassword('');

      if (user.mustChangePassword) {
        addToast?.('👑 Đăng nhập Admin thành công! Vui lòng đổi mật khẩu riêng ở bước tiếp theo.', 'info');
      } else {
        const slotInfo = result.data.maxDevices
          ? ` (Thiết bị ${result.data.activeDevicesCount || 1}/${result.data.maxDevices})`
          : '';
        addToast?.(`👑 Chào mừng Quản trị viên ${user.displayName || user.username}!${slotInfo}`, 'success');
      }

      onLoginSuccess?.(actorId, user, token);
    } catch {
      setErrorMsg('Không thể kết nối máy chủ xác thực trực tuyến. Vui lòng thử lại.');
      addToast?.('❌ Mất kết nối máy chủ xác thực Admin.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative z-10 min-h-screen min-h-[100dvh] w-full flex items-center justify-center p-3 sm:p-6 pt-[max(env(safe-area-inset-top,0px),16px)] pb-[max(env(safe-area-inset-bottom,0px),16px)]">
      <div className="w-full max-w-md rounded-3xl bg-[#0b0f1f]/95 border-2 border-amber-400/50 shadow-[0_24px_64px_rgba(0,0,0,0.75)] p-5 sm:p-7 text-white space-y-5">
        {/* TOP EXECUTIVE HEADER */}
        <div className="text-center space-y-2.5 flex flex-col items-center">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 via-orange-500 to-rose-500 p-[2px] shadow-[0_0_26px_rgba(251,191,36,0.38)]">
            <div className="w-full h-full rounded-[14px] bg-[#0b0f1f] flex items-center justify-center">
              <Crown className="w-8 h-8 text-amber-300" />
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-200 text-[10.5px] font-black uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>ADMIN CONTROL PORTAL • ĐỘC LẬP</span>
          </div>

          <h1 className="text-xl sm:text-2xl font-black font-heading text-white tracking-wide">
            Đăng Nhập Quản Trị Viên
          </h1>
          <p className="text-xs text-slate-300 leading-relaxed">
            Cổng quản trị dành riêng cho <strong className="text-amber-300">Super Admin</strong> — quản lý tài khoản học viên, nội dung 3D, Arena & cấu hình Cloudflare SQLite.
          </p>
        </div>

        {/* ALREADY AUTHENTICATED CONTEXT NOTICE */}
        {alreadyAdmin && (
          <div className="rounded-2xl bg-emerald-950/70 border border-emerald-400/50 p-3.5 space-y-2.5 text-xs">
            <div className="font-bold text-emerald-200">
              ✅ Phiên Admin hiện tại đang hoạt động ({currentUser?.displayName || currentUser?.username}).
            </div>
            <button
              type="button"
              onClick={() => onEnterAdminDashboard?.()}
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-black flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Crown className="w-4 h-4" />
              <span>Vào Ngay Bảng Điều Khiển Admin</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {currentStudentSession && (
          <div className="rounded-2xl bg-amber-950/60 border border-amber-400/45 p-3 text-[11px] text-amber-100 leading-relaxed">
            ℹ️ Thiết bị đang mở phiên học viên <strong>{currentUser?.displayName || currentUser?.username}</strong>. Đăng nhập tài khoản Admin bên dưới sẽ chuyển thẳng sang Trang Quản Trị.
          </div>
        )}

        {/* STANDALONE ADMIN LOGIN FORM */}
        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          <div>
            <label htmlFor="admin-login-username" className="text-slate-300 font-bold block mb-1">
              Tài khoản Quản trị viên:
            </label>
            <div className="relative">
              <input
                id="admin-login-username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                placeholder="Nhập username hoặc email Admin..."
                className="w-full p-3 pl-10 rounded-2xl border border-slate-700 bg-slate-950 text-white font-bold focus:outline-none focus:border-amber-400"
              />
              <UserCheck className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-amber-300/80" />
            </div>
          </div>

          <div>
            <label htmlFor="admin-login-password" className="text-slate-300 font-bold block mb-1">
              Mật khẩu Quản trị viên:
            </label>
            <div className="relative">
              <input
                id="admin-login-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                placeholder="••••••••"
                className="w-full p-3 pl-10 pr-10 rounded-2xl border border-slate-700 bg-slate-950 text-white font-bold focus:outline-none focus:border-amber-400"
              />
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-amber-300/80" />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 text-[11px] text-slate-300">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={rememberAdminUser}
                onChange={(e) => setRememberAdminUser(e.target.checked)}
                className="accent-amber-400 w-3.5 h-3.5"
              />
              <span>Ghi nhớ tên Admin (ẩn mật khẩu)</span>
            </label>
            <button
              type="button"
              onClick={() => setShowRecoveryGuide((v) => !v)}
              className="inline-flex items-center gap-1 text-amber-300 hover:underline font-bold cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Quên mật khẩu?</span>
            </button>
          </div>

          {showRecoveryGuide && (
            <div className="rounded-2xl bg-slate-950/90 border border-amber-400/35 p-3 text-[11px] text-slate-200 space-y-1.5 leading-relaxed">
              <div className="font-black text-amber-300 flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 shrink-0" />
                <span>Cơ chế khôi phục mật khẩu Admin bảo mật</span>
              </div>
              <p>
                Mật khẩu Admin được băm bằng PBKDF2 trên Cloudflare SQLite và không bao giờ lưu dạng rõ. Nếu quên mật khẩu, cập nhật secret <code className="text-cyan-300">ADMIN_BOOTSTRAP_PASSWORD</code> (kèm <code className="text-cyan-300">ADMIN_BOOTSTRAP_RESET_NONCE</code> nếu đặt lại mật khẩu cũ) qua Cloudflare Dashboard/Wrangler, sau đó đăng nhập lại và đổi mật khẩu mới ngay lần đầu.
              </p>
            </div>
          )}

          {errorMsg && (
            <div className="p-3 rounded-2xl bg-rose-950/85 border border-rose-500/55 text-rose-100 text-[11.5px] font-bold flex items-start gap-2 leading-snug">
              <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {deviceLimitInfo && (
            <div className="p-3.5 rounded-2xl bg-slate-950/95 border border-amber-400/50 space-y-2 text-[11px]">
              <div className="flex items-center justify-between text-amber-200 font-black">
                <span>📱 Đã đạt giới hạn thiết bị Admin</span>
                <span className="px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/40 font-mono-code">
                  {deviceLimitInfo.activeCount}/{deviceLimitInfo.maxDevices}
                </span>
              </div>
              <div className="space-y-1.5 max-h-36 overflow-y-auto custom-scrollbar">
                {deviceLimitInfo.activeDevices.map((dev, idx) => (
                  <div key={dev.id || idx} className="p-2 rounded-xl bg-slate-900 border border-white/10 flex items-center gap-2">
                    <DeviceIcon type={dev.deviceType} />
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-white truncate">{dev.deviceName}</div>
                      <div className="text-[10px] text-slate-400">
                        {formatShortTime(dev.lastSeenAt)}{dev.ipAddress ? ` • ${dev.ipAddress}` : ''}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 hover:brightness-105 disabled:opacity-60 text-slate-950 font-black text-sm flex items-center justify-center gap-2 cursor-pointer shadow-lg"
          >
            <LogIn className="h-4 w-4" />
            <span>{isSubmitting ? '⏳ ĐANG XÁC THỰC ADMIN...' : 'XÁC THỰC VÀO TRANG QUẢN TRỊ'}</span>
            {!isSubmitting && <ArrowRight className="h-4 w-4" />}
          </button>
        </form>

        {/* DEVICE & SECURITY STATUS */}
        <div className="rounded-2xl bg-slate-950/80 border border-white/10 px-3 py-2 text-[10px] text-slate-400 flex items-center justify-between gap-2">
          <span className="truncate">Thiết bị: <strong className="text-slate-200">{deviceProfile.deviceName}</strong></span>
          <span className="text-amber-300 font-mono-code font-bold shrink-0">ADMIN-ONLY • JWT</span>
        </div>

        {/* NAVIGATION LINKS */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-3 text-xs">
          <button
            type="button"
            onClick={() => onGoToStudentAuth?.()}
            className="text-cyan-300 font-bold hover:underline cursor-pointer"
          >
            🔐 Cổng Đăng Nhập Học Viên
          </button>
          <button
            type="button"
            onClick={() => onGoToIntro?.()}
            className="text-slate-300 font-bold hover:text-white hover:underline cursor-pointer"
          >
            ◀ Trang Giới Thiệu
          </button>
        </div>
      </div>
    </div>
  );
}
