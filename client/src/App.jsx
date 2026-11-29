import React, { useState, useEffect, useRef, Suspense } from 'react';
import { lazyWithRetry, isChunkLoadError, safeReloadForNewVersion } from './utils/lazyWithRetry.js';
import { Header } from './components/Header.jsx';
import { BackgroundMusicPlayer } from './components/BackgroundMusicPlayer.jsx';
import { Dynamic3DBackground } from './components/Dynamic3DBackground.jsx';
import { ToastContainer } from './components/ToastContainer.jsx';
import { MobileBottomBar } from './components/MobileBottomBar.jsx';
import { PageLocationBar, ROUTE_MAP } from './components/PageLocationBar.jsx';
import AuthGateScreen from './components/AuthGateScreen.jsx';
import { errorReporter } from './services/errorReporter.js';
import SmartErrorAlertBanner from './components/SmartErrorAlertBanner.jsx';
import { scrollToTop } from './utils/scrollHelper.js';
import {
  shouldProbeBackendApi,
  markBackendApiUnavailable,
  recordDailyActivity
} from './services/learningProgressHub.js';

import { ChildLockProvider, useChildLock } from './contexts/ChildLockContext.jsx';
import { CoStudyRoomProvider } from './contexts/CoStudyRoomContext.jsx';
import ParentalUnlockModal from './components/ParentalUnlockModal.jsx';
import ChildLockFloatingBadge from './components/ChildLockFloatingBadge.jsx';
import KioskExitOverlay from './components/KioskExitOverlay.jsx';
import SessionGuardModal from './components/SessionGuardModal.jsx';
import GlobalAiCopilotWidget from './components/GlobalAiCopilotWidget.jsx';
import { AppShellSkeleton } from './components/LoadingSkeleton.jsx';
import {
  hydrateVaultOnBoot,
  installVaultLifecycleHooks,
  getSavedScrollPosition,
  recordUserAction,
  snapshotAllLocalStorageToVault
} from './services/userStateVault.js';
import {
  installResourceLifecycleHooks,
  notifyActiveRouteChange
} from './services/resourceLifecycleManager.js';

const UserVaultStatusModal = lazyWithRetry(() => import('./components/UserVaultStatusModal.jsx'));
const EcoSleepControlModal = lazyWithRetry(() => import('./components/EcoSleepControlModal.jsx'));

const KidsEnglishDashboard = lazyWithRetry(() =>
  import('./components/KidsEnglishDashboard.jsx').then((m) => ({ default: m.KidsEnglishDashboard }))
);
const LandingIntroHero = lazyWithRetry(() => import('./components/LandingIntroHero.jsx'));
const AdminSuperCrudStudioModal = lazyWithRetry(() => import('./components/AdminSuperCrudStudioModal.jsx'));
const AdminDashboardView = lazyWithRetry(() => import('./components/AdminDashboardView.jsx'));

const STORAGE_KEY_SESSION_GUARD = 'kids_session_lock_guard';
const STORAGE_KEY_LAST_TAB = 'kids_last_active_tab';

