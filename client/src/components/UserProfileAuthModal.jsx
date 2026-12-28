import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  X,
  User,
  ShieldCheck,
  Key,
  LogOut,
  Edit,
  Plus,
  Trash2,
  Sparkles,
  Trophy,
  Eye,
  EyeOff,
  UserCheck,
  Crown,
  Monitor,
  Smartphone,
  Tablet,
  RefreshCw,
  BookOpen,
  Calendar,
  Brain,
  Flame,
  CheckCircle2,
  Gamepad2,
  Activity
} from 'lucide-react';
import { ViewportModalPortal } from './ViewportModalPortal.jsx';
import { ConfirmActionModal } from './ConfirmActionModal.jsx';
import { AccountCredentialCardStudio } from './AccountCredentialCardStudio.jsx';
import SystemGrowthChartsPanel from './SystemGrowthChartsPanel.jsx';
import { extractApiErrorMessage, fetchWithTimeout, getStoredAuthToken } from '../services/apiClient.js';
import {
  getDeviceProfile,
  getDeviceHeaders,
  isRealJwtToken,
  setRememberedLogin,
  evaluatePasswordStrength
} from '../services/deviceIdentity.js';
import { checkInAccountAttendance } from '../services/accountSessionEngine.js';
import {
  computeComprehensiveAccountReport,
  isPlaceholderName,
  isPlaceholderEmail
} from '../services/accountProfileAnalytics.js';
import { openGlobalMistakeNotebook } from '../services/mistakeNotebookService.js';
import { realtimeGameService } from '../services/realtimeGameService.js';
import { notifyLearnerIdentityChanged } from '../services/learnerIdentityEngine.js';
import { syncCloudVaultNow } from '../services/userStateVault.js';

const AVATAR_PRESETS = ['👧', '🦄', '👨‍💼', '🦁', '🚀', '👑', '🌟', '🐱', '🐶', '🐼', '🦊', '⭐'];

