import { useState } from 'react';
import { ShieldCheck, KeyRound, Lock, Eye, EyeOff, LogOut, CheckCircle2, AlertTriangle } from 'lucide-react';
import { fetchWithTimeout, extractApiErrorMessage, getStoredAuthToken } from '../services/apiClient.js';
import { evaluatePasswordStrength, getDeviceHeaders } from '../services/deviceIdentity.js';

export default function FirstLoginPasswordGate({ currentUser, onPasswordChanged, onLogout, addToast }) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [revokeOthers, setRevokeOthers] = useState(true);
  const [showCurr, setShowCurr] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const isAdmin = currentUser?.role === 'admin';
  const strength = evaluatePasswordStrength(newPassword);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!currentPassword) {
      setErrorMsg(
        isAdmin
          ? 'Vui lòng nhập mật khẩu mặc định hiện tại của tài khoản Admin.'
          : 'Vui lòng nhập mật khẩu tạm do Quản trị viên cấp.'
      );
      return;
    }
    if (newPassword.length < 6) {
      setErrorMsg('Mật khẩu mới phải có ít nhất 6 ký tự (khuyến nghị từ 8 ký tự trở lên).');
      return;
    }
    if (newPassword === currentPassword) {
      setErrorMsg('Mật khẩu mới không được trùng với mật khẩu hiện tại.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg('Mật khẩu xác nhận không trùng khớp.');
      return;
    }

    const token = getStoredAuthToken();
    if (!token) {
      onLogout?.();
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetchWithTimeout('/api/v1/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          ...getDeviceHeaders()
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          revokeOtherSessions: revokeOthers
        })
      }, 10000);

      const data = await res.json().catch(() => null);
      if (!res.ok || (!data?.ok && !data?.success) || !data?.data?.token) {
        setErrorMsg(extractApiErrorMessage(data, 'Không thể đổi mật khẩu. Vui lòng kiểm tra lại mật khẩu tạm.'));
        return;
      }

      const nextToken = data.data.token;
      const nextUser = { ...(currentUser || {}), ...(data.data.user || {}), mustChangePassword: false };
      try {
        localStorage.setItem('v5_user_info', JSON.stringify(nextUser));
        localStorage.setItem('v5_auth_token', nextToken);
      } catch {}

      addToast?.(
        isAdmin
          ? '👑 Đổi mật khẩu Super Admin lần đầu thành công! Chào mừng bạn vào trang Quản Trị.'
          : '🔒 Đổi mật khẩu lần đầu thành công! Chào mừng bạn vào học.',
        'success'
      );
      onPasswordChanged?.(nextUser, nextToken);
    } catch {
      setErrorMsg('Không thể kết nối máy chủ xác thực. Vui lòng kiểm tra mạng và thử lại.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[999930] flex items-center justify-center bg-slate-950/90 backdrop-blur-xl p-3 sm:p-5 overflow-y-auto">
      <div className="w-full max-w-md rounded-3xl border-2 border-amber-400/55 bg-gradient-to-b from-slate-900 via-indigo-950/90 to-slate-950 p-5 sm:p-7 text-white shadow-[0_0_60px_rgba(245,158,11,0.3)] space-y-5 my-auto">
        <div className="text-center space-y-2">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-400 via-orange-500 to-rose-500 flex items-center justify-center shadow-lg border border-white/40">
            <KeyRound className="h-7 w-7 text-slate-950" />
          </div>
          <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/45 text-amber-200 text-[10px] font-black uppercase tracking-wider">
            <ShieldCheck className="h-3.5 w-3.5" /> {isAdmin ? 'Bảo mật Super Admin • Đăng nhập lần đầu' : 'Bảo mật lần đăng nhập đầu tiên'}
          </span>
          <h1 className="text-xl sm:text-2xl font-black font-heading text-white">
            {isAdmin ? 'Đổi Mật Khẩu Admin Để Tiếp Tục' : 'Đổi Mật Khẩu Mới Để Tiếp Tục'}
          </h1>
          <p className="text-xs text-slate-300 leading-relaxed">
            Xin chào <strong className="text-amber-200">{currentUser?.displayName || currentUser?.username}</strong>.{' '}
            {isAdmin
              ? 'Tài khoản Quản trị viên đang dùng mật khẩu mặc định ban đầu (hoặc vừa được đặt lại). Vui lòng đổi sang mật khẩu riêng trước khi vào bảng điều khiển (mật khẩu được mã hóa ẩn hoàn toàn bằng PBKDF2).'
              : 'Tài khoản của bạn đang dùng mật khẩu tạm do Quản trị viên cấp. Vui lòng đặt mật khẩu riêng (được mã hóa ẩn hoàn toàn, không ai có thể xem lại).'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          <div>
            <label className="block font-bold text-slate-300 mb-1">
              {isAdmin ? 'Mật khẩu mặc định hiện tại:' : 'Mật khẩu tạm hiện tại:'}
            </label>
            <div className="relative">
              <Lock className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type={showCurr ? 'text' : 'password'}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                autoComplete="current-password"
                placeholder="••••••••"
                className="w-full pl-9 pr-10 py-3 rounded-2xl bg-slate-950 border border-slate-700 text-white font-bold focus:outline-none focus:border-amber-400"
              />
              <button type="button" onClick={() => setShowCurr((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer">
                {showCurr ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-300 mb-1">Mật khẩu mới của bạn:</label>
            <div className="relative">
              <KeyRound className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type={showNew ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                autoComplete="new-password"
                placeholder="Tối thiểu 6 ký tự (nên ≥ 8, có chữ & số)"
                className="w-full pl-9 pr-10 py-3 rounded-2xl bg-slate-950 border border-slate-700 text-white font-bold focus:outline-none focus:border-amber-400"
              />
              <button type="button" onClick={() => setShowNew((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer">
                {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {newPassword && (
              <div className="mt-1.5 space-y-1">
                <div className="grid grid-cols-4 gap-1 h-1.5">
                  {[1, 2, 3, 4].map((lvl) => (
                    <div key={lvl} className={`rounded-full ${strength.score >= lvl ? strength.color : 'bg-slate-800'}`} />
                  ))}
                </div>
                <div className={`text-[10.5px] font-bold ${strength.textColor}`}>Độ mạnh: {strength.label}</div>
              </div>
            )}
          </div>

          <div>
            <label className="block font-bold text-slate-300 mb-1">Xác nhận mật khẩu mới:</label>
            <div className="relative">
              <CheckCircle2 className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type={showConfirm ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                placeholder="Nhập lại mật khẩu mới"
                className="w-full pl-9 pr-10 py-3 rounded-2xl bg-slate-950 border border-slate-700 text-white font-bold focus:outline-none focus:border-amber-400"
              />
              <button type="button" onClick={() => setShowConfirm((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer">
                {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <label className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-950/70 border border-white/10 text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={revokeOthers}
              onChange={(e) => setRevokeOthers(e.target.checked)}
              className="accent-amber-400 w-4 h-4"
            />
            <span>Đăng xuất tất cả các thiết bị khác đang dùng tài khoản này</span>
          </label>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-950/80 border border-rose-500/50 text-rose-200 font-bold flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-rose-400" />
              <span>{errorMsg}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 hover:brightness-110 disabled:opacity-60 text-slate-950 font-black text-sm shadow-lg cursor-pointer transition"
          >
            {isSubmitting
              ? '⏳ Đang cập nhật mật khẩu...'
              : isAdmin
              ? '👑 Lưu Mật Khẩu Mới & Vào Trang Quản Trị'
              : '🔐 Lưu Mật Khẩu Mới & Vào Học'}
          </button>
        </form>

        <div className="pt-2 border-t border-white/10 text-center">
          <button
            type="button"
            onClick={() => onLogout?.()}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-rose-300 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Đăng xuất &amp; quay lại màn hình đăng nhập
          </button>
        </div>
      </div>
    </div>
  );
}
