import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ShieldCheck, Lock, LogOut, Sparkles, Home, X, AlertTriangle, Clock, Smartphone } from 'lucide-react';
import { getCurrentAccountInfo, getAccountAttendanceSummary } from '../services/accountSessionEngine.js';

export default function SessionGuardModal({
  isOpen,
  mode = 'logout', // 'logout' | 'intro' | 'settings'
  sessionLockEnabled,
  onToggleSessionLock,
  onStayInApp,
  onConfirmViewIntro,
  onSimulateReturnIntro,
  onConfirmLogout,
  addToast
}) {
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setPinInput('');
      setPinError('');
    }
  }, [isOpen, mode]);

  if (!isOpen) return null;

  const accountInfo = getCurrentAccountInfo();
  const attendanceInfo = getAccountAttendanceSummary(accountInfo.accountId);

  const expectedPin = (() => {
    try {
      return localStorage.getItem('kids_child_lock_pin') || '8888';
    } catch {
      return '8888';
    }
  })();

  const handleSubmitLogout = (e) => {
    e.preventDefault();
    if (sessionLockEnabled && pinInput.trim() !== expectedPin) {
      setPinError('⚠️ Sai mã PIN bảo vệ (mặc định: 8888). Không cho phép đăng xuất nhầm!');
      return;
    }
    onConfirmLogout?.();
  };

  const modalContent = (
    <div className="fixed inset-0 z-[99995] bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 animate-fadeIn">
      <div className="w-full max-w-md max-h-[92dvh] overflow-y-auto custom-scrollbar rounded-3xl bg-slate-900 border-2 border-emerald-400/50 shadow-[0_0_50px_rgba(16,185,129,0.25)] p-5 sm:p-6 space-y-4 text-slate-100">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="h-10 w-10 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center shrink-0">
              <ShieldCheck className="h-5 w-5 text-emerald-300" />
            </div>
            <div>
              <h3 className="text-base font-black text-white">
                {mode === 'logout'
                  ? 'Bảo Vệ Chống Đăng Xuất'
                  : mode === 'intro'
                  ? 'Chặn Ra Trang Giới Thiệu'
                  : 'Quản Lý Phiên & Tự Về Intro'}
              </h3>
              <p className="text-[11px] font-bold text-emerald-300">
                {accountInfo.avatar} {accountInfo.displayName} • Chuỗi {attendanceInfo.streakDays} ngày 🔥
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onStayInApp}
            className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
            aria-label="Đóng"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* V14.0 Auto-Return-to-Intro & Per-Account Protection Rules */}
        <div className="rounded-2xl bg-slate-950/90 border border-cyan-400/30 p-3.5 space-y-2 text-xs">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/10">
            <span className="font-black text-cyan-200 flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-cyan-300 shrink-0" />
              Cơ Chế Tự Về Giới Thiệu &amp; Lưu Riêng Tài Khoản
            </span>
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/45 text-emerald-200 text-[10px] font-black shrink-0">
              V14 LIVE
            </span>
          </div>
          <ul className="space-y-1.5 text-[11px] text-slate-200 leading-relaxed">
            <li>⏱️ <strong>Thoát khỏi hệ thống ≥ 3 phút</strong> (chuyển app / khóa máy / rời tab): tự động lưu toàn bộ thao tác &amp; trở về <strong>Màn hình Giới thiệu</strong>.</li>
            <li>📱 <strong>Tắt chạy nền / đóng app mở lại</strong>: tự động nhận diện phiên mới, bảo toàn 100% dữ liệu &amp; mở <strong>Màn hình Giới thiệu</strong>.</li>
            <li>👤 <strong>Lưu riêng từng tài khoản</strong>: điểm danh hằng ngày, sao thưởng, bài đang học &amp; nhật ký thao tác tách biệt hoàn toàn.</li>
            <li>⚡ <strong>Tải lại nhanh (F5) hoặc quay lại &lt; 3 phút</strong>: vẫn giữ nguyên đúng bài học đang mở.</li>
          </ul>
          {onSimulateReturnIntro && (
            <div className="grid grid-cols-2 gap-2 pt-1.5">
              <button
                type="button"
                onClick={() => onSimulateReturnIntro('away_timeout_3m')}
                className="px-2.5 py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/30 border border-cyan-400/40 text-cyan-200 text-[10.5px] font-black cursor-pointer flex items-center justify-center gap-1"
              >
                <Clock className="h-3 w-3 shrink-0" />
                <span>Test Rời 3 Phút</span>
              </button>
              <button
                type="button"
                onClick={() => onSimulateReturnIntro('background_killed')}
                className="px-2.5 py-2 rounded-xl bg-pink-500/15 hover:bg-pink-500/30 border border-pink-400/40 text-pink-200 text-[10.5px] font-black cursor-pointer flex items-center justify-center gap-1"
              >
                <Smartphone className="h-3 w-3 shrink-0" />
                <span>Test Tắt Chạy Nền</span>
              </button>
            </div>
          )}
        </div>

        {/* Session Guard Toggle */}
        <div className="rounded-2xl bg-slate-950/90 border border-white/10 p-3.5 space-y-2 text-xs">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/10">
            <span className="font-bold text-slate-200 flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-amber-300" />
              Chống Đăng Xuất Nhầm Khi Đang Học
            </span>
            <button
              type="button"
              onClick={() => {
                onToggleSessionLock?.(!sessionLockEnabled);
                addToast?.(
                  !sessionLockEnabled
                    ? '🛡️ Đã BẬT cơ chế chống đăng xuất nhầm!'
                    : '🔓 Đã tạm tắt khóa chống đăng xuất.',
                  'info'
                );
              }}
              className={`px-3 py-1 rounded-full text-[11px] font-black cursor-pointer transition border ${
                sessionLockEnabled
                  ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                  : 'bg-slate-800 border-slate-600 text-slate-300'
              }`}
            >
              {sessionLockEnabled ? 'Đang BẬT' : 'Đang TẮT'}
            </button>
          </div>
          <ul className="space-y-1 text-[11px] text-slate-300">
            <li>✅ Chặn nút Quay Lại trình duyệt làm văng bất ngờ khi đang học</li>
            <li>✅ Yêu cầu mã PIN phụ huynh trước khi đăng xuất thật sự</li>
          </ul>
        </div>

        {/* Primary Action: Stay in Learning App */}
        <button
          type="button"
          onClick={onStayInApp}
          className="w-full py-3 rounded-2xl bg-gradient-to-r from-emerald-400 to-cyan-400 text-slate-950 font-black text-sm shadow-lg hover:scale-[1.01] active:scale-95 transition cursor-pointer flex items-center justify-center gap-2"
        >
          <Home className="h-4 w-4" />
          <span>Ở Lại Học Tiếp (Giữ Nguyên Phiên)</span>
        </button>

        {/* Safe Peek Intro without losing session */}
        {mode !== 'settings' && (
          <button
            type="button"
            onClick={onConfirmViewIntro}
            className="w-full py-2.5 rounded-2xl bg-slate-800/90 hover:bg-slate-700 border border-pink-400/35 text-pink-200 font-bold text-xs transition cursor-pointer flex items-center justify-center gap-2"
          >
            <Sparkles className="h-3.5 w-3.5 text-pink-300" />
            <span>Chỉ Xem Trang Giới Thiệu (Không Đăng Xuất)</span>
          </button>
        )}

        {/* Real Logout Section (PIN protected when Session Lock ON) */}
        {mode === 'logout' && (
          <form onSubmit={handleSubmitLogout} className="pt-3 border-t border-white/10 space-y-2.5">
            {sessionLockEnabled ? (
              <div className="space-y-2">
                <label className="block text-[11px] font-bold text-amber-300 flex items-center gap-1.5">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                  <span>Muốn đăng xuất thật sự? Nhập mã PIN phụ huynh (mặc định: 8888):</span>
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="password"
                    inputMode="numeric"
                    value={pinInput}
                    onChange={(e) => {
                      setPinInput(e.target.value);
                      setPinError('');
                    }}
                    placeholder="Nhập PIN (8888)"
                    className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-rose-500/40 text-sm font-mono-code text-white text-center tracking-widest focus:outline-none focus:border-rose-400"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-black cursor-pointer flex items-center gap-1.5 shrink-0"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Đăng Xuất</span>
                  </button>
                </div>
                {pinError && <p className="text-[11px] font-bold text-rose-400">{pinError}</p>}
              </div>
            ) : (
              <button
                type="submit"
                className="w-full py-2.5 rounded-2xl bg-rose-600/90 hover:bg-rose-500 text-white text-xs font-black cursor-pointer flex items-center justify-center gap-1.5"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Xác Nhận Đăng Xuất Tài Khoản</span>
              </button>
            )}
          </form>
        )}
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
}
