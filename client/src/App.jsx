import React, { useState, useEffect, useRef, useCallback, Suspense } from 'react';
import { lazyWithRetry, isChunkLoadError, safeReloadForNewVersion, APP_RELOADING_EVENT, triggerImmediateReload, SAFE_RELOAD_GRACE_MS } from './utils/lazyWithRetry.js';
import { Header } from './components/Header.jsx';
import {
  SystemVerticalSidebar,
  getInitialSidebarDesktopMode,
  SIDEBAR_MODE_STORAGE_KEY
} from './components/SystemVerticalSidebar.jsx';
import { KawaiiStaticBackdrop } from './components/KawaiiStaticBackdrop.jsx';
import { NewYear2027FestiveOverlay } from './components/NewYear2027FestiveLayer.jsx';
import { subscribeRoleRealtimeSync } from './services/roleRealtimeSync.js';
import {
  syncFreshStageAccessFromServer,
  applyLearnerStageToDocument,
  sanitizeLearnerStage
} from './services/learnerStageEngine.js';
import { applyNewYearThemeToDocument } from './services/newYearThemeEngine.js';
import { CuteCursorLayer } from './components/CuteCursorLayer.jsx';
import { AutoSleepStatusPill } from './components/AutoSleepStatusPill.jsx';
import { UpdateCountdownPill } from './components/UpdateCountdownPill.jsx';
import { SystemLiveAdBanner } from './components/SystemLiveAdBanner.jsx';
import { getSystemPulseState, subscribeSystemPulse } from './services/systemPulseState.js';
import { Global3DMotionEngine } from './components/Global3DMotionEngine.jsx';
import { OPEN_CURSOR_PICKER_EVENT } from './services/cuteCursorEngine.js';
import { OPEN_MISTAKE_NOTEBOOK_EVENT } from './services/mistakeNotebookService.js';
import GlobalCoPlayInviteOverlay from './components/GlobalCoPlayInviteOverlay.jsx';
import { ToastContainer } from './components/ToastContainer.jsx';
import {
  GlobalLiveNotificationBanner,
  GlobalNotificationCenterModal
} from './components/GlobalNotificationCenter.jsx';
import { installSystemNotificationCollectors } from './services/systemNotificationHub.js';
import VietnameseTtsStatusPill from './components/VietnameseTtsStatusPill.jsx';
import { MobileBottomBar } from './components/MobileBottomBar.jsx';
import { ROUTE_MAP } from './components/PageLocationBar.jsx';
import { errorReporter } from './services/errorReporter.js';
import SmartErrorAlertBanner from './components/SmartErrorAlertBanner.jsx';
import { scrollToTop } from './utils/scrollHelper.js';
import { OPEN_HANZI_WRITING_EVENT } from './utils/hanziEvents.js';
import {
  markBackendApiUnavailable,
  resetBackendCircuitBreaker,
  cancelPendingCloudProgressSync,
  recordDailyActivity
} from './services/learningProgressHub.js';
import { DBSyncEngine } from './services/dbSyncEngine.js';
import { applyUiTheme, getSavedUiTheme, subscribeUiTheme, syncSystemDefaultUiTheme } from './services/themeEngine.js';
import { resolveKawaiiBackdrop } from './constants/kawaiiBackdropsCatalog.js';
import { applyLayoutMotifToDocument, resolveLayoutMotif } from './constants/layoutMotifsCatalog.js';
import {
  applyBorderAnimConfigToDocument,
  installThemeBorderViewportGovernor,
  sanitizeBorderAnimConfig
} from './services/themeBorderEngine.js';
import {
  sanitizeCloudGlassConfig,
  syncSystemDefaultCloudGlass
} from './services/cloudGlassStudioService.js';
import {
  getSavedUserVisualConfig,
  subscribeVisualStudio
} from './services/visualEffectsStudioService.js';
import {
  OPEN_SUBSCRIPTION_MODAL_EVENT,
  fetchMySubscriptionFromServer,
  applyLiveSubscriptionPush,
  getTierMeta
} from './services/subscriptionTierEngine.js';

import { ChildLockProvider, useChildLock } from './contexts/ChildLockContext.jsx';
import { CoStudyRoomProvider } from './contexts/CoStudyRoomContext.jsx';
import { ZoomClassroomProvider, useZoomClassroom } from './contexts/ZoomClassroomContext.jsx';
import ChildLockFloatingBadge from './components/ChildLockFloatingBadge.jsx';
import { AppShellSkeleton, DashboardTabSkeleton } from './components/LoadingSkeleton.jsx';
import { SectionErrorBoundary, sanitizeCorruptedLocalState } from './components/SectionErrorBoundary.jsx';
import {
  hydrateVaultOnBoot,
  installVaultLifecycleHooks,
  getSavedScrollPosition,
  recordUserAction,
  snapshotAllLocalStorageToVault,
  purgeAuthKeysFromVault,
  syncCloudVaultNow,
  pushCloudVaultChanges,
  runWithVaultSyncSuspended,
  switchVaultAccountScope
} from './services/userStateVault.js';
import {
  isRealJwtToken,
  purgeLegacyPlaintextSecrets,
  getDeviceHeaders,
  SESSION_REVOKED_EVENT
} from './services/deviceIdentity.js';
import {
  installResourceLifecycleHooks,
  notifyActiveRouteChange,
  reclaimInactiveRouteCachesNow
} from './services/resourceLifecycleManager.js';
import { isAutopilotFeatureActive, saveAutopilotResume } from './services/systemAutopilotEngine.js';
import { installDevicePerformanceEngine } from './services/devicePerformanceEngine.js';
import { installZeroLossPerfEngine, triggerZeroLossIdleSweep } from './services/zeroLossPerfEngine.js';
import { installGlobalAntiLagSync } from './services/systemAntiLagOptimizer.js';
import {
  getLiveSystemSnapshot,
  installLiveSystemSync,
  subscribeLiveSystemConfig,
  refreshLiveSystemSnapshot,
  isModuleEnabled
} from './services/liveSystemConfig.js';
import {
  useLearnerIdentity,
  syncDocumentTitleForLearner,
  LEARNER_IDENTITY_EVENT
} from './services/learnerIdentityEngine.js';
import { getAppUpdateState, subscribeAppUpdate, finishUpdateReloadNow } from './services/appUpdateService.js';
import {
  installAccountPersistenceLifecycle,
  ensureCurrentAccountInitialized,
  activateAccountPartition,
  saveCurrentAccountPartition,
  clearWorkingSetKeys,
  checkInAccountAttendance,
  isMinhAnhPlannerAccount,
  canAccessSystemOperations,
  isCurrentUserMinhAnhPlanner,
  isCurrentUserSystemOpsAllowed
} from './services/accountSessionEngine.js';

const UserVaultStatusModal = lazyWithRetry(() => import('./components/UserVaultStatusModal.jsx'));
const CuteCursorPickerModal = lazyWithRetry(() => import('./components/CuteCursorPickerModal.jsx'));
const MistakeNotebookProModal = lazyWithRetry(() => import('./components/MistakeNotebookProModal.jsx'));
const EcoSleepControlModal = lazyWithRetry(() => import('./components/EcoSleepControlModal.jsx'));
const GlobalCommandPalette = lazyWithRetry(() => import('./components/GlobalCommandPalette.jsx'));
const BackgroundMusicPlayer = lazyWithRetry(() =>
  import('./components/BackgroundMusicPlayer.jsx').then((m) => ({ default: m.BackgroundMusicPlayer }))
);
const AuthGateScreen = lazyWithRetry(() => import('./components/AuthGateScreen.jsx'));
const AdminLoginPage = lazyWithRetry(() => import('./components/AdminLoginPage.jsx'));
const FirstLoginPasswordGate = lazyWithRetry(() => import('./components/FirstLoginPasswordGate.jsx'));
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
const IphoneAdBlockShieldPage = lazyWithRetry(() => import('./components/IphoneAdBlockShieldPage.jsx'));
const IphoneFakeGpsPage = lazyWithRetry(() => import('./components/IphoneFakeGpsPage.jsx'));
const StudyClock3DStudio = lazyWithRetry(() => import('./components/StudyClock3DStudio.jsx'));
const CommunityChatModal = lazyWithRetry(() => import('./components/CommunityChatModal.jsx'));
const GlobalZoomClassroomStudio = lazyWithRetry(() => import('./components/GlobalZoomClassroomStudio.jsx'));
const SubscriptionUpgradeModal = lazyWithRetry(() => import('./components/SubscriptionUpgradeModal.jsx'));
const Mascot50GalleryModal = lazyWithRetry(() =>
  import('./components/Mascot50GalleryModal.jsx').then((m) => ({ default: m.Mascot50GalleryModal }))
);
const DailyHomeworkStudioModal = lazyWithRetry(() =>
  import('./components/DailyHomeworkStudioModal.jsx').then((m) => ({ default: m.DailyHomeworkStudioModal }))
);
const TeacherPortalPage = lazyWithRetry(() => import('./components/TeacherPortalPage.jsx'));
const ParentPortalPage = lazyWithRetry(() => import('./components/ParentPortalPage.jsx'));
const QuickNoteAppShortcutDrawer = lazyWithRetry(() => import('./components/QuickNoteAppShortcut.jsx'));

function LazyZoomClassroomHost({ addToast }) {
  const zoom = useZoomClassroom();
  const shouldMount = Boolean(
    zoom &&
    (zoom.viewMode !== 'closed' ||
      zoom.isInClass ||
      zoom.liveInviteAlert ||
      zoom.passcodePrompt ||
      zoom.navFollowBanner)
  );
  if (!shouldMount) return null;
  return (
    <Suspense fallback={null}>
      <GlobalZoomClassroomStudio addToast={addToast} />
    </Suspense>
  );
}

const STORAGE_KEY_SESSION_GUARD = 'kids_session_lock_guard';
const STORAGE_KEY_LAST_TAB = 'kids_last_active_tab';
const REMOVED_LEGACY_TABS = new Set(['review_cycles', 'zh_flip_game', 'chu-ky-on-tap', 'game-lat-the-tieng-trung']);

const sanitizeResolvedTab = (tab) => {
  if (!tab || REMOVED_LEGACY_TABS.has(tab)) return 'home';
  if (tab === 'daily_planner' && !isCurrentUserMinhAnhPlanner()) return 'home';
  if ((tab === 'iphone_adblock' || tab === 'iphone_gps') && !isCurrentUserMinhAnhPlanner()) {
    try {
      const rawUser = window.localStorage.getItem('v5_user_info');
      const role = rawUser ? String(JSON.parse(rawUser)?.role || '').toLowerCase() : '';
      if (role !== 'admin') return 'home';
    } catch {
      return 'home';
    }
  }
  return tab;
};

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
    purgeLegacyPlaintextSecrets();
    const token = localStorage.getItem('v5_auth_token') || '';
    return localStorage.getItem('kids_authenticated') === 'true' && isRealJwtToken(token);
  } catch {
    return false;
  }
};

const ADMIN_LOGIN_SLUGS = new Set(['ops-baonguyen-9x7k']);