export default function UserProfileAuthModal({
  isOpen,
  onClose,
  currentActor = 'minh_anh',
  currentUser = null,
  onSwitchActor,
  onLogout,
  stars = 0,
  masteredCount = 0,
  totalXP = 0,
  selectedLevel = 'L1',
  addToast
}) {
  // View state: 'profile' | 'login' | 'forgot_password'
  const [viewState, setViewState] = useState('profile');
  const [activeProfileTab, setActiveProfileTab] = useState('info'); // info | analytics | attendance | badges | family | security
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [showVipCardStudio, setShowVipCardStudio] = useState(false);
  const [reportTick, setReportTick] = useState(0);

  // Live Multi-Module Account Report (Re-computed whenever modal opens or user edits/checks in)
  const report = useMemo(
    () =>
      computeComprehensiveAccountReport({
        currentActor,
        currentUser,
        propStars: stars,
        propMasteredCount: masteredCount,
        propTotalXP: totalXP,
        propSelectedLevel: selectedLevel
      }),
    [currentActor, currentUser, stars, masteredCount, totalXP, selectedLevel, reportTick, isOpen]
  );

  const { identity, levelInfo, mastery, arena, mistakes, attendance, achievements, unlockedAchievementsCount } = report;
  const canAccessSystemOps = Boolean(identity.canAccessSystemOps);

  // =========================================================================
  // AUTHENTICATION STATES (LOGIN & FORGOT PASSWORD)
  // =========================================================================
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [forgotEmail, setForgotEmail] = useState('');
  const [otpSent, setOtpSent] = useState(false);

  // Real Device Sessions & Login History
  const [sessionsData, setSessionsData] = useState({ sessions: [], loginHistory: [], maxDevices: 5, activeCount: 0 });
  const [sessionsLoading, setSessionsLoading] = useState(false);
  const [revokeOthersOnPassChange, setRevokeOthersOnPassChange] = useState(true);

  const loadMySessions = useCallback(async () => {
    const token = getStoredAuthToken();
    if (!isRealJwtToken(token)) return;
    setSessionsLoading(true);
    try {
      const res = await fetchWithTimeout('/api/v1/auth/sessions', {
        method: 'GET',
        headers: { Authorization: `Bearer ${token}`, ...getDeviceHeaders() }
      }, 8000);
      const json = await res.json().catch(() => null);
      if (res.ok && (json?.ok || json?.success) && json?.data) {
        setSessionsData({
          sessions: Array.isArray(json.data.sessions) ? json.data.sessions : [],
          loginHistory: Array.isArray(json.data.loginHistory) ? json.data.loginHistory : [],
          maxDevices: Number(json.data.maxDevices) || 5,
          activeCount: Number(json.data.activeCount) || 0
        });
      }
    } catch {} finally {
      setSessionsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen && viewState === 'profile' && activeProfileTab === 'security') {
      loadMySessions();
    }
  }, [isOpen, viewState, activeProfileTab, loadMySessions]);

  // =========================================================================
  // PROFILE DATA (Auto-heals stale "Học Viên Nhí Mới" placeholder from verified identity!)
  // =========================================================================
  const [profileData, setProfileData] = useState(() => identity.profile);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editForm, setEditForm] = useState(() => identity.profile);

  useEffect(() => {
    if (!isOpen) return;
    setProfileData(identity.profile);
    setEditForm(identity.profile);
    // Auto-heal stale localStorage placeholder profile transparently
    try {
      const raw = localStorage.getItem('kids_user_profile_data');
      const parsed = raw ? JSON.parse(raw) : null;
      if (!parsed || isPlaceholderName(parsed.fullName) || isPlaceholderEmail(parsed.email)) {
        localStorage.setItem('kids_user_profile_data', JSON.stringify(identity.profile));
      }
    } catch {}
  }, [isOpen, identity.accountId, identity.profile.fullName, identity.profile.email]);

  // Online Co-Play Profile Sync (used in 2-12 player rooms)
  const [coopName, setCoopName] = useState(() => {
    try {
      return localStorage.getItem('kids_coop_player_name') || identity.profile.nickname || identity.profile.fullName;
    } catch {
      return identity.profile.fullName;
    }
  });
  const [coopAvatar, setCoopAvatar] = useState(() => {
    try {
      return localStorage.getItem('kids_coop_player_avatar') || identity.profile.avatarIcon || '🐼';
    } catch {
      return '🐼';
    }
  });

  // Custom User Attributes CRUD List
  const [customFields, setCustomFields] = useState(() => {
    try {
      const saved = localStorage.getItem('kids_user_custom_fields');
      if (saved) return JSON.parse(saved);
    } catch {}
    return [
      { id: 'f1', label: 'Mục tiêu ngôn ngữ', value: 'Thành thạo giao tiếp Anh A2–B2 & HSK 1–6' },
      { id: 'f2', label: 'Sở thích học tập', value: 'Đấu trường 300 Ải, Khủng Long Pro & Học Online cùng bạn' }
    ];
  });

  const [newFieldLabel, setNewFieldLabel] = useState('');
  const [newFieldValue, setNewFieldValue] = useState('');
  const [showAddFieldModal, setShowAddFieldModal] = useState(false);
  const [editingFieldId, setEditingFieldId] = useState(null);
  const [editingFieldValue, setEditingFieldValue] = useState('');

  // Family Profiles List (CRUD)
  const [familyMembers, setFamilyMembers] = useState(() => {
    try {
      const saved = localStorage.getItem('kids_family_members');
      if (saved) return JSON.parse(saved);
    } catch {}
    return [
      {
        id: 'mem_self',
        name: identity.profile.fullName,
        role: identity.roleMeta.shortLabel,
        level: selectedLevel,
        xp: report.unifiedTotalXP,
        stars: report.stars,
        avatar: identity.profile.avatarIcon,
        active: true
      }
    ];
  });

  const [showAddFamilyModal, setShowAddFamilyModal] = useState(false);
  const [newFamilyName, setNewFamilyName] = useState('');
  const [newFamilyRole, setNewFamilyRole] = useState('Học Viên Nhí');
  const [newFamilyLevel, setNewFamilyLevel] = useState('L1');

  // Change Password State
  const [currPass, setCurrPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmNewPass, setConfirmNewPass] = useState('');

  const handleSaveProfile = () => {
    const cleaned = {
      ...editForm,
      fullName: String(editForm.fullName || identity.profile.fullName).trim(),
      nickname: String(editForm.nickname || editForm.fullName || identity.profile.nickname).trim(),
      dailyGoalMinutes: Math.max(5, Math.min(240, Number(editForm.dailyGoalMinutes) || 30))
    };
    setProfileData(cleaned);
    try {
      localStorage.setItem('kids_user_profile_data', JSON.stringify(cleaned));
      // Sync displayName into live session user info so EVERY module updates immediately!
      const rawUser = localStorage.getItem('v5_user_info');
      if (rawUser && cleaned.fullName) {
        const parsedUser = JSON.parse(rawUser);
        if (parsedUser && typeof parsedUser === 'object') {
          parsedUser.displayName = cleaned.fullName;
          parsedUser.name = cleaned.fullName;
          localStorage.setItem('v5_user_info', JSON.stringify(parsedUser));
        }
      }
      localStorage.setItem('kids_target_level', cleaned.targetLevel || 'L6 • HSK 4');
      localStorage.setItem('kids_daily_goal_minutes', String(cleaned.dailyGoalMinutes));
      localStorage.setItem('kids_coop_player_name', cleaned.nickname || cleaned.fullName);
      localStorage.setItem('kids_coop_player_avatar', cleaned.avatarIcon || '🐼');
      realtimeGameService.setPlayerInfo({ name: cleaned.nickname || cleaned.fullName, avatar: cleaned.avatarIcon || '🐼' });
      notifyLearnerIdentityChanged({ fullName: cleaned.fullName, nickname: cleaned.nickname });
      syncCloudVaultNow(false).catch(() => {});
    } catch {}
    setCoopName(cleaned.nickname || cleaned.fullName);
    setCoopAvatar(cleaned.avatarIcon || '🐼');
    setIsEditingProfile(false);
    setReportTick((t) => t + 1);
    addToast?.('✨ Đã lưu hồ sơ tài khoản & đồng bộ lên đám mây!', 'success');
  };

  const handleSaveCoopIdentity = () => {
    const cleanName = String(coopName || profileData.fullName).trim().slice(0, 28);
    const cleanAv = String(coopAvatar || profileData.avatarIcon || '🐼').slice(0, 8);
    try {
      localStorage.setItem('kids_coop_player_name', cleanName);
      localStorage.setItem('kids_coop_player_avatar', cleanAv);
      realtimeGameService.setPlayerInfo({ name: cleanName, avatar: cleanAv });
      syncCloudVaultNow(false).catch(() => {});
    } catch {}
    addToast?.(`🌐 Đã cập nhật danh tính Phòng Online: ${cleanAv} ${cleanName}!`, 'success');
  };

  const handleManualCheckIn = () => {
    const res = checkInAccountAttendance(identity.accountId, { source: 'profile_manual' });
    setReportTick((t) => t + 1);
    addToast?.(
      res?.isFirstCheckInToday
        ? `📅 Điểm danh hôm nay thành công! Chuỗi hiện tại: ${res.streakDays} ngày 🔥`
        : `✅ Hôm nay bạn đã điểm danh rồi! Chuỗi hiện tại: ${res?.streakDays || attendance.streakDays} ngày 🔥`,
      'success'
    );
  };

  // CRUD Custom Fields
  const handleAddCustomField = () => {
    if (!newFieldLabel.trim() || !newFieldValue.trim()) {
      addToast?.('⚠️ Vui lòng nhập đầy đủ tên trường và nội dung!', 'warning');
      return;
    }
    const newField = { id: `f_${Date.now()}`, label: newFieldLabel.trim(), value: newFieldValue.trim() };
    const updated = [...customFields, newField];
    setCustomFields(updated);
    try {
      localStorage.setItem('kids_user_custom_fields', JSON.stringify(updated));
      syncCloudVaultNow(false).catch(() => {});
    } catch {}
    setNewFieldLabel('');
    setNewFieldValue('');
    setShowAddFieldModal(false);
    addToast?.(`➕ Đã thêm thông tin "${newField.label}"!`, 'success');
  };

  const handleDeleteCustomField = (id, label) => {
    const updated = customFields.filter((f) => f.id !== id);
    setCustomFields(updated);
    try {
      localStorage.setItem('kids_user_custom_fields', JSON.stringify(updated));
      syncCloudVaultNow(false).catch(() => {});
    } catch {}
    addToast?.(`🗑️ Đã xóa thông tin "${label}"!`, 'info');
  };

  const handleUpdateCustomField = (id) => {
    const updated = customFields.map((f) => (f.id === id ? { ...f, value: editingFieldValue } : f));
    setCustomFields(updated);
    try {
      localStorage.setItem('kids_user_custom_fields', JSON.stringify(updated));
      syncCloudVaultNow(false).catch(() => {});
    } catch {}
    setEditingFieldId(null);
    addToast?.('✏️ Đã cập nhật thông tin!', 'success');
  };

  // CRUD Family Profiles
  const handleAddFamilyMember = () => {
    if (!newFamilyName.trim()) {
      addToast?.('⚠️ Vui lòng nhập tên thành viên gia đình!', 'warning');
      return;
    }
    const newMem = {
      id: `mem_${Date.now()}`,
      name: newFamilyName.trim(),
      role: newFamilyRole,
      level: newFamilyLevel,
      xp: 0,
      stars: 0,
      avatar: newFamilyRole.includes('Phụ Huynh') ? '👨‍💼' : '🌟',
      active: false
    };
    const updated = [...familyMembers, newMem];
    setFamilyMembers(updated);
    try {
      localStorage.setItem('kids_family_members', JSON.stringify(updated));
    } catch {}
    setNewFamilyName('');
    setShowAddFamilyModal(false);
    addToast?.(`👨‍👩‍👧‍👦 Đã thêm hồ sơ "${newMem.name}"!`, 'success');
  };

  const handleDeleteFamilyMember = (id, name) => {
    const updated = familyMembers.filter((m) => m.id !== id);
    setFamilyMembers(updated);
    try {
      localStorage.setItem('kids_family_members', JSON.stringify(updated));
    } catch {}
    addToast?.(`🗑️ Đã xóa hồ sơ thành viên "${name}"!`, 'info');
  };

  const handleSwitchActiveFamilyMember = (mem) => {
    const updated = familyMembers.map((m) => ({ ...m, active: m.id === mem.id }));
    setFamilyMembers(updated);
    try {
      localStorage.setItem('kids_family_members', JSON.stringify(updated));
    } catch {}
    addToast?.(`ℹ️ Để đổi tài khoản & phân quyền thật, vui lòng dùng nút "Đăng Nhập / Đổi TK".`, 'info');
  };

  // Authentication Handlers (Strict Server Verification — NEVER writes v5_auth_token before atomic partition swap!)
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!loginEmail.trim()) {
      addToast?.('⚠️ Vui lòng nhập email hoặc tên đăng nhập!', 'warning');
      return;
    }
    if (!loginPassword) {
      addToast?.('⚠️ Vui lòng nhập mật khẩu!', 'warning');
      return;
    }

    try {
      const profile = getDeviceProfile();
      const res = await fetchWithTimeout('/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getDeviceHeaders() },
        body: JSON.stringify({
          email: loginEmail.trim(),
          username: loginEmail.trim(),
          password: loginPassword,
          deviceId: profile.deviceId,
          deviceName: profile.deviceName,
          browser: profile.browser,
          os: profile.os,
          deviceType: profile.deviceType
        })
      }, 9000);
      const result = await res.json().catch(() => null);
      if (res.ok && (result?.success || result?.ok) && result?.data?.token) {
        setRememberedLogin(loginEmail.trim(), rememberMe);
        const nextActor = result.data.user?.username || result.data.user?.id || 'learner';
        setLoginPassword('');
        // Pass token to App.handleSwitchActor so partition swap completes BEFORE v5_auth_token is written
        onSwitchActor?.(nextActor, result.data.user, result.data.token);
        setViewState('profile');
        addToast?.(`🎉 Đăng nhập thành công! Chào mừng ${result.data.user?.displayName || result.data.user?.name || 'bạn'}!`, 'success');
      } else {
        addToast?.(`❌ ${extractApiErrorMessage(result, 'Đăng nhập không thành công!')}`, 'error');
      }
    } catch {
      addToast?.('❌ Không thể kết nối máy chủ xác thực. Vui lòng kiểm tra kết nối mạng!', 'error');
    }
  };

  const handleChangePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!currPass) {
      addToast?.('⚠️ Vui lòng nhập mật khẩu hiện tại!', 'warning');
      return;
    }
    if (!newPass || newPass.length < 6) {
      addToast?.('⚠️ Mật khẩu mới phải có tối thiểu 6 ký tự!', 'warning');
      return;
    }
    if (newPass === currPass) {
      addToast?.('⚠️ Mật khẩu mới không được trùng mật khẩu hiện tại!', 'warning');
      return;
    }
    if (newPass !== confirmNewPass) {
      addToast?.('❌ Mật khẩu mới xác nhận không khớp!', 'error');
      return;
    }

    const token = getStoredAuthToken();
    if (!isRealJwtToken(token)) {
      addToast?.('🔒 Yêu cầu phiên đăng nhập máy chủ hợp lệ để đổi mật khẩu.', 'warning');
      return;
    }

    try {
      const res = await fetchWithTimeout('/api/v1/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          ...getDeviceHeaders()
        },
        body: JSON.stringify({
          currentPassword: currPass,
          newPassword: newPass,
          revokeOtherSessions: revokeOthersOnPassChange
        })
      }, 9000);
      const data = await res.json().catch(() => null);
      if (!res.ok || (!data?.success && !data?.ok)) {
        addToast?.(`❌ ${extractApiErrorMessage(data, 'Mật khẩu hiện tại không chính xác!')}`, 'error');
        return;
      }
      if (data?.data?.user) {
        localStorage.setItem('v5_user_info', JSON.stringify(data.data.user));
      }
      if (data?.data?.token) {
        localStorage.setItem('v5_auth_token', data.data.token);
      }
      setCurrPass('');
      setNewPass('');
      setConfirmNewPass('');
      loadMySessions();
      addToast?.('🔑 Đổi mật khẩu thành công trên máy chủ & đã làm mới phiên bảo mật!', 'success');
    } catch {
      addToast?.('❌ Không thể kết nối máy chủ để đổi mật khẩu lúc này.', 'error');
    }
  };

  const handleRevokeMySession = async (sessionId, isCurrent) => {
    const token = getStoredAuthToken();
    if (!isRealJwtToken(token)) return;
    if (!window.confirm(isCurrent ? 'Đăng xuất khỏi thiết bị hiện tại?' : 'Thu hồi quyền đăng nhập của thiết bị này?')) return;
    try {
      const res = await fetchWithTimeout(`/api/v1/auth/sessions/${encodeURIComponent(sessionId)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}`, ...getDeviceHeaders() }
      }, 8000);
      if (res.ok) {
        if (isCurrent) {
          onClose?.();
          onLogout?.();
        } else {
          addToast?.('🔌 Đã đăng xuất thiết bị khỏi tài khoản của bạn!', 'success');
          loadMySessions();
        }
      }
    } catch {}
  };

  const handleRevokeAllOtherSessions = async () => {
    const token = getStoredAuthToken();
    if (!isRealJwtToken(token)) return;
    if (!window.confirm('Đăng xuất tất cả các thiết bị khác (chỉ giữ lại thiết bị hiện tại)?')) return;
    try {
      const res = await fetchWithTimeout('/api/v1/auth/sessions/revoke-others', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, ...getDeviceHeaders() }
      }, 8000);
      const json = await res.json().catch(() => null);
      if (res.ok) {
        addToast?.(`🔌 Đã thu hồi ${json?.data?.revokedCount ?? 0} thiết bị khác!`, 'success');
        loadMySessions();
      }
    } catch {}
  };

  // Safe identity resync (never writes fake "Học Viên Nhí Mới"!)
  const executeResyncVerifiedProfile = () => {
    try {
      localStorage.removeItem('kids_user_profile_data');
    } catch {}
    setConfirmResetOpen(false);
    setReportTick((t) => t + 1);
    addToast?.('✅ Đã đồng bộ lại đúng thông tin tài khoản xác thực từ máy chủ!', 'success');
  };

  if (!isOpen) return null;

  const PROFILE_TABS = [
    { id: 'info', label: '👤 Hồ Sơ' },
    { id: 'analytics', label: '📊 Học Lực AI' },
    { id: 'attendance', label: `📅 Điểm Danh (${attendance.streakDays}d)` },
    { id: 'badges', label: `🏆 Thành Tích (${unlockedAchievementsCount}/${achievements.length})` },
    { id: 'family', label: '👨‍👩‍👧 Gia Đình & Online' },
    { id: 'security', label: '🔐 Bảo Mật & Nhật Ký' }
  ];

  return (
    <ViewportModalPortal
      onClose={onClose}
      zIndexClass="z-[999950]"
      ariaLabel="Hồ sơ cá nhân và tài khoản siêu chi tiết"
      backdropClassName="bg-slate-950/94"
      paddingClassName="p-2 sm:p-4"
    >
      <div
        data-user-profile-modal="true"
        className="relative w-full max-w-5xl max-h-[92dvh] overflow-y-auto rounded-3xl border-2 border-pink-500/50 bg-[#0b0e24] p-3 sm:p-5 md:p-6 space-y-4 text-white shadow-2xl custom-scrollbar"
      >
        {/* PINNED TOP HEADER */}
        <div className="sticky top-0 z-30 -mx-3 sm:-mx-5 md:-mx-6 -mt-3 sm:-mt-5 md:-mt-6 px-3.5 sm:px-6 py-3 bg-[#090c1f]/98 flex items-center justify-between gap-2 border-b border-white/10">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-pink-500 via-purple-600 to-cyan-500 border border-pink-300/60 flex items-center justify-center text-xl shadow-lg shrink-0">
              {profileData.avatarIcon || identity.roleMeta.defaultAvatar}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="rounded-full bg-pink-500/20 border border-pink-400/50 px-2 py-0.5 text-[10px] font-black text-pink-200">
                  Hồ Sơ Tài Khoản Pro • Xác Thực
                </span>
                <span className="hidden sm:inline-flex rounded-full bg-emerald-500/15 border border-emerald-400/45 px-2 py-0.5 text-[10px] font-black text-emerald-200">
                  Sức khỏe hồ sơ: {report.accountHealthScore}%
                </span>
              </div>
              <h2 className="text-sm sm:text-lg font-black font-heading text-white truncate">
                {viewState === 'profile' && profileData.fullName}
                {viewState === 'login' && 'ĐĂNG NHẬP TÀI KHOẢN KHÁC'}
                {viewState === 'forgot_password' && 'KHÔI PHỤC MẬT KHẨU AN TOÀN'}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {viewState !== 'profile' && (
              <button
                type="button"
                onClick={() => setViewState('profile')}
                className="px-3 py-1.5 rounded-xl bg-slate-800 text-slate-200 font-black text-xs hover:bg-slate-700 transition cursor-pointer"
              >
                ◀ Về Hồ Sơ
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-2.5 py-1.5 rounded-xl bg-rose-950 border border-rose-500/40 text-rose-200 hover:bg-rose-600 hover:text-white text-xs font-black flex items-center gap-1 transition cursor-pointer"
            >
              <span>Đóng</span>
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* VIEW 1: 6-TAB ACCOUNT COMMAND CENTER */}
        {/* ========================================================================= */}
        {viewState === 'profile' && (
          <div className="space-y-4">
            {/* HERO ACCOUNT CARD */}
            <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border-2 border-pink-400/50 bg-gradient-to-br from-[#23103c] via-[#171238] to-[#0f1735] p-3.5 sm:p-5 shadow-2xl space-y-3 sm:space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative shrink-0">
                    <div className="h-14 w-14 sm:h-20 sm:w-20 rounded-2xl sm:rounded-3xl bg-gradient-to-br from-pink-500 via-purple-500 to-cyan-500 border-2 sm:border-4 border-amber-300 flex items-center justify-center text-3xl sm:text-5xl shadow-xl">
                      {profileData.avatarIcon || identity.roleMeta.defaultAvatar}
                    </div>
                    <span className="absolute -bottom-1 -right-1 px-1.5 py-0.5 rounded-lg bg-amber-400 text-slate-950 border border-amber-200 text-[9.5px] sm:text-[10px] font-black shadow">
                      Lv{levelInfo.level}
                    </span>
                  </div>

                  <div className="min-w-0 space-y-0.5 sm:space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                      <h1 data-profile-verified-name="true" className="text-base sm:text-2xl font-black font-heading text-white truncate">
                        {profileData.fullName}
                      </h1>
                      <span className={`px-2 py-0.5 rounded-full text-[9.5px] sm:text-[10.5px] font-black border whitespace-nowrap ${identity.roleMeta.badgeCls}`}>
                        {identity.roleMeta.badge}
                      </span>
                    </div>

                    <div className="text-[11px] sm:text-xs font-bold text-amber-200 truncate">
                      {levelInfo.rankTitle} • <span className="text-cyan-200">@{identity.username}</span>
                    </div>

                    <p className="hidden sm:block text-[11px] text-slate-300 italic truncate">"{profileData.motto}"</p>

                    <div className="hidden sm:flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] font-mono-code text-slate-300 font-bold">
                      <span>📧 {profileData.email}</span>
                      {profileData.phone && <span>• 📱 {profileData.phone}</span>}
                      <span>• 🎯 Mục tiêu: {profileData.targetLevel}</span>
                    </div>
                  </div>
                </div>

                {/* Action Controls — Even 2×2 on mobile, inline flex on sm+ */}
                <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 shrink-0 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveProfileTab('info');
                      setEditForm(profileData);
                      setIsEditingProfile(true);
                    }}
                    className="min-h-[38px] px-3 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Edit className="h-3.5 w-3.5 shrink-0" /> <span className="truncate">Sửa Hồ Sơ</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onClose?.();
                      openGlobalMistakeNotebook({ tab: 'questions', source: 'all' });
                    }}
                    className="min-h-[38px] px-3 py-2 rounded-xl bg-rose-500/25 hover:bg-rose-500/40 border border-rose-400/50 text-rose-100 font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <BookOpen className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">Sổ Lỗi ({mistakes.activeCount})</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setViewState('login')}
                    className="min-h-[38px] px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs shadow flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Key className="h-3.5 w-3.5 shrink-0" /> <span className="truncate">Đổi TK</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (onLogout) {
                        onClose?.();
                        onLogout();
                      } else {
                        setViewState('login');
                      }
                    }}
                    className="min-h-[38px] px-3 py-2 rounded-xl bg-rose-950 border border-rose-500/45 text-rose-200 font-black text-xs hover:bg-rose-700 hover:text-white flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5 shrink-0" /> <span className="truncate">Đăng Xuất</span>
                  </button>
                </div>
              </div>

              {/* 1-CLICK VIP ACCOUNT CREDENTIAL CARD STUDIO LAUNCHER */}
              <button
                type="button"
                data-profile-open-vip-card="true"
                onClick={() => setShowVipCardStudio(true)}
                className="w-full py-2.5 px-4 rounded-2xl bg-gradient-to-r from-pink-500/35 via-purple-500/35 to-cyan-500/35 hover:brightness-115 border border-pink-300/60 text-white font-black text-xs sm:text-sm shadow-lg flex items-center justify-center gap-2 cursor-pointer transition"
              >
                <span>🪪</span>
                <span>Mở Thẻ Học Viên VIP (Xuất Siêu Ảnh PNG HD • QR Quét Đăng Nhập • File Word • Zalo)</span>
              </button>

              {/* XP LEVEL PROGRESS BAR */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px] font-bold">
                  <span className="text-cyan-200">
                    ⚡ Tiến độ Cấp {levelInfo.level} → Cấp {Math.min(99, levelInfo.level + 1)} ({levelInfo.progressPct}%)
                  </span>
                  <span className="text-slate-300 font-mono-code">
                    Còn {levelInfo.xpToNext.toLocaleString()} XP để lên cấp
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-950/90 border border-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-400 via-pink-500 to-cyan-400 transition-all duration-300"
                    style={{ width: `${Math.max(4, levelInfo.progressPct)}%` }}
                  />
                </div>
              </div>

              {/* 4 REAL LIVE MULTI-MODULE KPI CARDS (ZERO FAKE PLACEHOLDER 0 TỪ!) */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 pt-1">
                <div className="p-3 rounded-2xl bg-slate-950/85 border border-indigo-400/30 space-y-0.5">
                  <div className="text-[10px] text-slate-400 font-bold uppercase">Tổng XP &amp; Cấp Độ</div>
                  <div className="text-lg sm:text-xl font-black text-indigo-300 font-mono-code">
                    +{report.unifiedTotalXP.toLocaleString()} XP
                  </div>
                  <div className="text-[10px] text-slate-300">Cấp {levelInfo.level} • {report.selectedLevel} Active</div>
                </div>

                <div className="p-3 rounded-2xl bg-slate-950/85 border border-amber-400/30 space-y-0.5">
                  <div className="text-[10px] text-slate-400 font-bold uppercase">Ngôi Sao &amp; Xu Arena</div>
                  <div className="text-lg sm:text-xl font-black text-yellow-300 font-mono-code">
                    ⭐ {report.stars.toLocaleString()}
                  </div>
                  <div className="text-[10px] text-amber-200">🪙 {report.coins.toLocaleString()} Xu • ⭐ {arena.campaignStars} Sao Ải</div>
                </div>

                <div className="p-3 rounded-2xl bg-slate-950/85 border border-emerald-400/30 space-y-0.5">
                  <div className="text-[10px] text-slate-400 font-bold uppercase">Kiến Thức Thuần Thục</div>
                  <div data-profile-mastery-total="true" className="text-lg sm:text-xl font-black text-emerald-300 font-mono-code">
                    👑 {mastery.totalMasteredKnowledge.toLocaleString()} Mục
                  </div>
                  <div className="text-[10px] text-emerald-200 truncate">
                    🇬🇧 {mastery.enVocabMastered} • 🇨🇳 {mastery.zhVocabMastered} • 🧠 {arena.correct} đúng
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-slate-950/85 border border-cyan-400/30 space-y-0.5">
                  <div className="text-[10px] text-slate-400 font-bold uppercase">Arena Elo &amp; Điểm Danh</div>
                  <div className="text-lg sm:text-xl font-black text-cyan-300 font-mono-code">
                    {arena.division.emoji} {arena.elo.toLocaleString()}
                  </div>
                  <div className="text-[10px] text-orange-200">
                    🔥 Chuỗi {attendance.streakDays} ngày • {attendance.totalDaysCheckedIn} ngày học
                  </div>
                </div>
              </div>
            </div>

            {/* 6-TAB NAVIGATION BAR */}
            <div data-even-grid="true" className="grid grid-cols-2 lg:grid-cols-6 gap-1.5 rounded-2xl border border-white/10 bg-[#090c1d] p-1.5">
              {PROFILE_TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveProfileTab(t.id)}
                  className={`px-2.5 py-2 rounded-xl text-[11px] font-black transition cursor-pointer truncate text-center ${
                    activeProfileTab === t.id
                      ? 'bg-gradient-to-r from-pink-500 via-fuchsia-500 to-indigo-500 text-white shadow-lg'
                      : 'text-slate-300 hover:text-white bg-slate-900/70'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* ================================================================= */}
            {/* TAB 1: HỒ SƠ & ĐỊNH DANH + CUSTOM FIELDS CRUD */}
            {/* ================================================================= */}
            {activeProfileTab === 'info' && (
              <div className="space-y-4">
                <div className="p-4 sm:p-5 rounded-3xl border border-white/12 bg-[#111530] space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                    <h3 className="text-xs sm:text-sm font-black uppercase text-pink-300 tracking-wider flex items-center gap-2">
                      <User className="h-4 w-4 text-pink-400" />
                      <span>Thông Tin Định Danh Tài Khoản Xác Thực</span>
                    </h3>

                    <button
                      type="button"
                      onClick={() => {
                        if (!isEditingProfile) setEditForm(profileData);
                        setIsEditingProfile(!isEditingProfile);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-pink-500/20 border border-pink-400/50 text-pink-200 text-xs font-black hover:bg-pink-500/35 flex items-center gap-1 cursor-pointer"
                    >
                      <Edit className="h-3.5 w-3.5" />
                      <span>{isEditingProfile ? 'Hủy Sửa' : 'Chỉnh Sửa Hồ Sơ'}</span>
                    </button>
                  </div>

                  {!isEditingProfile ? (
                    <div data-even-mobile="true" data-even-grid="true" className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 text-xs">
                      {[
                        { label: 'Họ & Tên Đầy Đủ', val: profileData.fullName, cls: 'text-white' },
                        { label: 'Tên Thường Gọi / Nickname', val: profileData.nickname || 'Chưa đặt', cls: 'text-amber-300' },
                        { label: 'Tên Đăng Nhập & ID', val: `@${identity.username} (${identity.accountId})`, cls: 'text-indigo-200 font-mono-code' },
                        { label: 'Địa Chỉ Email Xác Thực', val: profileData.email, cls: 'text-cyan-300 font-mono-code' },
                        { label: 'Số Điện Thoại Liên Hệ', val: profileData.phone || 'Chưa cập nhật', cls: 'text-emerald-300 font-mono-code' },
                        { label: 'Ngày Sinh & Giới Tính', val: `${profileData.birthday || 'Chưa cập nhật'} • ${profileData.gender}`, cls: 'text-purple-200' },
                        { label: 'Trường / Lớp Học', val: profileData.schoolGrade || 'Chưa cập nhật', cls: 'text-sky-200' },
                        { label: 'Mục Tiêu Trình Độ', val: profileData.targetLevel || 'L6 • HSK 4', cls: 'text-pink-200' },
                        { label: 'Mục Tiêu Học Mỗi Ngày', val: `${profileData.dailyGoalMinutes || 30} phút / ngày`, cls: 'text-emerald-200' }
                      ].map((row) => (
                        <div key={row.label} className="p-2.5 sm:p-3 rounded-xl sm:rounded-2xl bg-[#0a0e22] border border-white/10">
                          <div className="text-[10px] sm:text-[10.5px] text-slate-400 font-bold truncate">{row.label}</div>
                          <div className={`text-xs sm:text-sm font-black mt-0.5 break-words ${row.cls}`}>{row.val}</div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {/* Avatar Picker */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-black text-amber-200 block">Chọn Biểu Tượng Đại Diện:</label>
                        <div className="flex flex-wrap gap-1.5">
                          {AVATAR_PRESETS.map((av) => (
                            <button
                              key={av}
                              type="button"
                              onClick={() => setEditForm((p) => ({ ...p, avatarIcon: av }))}
                              className={`w-10 h-10 rounded-xl text-xl flex items-center justify-center border-2 cursor-pointer transition ${
                                editForm.avatarIcon === av
                                  ? 'bg-pink-500/30 border-amber-300 scale-110'
                                  : 'bg-slate-950 border-white/10 hover:border-white/30'
                              }`}
                            >
                              {av}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <div>
                          <label className="text-slate-300 font-bold block mb-1">Họ &amp; Tên:</label>
                          <input
                            type="text"
                            value={editForm.fullName}
                            onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
                            className="w-full p-2.5 rounded-xl border border-slate-700 bg-slate-950 text-white font-bold"
                          />
                        </div>
                        <div>
                          <label className="text-slate-300 font-bold block mb-1">Nickname:</label>
                          <input
                            type="text"
                            value={editForm.nickname}
                            onChange={(e) => setEditForm({ ...editForm, nickname: e.target.value })}
                            className="w-full p-2.5 rounded-xl border border-slate-700 bg-slate-950 text-white font-bold"
                          />
                        </div>
                        <div>
                          <label className="text-slate-300 font-bold block mb-1">Số Điện Thoại:</label>
                          <input
                            type="text"
                            value={editForm.phone}
                            onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                            placeholder="VD: 09xx xxx xxx"
                            className="w-full p-2.5 rounded-xl border border-slate-700 bg-slate-950 text-white font-bold"
                          />
                        </div>
                        <div>
                          <label className="text-slate-300 font-bold block mb-1">Ngày Sinh:</label>
                          <input
                            type="date"
                            value={editForm.birthday}
                            onChange={(e) => setEditForm({ ...editForm, birthday: e.target.value })}
                            className="w-full p-2.5 rounded-xl border border-slate-700 bg-slate-950 text-white font-bold"
                          />
                        </div>
                        <div>
                          <label className="text-slate-300 font-bold block mb-1">Giới Tính:</label>
                          <select
                            value={editForm.gender}
                            onChange={(e) => setEditForm({ ...editForm, gender: e.target.value })}
                            className="w-full p-2.5 rounded-xl border border-slate-700 bg-slate-950 text-white font-bold"
                          >
                            <option value="Nữ">Nữ</option>
                            <option value="Nam">Nam</option>
                            <option value="Khác">Khác</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-slate-300 font-bold block mb-1">Trường / Lớp:</label>
                          <input
                            type="text"
                            value={editForm.schoolGrade || ''}
                            onChange={(e) => setEditForm({ ...editForm, schoolGrade: e.target.value })}
                            placeholder="VD: Lớp 3A — Tiểu học..."
                            className="w-full p-2.5 rounded-xl border border-slate-700 bg-slate-950 text-white font-bold"
                          />
                        </div>
                        <div>
                          <label className="text-slate-300 font-bold block mb-1">Mục Tiêu Trình Độ:</label>
                          <input
                            type="text"
                            value={editForm.targetLevel || ''}
                            onChange={(e) => setEditForm({ ...editForm, targetLevel: e.target.value })}
                            placeholder="VD: L6 • IELTS 6.5 • HSK 4"
                            className="w-full p-2.5 rounded-xl border border-slate-700 bg-slate-950 text-white font-bold"
                          />
                        </div>
                        <div>
                          <label className="text-slate-300 font-bold block mb-1">Mục Tiêu (Phút/Ngày):</label>
                          <input
                            type="number"
                            min={5}
                            max={240}
                            value={editForm.dailyGoalMinutes || 30}
                            onChange={(e) => setEditForm({ ...editForm, dailyGoalMinutes: Number(e.target.value) })}
                            className="w-full p-2.5 rounded-xl border border-slate-700 bg-slate-950 text-white font-bold"
                          />
                        </div>
                        <div className="sm:col-span-2 lg:col-span-3">
                          <label className="text-slate-300 font-bold block mb-1">Phương Châm Học Tập:</label>
                          <input
                            type="text"
                            value={editForm.motto}
                            onChange={(e) => setEditForm({ ...editForm, motto: e.target.value })}
                            className="w-full p-2.5 rounded-xl border border-slate-700 bg-slate-950 text-white font-bold"
                          />
                        </div>
                      </div>

                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setIsEditingProfile(false)}
                          className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold text-xs cursor-pointer"
                        >
                          Hủy
                        </button>
                        <button
                          type="button"
                          onClick={handleSaveProfile}
                          className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 text-slate-950 font-black text-xs shadow-lg cursor-pointer"
                        >
                          💾 Lưu Cập Nhật Hồ Sơ
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* CUSTOM ATTRIBUTES CRUD */}
                <div className="p-4 sm:p-5 rounded-3xl border border-white/12 bg-[#111530] space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                    <div>
                      <h3 className="text-xs sm:text-sm font-black uppercase text-amber-300 tracking-wider flex items-center gap-2">
                        <Sparkles className="h-4 w-4 text-yellow-300" />
                        <span>Ghi Chú &amp; Thuộc Tính Hồ Sơ Tùy Chỉnh</span>
                      </h3>
                      <p className="text-[11px] text-slate-400">Thêm sở thích, mục tiêu thi chứng chỉ, giáo viên hướng dẫn... đồng bộ đa thiết bị.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowAddFieldModal(true)}
                      className="px-3 py-1.5 rounded-xl bg-amber-400 text-slate-950 font-black text-xs flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" /> Thêm Trường
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {customFields.map((field) => (
                      <div key={field.id} className="p-3.5 rounded-2xl border border-white/10 bg-[#0a0e22] flex items-start justify-between gap-2.5">
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="text-[11px] font-black text-amber-300 uppercase">{field.label}</div>
                          {editingFieldId === field.id ? (
                            <div className="flex items-center gap-1.5">
                              <input
                                type="text"
                                value={editingFieldValue}
                                onChange={(e) => setEditingFieldValue(e.target.value)}
                                className="flex-1 p-1.5 rounded-lg border border-amber-400 bg-slate-950 text-white text-xs font-bold"
                              />
                              <button
                                type="button"
                                onClick={() => handleUpdateCustomField(field.id)}
                                className="px-2.5 py-1 rounded-lg bg-emerald-500 text-slate-950 text-xs font-black cursor-pointer"
                              >
                                Lưu
                              </button>
                            </div>
                          ) : (
                            <div className="text-xs text-slate-200 font-bold leading-relaxed break-words">{field.value}</div>
                          )}
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => { setEditingFieldId(field.id); setEditingFieldValue(field.value); }}
                            className="p-1.5 rounded-lg bg-white/10 text-slate-300 hover:text-white cursor-pointer"
                            title="Sửa"
                          >
                            <Edit className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteCustomField(field.id, field.label)}
                            className="p-1.5 rounded-lg bg-rose-950 text-rose-300 hover:bg-rose-800 cursor-pointer"
                            title="Xóa"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ================================================================= */}
            {/* TAB 2: HỌC LỰC & KỸ NĂNG AI ĐA PHÂN HỆ */}
            {/* ================================================================= */}
            {activeProfileTab === 'analytics' && (
              <div data-profile-analytics-tab="true" className="space-y-4">
                <SystemGrowthChartsPanel
                  variant="learner"
                  compact
                  title={`📈 Biểu Đồ Tăng Trưởng Học Tập — ${profileData.fullName}`}
                  subtitle="Tiến bộ XP, Sao, Từ vựng Anh–Trung & Kỷ luật điểm danh theo giai đoạn"
                  stats={{
                    xp: report.unifiedTotalXP,
                    stars: report.stars,
                    enMastered: mastery.enVocabMastered,
                    zhMastered: mastery.zhVocabMastered,
                    streak: attendance.streakDays
                  }}
                />
                {/* Bilingual Overview + Mistake Notebook Card */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
                  <div className="p-4 rounded-3xl border border-cyan-400/30 bg-[#111530] space-y-2">
                    <div className="text-xs font-black text-cyan-300 uppercase">🇬🇧 Tiếng Anh (A0 → C2)</div>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="p-2.5 rounded-xl bg-[#0a0e22] border border-white/10">
                        <div className="text-[10px] text-slate-400">Từ vựng thuộc</div>
                        <div className="text-base font-black text-white">{mastery.enVocabMastered}</div>
                      </div>
                      <div className="p-2.5 rounded-xl bg-[#0a0e22] border border-white/10">
                        <div className="text-[10px] text-slate-400">Lý thuyết A0–C2</div>
                        <div className="text-base font-black text-cyan-300">{mastery.enTheoryMastered}</div>
                      </div>
                    </div>
                    <div className="text-[11px] text-slate-300">
                      Tỷ trọng Arena: <strong className="text-cyan-200">{arena.langBalance.enSharePct}%</strong> • Chính xác: <strong className="text-emerald-300">{arena.langBalance.enAccPct}%</strong>
                    </div>
                  </div>

                  <div className="p-4 rounded-3xl border border-rose-400/30 bg-[#111530] space-y-2">
                    <div className="text-xs font-black text-rose-300 uppercase">🇨🇳 Tiếng Trung (HSK 1 → 9)</div>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="p-2.5 rounded-xl bg-[#0a0e22] border border-white/10">
                        <div className="text-[10px] text-slate-400">Từ HSK thuộc</div>
                        <div className="text-base font-black text-white">{mastery.zhVocabMastered}</div>
                      </div>
                      <div className="p-2.5 rounded-xl bg-[#0a0e22] border border-white/10">
                        <div className="text-[10px] text-slate-400">Lý thuyết &amp; Đề HSK</div>
                        <div className="text-base font-black text-pink-300">{mastery.zhTheoryMastered + mastery.hskExamsPassed}</div>
                      </div>
                    </div>
                    <div className="text-[11px] text-slate-300">
                      Tỷ trọng Arena: <strong className="text-pink-200">{arena.langBalance.zhSharePct}%</strong> • Chính xác: <strong className="text-emerald-300">{arena.langBalance.zhAccPct}%</strong>
                    </div>
                  </div>

                  <div className="p-4 rounded-3xl border border-amber-400/35 bg-[#161332] space-y-2.5 flex flex-col justify-between">
                    <div>
                      <div className="text-xs font-black text-amber-300 uppercase flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5" /> Sổ Tay Lỗi Sai Toàn Hệ Thống
                      </div>
                      <div className="grid grid-cols-3 gap-1.5 mt-2 text-center text-xs">
                        <div className="p-2 rounded-xl bg-rose-950/50 border border-rose-400/30">
                          <div className="text-[9.5px] text-rose-200">Cần ôn</div>
                          <div className="text-sm font-black text-rose-300">{mistakes.activeCount}</div>
                        </div>
                        <div className="p-2 rounded-xl bg-amber-950/50 border border-amber-400/30">
                          <div className="text-[9.5px] text-amber-200">Sai lặp</div>
                          <div className="text-sm font-black text-amber-300">{mistakes.repeatedCount}</div>
                        </div>
                        <div className="p-2 rounded-xl bg-emerald-950/50 border border-emerald-400/30">
                          <div className="text-[9.5px] text-emerald-200">Đã sửa</div>
                          <div className="text-sm font-black text-emerald-300">{mistakes.masteredCount}</div>
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onClose?.();
                        openGlobalMistakeNotebook({ tab: 'questions', source: 'all' });
                      }}
                      className="w-full py-2 rounded-xl bg-gradient-to-r from-rose-500 to-amber-500 text-slate-950 font-black text-xs cursor-pointer"
                    >
                      📓 Mở Sổ Phân Tích Full Câu Hỏi →
                    </button>
                  </div>
                </div>

                {/* 6-Skill Cognitive Mastery Matrix */}
                <div className="p-4 sm:p-5 rounded-3xl border border-white/12 bg-[#111530] space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-xs sm:text-sm font-black uppercase text-cyan-300 flex items-center gap-1.5">
                      <Brain className="w-4 h-4" /> Bản Đồ 6 Kỹ Năng Nhận Thức &amp; Arena IQ ({arena.elo.toLocaleString()} Elo)
                    </h3>
                    <span className="text-[11px] font-bold text-slate-300">
                      Tổng đã giải: <strong className="text-white">{arena.solved.toLocaleString()}</strong> câu ({arena.accuracyPct}% chính xác)
                    </span>
                  </div>

                  <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {arena.skills.map((sk) => (
                      <div key={sk.id} className="p-3 rounded-2xl bg-[#0a0e22] border border-white/10 space-y-1.5">
                        <div className="flex items-center justify-between text-xs font-black">
                          <span className="text-white">{sk.emoji} {sk.shortName}</span>
                          <span className="text-cyan-300">{sk.grade} • {sk.mastery}%</span>
                        </div>
                        <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                          <div className={`h-full rounded-full bg-gradient-to-r ${sk.gradient}`} style={{ width: `${Math.max(6, sk.mastery)}%` }} />
                        </div>
                        <div className="flex items-center justify-between text-[10px] text-slate-400 font-bold">
                          <span>Đúng {sk.bayesianAccPct}% ({sk.correct} câu)</span>
                          <span>{sk.statusLabel}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-2xl bg-indigo-950/50 border border-indigo-400/35 px-3.5 py-2.5 text-xs text-indigo-100">
                    <strong className="text-amber-300">🤖 Nhận xét &amp; Chiến lược AI:</strong> {arena.coachSummary}
                  </div>
                </div>

                {/* 300-Stage Campaign & 8 Games Personal Records */}
                <div className="p-4 sm:p-5 rounded-3xl border border-white/12 bg-[#111530] space-y-3">
                  <h3 className="text-xs sm:text-sm font-black uppercase text-fuchsia-300 flex items-center gap-1.5">
                    <Gamepad2 className="w-4 h-4" /> Kỷ Lục Đấu Trường 300 Ải &amp; 8 Siêu Game 3D
                  </h3>
                  <div data-even-grid="true" className="grid grid-cols-2 lg:grid-cols-6 gap-2 text-center text-xs">
                    {[
                      { icon: '🗺️', label: '300 Ải', val: `${arena.stagesCleared}/${arena.totalStages}`, cls: 'text-emerald-300' },
                      { icon: '🦖', label: 'Khủng Long', val: `${arena.games.dinoBestDist.toLocaleString()}m`, cls: 'text-cyan-300' },
                      { icon: '🎩', label: 'Cờ Tỉ Phú', val: `${arena.games.monopolyWins} thắng`, cls: 'text-amber-300' },
                      { icon: '🏰', label: 'Leo Tháp', val: `Tầng ${arena.games.towerBestFloor}/10`, cls: 'text-pink-300' },
                      { icon: '🧭', label: 'Mê Cung', val: `${arena.games.mazesEscaped} lần`, cls: 'text-indigo-300' },
                      { icon: '💎', label: 'Săn Kho Báu', val: `${arena.games.treasuresFound} rương`, cls: 'text-yellow-300' }
                    ].map((g) => (
                      <div key={g.label} className="p-2.5 rounded-2xl bg-[#0a0e22] border border-white/10">
                        <div className="text-lg">{g.icon}</div>
                        <div className="text-[10px] text-slate-400 font-bold">{g.label}</div>
                        <div className={`text-xs font-black mt-0.5 ${g.cls}`}>{g.val}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ================================================================= */}
            {/* TAB 3: ĐIỂM DANH & CHUỖI HỌC TẬP 14 NGÀY */}
            {/* ================================================================= */}
            {activeProfileTab === 'attendance' && (
              <div data-profile-attendance-tab="true" className="p-4 sm:p-5 rounded-3xl border border-white/12 bg-[#111530] space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                  <div>
                    <h3 className="text-xs sm:text-sm font-black uppercase text-emerald-300 flex items-center gap-1.5">
                      <Calendar className="w-4 h-4" /> Sổ Điểm Danh Riêng Biệt &amp; Chuỗi 14 Ngày Gần Nhất
                    </h3>
                    <p className="text-[11px] text-slate-400">Tự động lưu riêng cho từng tài khoản và đồng bộ Cloud Vault.</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleManualCheckIn}
                    className={`px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer ${
                      attendance.todayCheckedIn
                        ? 'bg-emerald-500/20 border border-emerald-400/50 text-emerald-200'
                        : 'bg-gradient-to-r from-emerald-400 to-cyan-400 text-slate-950 shadow'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{attendance.todayCheckedIn ? '✅ Đã Điểm Danh Hôm Nay' : '📅 Điểm Danh Hôm Nay'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
                  <div className="p-3 rounded-2xl bg-[#0a0e22] border border-orange-400/35">
                    <div className="text-[10px] text-slate-400 font-bold">CHUỖI HIỆN TẠI</div>
                    <div className="text-xl font-black text-orange-300 mt-0.5 flex items-center justify-center gap-1">
                      <Flame className="w-4 h-4" /> {attendance.streakDays} ngày
                    </div>
                  </div>
                  <div className="p-3 rounded-2xl bg-[#0a0e22] border border-amber-400/35">
                    <div className="text-[10px] text-slate-400 font-bold">KỶ LỤC CHUỖI</div>
                    <div className="text-xl font-black text-amber-300 mt-0.5">🏆 {attendance.longestStreak} ngày</div>
                  </div>
                  <div className="p-3 rounded-2xl bg-[#0a0e22] border border-emerald-400/35">
                    <div className="text-[10px] text-slate-400 font-bold">TỔNG NGÀY HỌC</div>
                    <div className="text-xl font-black text-emerald-300 mt-0.5">{attendance.totalDaysCheckedIn} ngày</div>
                  </div>
                  <div className="p-3 rounded-2xl bg-[#0a0e22] border border-cyan-400/35">
                    <div className="text-[10px] text-slate-400 font-bold">HOẠT ĐỘNG HÔM NAY</div>
                    <div className="text-xl font-black text-cyan-300 mt-0.5">{attendance.todayActionsCount} thao tác</div>
                  </div>
                </div>

                {/* 14-Day Attendance Visual Calendar */}
                <div className="grid grid-cols-7 gap-2">
                  {(attendance.days14 || []).map((d) => (
                    <div
                      key={d.date}
                      className={`p-2 rounded-2xl border text-center space-y-0.5 ${
                        d.isToday
                          ? 'bg-cyan-500/20 border-cyan-300 ring-1 ring-cyan-300/60'
                          : d.checkedIn
                            ? 'bg-emerald-500/15 border-emerald-400/45'
                            : 'bg-[#0a0e22] border-white/10 opacity-60'
                      }`}
                    >
                      <div className="text-[9.5px] font-bold text-slate-400">{d.weekday}</div>
                      <div className="text-xs font-black text-white">{d.dayNum}</div>
                      <div className="text-sm leading-none">{d.checkedIn ? '✅' : '·'}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ================================================================= */}
            {/* TAB 4: 12 THÀNH TÍCH & HUY HIỆU TÍNH THẬT */}
            {/* ================================================================= */}
            {activeProfileTab === 'badges' && (
              <div className="p-4 sm:p-5 rounded-3xl border border-white/12 bg-[#111530] space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs sm:text-sm font-black uppercase text-yellow-300 flex items-center gap-2">
                    <Trophy className="h-4 w-4 text-yellow-400" />
                    <span>Bảng Thành Tích Thực Tế ({unlockedAchievementsCount}/{achievements.length} Đã Mở)</span>
                  </h3>
                </div>

                <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {achievements.map((b) => (
                    <div
                      key={b.id}
                      className={`p-3.5 rounded-2xl border-2 space-y-2 ${
                        b.unlocked
                          ? 'border-amber-400/75 bg-amber-500/10 shadow-md'
                          : 'border-white/10 bg-[#0a0e22] opacity-80'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="text-3xl leading-none shrink-0">{b.icon}</span>
                          <div className="min-w-0">
                            <div className="text-xs font-black text-white truncate">{b.title}</div>
                            <div className="text-[10.5px] text-slate-400 leading-snug">{b.desc}</div>
                          </div>
                        </div>
                        <span className={`px-1.5 py-0.5 rounded-md text-[9.5px] font-black shrink-0 ${b.unlocked ? 'bg-emerald-400 text-slate-950' : 'bg-white/10 text-slate-300'}`}>
                          {b.unlocked ? '✅ Đạt' : `${b.pct}%`}
                        </span>
                      </div>
                      <div className="space-y-1">
                        <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${b.unlocked ? 'bg-emerald-400' : 'bg-cyan-400'}`}
                            style={{ width: `${Math.max(4, b.pct)}%` }}
                          />
                        </div>
                        <div className="text-[10px] font-mono-code text-slate-400 text-right">
                          {Math.min(b.current, b.target).toLocaleString()} / {b.target.toLocaleString()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ================================================================= */}
            {/* TAB 5: GIA ĐÌNH & DANH TÍNH PHÒNG ONLINE */}
            {/* ================================================================= */}
            {activeProfileTab === 'family' && (
              <div className="space-y-4">
                {/* Online Multiplayer Room Identity Card */}
                <div className="p-4 sm:p-5 rounded-3xl border border-emerald-400/35 bg-[#111530] space-y-3">
                  <h3 className="text-xs sm:text-sm font-black uppercase text-emerald-300 flex items-center gap-2">
                    <Gamepad2 className="w-4 h-4" /> Danh Tính Khi Chơi &amp; Học Trực Tuyến (Phòng 2–12 Người)
                  </h3>
                  <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center">
                    <select
                      value={coopAvatar}
                      onChange={(e) => setCoopAvatar(e.target.value)}
                      className="px-3 py-2 rounded-xl bg-slate-950 border border-white/15 text-lg cursor-pointer"
                    >
                      {AVATAR_PRESETS.map((av) => <option key={av} value={av}>{av}</option>)}
                    </select>
                    <input
                      type="text"
                      value={coopName}
                      onChange={(e) => setCoopName(e.target.value)}
                      placeholder="Tên hiển thị trong phòng Online..."
                      className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-white/15 text-xs font-bold text-white"
                    />
                    <button
                      type="button"
                      onClick={handleSaveCoopIdentity}
                      className="px-4 py-2 rounded-xl bg-emerald-400 text-slate-950 font-black text-xs cursor-pointer whitespace-nowrap"
                    >
                      💾 Cập Nhật Tên Online
                    </button>
                  </div>
                </div>

                {/* Family Profiles CRUD */}
                <div className="p-4 sm:p-5 rounded-3xl border border-white/12 bg-[#111530] space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                    <div>
                      <h3 className="text-xs sm:text-sm font-black uppercase text-cyan-300 flex items-center gap-2">
                        <UserCheck className="h-4 w-4 text-cyan-400" />
                        <span>Thành Viên Gia Đình ({familyMembers.length})</span>
                      </h3>
                      <p className="text-[11px] text-slate-400">Lưu thông tin thành viên trong gia đình cùng đồng hành học tập.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowAddFamilyModal(true)}
                      className="px-3 py-1.5 rounded-xl bg-cyan-500 text-slate-950 font-black text-xs flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" /> Thêm Thành Viên
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {familyMembers.map((mem) => (
                      <div
                        key={mem.id}
                        className={`p-4 rounded-2xl border-2 space-y-2.5 ${
                          mem.active ? 'border-cyan-400 bg-cyan-950/35' : 'border-white/10 bg-[#0a0e22]'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-4xl">{mem.avatar}</span>
                          <span className={`px-2 py-0.5 rounded-full text-[9.5px] font-black border ${mem.active ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400' : 'bg-white/5 text-slate-400 border-white/10'}`}>
                            {mem.active ? '✅ Hiện tại' : 'Thành viên'}
                          </span>
                        </div>
                        <div>
                          <div className="text-sm font-black text-white truncate">{mem.name}</div>
                          <div className="text-[11px] text-cyan-300">{mem.role} • {mem.level}</div>
                        </div>
                        <div className="flex gap-1.5 pt-1">
                          <button
                            type="button"
                            onClick={() => handleSwitchActiveFamilyMember(mem)}
                            disabled={mem.active}
                            className="flex-1 py-1.5 rounded-xl bg-cyan-600 text-white text-[11px] font-black disabled:opacity-40 cursor-pointer"
                          >
                            {mem.active ? 'Đang dùng' : 'Đánh dấu'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteFamilyMember(mem.id, mem.name)}
                            className="p-1.5 rounded-xl bg-rose-950 text-rose-300 border border-rose-500/40 cursor-pointer"
                            title="Xóa"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ================================================================= */}
            {/* TAB 6: BẢO MẬT, THIẾT BỊ ĐĂNG NHẬP & NHẬT KÝ HOẠT ĐỘNG */}
            {/* ================================================================= */}
            {activeProfileTab === 'security' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {/* Change Password */}
                  <div className="p-4 sm:p-5 rounded-3xl border border-white/12 bg-[#111530] space-y-3.5">
                    <h3 className="text-xs sm:text-sm font-black uppercase text-pink-300 flex items-center gap-2">
                      <Key className="h-4 w-4 text-pink-400" />
                      <span>Đổi Mật Khẩu Tài Khoản</span>
                    </h3>
                    <form onSubmit={handleChangePasswordSubmit} className="space-y-3 text-xs">
                      <div>
                        <label className="text-slate-300 font-bold block mb-1">Mật khẩu hiện tại:</label>
                        <input
                          type="password"
                          autoComplete="current-password"
                          value={currPass}
                          onChange={(e) => setCurrPass(e.target.value)}
                          placeholder="••••••••"
                          className="w-full p-2.5 rounded-xl border border-slate-700 bg-slate-950 text-white font-bold"
                        />
                      </div>
                      <div>
                        <label className="text-slate-300 font-bold block mb-1">Mật khẩu mới:</label>
                        <input
                          type="password"
                          autoComplete="new-password"
                          value={newPass}
                          onChange={(e) => setNewPass(e.target.value)}
                          placeholder="Tối thiểu 6 ký tự (khuyên ≥ 8, có chữ & số)"
                          className="w-full p-2.5 rounded-xl border border-slate-700 bg-slate-950 text-white font-bold"
                        />
                        {newPass && (() => {
                          const st = evaluatePasswordStrength(newPass);
                          return <div className={`text-[10.5px] font-bold mt-1 ${st.textColor}`}>Độ mạnh: {st.label}</div>;
                        })()}
                      </div>
                      <div>
                        <label className="text-slate-300 font-bold block mb-1">Xác nhận mật khẩu mới:</label>
                        <input
                          type="password"
                          autoComplete="new-password"
                          value={confirmNewPass}
                          onChange={(e) => setConfirmNewPass(e.target.value)}
                          placeholder="Nhập lại mật khẩu mới"
                          className="w-full p-2.5 rounded-xl border border-slate-700 bg-slate-950 text-white font-bold"
                        />
                      </div>
                      <label className="flex items-center gap-2 text-[11px] text-slate-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={revokeOthersOnPassChange}
                          onChange={(e) => setRevokeOthersOnPassChange(e.target.checked)}
                          className="accent-pink-500 w-3.5 h-3.5"
                        />
                        <span>Đăng xuất tất cả thiết bị khác sau khi đổi mật khẩu</span>
                      </label>
                      <button
                        type="submit"
                        className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-pink-600 to-purple-600 text-white font-black text-xs shadow-lg hover:brightness-110 cursor-pointer"
                      >
                        🔑 Đổi Mật Khẩu Bảo Mật
                      </button>
                    </form>
                  </div>

                  {/* Active Devices */}
                  <div className="p-4 sm:p-5 rounded-3xl border border-cyan-500/30 bg-[#111530] space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h3 className="text-xs sm:text-sm font-black uppercase text-cyan-300 flex items-center gap-1.5">
                          <Smartphone className="h-4 w-4 text-cyan-400" />
                          <span>Thiết Bị Đang Đăng Nhập ({sessionsData.activeCount}/{sessionsData.maxDevices})</span>
                        </h3>
                      </div>
                      <button type="button" onClick={loadMySessions} disabled={sessionsLoading} className="p-1.5 rounded-xl bg-slate-900 border border-white/15 text-cyan-200 cursor-pointer">
                        <RefreshCw className={`h-3.5 w-3.5 ${sessionsLoading ? 'animate-spin' : ''}`} />
                      </button>
                    </div>

                    <div className="space-y-2 max-h-56 overflow-y-auto custom-scrollbar text-xs">
                      {sessionsData.sessions.length === 0 ? (
                        <div className="text-center py-6 text-slate-400">
                          {sessionsLoading ? '⏳ Đang tải danh sách thiết bị...' : 'Chưa có phiên thiết bị từ máy chủ.'}
                        </div>
                      ) : (
                        sessionsData.sessions.map((s) => (
                          <div key={s.id} className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 ${s.isCurrent ? 'bg-cyan-950/40 border-cyan-400/50' : 'bg-[#0a0e22] border-white/10'}`}>
                            <div className="flex items-start gap-2 min-w-0">
                              {s.deviceType === 'mobile' ? <Smartphone className="h-4 w-4 text-cyan-300 shrink-0 mt-0.5" /> : s.deviceType === 'tablet' ? <Tablet className="h-4 w-4 text-purple-300 shrink-0 mt-0.5" /> : <Monitor className="h-4 w-4 text-amber-300 shrink-0 mt-0.5" />}
                              <div className="min-w-0">
                                <div className="font-bold text-white flex items-center gap-1.5 flex-wrap">
                                  <span className="truncate">{s.deviceName}</span>
                                  {s.isCurrent && <span className="px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[9px] font-black">Thiết bị này</span>}
                                </div>
                                <div className="text-[10px] text-slate-400 font-mono-code">
                                  {new Date(s.lastSeenAt).toLocaleString('vi-VN')} {s.ipAddress ? `• ${s.ipAddress}` : ''}
                                </div>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleRevokeMySession(s.id, s.isCurrent)}
                              className="px-2 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/40 text-rose-200 text-[10px] font-black cursor-pointer shrink-0"
                            >
                              {s.isCurrent ? 'Thoát' : 'Gỡ'}
                            </button>
                          </div>
                        ))
                      )}
                    </div>

                    {sessionsData.sessions.length > 1 && (
                      <button
                        type="button"
                        onClick={handleRevokeAllOtherSessions}
                        className="w-full py-2 rounded-xl bg-rose-950/60 hover:bg-rose-900 border border-rose-500/40 text-rose-200 font-black text-xs cursor-pointer"
                      >
                        🔌 Đăng xuất tất cả thiết bị khác
                      </button>
                    )}

                    {canAccessSystemOps && (
                      <div className="pt-2 border-t border-white/10">
                        <button
                          type="button"
                          onClick={() => setConfirmResetOpen(true)}
                          className="w-full py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-cyan-200 text-[11px] font-black cursor-pointer"
                        >
                          🔄 Đồng Bộ Lại Hồ Sơ Xác Thực Từ Máy Chủ
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Combined Server Login History & Recent Account Activity Timeline */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="p-4 rounded-3xl border border-white/12 bg-[#111530] space-y-2.5">
                    <h4 className="text-xs font-black uppercase text-purple-300 flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4" /> Nhật Ký Đăng Nhập Máy Chủ
                    </h4>
                    <div className="space-y-1.5 max-h-56 overflow-y-auto custom-scrollbar text-[11px]">
                      {sessionsData.loginHistory.length === 0 ? (
                        <div className="text-center py-5 text-slate-400">Chưa có bản ghi đăng nhập.</div>
                      ) : (
                        sessionsData.loginHistory.map((l) => (
                          <div key={l.id} className="p-2.5 rounded-xl bg-[#0a0e22] border border-white/10 flex justify-between gap-2">
                            <div className="min-w-0">
                              <div className={`font-bold truncate ${l.success ? 'text-emerald-200' : 'text-rose-300'}`}>
                                [{l.eventType}] {l.reason}
                              </div>
                              <div className="text-[10px] text-slate-400">
                                {new Date(l.createdAt).toLocaleString('vi-VN')} • {l.deviceName || 'Web'}
                              </div>
                            </div>
                            <span className="text-[10px] font-mono-code text-slate-400 shrink-0">{l.ipAddress || '—'}</span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="p-4 rounded-3xl border border-white/12 bg-[#111530] space-y-2.5">
                    <h4 className="text-xs font-black uppercase text-amber-300 flex items-center gap-1.5">
                      <Activity className="w-4 h-4" /> Hoạt Động Học Tập Gần Đây ({report.recentVaultActions.length})
                    </h4>
                    <div className="space-y-1.5 max-h-56 overflow-y-auto custom-scrollbar text-[11px]">
                      {report.recentVaultActions.length === 0 ? (
                        <div className="text-center py-5 text-slate-400">Chưa có hoạt động gần đây.</div>
                      ) : (
                        report.recentVaultActions.map((act, idx) => (
                          <div key={`${act.id || idx}`} className="p-2.5 rounded-xl bg-[#0a0e22] border border-white/10 flex justify-between gap-2">
                            <span className="text-slate-200 font-semibold truncate">{act.label || act.action || 'Hoạt động'}</span>
                            <span className="text-[10px] text-slate-400 shrink-0">
                              {act.at ? new Date(act.at).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) : ''}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* VIEW 2: ĐĂNG NHẬP TÀI KHOẢN KHÁC */}
        {/* ========================================================================= */}
        {viewState === 'login' && (
          <div className="max-w-md mx-auto space-y-5 p-4">
            <div className="text-center space-y-1.5">
              <div className="text-4xl">🔐</div>
              <h3 className="text-xl font-black font-heading text-white">ĐĂNG NHẬP TÀI KHOẢN KHÁC</h3>
              <p className="text-xs text-slate-300">Nhập tài khoản &amp; mật khẩu do Quản trị viên cấp để xác thực máy chủ.</p>
            </div>

            <form onSubmit={handleLoginSubmit} className="space-y-3.5 text-xs border-t border-white/10 pt-4">
              <div>
                <label className="text-slate-300 font-bold block mb-1">Email / Tên Đăng Nhập:</label>
                <input
                  type="text"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="VD: minhanh@kidsenglish.edu.vn"
                  className="w-full p-2.5 rounded-xl border border-slate-700 bg-slate-950 text-white font-bold"
                />
              </div>

              <div>
                <label className="text-slate-300 font-bold block mb-1">Mật Khẩu:</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full p-3 pr-10 rounded-2xl border border-slate-700 bg-slate-950 text-white font-bold"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex justify-between items-center text-xs">
                <label className="flex items-center gap-2 cursor-pointer text-slate-300">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded border-slate-700 text-pink-500"
                  />
                  <span>Ghi nhớ đăng nhập</span>
                </label>

                <button
                  type="button"
                  onClick={() => setViewState('forgot_password')}
                  className="text-pink-300 hover:underline font-bold cursor-pointer"
                >
                  Quên mật khẩu?
                </button>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-600 text-white font-black text-sm shadow-xl cursor-pointer"
              >
                🚀 Đăng Nhập Ngay
              </button>
            </form>

            <div className="text-center text-[11px] text-slate-400 pt-2 border-t border-white/10">
              🔒 Tài khoản học viên được <strong className="text-white">Quản Trị Viên</strong> cấp phát và bảo vệ riêng biệt.
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* VIEW 3: KHÔI PHỤC MẬT KHẨU */}
        {/* ========================================================================= */}
        {viewState === 'forgot_password' && (
          <div className="max-w-lg mx-auto space-y-5 p-4 text-left">
            <div className="text-center space-y-1.5">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-2xl">
                🔐
              </div>
              <h3 className="text-xl font-black font-heading text-white">KHÔI PHỤC MẬT KHẨU AN TOÀN</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Để bảo vệ tài khoản học viên, yêu cầu đặt lại mật khẩu được xác nhận trực tiếp bởi Phụ Huynh hoặc Quản Trị Viên hệ thống.
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!forgotEmail.trim()) {
                  addToast?.('⚠️ Vui lòng nhập email hoặc tên đăng nhập cần khôi phục!', 'warning');
                  return;
                }
                setOtpSent(true);
                addToast?.('📩 Đã ghi nhận yêu cầu hỗ trợ khôi phục mật khẩu!', 'info');
              }}
              className="space-y-3 text-xs"
            >
              <div>
                <label className="text-slate-300 font-bold block mb-1">Email / Tên Tài Khoản Cần Khôi Phục:</label>
                <input
                  type="text"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="VD: minhanh@kidsenglish.edu.vn"
                  className="w-full p-2.5 rounded-xl border border-slate-700 bg-slate-950 text-white font-bold"
                />
              </div>

              {otpSent && (
                <div className="p-3 rounded-2xl bg-emerald-950/60 border border-emerald-400/40 text-emerald-200 leading-relaxed">
                  ✅ Đã tạo yêu cầu khôi phục cho <strong>{forgotEmail}</strong>. Quản trị viên có thể cấp lại mật khẩu mới ngay trong bảng Quản Trị Tài Khoản.
                </div>
              )}

              <div className="flex items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => { setOtpSent(false); setViewState('login'); }}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold cursor-pointer"
                >
                  ← Quay lại Đăng Nhập
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-black shadow-lg cursor-pointer"
                >
                  📩 Gửi Yêu Cầu Khôi Phục
                </button>
              </div>
            </form>
          </div>
        )}

        {/* MODAL THÊM TRƯỜNG TÙY CHỈNH */}
        {showAddFieldModal && (
          <div className="fixed inset-0 z-[1000000] flex items-center justify-center bg-slate-950/85 p-3">
            <div className="w-full max-w-md rounded-3xl border-2 border-amber-400 bg-slate-900 p-5 space-y-4 shadow-2xl">
              <h3 className="text-base font-black text-yellow-300 font-heading">➕ Thêm Thông Tin Hồ Sơ Tùy Chỉnh</h3>
              <div className="space-y-3 text-xs">
                <div>
                  <label className="text-slate-300 font-bold block mb-1">Tên trường thông tin:</label>
                  <input
                    type="text"
                    value={newFieldLabel}
                    onChange={(e) => setNewFieldLabel(e.target.value)}
                    placeholder="VD: Chứng chỉ mục tiêu, Sở thích..."
                    className="w-full p-2.5 rounded-xl border border-slate-700 bg-slate-950 text-white font-bold"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-bold block mb-1">Nội dung:</label>
                  <input
                    type="text"
                    value={newFieldValue}
                    onChange={(e) => setNewFieldValue(e.target.value)}
                    placeholder="VD: Đạt HSK 3 & Flyers cuối năm nay"
                    className="w-full p-2.5 rounded-xl border border-slate-700 bg-slate-950 text-white font-bold"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowAddFieldModal(false)} className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold text-xs cursor-pointer">
                  Hủy
                </button>
                <button type="button" onClick={handleAddCustomField} className="px-5 py-2 rounded-xl bg-amber-400 text-slate-950 font-black text-xs cursor-pointer">
                  Lưu Thông Tin
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL THÊM THÀNH VIÊN GIA ĐÌNH */}
        {showAddFamilyModal && (
          <div className="fixed inset-0 z-[1000000] flex items-center justify-center bg-slate-950/85 p-3">
            <div className="w-full max-w-md rounded-3xl border-2 border-cyan-400 bg-slate-900 p-5 space-y-4 shadow-2xl">
              <h3 className="text-base font-black text-cyan-300 font-heading">👨‍👩‍👧‍👦 Thêm Thành Viên Gia Đình</h3>
              <div className="space-y-3 text-xs">
                <div>
                  <label className="text-slate-300 font-bold block mb-1">Tên thành viên:</label>
                  <input
                    type="text"
                    value={newFamilyName}
                    onChange={(e) => setNewFamilyName(e.target.value)}
                    placeholder="VD: Nguyễn Ngọc Bảo An"
                    className="w-full p-2.5 rounded-xl border border-slate-700 bg-slate-950 text-white font-bold"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-bold block mb-1">Vai trò:</label>
                  <select
                    value={newFamilyRole}
                    onChange={(e) => setNewFamilyRole(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-700 bg-slate-950 text-white font-bold"
                  >
                    <option value="Học Viên Nhí">👧 Học Viên Nhí</option>
                    <option value="Phụ Huynh">👨‍💼 Phụ Huynh</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowAddFamilyModal(false)} className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold text-xs cursor-pointer">
                  Hủy
                </button>
                <button type="button" onClick={handleAddFamilyMember} className="px-5 py-2 rounded-xl bg-cyan-500 text-slate-950 font-black text-xs cursor-pointer">
                  Tạo Hồ Sơ
                </button>
              </div>
            </div>
          </div>
        )}

        <ConfirmActionModal
          isOpen={confirmResetOpen}
          title="Đồng Bộ Lại Hồ Sơ Xác Thực?"
          description="Thao tác này xóa bộ đệm hiển thị cũ và đồng bộ lại đúng họ tên, email & vai trò từ tài khoản máy chủ (giữ nguyên toàn bộ điểm số, sao và tiến độ học)."
          confirmLabel="🔄 Xác Nhận Đồng Bộ"
          tone="warning"
          onConfirm={executeResyncVerifiedProfile}
          onCancel={() => setConfirmResetOpen(false)}
        />

        {showVipCardStudio && (
          <AccountCredentialCardStudio
            items={[
              {
                user: {
                  id: identity.accountId || currentUser?.id || identity.username,
                  displayName: profileData.fullName || identity.displayName,
                  username: identity.username,
                  email: profileData.email || currentUser?.email || '',
                  role: currentUser?.role || identity.role || 'student',
                  level: selectedLevel || currentUser?.level || 'L1',
                  className: currentUser?.className || profileData.targetLevel || 'Lớp Song Ngữ 3D Chuẩn Quốc Tế',
                  maxDevices: sessionsData.maxDevices || currentUser?.maxDevices || 5,
                  expiresAt: currentUser?.expiresAt || null,
                  stars: Number(stars) || 0,
                  streak: Number(attendance?.streak) || 0,
                  mustChangePassword: false
                }
              }
            ]}
            title={`Thẻ Học Viên VIP — ${profileData.fullName || identity.displayName}`}
            subtitle="Thẻ Cá Nhân Lụa Mây Trong Suốt • Quét QR Đăng Nhập Nhanh • Tải Siêu Ảnh PNG HD & File Word"
            oneTimeNotice={false}
            onClose={() => setShowVipCardStudio(false)}
            addToast={addToast}
          />
        )}
      </div>
    </ViewportModalPortal>
  );
}
