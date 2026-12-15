import React, { useState, useEffect, useRef, useCallback, Suspense } from 'react';
import { lazyWithRetry, isChunkLoadError, safeReloadForNewVersion } from './utils/lazyWithRetry.js';
import { Header } from './components/Header.jsx';
import { Dynamic3DBackground } from './components/Dynamic3DBackground.jsx';
import { Global3DMotionEngine } from './components/Global3DMotionEngine.jsx';
import { ToastContainer } from './components/ToastContainer.jsx';
import { MobileBottomBar } from './components/MobileBottomBar.jsx';
import { ROUTE_MAP } from './components/PageLocationBar.jsx';
import { errorReporter } from './services/errorReporter.js';
import SmartErrorAlertBanner from './components/SmartErrorAlertBanner.jsx';
import { scrollToTop } from './utils/scrollHelper.js';
import { OPEN_HANZI_WRITING_EVENT } from './utils/hanziEvents.js';
import {
  shouldProbeBackendApi,
  markBackendApiUnavailable,
  resetBackendCircuitBreaker,
  cancelPendingCloudProgressSync,
  recordDailyActivity
} from './services/learningProgressHub.js';
import { DBSyncEngine } from './services/dbSyncEngine.js';
import { flushOfflineSrsQueue } from './services/srsService.js';
import { getSavedUiTheme, toggleUiTheme, subscribeUiTheme } from './services/themeEngine.js';

import { ChildLockProvider, useChildLock } from './contexts/ChildLockContext.jsx';
import { CoStudyRoomProvider } from './contexts/CoStudyRoomContext.jsx';
import ChildLockFloatingBadge from './components/ChildLockFloatingBadge.jsx';
import { AppShellSkeleton, DashboardTabSkeleton } from './components/LoadingSkeleton.jsx';
import { SectionErrorBoundary } from './components/SectionErrorBoundary.jsx';
import {
  hydrateVaultOnBoot,
  installVaultLifecycleHooks,
  getSavedScrollPosition,
  recordUserAction,
  snapshotAllLocalStorageToVault,
  purgeAuthKeysFromVault
} from './services/userStateVault.js';
import {
  installResourceLifecycleHooks,
  notifyActiveRouteChange
} from './services/resourceLifecycleManager.js';
import { installDevicePerformanceEngine } from './services/devicePerformanceEngine.js';
import {
  getLiveSystemSnapshot,
  installLiveSystemSync,
  subscribeLiveSystemConfig,
  refreshLiveSystemSnapshot,
  isModuleEnabled
} from './services/liveSystemConfig.js';
import {
  evaluateBootLifecycle,
  installAutoReturnIntroLifecycle,
  ensureCurrentAccountInitialized,
  activateAccountPartition,
  saveCurrentAccountPartition,
  checkInAccountAttendance,
  clearLastReturnReason,
  triggerManualReturnToIntroPreview
} from './services/accountSessionEngine.js';

const UserVaultStatusModal = lazyWithRetry(() => import('./components/UserVaultStatusModal.jsx'));
const EcoSleepControlModal = lazyWithRetry(() => import('./components/EcoSleepControlModal.jsx'));
const GlobalCommandPalette = lazyWithRetry(() => import('./components/GlobalCommandPalette.jsx'));
const BackgroundMusicPlayer = lazyWithRetry(() =>
  import('./components/BackgroundMusicPlayer.jsx').then((m) => ({ default: m.BackgroundMusicPlayer }))
);
const AuthGateScreen = lazyWithRetry(() => import('./components/AuthGateScreen.jsx'));
const ParentalUnlockModal = lazyWithRetry(() => import('./components/ParentalUnlockModal.jsx'));
const KioskExitOverlay = lazyWithRetry(() => import('./components/KioskExitOverlay.jsx'));
const SessionGuardModal = lazyWithRetry(() => import('./components/SessionGuardModal.jsx'));
const GlobalAiCopilotWidget = lazyWithRetry(() => import('./components/GlobalAiCopilotWidget.jsx'));
const DailyAlarmOverlay = lazyWithRetry(() =>
  import('./components/DailyAlarmOverlay.jsx').then((m) => ({ default: m.DailyAlarmOverlay }))
);
const SystemStatusErrorScreen = lazyWithRetry(() =>
  import('./components/SystemStatusErrorScreen.jsx').then((m) => ({ default: m.SystemStatusErrorScreen }))
);

const KidsEnglishDashboard = lazyWithRetry(() =>
  import('./components/KidsEnglishDashboard.jsx').then((m) => ({ default: m.KidsEnglishDashboard }))
);
const LandingIntroHero = lazyWithRetry(() => import('./components/LandingIntroHero.jsx'));
const AdminSuperCrudStudioModal = lazyWithRetry(() => import('./components/AdminSuperCrudStudioModal.jsx'));
const AdminDashboardView = lazyWithRetry(() => import('./components/AdminDashboardView.jsx'));
const DailyPlannerPage = lazyWithRetry(() => import('./components/DailyPlannerPage.jsx'));

const STORAGE_KEY_SESSION_GUARD = 'kids_session_lock_guard';
const STORAGE_KEY_LAST_TAB = 'kids_last_active_tab';

// V14.0 Evaluate Cold Start ("tắt chạy nền") & 3-Minute Away Return-to-Intro BEFORE first paint
const INITIAL_BOOT_LIFECYCLE = evaluateBootLifecycle();

const isSessionGuardActive = () => {
  try {
    const val = localStorage.getItem(STORAGE_KEY_SESSION_GUARD);
    return val === null ? true : val === 'true'; // Enabled by default to prevent accidental logout/intro bounce during active session
  } catch {
    return true;
  }
};

const isLocalAuthActive = () => {
  try {
    return localStorage.getItem('kids_authenticated') === 'true' && Boolean(localStorage.getItem('v5_auth_token'));
  } catch {
    return false;
  }
};