const isExplicitAdminLoginRoute = (hashValue = '', pathnameValue = '') => {
  const cleanHash = String(hashValue || '').replace(/^#\/?/, '').split('?')[0].trim().toLowerCase();
  const cleanPath = String(pathnameValue || '').replace(/^\/+|\/+$/g, '').trim().toLowerCase();
  return ADMIN_LOGIN_SLUGS.has(cleanHash) || ADMIN_LOGIN_SLUGS.has(cleanPath);
};

const getLastValidSavedTab = () => {
  try {
    const lastTab = localStorage.getItem(STORAGE_KEY_LAST_TAB);
    if (lastTab && lastTab !== 'intro' && lastTab !== 'auth' && lastTab !== 'admin_login' && lastTab !== 'not_found') {
      return sanitizeResolvedTab(lastTab);
    }
  } catch { }
  return 'home';
};

const getTabFromHash = () => {
  try {
    const rawHash = window.location.hash.replace(/^#\/?/, '').trim();
    const hash = rawHash.split('?')[0].trim();
    const rawPath = window.location.pathname || '';
    if (isExplicitAdminLoginRoute(hash, rawPath)) {
      return 'admin_login';
    }
    const authed = isLocalAuthActive();

    if (REMOVED_LEGACY_TABS.has(hash)) {
      return authed ? getLastValidSavedTab() : 'auth';
    }

    // NEVER auto-kick authenticated users out to Intro (regardless of sessionLock toggle!)
    if (!hash || hash === 'intro' || hash === 'gioi-thieu') {
      if (authed) {
        return getLastValidSavedTab();
      }
      // Only open Intro when explicitly requested via #/intro or #/gioi-thieu; root `/` goes directly to Login
      return hash === 'intro' || hash === 'gioi-thieu' ? 'intro' : 'auth';
    }
    if (hash === 'auth' || hash === 'dang-nhap') {
      if (authed) {
        return getLastValidSavedTab();
      }
      return 'auth';
    }
    for (const [tabKey, info] of Object.entries(ROUTE_MAP)) {
      if (info.slug === hash || tabKey === hash) {
        return sanitizeResolvedTab(tabKey);
      }
    }
    if (hash) return 'not_found';
    if (authed) {
      return getLastValidSavedTab();
    }
  } catch (e) { }
  return isLocalAuthActive() ? getLastValidSavedTab() : 'auth';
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
      addToast?.('🟢 Đã kết nối lại Internet thành công & tự động đồng bộ tiến độ!', 'success');
    };
    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);
    return () => {
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('online', onOnline);
    };
  }, [addToast]);

  const [isAuthenticated, setIsAuthenticated] = useState(() => isLocalAuthActive());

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
  const activeLearner = useLearnerIdentity(currentUser, currentActor);

  useEffect(() => {
    const onIdentityUpdated = (ev) => {
      const nextFullName = String(ev?.detail?.fullName || '').trim();
      if (!nextFullName) return;
      setCurrentUser((prev) => {
        if (!prev || prev.displayName === nextFullName) return prev;
        return { ...prev, displayName: nextFullName, name: nextFullName };
      });
    };
    window.addEventListener(LEARNER_IDENTITY_EVENT, onIdentityUpdated);
    return () => window.removeEventListener(LEARNER_IDENTITY_EVENT, onIdentityUpdated);
  }, []);
  const [activeTab, setActiveTab] = useState(() => getTabFromHash());
  const [pendingTargetTab, setPendingTargetTab] = useState(() => {
    const rawTarget = getTabFromHash();
    return rawTarget && rawTarget !== 'intro' && rawTarget !== 'auth' && rawTarget !== 'not_found'
      ? rawTarget
      : null;
  });
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [adminPreviewBackdropId, setAdminPreviewBackdropId] = useState('');
  const [adminPreviewMotifId, setAdminPreviewMotifId] = useState('');
  const [adminPreviewBorderCfg, setAdminPreviewBorderCfg] = useState(null);
  const [adminPreviewCursorId, setAdminPreviewCursorId] = useState('');
  const [cursorPickerOpen, setCursorPickerOpen] = useState(false);
  const [globalMistakeNotebook, setGlobalMistakeNotebook] = useState({ open: false, tab: 'questions', source: 'all' });
  const [communityChatState, setCommunityChatState] = useState({ open: false, channel: 'general', roomInviteCode: '' });
  const [subscriptionModalState, setSubscriptionModalState] = useState({ open: false, initialTier: 'advanced', reasonText: '' });
  const [userVisualCfg, setUserVisualCfg] = useState(() => getSavedUserVisualConfig());
  const [longmanTrigger, setLongmanTrigger] = useState(0);
  const [userProfileTrigger, setUserProfileTrigger] = useState(0);
  const [cmsTrigger, setCmsTrigger] = useState(0);
  const [homeworkTrigger, setHomeworkTrigger] = useState(0);
  const [extraModalReq, setExtraModalReq] = useState(null);
  const [sidebarDesktopMode, setSidebarDesktopMode] = useState(() => getInitialSidebarDesktopMode());
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [adminCrudOpen, setAdminCrudOpen] = useState(false);
  const [studentPreviewMode, setStudentPreviewMode] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [sessionLockEnabled, setSessionLockEnabled] = useState(() => isSessionGuardActive());
  const [manualIntroOpen, setManualIntroOpen] = useState(false);
  const [appReloadingReason, setAppReloadingReason] = useState('');
  const [appReloadDurationMs, setAppReloadDurationMs] = useState(SAFE_RELOAD_GRACE_MS);
  const [appUpdateProgress, setAppUpdateProgress] = useState(null);
  const [appReloadCustomMsg, setAppReloadCustomMsg] = useState('');
  const [appReloadAllowSkip, setAppReloadAllowSkip] = useState(true);
  const [pulseState, setPulseState] = useState(() => getSystemPulseState());

  useEffect(() => subscribeSystemPulse(setPulseState), []);
  const [guardModal, setGuardModal] = useState({ isOpen: false, mode: 'logout' });
  const [vaultModalOpen, setVaultModalOpen] = useState(false);
  const [ecoModalOpen, setEcoModalOpen] = useState(false);
  const [studyClockOpen, setStudyClockOpen] = useState(() => {
    try {
      return window.location.hash.includes('open_clock=1') || window.location.search.includes('open_clock=1');
    } catch {
      return false;
    }
  });
  const [studyClockMounted, setStudyClockMounted] = useState(() => {
    try {
      if (window.location.hash.includes('open_clock=1') || window.location.search.includes('open_clock=1')) {
        return true;
      }
      const raw = localStorage.getItem('kids_study_timer_v1');
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      return parsed?.active?.status === 'running' || parsed?.active?.status === 'paused';
    } catch {
      return false;
    }
  });
  useEffect(() => {
    const onOpenClock = () => {
      setStudyClockMounted(true);
      setStudyClockOpen(true);
    };
    const onRemoteTimerSync = (ev) => {
      const sch = ev?.detail;
      if (sch && (sch.status === 'running' || sch.status === 'paused')) {
        setStudyClockMounted(true);
      }
    };
    const onSwMessage = (ev) => {
      if (ev?.data?.type === 'STUDY_CLOCK_ACTION_FROM_NOTIF') {
        setStudyClockMounted(true);
        setStudyClockOpen(true);
        window.dispatchEvent(new CustomEvent('kids-study-clock-notif-action', { detail: ev.data }));
      }
    };
    window.addEventListener('kids-open-study-clock', onOpenClock);
    window.addEventListener('kids-study-timer-remote-sync', onRemoteTimerSync);
    const onOpenCursorPicker = () => {
      if (!isCurrentUserSystemOpsAllowed()) return;
      setCursorPickerOpen(true);
    };
    const onOpenMistakeNotebook = (ev) => {
      const d = ev?.detail || {};
      setGlobalMistakeNotebook({
        open: true,
        tab: d.tab || 'questions',
        source: d.source || 'all'
      });
    };
    window.addEventListener(OPEN_CURSOR_PICKER_EVENT, onOpenCursorPicker);
    window.addEventListener(OPEN_MISTAKE_NOTEBOOK_EVENT, onOpenMistakeNotebook);
    if (typeof navigator !== 'undefined' && navigator.serviceWorker) {
      navigator.serviceWorker.addEventListener('message', onSwMessage);
    }
    return () => {
      window.removeEventListener('kids-open-study-clock', onOpenClock);
      window.removeEventListener('kids-study-timer-remote-sync', onRemoteTimerSync);
      window.removeEventListener(OPEN_CURSOR_PICKER_EVENT, onOpenCursorPicker);
      window.removeEventListener(OPEN_MISTAKE_NOTEBOOK_EVENT, onOpenMistakeNotebook);
      if (typeof navigator !== 'undefined' && navigator.serviceWorker) {
        navigator.serviceWorker.removeEventListener('message', onSwMessage);
      }
    };
  }, []);
  const [liveConfig, setLiveConfig] = useState(() => getLiveSystemSnapshot());
  const [dismissedAnnouncement, setDismissedAnnouncement] = useState('');
  const [mascot50Open, setMascot50Open] = useState(false);
  const [dailyHomeworkOpen, setDailyHomeworkOpen] = useState(false);

  useEffect(() => {
    const onOpenMascot50 = () => {
      if (!isCurrentUserSystemOpsAllowed()) return;
      setMascot50Open(true);
    };
    const onOpenDailyHw = () => setDailyHomeworkOpen(true);
    window.addEventListener('kids-open-mascot50-gallery', onOpenMascot50);
    window.addEventListener('kids-open-daily-homework-studio', onOpenDailyHw);
    const uninstallNotifCollectors = installSystemNotificationCollectors();
    return () => {
      window.removeEventListener('kids-open-mascot50-gallery', onOpenMascot50);
      window.removeEventListener('kids-open-daily-homework-studio', onOpenDailyHw);
      uninstallNotifCollectors?.();
    };
  }, []);

  // Live Browser Document Title Sync with Active Learner Name (declared after liveConfig — zero TDZ)
  useEffect(() => {
    const baseAppName = liveConfig?.systemConfig?.appName || 'Kids Academy Pro';
    if (isAuthenticated && activeLearner?.hasRealUser) {
      syncDocumentTitleForLearner(activeLearner, baseAppName);
    } else if (typeof document !== 'undefined') {
      document.title = `${baseAppName} • Học Viện Song Ngữ Anh – Trung 3D`;
    }
  }, [isAuthenticated, activeLearner?.signature, liveConfig?.systemConfig?.appName]);
  const allowIntroPeekRef = useRef(false);
  const activeTabRef = useRef(activeTab);
  const isAuthenticatedRef = useRef(isAuthenticated);
  const isAdminWorkspaceRef = useRef(false);
  const didBootScrollRestoreRef = useRef(false);

  const handleChangeSidebarDesktopMode = useCallback((nextMode) => {
    const valid = nextMode === 'expanded' || nextMode === 'collapsed' || nextMode === 'hidden' ? nextMode : 'expanded';
    setSidebarDesktopMode(valid);
    try {
      localStorage.setItem(SIDEBAR_MODE_STORAGE_KEY, valid);
    } catch { }
  }, []);

  const handleToggleVerticalSidebar = useCallback(() => {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setMobileSidebarOpen((prev) => !prev);
      return;
    }
    setSidebarDesktopMode((prev) => {
      const next = prev === 'hidden' ? 'expanded' : 'hidden';
      try {
        localStorage.setItem(SIDEBAR_MODE_STORAGE_KEY, next);
      } catch { }
      return next;
    });
  }, []);

  // Initialize saved Dual-Mode UI Theme (Soft Daylight Pearl <-> Cosmic Dark) + Global Ctrl+K & Alt+M hotkeys
  useEffect(() => {
    applyUiTheme(getSavedUiTheme(), false);
    const onGlobalKey = (e) => {
      if (isChildLocked || isAdminWorkspaceRef.current) return;
      const keyLower = String(e.key || '').toLowerCase();
      if ((e.ctrlKey || e.metaKey) && keyLower === 'k') {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      } else if (e.altKey && !e.ctrlKey && !e.metaKey && keyLower === 'm') {
        e.preventDefault();
        handleToggleVerticalSidebar();
      }
    };
    window.addEventListener('keydown', onGlobalKey);
    return () => {
      window.removeEventListener('keydown', onGlobalKey);
    };
  }, [isChildLocked, handleToggleVerticalSidebar]);

  // Sync Admin global default theme if user hasn't explicitly toggled on this device
  const adminDefaultUiTheme = liveConfig?.systemConfig?.uiThemeMode || '';
  useEffect(() => {
    if (adminDefaultUiTheme) {
      syncSystemDefaultUiTheme(adminDefaultUiTheme);
    }
  }, [adminDefaultUiTheme]);

  // Keep browser address bar theme-color & active 20 Kawaii Backdrops synced live (user personal choice + Admin global fallback!)
  useEffect(() => subscribeVisualStudio(setUserVisualCfg), []);
  useEffect(() => {
    const onOpenSub = (ev) => {
      const d = ev?.detail || {};
      setSubscriptionModalState({
        open: true,
        initialTier: d.tier || d.initialTier || 'advanced',
        initialStage: d.stageId || d.initialStage || '',
        initialTab: d.initialTab || d.tab || 'plans',
        reasonText: d.reason || d.reasonText || ''
      });
    };
    window.addEventListener(OPEN_SUBSCRIPTION_MODAL_EVENT, onOpenSub);
    return () => window.removeEventListener(OPEN_SUBSCRIPTION_MODAL_EVENT, onOpenSub);
  }, []);
  useEffect(() => {
    if (isAuthenticated) {
      fetchMySubscriptionFromServer().catch(() => {});
    }
  }, [isAuthenticated, currentAccountId]);
  useEffect(() => {
    const onSubWsPush = (ev) => {
      const detail = ev?.detail || {};
      const next = applyLiveSubscriptionPush(detail);
      fetchMySubscriptionFromServer().catch(() => {});
      const meta = getTierMeta(next.tier);
      if (next.tier === 'basic') {
        addToast?.('🔒 Tài khoản đã được chuyển về Gói Cơ Bản bởi Quản trị viên.', 'info');
      } else {
        addToast?.(`🎉 Đã mở khóa ngay ${meta.icon} Gói ${meta.name} trên toàn hệ thống!`, 'success');
      }
    };
    window.addEventListener('kids-subscription-ws-push', onSubWsPush);
    return () => window.removeEventListener('kids-subscription-ws-push', onSubWsPush);
  }, [addToast]);

  const activeKawaiiBackdropId = resolveKawaiiBackdrop(
    userVisualCfg?.userBackdropId || liveConfig?.systemConfig?.kawaiiBackdropId
  ).id;
  const activeLayoutMotifId = resolveLayoutMotif(liveConfig?.systemConfig?.layoutMotifId).id;
  useEffect(() => {
    const syncThemeColor = (themeMode) => {
      const preset = resolveKawaiiBackdrop(adminPreviewBackdropId || activeKawaiiBackdropId, themeMode);
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta && preset?.themeColor) {
        meta.setAttribute('content', preset.themeColor);
      }
    };
    syncThemeColor(getSavedUiTheme());
    return subscribeUiTheme((nextTheme) => syncThemeColor(nextTheme));
  }, [activeKawaiiBackdropId, adminPreviewBackdropId]);

  useEffect(() => {
    const syncMotifForTheme = (themeMode) => {
      applyLayoutMotifToDocument(adminPreviewMotifId || activeLayoutMotifId, true, themeMode);
    };
    syncMotifForTheme(getSavedUiTheme());
    return subscribeUiTheme((nextTheme) => syncMotifForTheme(nextTheme));
  }, [activeLayoutMotifId, adminPreviewMotifId]);

  const activeCloudGlassJson = JSON.stringify(
    sanitizeCloudGlassConfig(liveConfig?.systemConfig?.cloudGlassConfig)
  );
  useEffect(() => {
    syncSystemDefaultCloudGlass(liveConfig?.systemConfig?.cloudGlassConfig);
  }, [activeCloudGlassJson]);

  const activeBorderAnimJson = JSON.stringify(
    sanitizeBorderAnimConfig(adminPreviewBorderCfg || liveConfig?.systemConfig?.borderAnimConfig)
  );
  useEffect(() => {
    applyBorderAnimConfigToDocument(
      adminPreviewBorderCfg || liveConfig?.systemConfig?.borderAnimConfig,
      true
    );
  }, [activeBorderAnimJson]);

  useEffect(() => {
    const onOpenChat = (ev) => {
      const detail = ev?.detail || {};
      setCommunityChatState({
        open: true,
        channel: detail.channel || 'general',
        roomInviteCode: detail.roomInviteCode || ''
      });
    };
    window.addEventListener('kids-open-community-chat', onOpenChat);
    return () => window.removeEventListener('kids-open-community-chat', onOpenChat);
  }, []);

  useEffect(() => {
    const onReloading = (ev) => {
      setAppReloadingReason(ev?.detail?.reason || 'updating');
      setAppReloadDurationMs(Number(ev?.detail?.durationMs) || SAFE_RELOAD_GRACE_MS);
      setAppReloadCustomMsg(String(ev?.detail?.customMessage || ''));
      setAppReloadAllowSkip(ev?.detail?.allowSkipWait !== false);
    };
    window.addEventListener(APP_RELOADING_EVENT, onReloading);
    return () => window.removeEventListener(APP_RELOADING_EVENT, onReloading);
  }, []);

  useEffect(() => {
    if (appReloadingReason !== 'manual_app_update') return undefined;
    setAppUpdateProgress(getAppUpdateState());
    return subscribeAppUpdate((next) => setAppUpdateProgress(next));
  }, [appReloadingReason]);

  useEffect(() => {
    const prevTab = activeTabRef.current;
    activeTabRef.current = activeTab;
    // Silence old audio & hibernate inactive route subsystems immediately (0ms),
    // while deferring heavier GC/idle sweep until after the new tab paints smoothly!
    let sweepTimer = null;
    if (prevTab && prevTab !== activeTab) {
      try {
        if (typeof window !== 'undefined' && window.speechSynthesis) {
          window.speechSynthesis.cancel();
        }
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('kids-stop-all-speech'));
        }
      } catch {}
      notifyActiveRouteChange(activeTab);
      sweepTimer = window.setTimeout(() => {
        reclaimInactiveRouteCachesNow(activeTab);
        try { triggerZeroLossIdleSweep?.(); } catch {}
      }, 120);
    } else {
      notifyActiveRouteChange(activeTab);
    }
    if (activeTab !== 'intro') {
      setManualIntroOpen(false);
    }
    return () => {
      if (sweepTimer) clearTimeout(sweepTimer);
    };
  }, [activeTab]);

  // Safety invariant: authenticated user can NEVER be stranded on 'intro' automatically
  useEffect(() => {
    if (isAuthenticated && activeTab === 'intro' && !manualIntroOpen && !allowIntroPeekRef.current) {
      setActiveTab(getLastValidSavedTab());
    }
  }, [isAuthenticated, activeTab, manualIntroOpen]);

  useEffect(() => {
    isAuthenticatedRef.current = isAuthenticated;
  }, [isAuthenticated]);

  // Keep global ZoomClassroomProvider synchronized with live auth user & route (no remounts!)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.dispatchEvent(new CustomEvent('kids-zoom-sync-context', {
      detail: {
        currentUser,
        isAuthenticated,
        activeAppTab: activeTab
      }
    }));
  }, [currentUser, isAuthenticated, activeTab]);

  // Boot Zero-Loss Vault + Smart Resource Auto-Sleep Manager + Live Cloudflare Admin Sync
  // + V14.0 Auto-Return-to-Intro (3-min away & background kill) + Per-Account Daily Attendance
  useEffect(() => {
    let isUnmounted = false;
    let cleanup = () => { };
    const cleanupPerf = installDevicePerformanceEngine();
    const cleanupZeroLoss = installZeroLossPerfEngine({
      getActiveTab: () => activeTabRef.current
    });
    const cleanupBorderGovernor = installThemeBorderViewportGovernor();
    const cleanupEco = installResourceLifecycleHooks();
    const cleanupLive = installLiveSystemSync();
    const cleanupAntiLag = installGlobalAntiLagSync({
      getActiveTab: () => activeTabRef.current,
      onApplied: ({ mode, source }) => {
        if (source === 'ws_push' && !isAdminWorkspaceRef.current) {
          addToast(
            mode === 'ultra_smooth'
              ? '⚡ Admin vừa kích hoạt Siêu Tối Ưu Chống Lag — Máy của bạn đã chuyển sang chế độ Siêu Mượt!'
              : '⚡ Hệ thống vừa được Admin tối ưu hiệu năng mượt mà!',
            'success'
          );
        }
      }
    });
    const cleanupAccountPersist = installAccountPersistenceLifecycle({
      getActiveTab: () => activeTabRef.current,
      isAuthenticatedFn: () => isAuthenticatedRef.current
    });

    if (isAuthenticatedRef.current) {
      const acctId = ensureCurrentAccountInitialized(currentActor, currentUser);
      setCurrentAccountId(acctId);
      checkInAccountAttendance(acctId, { source: 'session_active_boot', tab: activeTabRef.current });
    }

    // Purge legacy dynamic background config key from browsers
    try { localStorage.removeItem('system_bg_config_v1'); } catch { }
    applyLearnerStageToDocument(
      sanitizeLearnerStage(currentUser?.learnerStage, currentUser?.age, currentUser?.ageGroup)
    );

    const unsubRoleSync = subscribeRoleRealtimeSync((evt) => {
      if (isUnmounted || evt?.type !== 'role_sync_event') return;
      if (!isAuthenticatedRef.current || isAdminWorkspaceRef.current) return;
      const studentNoticeKinds = new Set([
        'homework_assigned',
        'homework_graded',
        'teacher_note_updated',
        'teacher_student_managed',
        'parent_praise_sent',
        'parent_controls_updated',
        'parent_report_sent',
        'stage_permissions_updated'
      ]);
      if (evt.eventKind === 'stage_permissions_updated') {
        syncFreshStageAccessFromServer().then((fresh) => {
          if (fresh?.ok && fresh.learnerStage) {
            setCurrentUser((prev) => (prev ? { ...prev, learnerStage: fresh.learnerStage, stagePermissions: fresh.stagePermissions || {} } : prev));
          }
        }).catch(() => {});
      }
      if (studentNoticeKinds.has(evt.eventKind) && evt.summaryVi) {
        addToast(`⚡ ${evt.summaryVi}`, evt.eventKind === 'parent_praise_sent' || evt.eventKind === 'homework_graded' || evt.eventKind === 'stage_permissions_updated' ? 'success' : 'info');
        try {
          window.dispatchEvent(new CustomEvent('kids-homework-refresh', { detail: evt }));
        } catch {}
      }
    });

    const unsubLive = subscribeLiveSystemConfig((snap) => {
      setLiveConfig((prev) =>
        prev?.revision === snap?.revision &&
        prev?.connected === snap?.connected &&
        prev?.systemConfig?.kawaiiBackdropId === snap?.systemConfig?.kawaiiBackdropId &&
        prev?.systemConfig?.layoutMotifId === snap?.systemConfig?.layoutMotifId &&
        JSON.stringify(prev?.systemConfig?.cloudGlassConfig || {}) === JSON.stringify(snap?.systemConfig?.cloudGlassConfig || {}) &&
        JSON.stringify(prev?.systemConfig?.borderAnimConfig || {}) === JSON.stringify(snap?.systemConfig?.borderAnimConfig || {}) &&
        prev?.systemConfig?.performanceOptimizeSeq === snap?.systemConfig?.performanceOptimizeSeq
          ? prev
          : snap
      );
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
    }

    return () => {
      isUnmounted = true;
      cleanup();
      cleanupPerf();
      cleanupZeroLoss();
      cleanupBorderGovernor();
      cleanupEco();
      cleanupLive();
      cleanupAntiLag();
      cleanupAccountPersist();
      unsubLive();
      unsubRoleSync();
    };
  }, []);

  const handleToggleSessionLock = (nextVal) => {
    setSessionLockEnabled(nextVal);
    try {
      localStorage.setItem(STORAGE_KEY_SESSION_GUARD, String(Boolean(nextVal)));
    } catch { }
  };

  const handleLogoutRef = useRef(null);
  const revocationHandledRef = useRef(false);

  // Strict server session verification on load (rejects fake token_v6_, expired, or revoked sessions)
  useEffect(() => {
    purgeLegacyPlaintextSecrets();
    const token = localStorage.getItem('v5_auth_token') || '';
    if (!token) return;
    if (!isRealJwtToken(token)) {
      handleLogoutRef.current?.('auth', { silentServer: true, reason: 'Phiên cục bộ cũ không còn hợp lệ. Vui lòng đăng nhập lại bằng tài khoản được cấp.' });
      return;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    fetch('/api/v1/me', {
      headers: { Authorization: `Bearer ${token}`, ...getDeviceHeaders() },
      signal: controller.signal
    })
      .then(async (res) => {
        clearTimeout(timeoutId);
        const ct = res.headers.get('content-type') || '';
        if (!ct.includes('application/json')) {
          markBackendApiUnavailable();
          return null;
        }
        const data = await res.json().catch(() => null);
        return { status: res.status, data };
      })
      .then((payload) => {
        if (!payload) return;
        if ((payload.data?.success || payload.data?.ok) && payload.data?.data?.user) {
          revocationHandledRef.current = false;
          const user = payload.data.data.user;
          setCurrentUser(user);
          setIsAuthenticated(true);
          const actor = user.username || user.id || 'learner';
          setCurrentActor(actor);
          try {
            localStorage.setItem('kids_active_actor', actor);
            localStorage.setItem('v5_user_info', JSON.stringify(user));
          } catch { }
        } else if (payload.status === 401 || (payload.status === 403 && payload.data?.code !== 'PASSWORD_CHANGE_REQUIRED' && payload.data?.error?.code !== 'PASSWORD_CHANGE_REQUIRED')) {
          const reason = payload.data?.error?.message || payload.data?.error || 'Phiên đăng nhập đã hết hạn hoặc bị thu hồi từ thiết bị khác.';
          handleLogoutRef.current?.('auth', { silentServer: true, reason });
        }
      })
      .catch(() => {
        clearTimeout(timeoutId);
      });

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, []);

  // Immediate forced logout when backend revokes this device session (via WebSocket 4001 or HTTP 401)
  useEffect(() => {
    const onRevoked = (ev) => {
      if (!isAuthenticatedRef.current || revocationHandledRef.current) return;
      revocationHandledRef.current = true;
      const reason = ev?.detail?.reason || 'Phiên đăng nhập trên thiết bị này đã bị thu hồi. Vui lòng đăng nhập lại.';
      handleLogoutRef.current?.('auth', { silentServer: true, reason });
    };
    window.addEventListener(SESSION_REVOKED_EVENT, onRevoked);
    return () => window.removeEventListener(SESSION_REVOKED_EVENT, onRevoked);
  }, []);

  const handleLoginSuccess = (actorId, userObj, tokenOverride = null) => {
    const activeToken = tokenOverride || (() => { try { return localStorage.getItem('v5_auth_token') || ''; } catch { return ''; } })();
    if (!isRealJwtToken(activeToken) || !userObj) {
      addToast('❌ Yêu cầu xác thực máy chủ hợp lệ để đăng nhập.', 'error');
      setActiveTab('auth');
      return;
    }
    revocationHandledRef.current = false;

    // V14.0 Per-Account Isolated Partition Hot-Swap + Separate Daily Attendance Check-In
    const swapped = activateAccountPartition(actorId, userObj);
    setCurrentAccountId(swapped.accountId);
    setIsAuthenticated(true);
    setCurrentActor(actorId);
    setCurrentUser(userObj);

    try {
      localStorage.setItem('v5_user_info', JSON.stringify(userObj));
      localStorage.setItem('kids_authenticated', 'true');
      localStorage.setItem('kids_active_actor', actorId);
      localStorage.setItem('v5_auth_token', activeToken);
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

    if (userObj?.role === 'admin' || userObj?.role === 'teacher' || userObj?.role === 'parent') {
      setStudentPreviewMode(false);
    }

    const destTab =
      userObj?.role === 'admin'
        ? 'home'
        : userObj?.role === 'teacher'
          ? 'teacher_portal'
          : userObj?.role === 'parent'
            ? 'parent_portal'
            : pendingTargetTab && pendingTargetTab !== 'intro' && pendingTargetTab !== 'auth' && pendingTargetTab !== 'admin_login'
              ? pendingTargetTab
              : (swapped.lastTab && swapped.lastTab !== 'intro' && swapped.lastTab !== 'auth' && swapped.lastTab !== 'admin_login'
                ? swapped.lastTab
                : (activeTab !== 'intro' && activeTab !== 'auth' && activeTab !== 'admin_login' ? activeTab : 'home'));
    setPendingTargetTab(null);
    setActiveTab(destTab);
    try {
      const slug = userObj?.role === 'admin'
        ? 'ops-baonguyen-9x7k'
        : userObj?.role === 'teacher'
          ? 'cong-giao-vien'
          : userObj?.role === 'parent'
            ? 'cong-phu-huynh'
            : (ROUTE_MAP[destTab]?.slug || destTab);
      window.location.hash = `#/${slug}`;
    } catch (e) { }
  };

  const handleLogout = useCallback((targetAfterLogout = 'auth', opts = {}) => {
    cancelPendingCloudProgressSync();
    const { silentServer = false, allDevices = false, reason = '' } = opts || {};
    const existingToken = (() => {
      try { return localStorage.getItem('v5_auth_token') || ''; } catch { return ''; }
    })();

    // Best-effort server session revocation (single device unless allDevices=true)
    if (!silentServer && isRealJwtToken(existingToken)) {
      fetch('/api/v1/auth/logout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${existingToken}`,
          ...getDeviceHeaders()
        },
        body: JSON.stringify({ allDevices })
      }).catch(() => { });
    }

    // Flush & preserve 100% of this account's partition & attendance BEFORE purging auth keys!
    recordUserAction('account_logout', 'Đăng xuất an toàn (toàn bộ dữ liệu & điểm danh được lưu riêng trong Vault)', {
      important: true,
      accountId: currentAccountId
    });
    saveCurrentAccountPartition(currentAccountId);
    snapshotAllLocalStorageToVault(false);
    if (!silentServer && isRealJwtToken(existingToken)) {
      pushCloudVaultChanges({ keepalive: true }).catch(() => { });
    }

    // Purge auth keys from BOTH localStorage and IndexedDB Vault (eliminates Zombie Login bug)
    purgeAuthKeysFromVault().catch(() => { });
    // Clear working set keys while sync is suspended so logout NEVER sends deleted=true to cloud vault
    runWithVaultSyncSuspended(() => {
      clearWorkingSetKeys();
      try {
        localStorage.removeItem('kids_authenticated');
        localStorage.removeItem('v5_auth_token');
        localStorage.removeItem('v5_user_info');
        localStorage.removeItem('kids_active_actor');
      } catch { }
    });
    switchVaultAccountScope(null);

    setIsAuthenticated(false);
    setCurrentUser(null);
    setStudentPreviewMode(false);
    setGuardModal({ isOpen: false, mode: 'logout' });
    setActiveTab(targetAfterLogout);
    addToast(
      reason ? `🔒 ${reason}` : '🔒 Đã đăng xuất an toàn! Phiên thiết bị này đã được thu hồi.',
      reason ? 'warning' : 'info'
    );
  }, [currentAccountId, addToast]);

  useEffect(() => {
    handleLogoutRef.current = handleLogout;
  }, [handleLogout]);

  const handleSafeLogout = useCallback(() => {
    if (isChildLocked) {
      requestUnlock(() => setGuardModal({ isOpen: true, mode: 'logout' }), 'Xác thực phụ huynh để đăng xuất');
      return;
    }
    setGuardModal({ isOpen: true, mode: 'logout' });
  }, [isChildLocked, requestUnlock]);

  const handleSwitchActor = (actorId, userObj = null, tokenOverride = null) => {
    if (!userObj || !userObj.id) {
      addToast('🔐 Để đổi tài khoản, vui lòng đăng xuất và đăng nhập bằng tài khoản được Quản trị viên cấp.', 'info');
      return;
    }
    const existingToken = (() => { try { return localStorage.getItem('v5_auth_token') || ''; } catch { return ''; } })();
    const nextToken = tokenOverride || existingToken;
    if (!isRealJwtToken(nextToken)) {
      handleLogout('auth', { silentServer: true });
      return;
    }
    // Flush outgoing account cloud changes BEFORE swapping partitions
    if (tokenOverride && isRealJwtToken(existingToken) && tokenOverride !== existingToken) {
      pushCloudVaultChanges({ keepalive: true }).catch(() => { });
    }
    const swapped = activateAccountPartition(actorId, userObj);
    setCurrentActor(actorId);
    setCurrentAccountId(swapped.accountId);
    setCurrentUser(userObj);
    if (userObj.role !== 'admin') {
      setStudentPreviewMode(false);
    }
    try {
      localStorage.setItem('kids_active_actor', actorId);
      localStorage.setItem('v5_user_info', JSON.stringify(userObj));
      localStorage.setItem('kids_authenticated', 'true');
      // Write v5_auth_token LAST so Cloud Vault WS & initial pull run against the newly isolated partition
      if (tokenOverride) {
        localStorage.setItem('v5_auth_token', tokenOverride);
      }
    } catch (e) { }
    recordUserAction(
      'account_switch',
      `Chuyển sang tài khoản: ${swapped.meta?.displayName || actorId}`,
      { important: true, accountId: swapped.accountId }
    );
    saveCurrentAccountPartition(swapped.accountId);
    addToast(`👤 Đã chuyển sang tài khoản ${swapped.meta?.displayName || actorId}!`, 'success');
  };

  const handleSwitchActorRef = useRef(handleSwitchActor);
  handleSwitchActorRef.current = handleSwitchActor;

  const handleSafeSwitchActor = useCallback((actorId, userObj = null, tokenOverride = null) => {
    if (isChildLocked) {
      requestUnlock(() => handleSwitchActorRef.current(actorId, userObj, tokenOverride), 'Xác thực phụ huynh để đổi tài khoản');
      return;
    }
    handleSwitchActorRef.current(actorId, userObj, tokenOverride);
  }, [isChildLocked, requestUnlock]);

  const triggerDashboardModal = useCallback((setter) => {
    if (activeTabRef.current === 'daily_planner') {
      setActiveTab('home');
    }
    setter((prev) => prev + 1);
  }, []);

  const handleCloseMobileSidebar = useCallback(() => setMobileSidebarOpen(false), []);
  const handleExitStudentPreview = useCallback(() => setStudentPreviewMode(false), []);
  const handleOpenCommandPaletteModal = useCallback(() => setCommandPaletteOpen(true), []);
  const handleOpenVaultModal = useCallback(() => setVaultModalOpen(true), []);
  const handleOpenEcoSleepModal = useCallback(() => setEcoModalOpen(true), []);
  const handleOpenSessionGuardSettings = useCallback(() => setGuardModal({ isOpen: true, mode: 'settings' }), []);
  const handleOpenLongmanModal = useCallback(() => triggerDashboardModal(setLongmanTrigger), [triggerDashboardModal]);
  const handleOpenUserProfileModal = useCallback(() => triggerDashboardModal(setUserProfileTrigger), [triggerDashboardModal]);
  const handleOpenCmsModal = useCallback(() => triggerDashboardModal(setCmsTrigger), [triggerDashboardModal]);
  const handleOpenHomeworkModal = useCallback(() => triggerDashboardModal(setHomeworkTrigger), [triggerDashboardModal]);

  const clearDashboardModalTriggers = useCallback(() => {
    setLongmanTrigger(0);
    setUserProfileTrigger(0);
    setCmsTrigger(0);
    setHomeworkTrigger(0);
    setExtraModalReq(null);
  }, []);

  const handleOpenDashboardModal = useCallback((modalType) => {
    if (!modalType) return;
    if (activeTabRef.current === 'daily_planner' || activeTabRef.current === 'iphone_adblock' || activeTabRef.current === 'iphone_gps') {
      setActiveTab('home');
    }
    setExtraModalReq({ type: modalType, nonce: Date.now() });
  }, []);

  const handleSafeSetActiveTab = useCallback((newTab) => {
    if (REMOVED_LEGACY_TABS.has(newTab)) {
      newTab = 'home';
    }
    if (newTab === 'daily_planner' && !isMinhAnhPlannerAccount(currentUser)) {
      if (activeTabRef.current !== 'home') {
        setActiveTab('home');
        scrollToTop(true);
      }
      return;
    }
    if ((newTab === 'iphone_adblock' || newTab === 'iphone_gps') && !isMinhAnhPlannerAccount(currentUser) && currentUser?.role !== 'admin') {
      if (activeTabRef.current !== 'home') {
        setActiveTab('home');
        scrollToTop(true);
      }
      return;
    }
    if (newTab === activeTabRef.current) return;
    if (isAuthenticatedRef.current && (newTab === 'intro' || newTab === 'auth') && !allowIntroPeekRef.current) {
      setGuardModal({ isOpen: true, mode: 'intro' });
      return;
    }
    if (newTab === 'intro') {
      setManualIntroOpen(true);
    } else {
      setManualIntroOpen(false);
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
  }, [sessionLockEnabled, isChildLocked, requestUnlock, currentUser]);

  const handleToggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => { });
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => { });
      setIsFullscreen(false);
    }
  }, []);

  useEffect(() => {
    const handleFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', handleFs);
    return () => document.removeEventListener('fullscreenchange', handleFs);
  }, []);

  // Admin & Minh-Anh-only Planner route protection guards
  const adminTabs = ['db_table', 'import_wizard', 'trash_can', 'audit_log', 'qa_checklist'];
  useEffect(() => {
    if (adminTabs.includes(activeTab) && currentUser?.role !== 'admin') {
      addToast('⚠️ Bạn không có quyền truy cập trang Quản Trị Viên! (Yêu cầu tài khoản Admin)', 'warning');
      setActiveTab('home');
    } else if (activeTab === 'daily_planner' && isAuthenticated && !isMinhAnhPlannerAccount(currentUser)) {
      setActiveTab('home');
      scrollToTop(true);
    } else if ((activeTab === 'iphone_adblock' || activeTab === 'iphone_gps') && isAuthenticated && !isMinhAnhPlannerAccount(currentUser) && currentUser?.role !== 'admin') {
      setActiveTab('home');
      scrollToTop(true);
    }
  }, [activeTab, currentUser, isAuthenticated]);

  // Persist last active learning tab & HIDE raw #/slug URL paths cleanly from the address bar!
  useEffect(() => {
    if (isAuthenticated && activeTab && activeTab !== 'intro' && activeTab !== 'auth' && activeTab !== 'admin_login') {
      try {
        localStorage.setItem(STORAGE_KEY_LAST_TAB, activeTab);
      } catch { }
      const routeTitle = ROUTE_MAP[activeTab]?.title || activeTab;
      recordUserAction('navigate', `Mở trang: ${routeTitle}`, { tab: activeTab });
      if (activeTab !== 'home') {
        saveAutopilotResume(activeTab, {
          tab: activeTab,
          title: routeTitle,
          subtitle: ROUTE_MAP[activeTab]?.path || 'Tiếp tục ngay không cần tìm lại',
          icon: ROUTE_MAP[activeTab]?.icon || '⚡'
        });
      }
      if (isAutopilotFeatureActive('autoMaintainSmooth')) {
        triggerZeroLossIdleSweep('route_change');
      }
      snapshotAllLocalStorageToVault();
    }
    // Keep secret admin login slug intact only on admin_login; hide raw #/slug paths everywhere else!
    if (activeTab === 'admin_login') {
      const adminHash = `#/${ROUTE_MAP.admin_login.slug}`;
      if (window.location.hash !== adminHash) {
        window.history.replaceState(null, '', adminHash);
      }
      return;
    }
    if (isAuthenticated && window.location.hash && !window.location.hash.includes('room=')) {
      window.history.replaceState(null, '', window.location.pathname || '/');
    }
  }, [activeTab, isAuthenticated]);

  // System-Wide Automatic Background Hygiene & Silent Sync (Zero Manual Maintenance!)
  useEffect(() => {
    if (!isAuthenticated) return undefined;
    const runSilentAutoMaintenance = () => {
      if (!isAutopilotFeatureActive('autoMaintainSmooth')) return;
      try {
        reclaimInactiveRouteCachesNow(activeTab);
        snapshotAllLocalStorageToVault(false);
        if (typeof navigator === 'undefined' || navigator.onLine !== false) {
          DBSyncEngine.flushOfflineQueue().catch(() => {});
        }
      } catch {}
    };
    const onVisibility = () => {
      if (!document.hidden) runSilentAutoMaintenance();
    };
    const intervalId = setInterval(() => {
      if (!document.hidden) runSilentAutoMaintenance();
    }, 4 * 60 * 1000);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [isAuthenticated, activeTab]);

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

  // Handle URL hash changes with child lock + unconditional anti-intro-bounce protection
  useEffect(() => {
    const handleHashChange = () => {
      const rawHash = window.location.hash.replace(/^#\/?/, '').split('?')[0].trim();
      const wantsIntroOrAuth = !rawHash || rawHash === 'intro' || rawHash === 'gioi-thieu' || rawHash === 'auth' || rawHash === 'dang-nhap';

      // ALWAYS block browser Back button or accidental #/gioi-thieu / empty-hash jump while logged in
      if (isAuthenticated && wantsIntroOrAuth && !allowIntroPeekRef.current) {
        if (window.location.hash) {
          window.history.replaceState(null, '', window.location.pathname || '/');
        }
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
  }, [activeTab, isChildLocked, requestUnlock, isAuthenticated]);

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
            setManualIntroOpen(true);
            setActiveTab('intro');
            scrollToTop(true);
          }}
          onConfirmLogout={() => handleLogout(currentUser?.role === 'admin' ? 'admin_login' : 'auth')}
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

  // 0. SMOOTH LOADING-ONLY SCREEN DURING VERSION UPDATE / CHUNK SYNC (NEVER OUT TO INTRO!)
  if (appReloadingReason) {
    const isManualUpdate = appReloadingReason === 'manual_app_update';
    const activeStepIdx = isManualUpdate ? Math.max(0, (appUpdateProgress?.updateStep || 1) - 1) : -1;
    const activeStepLabel =
      isManualUpdate && Array.isArray(appUpdateProgress?.updateSteps)
        ? appUpdateProgress.updateSteps[activeStepIdx]?.label || ''
        : '';
    return (
      <AppShellSkeleton
        message={isManualUpdate ? 'Đang cập nhật phiên bản mới...' : 'Đang đồng bộ gói giao diện mới...'}
        subMessage={
          appReloadCustomMsg ||
          appUpdateProgress?.customMessage ||
          'Đang giữ nguyên tài khoản, điểm thưởng & đúng bài học hiện tại của bạn...'
        }
        durationMs={appReloadDurationMs || SAFE_RELOAD_GRACE_MS}
        progressPct={isManualUpdate && typeof appUpdateProgress?.progressPct === 'number' ? appUpdateProgress.progressPct : null}
        countdownSec={isManualUpdate && typeof appUpdateProgress?.countdownSec === 'number' ? appUpdateProgress.countdownSec : null}
        stepLabel={activeStepLabel}
        onSkipWait={
          isManualUpdate
            ? appUpdateProgress?.readyToReload && appReloadAllowSkip && appUpdateProgress?.allowSkipWait !== false
              ? () => finishUpdateReloadNow()
              : null
            : appReloadAllowSkip
              ? () => triggerImmediateReload()
              : null
        }
      />
    );
  }

  // Guard: If authenticated user ever lands on 'intro' without manual request, show ONLY Loading while restoring exact tab!
  if (isAuthenticated && activeTab === 'intro' && !manualIntroOpen && !allowIntroPeekRef.current) {
    return (
      <AppShellSkeleton
        message="Đang khôi phục phiên học..."
        subMessage="Tự động mở lại đúng bài học của bạn..."
      />
    );
  }

  // 1. EXPLICIT LANDING INTRO HERO PAGE (ONLY when explicitly requested — NEVER auto-bounced!)
  if (activeTab === 'intro' && (!isAuthenticated || manualIntroOpen) && !isChildLocked) {
    const introMotionMode = liveConfig?.systemConfig?.motion3dMode || 'ultra';
    return (
      <div className="app-root-shell relative w-full min-h-screen min-h-[100dvh] bg-transparent overflow-x-clip">
        <KawaiiStaticBackdrop variant="studio" backdropId={activeKawaiiBackdropId} />
        <CuteCursorLayer
          adminConfig={liveConfig?.systemConfig?.cuteCursorConfig}
          role={currentUser?.role || 'student'}
        />
        <Global3DMotionEngine enabled={introMotionMode !== 'eco'} />
        {renderSessionGuardModal()}
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
        {renderChildLockOverlays()}
        <Suspense fallback={<AppShellSkeleton message="Đang tải trang giới thiệu..." />}>
          <LandingIntroHero
            onEnterApp={() => {
              setManualIntroOpen(false);
              if (isAuthenticated) {
                checkInAccountAttendance(currentAccountId, { source: 'resume_from_intro' });
                handleSafeSetActiveTab(getLastValidSavedTab());
              } else {
                allowIntroPeekRef.current = true;
                setActiveTab('auth');
              }
            }}
            onNavigateTab={(tab) => {
              setManualIntroOpen(false);
              if (!isAuthenticated && tab !== 'intro') {
                if (tab !== 'auth') setPendingTargetTab(sanitizeResolvedTab(tab));
                allowIntroPeekRef.current = true;
                setActiveTab('auth');
              } else {
                handleSafeSetActiveTab(sanitizeResolvedTab(tab));
              }
            }}
            onOpenAuth={() => {
              setManualIntroOpen(false);
              allowIntroPeekRef.current = true;
              setActiveTab('auth');
              scrollToTop(true);
            }}
            onQuickLogin={() => {
              setManualIntroOpen(false);
              allowIntroPeekRef.current = true;
              setActiveTab('auth');
              scrollToTop(true);
              addToast('🔐 Vui lòng đăng nhập bằng tài khoản do Quản Trị Viên cấp để vào học.', 'info');
            }}
            isAuthenticated={isAuthenticated}
            currentActor={currentActor}
            liveConfig={liveConfig}
            addToast={addToast}
          />
        </Suspense>
        {!isChildLocked && (
          <Suspense fallback={null}>
            <BackgroundMusicPlayer
              currentActor={currentActor}
              addToast={addToast}
            />
          </Suspense>
        )}
      </div>
    );
  }

  // 1.5 STANDALONE ADMIN LOGIN PORTAL (#/admin | /admin | /admin-login)
  if (
    activeTab === 'admin_login' &&
    (!isAuthenticated || currentUser?.role !== 'admin' || studentPreviewMode)
  ) {
    const adminAuthMotionMode = liveConfig?.systemConfig?.motion3dMode || 'ultra';
    return (
      <div className="app-root-shell relative w-full min-h-screen min-h-[100dvh] bg-transparent overflow-x-clip">
        <KawaiiStaticBackdrop variant="admin" backdropId={activeKawaiiBackdropId} />
        <CuteCursorLayer
          adminConfig={liveConfig?.systemConfig?.cuteCursorConfig}
          role="admin"
          isAdminView
        />
        <Global3DMotionEngine enabled={adminAuthMotionMode !== 'eco'} />
        <NewYear2027FestiveOverlay addToast={addToast} />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
        {renderChildLockOverlays()}
        <Suspense fallback={<AppShellSkeleton />}>
          <AdminLoginPage
            isAuthenticated={isAuthenticated}
            currentUser={currentUser}
            onLoginSuccess={handleLoginSuccess}
            onEnterAdminDashboard={() => {
              setStudentPreviewMode(false);
              setActiveTab('home');
            }}
            onGoToStudentAuth={() => {
              allowIntroPeekRef.current = true;
              setActiveTab('auth');
              scrollToTop(true);
            }}
            onGoToIntro={() => {
              allowIntroPeekRef.current = true;
              setManualIntroOpen(true);
              setActiveTab('intro');
              scrollToTop(true);
            }}
            addToast={addToast}
          />
        </Suspense>
      </div>
    );
  }

  // 2. MANDATORY AUTHENTICATION GATE (Clean Static Backdrop & Motion Engine)
  if (!isAuthenticated || activeTab === 'auth') {
    const authMotionMode = liveConfig?.systemConfig?.motion3dMode || 'ultra';
    return (
      <div className="app-root-shell relative w-full min-h-screen min-h-[100dvh] bg-transparent overflow-x-clip">
        <KawaiiStaticBackdrop variant="studio" backdropId={activeKawaiiBackdropId} />
        <Global3DMotionEngine enabled={authMotionMode !== 'eco'} />
        <NewYear2027FestiveOverlay addToast={addToast} />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
        {renderChildLockOverlays()}
        <Suspense fallback={<AppShellSkeleton message="Đang mở cổng đăng nhập..." />}>
          <AuthGateScreen
            onLoginSuccess={handleLoginSuccess}
            onGoToIntro={() => {
              allowIntroPeekRef.current = true;
              setManualIntroOpen(true);
              setActiveTab('intro');
              scrollToTop(true);
            }}
            addToast={addToast}
          />
        </Suspense>
      </div>
    );
  }

  // 2.2 MANDATORY FIRST-LOGIN PASSWORD CHANGE GATE
  if (isAuthenticated && currentUser?.mustChangePassword) {
    return (
      <div className="app-root-shell relative w-full min-h-screen min-h-[100dvh] bg-transparent overflow-x-clip">
        <KawaiiStaticBackdrop variant="studio" backdropId={activeKawaiiBackdropId} />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
        <div className="relative z-10">
          <Suspense fallback={<AppShellSkeleton />}>
            <FirstLoginPasswordGate
              currentUser={currentUser}
              onPasswordChanged={(nextUser) => {
                setCurrentUser(nextUser);
                syncCloudVaultNow(true).catch(() => { });
              }}
              onLogout={() => handleLogout('auth')}
              addToast={addToast}
            />
          </Suspense>
        </div>
      </div>
    );
  }

  const isAdmin = Boolean(currentUser && currentUser.role === 'admin');
  const isTeacher = Boolean(currentUser && currentUser.role === 'teacher');
  const isParent = Boolean(currentUser && currentUser.role === 'parent');
  const canUseDailyPlanner = Boolean(isAuthenticated && isMinhAnhPlannerAccount(currentUser));
  const canUseIphoneAdBlock = Boolean(isAuthenticated && (isMinhAnhPlannerAccount(currentUser) || isAdmin));
  const canAccessSystemOps = Boolean(isAuthenticated && canAccessSystemOperations(currentUser));
  isAdminWorkspaceRef.current = Boolean((isAdmin || isTeacher || isParent) && !studentPreviewMode && !isChildLocked);
  const effectiveActiveTab = isChildLocked && (activeTab === 'intro' || activeTab === 'auth')
    ? (lockedTarget?.tab && lockedTarget.tab !== 'intro' ? lockedTarget.tab : 'home')
    : (activeTab === 'daily_planner' && !canUseDailyPlanner
      ? 'home'
      : ((activeTab === 'iphone_adblock' || activeTab === 'iphone_gps') && !canUseIphoneAdBlock ? 'home' : activeTab));
  const liveSysCfg = liveConfig?.systemConfig || {};
  const isMaintenanceBlocked = Boolean(liveSysCfg.maintenanceMode) && !isAdmin;
  const isCurrentModuleEnabled =
    (effectiveActiveTab !== 'daily_planner' || canUseDailyPlanner) &&
    ((effectiveActiveTab !== 'iphone_adblock' && effectiveActiveTab !== 'iphone_gps') || canUseIphoneAdBlock) &&
    (effectiveActiveTab === 'iphone_adblock' || effectiveActiveTab === 'iphone_gps' || isModuleEnabled(effectiveActiveTab, liveConfig));
  const isAiCopilotAllowed = isModuleEnabled('ai_copilot', liveConfig) && liveSysCfg.aiEnabled !== false;

  // 2.5 LIVE MAINTENANCE MODE SCREEN (Triggered by Super Admin on Production)
  if (isMaintenanceBlocked) {
    return (
      <div className="app-root-shell relative min-h-screen min-h-[100dvh] w-full bg-transparent text-white flex flex-col items-center justify-center p-4 text-center">
        <KawaiiStaticBackdrop variant="studio" backdropId={activeKawaiiBackdropId} />
        <div className="relative z-10 w-full max-w-md rounded-3xl border border-amber-400/40 bg-slate-900/95 p-6 sm:p-8 shadow-2xl space-y-5 flex flex-col items-center">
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
              onClick={() => handleLogout('admin_login')}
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
      <div className="app-root-shell relative w-full min-h-screen min-h-[100dvh] bg-transparent text-slate-100 font-sans overflow-x-clip">
        <KawaiiStaticBackdrop
          variant={adminPreviewBackdropId ? 'studio' : 'admin'}
          backdropId={adminPreviewBackdropId || activeKawaiiBackdropId}
        />
        <CuteCursorLayer
          adminConfig={liveSysCfg.cuteCursorConfig}
          role="admin"
          isAdminView
          previewCursorId={adminPreviewCursorId}
        />
        {renderSessionGuardModal()}
        <Global3DMotionEngine enabled={liveSysCfg.motion3dMode !== 'eco'} />
        <NewYear2027FestiveOverlay addToast={addToast} />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
        <GlobalLiveNotificationBanner
          onNavigateTab={handleSafeSetActiveTab}
          onOpenHomework={handleOpenHomeworkModal}
        />
        <GlobalNotificationCenterModal
          onNavigateTab={handleSafeSetActiveTab}
          onOpenHomework={handleOpenHomeworkModal}
          addToast={addToast}
        />
        {renderChildLockOverlays()}
        <div className="relative z-10">
          <SectionErrorBoundary sectionName="AdminDashboard">
            <Suspense fallback={<AppShellSkeleton message="Đang tải Bảng Quản Trị Admin..." />}>
              <AdminDashboardView
              currentActor={currentActor}
              currentUser={currentUser}
              onSwitchActor={handleSafeSwitchActor}
              onLogout={handleSafeLogout}
              addToast={addToast}
              onRefreshLiveConfig={(rev) => refreshLiveSystemSnapshot(true, Number(rev) || 0)}
              previewBackdropId={adminPreviewBackdropId}
              onPreviewBackdrop={setAdminPreviewBackdropId}
              previewMotifId={adminPreviewMotifId}
              onPreviewMotif={setAdminPreviewMotifId}
              previewBorderCfg={adminPreviewBorderCfg}
              onPreviewBorderCfg={setAdminPreviewBorderCfg}
              previewCursorId={adminPreviewCursorId}
              onPreviewCursor={setAdminPreviewCursorId}
              onOpenStudentPreview={() => {
                setAdminPreviewBackdropId('');
                setAdminPreviewMotifId('');
                setAdminPreviewCursorId('');
                refreshLiveSystemSnapshot(true);
                setStudentPreviewMode(true);
              }}
            />
            </Suspense>
          </SectionErrorBoundary>
        </div>
        {mascot50Open && (
          <Suspense fallback={null}>
            <Mascot50GalleryModal
              isOpen={mascot50Open}
              onClose={() => setMascot50Open(false)}
              addToast={addToast}
            />
          </Suspense>
        )}
      </div>
    );
  }

  // 3B. DEDICATED STANDALONE TEACHER WORKSPACE SHELL (100% Distinct from Student App!)
  if (isTeacher && !studentPreviewMode && !isChildLocked) {
    return (
      <div className="app-root-shell relative w-full min-h-screen min-h-[100dvh] font-sans overflow-x-clip">
        <KawaiiStaticBackdrop variant="studio" backdropId={liveSysCfg.kawaiiBackdropId} />
        <NewYear2027FestiveOverlay addToast={addToast} />
        {renderSessionGuardModal()}
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
        <GlobalLiveNotificationBanner
          onNavigateTab={handleSafeSetActiveTab}
          onOpenHomework={handleOpenHomeworkModal}
        />
        <GlobalNotificationCenterModal
          onNavigateTab={handleSafeSetActiveTab}
          onOpenHomework={handleOpenHomeworkModal}
          addToast={addToast}
        />
        <SectionErrorBoundary sectionName="TeacherWorkspace">
          <Suspense fallback={<AppShellSkeleton message="Đang tải Bàn Làm Việc Chuyên Biệt Giáo Viên..." />}>
            <TeacherPortalPage
              standaloneShell
              currentUser={currentUser}
              onOpenStudentPreview={() => setStudentPreviewMode(true)}
              onLogout={handleSafeLogout}
              onNavigateTab={handleSafeSetActiveTab}
              addToast={addToast}
            />
          </Suspense>
        </SectionErrorBoundary>
      </div>
    );
  }

  // 3C. DEDICATED STANDALONE PARENT FAMILY CONSOLE SHELL (100% Distinct from Student & Teacher!)
  if (isParent && !studentPreviewMode && !isChildLocked) {
    return (
      <div className="app-root-shell relative w-full min-h-screen min-h-[100dvh] font-sans overflow-x-clip">
        <KawaiiStaticBackdrop variant="studio" backdropId={liveSysCfg.kawaiiBackdropId} />
        <NewYear2027FestiveOverlay addToast={addToast} />
        {renderSessionGuardModal()}
        {renderChildLockOverlays()}
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
        <GlobalLiveNotificationBanner
          onNavigateTab={handleSafeSetActiveTab}
          onOpenHomework={handleOpenHomeworkModal}
        />
        <GlobalNotificationCenterModal
          onNavigateTab={handleSafeSetActiveTab}
          onOpenHomework={handleOpenHomeworkModal}
          addToast={addToast}
        />
        <SectionErrorBoundary sectionName="ParentWorkspace">
          <Suspense fallback={<AppShellSkeleton message="Đang tải Trung Tâm Phụ Huynh & Gia Đình..." />}>
            <ParentPortalPage
              standaloneShell
              currentUser={currentUser}
              onOpenStudentPreview={() => setStudentPreviewMode(true)}
              onLogout={handleSafeLogout}
              onNavigateTab={handleSafeSetActiveTab}
              addToast={addToast}
            />
          </Suspense>
        </SectionErrorBoundary>
        {subscriptionModalState.open && (
          <Suspense fallback={null}>
            <SubscriptionUpgradeModal
              isOpen={subscriptionModalState.open}
              onClose={() => setSubscriptionModalState((p) => ({ ...p, open: false }))}
              initialTier={subscriptionModalState.initialTier}
              initialStage={subscriptionModalState.initialStage}
              initialTab={subscriptionModalState.initialTab || 'plans'}
              reasonText={subscriptionModalState.reasonText}
              currentUser={currentUser}
              addToast={addToast}
            />
          </Suspense>
        )}
      </div>
    );
  }

  return (
    <div
      data-vsidebar-mode={isChildLocked ? 'hidden' : sidebarDesktopMode}
      className={`app-root-shell min-h-screen min-h-[100dvh] w-full bg-transparent text-slate-800 relative font-sans overflow-x-clip flex flex-col items-center justify-start ${isChildLocked
        ? 'pt-[calc(env(safe-area-inset-top,0px)+68px)] sm:pt-[calc(env(safe-area-inset-top,0px)+72px)] pb-[calc(env(safe-area-inset-bottom,0px)+28px)]'
        : 'pb-0'
        }`}
    >
      <KawaiiStaticBackdrop variant="studio" backdropId={activeKawaiiBackdropId} />
      <CuteCursorLayer
        adminConfig={liveSysCfg.cuteCursorConfig}
        role={currentUser?.role || 'student'}
        isAdminView={false}
      />
      {canAccessSystemOps && <AutoSleepStatusPill onOpenEcoModal={() => setEcoModalOpen(true)} />}
      <UpdateCountdownPill />
      {pulseState.justUpdated && (
        <div
          data-just-updated-chip="true"
          className="sys-just-updated-chip px-4 py-1.5 text-[11px] font-black text-pink-100 inline-flex items-center gap-1.5"
        >
          <span>✨</span>
          <span>Vừa cập nhật phiên bản mới mượt mà!</span>
        </div>
      )}
      {/* Parental Unlock Modal, Session Guard & Floating Status Badge */}
      {!isChildLocked && renderSessionGuardModal()}
      {renderChildLockOverlays()}

      {/* Admin Student Preview Mode Alert Banner (rendered below fixed header inside main flow) */}

      {/* Global Interactive 3D Tilt/Sparkle Engine (Respects User Visual Studio FX Mode!) */}
      <Global3DMotionEngine enabled={!isChildLocked && userVisualCfg?.fxMode !== 'calm' && liveSysCfg.motion3dMode !== 'eco'} />

      {/* Toast Notifications & Ultra-Detailed Live Web Notification Center */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      {!isChildLocked && (
        <>
          <GlobalLiveNotificationBanner
            onNavigateTab={handleSafeSetActiveTab}
            onOpenHomework={handleOpenHomeworkModal}
          />
          <GlobalNotificationCenterModal
            onNavigateTab={handleSafeSetActiveTab}
            onOpenHomework={handleOpenHomeworkModal}
            addToast={addToast}
          />
        </>
      )}

      {/* Global Real-Time Online Game Invite & Shared Choice Voting Overlay (Works on EVERY Tab!) */}
      {!isChildLocked && <GlobalCoPlayInviteOverlay onNavigateTab={handleSafeSetActiveTab} />}

      {/* Real-time Ultra Smart Error Alert Banner (Admin & Minh Anh only, hidden on other student/parent accounts) */}
      {!isChildLocked && canAccessSystemOps && (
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

      {/* Auto-Responsive Full-Viewport Application Shell (Pinned Fixed Sidebar + Fixed Header + Main Workspace) */}
      <div
        className={`app-workspace-layer relative z-10 w-full mx-auto flex items-start ${!isChildLocked && sidebarDesktopMode !== 'hidden'
          ? 'px-0 sm:px-3 lg:px-3 xl:px-4'
          : 'px-0 sm:px-3 lg:px-4 xl:px-5'
          }`}
      >
        {/* Collapsible Full-System Vertical Sidebar Menu (Desktop Fixed Pinned Rail + Mobile Slide-In Drawer) */}
        {!isChildLocked && (
          <SystemVerticalSidebar
            desktopMode={sidebarDesktopMode}
            onChangeDesktopMode={handleChangeSidebarDesktopMode}
            mobileOpen={mobileSidebarOpen}
            onCloseMobile={handleCloseMobileSidebar}
            activeTab={effectiveActiveTab}
            onSelectTab={handleSafeSetActiveTab}
            currentUser={currentUser}
            currentActor={currentActor}
            canUseDailyPlanner={canUseDailyPlanner}
            canAccessSystemOps={canAccessSystemOps}
            isAdminPreview={Boolean(isAdmin && studentPreviewMode)}
            onExitStudentPreview={handleExitStudentPreview}
            sessionLockEnabled={sessionLockEnabled}
            isFullscreen={isFullscreen}
            onToggleFullscreen={handleToggleFullscreen}
            onOpenCommandPalette={handleOpenCommandPaletteModal}
            onOpenLongman={handleOpenLongmanModal}
            onOpenUserProfile={handleOpenUserProfileModal}
            onOpenHomework={handleOpenHomeworkModal}
            onOpenDashboardModal={handleOpenDashboardModal}
            onOpenVault={handleOpenVaultModal}
            onOpenEcoSleep={handleOpenEcoSleepModal}
            onOpenSessionGuard={handleOpenSessionGuardSettings}
            onLogout={handleSafeLogout}
            addToast={addToast}
          />
        )}

        {/* Right Main Column (exact left offset matches fixed sidebar width so ZERO content slides behind it) */}
        <div className="app-main-col min-w-0 flex-1 flex flex-col items-stretch">
          {/* Pinned Fixed Floating Rounded Navigation Header (NEVER drifts when scrolling!) */}
          {!isChildLocked && (
            <div className="app-shell-header app-fixed-header w-auto px-3 sm:px-3 pt-[max(env(safe-area-inset-top,0px),6px)] sm:pt-[max(env(safe-area-inset-top,0px),8px)] pb-1.5 bg-transparent flex justify-center pointer-events-none">
              <div className="w-full pointer-events-auto">
                <SectionErrorBoundary sectionName="Header">
                  <Header
                    currentUser={currentUser}
                    currentActor={currentActor}
                    onSwitchActor={handleSafeSwitchActor}
                    onLogout={handleSafeLogout}
                    sessionLockEnabled={sessionLockEnabled}
                    onOpenSessionGuard={handleOpenSessionGuardSettings}
                    onOpenVault={handleOpenVaultModal}
                    onOpenEcoSleep={handleOpenEcoSleepModal}
                    onOpenCommandPalette={handleOpenCommandPaletteModal}
                    isFullscreen={isFullscreen}
                    onToggleFullscreen={handleToggleFullscreen}
                    activeTab={effectiveActiveTab}
                    setActiveTab={handleSafeSetActiveTab}
                    onOpenLongman={handleOpenLongmanModal}
                    onOpenUserProfile={handleOpenUserProfileModal}
                    onOpenCMS={handleOpenCmsModal}
                    onOpenHomework={handleOpenHomeworkModal}
                    canUseDailyPlanner={canUseDailyPlanner}
                    canAccessSystemOps={canAccessSystemOps}
                    sidebarDesktopMode={sidebarDesktopMode}
                    isMobileSidebarOpen={mobileSidebarOpen}
                    onToggleVerticalSidebar={handleToggleVerticalSidebar}
                    addToast={addToast}
                  />
                </SectionErrorBoundary>
              </div>
            </div>
          )}

          {/* Main Learning Dashboard Workspace (Clear top pad for fixed header + safe bottom dock clearance) */}
          <main
            className={`app-main-scroll-pad box-border w-full mx-auto flex flex-col items-stretch px-2.5 sm:px-2 lg:px-2 pb-[calc(env(safe-area-inset-bottom,0px)+84px)] md:pb-10 ${
              isChildLocked
                ? 'pt-2'
                : 'pt-[calc(env(safe-area-inset-top,0px)+62px)] sm:pt-[calc(env(safe-area-inset-top,0px)+72px)]'
            }`}
          >
            {/* Admin / Teacher / Parent Student-Preview Return Alert Banner */}
            {!isChildLocked && (isAdmin || isTeacher || isParent) && studentPreviewMode && (
              <div className="w-full mb-2.5 rounded-2xl bg-amber-500 text-slate-950 text-xs font-black py-1.5 px-3 sm:px-4 flex flex-wrap items-center justify-between gap-2 shadow-lg">
                <span>
                  👁️ Đang ở Chế Độ Xem Trước Giao Diện Học Sinh ({isAdmin ? 'Admin' : isTeacher ? 'Giáo Viên' : 'Phụ Huynh'})
                </span>
                <button
                  onClick={() => setStudentPreviewMode(false)}
                  className="px-3 py-1 rounded-lg bg-slate-950 text-amber-300 font-bold hover:bg-slate-900 cursor-pointer shrink-0"
                >
                  {isAdmin ? '⬅️ Quay Lại Admin' : isTeacher ? '⬅️ Về Bàn Làm Việc Giáo Viên' : '⬅️ Về Trung Tâm Phụ Huynh'}
                </button>
              </div>
            )}

            {/* Live Locked Global Advertisement & Broadcast Marquee (ZERO dismiss button — Admin only!) */}
            {!isChildLocked &&
              liveSysCfg.announcementEnabled &&
              String(liveSysCfg.announcementText || '').trim() && (
                <div className="w-full mb-2.5">
                  <SystemLiveAdBanner config={liveSysCfg} />
                </div>
              )}

            {/* Live Offline Status Pill when Internet Drops */}
            {isOffline && !offlineScreenOpen && (
              <div className="w-full mb-2.5 px-3.5 sm:px-4 py-2 rounded-2xl border border-amber-400/50 bg-amber-500/20 text-amber-100 text-xs font-black flex flex-wrap items-center justify-center gap-2.5 shadow-lg">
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
                onOpenPlanner={canUseDailyPlanner ? () => handleSafeSetActiveTab('daily_planner') : undefined}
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
            ) : effectiveActiveTab === 'daily_planner' && canUseDailyPlanner ? (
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
            ) : effectiveActiveTab === 'iphone_adblock' && canUseIphoneAdBlock ? (
              <div key={`iphone_adblock_${currentAccountId}`} className="w-full route-3d-enter">
                <SectionErrorBoundary sectionName="IphoneAdBlockShield" resetKey={effectiveActiveTab} onGoHome={() => handleSafeSetActiveTab('home')}>
                  <Suspense fallback={<DashboardTabSkeleton variant="planner" />}>
                    <IphoneAdBlockShieldPage
                      key={currentAccountId}
                      addToast={addToast}
                      onNavigateTab={handleSafeSetActiveTab}
                    />
                  </Suspense>
                </SectionErrorBoundary>
              </div>
            ) : effectiveActiveTab === 'iphone_gps' && canUseIphoneAdBlock ? (
              <div key={`iphone_gps_${currentAccountId}`} className="w-full route-3d-enter">
                <SectionErrorBoundary sectionName="IphoneFakeGps" resetKey={effectiveActiveTab} onGoHome={() => handleSafeSetActiveTab('home')}>
                  <Suspense fallback={<DashboardTabSkeleton variant="planner" />}>
                    <IphoneFakeGpsPage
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
                  <Suspense fallback={<DashboardTabSkeleton />}>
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
                      extraModalReq={extraModalReq}
                      onClearModalTriggers={clearDashboardModalTriggers}
                      currentActorProps={currentActor}
                      currentUserProps={currentUser}
                      canUseDailyPlanner={canUseDailyPlanner}
                      onSwitchActorProps={handleSafeSwitchActor}
                      onLogoutProps={handleSafeLogout}
                    />
                  </Suspense>
                </SectionErrorBoundary>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Non-Study Chrome, Floating Docks & Modals — 100% Hidden During Child Lock Focus Mode */}
      {!isChildLocked && (
        <>
          <MobileBottomBar
            activeTab={effectiveActiveTab}
            setActiveTab={handleSafeSetActiveTab}
            canUseDailyPlanner={canUseDailyPlanner}
          />

          <SectionErrorBoundary sectionName="BackgroundMusic" silentFallback>
            <Suspense fallback={null}>
              <BackgroundMusicPlayer
                currentActor={currentActor}
                addToast={addToast}
              />
            </Suspense>
          </SectionErrorBoundary>

          <SectionErrorBoundary sectionName="UtilityModals" silentFallback>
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
                  canUseDailyPlanner={canUseDailyPlanner}
                  canAccessSystemOps={canAccessSystemOps}
                />
              )}
              {canAccessSystemOps && vaultModalOpen && (
                <UserVaultStatusModal
                  isOpen={vaultModalOpen}
                  onClose={() => setVaultModalOpen(false)}
                  onNavigateTab={handleSafeSetActiveTab}
                  addToast={addToast}
                />
              )}
              {canAccessSystemOps && cursorPickerOpen && (
                <CuteCursorPickerModal
                  isOpen={cursorPickerOpen}
                  onClose={() => setCursorPickerOpen(false)}
                  adminConfig={liveSysCfg.cuteCursorConfig}
                  role={currentUser?.role || 'student'}
                  addToast={addToast}
                />
              )}
              {globalMistakeNotebook.open && (
                <MistakeNotebookProModal
                  isOpen={globalMistakeNotebook.open}
                  initialTab={globalMistakeNotebook.tab}
                  initialSource={globalMistakeNotebook.source}
                  onClose={() => setGlobalMistakeNotebook((prev) => ({ ...prev, open: false }))}
                />
              )}
              {canAccessSystemOps && ecoModalOpen && (
                <EcoSleepControlModal
                  isOpen={ecoModalOpen}
                  onClose={() => setEcoModalOpen(false)}
                  addToast={addToast}
                />
              )}
              {canAccessSystemOps && mascot50Open && (
                <Mascot50GalleryModal
                  isOpen={mascot50Open}
                  onClose={() => setMascot50Open(false)}
                  addToast={addToast}
                />
              )}
              {dailyHomeworkOpen && (
                <DailyHomeworkStudioModal
                  isOpen={dailyHomeworkOpen}
                  onClose={() => setDailyHomeworkOpen(false)}
                  addToast={addToast}
                />
              )}
            </Suspense>
          </SectionErrorBoundary>

          {isAiCopilotAllowed && (
            <SectionErrorBoundary sectionName="AiCopilot" silentFallback>
              <Suspense fallback={null}>
                <GlobalAiCopilotWidget
                  activeTab={effectiveActiveTab}
                  currentUser={currentUser}
                  canUseDailyPlanner={canUseDailyPlanner}
                  onNavigateTab={handleSafeSetActiveTab}
                  addToast={addToast}
                />
              </Suspense>
            </SectionErrorBoundary>
          )}

          {canUseDailyPlanner && (
            <SectionErrorBoundary sectionName="DailyAlarm" silentFallback>
              <Suspense fallback={null}>
                <DailyAlarmOverlay
                  onNavigateTab={handleSafeSetActiveTab}
                  addToast={addToast}
                />
              </Suspense>
            </SectionErrorBoundary>
          )}
        </>
      )}

      {subscriptionModalState.open && (
        <SectionErrorBoundary sectionName="SubscriptionUpgrade" silentFallback>
          <Suspense fallback={null}>
            <SubscriptionUpgradeModal
              isOpen={subscriptionModalState.open}
              initialTier={subscriptionModalState.initialTier}
              initialStage={subscriptionModalState.initialStage}
              initialTab={subscriptionModalState.initialTab || 'plans'}
              reasonText={subscriptionModalState.reasonText}
              currentUser={currentUser}
              onClose={() => setSubscriptionModalState((prev) => ({ ...prev, open: false }))}
              addToast={addToast}
            />
          </Suspense>
        </SectionErrorBoundary>
      )}

      {communityChatState.open && isAuthenticated && (
        <SectionErrorBoundary sectionName="CommunityChat" silentFallback>
          <Suspense fallback={null}>
            <CommunityChatModal
              isOpen={communityChatState.open}
              initialChannel={communityChatState.channel}
              initialRoomInvite={communityChatState.roomInviteCode}
              currentUser={currentUser}
              onClose={() => setCommunityChatState((prev) => ({ ...prev, open: false, roomInviteCode: '' }))}
              onJoinGameRoom={(roomCode) => {
                setActiveTab('co_study');
                scrollToTop(true);
                setTimeout(() => {
                  window.dispatchEvent(new CustomEvent('kids-join-costudy-room', { detail: { roomCode } }));
                }, 120);
              }}
              addToast={addToast}
            />
          </Suspense>
        </SectionErrorBoundary>
      )}

      {studyClockMounted && (
        <SectionErrorBoundary sectionName="StudyClock3D" silentFallback>
          <Suspense fallback={null}>
            <StudyClock3DStudio
              isOpen={studyClockOpen}
              onOpen={() => setStudyClockOpen(true)}
              onClose={() => setStudyClockOpen(false)}
              addToast={addToast}
            />
          </Suspense>
        </SectionErrorBoundary>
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
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  sanitizeCorruptedLocalState();
                  this.setState({ hasError: false, errorMsg: '' });
                }}
                className="w-full px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs cursor-pointer"
              >
                🛡️ Tự Sửa &amp; Phục Hồi Ngay
              </button>
              <button
                type="button"
                onClick={() => {
                  sanitizeCorruptedLocalState();
                  window.location.hash = '#/trung-tam-hoc-tap';
                  window.location.reload();
                }}
                className="w-full px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs cursor-pointer"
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
    applyNewYearThemeToDocument();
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
          <ZoomClassroomProvider
            addToast={addToast}
            onNavigateTab={handleCoStudyNavigate}
          >
            <NewYear2027FestiveOverlay addToast={addToast} />
            <Suspense fallback={<AppShellSkeleton />}>
              <MainAppContent
                toasts={toasts}
                addToast={addToast}
                dismissToast={dismissToast}
                activeSystemError={activeSystemError}
                setActiveSystemError={setActiveSystemError}
              />
            </Suspense>
            <LazyZoomClassroomHost addToast={addToast} />
            <Suspense fallback={null}>
              <QuickNoteAppShortcutDrawer
                canUseDailyPlanner={(() => {
                  try {
                    const raw = localStorage.getItem('v5_user_info');
                    return raw ? isMinhAnhPlannerAccount(JSON.parse(raw)) : false;
                  } catch {
                    return false;
                  }
                })()}
                addToast={addToast}
              />
            </Suspense>
            <VietnameseTtsStatusPill />
          </ZoomClassroomProvider>
        </CoStudyRoomProvider>
      </ChildLockProvider>
    </GlobalRenderBoundary>
  );
}