const isSessionGuardActive = () => {
  try {
    const val = localStorage.getItem(STORAGE_KEY_SESSION_GUARD);
    return val === null ? true : val === 'true'; // Enabled by default to prevent accidental logout/intro bounce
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

const getTabFromHash = () => {
  try {
    const rawHash = window.location.hash.replace(/^#\/?/, '').trim();
    const hash = rawHash.split('?')[0].trim();
    const authed = isLocalAuthActive();
    const guardOn = isSessionGuardActive();

    if (!hash || hash === 'intro' || hash === 'gioi-thieu') {
      // If already logged in & session guard active, restore last learning tab instead of kicking out to Intro
      if (authed && guardOn) {
        const lastTab = localStorage.getItem(STORAGE_KEY_LAST_TAB);
        if (lastTab && lastTab !== 'intro' && lastTab !== 'auth') return lastTab;
        return 'home';
      }
      return 'intro';
    }
    if (hash === 'auth' || hash === 'dang-nhap') {
      if (authed && guardOn) {
        const lastTab = localStorage.getItem(STORAGE_KEY_LAST_TAB);
        if (lastTab && lastTab !== 'intro' && lastTab !== 'auth') return lastTab;
        return 'home';
      }
      return 'auth';
    }
    for (const [tabKey, info] of Object.entries(ROUTE_MAP)) {
      if (info.slug === hash || tabKey === hash) return tabKey;
    }
    if (authed && guardOn) return localStorage.getItem(STORAGE_KEY_LAST_TAB) || 'home';
  } catch (e) {}
  return 'intro';
};

function MainAppContent({ toasts, addToast, dismissToast, activeSystemError, setActiveSystemError }) {
  const { isChildLocked, requestUnlock, lockedTarget } = useChildLock();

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

  const [activeTab, setActiveTab] = useState(() => getTabFromHash());
  const [pendingTargetTab, setPendingTargetTab] = useState(() => {
    const initial = getTabFromHash();
    return initial && initial !== 'intro' && initial !== 'auth' ? initial : null;
  });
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
  const allowIntroPeekRef = useRef(false);
  const activeTabRef = useRef(activeTab);
  const didBootScrollRestoreRef = useRef(false);

  useEffect(() => {
    activeTabRef.current = activeTab;
    notifyActiveRouteChange(activeTab);
  }, [activeTab]);

  // Boot Zero-Loss Vault + Smart Resource Auto-Sleep Manager
  useEffect(() => {
    let cleanup = () => {};
    const cleanupEco = installResourceLifecycleHooks();
    hydrateVaultOnBoot().then(({ restoredCount }) => {
      if (restoredCount > 0) {
        addToast(`🛡️ Đã khôi phục ${restoredCount} mục trạng thái học tập từ IndexedDB Vault!`, 'success');
        if (isLocalAuthActive() && !isAuthenticated) {
          setIsAuthenticated(true);
          try {
            const actor = localStorage.getItem('kids_active_actor') || 'minh_anh';
            setCurrentActor(actor);
            const u = localStorage.getItem('v5_user_info');
            if (u) setCurrentUser(JSON.parse(u));
            const last = localStorage.getItem(STORAGE_KEY_LAST_TAB);
            if (last && last !== 'intro' && last !== 'auth') setActiveTab(last);
          } catch {}
        }
      }
      cleanup = installVaultLifecycleHooks(() => activeTabRef.current);
    });
    return () => {
      cleanup();
      cleanupEco();
    };
  }, []);

  const handleToggleSessionLock = (nextVal) => {
    setSessionLockEnabled(nextVal);
    try {
      localStorage.setItem(STORAGE_KEY_SESSION_GUARD, String(Boolean(nextVal)));
    } catch {}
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
          localStorage.setItem('kids_active_actor', actor);
          localStorage.setItem('v5_user_info', JSON.stringify(user));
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
    setIsAuthenticated(true);
    setCurrentActor(actorId);
    setCurrentUser(userObj || null);
    try {
      localStorage.setItem('kids_authenticated', 'true');
      localStorage.setItem('kids_active_actor', actorId);
      if (!localStorage.getItem('v5_auth_token')) {
        localStorage.setItem('v5_auth_token', `token_v6_session_${Date.now()}`);
      }
      if (userObj) localStorage.setItem('v5_user_info', JSON.stringify(userObj));
    } catch (e) {}

    recordDailyActivity('login');

    const destTab =
      pendingTargetTab && pendingTargetTab !== 'intro' && pendingTargetTab !== 'auth'
        ? pendingTargetTab
        : (activeTab !== 'intro' && activeTab !== 'auth' ? activeTab : 'home');
    setPendingTargetTab(null);
    setActiveTab(destTab);
    try {
      const slug = ROUTE_MAP[destTab]?.slug || destTab;
      window.location.hash = `#/${slug}`;
    } catch (e) {}
  };

  const handleLogout = (targetAfterLogout = 'auth') => {
    try {
      localStorage.removeItem('kids_authenticated');
      localStorage.removeItem('v5_auth_token');
      localStorage.removeItem('v5_user_info');
      localStorage.removeItem(STORAGE_KEY_LAST_TAB);
    } catch (e) {}
    setIsAuthenticated(false);
    setCurrentUser(null);
    setGuardModal({ isOpen: false, mode: 'logout' });
    setActiveTab(targetAfterLogout);
    addToast('🔒 Đã đăng xuất an toàn khỏi hệ thống!', 'info');
  };

  const handleSafeLogout = () => {
    if (isChildLocked) {
      requestUnlock(() => setGuardModal({ isOpen: true, mode: 'logout' }), 'Xác thực phụ huynh để đăng xuất');
      return;
    }
    setGuardModal({ isOpen: true, mode: 'logout' });
  };

  const handleSwitchActor = (actorId) => {
    setCurrentActor(actorId);
    try {
      localStorage.setItem('kids_active_actor', actorId);
    } catch (e) {}
  };

  const handleSafeSwitchActor = (actorId) => {
    if (isChildLocked) {
      requestUnlock(() => handleSwitchActor(actorId), 'Xác thực phụ huynh để đổi tài khoản');
      return;
    }
    handleSwitchActor(actorId);
  };

  const handleSafeSetActiveTab = (newTab) => {
    if (newTab === activeTab) return;
    if (isAuthenticated && sessionLockEnabled && (newTab === 'intro' || newTab === 'auth') && !allowIntroPeekRef.current) {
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
  };

  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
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
      } catch {}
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

  // Listen for CoStudyRoom cross-tab navigation sync
  useEffect(() => {
    const handler = (e) => {
      const targetTab = e?.detail?.tabId;
      if (targetTab) {
        setActiveTab(targetTab);
        scrollToTop(true);
      }
    };
    window.addEventListener('kids-costudy-navigate', handler);
    return () => window.removeEventListener('kids-costudy-navigate', handler);
  }, []);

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

  const renderSessionGuardModal = () => (
    <SessionGuardModal
      isOpen={guardModal.isOpen}
      mode={guardModal.mode}
      sessionLockEnabled={sessionLockEnabled}
      onToggleSessionLock={handleToggleSessionLock}
      onStayInApp={() => setGuardModal({ isOpen: false, mode: 'logout' })}
      onConfirmViewIntro={() => {
        setGuardModal({ isOpen: false, mode: 'logout' });
        allowIntroPeekRef.current = true;
        setActiveTab('intro');
        scrollToTop(true);
      }}
      onConfirmLogout={() => handleLogout('auth')}
      addToast={addToast}
    />
  );

  // 1. FIRST RENDER: LANDING INTRO HERO PAGE (never trap locked children on Marketing Intro)
  if (activeTab === 'intro' && (!isChildLocked || !isAuthenticated)) {
    return (
      <div className="relative w-full min-h-screen bg-[#070a12]">
        {renderSessionGuardModal()}
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
        <ParentalUnlockModal />
        <ChildLockFloatingBadge />
        <KioskExitOverlay />
        <LandingIntroHero
          onEnterApp={() => {
            if (isAuthenticated) {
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
              handleSafeSetActiveTab('auth');
            }
          }}
          onNavigateTab={(tab) => {
            if (!isAuthenticated && tab !== 'intro') {
              if (tab !== 'auth') setPendingTargetTab(tab);
              handleSafeSetActiveTab('auth');
            } else {
              handleSafeSetActiveTab(tab);
            }
          }}
          onOpenAuth={() => handleSafeSetActiveTab('auth')}
          onQuickLogin={(roleId = 'minh_anh') => {
            const defaultProfiles = {
              minh_anh: { id: 'minh_anh', name: 'Bé Nguyễn Ngọc Minh Anh', role: 'student' },
              parent_user: { id: 'parent_user', name: 'Phụ Huynh Bé Minh Anh', role: 'parent' },
              bao_nguyen: { id: 'bao_nguyen', name: 'Ba Bảo Nguyên', role: 'admin' }
            };
            const user = defaultProfiles[roleId] || defaultProfiles.minh_anh;
            handleLoginSuccess(roleId, user);
            addToast(`🎉 Đăng nhập nhanh thành công! Chào mừng ${user.name}!`, 'success');
          }}
          isAuthenticated={isAuthenticated}
          currentActor={currentActor}
        />
        {!isChildLocked && (
          <BackgroundMusicPlayer
            currentActor={currentActor}
            addToast={addToast}
            onBgConfigChange={setBgConfig}
            currentBgConfig={bgConfig}
          />
        )}
      </div>
    );
  }

  // 2. MANDATORY AUTHENTICATION GATE
  if (!isAuthenticated || activeTab === 'auth') {
    return (
      <div className="relative w-full min-h-screen bg-[#070a12]">
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
        <ParentalUnlockModal />
        <ChildLockFloatingBadge />
        <KioskExitOverlay />
        <AuthGateScreen
          onLoginSuccess={handleLoginSuccess}
          onGoToIntro={() => handleSafeSetActiveTab('intro')}
          addToast={addToast}
        />
      </div>
    );
  }

  const isAdmin = currentActor === 'bao_nguyen' || (currentUser && currentUser.role === 'admin');
  const effectiveActiveTab = isChildLocked && (activeTab === 'intro' || activeTab === 'auth')
    ? (lockedTarget?.tab && lockedTarget.tab !== 'intro' ? lockedTarget.tab : 'home')
    : activeTab;

  // 3. ADMIN SYSTEM WORKSPACE (When Child Lock activates, force pure student study focus only)
  if (isAdmin && !studentPreviewMode && !isChildLocked) {
    return (
      <div className="relative w-full min-h-screen min-h-[100dvh] bg-[#070a12] text-slate-100 font-sans overflow-x-clip">
        {renderSessionGuardModal()}
        <Dynamic3DBackground activeTab="admin" customBgConfig={bgConfig} />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
        <ParentalUnlockModal />
        <ChildLockFloatingBadge />
        <KioskExitOverlay />
        <AdminDashboardView
          currentActor={currentActor}
          currentUser={currentUser}
          onSwitchActor={handleSafeSwitchActor}
          onLogout={handleSafeLogout}
          addToast={addToast}
          onOpenStudentPreview={() => setStudentPreviewMode(true)}
        />
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen min-h-[100dvh] w-full bg-[#070a12] text-slate-100 relative font-sans overflow-x-clip flex flex-col items-center justify-start ${
        isChildLocked
          ? 'pt-[calc(env(safe-area-inset-top,0px)+68px)] sm:pt-[calc(env(safe-area-inset-top,0px)+72px)] pb-[calc(env(safe-area-inset-bottom,0px)+28px)]'
          : 'pb-[calc(env(safe-area-inset-bottom,0px)+136px)] md:pb-16'
      }`}
    >
      {/* Parental Unlock Modal, Session Guard & Floating Status Badge */}
      {!isChildLocked && renderSessionGuardModal()}
      <ParentalUnlockModal />
      <ChildLockFloatingBadge />
      <KioskExitOverlay />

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

      {/* 3D Canvas Background */}
      <Dynamic3DBackground activeTab={effectiveActiveTab} customBgConfig={bgConfig} />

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
      <div className="w-full max-w-[1440px] mx-auto px-2.5 sm:px-4 md:px-6 flex flex-col items-center">
        {/* Sticky Navigation Header (Hidden completely when Child Lock is active) */}
        {!isChildLocked && (
          <div className="sticky top-0 z-30 w-full pt-[max(env(safe-area-inset-top,0px),8px)] pb-1.5 bg-[#060913]/95 backdrop-blur-md border-b border-pink-300/15 shadow-md flex justify-center">
            <Header
              currentActor={currentActor}
              onSwitchActor={handleSafeSwitchActor}
              onLogout={handleSafeLogout}
              sessionLockEnabled={sessionLockEnabled}
              onOpenSessionGuard={() => setGuardModal({ isOpen: true, mode: 'settings' })}
              onOpenVault={() => setVaultModalOpen(true)}
              onOpenEcoSleep={() => setEcoModalOpen(true)}
              isFullscreen={isFullscreen}
              onToggleFullscreen={handleToggleFullscreen}
              activeTab={effectiveActiveTab}
              setActiveTab={handleSafeSetActiveTab}
              onOpenLongman={() => setLongmanTrigger((prev) => prev + 1)}
              onOpenUserProfile={() => setUserProfileTrigger((prev) => prev + 1)}
              onOpenCMS={() => setCmsTrigger((prev) => prev + 1)}
              onOpenHomework={() => setHomeworkTrigger((prev) => prev + 1)}
              addToast={addToast}
            />
          </div>
        )}

        {/* Main Learning Dashboard Workspace */}
        <main className="w-full max-w-7xl mx-auto flex flex-col items-center pt-2 sm:pt-4 pb-8">
          <KidsEnglishDashboard
            plan={null}
            addToast={addToast}
            activeTab={effectiveActiveTab}
            setActiveTab={handleSafeSetActiveTab}
            longmanTrigger={longmanTrigger}
            userProfileTrigger={userProfileTrigger}
            cmsTrigger={cmsTrigger}
            homeworkTrigger={homeworkTrigger}
            currentActorProps={currentActor}
            onSwitchActorProps={handleSafeSwitchActor}
          />
        </main>
      </div>

      {/* Non-Study Chrome, Floating Docks & Modals — 100% Hidden During Child Lock Focus Mode */}
      {!isChildLocked && (
        <>
          <MobileBottomBar
            activeTab={effectiveActiveTab}
            setActiveTab={handleSafeSetActiveTab}
          />

          <BackgroundMusicPlayer
            currentActor={currentActor}
            addToast={addToast}
            onBgConfigChange={setBgConfig}
            currentBgConfig={bgConfig}
          />

          <AdminSuperCrudStudioModal
            isOpen={adminCrudOpen}
            onClose={() => setAdminCrudOpen(false)}
            addToast={addToast}
          />

          <Suspense fallback={null}>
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

          <GlobalAiCopilotWidget
            activeTab={effectiveActiveTab}
            currentUser={currentUser}
            onNavigateTab={handleSafeSetActiveTab}
            addToast={addToast}
          />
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

  const addToast = (message, type = 'info') => {
    if (!message) return;
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => {
      // Prevent identical message spam stacking over the game board
      if (prev.some((t) => t.message === message)) return prev;
      return [...prev.slice(-1), { id, message, type }];
    });
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  const dismissToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  useEffect(() => {
    errorReporter.init();
    const unsubscribe = errorReporter.subscribe((errorData) => {
      setActiveSystemError(errorData);
    });
    return () => unsubscribe();
  }, []);

  return (
    <GlobalRenderBoundary>
      <ChildLockProvider onToast={addToast}>
        <CoStudyRoomProvider
          addToast={addToast}
          onNavigateTab={(tabId) => {
            window.dispatchEvent(new CustomEvent('kids-costudy-navigate', { detail: { tabId } }));
          }}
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