const getTabFromHash = (respectBootIntroReturn = false) => {
  try {
    if (respectBootIntroReturn && INITIAL_BOOT_LIFECYCLE.shouldReturnToIntro) {
      return 'intro';
    }
    const rawHash = window.location.hash.replace(/^#\/?/, '').trim();
    const hash = rawHash.split('?')[0].trim();
    const authed = isLocalAuthActive();
    const guardOn = isSessionGuardActive();

    if (!hash || hash === 'intro' || hash === 'gioi-thieu') {
      // During an active live tab reload (F5 < 3 min), restore last learning tab if Session Guard is ON
      if (authed && guardOn && !INITIAL_BOOT_LIFECYCLE.shouldReturnToIntro) {
        const lastTab = localStorage.getItem(STORAGE_KEY_LAST_TAB);
        if (lastTab && lastTab !== 'intro' && lastTab !== 'auth') return lastTab;
        return 'home';
      }
      return 'intro';
    }
    if (hash === 'auth' || hash === 'dang-nhap') {
      if (authed && guardOn && !INITIAL_BOOT_LIFECYCLE.shouldReturnToIntro) {
        const lastTab = localStorage.getItem(STORAGE_KEY_LAST_TAB);
        if (lastTab && lastTab !== 'intro' && lastTab !== 'auth') return lastTab;
        return 'home';
      }
      return 'auth';
    }
    for (const [tabKey, info] of Object.entries(ROUTE_MAP)) {
      if (info.slug === hash || tabKey === hash) return tabKey;
    }
    if (hash) return 'not_found';
    if (authed && guardOn) return localStorage.getItem(STORAGE_KEY_LAST_TAB) || 'home';
  } catch (e) { }
  return 'intro';
};

function MainAppContent({ toasts, addToast, dismissToast, activeSystemError, setActiveSystemError }) {
  const { isChildLocked, isUnlockModalOpen, requestUnlock, lockedTarget } = useChildLock();

  const [isOffline, setIsOffline] = useState(() => (typeof navigator !== 'undefined' ? !navigator.onLine : false));
  const [offlineScreenOpen, setOfflineScreenOpen] = useState(false);

  useEffect(() => {
    const onOffline = () => {
      setIsOffline(true);
      setOfflineScreenOpen(true);
    };
    const onOnline = () => {
      setIsOffline(false);
      setOfflineScreenOpen(false);
      resetBackendCircuitBreaker();
      DBSyncEngine.flushOfflineQueue().catch(() => { });
      flushOfflineSrsQueue().catch(() => { });
      addToast?.('🟢 Đã kết nối lại Internet thành công & tự động đồng bộ tiến độ!', 'success');
    };
    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);
    return () => {
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('online', onOnline);
    };
  }, [addToast]);

  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    try {
      return localStorage.getItem('kids_authenticated') === 'true' && Boolean(localStorage.getItem('v5_auth_token'));
    } catch {
      return false;
    }
  });

  const [currentActor, setCurrentActor] = useState(() => {
    try {
      return localStorage.getItem('kids_active_actor') || 'minh_anh';
    } catch {
      return 'minh_anh';
    }
  });

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('v5_user_info');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [currentAccountId, setCurrentAccountId] = useState(() =>
    ensureCurrentAccountInitialized(currentActor, currentUser)
  );
  const [returnIntroNotice, setReturnIntroNotice] = useState(() =>
    INITIAL_BOOT_LIFECYCLE.shouldReturnToIntro ? INITIAL_BOOT_LIFECYCLE.reason : null
  );
  const [activeTab, setActiveTab] = useState(() => getTabFromHash(true));
  const [pendingTargetTab, setPendingTargetTab] = useState(() => {
    // Preserve deep-linked URL hashes / PWA shortcuts even across cold-start Intro screen
    const rawTarget = getTabFromHash(false);
    return rawTarget && rawTarget !== 'intro' && rawTarget !== 'auth' && rawTarget !== 'not_found'
      ? rawTarget
      : null;
  });
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [uiTheme, setUiTheme] = useState(() => getSavedUiTheme());
  const [longmanTrigger, setLongmanTrigger] = useState(0);
  const [userProfileTrigger, setUserProfileTrigger] = useState(0);
  const [cmsTrigger, setCmsTrigger] = useState(0);
  const [homeworkTrigger, setHomeworkTrigger] = useState(0);
  const [adminCrudOpen, setAdminCrudOpen] = useState(false);
  const [studentPreviewMode, setStudentPreviewMode] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [sessionLockEnabled, setSessionLockEnabled] = useState(() => isSessionGuardActive());
  const [guardModal, setGuardModal] = useState({ isOpen: false, mode: 'logout' });
  const [vaultModalOpen, setVaultModalOpen] = useState(false);
  const [ecoModalOpen, setEcoModalOpen] = useState(false);
  const [liveConfig, setLiveConfig] = useState(() => getLiveSystemSnapshot());
  const [dismissedAnnouncement, setDismissedAnnouncement] = useState('');
  const allowIntroPeekRef = useRef(Boolean(INITIAL_BOOT_LIFECYCLE.shouldReturnToIntro));
  const activeTabRef = useRef(activeTab);
  const isAuthenticatedRef = useRef(isAuthenticated);
  const isAdminWorkspaceRef = useRef(false);
  const didBootScrollRestoreRef = useRef(false);

  // Subscribe to global theme changes + Global Ctrl+K / Cmd+K Command Palette hotkey
  useEffect(() => {
    const unsub = subscribeUiTheme((next) => setUiTheme(next));
    const onGlobalKey = (e) => {
      if (isChildLocked || isAdminWorkspaceRef.current) return;
      if ((e.ctrlKey || e.metaKey) && String(e.key || '').toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onGlobalKey);
    return () => {
      unsub();
      window.removeEventListener('keydown', onGlobalKey);
    };
  }, [isChildLocked]);

  const handleToggleTheme = useCallback(() => {
    const next = toggleUiTheme();
    setUiTheme(next);
    addToast?.(
      next === 'daylight'
        ? '☀️ Đã chuyển sang Giao Diện Sáng Học Tập (Daylight Paper Pro)!'
        : '🌌 Đã chuyển sang Giao Diện Cosmic 3D (Đêm Vũ Trụ)!',
      'info'
    );
  }, [addToast]);

  useEffect(() => {
    activeTabRef.current = activeTab;
    notifyActiveRouteChange(activeTab);
  }, [activeTab]);

  useEffect(() => {
    isAuthenticatedRef.current = isAuthenticated;
  }, [isAuthenticated]);

  // Boot Zero-Loss Vault + Smart Resource Auto-Sleep Manager + Live Cloudflare Admin Sync
  // + V14.0 Auto-Return-to-Intro (3-min away & background kill) + Per-Account Daily Attendance
  useEffect(() => {
    let isUnmounted = false;
    let cleanup = () => { };
    const cleanupPerf = installDevicePerformanceEngine();
    const cleanupEco = installResourceLifecycleHooks();
    const cleanupLive = installLiveSystemSync();
    const cleanupAutoReturn = installAutoReturnIntroLifecycle({
      getActiveTab: () => activeTabRef.current,
      isAuthenticatedFn: () => isAuthenticatedRef.current
    });

    if (INITIAL_BOOT_LIFECYCLE.shouldReturnToIntro && INITIAL_BOOT_LIFECYCLE.reason) {
      const r = INITIAL_BOOT_LIFECYCLE.reason;
      const reasonText = 'vừa mở lại sau khi tắt chạy nền / đóng ứng dụng';
      recordUserAction(
        'boot_return_intro',
        `Tự động mở Màn hình Giới thiệu (${reasonText}) — giữ nguyên dữ liệu & điểm danh của ${r.accountName}`,
        { important: true, tab: r.savedTab, code: r.code }
      );
      saveCurrentAccountPartition(r.accountId);
      addToast(
        `🛡️ Đã trở về Màn hình Giới thiệu (${reasonText}). Toàn bộ dữ liệu & điểm danh của ${r.accountName} đã được lưu nguyên vẹn!`,
        'info'
      );
    } else if (isAuthenticatedRef.current) {
      const acctId = ensureCurrentAccountInitialized(currentActor, currentUser);
      setCurrentAccountId(acctId);
      checkInAccountAttendance(acctId, { source: 'session_active_boot', tab: activeTabRef.current });
    }

    const unsubLive = subscribeLiveSystemConfig((snap) => {
      setLiveConfig(snap);
      // Respect user's explicit local 3D background customization; only apply server default if user has none saved
      if (snap?.systemConfig?.theme3D) {
        let hasLocalBg = false;
        try { hasLocalBg = Boolean(localStorage.getItem('system_bg_config_v1')); } catch { }
        if (!hasLocalBg) {
          setBgConfig((prev) => ({
            ...prev,
            theme: snap.systemConfig.theme3D || prev.theme,
            opacity: typeof snap.systemConfig.bgOpacity === 'number' ? snap.systemConfig.bgOpacity : prev.opacity
          }));
        }
      }
    });

    hydrateVaultOnBoot().then(({ restoredCount }) => {
      if (isUnmounted) return;
      if (restoredCount > 0) {
        addToast(`🛡️ Đã khôi phục ${restoredCount} mục trạng thái học tập từ IndexedDB Vault!`, 'success');
      }
      cleanup = installVaultLifecycleHooks(() => activeTabRef.current);
    });

    // Flush any queued offline mutations cleanly on boot when online
    if (typeof navigator === 'undefined' || navigator.onLine !== false) {
      DBSyncEngine.flushOfflineQueue().catch(() => { });
      flushOfflineSrsQueue().catch(() => { });
    }

    return () => {
      isUnmounted = true;
      cleanup();
      cleanupPerf();
      cleanupEco();
      cleanupLive();
      cleanupAutoReturn();
      unsubLive();
    };
  }, []);

  const handleToggleSessionLock = (nextVal) => {
    setSessionLockEnabled(nextVal);
    try {
      localStorage.setItem(STORAGE_KEY_SESSION_GUARD, String(Boolean(nextVal)));
    } catch { }
  };

  const [bgConfig, setBgConfig] = useState(() => {
    try {
      const saved = localStorage.getItem('system_bg_config_v1');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn(e);
    }
    return { theme: 'galaxy3d', customUrl: '', customType: 'image', opacity: 0.85, blur: 0, speed: 1.0 };
  });

  // React immediately (<1s) when another device updates background or synced UI config
  useEffect(() => {
    const onRemoteVaultSync = (ev) => {
      const keys = ev?.detail?.keys;
      if (!Array.isArray(keys)) return;
      if (keys.includes('system_bg_config_v1')) {
        try {
          const saved = localStorage.getItem('system_bg_config_v1');
          if (saved) setBgConfig(JSON.parse(saved));
        } catch {}
      }
    };
    window.addEventListener('kids-vault-updated', onRemoteVaultSync);
    return () => window.removeEventListener('kids-vault-updated', onRemoteVaultSync);
  }, []);

  // Verify server session on load (skips seamlessly on static hosts or local token_v6_ sessions)
  useEffect(() => {
    const token = localStorage.getItem('v5_auth_token');
    if (!token || token.startsWith('token_v6_') || !shouldProbeBackendApi()) return;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 1800);

    fetch('/api/v1/me', {
      headers: { Authorization: `Bearer ${token}` },
      signal: controller.signal
    })
      .then(async (res) => {
        clearTimeout(timeoutId);
        const ct = res.headers.get('content-type') || '';
        if (!ct.includes('application/json')) {
          markBackendApiUnavailable();
          return null;
        }
        const data = await res.json();
        return { status: res.status, data };
      })
      .then((payload) => {
        if (!payload) return;
        if (payload.data?.success && payload.data?.data?.user) {
          const user = payload.data.data.user;
          setCurrentUser(user);
          setIsAuthenticated(true);
          const actor = user.role === 'admin' ? 'bao_nguyen' : 'minh_anh';
          setCurrentActor(actor);
          try {
            localStorage.setItem('kids_active_actor', actor);
            localStorage.setItem('v5_user_info', JSON.stringify(user));
          } catch { }
        } else if (payload.status === 401 || payload.status === 403) {
          // Never force-kick authenticated learners out to Intro if session lock is enabled
          if (!isSessionGuardActive()) {
            handleLogout();
          } else {
            markBackendApiUnavailable();
          }
        }
      })
      .catch(() => {
        clearTimeout(timeoutId);
        markBackendApiUnavailable();
      });

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, []);

  const handleLoginSuccess = (actorId, userObj) => {
    // V14.0 Per-Account Isolated Partition Hot-Swap + Separate Daily Attendance Check-In
    const swapped = activateAccountPartition(actorId, userObj);
    setCurrentAccountId(swapped.accountId);
    setIsAuthenticated(true);
    setCurrentActor(actorId);
    setCurrentUser(userObj || null);
    setReturnIntroNotice(null);
    clearLastReturnReason();

    try {
      localStorage.setItem('kids_authenticated', 'true');
      localStorage.setItem('kids_active_actor', actorId);
      if (!localStorage.getItem('v5_auth_token')) {
        localStorage.setItem('v5_auth_token', `token_v6_session_${Date.now()}`);
      }
      if (userObj) localStorage.setItem('v5_user_info', JSON.stringify(userObj));
    } catch (e) { }

    recordDailyActivity('login');
    recordUserAction(
      'account_login',
      `Đăng nhập & điểm danh tài khoản: ${swapped.meta?.displayName || actorId} (Chuỗi ${swapped.checkIn?.streakDays || 1} ngày)`,
      { important: true, accountId: swapped.accountId, tab: swapped.lastTab }
    );
    saveCurrentAccountPartition(swapped.accountId);

    if (swapped.checkIn?.isFirstCheckInToday) {
      addToast(
        `📅 Đã điểm danh tự động hôm nay cho ${swapped.meta?.displayName}! Chuỗi liên tiếp: ${swapped.checkIn.streakDays} ngày 🔥`,
        'success'
      );
    }

    const destTab =
      pendingTargetTab && pendingTargetTab !== 'intro' && pendingTargetTab !== 'auth'
        ? pendingTargetTab
        : (swapped.lastTab && swapped.lastTab !== 'intro' && swapped.lastTab !== 'auth'
          ? swapped.lastTab
          : (activeTab !== 'intro' && activeTab !== 'auth' ? activeTab : 'home'));
    setPendingTargetTab(null);
    setActiveTab(destTab);
    try {
      const slug = ROUTE_MAP[destTab]?.slug || destTab;
      window.location.hash = `#/${slug}`;
    } catch (e) { }
  };

  const handleLogout = useCallback((targetAfterLogout = 'auth') => {
    cancelPendingCloudProgressSync();
    const existingToken = (() => {
      try { return localStorage.getItem('v5_auth_token') || ''; } catch { return ''; }
    })();

    // Best-effort server token revocation (non-blocking)
    if (existingToken && !existingToken.startsWith('token_v6_')) {
      fetch('/api/v1/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${existingToken}` }
      }).catch(() => { });
    }

    // Flush & preserve 100% of this account's partition & attendance BEFORE purging auth keys!
    recordUserAction('account_logout', 'Đăng xuất an toàn (toàn bộ dữ liệu & điểm danh được lưu riêng trong Vault)', {
      important: true,
      accountId: currentAccountId
    });
    saveCurrentAccountPartition(currentAccountId);
    snapshotAllLocalStorageToVault();

    // Purge auth keys from BOTH localStorage and IndexedDB Vault (eliminates Zombie Login bug)
    purgeAuthKeysFromVault().catch(() => { });

    setIsAuthenticated(false);
    setCurrentUser(null);
    setReturnIntroNotice(null);
    setGuardModal({ isOpen: false, mode: 'logout' });
    setActiveTab(targetAfterLogout);
    addToast('🔒 Đã đăng xuất an toàn! Phiên đăng nhập đã được thu hồi và dữ liệu học tập vẫn lưu riêng biệt.', 'info');
  }, [currentAccountId, addToast]);

  const handleSafeLogout = () => {
    if (isChildLocked) {
      requestUnlock(() => setGuardModal({ isOpen: true, mode: 'logout' }), 'Xác thực phụ huynh để đăng xuất');
      return;
    }
    setGuardModal({ isOpen: true, mode: 'logout' });
  };

  const handleSwitchActor = (actorId, userObj = null) => {
    const swapped = activateAccountPartition(actorId, userObj);
    setCurrentActor(actorId);
    setCurrentAccountId(swapped.accountId);
    setCurrentUser(userObj || null);
    if (!userObj && actorId !== 'bao_nguyen') {
      setStudentPreviewMode(false);
    }
    try {
      localStorage.setItem('kids_active_actor', actorId);
      if (userObj) localStorage.setItem('v5_user_info', JSON.stringify(userObj));
      else localStorage.removeItem('v5_user_info');
    } catch (e) { }
    recordUserAction(
      'account_switch',
      `Chuyển sang tài khoản: ${swapped.meta?.displayName || actorId} (Điểm danh chuỗi ${swapped.checkIn?.streakDays || 1} ngày)`,
      { important: true, accountId: swapped.accountId }
    );
    saveCurrentAccountPartition(swapped.accountId);
    addToast(
      `👤 Đã chuyển sang dữ liệu & điểm danh riêng của ${swapped.meta?.displayName || actorId}!`,
      'success'
    );
  };

  const handleSafeSwitchActor = (actorId, userObj = null) => {
    if (isChildLocked) {
      requestUnlock(() => handleSwitchActor(actorId, userObj), 'Xác thực phụ huynh để đổi tài khoản');
      return;
    }
    handleSwitchActor(actorId, userObj);
  };

  const triggerDashboardModal = useCallback((setter) => {
    if (activeTabRef.current === 'daily_planner') {
      setActiveTab('home');
    }
    setter((prev) => prev + 1);
  }, []);

  const clearDashboardModalTriggers = useCallback(() => {
    setLongmanTrigger(0);
    setUserProfileTrigger(0);
    setCmsTrigger(0);
    setHomeworkTrigger(0);
  }, []);

  const handleSafeSetActiveTab = useCallback((newTab) => {
    if (newTab === activeTabRef.current) return;
    if (isAuthenticatedRef.current && sessionLockEnabled && (newTab === 'intro' || newTab === 'auth') && !allowIntroPeekRef.current) {
      setGuardModal({ isOpen: true, mode: 'intro' });
      return;
    }
    allowIntroPeekRef.current = false;
    if (isChildLocked) {
      requestUnlock(() => {
        setActiveTab(newTab);
        scrollToTop(true);
      }, 'Bé muốn chuyển sang mục học khác');
      return;
    }
    setActiveTab(newTab);
    scrollToTop(true);
  }, [sessionLockEnabled, isChildLocked, requestUnlock]);

  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => { });
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => { });
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const handleFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', handleFs);
    return () => document.removeEventListener('fullscreenchange', handleFs);
  }, []);

  // Admin route protection guard
  const adminTabs = ['db_table', 'import_wizard', 'trash_can', 'audit_log', 'qa_checklist'];
  useEffect(() => {
    if (adminTabs.includes(activeTab) && currentActor !== 'bao_nguyen' && currentUser?.role !== 'admin') {
      addToast('⚠️ Bạn không có quyền truy cập trang Quản Trị Viên! (Yêu cầu tài khoản Admin)', 'warning');
      setActiveTab('home');
    }
  }, [activeTab, currentActor, currentUser]);

  // Persist last active learning tab & synchronize activeTab with URL hash
  useEffect(() => {
    if (isAuthenticated && activeTab && activeTab !== 'intro' && activeTab !== 'auth') {
      try {
        localStorage.setItem(STORAGE_KEY_LAST_TAB, activeTab);
      } catch { }
      const routeTitle = ROUTE_MAP[activeTab]?.title || activeTab;
      recordUserAction('navigate', `Mở trang: ${routeTitle}`, { tab: activeTab });
      snapshotAllLocalStorageToVault();
    }
    const currentSlug = ROUTE_MAP[activeTab]?.slug || activeTab;
    const existingQuery = window.location.hash.includes('?')
      ? `?${window.location.hash.split('?')[1]}`
      : '';
    const targetHash = `#/${currentSlug}${existingQuery}`;
    if (window.location.hash !== targetHash) {
      window.history.replaceState(null, '', targetHash);
    }
  }, [activeTab, isAuthenticated]);

  // Listen for CoStudyRoom cross-tab navigation sync (guarded by Child Lock & Session Guard)
  useEffect(() => {
    const handler = (e) => {
      const targetTab = e?.detail?.tabId;
      if (targetTab) {
        handleSafeSetActiveTab(targetTab);
      }
    };
    window.addEventListener('kids-costudy-navigate', handler);
    return () => window.removeEventListener('kids-costudy-navigate', handler);
  }, [handleSafeSetActiveTab]);

  // V16.0 Listen for universal "✍️ Tập Viết Hán Tự" jump from Dictionary, HSK 3.0 Curriculum & Encyclopedia
  useEffect(() => {
    const onOpenHanziWrite = (e) => {
      const detail = e?.detail || {};
      const jump = () => {
        setActiveTab('chinese_writing');
        scrollToTop(true);
        if (detail.text && !detail.openOnly) {
          addToast(`✍️ Mở Studio Tập Viết từng nét cho "${detail.text}"!`, 'success');
        }
      };
      if (isChildLocked && activeTabRef.current !== 'chinese_writing') {
        requestUnlock(jump, 'Bé mở Studio Tập Viết Chữ Hán');
        return;
      }
      jump();
    };
    window.addEventListener(OPEN_HANZI_WRITING_EVENT, onOpenHanziWrite);
    return () => window.removeEventListener(OPEN_HANZI_WRITING_EVENT, onOpenHanziWrite);
  }, [isChildLocked, requestUnlock, addToast]);

  // Restore exact scroll offset on page reload, scroll top on subsequent navigation
  useEffect(() => {
    if (!didBootScrollRestoreRef.current) {
      didBootScrollRestoreRef.current = true;
      const savedY = getSavedScrollPosition(activeTab);
      if (savedY > 60) {
        const t = setTimeout(() => window.scrollTo({ top: savedY, behavior: 'auto' }), 380);
        return () => clearTimeout(t);
      }
    }
    scrollToTop(true);
    return undefined;
  }, [activeTab]);

  // Handle URL hash changes with child lock + anti-intro-bounce protection
  useEffect(() => {
    const handleHashChange = () => {
      const rawHash = window.location.hash.replace(/^#\/?/, '').split('?')[0].trim();
      const wantsIntroOrAuth = !rawHash || rawHash === 'intro' || rawHash === 'gioi-thieu' || rawHash === 'auth' || rawHash === 'dang-nhap';

      // Intercept browser Back button or accidental #/gioi-thieu jump while logged in & guarded
      if (isAuthenticated && sessionLockEnabled && wantsIntroOrAuth && !allowIntroPeekRef.current) {
        const currentSlug = ROUTE_MAP[activeTab]?.slug || activeTab;
        window.history.replaceState(null, '', `#/${currentSlug}`);
        addToast('🛡️ Chế độ Giữ Phiên đang bật — đã chặn văng ra Trang Giới Thiệu!', 'info');
        return;
      }

      const newTab = getTabFromHash();
      if (newTab !== activeTab) {
        if (isChildLocked) {
          const currentSlug = ROUTE_MAP[activeTab]?.slug || activeTab;
          window.history.replaceState(null, '', `#/${currentSlug}`);
          requestUnlock(() => {
            setActiveTab(newTab);
            scrollToTop(true);
          }, 'Bé chuyển trang qua địa chỉ URL');
          return;
        }
        setActiveTab(newTab);
        scrollToTop(true);
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [activeTab, isChildLocked, requestUnlock, isAuthenticated, sessionLockEnabled]);

  const renderSessionGuardModal = () =>
    guardModal.isOpen ? (
      <Suspense fallback={null}>
        <SessionGuardModal
          isOpen={guardModal.isOpen}
          mode={guardModal.mode}
          sessionLockEnabled={sessionLockEnabled}
          onToggleSessionLock={handleToggleSessionLock}
          onStayInApp={() => setGuardModal({ isOpen: false, mode: 'logout' })}
          onConfirmViewIntro={() => {
            saveCurrentAccountPartition(currentAccountId);
            snapshotAllLocalStorageToVault();
            setGuardModal({ isOpen: false, mode: 'logout' });
            allowIntroPeekRef.current = true;
            setActiveTab('intro');
            scrollToTop(true);
          }}
          onSimulateReturnIntro={(code = 'background_killed') => {
            const reason = triggerManualReturnToIntroPreview(code, 0);
            setGuardModal({ isOpen: false, mode: 'logout' });
            allowIntroPeekRef.current = true;
            setReturnIntroNotice(reason);
            setActiveTab('intro');
            try {
              window.history.replaceState(null, '', '#/gioi-thieu');
            } catch { }
            scrollToTop(true);
            addToast(
              code === 'background_killed'
                ? '📱 Đã mô phỏng tắt chạy nền & trở về Màn hình Giới thiệu (giữ nguyên dữ liệu tài khoản)!'
                : '⏱️ Đã mô phỏng rời hệ thống 3 phút & trở về Màn hình Giới thiệu (giữ nguyên dữ liệu tài khoản)!',
              'info'
            );
          }}
          onConfirmLogout={() => handleLogout('auth')}
          addToast={addToast}
        />
      </Suspense>
    ) : null;

  const renderChildLockOverlays = () => (
    <>
      <ChildLockFloatingBadge />
      <Suspense fallback={null}>
        {isUnlockModalOpen && <ParentalUnlockModal />}
        {isChildLocked && <KioskExitOverlay />}
      </Suspense>
    </>
  );

  // 1. FIRST RENDER: LANDING INTRO HERO PAGE (always shown on cold start / background kill / 3-min away return)
  if (activeTab === 'intro' && (!isChildLocked || !isAuthenticated || Boolean(returnIntroNotice))) {
    const introMotionMode = liveConfig?.systemConfig?.motion3dMode || 'ultra';
    return (
      <div className="relative w-full min-h-screen min-h-[100dvh] bg-[#070a14] overflow-x-clip">
        <Dynamic3DBackground activeTab="intro" customBgConfig={bgConfig} motion3dMode={introMotionMode} />
        <Global3DMotionEngine enabled={introMotionMode !== 'eco'} />
        {renderSessionGuardModal()}
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
        {renderChildLockOverlays()}
        <LandingIntroHero
          returnIntroNotice={returnIntroNotice}
          onDismissReturnNotice={() => {
            setReturnIntroNotice(null);
            clearLastReturnReason();
          }}
          onEnterApp={() => {
            setReturnIntroNotice(null);
            clearLastReturnReason();
            if (isAuthenticated) {
              checkInAccountAttendance(currentAccountId, { source: 'resume_from_intro' });
              const backTab = (() => {
                try {
                  const last = localStorage.getItem(STORAGE_KEY_LAST_TAB);
                  return last && last !== 'intro' && last !== 'auth' ? last : 'home';
                } catch {
                  return 'home';
                }
              })();
              handleSafeSetActiveTab(backTab);
            } else {
              allowIntroPeekRef.current = true;
              setActiveTab('auth');
            }
          }}
          onNavigateTab={(tab) => {
            setReturnIntroNotice(null);
            clearLastReturnReason();
            if (!isAuthenticated && tab !== 'intro') {
              if (tab !== 'auth') setPendingTargetTab(tab);
              allowIntroPeekRef.current = true;
              setActiveTab('auth');
            } else {
              handleSafeSetActiveTab(tab);
            }
          }}
          onOpenAuth={() => {
            allowIntroPeekRef.current = true;
            setActiveTab('auth');
            scrollToTop(true);
          }}
          onQuickLogin={async (roleId = 'minh_anh') => {
            // Security V20.0: Never auto-login into Production Super Admin without real password verification!
            if (roleId === 'bao_nguyen') {
              allowIntroPeekRef.current = true;
              setActiveTab('auth');
              scrollToTop(true);
              addToast('🔐 Vui lòng xác thực tài khoản Quản Trị Viên tại cổng đăng nhập an toàn.', 'info');
              return;
            }
            const demoProfiles = {
              minh_anh: { id: 'minh_anh', name: 'Bé Nguyễn Ngọc Minh Anh', role: 'student', email: 'minhanh@kidsenglish.edu.vn' },
              parent_user: { id: 'parent_user', name: 'Phụ Huynh Bé Minh Anh', role: 'parent', email: 'parent@kidsenglish.edu.vn' }
            };
            const picked = demoProfiles[roleId] || demoProfiles.minh_anh;
            handleLoginSuccess(roleId, picked);
            addToast(`🎉 Vào học ngay thành công! Chào mừng ${picked.name}!`, 'success');
          }}
          isAuthenticated={isAuthenticated}
          currentActor={currentActor}
          liveConfig={liveConfig}
          bgConfig={bgConfig}
          onBgConfigChange={(nextBg) => {
            setBgConfig(nextBg);
            try {
              localStorage.setItem('system_bg_config_v1', JSON.stringify(nextBg));
            } catch { }
          }}
          addToast={addToast}
        />
        {!isChildLocked && (
          <Suspense fallback={null}>
            <BackgroundMusicPlayer
              currentActor={currentActor}
              addToast={addToast}
              onBgConfigChange={setBgConfig}
              currentBgConfig={bgConfig}
            />
          </Suspense>
        )}
      </div>
    );
  }

  // 2. MANDATORY AUTHENTICATION GATE (Now Powered by Full 3D Ultra Studio Background & Motion Engine)
  if (!isAuthenticated || activeTab === 'auth') {
    const authMotionMode = liveConfig?.systemConfig?.motion3dMode || 'ultra';
    return (
      <div className="relative w-full min-h-screen min-h-[100dvh] bg-[#070a14] overflow-x-clip">
        <Dynamic3DBackground activeTab="auth" customBgConfig={bgConfig} motion3dMode={authMotionMode} />
        <Global3DMotionEngine enabled={authMotionMode !== 'eco'} />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
        {renderChildLockOverlays()}
        <AuthGateScreen
          onLoginSuccess={handleLoginSuccess}
          onGoToIntro={() => {
            allowIntroPeekRef.current = true;
            setActiveTab('intro');
            scrollToTop(true);
          }}
          addToast={addToast}
        />
      </div>
    );
  }

  const isAdmin = currentActor === 'bao_nguyen' || (currentUser && currentUser.role === 'admin');
  isAdminWorkspaceRef.current = Boolean(isAdmin && !studentPreviewMode && !isChildLocked);
  const effectiveActiveTab = isChildLocked && (activeTab === 'intro' || activeTab === 'auth')
    ? (lockedTarget?.tab && lockedTarget.tab !== 'intro' ? lockedTarget.tab : 'home')
    : activeTab;
  const liveSysCfg = liveConfig?.systemConfig || {};
  const isMaintenanceBlocked = Boolean(liveSysCfg.maintenanceMode) && !isAdmin;
  const isCurrentModuleEnabled = isModuleEnabled(effectiveActiveTab, liveConfig);
  const isAiCopilotAllowed = isModuleEnabled('ai_copilot', liveConfig) && liveSysCfg.aiEnabled !== false;

  // 2.5 LIVE MAINTENANCE MODE SCREEN (Triggered by Super Admin on Production)
  if (isMaintenanceBlocked) {
    return (
      <div className="min-h-screen min-h-[100dvh] w-full bg-[#070a12] text-white flex flex-col items-center justify-center p-4 text-center">
        <div className="w-full max-w-md rounded-3xl border border-amber-400/40 bg-slate-900/95 p-6 sm:p-8 shadow-2xl space-y-5 flex flex-col items-center">
          <div className="w-16 h-16 rounded-2xl bg-amber-500/20 border border-amber-400/50 flex items-center justify-center text-3xl">
            🛠️
          </div>
          <div className="space-y-2">
            <span className="inline-flex px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 text-[11px] font-black uppercase tracking-wider">
              BẢO TRÌ HỆ THỐNG LIVE
            </span>
            <h1 className="text-xl sm:text-2xl font-black font-heading text-white text-balance">
              {liveSysCfg.appName || 'KIDS ACADEMY PRO'} Đang Nâng Cấp
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed text-pretty">
              {liveSysCfg.maintenanceMessage || 'Hệ thống đang bảo trì nâng cấp dữ liệu song ngữ. Vui lòng quay lại sau ít phút!'}
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full pt-2">
            <button
              type="button"
              onClick={() => refreshLiveSystemSnapshot(true)}
              className="w-full py-2.5 px-4 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs transition cursor-pointer"
            >
              🔄 Kiểm Tra Lại Ngay
            </button>
            <button
              type="button"
              onClick={() => handleLogout('auth')}
              className="w-full py-2.5 px-4 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-white/15 text-amber-300 font-black text-xs transition cursor-pointer"
            >
              🔑 Đăng Nhập Admin
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 3. ADMIN SYSTEM WORKSPACE (When Child Lock activates, force pure student study focus only)
  if (isAdmin && !studentPreviewMode && !isChildLocked) {
    return (
      <div className="relative w-full min-h-screen min-h-[100dvh] bg-[#070a12] text-slate-100 font-sans overflow-x-clip">
        {renderSessionGuardModal()}
        <Dynamic3DBackground activeTab="admin" customBgConfig={bgConfig} motion3dMode={liveSysCfg.motion3dMode || 'ultra'} />
        <Global3DMotionEngine enabled={liveSysCfg.motion3dMode !== 'eco'} />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
        {renderChildLockOverlays()}
        <SectionErrorBoundary sectionName="AdminDashboard">
          <AdminDashboardView
            currentActor={currentActor}
            currentUser={currentUser}
            onSwitchActor={handleSafeSwitchActor}
            onLogout={handleSafeLogout}
            addToast={addToast}
            onRefreshLiveConfig={() => refreshLiveSystemSnapshot(true)}
            onOpenStudentPreview={() => {
              refreshLiveSystemSnapshot(true);
              setStudentPreviewMode(true);
            }}
          />
        </SectionErrorBoundary>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen min-h-[100dvh] w-full bg-[#070a12] text-slate-100 relative font-sans overflow-x-clip flex flex-col items-center justify-start ${isChildLocked
        ? 'pt-[calc(env(safe-area-inset-top,0px)+68px)] sm:pt-[calc(env(safe-area-inset-top,0px)+72px)] pb-[calc(env(safe-area-inset-bottom,0px)+28px)]'
        : 'pb-0'
        }`}
    >
      {/* Parental Unlock Modal, Session Guard & Floating Status Badge */}
      {!isChildLocked && renderSessionGuardModal()}
      {renderChildLockOverlays()}

      {/* Admin Student Preview Mode Alert Banner (Hidden in Child Lock Focus Mode) */}
      {!isChildLocked && isAdmin && studentPreviewMode && (
        <div className="sticky top-0 z-[99999] w-full bg-amber-500 text-slate-950 text-xs font-black pt-[max(env(safe-area-inset-top,0px),6px)] pb-1.5 px-3 sm:px-4 flex flex-wrap items-center justify-between gap-2 shadow-lg">
          <span>👁️ Đang ở Chế Độ Xem Trước Giao Diện Học Sinh</span>
          <button
            onClick={() => setStudentPreviewMode(false)}
            className="px-3 py-1 rounded-lg bg-slate-950 text-amber-300 font-bold hover:bg-slate-900 cursor-pointer shrink-0"
          >
            ⬅️ Quay Lại Admin
          </button>
        </div>
      )}

      {/* 3D Canvas Background + Global Interactive 3D Tilt/Sparkle Engine */}
      <Dynamic3DBackground activeTab={effectiveActiveTab} customBgConfig={bgConfig} motion3dMode={liveSysCfg.motion3dMode || 'ultra'} />
      <Global3DMotionEngine enabled={!isChildLocked && liveSysCfg.motion3dMode !== 'eco'} />

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      {/* Real-time Ultra Smart Error Alert Banner (Hidden in Child Lock Focus Mode) */}
      {!isChildLocked && (
        <SmartErrorAlertBanner
          activeError={activeSystemError}
          onClose={() => setActiveSystemError(null)}
          onSelfDiagnose={(err) => {
            setAdminCrudOpen(true);
            setActiveSystemError(null);
            addToast('🔧 Đã kích hoạt Self-Diagnosis & Tự động mở Smart Error Studio!', 'success');
          }}
        />
      )}

      {/* Auto-Responsive Main Application Container */}
      <div className="w-full max-w-[1440px] mx-auto px-0 sm:px-4 lg:px-6 flex flex-col items-center">
        {/* Sticky Navigation Header (Hidden completely when Child Lock is active) */}
        {!isChildLocked && (
          <div className="app-shell-header sticky top-0 z-30 w-full pt-[env(safe-area-inset-top,0px)] sm:pt-[max(env(safe-area-inset-top,0px),6px)] pb-0 sm:pb-1 bg-[#060913]/92 backdrop-blur-md sm:border-b sm:border-pink-300/12 shadow-sm flex justify-center">
            <Header
              currentActor={currentActor}
              onSwitchActor={handleSafeSwitchActor}
              onLogout={handleSafeLogout}
              sessionLockEnabled={sessionLockEnabled}
              onOpenSessionGuard={() => setGuardModal({ isOpen: true, mode: 'settings' })}
              onOpenVault={() => setVaultModalOpen(true)}
              onOpenEcoSleep={() => setEcoModalOpen(true)}
              onOpenCommandPalette={() => setCommandPaletteOpen(true)}
              uiTheme={uiTheme}
              onToggleTheme={handleToggleTheme}
              isFullscreen={isFullscreen}
              onToggleFullscreen={handleToggleFullscreen}
              activeTab={effectiveActiveTab}
              setActiveTab={handleSafeSetActiveTab}
              onOpenLongman={() => triggerDashboardModal(setLongmanTrigger)}
              onOpenUserProfile={() => triggerDashboardModal(setUserProfileTrigger)}
              onOpenCMS={() => triggerDashboardModal(setCmsTrigger)}
              onOpenHomework={() => triggerDashboardModal(setHomeworkTrigger)}
              addToast={addToast}
            />
          </div>
        )}

        {/* Live Global Announcement Banner Published by Admin */}
        {!isChildLocked &&
          liveSysCfg.announcementEnabled &&
          String(liveSysCfg.announcementText || '').trim() &&
          dismissedAnnouncement !== liveSysCfg.announcementText && (
            <div
              className={`w-full max-w-7xl mx-auto mt-2 px-4 py-2.5 rounded-2xl border text-center flex flex-wrap items-center justify-center gap-2.5 text-xs font-bold shadow-lg ${liveSysCfg.announcementType === 'warning'
                ? 'bg-amber-500/20 border-amber-400/50 text-amber-100'
                : liveSysCfg.announcementType === 'success'
                  ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-100'
                  : liveSysCfg.announcementType === 'promo'
                    ? 'bg-gradient-to-r from-pink-500/25 via-purple-500/25 to-cyan-500/25 border-pink-400/50 text-white'
                    : 'bg-cyan-500/15 border-cyan-400/45 text-cyan-100'
                }`}
            >
              <span>📢 {liveSysCfg.announcementText}</span>
              <button
                type="button"
                onClick={() => setDismissedAnnouncement(liveSysCfg.announcementText)}
                className="px-2 py-0.5 rounded-lg bg-slate-950/60 hover:bg-slate-900 border border-white/15 text-[10px] font-black text-slate-200 cursor-pointer"
              >
                Ẩn
              </button>
            </div>
          )}

        {/* Live Offline Status Pill when Internet Drops */}
        {isOffline && !offlineScreenOpen && (
          <div className="w-full max-w-7xl mx-auto mt-2 px-4 py-2 rounded-2xl border border-amber-400/50 bg-amber-500/20 text-amber-100 text-xs font-black flex items-center justify-center gap-3 shadow-lg">
            <span>📡 Đang Mất Mạng (Chế Độ Học Offline)</span>
            <button
              type="button"
              onClick={() => setOfflineScreenOpen(true)}
              className="px-2.5 py-0.5 rounded-lg bg-amber-400 text-slate-950 font-black text-[11px] cursor-pointer"
            >
              Thử Kết Nối Lại
            </button>
          </div>
        )}

        {/* Main Learning Dashboard Workspace (Safe bottom clearance above MobileBottomBar & floating docks) */}
        <main className="w-full max-w-7xl mx-auto flex flex-col items-center px-2.5 sm:px-0 pt-2.5 sm:pt-3 pb-[calc(env(safe-area-inset-bottom,0px)+82px)] md:pb-14">
          {offlineScreenOpen ? (
            <SystemStatusErrorScreen
              mode="offline"
              onContinueOffline={() => setOfflineScreenOpen(false)}
              onRetrySuccess={() => {
                setIsOffline(false);
                setOfflineScreenOpen(false);
              }}
            />
          ) : effectiveActiveTab === 'not_found' ? (
            <SystemStatusErrorScreen
              mode="404"
              attemptedPath={typeof window !== 'undefined' ? window.location.hash || window.location.pathname : ''}
              onGoHome={() => handleSafeSetActiveTab('home')}
              onOpenPlanner={() => handleSafeSetActiveTab('daily_planner')}
            />
          ) : !isCurrentModuleEnabled && !isAdmin ? (
            <div className="my-8 w-full max-w-lg rounded-3xl border border-rose-400/35 bg-slate-900/95 p-6 sm:p-8 text-center space-y-4 shadow-2xl flex flex-col items-center">
              <div className="w-14 h-14 rounded-2xl bg-rose-500/20 border border-rose-400/40 flex items-center justify-center text-3xl">
                🔒
              </div>
              <h2 className="text-lg sm:text-xl font-black text-white font-heading text-balance">
                Phân Hệ Đang Tạm Đóng Bởi Quản Trị Viên
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 text-pretty">
                Quản trị viên hiện đang tạm tắt phân hệ này trên hệ thống thật để cập nhật nội dung. Hãy chọn phân hệ khác hoặc quay lại sau nhé!
              </p>
              <button
                type="button"
                onClick={() => handleSafeSetActiveTab('home')}
                className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white font-black text-xs shadow-lg cursor-pointer"
              >
                🏠 Quay Về Trung Tâm Học Tập
              </button>
            </div>
          ) : effectiveActiveTab === 'daily_planner' ? (
            <div key={`daily_planner_${currentAccountId}`} className="w-full route-3d-enter">
              <SectionErrorBoundary sectionName="DailyPlanner" resetKey={effectiveActiveTab} onGoHome={() => handleSafeSetActiveTab('home')}>
                <Suspense fallback={<DashboardTabSkeleton variant="planner" />}>
                  <DailyPlannerPage
                    key={currentAccountId}
                    addToast={addToast}
                    onNavigateTab={handleSafeSetActiveTab}
                  />
                </Suspense>
              </SectionErrorBoundary>
            </div>
          ) : (
            <div key={`dashboard_${currentAccountId}`} className="w-full">
              <SectionErrorBoundary sectionName="LearningWorkspace" resetKey={effectiveActiveTab} onGoHome={() => handleSafeSetActiveTab('home')}>
                <KidsEnglishDashboard
                  key={currentAccountId}
                  plan={null}
                  addToast={addToast}
                  activeTab={effectiveActiveTab}
                  setActiveTab={handleSafeSetActiveTab}
                  longmanTrigger={longmanTrigger}
                  userProfileTrigger={userProfileTrigger}
                  cmsTrigger={cmsTrigger}
                  homeworkTrigger={homeworkTrigger}
                  onClearModalTriggers={clearDashboardModalTriggers}
                  currentActorProps={currentActor}
                  onSwitchActorProps={handleSafeSwitchActor}
                  onLogoutProps={handleSafeLogout}
                />
              </SectionErrorBoundary>
            </div>
          )}
        </main>
      </div>

      {/* Non-Study Chrome, Floating Docks & Modals — 100% Hidden During Child Lock Focus Mode */}
      {!isChildLocked && (
        <>
          <MobileBottomBar
            activeTab={effectiveActiveTab}
            setActiveTab={handleSafeSetActiveTab}
          />

          <SectionErrorBoundary sectionName="BackgroundMusic" silentFallback>
            <Suspense fallback={null}>
              <BackgroundMusicPlayer
                currentActor={currentActor}
                addToast={addToast}
                onBgConfigChange={setBgConfig}
                currentBgConfig={bgConfig}
              />
            </Suspense>
          </SectionErrorBoundary>

          <Suspense fallback={null}>
            {isAdmin && adminCrudOpen && (
              <AdminSuperCrudStudioModal
                isOpen={adminCrudOpen}
                onClose={() => setAdminCrudOpen(false)}
                addToast={addToast}
              />
            )}
            {commandPaletteOpen && (
              <GlobalCommandPalette
                isOpen={commandPaletteOpen}
                onClose={() => setCommandPaletteOpen(false)}
                onNavigateTab={handleSafeSetActiveTab}
                onOpenLongman={() => triggerDashboardModal(setLongmanTrigger)}
                onOpenUserProfile={() => triggerDashboardModal(setUserProfileTrigger)}
                onOpenVault={() => setVaultModalOpen(true)}
                onOpenEcoSleep={() => setEcoModalOpen(true)}
                uiTheme={uiTheme}
                onToggleTheme={handleToggleTheme}
              />
            )}
            {vaultModalOpen && (
              <UserVaultStatusModal
                isOpen={vaultModalOpen}
                onClose={() => setVaultModalOpen(false)}
                onNavigateTab={handleSafeSetActiveTab}
                addToast={addToast}
              />
            )}
            {ecoModalOpen && (
              <EcoSleepControlModal
                isOpen={ecoModalOpen}
                onClose={() => setEcoModalOpen(false)}
                addToast={addToast}
              />
            )}
          </Suspense>

          {isAiCopilotAllowed && (
            <SectionErrorBoundary sectionName="AiCopilot" silentFallback>
              <Suspense fallback={null}>
                <GlobalAiCopilotWidget
                  activeTab={effectiveActiveTab}
                  currentUser={currentUser}
                  onNavigateTab={handleSafeSetActiveTab}
                  addToast={addToast}
                />
              </Suspense>
            </SectionErrorBoundary>
          )}

          <SectionErrorBoundary sectionName="DailyAlarm" silentFallback>
            <Suspense fallback={null}>
              <DailyAlarmOverlay
                onNavigateTab={handleSafeSetActiveTab}
                addToast={addToast}
              />
            </Suspense>
          </SectionErrorBoundary>
        </>
      )}
    </div>
  );
}

class GlobalRenderBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMsg: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, errorMsg: error?.message || String(error || 'Unknown UI Error') };
  }

  componentDidCatch(error, info) {
    console.error('[GlobalRenderBoundary]', error, info);
    errorReporter.reportError({
      code: 'REACT_GLOBAL_BOUNDARY',
      message: error?.message || String(error),
      source: 'frontend',
      file: 'GlobalRenderBoundary',
      line: 1,
      severity: 'P0_FATAL',
      stack: String(info?.componentStack || error?.stack || '').slice(0, 1400)
    });
    if (isChunkLoadError(error)) {
      safeReloadForNewVersion('GlobalRenderBoundary');
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen w-full bg-[#070a12] text-white flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-3xl bg-slate-900 border-2 border-rose-500/60 p-6 text-center space-y-4 shadow-2xl">
            <div className="text-4xl">🛠️</div>
            <h2 className="text-lg font-black text-rose-300">Phát Hiện Sự Cố Hiển Thị Trang</h2>
            <p className="text-xs text-slate-300 font-mono-code bg-slate-950 p-3 rounded-xl border border-slate-800 break-words">
              {this.state.errorMsg}
            </p>
            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  window.location.hash = '#/trung-tam-hoc-tap';
                  window.location.reload();
                }}
                className="px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 font-black text-xs cursor-pointer"
              >
                🏠 Về Trung Tâm &amp; Tải Lại
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const [activeSystemError, setActiveSystemError] = useState(null);
  const [toasts, setToasts] = useState([]);
  const toastTimersRef = useRef(new Map());

  const dismissToast = useCallback((id) => {
    const t = toastTimersRef.current.get(id);
    if (t) {
      clearTimeout(t);
      toastTimersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const addToast = useCallback((message, type = 'info', durationMs = 4200) => {
    if (!message) return;
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const safeDuration = Math.max(2500, Math.min(8000, Number(durationMs) || 4200));
    setToasts((prev) => {
      if (prev.some((t) => t.message === message)) return prev;
      return [...prev.slice(-2), { id, message, type, durationMs: safeDuration, createdAt: Date.now() }];
    });
    const timer = setTimeout(() => {
      toastTimersRef.current.delete(id);
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, safeDuration);
    toastTimersRef.current.set(id, timer);
  }, []);

  const handleCoStudyNavigate = useCallback((tabId) => {
    window.dispatchEvent(new CustomEvent('kids-costudy-navigate', { detail: { tabId } }));
  }, []);

  useEffect(() => {
    errorReporter.init();
    const unsubscribe = errorReporter.subscribe((errorData) => {
      setActiveSystemError(errorData);
    });
    return () => {
      unsubscribe();
      for (const t of toastTimersRef.current.values()) clearTimeout(t);
      toastTimersRef.current.clear();
    };
  }, []);

  return (
    <GlobalRenderBoundary>
      <ChildLockProvider onToast={addToast}>
        <CoStudyRoomProvider
          addToast={addToast}
          onNavigateTab={handleCoStudyNavigate}
        >
          <Suspense fallback={<AppShellSkeleton />}>
            <MainAppContent
              toasts={toasts}
              addToast={addToast}
              dismissToast={dismissToast}
              activeSystemError={activeSystemError}
              setActiveSystemError={setActiveSystemError}
            />
          </Suspense>
        </CoStudyRoomProvider>
      </ChildLockProvider>
    </GlobalRenderBoundary>
  );
}
