import React, { useState } from 'react';
import { ShieldCheck, Lock, User, Eye, EyeOff, Sparkles, ArrowRight, Shield } from 'lucide-react';
import { registerUserAccount, authenticateLocalUser } from '../services/localPersistentStore.js';
import { extractApiErrorMessage } from '../services/apiClient.js';

export default function AuthGateScreen({ onLoginSuccess, onGoToIntro, addToast }) {
  const [role, setRole] = useState('student'); // 'student' | 'admin' | 'parent'
  const [username, setUsername] = useState('minhanh@kidsenglish.edu.vn');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [registerName, setRegisterName] = useState('');

  // Role Presets Configuration (Security V20.0: never pre-fill Admin credentials in client code)
  const rolePresets = [
    {
      id: 'student',
      label: 'Học Viên Nhí',
      icon: '👧',
      color: 'from-pink-500 to-purple-600',
      border: 'border-pink-500/40',
      defaultEmail: 'minhanh@kidsenglish.edu.vn',
      defaultPassword: ''
    },
    {
      id: 'parent',
      label: 'Phụ Huynh',
      icon: '👨‍👩‍👧',
      color: 'from-cyan-500 to-blue-600',
      border: 'border-cyan-500/40',
      defaultEmail: 'parent@kidsenglish.edu.vn',
      defaultPassword: ''
    },
    {
      id: 'admin',
      label: 'Quản Trị Viên',
      icon: '👨‍💼',
      color: 'from-amber-500 to-orange-600',
      border: 'border-amber-500/40',
      defaultEmail: 'baonguyen@kidsenglish.edu.vn',
      defaultPassword: ''
    }
  ];

  const handleRoleSelect = (r) => {
    setRole(r.id);
    setUsername(r.defaultEmail);
    setPassword(r.defaultPassword);
  };

  const performLoginCall = async (emailToUse, passToUse, roleToUse) => {
    try {
      let result = null;
      let serverResponded = false;
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 4500);
        const endpoint = isRegisterMode ? '/api/v1/auth/register' : '/api/v1/auth/login';
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: registerName || emailToUse,
            email: emailToUse,
            password: passToUse,
            role: roleToUse
          }),
          signal: controller.signal
        });
        clearTimeout(timeoutId);
        const ct = (response.headers.get('content-type') || '').toLowerCase();
        if (ct.includes('application/json')) {
          serverResponded = true;
          result = await response.json();
          if (!response.ok || (!result?.success && !result?.ok)) {
            addToast?.(`❌ ${extractApiErrorMessage(result, 'Sai thông tin đăng nhập hoặc tài khoản bị khóa')}`, 'error');
            return;
          }
        }
      } catch (e) {
        console.warn('Server auth endpoint unavailable or timed out:', e);
      }

      if (serverResponded && result && (result.success || result.ok) && result.data?.token) {
        const user = result.data.user || {};
        localStorage.setItem('v5_auth_token', result.data.token);
        localStorage.setItem('kids_authenticated', 'true');
        localStorage.setItem('v5_user_info', JSON.stringify(user));

        const actorId = user.role === 'admin' ? 'bao_nguyen' : (user.role === 'parent' ? 'parent_user' : (user.username || 'minh_anh'));
        localStorage.setItem('kids_active_actor', actorId);

        addToast?.(`🎉 Xác thực máy chủ thật thành công! Chào mừng ${user.displayName || user.name || 'bạn'}!`, 'success');
        onLoginSuccess(actorId, user);
        return;
      }

      // Security V20.0: Production Admin role MUST be verified by backend server (no offline client-side admin bypass)
      if (roleToUse === 'admin') {
        addToast?.('🔒 Tài khoản Quản Trị Viên yêu cầu kết nối xác thực máy chủ. Vui lòng kiểm tra mạng và thử lại!', 'error');
        return;
      }

      // Offline Local Account Authentication (Student / Parent learning mode only)
      const safeOfflineRole = roleToUse === 'parent' ? 'parent' : 'student';
      let finalUser;
      if (isRegisterMode) {
        finalUser = registerUserAccount({
          name: registerName || emailToUse,
          email: emailToUse,
          password: passToUse,
          role: safeOfflineRole
        });
        addToast?.(`🎉 Đã tạo & lưu trữ thành công tài khoản học tập: "${finalUser.name}"!`, 'success');
      } else {
        finalUser = authenticateLocalUser(emailToUse, passToUse, safeOfflineRole);
        addToast?.(`🎉 Đăng nhập chế độ học Offline thành công! Chào mừng ${finalUser.name}!`, 'success');
      }

      const fakeToken = `token_v6_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

      localStorage.setItem('v5_auth_token', fakeToken);
      localStorage.setItem('kids_authenticated', 'true');
      localStorage.setItem('v5_user_info', JSON.stringify(finalUser));
      const actorId = finalUser.role === 'admin' ? 'bao_nguyen' : (finalUser.role === 'parent' ? 'parent_user' : (finalUser.id || 'minh_anh'));
      localStorage.setItem('kids_active_actor', actorId);

      onLoginSuccess(actorId, finalUser);

    } catch (err) {
      addToast?.(`❌ Lỗi hệ thống: ${err.message}`, 'error');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!username.trim()) {
      addToast?.('⚠️ Vui lòng nhập email hoặc tên tài khoản!', 'warning');
      return;
    }

    if (!isRegisterMode && !password.trim()) {
      addToast?.('⚠️ Vui lòng nhập mật khẩu bảo mật!', 'warning');
      return;
    }

    await performLoginCall(username, password, role);
  };

  return (
    <div
      data-viewport-modal="true"
      className="viewport-modal-backdrop fixed inset-0 z-[999920] flex items-center justify-center bg-slate-950/55 backdrop-blur-sm p-3 sm:p-4 pt-[max(env(safe-area-inset-top,0px),12px)] pb-[max(env(safe-area-inset-bottom,0px),12px)] animate-fadeIn select-none"
    >
      <div className="viewport-modal-panel studio-surface relative w-full max-w-lg max-h-[92dvh] overflow-y-auto custom-scrollbar rounded-3xl p-5 sm:p-7 text-white shadow-2xl space-y-5 border-2 border-pink-300/45">
        
        {/* LOGO & TITLE — 3D FLOATING KAWAII MASCOT STAGE */}
        <div className="text-center space-y-2.5 flex flex-col items-center">
          <div className="relative flex items-center justify-center w-22 h-22">
            <div className="holo-3d-ring absolute inset-0 rounded-full border-2 border-pink-300/65 shadow-[0_0_22px_rgba(244,114,182,0.5)]" />
            <div className="holo-3d-ring-alt absolute inset-1 rounded-full border-2 border-cyan-300/55 shadow-[0_0_20px_rgba(56,189,248,0.4)]" />
            <div className="icon-3d-float relative w-16 h-16 rounded-2xl overflow-hidden shadow-xl border-2 border-white/80">
              <img src="/icons/icon-192.png" alt="Kids Academy 3D" className="w-full h-full object-cover" />
            </div>
          </div>
          <div className="flex items-center justify-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <span className="px-3 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-xs font-black tracking-wide">
              XÁC THỰC PRODUCTION V10.0 • 3D STUDIO
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black font-heading text-white tracking-wide">
            KIDS ACADEMY PRO
          </h1>
          <p className="text-xs text-slate-300 font-medium">
            Học Viện Song Ngữ 3D (1,500 Từ Anh • 2,310 Từ Trung HSK 3.0 • 100 Đề Thi)
          </p>
        </div>

        {/* ROLE SELECTION TABS */}
        <div className="space-y-2">
          <div className="text-xs font-black uppercase text-slate-400 tracking-wider text-center">
            CHỌN VAI TRÒ ĐĂNG NHẬP (ROLE):
          </div>
          <div className="grid grid-cols-3 gap-2">
            {rolePresets.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => handleRoleSelect(r)}
                className={`p-3 rounded-2xl border transition flex flex-col items-center justify-center gap-1 cursor-pointer ${
                  role === r.id
                    ? `bg-slate-800 ${r.border} ring-2 ring-indigo-400 shadow-lg scale-105`
                    : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
                title={`Chọn vai trò ${r.label}`}
              >
                <span className="text-2xl">{r.icon}</span>
                <span className={`text-xs font-black ${role === r.id ? 'text-white' : 'text-slate-400'}`}>
                  {r.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* QUICK 1-CLICK INSTANT LOGIN BUTTON */}
        <button
          type="button"
          onClick={() => performLoginCall('minhanh@kidsenglish.edu.vn', 'minhanh123', 'student')}
          className="btn-3d-kawaii w-full py-3 rounded-2xl bg-gradient-to-r from-amber-400 via-pink-400 to-purple-400 text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer border border-white/80"
        >
          <Sparkles className="h-4 w-4 text-slate-950" />
          <span>⚡ VÀO HỌC NGAY 1-CHẠM (BÉ MINH ANH)</span>
        </button>

        {/* LOGIN / REGISTER FORM */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          
          {isRegisterMode && (
            <div>
              <label className="text-slate-300 font-bold block mb-1">Họ và Tên Học Viên:</label>
              <div className="relative">
                <input
                  type="text"
                  value={registerName}
                  onChange={(e) => setRegisterName(e.target.value)}
                  placeholder="VD: Nguyễn Ngọc Minh Anh"
                  className="w-full p-3 rounded-2xl border border-slate-700 bg-slate-950 text-white font-bold pl-10"
                />
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              </div>
            </div>
          )}

          <div>
            <label className="text-slate-300 font-bold block mb-1">Email / Tên Đăng Nhập:</label>
            <div className="relative">
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Nhập email hoặc tên tài khoản..."
                className="w-full p-3 rounded-2xl border border-slate-700 bg-slate-950 text-white font-bold pl-10"
              />
              <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            </div>
          </div>

          <div>
            <label className="text-slate-300 font-bold block mb-1">Mật Khẩu Bảo Mật:</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full p-3 pr-10 rounded-2xl border border-slate-700 bg-slate-950 text-white font-bold pl-10"
              />
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn-3d-kawaii w-full py-3.5 rounded-2xl bg-gradient-to-r from-pink-500 via-purple-600 to-indigo-600 text-white font-black text-sm flex items-center justify-center gap-2 cursor-pointer border border-white/30"
          >
            <Shield className="h-4 w-4" />
            <span>XÁC THỰC & ĐĂNG NHẬP NGAY</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        {/* FOOTER ACCESSIBILITY — EVENLY CENTERED */}
        <div className="flex flex-wrap justify-center items-center gap-3 text-xs text-slate-400 border-t border-slate-800 pt-3.5 text-center">
          {onGoToIntro && (
            <button
              type="button"
              onClick={onGoToIntro}
              className="text-pink-300 font-bold hover:underline cursor-pointer"
            >
              ◀ Xem Trang Giới Thiệu
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsRegisterMode(!isRegisterMode)}
            className="text-amber-300 font-bold hover:underline cursor-pointer"
          >
            {isRegisterMode ? '◀ Về Đăng Nhập' : '✨ Đăng Ký Học Viên Mới'}
          </button>

          <div className="text-[11px] text-emerald-400 font-mono-code font-bold">
            HMAC-SHA256 Live
          </div>
        </div>

      </div>
    </div>
  );
}
