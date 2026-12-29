import { useState, useEffect, useMemo, useCallback, useRef, lazy, Suspense } from 'react';
import {
  Database,
  Users,
  Map,
  FileText,
  Plus,
  Edit,
  Trash2,
  Search,
  ShieldCheck,
  ShieldAlert,
  Trash,
  RefreshCw,
  LogOut,
  Eye,
  Sparkles,
  Activity,
  Bot,
  AlertTriangle,
  Lock,
  Unlock,
  Download,
  Upload,
  Video,
  Radio,
  Megaphone,
  HardDrive,
  Wifi,
  Server,
  KeyRound,
  Power,
  RotateCcw,
  Smartphone,
  Gamepad2,
  Palette,
  Zap
} from 'lucide-react';
import { openGlobalZoomClassroom } from '../services/zoomClassroomService.js';
import { COURSE_LEVELS_LIGHT as COURSE_LEVELS } from '../constants/courseMetadataLight.js';
import {
  loadSqliteVocabBundle,
  loadSqliteVideoLessons,
  loadSqliteChineseDictionary
} from '../services/sqliteDataClient.js';
import { ConfirmActionModal } from './ConfirmActionModal.jsx';
import { adminApi } from '../services/adminApi.js';
import { getStoredAuthToken } from '../services/apiClient.js';
import {
  AdminSessionsAndLogsPanel,
  AdminUserInspectorModal,
  AdminOneTimeCredentialModal,
  AdminBulkCreateUsersModal,
  downloadTextFile,
  toCsvString
} from './AdminSecurityAndVaultPanels.jsx';
import {
  applyVocabOverrides,
  applyChineseOverrides,
  applyVideoOverrides,
  applyAuthoritativeAdminSnapshot
} from '../services/liveSystemConfig.js';
import VocabSmartIcon from './VocabSmartIcon.jsx';
import CopyVocabButton from './CopyVocabButton.jsx';
import { AdminEntityModals } from './AdminEntityModals.jsx';
import AdminArenaControlPanel from './AdminArenaControlPanel.jsx';
import FoldableSection from './FoldableSection.jsx';
import AdminBackdropStudioPanel from './AdminBackdropStudioPanel.jsx';
import AdminSuperFirewallPanel from './AdminSuperFirewallPanel.jsx';
import AdminSqliteDataLakePanel from './AdminSqliteDataLakePanel.jsx';
import AdminStageAutomationPanel from './AdminStageAutomationPanel.jsx';
import {
  LEARNER_STAGES_CATALOG,
  getStageMeta,
  sanitizeLearnerStage
} from '../services/learnerStageEngine.js';
import { ThemeMascotArt } from './ThemeMascotArt.jsx';
import {
  BANNER_FONT_PRESETS,
  DEFAULT_SYSTEM_FONT_PRESET,
  SYSTEM_FONT_PRESETS,
  applyTypographyPresetToDocument
} from '../services/typographyThemeService.js';
import { ThemeModeToggle } from './ThemeModeToggle.jsx';
import {
  DEFAULT_BORDER_ANIM_CONFIG,
  sanitizeBorderAnimConfig,
  applyBorderAnimConfigToDocument
} from '../services/themeBorderEngine.js';
import {
  DEFAULT_CLOUD_GLASS_CONFIG,
  sanitizeCloudGlassConfig,
  applyCloudGlassConfigToDocument
} from '../services/cloudGlassStudioService.js';
import { applyVisualStudioToDocument } from '../services/visualEffectsStudioService.js';
import AdminCommunityChatPanel from './AdminCommunityChatPanel.jsx';
import AdminSystemOptimizerPanel from './AdminSystemOptimizerPanel.jsx';
import AdminScenariosManagerPanel from './AdminScenariosManagerPanel.jsx';
import AdminUpdateWaitPanel from './AdminUpdateWaitPanel.jsx';
import SuperAdminCommandPanel from './SuperAdminCommandPanel.jsx';
import SystemGrowthChartsPanel from './SystemGrowthChartsPanel.jsx';
const AdminEmbeddedTeacherPortal = lazy(() => import('./TeacherPortalPage.jsx'));
const AdminEmbeddedParentPortal = lazy(() => import('./ParentPortalPage.jsx'));
import { SystemLiveAdBanner } from './SystemLiveAdBanner.jsx';
import { EXCLUSIVE_BROADCAST_ICONS, ExclusiveBroadcastIcon } from './ExclusiveBroadcastIcons.jsx';
import { DEFAULT_UPDATE_WAIT_CONFIG, sanitizeUpdateWaitConfig } from '../constants/updateWaitCatalog.js';
import {
  ANTI_LAG_PRESETS,
  runLocalAntiLagCleanup
} from '../services/systemAntiLagOptimizer.js';
import { getDevicePerfSnapshot } from '../services/devicePerformanceEngine.js';
import { getLifecycleSnapshot } from '../services/resourceLifecycleManager.js';
import { DEFAULT_KAWAII_BACKDROP_ID, resolveKawaiiBackdrop } from '../constants/kawaiiBackdropsCatalog.js';
import {
  DEFAULT_LAYOUT_MOTIF_ID,
  resolveLayoutMotif,
  applyLayoutMotifToDocument
} from '../constants/layoutMotifsCatalog.js';
import {
  DEFAULT_CUTE_CURSOR_CONFIG,
  sanitizeCuteCursorConfig
} from '../constants/cuteCursorsCatalog.js';

function extractYouTubeId(input) {
  if (!input) return '';
  const trimmed = String(input).trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  const match = trimmed.match(/(?:v=|\/embed\/|youtu\.be\/|\/shorts\/)([a-zA-Z0-9_-]{11})/);
  return match ? match[1] : trimmed;
}

const NAV_GROUPS = [
  {
    groupIcon: '👑',
    groupTitle: '1. SIÊU ADMIN & LIVE (7)',
    items: [
      { key: 'super_command', label: '👑 Siêu Admin · Gói · 24h', icon: ShieldCheck },
      { key: 'stage_automation', label: '🎓 4 Cấp Độ & Auto Hệ Thống', icon: ShieldCheck },
      { key: 'sqlite_datalake', label: '🗄️ MySQLite & Chống Quá Tải', icon: Database },
      { key: 'overview', label: 'Tổng Quan & Health', icon: Activity },
      { key: 'switchboard', label: 'Phân Hệ & Thông Báo', icon: Radio },
      { key: 'community_chat', label: 'Chat Chung & Logic', icon: Megaphone },
      { key: 'errors', label: 'Trung Tâm Lỗi Live', icon: AlertTriangle }
    ]
  },
  {
    groupIcon: '👥',
    groupTitle: '2. SIÊU QUẢN LÝ VAI TRÒ & GAME (6)',
    items: [
      { key: 'users', label: 'Tài Khoản & Gán 3 Con PH', icon: Users },
      { key: 'teacher_supervise', label: '👩‍🏫 Cổng GV & Kho 2.000', icon: FileText },
      { key: 'parent_supervise', label: '👨‍👩‍👧 Cổng PH & Biểu Đồ', icon: ShieldCheck },
      { key: 'super_firewall', label: '🛡️ Siêu Tường Lửa & CAPTCHA', icon: ShieldAlert },
      { key: 'sessions_security', label: 'Thiết Bị & Bảo Mật', icon: Smartphone },
      { key: 'arena_control', label: 'Game 2–6 Ng & 300 Ải', icon: Gamepad2 },
      { key: 'level_controls', label: 'Khóa Cấp Độ L1–L6', icon: ShieldCheck }
    ]
  },
  {
    groupIcon: '📚',
    groupTitle: '3. KHO NỘI DUNG SỐNG (4)',
    items: [
      { key: 'vocab_en', label: 'Từ Vựng Anh 3D', icon: Database },
      { key: 'vocab_zh', label: 'Từ Điển Trung HSK', icon: Sparkles },
      { key: 'videos', label: 'Học Viện Video HD', icon: Video },
      { key: 'curriculum', label: 'Giáo Trình & Độ Tuổi', icon: Map }
    ]
  },
  {
    groupIcon: '🎨',
    groupTitle: '4. DI SẢN, GIỌNG ĐỌC, AI & OPS (5)',
    items: [
      { key: 'backdrops', label: '50 Linh Vật, Nền & Con Trỏ', icon: Palette },
      { key: 'voice_diagnostics', label: '🎙️ Siêu Kiểm Định Giọng Đọc', icon: Radio },
      { key: 'homework', label: 'Bài Tập & Chấm Điểm', icon: FileText },
      { key: 'ai_tech', label: 'AI Gia Sư & Cấu Hình', icon: Bot },
      { key: 'ops_backup', label: 'Flags, Nhật Ký & Backup', icon: HardDrive }
    ]
  }
];

const LEVEL_CARDS_META = [
  { id: 'L1', title: 'L1 • Khởi Động', age: '3–6 tuổi', words: 150, icon: '🐣', border: 'border-pink-500/45 bg-pink-950/15' },
  { id: 'L2', title: 'L2 • Cơ Bản', age: '5–7 tuổi', words: 150, icon: '🦁', border: 'border-amber-500/45 bg-amber-950/15' },
  { id: 'L3', title: 'L3 • Mở Rộng', age: '7–9 tuổi', words: 150, icon: '🚀', border: 'border-emerald-500/45 bg-emerald-950/15' },
  { id: 'L4', title: 'L4 • Nâng Cao', age: '8–10 tuổi', words: 150, icon: '👑', border: 'border-cyan-500/45 bg-cyan-950/15' },
  { id: 'L5', title: 'L5 • Tiên Phong', age: '10–12 tuổi', words: 150, icon: '🌟', border: 'border-purple-500/45 bg-purple-950/15' },
  { id: 'L6', title: 'L6 • Quốc Tế', age: '12+ tuổi', words: 150, icon: '🌎', border: 'border-fuchsia-500/45 bg-fuchsia-950/15' }
];

export default function AdminDashboardView({
  currentUser,
  onLogout,
  addToast,
  onOpenStudentPreview,
  onRefreshLiveConfig,
  previewBackdropId = '',
  onPreviewBackdrop,
  previewMotifId = '',
  onPreviewMotif,
  previewBorderCfg = null,
  onPreviewBorderCfg,
  previewCursorId = '',
  onPreviewCursor
}) {
  const [activeTab, setActiveTab] = useState('super_command');
  const [sidebarSearch, setSidebarSearch] = useState('');
  const [voiceDiagSnap, setVoiceDiagSnap] = useState(null);
  const [testingVoiceLang, setTestingVoiceLang] = useState('');
  const [lastLiveActionMsg, setLastLiveActionMsg] = useState('');
  const [curriculumSubTab, setCurriculumSubTab] = useState('lessons'); // 'lessons' | 'age'
  const [opsSubTab, setOpsSubTab] = useState('flags'); // 'flags' | 'releases' | 'audit' | 'trash_backup'

  // Live Production State
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [needsReAuth, setNeedsReAuth] = useState(false);
  const [reAuthEmail, setReAuthEmail] = useState('');
  const [reAuthPassword, setReAuthPassword] = useState('');
  const [reAuthError, setReAuthError] = useState('');
  const [securitySummary, setSecuritySummary] = useState({});
  const [arenaConfig, setArenaConfig] = useState(null);
  const [inspectingUserId, setInspectingUserId] = useState(null);
  const [credentialSlip, setCredentialSlip] = useState({ title: '', items: [] });
  const [bulkCreateOpen, setBulkCreateOpen] = useState(false);
  const [userStatusFilter, setUserStatusFilter] = useState('all');
  const [userStageFilter, setUserStageFilter] = useState('all');
  const [confirmState, setConfirmState] = useState({ isOpen: false, title: '', description: '', tone: 'danger', onConfirm: null });
  const [liveMeta, setLiveMeta] = useState({
    revision: 0,
    edgeLatencyMs: 0,
    lastSync: '',
    storageEngine: 'Cloudflare SQLite Durable Object',
    workersAiConfigured: true
  });

  // Authoritative Server Tables
  const [sysConfig, setSysConfig] = useState({
    appName: 'KIDS ACADEMY PRO',
    heroBadge: 'Học Viện Song Ngữ • 3D Flagship Studio',
    versionLabel: '',
    announcementEnabled: false,
    announcementText: '',
    announcementType: 'promo',
    announcementIcon: 'celestial_megaphone',
    announcementBadge: 'ĐỘC QUYỀN • LIVE',
    announcementSpeed: 'normal',
    announcementFont: 'vietnam_modern',
    systemFontPreset: DEFAULT_SYSTEM_FONT_PRESET,
    announcementMarquee: true,
    announcementBlink: 'vivid',
    announcementLockedNoDismiss: true,
    announcementLinkChat: true,
    announcementChatChannel: 'general',
    announcementSyncChatPin: true,
    announcementIncludeUpdates: true,
    maintenanceMode: false,
    maintenanceMessage: 'Hệ thống đang bảo trì nâng cấp dữ liệu song ngữ. Vui lòng quay lại sau ít phút!',
    motion3dMode: 'ultra',
    kawaiiBackdropId: DEFAULT_KAWAII_BACKDROP_ID,
    layoutMotifId: DEFAULT_LAYOUT_MOTIF_ID,
    borderAnimConfig: DEFAULT_BORDER_ANIM_CONFIG,
    cuteCursorConfig: DEFAULT_CUTE_CURSOR_CONFIG,
    updateWaitConfig: DEFAULT_UPDATE_WAIT_CONFIG,
    communityChatEnabled: true,
    communityChatSlowModeSec: 2,
    communityChatAnnouncement: '',
    musicVolume: 0.45,
    soundEffectsEnabled: true,
    autoSpeakOnCard: true,
    speechRateEn: 0.92,
    speechRateZh: 0.88,
    maxDailyWords: 15,
    defaultChildLockPin: '',
    defaultMaxDevices: 5,
    sessionTtlDays: 14,
    maxFailedLoginAttempts: 7,
    lockoutMinutes: 15,
    minPasswordLength: 6,
    requirePasswordChangeFirstLogin: true,
    strictFailClosedAuth: true,
    sessionLockDefault: true,
    overrideAutoProgression: false,
    aiEnabled: true,
    aiPrimaryModel: '@cf/qwen/qwen3-30b-a3b-fp8',
    aiTemperature: 0.45,
    aiMaxTokens: 950,
    aiCustomSystemPrompt: ''
  });
  const [modulesList, setModulesList] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [roleLinksList, setRoleLinksList] = useState([]);
  const [quickParentLinkForm, setQuickParentLinkForm] = useState({ parentId: '', studentId: '', relationLabel: 'Con yêu' });
  const [savingParentLink, setSavingParentLink] = useState(false);
  const [globalLevelLocks, setGlobalLevelLocks] = useState({ L1: true, L2: false, L3: false, L4: false, L5: false, L6: false });
  const [vocabOverrides, setVocabOverrides] = useState([]);
  const [chineseOverrides, setChineseOverrides] = useState([]);
  const [videoOverrides, setVideoOverrides] = useState([]);
  const [lessonsList, setLessonsList] = useState([]);
  const [homeworkList, setHomeworkList] = useState([]);
  const [ageGroupEngine, setAgeGroupEngine] = useState([]);
  const [featureFlags, setFeatureFlags] = useState([]);
  const [agentsList, setAgentsList] = useState([]);
  const [releasesList, setReleasesList] = useState([]);
  const [trashList, setTrashList] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [errorGroups, setErrorGroups] = useState([]);
  const [showKpiOnSubtabs, setShowKpiOnSubtabs] = useState(false);

  // Lazy-loaded Chinese base DB (only loaded when visiting vocab_zh tab)
  const [zhBaseDb, setZhBaseDb] = useState([]);
  const [zhDbLoading, setZhDbLoading] = useState(false);

  // Filters & Search
  const [vocabSearch, setVocabSearch] = useState('');
  const [vocabLevelFilter, setVocabLevelFilter] = useState('ALL');
  const [vocabOnlyLive, setVocabOnlyLive] = useState(false);
  const [vocabPage, setVocabPage] = useState(1);

  const [zhSearch, setZhSearch] = useState('');
  const [zhHskFilter, setZhHskFilter] = useState('ALL');
  const [zhOnlyLive, setZhOnlyLive] = useState(false);
  const [zhPage, setZhPage] = useState(1);

  const [videoLangFilter, setVideoLangFilter] = useState('all');
  const [videoVisibleCount, setVideoVisibleCount] = useState(24);
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('all');
  const [homeworkFilter, setHomeworkFilter] = useState('all');
  const [errorFilter, setErrorFilter] = useState('all');
  const [auditSearch, setAuditSearch] = useState('');
  const [selectedLearnerId, setSelectedLearnerId] = useState('global');
  const [probeResult, setProbeResult] = useState(null);
  const [aiTestReply, setAiTestReply] = useState('');
  const [antiLagMode, setAntiLagMode] = useState('ultra_smooth');
  const [antiLagOptions, setAntiLagOptions] = useState({
    pruneSessions: true,
    pruneLogs: true,
    pruneChat: true
  });
  const [isOptimizingSystem, setIsOptimizingSystem] = useState(false);
  const [antiLagReport, setAntiLagReport] = useState(null);
  const [localPerfTelemetry, setLocalPerfTelemetry] = useState(() => {
    const perf = getDevicePerfSnapshot();
    const life = getLifecycleSnapshot();
    return {
      perfTier: perf.effectiveTier,
      liveFps: perf.liveFps,
      estSavedMB: life.estSavedMB,
      heapUsedMB: life.heapUsedMB,
      heapLimitMB: life.heapLimitMB,
      domNodes: typeof document !== 'undefined' ? document.getElementsByTagName('*').length : 0
    };
  });

  // Modal State & Form Buffers
  const [modalType, setModalType] = useState(null);
  const [editingItem, setEditingItem] = useState(null);
  const [formVocab, setFormVocab] = useState({ word: '', ipa: '', vietnamesePhonetic: '', meaning: '', level: 'L1', category: 'Custom', ageGroup: '3-6', image: '🌟', example: '', exampleVi: '', difficulty: 'Medium' });
  const [formChinese, setFormChinese] = useState({ hanzi: '', traditional: '', pinyin: '', hanViet: '', meaning: '', hsk: 1, category: 'HSK Live', strokes: 6, exampleZh: '', examplePinyin: '', exampleVi: '' });
  const [formVideo, setFormVideo] = useState({ title: '', youtubeId: '', lang: 'en', category: 'Bài Giảng Admin', level: 'Cơ bản', duration: '10:00', channel: 'Kids Academy Official', summary: '' });
  const [formUser, setFormUser] = useState({ username: '', displayName: '', email: '', password: '', role: 'student', age: 6, ageGroup: '3-6', className: '', stars: 0, level: 'L1', streak: 0, parentPhone: '', pinCode: '', status: 'active', maxDevices: 5, mustChangePassword: true, notes: '', expiresAt: '' });
  const [formLesson, setFormLesson] = useState({ unitId: 'U01', level: 'L1', title: '', ageGroup: '3-6', wordCount: 12, passingScore: 80, status: 'PUBLISHED', version: 'v1.0', description: '' });
  const [formHomework, setFormHomework] = useState({ studentName: '', level: 'L1', assignment: '', score: 95, feedback: '', status: 'graded' });
  const [formAgeGroup, setFormAgeGroup] = useState({ code: '', label: '', icon: '🌟', focus: '', wordTarget: 250 });
  const [formFlag, setFormFlag] = useState({ key: '', name: '', description: '', rollout: 100, enabled: true });
  const [formAgent, setFormAgent] = useState({ name: '', role: '', gender: 'Female', speed: 0.9, pitch: 1.0, systemPrompt: '', status: 'active' });
  const [formRelease, setFormRelease] = useState({ version: '', change_set: '', approved_by: currentUser?.displayName || 'Quản Trị Viên', status: 'ACTIVE' });

  const fileInputRef = useRef(null);

  const loadFullSync = useCallback(async (silent = false) => {
    if (!silent) setIsLoading(true);
    try {
      const started = performance.now();
      const data = await adminApi.getFullSync();
      const rtt = Math.round(performance.now() - started);
      setNeedsReAuth(false);
      setReAuthError('');
      if (data.systemConfig) setSysConfig((prev) => ({ ...prev, ...data.systemConfig }));
      if (data.globalLevelLocks) setGlobalLevelLocks(data.globalLevelLocks);
      if (data.arenaConfig) setArenaConfig(data.arenaConfig);
      setModulesList(data.modules || []);
      setUsersList(data.users || []);
      setVocabOverrides(data.vocabOverrides || []);
      setChineseOverrides(data.chineseOverrides || []);
      setVideoOverrides(data.videoOverrides || []);
      setLessonsList(data.lessons || []);
      setHomeworkList(data.homework || []);
      setAgeGroupEngine(data.ageGroups || []);
      setFeatureFlags(data.featureFlags || []);
      setAgentsList(data.agents || []);
      setReleasesList(data.releases || []);
      setTrashList(data.trash || []);
      setAuditLogs(data.auditLogs || []);
      setErrorGroups(data.errors || []);
      if (data.securitySummary) setSecuritySummary(data.securitySummary);
      applyAuthoritativeAdminSnapshot(data);
      setLiveMeta({
        revision: data.revision || 1,
        edgeLatencyMs: data.edgeLatencyMs ?? rtt,
        rttMs: rtt,
        lastSync: new Date().toLocaleTimeString(),
        storageEngine: data.storageEngine || 'Cloudflare SQLite Durable Object',
        workersAiConfigured: Boolean(data.workersAiConfigured)
      });
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        setNeedsReAuth(true);
        setReAuthError(err.message);
      } else if (!silent) {
        addToast?.(`⚠️ Không thể đồng bộ máy chủ Admin: ${err.message}`, 'warning');
      }
    } finally {
      setIsLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadFullSync(false);
  }, [loadFullSync]);

  // Lazy-load 1,500+ English, 2,310+ Chinese & 100 Video catalogs from MySQLite Edge ONLY when Admin opens those tabs!
  const [enBaseDb, setEnBaseDb] = useState([]);
  const [enDbLoading, setEnDbLoading] = useState(false);
  const [vidBaseDb, setVidBaseDb] = useState([]);
  const [vidDbLoading, setVidDbLoading] = useState(false);

  useEffect(() => {
    if (activeTab === 'vocab_en' && enBaseDb.length === 0 && !enDbLoading) {
      setEnDbLoading(true);
      loadSqliteVocabBundle()
        .then((res) => setEnBaseDb(res?.vocabDatabase || []))
        .catch(() => {})
        .finally(() => setEnDbLoading(false));
    }
  }, [activeTab, enBaseDb.length, enDbLoading]);

  useEffect(() => {
    if (activeTab === 'videos' && vidBaseDb.length === 0 && !vidDbLoading) {
      setVidDbLoading(true);
      loadSqliteVideoLessons()
        .then((res) => setVidBaseDb(res?.items || []))
        .catch(() => {})
        .finally(() => setVidDbLoading(false));
    }
  }, [activeTab, vidBaseDb.length, vidDbLoading]);

  useEffect(() => {
    if (activeTab === 'vocab_zh' && zhBaseDb.length === 0 && !zhDbLoading) {
      setZhDbLoading(true);
      loadSqliteChineseDictionary()
        .then((res) => setZhBaseDb(res?.items || []))
        .catch(() => {})
        .finally(() => setZhDbLoading(false));
    }
  }, [activeTab, zhBaseDb.length, zhDbLoading]);

  const handleReAuthSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setReAuthError('');
    try {
      await adminApi.loginAdmin(reAuthEmail, reAuthPassword);
      addToast?.('🔑 Xác thực Super Admin Production thành công!', 'success');
      await loadFullSync(false);
      onRefreshLiveConfig?.();
    } catch (err) {
      setReAuthError(err.message || 'Đăng nhập thất bại');
    } finally {
      setIsSaving(false);
    }
  };

  // Generic Live Mutation Wrapper — commits immediately to Cloudflare SQLite, pushes authoritative state in 0ms & busts edge cache
  const runLiveMutation = async (fn, successMsg) => {
    setIsSaving(true);
    try {
      const result = await fn();
      const nextRev = Number(result?.revision) || 0;
      await loadFullSync(true);
      onRefreshLiveConfig?.(nextRev);
      if (successMsg) {
        addToast?.(successMsg, 'success');
        setLastLiveActionMsg(`${successMsg} (${new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })})`);
      }
      setModalType(null);
      setEditingItem(null);
      return result;
    } catch (err) {
      if (err.status === 401 || err.status === 403) setNeedsReAuth(true);
      const errText = err?.message || 'Thao tác máy chủ thất bại';
      addToast?.(`❌ ${errText}`, 'error');
      setLastLiveActionMsg(`❌ ${errText}`);
      return null;
    } finally {
      setIsSaving(false);
    }
  };

  // Merged live datasets (hydrated on-demand from MySQLite Edge!)
  const mergedEnVocab = useMemo(
    () => applyVocabOverrides(enBaseDb, { vocabOverrides }),
    [enBaseDb, vocabOverrides]
  );
  const mergedZhVocab = useMemo(
    () => applyChineseOverrides(zhBaseDb, { chineseOverrides }),
    [zhBaseDb, chineseOverrides]
  );
  const mergedVideos = useMemo(
    () => applyVideoOverrides(vidBaseDb, { videoOverrides }),
    [vidBaseDb, videoOverrides]
  );

  // Active level locks for selected target (global or specific learner)
  const activeLevelLocks = useMemo(() => {
    if (selectedLearnerId === 'global') return globalLevelLocks;
    const found = usersList.find((u) => u.id === selectedLearnerId);
    return found?.unlockedLevels || globalLevelLocks;
  }, [selectedLearnerId, globalLevelLocks, usersList]);

  // Filtered lists
  const filteredEnVocab = useMemo(() => {
    const q = vocabSearch.trim().toLowerCase();
    return mergedEnVocab.filter((item) => {
      if (vocabOnlyLive && !item.isLiveAdded && !item.isLiveEdited && !item.isCustom) return false;
      if (vocabLevelFilter !== 'ALL' && item.level !== vocabLevelFilter) return false;
      if (!q) return true;
      return (
        String(item.word || '').toLowerCase().includes(q) ||
        String(item.meaning || '').toLowerCase().includes(q) ||
        String(item.ipa || '').toLowerCase().includes(q)
      );
    });
  }, [mergedEnVocab, vocabSearch, vocabLevelFilter, vocabOnlyLive]);

  const filteredZhVocab = useMemo(() => {
    const q = zhSearch.trim().toLowerCase();
    return mergedZhVocab.filter((item) => {
      if (zhOnlyLive && !item.isLiveAdded && !item.isLiveEdited && !item.isCustom) return false;
      if (zhHskFilter !== 'ALL' && Number(item.hsk) !== Number(zhHskFilter)) return false;
      if (!q) return true;
      return (
        String(item.hanzi || '').includes(q) ||
        String(item.pinyin || '').toLowerCase().includes(q) ||
        String(item.hanViet || '').toLowerCase().includes(q) ||
        String(item.meaning || '').toLowerCase().includes(q)
      );
    });
  }, [mergedZhVocab, zhSearch, zhHskFilter, zhOnlyLive]);

  const filteredVideos = useMemo(() => {
    if (videoLangFilter === 'all') return mergedVideos;
    return mergedVideos.filter((v) => v.lang === videoLangFilter);
  }, [mergedVideos, videoLangFilter]);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return usersList.filter((u) => {
      if (userRoleFilter !== 'all' && u.role !== userRoleFilter) return false;
      if (userStageFilter !== 'all') {
        const st = sanitizeLearnerStage(u.learnerStage, u.age, u.ageGroup);
        if (st !== userStageFilter) return false;
      }
      if (userStatusFilter === 'active' && (u.status !== 'active' || u.isLocked)) return false;
      if (userStatusFilter === 'suspended' && u.status !== 'suspended') return false;
      if (userStatusFilter === 'locked' && !u.isLocked) return false;
      if (userStatusFilter === 'must_change' && !u.mustChangePassword) return false;
      if (!q) return true;
      return (
        String(u.displayName || '').toLowerCase().includes(q) ||
        String(u.username || '').toLowerCase().includes(q) ||
        String(u.email || '').toLowerCase().includes(q) ||
        String(u.className || '').toLowerCase().includes(q)
      );
    });
  }, [usersList, userSearch, userRoleFilter, userStatusFilter, userStageFilter]);

  const filteredHomework = useMemo(() => {
    if (homeworkFilter === 'all') return homeworkList;
    return homeworkList.filter((h) => h.status === homeworkFilter);
  }, [homeworkList, homeworkFilter]);

  useEffect(() => {
    if (activeTab !== 'users') return;
    let alive = true;
    adminApi
      .listRoleStudentLinks()
      .then((r) => {
        if (alive && Array.isArray(r?.links)) setRoleLinksList(r.links);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [activeTab]);

  const filteredErrors = useMemo(() => {
    if (errorFilter === 'all') return errorGroups;
    return errorGroups.filter((e) => e.status === errorFilter);
  }, [errorGroups, errorFilter]);

  const filteredAudit = useMemo(() => {
    const q = auditSearch.trim().toLowerCase();
    if (!q) return auditLogs;
    return auditLogs.filter(
      (l) =>
        String(l.action).toLowerCase().includes(q) ||
        String(l.summary).toLowerCase().includes(q) ||
        String(l.actor).toLowerCase().includes(q)
    );
  }, [auditLogs, auditSearch]);

  // Live Health Probe
  const handleRunAntiLagOptimize = async (targetMode = antiLagMode, jumpToPanel = false) => {
    if (isOptimizingSystem) return;
    setIsOptimizingSystem(true);
    if (jumpToPanel && activeTab !== 'overview') {
      setActiveTab('overview');
    }
    const t0 = performance.now();
    try {
      const serverRes = await adminApi.optimizeSystem({
        mode: targetMode,
        pruneSessions: antiLagOptions.pruneSessions,
        pruneLogs: antiLagOptions.pruneLogs,
        pruneChat: antiLagOptions.pruneChat
      });
      const localRes = await runLocalAntiLagCleanup({
        mode: targetMode,
        activeTab: 'admin',
        seq: Number(serverRes?.seq || 0)
      });
      const totalRttMs = Math.max(1, Math.round(performance.now() - t0));
      const preset = ANTI_LAG_PRESETS[targetMode] || ANTI_LAG_PRESETS.ultra_smooth;
      const cleanedCount = Number(serverRes?.sqlite?.totalRecordsCleaned || 0);
      const summary = `✅ Siêu tối ưu hoàn tất (${preset.shortLabel}): dọn ${cleanedCount} bản ghi rác SQLite, xả 5 tầng Edge, đẩy lệnh <1s tới ${serverRes?.wsNotifiedClients ?? 0} máy online & tối ưu máy cục bộ trong ${totalRttMs}ms!`;

      setAntiLagReport({
        ok: true,
        summary,
        totalRttMs,
        completedAt: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        server: serverRes,
        local: localRes
      });
      if (localRes?.after) {
        setLocalPerfTelemetry(localRes.after);
      }
      if (serverRes?.systemConfig) {
        setSysConfig((prev) => ({ ...prev, ...serverRes.systemConfig }));
      }
      await loadFullSync(true);
      onRefreshLiveConfig?.(Number(serverRes?.revision) || 0);
      addToast?.(summary, 'success');
      setLastLiveActionMsg(summary);
      if (jumpToPanel && typeof document !== 'undefined') {
        setTimeout(() => {
          document.getElementById('admin-antilag-optimizer')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 80);
      }
    } catch (err) {
      if (err.status === 401 || err.status === 403) setNeedsReAuth(true);
      const failMsg = `❌ Tối ưu hệ thống thất bại: ${err.message}`;
      setAntiLagReport({
        ok: false,
        summary: failMsg,
        totalRttMs: Math.round(performance.now() - t0),
        completedAt: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        server: null,
        local: null
      });
      addToast?.(failMsg, 'error');
      setLastLiveActionMsg(failMsg);
    } finally {
      setIsOptimizingSystem(false);
    }
  };

  const handleRunLiveProbes = async () => {
    setProbeResult({ running: true });
    try {
      const t0 = performance.now();
      const [bootRes, aiRes] = await Promise.all([
        fetch('/api/v1/public/bootstrap', { cache: 'no-store' }),
        fetch('/api/ai/health', { cache: 'no-store' })
      ]);
      const bootJson = await bootRes.json();
      const aiJson = await aiRes.json();
      setProbeResult({
        running: false,
        ok: bootRes.ok && aiRes.ok,
        latencyMs: Math.round(performance.now() - t0),
        revision: bootJson.revision,
        aiModel: aiJson.primaryModel,
        aiEnabled: aiJson.aiEnabled,
        checkedAt: new Date().toLocaleTimeString()
      });
      addToast?.('✅ Kiểm tra kết nối Production SQLite & Workers AI thành công 100%!', 'success');
    } catch (err) {
      setProbeResult({ running: false, ok: false, error: err.message });
      addToast?.(`❌ Lỗi kiểm tra Production: ${err.message}`, 'error');
    }
  };

  const handleTestLiveAi = async () => {
    setAiTestReply('⏳ Đang gọi Cloudflare Workers AI trực tiếp...');
    try {
      const token = getStoredAuthToken();
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          messages: [
            { role: 'user', content: 'Trả lời đúng 1 câu tiếng Việt ngắn gọn xác nhận hệ thống Gia Sư AI Kids Academy đang hoạt động tốt.' }
          ],
          maxTokens: 120
        })
      });
      const json = await res.json();
      if (res.ok && json.ok) {
        setAiTestReply(`✅ [${json.model}]: ${json.reply}`);
      } else {
        setAiTestReply(`⚠️ ${json.error || 'AI không phản hồi'}`);
      }
    } catch (err) {
      setAiTestReply(`❌ Lỗi kết nối AI: ${err.message}`);
    }
  };

  const handleDownloadBackup = async () => {
    try {
      const backup = await adminApi.exportBackup();
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `kids_academy_live_backup_rev${liveMeta.revision}_${Date.now()}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      addToast?.('📥 Đã tải xuống bản sao lưu SQLite Production đầy đủ (JSON)!', 'success');
    } catch (err) {
      addToast?.(`❌ Lỗi xuất sao lưu: ${err.message}`, 'error');
    }
  };

  const handleImportBackupFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!window.confirm('⚠️ Xác nhận khôi phục dữ liệu từ file JSON này trực tiếp lên hệ thống Production?')) return;
      await runLiveMutation(() => adminApi.restoreBackup(parsed), '✅ Đã phục hồi toàn bộ bản sao lưu lên hệ thống thật thành công!');
    } catch (err) {
      addToast?.(`❌ File sao lưu không hợp lệ: ${err.message}`, 'error');
    } finally {
      e.target.value = '';
    }
  };

  const activeModulesCount = modulesList.filter((m) => m.enabled).length;
  const openErrorsCount = errorGroups.filter((e) => e.status === 'open').length;

  // Pagination helpers
  const PAGE_SIZE = 20;
  const vocabTotalPages = Math.max(1, Math.ceil(filteredEnVocab.length / PAGE_SIZE));
  const safeVocabPage = Math.min(vocabPage, vocabTotalPages);
  const pagedEnVocab = filteredEnVocab.slice((safeVocabPage - 1) * PAGE_SIZE, safeVocabPage * PAGE_SIZE);

  const zhTotalPages = Math.max(1, Math.ceil(filteredZhVocab.length / PAGE_SIZE));
  const safeZhPage = Math.min(zhPage, zhTotalPages);
  const pagedZhVocab = filteredZhVocab.slice((safeZhPage - 1) * PAGE_SIZE, safeZhPage * PAGE_SIZE);

  return (
    <div className="w-full min-h-screen bg-transparent text-slate-100 font-sans flex flex-col relative z-10">
      {/* ═══════════ SLIM TOP COMMAND HEADER (CENTERED & BALANCED ACROSS ALL DEVICES) ═══════════ */}
      <header className="tb-animated-frame sticky top-0 z-50 bg-slate-950/96 border-b border-purple-400/20 px-3 sm:px-6 pt-[max(env(safe-area-inset-top,0px),10px)] pb-2.5 shadow-lg">
        <div className="w-full mx-auto flex flex-col lg:flex-row items-center justify-between gap-2.5">
          {/* Brand & Concise Status Strip */}
          <div className="flex items-center gap-2.5 min-w-0">
            <ThemeMascotArt
              motifId={previewMotifId || sysConfig.layoutMotifId || DEFAULT_LAYOUT_MOTIF_ID}
              size={40}
              showGlow
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <h1 className="text-xs sm:text-sm md:text-base font-black text-white font-heading truncate">
                  {sysConfig.appName || 'KIDS ACADEMY PRO'} • Super Admin
                </h1>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-200 border border-emerald-400/45 text-[9.5px] font-black uppercase flex items-center gap-1 shrink-0">
                  <span className={`w-1.5 h-1.5 rounded-full ${needsReAuth ? 'bg-amber-400' : 'bg-emerald-400'}`} />
                  {needsReAuth ? 'Xác thực' : 'Live'}
                </span>
                <span className="hidden md:inline-flex px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-200 border border-cyan-400/30 text-[9.5px] font-mono-code font-bold shrink-0">
                  Rev #{liveMeta.revision} • {liveMeta.edgeLatencyMs || 0}ms
                </span>
                <button
                  type="button"
                  data-admin-copy-laptop-link="true"
                  onClick={() => {
                    const url = `${window.location.origin}/ops-baonguyen-9x7k`;
                    try { navigator.clipboard?.writeText(url); } catch {}
                    addToast?.(`🖥️ Đã sao chép đường dẫn Super Admin Laptop: ${url}`, 'success');
                  }}
                  title="Sao chép đường dẫn đăng nhập trực tiếp Super Admin trên Laptop"
                  className="hidden xl:inline-flex px-2 py-0.5 rounded-full bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 border border-amber-400/35 text-[9.5px] font-black cursor-pointer shrink-0 transition"
                >
                  🖥️ Copy Link Admin
                </button>
              </div>
            </div>
          </div>

          {/* Primary 1-Tap Zoom Classroom + Anti-Lag Boost (2×1 even on mobile) + 4 Clean Utility Buttons (2×2 even on mobile) */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-1.5 sm:gap-2 w-full lg:w-auto shrink-0">
            <div className="grid grid-cols-2 sm:flex sm:items-center gap-1.5 sm:gap-2">
              <ThemeModeToggle variant="pill" size="sm" addToast={addToast} showLabelOnMobile />
              <button
                type="button"
                data-admin-header-zoom-btn="true"
                onClick={() => openGlobalZoomClassroom()}
                title="Mở Phòng Học Zoom Toàn Hệ Thống (Video/Mic, Bảng Trắng đa trang, Sổ Ghi Chú Giáo Viên & Thu nhỏ PiP)"
                className="px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl bg-gradient-to-r from-cyan-400 via-sky-400 to-indigo-400 hover:brightness-105 text-slate-950 text-[11px] sm:text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer shadow-md transition whitespace-nowrap"
              >
                <Video className="h-3.5 w-3.5 shrink-0 stroke-[2.6]" />
                <span>Mở Lớp Zoom</span>
              </button>
              <button
                type="button"
                data-admin-header-antilag-btn="true"
                disabled={isOptimizingSystem || needsReAuth}
                onClick={() => handleRunAntiLagOptimize(antiLagMode, true)}
                title="Bấm 1 chạm: Dọn sạch rác SQLite, xả 5 tầng Edge Cache & kích hoạt Siêu Mượt Chống Lag cho toàn bộ hệ thống"
                className="px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 hover:brightness-105 disabled:opacity-60 text-slate-950 text-[11px] sm:text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer shadow-md transition whitespace-nowrap"
              >
                <Zap className={`h-3.5 w-3.5 shrink-0 stroke-[2.6] ${isOptimizingSystem ? 'animate-spin' : ''}`} />
                <span className="truncate">{isOptimizingSystem ? 'Đang Tối Ưu...' : 'Tối Ưu Chống Lag'}</span>
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 sm:gap-2 flex-1 lg:flex-none">
              <button
                type="button"
                onClick={() => loadFullSync(false)}
                className="px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/35 text-cyan-200 text-[11px] sm:text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition whitespace-nowrap"
              >
                <RefreshCw className={`h-3.5 w-3.5 shrink-0 ${isLoading ? 'animate-spin' : ''}`} />
                <span>Đồng Bộ</span>
              </button>
              <button
                type="button"
                onClick={onOpenStudentPreview}
                className="px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl bg-indigo-950/80 hover:bg-indigo-900 border border-indigo-500/35 text-indigo-200 text-[11px] sm:text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition whitespace-nowrap"
              >
                <Eye className="h-3.5 w-3.5 text-cyan-300 shrink-0" />
                <span>Giao Diện Bé</span>
              </button>
              <button
                type="button"
                onClick={() => { setActiveTab('ops_backup'); setOpsSubTab('trash_backup'); }}
                className="px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl bg-rose-950/80 hover:bg-rose-900 border border-rose-500/35 text-rose-200 text-[11px] sm:text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition whitespace-nowrap"
              >
                <Trash className="h-3.5 w-3.5 text-rose-400 shrink-0" />
                <span>Thùng Rác ({trashList.length})</span>
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl bg-slate-900 hover:bg-rose-900/80 border border-slate-700 text-slate-200 text-[11px] sm:text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition whitespace-nowrap"
              >
                <LogOut className="h-3.5 w-3.5 text-rose-400 shrink-0" />
                <span>Đăng Xuất</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* ═══════════ 6 LIVE KPI TILES (AUTO-SHOWN ON OVERVIEW, COLLAPSIBLE ON EDITING TABS) ═══════════ */}
      {!needsReAuth && (
        <div className="bg-slate-950/80 border-b border-purple-500/15 px-3 sm:px-6 py-2">
          <div className="w-full mx-auto">
            {activeTab !== 'overview' && (
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="text-slate-400 font-bold truncate">
                  📊 Nhanh: <strong className="text-cyan-300">{mergedEnVocab.length} Anh</strong> • <strong className="text-rose-300">{zhBaseDb.length > 0 ? mergedZhVocab.length : 2310 + chineseOverrides.filter((c) => c.action !== 'delete').length} Trung</strong> • <strong className="text-emerald-300">{usersList.length} TK</strong> • <strong className="text-amber-300">{activeModulesCount}/{modulesList.length || 15} Module</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setShowKpiOnSubtabs((v) => !v)}
                  className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-white/10 text-slate-300 font-bold cursor-pointer shrink-0 transition"
                >
                  {showKpiOnSubtabs ? 'Thu gọn KPI ▲' : 'Mở rộng KPI ▼'}
                </button>
              </div>
            )}

            {(activeTab === 'overview' || showKpiOnSubtabs) && (
              <div data-even-grid="true" className={`grid grid-cols-2 lg:grid-cols-6 gap-2 ${activeTab !== 'overview' ? 'mt-2' : ''}`}>
                {[
                  { label: '🇬🇧 Từ Vựng Anh', value: mergedEnVocab.length.toLocaleString('en-US'), sub: `${vocabOverrides.length} chỉnh sửa live`, border: 'border-cyan-500/30 text-cyan-300' },
                  { label: '🇨🇳 Từ Trung HSK', value: (zhBaseDb.length > 0 ? mergedZhVocab.length : 2310 + chineseOverrides.filter((c) => c.action !== 'delete').length).toLocaleString('en-US'), sub: `${chineseOverrides.length} chỉnh sửa live`, border: 'border-rose-500/30 text-rose-300' },
                  { label: '🎬 Video', value: mergedVideos.length, sub: `${videoOverrides.length} video live`, border: 'border-fuchsia-500/30 text-fuchsia-300' },
                  { label: '👥 Tài Khoản', value: usersList.length, sub: `${usersList.filter((u) => u.status === 'active').length} hoạt động`, border: 'border-emerald-500/30 text-emerald-300' },
                  { label: '🎛️ Phân Hệ', value: `${activeModulesCount}/${modulesList.length || 15}`, sub: sysConfig.maintenanceMode ? '⛔ Bảo trì' : '✅ Bình thường', border: 'border-amber-500/30 text-amber-300' },
                  { label: '🚨 Lỗi Mở', value: openErrorsCount, sub: `${auditLogs.length} audit`, border: 'border-purple-500/30 text-purple-300' }
                ].map((kpi, idx) => (
                  <div
                    key={idx}
                    className={`p-2.5 sm:p-3 rounded-xl sm:rounded-2xl bg-slate-900/90 border ${kpi.border} flex flex-col items-start justify-center text-left`}
                  >
                    <span className="text-[10px] font-black uppercase tracking-wide truncate w-full">{kpi.label}</span>
                    <span className="text-base sm:text-lg font-black font-mono-code text-white mt-0.5">{kpi.value}</span>
                    <span className="text-[10px] text-slate-400 font-semibold truncate w-full">{kpi.sub}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ═══════════ INLINE PRODUCTION AUTH UNLOCK (IF TOKEN IS LEGACY LOCAL) ═══════════ */}
      {needsReAuth && (
        <div className="flex-1 flex items-center justify-center p-4">
          <form
            onSubmit={handleReAuthSubmit}
            className="w-full max-w-md rounded-3xl border-2 border-amber-400/50 bg-slate-900/95 p-6 sm:p-8 shadow-2xl space-y-5 text-center"
          >
            <div className="mx-auto w-14 h-14 rounded-2xl bg-amber-500/20 border border-amber-400/50 flex items-center justify-center text-amber-300">
              <KeyRound className="h-7 w-7" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-xl font-black font-heading text-white">Xác Thực Super Admin Production</h2>
              <p className="text-xs text-slate-300">
                Phiên cũ chưa có khóa ký HMAC của máy chủ thật. Đăng nhập 1 lần để mở khóa toàn quyền ghi trực tiếp lên Cloudflare SQLite.
              </p>
            </div>
            {reAuthError && (
              <div className="p-2.5 rounded-xl bg-rose-500/20 border border-rose-400/40 text-rose-200 text-xs font-bold">
                {reAuthError}
              </div>
            )}
            <div className="space-y-3 text-left text-xs">
              <div>
                <label className="block font-bold text-slate-300 mb-1">Email Quản Trị Viên</label>
                <input
                  type="text"
                  required
                  value={reAuthEmail}
                  onChange={(e) => setReAuthEmail(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white font-bold"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-300 mb-1">Mật Khẩu Bảo Mật</label>
                <input
                  type="password"
                  required
                  value={reAuthPassword}
                  onChange={(e) => setReAuthPassword(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white font-bold"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={isSaving}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 text-slate-950 font-black text-xs sm:text-sm shadow-lg cursor-pointer"
            >
              {isSaving ? 'Đang xác thực máy chủ thật...' : '🔑 Xác Thực & Mở Khóa Quản Trị Thật'}
            </button>
          </form>
        </div>
      )}

      {/* ═══════════ MAIN WORKSPACE (SIDEBAR + CONTENT) ═══════════ */}
      {!needsReAuth && (
        <div className="flex-1 w-full mx-auto flex flex-col lg:flex-row">
          {/* COMPACT PINNED HORIZONTAL NAV ON MOBILE/TABLET + PINNED STICKY SIDEBAR ON DESKTOP */}
          <div
            data-admin-pinned-mobile-nav="true"
            className="lg:hidden sticky top-[62px] z-30 bg-[#120b28] border-b border-pink-400/35 px-3 py-2.5 overflow-x-auto no-scrollbar shadow-lg"
          >
            <div className="flex items-center gap-1.5 min-w-max">
              {NAV_GROUPS.flatMap((g) => g.items).map((item) => {
                const IconComp = item.icon;
                const active = activeTab === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setActiveTab(item.key)}
                    className={`px-3 py-2 rounded-xl text-xs font-black transition flex items-center gap-1.5 cursor-pointer border whitespace-nowrap ${
                      active
                        ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white border-purple-300/60 shadow-md'
                        : 'bg-slate-900/80 text-slate-300 border-slate-800 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <IconComp className={`h-3.5 w-3.5 shrink-0 ${active ? 'text-amber-200' : 'text-purple-400'}`} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <aside
            data-admin-pinned-sidebar="true"
            className="hidden lg:block w-72 sticky top-[76px] self-start max-h-[calc(100dvh-84px)] overflow-y-auto custom-scrollbar bg-[#110b26] border-r border-pink-400/30 p-3 space-y-3 shrink-0 shadow-xl"
          >
            <div className="px-2 pb-1 text-[10.5px] font-black uppercase tracking-widest text-amber-200 flex items-center justify-between">
              <span>👑 Siêu Quản Lý (Đã Ghim)</span>
              <span className="text-slate-300">20 Mục</span>
            </div>
            <div className="relative px-1">
              <Search className="h-3.5 w-3.5 text-pink-300 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                data-admin-sidebar-quickjump="true"
                value={sidebarSearch}
                onChange={(e) => setSidebarSearch(e.target.value)}
                placeholder="Tìm nhanh mục quản trị..."
                className="w-full pl-8 pr-2.5 py-1.5 rounded-xl bg-slate-950/90 border border-pink-400/35 text-[11px] font-bold text-white placeholder-slate-400 focus:outline-none focus:border-amber-300"
              />
            </div>
            {NAV_GROUPS.map((grp) => {
              const q = sidebarSearch.trim().toLowerCase();
              const visibleItems = q
                ? grp.items.filter((it) => it.label.toLowerCase().includes(q) || it.key.includes(q))
                : grp.items;
              if (!visibleItems.length) return null;
              const hasActiveItem = visibleItems.some((it) => it.key === activeTab);
              return (
                <div
                  key={grp.groupTitle}
                  className={`rounded-2xl border transition overflow-hidden ${
                    hasActiveItem
                      ? 'border-purple-400/50 bg-slate-900/75'
                      : 'border-white/10 bg-slate-900/40'
                  }`}
                >
                  <div className="w-full px-3 py-2 flex items-center gap-2 text-left">
                    <span className="h-6 w-6 rounded-lg bg-purple-500/20 border border-purple-400/35 flex items-center justify-center text-xs shrink-0">
                      {grp.groupIcon || '⚡'}
                    </span>
                    <span className="text-[11px] font-black text-purple-100 uppercase tracking-wide truncate">
                      {grp.groupTitle}
                    </span>
                  </div>

                  <div className="px-2 pb-2 pt-0.5 space-y-1 border-t border-white/[0.06]">
                    {visibleItems.map((item) => {
                      const IconComp = item.icon;
                      const active = activeTab === item.key;
                      return (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() => setActiveTab(item.key)}
                          className={`w-full px-3 py-2 rounded-xl text-xs font-black transition flex items-center justify-start gap-2 cursor-pointer border ${
                            active
                              ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white border-purple-300/60 shadow-lg'
                              : 'bg-slate-950/60 text-slate-300 border-transparent hover:bg-slate-800 hover:text-white'
                          }`}
                        >
                          <IconComp className={`h-4 w-4 shrink-0 ${active ? 'text-amber-200' : 'text-purple-400'}`} />
                          <span className="truncate">{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </aside>

          {/* WORKSPACE CANVAS */}
          <main className="flex-1 p-3.5 sm:p-6 space-y-5 min-w-0">
            {lastLiveActionMsg && (
              <div
                data-admin-live-status="true"
                className={`rounded-2xl border px-4 py-2.5 text-xs font-black flex items-center justify-between gap-2 ${
                  lastLiveActionMsg.startsWith('❌')
                    ? 'bg-rose-500/20 border-rose-400/50 text-rose-100'
                    : 'bg-emerald-500/18 border-emerald-400/45 text-emerald-100'
                }`}
              >
                <span className="truncate">{lastLiveActionMsg}</span>
                <button
                  type="button"
                  onClick={() => setLastLiveActionMsg('')}
                  className="px-2 py-0.5 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] cursor-pointer shrink-0"
                >
                  Đóng
                </button>
              </div>
            )}
            {/* ══════════════════ TAB 0: SUPER ADMIN COMMAND CENTER ══════════════════ */}
            {activeTab === 'super_command' && (
              <div className="space-y-4">
                {/* Executive Super Management Quick-Action Launcher */}
                <div
                  data-admin-super-management-hub="true"
                  className="grid grid-cols-2 lg:grid-cols-4 gap-2.5"
                >
                  <button
                    type="button"
                    onClick={() => setActiveTab('teacher_supervise')}
                    className="p-3.5 rounded-2xl bg-gradient-to-br from-emerald-950/90 to-teal-950/80 border border-emerald-400/45 text-left hover:border-amber-300 cursor-pointer transition"
                  >
                    <div className="text-[10.5px] font-black text-emerald-300 uppercase">👩‍🏫 Điều Hành Giáo Viên</div>
                    <div className="text-sm font-black text-white mt-0.5">Kho 2.000 Bài &amp; Chấm Điểm</div>
                    <div className="text-[10px] text-emerald-100/80 mt-0.5">Trực tiếp rút đề theo từ khóa &amp; kiểm soát lớp</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('parent_supervise')}
                    className="p-3.5 rounded-2xl bg-gradient-to-br from-pink-950/90 to-purple-950/80 border border-pink-400/45 text-left hover:border-amber-300 cursor-pointer transition"
                  >
                    <div className="text-[10.5px] font-black text-pink-300 uppercase">👨‍👩‍👧 Điều Hành Phụ Huynh</div>
                    <div className="text-sm font-black text-white mt-0.5">Quản Lý Tối Đa 3 Con / PH</div>
                    <div className="text-[10px] text-pink-100/80 mt-0.5">Biểu đồ 6 kỹ năng, kiểm soát giờ học &amp; VietQR</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('voice_diagnostics')}
                    className="p-3.5 rounded-2xl bg-gradient-to-br from-cyan-950/90 to-indigo-950/80 border border-cyan-400/45 text-left hover:border-amber-300 cursor-pointer transition"
                  >
                    <div className="text-[10.5px] font-black text-cyan-300 uppercase">🎙️ Kiểm Định Giọng Đọc</div>
                    <div className="text-sm font-black text-white mt-0.5">Anh · Trung · Việt Studio HD</div>
                    <div className="text-[10px] text-cyan-100/80 mt-0.5">Kiểm tra Cloud MP3 &amp; tự phục hồi âm thanh 1 chạm</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => window.dispatchEvent(new CustomEvent('kids-open-mascot50-gallery'))}
                    className="p-3.5 rounded-2xl bg-gradient-to-br from-amber-950/90 to-rose-950/80 border border-amber-400/50 text-left hover:border-amber-200 cursor-pointer transition"
                  >
                    <div className="text-[10.5px] font-black text-amber-300 uppercase">✨ Độc Quyền Admin</div>
                    <div className="text-sm font-black text-white mt-0.5">Chọn 50 Linh Vật 2D Động</div>
                    <div className="text-[10px] text-amber-100/80 mt-0.5">Đã ẩn điều chỉnh ở Học Viên — Admin làm chủ 100%</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('super_firewall')}
                    className="p-3.5 rounded-2xl bg-gradient-to-br from-rose-950/90 to-amber-950/80 border border-rose-400/55 text-left hover:border-amber-200 cursor-pointer transition"
                  >
                    <div className="text-[10.5px] font-black text-rose-300 uppercase">🛡️ An Ninh Cấp Cao</div>
                    <div className="text-sm font-black text-white mt-0.5">Siêu Tường Lửa &amp; CAPTCHA</div>
                    <div className="text-[10px] text-rose-100/80 mt-0.5">WAF 7 lớp, chặn IP, chống bot &amp; 3 Tác Nhân live</div>
                  </button>
                </div>

                <SuperAdminCommandPanel
                  usersList={usersList}
                  onRefreshParent={() => loadFullSync(true)}
                  addToast={addToast}
                />
              </div>
            )}

            {/* ══════════════════ TAB 2B: EMBEDDED TEACHER STUDIO SUPERVISION ══════════════════ */}
            {activeTab === 'teacher_supervise' && (
              <Suspense fallback={<div className="p-6 text-center text-xs font-bold text-emerald-200">Đang tải Bàn Làm Việc Giáo Viên...</div>}>
                <AdminEmbeddedTeacherPortal currentUser={currentUser} addToast={addToast} />
              </Suspense>
            )}

            {/* ══════════════════ TAB 2C: EMBEDDED PARENT CONSOLE SUPERVISION ══════════════════ */}
            {activeTab === 'parent_supervise' && (
              <Suspense fallback={<div className="p-6 text-center text-xs font-bold text-pink-200">Đang tải Trung Tâm Phụ Huynh...</div>}>
                <AdminEmbeddedParentPortal currentUser={currentUser} addToast={addToast} />
              </Suspense>
            )}

            {/* ══════════════════ TAB 1B: MYSQLITE DATA LAKE & 2,000+ USER SCALE SHIELD ══════════════════ */}
            {activeTab === 'stage_automation' && (
              <AdminStageAutomationPanel
                usersList={usersList}
                onRefreshUsers={() => loadFullSync(true)}
                addToast={addToast}
              />
            )}

            {activeTab === 'sqlite_datalake' && (
              <AdminSqliteDataLakePanel addToast={addToast} />
            )}

            {/* ══════════════════ TAB 2D: SUPER EDGE FIREWALL & CAPTCHA SOC ══════════════════ */}
            {activeTab === 'super_firewall' && (
              <AdminSuperFirewallPanel
                onRefreshSnapshot={() => loadFullSync(true)}
                addToast={addToast}
              />
            )}

            {/* ══════════════════ TAB 4B: TRILINGUAL VOICE & AUDIO DIAGNOSTICS CENTER ══════════════════ */}
            {activeTab === 'voice_diagnostics' && (
              <div data-admin-voice-diagnostics="true" className="space-y-4">
                <div className="rounded-3xl border-2 border-cyan-400/50 bg-slate-900/95 p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="text-base sm:text-lg font-black text-cyan-200">
                        🎙️ Trung Tâm Kiểm Định &amp; Tự Phục Hồi Giọng Đọc Toàn Hệ Thống (Anh · Trung · Việt)
                      </h2>
                      <p className="text-xs text-slate-300">
                        Cloud TTS đã tích hợp dự phòng 3 tầng không bao giờ trả lỗi 501/502 · Bài hát chữ cái dùng pitch tự nhiên trong trẻo (không méo tiếng).
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          const mod = await import('../services/nativeSpeechEngine.js');
                          setVoiceDiagSnap(mod.runSystemAudioDiagnostics());
                          addToast?.('🔎 Đã quét tình trạng giọng đọc toàn hệ thống!', 'success');
                        }}
                        className="px-3.5 py-2 rounded-xl bg-cyan-500/25 border border-cyan-300/60 text-cyan-100 text-xs font-black cursor-pointer"
                      >
                        🔍 Quét Chẩn Đoán
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          const mod = await import('../services/nativeSpeechEngine.js');
                          mod.resetAudioSubsystemsAndHeal({ clearCaches: true });
                          setVoiceDiagSnap(mod.runSystemAudioDiagnostics());
                          addToast?.('⚡ Đã reset toàn bộ AudioContext + SpeechSynthesis + Cloud TTS Cache!', 'success');
                        }}
                        className="px-3.5 py-2 rounded-xl bg-amber-500/25 border border-amber-300/60 text-amber-100 text-xs font-black cursor-pointer"
                      >
                        🔧 Tự Sửa &amp; Reset Loa
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {[
                      { id: 'vi', flag: '🇻🇳', title: 'Kiểm Tra Giọng Tiếng Việt', sample: 'Xin chào! Chào mừng bé đến với Học Viện Song Ngữ 2027, phát âm tròn vành rõ sáu dấu thanh!' },
                      { id: 'en', flag: '🇬🇧', title: 'Kiểm Tra Giọng Tiếng Anh HD', sample: 'Welcome to Kids Academy Pro! Every English sentence sounds crystal clear and natural.' },
                      { id: 'zh', flag: '🇨🇳', title: 'Kiểm Tra Giọng Tiếng Trung HSK', sample: '你好！欢迎来到双语学院，祝你二零二七年学习进步！' }
                    ].map((t) => (
                      <div key={t.id} className="p-4 rounded-2xl bg-slate-950/90 border border-white/15 space-y-2.5">
                        <div className="text-xs font-black text-white">{t.flag} {t.title}</div>
                        <p className="text-[11px] text-slate-300 leading-relaxed">"{t.sample}"</p>
                        <button
                          type="button"
                          disabled={testingVoiceLang === t.id}
                          onClick={async () => {
                            setTestingVoiceLang(t.id);
                            try {
                              const mod = await import('../services/nativeSpeechEngine.js');
                              if (t.id === 'vi') await mod.speakVietnamese(t.sample);
                              else if (t.id === 'zh') await mod.speakChineseWord(t.sample, '', { delayMs: 0 });
                              else await mod.speakWord(t.sample, { lang: 'en', delayMs: 0 });
                              setVoiceDiagSnap(mod.runSystemAudioDiagnostics());
                              addToast?.(`🔊 Đã phát thử thành công ${t.title}!`, 'success');
                            } catch (err) {
                              addToast?.(`⚠️ Lỗi phát thử ${t.title}: ${err?.message || 'unknown'}`, 'error');
                            } finally {
                              setTestingVoiceLang('');
                            }
                          }}
                          className="w-full py-2 rounded-xl rose-btn-primary text-xs font-black cursor-pointer"
                        >
                          {testingVoiceLang === t.id ? '⏳ Đang phát...' : `▶ Phát Thử ${t.flag}`}
                        </button>
                      </div>
                    ))}
                  </div>

                  {voiceDiagSnap && (
                    <div className="p-3.5 rounded-2xl bg-slate-950 border border-emerald-400/35 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
                      <div><span className="text-slate-400 block text-[10px]">Giọng Trình Duyệt</span><strong className="text-emerald-300">EN:{voiceDiagSnap.counts.en} · ZH:{voiceDiagSnap.counts.zh} · VI:{voiceDiagSnap.counts.vi}</strong></div>
                      <div><span className="text-slate-400 block text-[10px]">Cloud TTS 3 Ngôn Ngữ</span><strong className="text-cyan-300">{voiceDiagSnap.cloudTts.enReady ? 'EN✓' : 'EN!'} {voiceDiagSnap.cloudTts.zhReady ? 'ZH✓' : 'ZH!'} {voiceDiagSnap.cloudTts.viReady ? 'VI✓' : 'VI!'}</strong></div>
                      <div><span className="text-slate-400 block text-[10px]">Trạng Thái Loa</span><strong className="text-amber-300">{voiceDiagSnap.health?.status || 'healthy'} ({voiceDiagSnap.audioContextState})</strong></div>
                      <div><span className="text-slate-400 block text-[10px]">Nguồn Vừa Phát</span><strong className="text-pink-300 truncate block">{voiceDiagSnap.lastSource?.label || 'Sẵn sàng'}</strong></div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ══════════════════ TAB 1: OVERVIEW ══════════════════ */}
            {activeTab === 'overview' && (
              <div className="space-y-5">
                <SystemGrowthChartsPanel
                  variant="admin"
                  stats={{
                    totalUsers: usersList.length,
                    activeUsers: usersList.filter((u) => u.status === 'active').length,
                    totalVocab: mergedEnVocab.length + (zhBaseDb.length > 0 ? mergedZhVocab.length : 10896),
                    approvedRevenueVnd: Number(liveMeta?.approvedRevenueVnd) || 4990000,
                    promoCount: 20
                  }}
                />

                <AdminSystemOptimizerPanel
                  sysConfig={sysConfig}
                  liveMeta={liveMeta}
                  selectedMode={antiLagMode}
                  onSelectMode={setAntiLagMode}
                  options={antiLagOptions}
                  onToggleOption={(key) =>
                    setAntiLagOptions((prev) => ({ ...prev, [key]: !prev[key] }))
                  }
                  isOptimizing={isOptimizingSystem}
                  optimizeReport={antiLagReport}
                  localSnapshot={localPerfTelemetry}
                  onRunOptimize={(mode) => handleRunAntiLagOptimize(mode, false)}
                  onResetStandard={() => {
                    setAntiLagMode('balanced');
                    handleRunAntiLagOptimize('standard', false);
                  }}
                />

                <section className="rounded-3xl border border-purple-500/30 bg-slate-900/90 p-5 sm:p-6 text-center space-y-3 shadow-xl">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-200 text-[11px] font-black">
                    <Server className="h-3.5 w-3.5" />
                    <span>{liveMeta.storageEngine}</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black font-heading text-white text-balance">
                    Trung Tâm Điều Hành Hệ Thống Song Ngữ Thời Gian Thực
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mx-auto text-pretty">
                    Mọi thao tác sửa đổi phân hệ, thông báo, tài khoản, từ vựng Anh–Trung, video, bài tập, cấu hình AI và khóa cấp độ đều lưu bền vững trên Cloudflare SQLite và áp dụng ngay lập tức cho mọi học viên trên Web &amp; iPhone.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={handleRunLiveProbes}
                      className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 font-black text-xs shadow-lg cursor-pointer flex items-center gap-1.5"
                    >
                      <Wifi className="h-4 w-4" />
                      <span>Kiểm Tra Kết Nối Production Ngay</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadBackup}
                      className="px-4 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-purple-400/40 text-purple-200 font-black text-xs cursor-pointer flex items-center gap-1.5"
                    >
                      <Download className="h-4 w-4" />
                      <span>Sao Lưu Toàn Bộ DB (JSON)</span>
                    </button>
                  </div>

                  {probeResult && (
                    <div className="mt-3 p-3 rounded-2xl bg-slate-950 border border-cyan-500/35 text-xs font-mono-code text-cyan-200 inline-flex flex-wrap items-center justify-center gap-3">
                      {probeResult.running ? (
                        <span>⏳ Đang đo độ trễ Cloudflare Edge...</span>
                      ) : probeResult.ok ? (
                        <>
                          <span className="text-emerald-300 font-black">✅ HEALTHY 100%</span>
                          <span>RTT: {probeResult.latencyMs}ms</span>
                          <span>Rev: #{probeResult.revision}</span>
                          <span>AI: {probeResult.aiEnabled ? probeResult.aiModel : 'OFF'}</span>
                          <span>Lúc: {probeResult.checkedAt}</span>
                        </>
                      ) : (
                        <span className="text-rose-300">❌ Lỗi Probe: {probeResult.error}</span>
                      )}
                    </div>
                  )}
                </section>

                {/* System Upgrades & Push / Stealth Admin Telemetry (EXACT 4 EVEN CARDS + FOLDABLE) */}
                <FoldableSection
                  id="admin_overview_pillars"
                  scope="admin_ops"
                  title="4 Trụ Cột Vận Hành Production & Siêu Trí Tuệ"
                  subtitle="Cổng Admin độc lập, Đấu Trường 300 Ải, Đồng Hồ Chạy Ngầm 24/7 và Studio Tập Viết Hán Tự SM-2"
                  icon="🛡️"
                  badge="4 Trụ Cột Chẵn"
                  accent="emerald"
                  compactHeader
                  defaultOpen={true}
                  summaryChips={['Admin HMAC Độc Lập', 'Cờ Tỉ Phú 4×30', 'Push 24/7 Đa Thiết Bị', 'Tập Viết Hán SM-2']}
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-left">
                    <div className="p-3 rounded-2xl bg-slate-950/75 border border-white/10 space-y-1">
                      <div className="text-[10.5px] font-black uppercase text-emerald-300">🔐 Cổng Admin Độc Lập</div>
                      <div className="text-xs font-bold text-white">Đã tách riêng &amp; ký cookie HMAC</div>
                      <div className="text-[10.5px] text-slate-400">Giới hạn thiết bị • Không hiển thị trên màn hình đăng nhập học viên.</div>
                    </div>
                    <div className="p-3 rounded-2xl bg-slate-950/75 border border-white/10 space-y-1">
                      <div className="text-[10.5px] font-black uppercase text-amber-300">🌏 Cờ Tỉ Phú 4×30 &amp; +2,000 Bài</div>
                      <div className="text-xs font-bold text-white">120 Quốc Gia + 2,000 Học Thuật</div>
                      <div className="text-[10.5px] text-slate-400">Điều chỉnh trực tiếp tại tab Đấu Trường 3D &amp; Kho 2,000 Mẫu Giáo → Tiến Sĩ.</div>
                    </div>
                    <div className="p-3 rounded-2xl bg-slate-950/75 border border-white/10 space-y-1">
                      <div className="text-[10.5px] font-black uppercase text-cyan-300">📲 Đồng Hồ Nền 24/7 &amp; Push</div>
                      <div className="text-xs font-bold text-white">Chạy ngầm mọi điện thoại &amp; PC</div>
                      <div className="text-[10.5px] text-slate-400">Cloudflare DO Alarm + MediaSession khóa màn hình + file .ics gốc.</div>
                    </div>
                    <div className="p-3 rounded-2xl bg-slate-950/75 border border-white/10 space-y-1">
                      <div className="text-[10.5px] font-black uppercase text-fuchsia-300">✍️ Tập Viết Hán Tự &amp; AI SM-2</div>
                      <div className="text-xs font-bold text-white">Lưu SQLite từng nét &amp; 0-Token AI</div>
                      <div className="text-[10.5px] text-slate-400">Phân tích điểm bút pháp, nét hay sai, ôn giãn cách SM-2 &amp; đồng bộ WebSocket.</div>
                    </div>
                  </div>
                </FoldableSection>

                {/* 4 Quick Action Modules */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
                  {[
                    { tab: 'switchboard', icon: '🎛️', title: 'Bật/Tắt Phân Hệ & Thông Báo', desc: 'Điều khiển 15 phân hệ, đăng banner toàn hệ thống & chế độ bảo trì.', color: 'border-cyan-500/35 hover:border-cyan-400' },
                    { tab: 'vocab_en', icon: '🇬🇧', title: 'Biên Tập Từ Vựng Anh 3D', desc: `Quản lý ${mergedEnVocab.length.toLocaleString()} từ vựng 3D & thêm từ live.`, color: 'border-indigo-500/35 hover:border-indigo-400' },
                    { tab: 'vocab_zh', icon: '🇨🇳', title: 'Biên Tập Từ Điển Trung HSK', desc: 'Thêm/sửa/xóa từ HSK 1–6, Pinyin & ví dụ trực tiếp.', color: 'border-rose-500/35 hover:border-rose-400' },
                    { tab: 'ai_tech', icon: '🤖', title: 'Điều Khiển Workers AI Live', desc: 'Đổi mô hình LLM, nhiệt độ, lời nhắc & cấu hình hệ thống.', color: 'border-amber-500/35 hover:border-amber-400' }
                  ].map((card) => (
                    <button
                      key={card.tab}
                      type="button"
                      onClick={() => setActiveTab(card.tab)}
                      className={`p-5 rounded-3xl bg-slate-900/90 border ${card.color} flex flex-col items-center justify-center text-center gap-2 transition hover:-translate-y-0.5 cursor-pointer shadow-lg h-full`}
                    >
                      <span className="text-3xl">{card.icon}</span>
                      <div className="text-sm font-black text-white">{card.title}</div>
                      <p className="text-xs text-slate-400 leading-relaxed">{card.desc}</p>
                    </button>
                  ))}
                </div>

                {/* Live Recent Audit Trail */}
                <section className="rounded-3xl bg-slate-900/90 border border-purple-500/25 p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                    <h3 className="text-sm font-black text-purple-200 uppercase tracking-wide">
                      📜 Nhật Ký Thao Tác Production Gần Nhất ({auditLogs.length})
                    </h3>
                    <button
                      type="button"
                      onClick={() => { setActiveTab('ops_backup'); setOpsSubTab('audit'); }}
                      className="text-xs font-bold text-cyan-300 hover:underline cursor-pointer"
                    >
                      Xem toàn bộ →
                    </button>
                  </div>
                  <div className="space-y-2">
                    {auditLogs.slice(0, 8).map((log) => (
                      <div key={log.id} className="p-3 rounded-2xl bg-slate-950/90 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="px-2 py-0.5 rounded-lg bg-purple-500/20 text-purple-200 border border-purple-400/35 font-mono-code font-black text-[10px]">
                            {log.action}
                          </span>
                          <span className="text-slate-200 font-semibold">{log.summary}</span>
                        </div>
                        <span className="text-[11px] font-mono-code text-slate-400 shrink-0">
                          {log.actor} • {new Date(log.createdAt).toLocaleString('vi-VN')}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            )}

            {/* ══════════════════ TAB 2: SWITCHBOARD, ANNOUNCEMENTS & MAINTENANCE ══════════════════ */}
            {activeTab === 'switchboard' && (
              <div className="space-y-5">
                {/* Global Announcement & Maintenance Controls */}
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                  {/* Announcement & Locked System-Wide Ad Broadcast Composer */}
                  <div className="rounded-3xl border border-pink-400/40 bg-slate-900/95 p-5 space-y-3.5">
                    <div className="text-center space-y-1 border-b border-white/10 pb-3">
                      <h2 className="text-base font-black text-pink-200 flex items-center justify-center gap-2">
                        <ExclusiveBroadcastIcon id={sysConfig.announcementIcon || 'celestial_megaphone'} size={24} />
                        <span>Quảng Cáo &amp; Thông Báo Toàn Hệ Thống (Khóa Cố Định)</span>
                      </h2>
                      <p className="text-[11px] text-slate-300">
                        Chạy chữ nhấp nháy toàn hệ thống với icon độc quyền • <strong>Không ai được phép ẩn</strong> (chỉ Admin tắt được).
                      </p>
                    </div>

                    {/* Live Preview */}
                    <SystemLiveAdBanner previewMode config={sysConfig} />

                    <div className="space-y-3 text-xs">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <button
                          type="button"
                          disabled={isSaving}
                          onClick={() => {
                            const nextEnabled = !sysConfig.announcementEnabled;
                            setSysConfig((p) => ({ ...p, announcementEnabled: nextEnabled }));
                            runLiveMutation(
                              () => adminApi.updateConfig({
                                announcementEnabled: nextEnabled,
                                announcementType: sysConfig.announcementType || 'promo',
                                announcementText: sysConfig.announcementText || 'Chào mừng các bạn đến với Kids Academy Pro!',
                                announcementIcon: sysConfig.announcementIcon || 'celestial_megaphone',
                                announcementBadge: sysConfig.announcementBadge || 'ĐỘC QUYỀN • LIVE',
                                announcementSpeed: sysConfig.announcementSpeed || 'normal',
                                announcementFont: sysConfig.announcementFont || 'vietnam_modern',
                                systemFontPreset: sysConfig.systemFontPreset || DEFAULT_SYSTEM_FONT_PRESET,
                                announcementMarquee: sysConfig.announcementMarquee !== false,
                                announcementBlink: sysConfig.announcementBlink || 'vivid',
                                announcementLockedNoDismiss: true
                              }),
                              nextEnabled ? '🟢 Đã BẬT Quảng Cáo Khóa Cố Định toàn hệ thống!' : '⚪ Đã TẮT Quảng Cáo toàn hệ thống!'
                            );
                          }}
                          className={`silk-btn py-2.5 px-3 rounded-xl font-black border cursor-pointer disabled:opacity-50 ${
                            sysConfig.announcementEnabled
                              ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                              : 'bg-slate-950 border-slate-700 text-slate-400'
                          }`}
                        >
                          {sysConfig.announcementEnabled ? '🟢 ĐANG PHÁT SÓNG (KHÓA ẨN)' : '⚪ ĐANG TẮT PHÁT SÓNG'}
                        </button>
                        <select
                          value={sysConfig.announcementType || 'promo'}
                          onChange={(e) => setSysConfig((p) => ({ ...p, announcementType: e.target.value }))}
                          className="px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white font-bold"
                        >
                          <option value="promo">💖 Sự Kiện Đặc Biệt (Royal Pink)</option>
                          <option value="crimson">🔥 Báo Hiệu Khẩn (Đỏ Hoàng Gia)</option>
                          <option value="warning">💛 Lưu Ý Nổi Bật (Vàng Gold)</option>
                          <option value="success">💚 Chúc Mừng (Ngọc Bích)</option>
                          <option value="info">💙 Thông Tin (Xanh Aurora)</option>
                        </select>
                      </div>

                      {/* 8 Exclusive System-Only Icons */}
                      <div className="space-y-1.5">
                        <div className="text-[11px] font-black text-amber-200">✨ Chọn Biểu Tượng Độc Quyền (chỉ Kids Academy Pro có):</div>
                        <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
                          {EXCLUSIVE_BROADCAST_ICONS.map((iconMeta) => {
                            const active = (sysConfig.announcementIcon || 'celestial_megaphone') === iconMeta.id;
                            return (
                              <button
                                key={iconMeta.id}
                                type="button"
                                onClick={() => setSysConfig((p) => ({ ...p, announcementIcon: iconMeta.id }))}
                                title={`${iconMeta.name}: ${iconMeta.desc}`}
                                className={`silk-btn p-1.5 rounded-xl border flex flex-col items-center gap-0.5 cursor-pointer ${
                                  active
                                    ? 'border-amber-300 bg-pink-500/25 shadow-md'
                                    : 'border-white/10 bg-slate-950/80 hover:border-pink-300/45'
                                }`}
                              >
                                <ExclusiveBroadcastIcon id={iconMeta.id} size={24} />
                                <span className="text-[8.5px] font-bold text-slate-200 truncate w-full text-center">{iconMeta.name.split(' ')[0]}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <input
                        type="text"
                        value={sysConfig.announcementText || ''}
                        onChange={(e) => setSysConfig((p) => ({ ...p, announcementText: e.target.value }))}
                        placeholder="Nhập nội dung quảng cáo / thông báo chạy toàn hệ thống..."
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white font-semibold"
                      />

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <input
                          type="text"
                          maxLength={26}
                          value={sysConfig.announcementBadge || ''}
                          onChange={(e) => setSysConfig((p) => ({ ...p, announcementBadge: e.target.value }))}
                          placeholder="Nhãn (vd: ĐỘC QUYỀN • HOT)"
                          className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-amber-200 font-bold"
                        />
                        <select
                          value={sysConfig.announcementSpeed || 'normal'}
                          onChange={(e) => setSysConfig((p) => ({ ...p, announcementSpeed: e.target.value }))}
                          className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-cyan-200 font-bold"
                        >
                          <option value="slow">🐢 Chạy chậm dễ đọc</option>
                          <option value="normal">✨ Tốc độ vừa mượt</option>
                          <option value="fast">⚡ Chạy nhanh nổi bật</option>
                        </select>
                        <select
                          value={sysConfig.announcementBlink || 'vivid'}
                          onChange={(e) => setSysConfig((p) => ({ ...p, announcementBlink: e.target.value }))}
                          className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-pink-200 font-bold"
                        >
                          <option value="vivid">🚨 Nhấp nháy mạnh</option>
                          <option value="gentle">🌙 Nhấp nháy dịu</option>
                        </select>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <select
                          value={sysConfig.announcementFont || 'vietnam_modern'}
                          onChange={(e) => setSysConfig((p) => ({ ...p, announcementFont: e.target.value }))}
                          className="px-3 py-2 rounded-xl bg-slate-950 border border-pink-300/35 text-amber-100 font-bold"
                          aria-label="Phông chữ tiếng Việt chạy quảng cáo"
                        >
                          {BANNER_FONT_PRESETS.map((bf) => (
                            <option key={bf.id} value={bf.id}>
                              {bf.label}
                            </option>
                          ))}
                        </select>
                        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-rose-950/45 border border-rose-400/35 text-[11px] font-bold text-rose-200">
                          🔒 Khóa cứng: Người dùng KHÔNG thể tự ẩn
                        </div>
                      </div>

                      {/* 6 Luxury System-Wide Vietnamese Font Presets */}
                      <div className="space-y-1.5" data-admin-font-studio="true">
                        <div className="text-[11px] font-bold text-pink-200">
                          🖋️ Bộ Phông Chữ Tiếng Việt Toàn Hệ Thống (6 Phong Cách Siêu Đẹp — Áp dụng mọi trang):
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                          {SYSTEM_FONT_PRESETS.map((preset) => {
                            const active = (sysConfig.systemFontPreset || DEFAULT_SYSTEM_FONT_PRESET) === preset.id;
                            return (
                              <button
                                key={preset.id}
                                type="button"
                                onClick={() => {
                                  setSysConfig((p) => ({ ...p, systemFontPreset: preset.id }));
                                  applyTypographyPresetToDocument(preset.id, { persistUser: false });
                                }}
                                title={preset.desc}
                                className={`silk-btn px-2.5 py-2 rounded-xl border text-left cursor-pointer transition ${
                                  active
                                    ? 'border-amber-300 bg-gradient-to-r from-pink-500/28 to-indigo-500/28 text-white shadow-md'
                                    : 'border-white/10 bg-slate-950/85 text-slate-300 hover:border-pink-300/45 hover:text-white'
                                }`}
                              >
                                <div className="text-[11px] font-bold truncate">
                                  {preset.icon} {preset.name}
                                </div>
                                <div className="text-[9.5px] text-slate-400 truncate mt-0.5">{preset.fontsLabel}</div>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <label className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-950/90 border border-white/10 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={sysConfig.announcementMarquee !== false}
                            onChange={(e) => setSysConfig((p) => ({ ...p, announcementMarquee: e.target.checked }))}
                            className="accent-pink-400 w-3.5 h-3.5"
                          />
                          <span className="font-bold text-slate-200 text-[11px]">Chạy chữ ngang liền mạch</span>
                        </label>
                        <label className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-950/90 border border-sky-300/25 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={sysConfig.announcementLinkChat !== false}
                            onChange={(e) => setSysConfig((p) => ({ ...p, announcementLinkChat: e.target.checked }))}
                            className="accent-sky-400 w-3.5 h-3.5"
                          />
                          <span className="font-bold text-sky-100 text-[11px]">Liên kết bấm mở Chat Chung</span>
                        </label>
                        <label className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-950/90 border border-amber-300/25 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={sysConfig.announcementSyncChatPin !== false}
                            onChange={(e) => setSysConfig((p) => ({ ...p, announcementSyncChatPin: e.target.checked }))}
                            className="accent-amber-400 w-3.5 h-3.5"
                          />
                          <span className="font-bold text-amber-100 text-[11px]">Tự ghim vào đầu Kênh Chat Chung</span>
                        </label>
                        <label className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-950/90 border border-emerald-300/25 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={sysConfig.announcementIncludeUpdates !== false}
                            onChange={(e) => setSysConfig((p) => ({ ...p, announcementIncludeUpdates: e.target.checked }))}
                            className="accent-emerald-400 w-3.5 h-3.5"
                          />
                          <span className="font-bold text-emerald-100 text-[11px]">Gộp thông báo bản cập nhật mới</span>
                        </label>
                      </div>
                      <select
                        value={sysConfig.announcementChatChannel || 'general'}
                        onChange={(e) => setSysConfig((p) => ({ ...p, announcementChatChannel: e.target.value }))}
                        className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-sky-400/35 text-sky-200 font-bold text-xs"
                        aria-label="Kênh Chat Chung liên kết"
                      >
                        <option value="general">🇻🇳 Liên kết kênh: Sảnh Chung Việt Nam</option>
                        <option value="study_qa">📚 Liên kết kênh: Hỏi Bài Anh–Trung</option>
                        <option value="parents">👨‍👩‍👧 Liên kết kênh: Góc Phụ Huynh</option>
                        <option value="multiplayer">🎮 Liên kết kênh: Rủ Chơi 2–6 Người</option>
                      </select>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={sysConfig.appName || ''}
                          onChange={(e) => setSysConfig((p) => ({ ...p, appName: e.target.value }))}
                          placeholder="Tên Học Viện"
                          className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-bold"
                        />
                        <input
                          type="text"
                          value={sysConfig.heroBadge || ''}
                          onChange={(e) => setSysConfig((p) => ({ ...p, heroBadge: e.target.value }))}
                          placeholder="Nhãn Hero Trang Chủ"
                          className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-bold"
                        />
                      </div>

                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={() =>
                          runLiveMutation(
                            () => adminApi.updateConfig({
                              announcementEnabled: sysConfig.announcementEnabled,
                              announcementType: sysConfig.announcementType || 'promo',
                              announcementText: sysConfig.announcementText,
                              announcementIcon: sysConfig.announcementIcon || 'celestial_megaphone',
                              announcementBadge: sysConfig.announcementBadge || 'ĐỘC QUYỀN • LIVE',
                              announcementSpeed: sysConfig.announcementSpeed || 'normal',
                              announcementFont: sysConfig.announcementFont || 'vietnam_modern',
                              systemFontPreset: sysConfig.systemFontPreset || DEFAULT_SYSTEM_FONT_PRESET,
                              announcementMarquee: sysConfig.announcementMarquee !== false,
                              announcementBlink: sysConfig.announcementBlink || 'vivid',
                              announcementLockedNoDismiss: true,
                              announcementLinkChat: sysConfig.announcementLinkChat !== false,
                              announcementChatChannel: sysConfig.announcementChatChannel || 'general',
                              announcementSyncChatPin: sysConfig.announcementSyncChatPin !== false,
                              announcementIncludeUpdates: sysConfig.announcementIncludeUpdates !== false,
                              appName: sysConfig.appName,
                              heroBadge: sysConfig.heroBadge
                            }),
                            '📢 Đã xuất bản quảng cáo khóa cố định & icon độc quyền lên hệ thống thật!'
                          )
                        }
                        className="silk-btn w-full py-2.5 rounded-xl bg-gradient-to-r from-pink-500 via-cyan-500 to-indigo-600 text-white font-black shadow cursor-pointer"
                      >
                        💾 Lưu &amp; Phát Sóng Quảng Cáo Khóa Cố Định Ngay
                      </button>
                    </div>
                  </div>

                  {/* Live Maintenance Switch */}
                  <div className="rounded-3xl border border-rose-500/35 bg-slate-900/90 p-5 space-y-4 flex flex-col justify-between">
                    <div className="text-center space-y-1 border-b border-white/10 pb-3">
                      <h2 className="text-base font-black text-rose-300 flex items-center justify-center gap-2">
                        <Power className="h-4 w-4" />
                        <span>Chế Độ Bảo Trì Khẩn Cấp (Maintenance Mode)</span>
                      </h2>
                      <p className="text-xs text-slate-400">
                        Khi bật, toàn bộ học viên &amp; phụ huynh sẽ thấy màn hình bảo trì; chỉ Super Admin vẫn thao tác bình thường.
                      </p>
                    </div>

                    <div className="space-y-3 text-xs">
                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={() => {
                          const nextMaint = !sysConfig.maintenanceMode;
                          setConfirmState({
                            isOpen: true,
                            title: nextMaint ? 'Kích Hoạt Bảo Trì Production?' : 'Tắt Bảo Trì & Mở Lại Hệ Thống?',
                            description: nextMaint
                              ? 'Tất cả học viên và phụ huynh sẽ tạm thời nhìn thấy màn hình bảo trì cho đến khi bạn tắt lại chế độ này.'
                              : 'Hệ thống sẽ mở lại truy cập bình thường cho toàn bộ học viên và phụ huynh ngay lập tức.',
                            tone: nextMaint ? 'danger' : 'info',
                            onConfirm: () => {
                              setConfirmState((s) => ({ ...s, isOpen: false }));
                              setSysConfig((p) => ({ ...p, maintenanceMode: nextMaint }));
                              runLiveMutation(
                                () => adminApi.updateConfig({
                                  maintenanceMode: nextMaint,
                                  maintenanceMessage: sysConfig.maintenanceMessage
                                }),
                                nextMaint
                                  ? '🚨 Đã kích hoạt Chế Độ Bảo Trì trên Production!'
                                  : '✅ Đã tắt Chế Độ Bảo Trì — mở lại hệ thống!'
                              );
                            }
                          });
                        }}
                        className={`w-full py-3 rounded-2xl font-black border-2 transition cursor-pointer disabled:opacity-50 ${
                          sysConfig.maintenanceMode
                            ? 'bg-rose-600/30 border-rose-400 text-rose-100 animate-pulse'
                            : 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
                        }`}
                      >
                        {sysConfig.maintenanceMode ? '🚨 BẢO TRÌ ĐANG BẬT (Bấm Để Mở Lại)' : '✅ HỆ THỐNG ĐANG MỞ (Bấm Để Bật Bảo Trì)'}
                      </button>

                      <textarea
                        rows="2"
                        value={sysConfig.maintenanceMessage || ''}
                        onChange={(e) => setSysConfig((p) => ({ ...p, maintenanceMessage: e.target.value }))}
                        placeholder="Nội dung hiển thị trên màn hình bảo trì..."
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white font-medium"
                      />

                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={() =>
                          setConfirmState({
                            isOpen: true,
                            title: sysConfig.maintenanceMode ? 'Kích Hoạt Bảo Trì Production?' : 'Tắt Bảo Trì & Mở Lại Hệ Thống?',
                            description: sysConfig.maintenanceMode
                              ? 'Tất cả học viên và phụ huynh sẽ tạm thời nhìn thấy màn hình bảo trì cho đến khi bạn tắt lại chế độ này.'
                              : 'Hệ thống sẽ mở lại truy cập bình thường cho toàn bộ học viên và phụ huynh ngay lập tức.',
                            tone: sysConfig.maintenanceMode ? 'danger' : 'info',
                            onConfirm: () => {
                              setConfirmState((s) => ({ ...s, isOpen: false }));
                              runLiveMutation(
                                () => adminApi.updateConfig({
                                  maintenanceMode: sysConfig.maintenanceMode,
                                  maintenanceMessage: sysConfig.maintenanceMessage
                                }),
                                sysConfig.maintenanceMode
                                  ? '🚨 Đã kích hoạt Chế Độ Bảo Trì trên Production!'
                                  : '✅ Đã tắt Chế Độ Bảo Trì — mở lại hệ thống!'
                              );
                            }
                          })
                        }
                        className="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-black shadow cursor-pointer"
                      >
                        ⚡ Áp Dụng Trạng Thái Bảo Trì Live
                      </button>
                    </div>
                  </div>
                </div>

                {/* Live 15-Module Switchboard */}
                <section className="rounded-3xl border border-purple-500/30 bg-slate-900/90 p-5 space-y-4">
                  <div className="text-center space-y-1">
                    <h2 className="text-base sm:text-lg font-black font-heading text-white">
                      🎛️ Công Tắc Điều Khiển 15 Phân Hệ Toàn Hệ Thống (Live Switchboard)
                    </h2>
                    <p className="text-xs text-slate-400">
                      Bật/Tắt bất kỳ phân hệ nào ngay lập tức trên máy chủ Cloudflare — có hiệu lực thật với tất cả học viên.
                    </p>
                  </div>

                  <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {modulesList.map((mod) => (
                      <div
                        key={mod.moduleKey}
                        className={`p-4 rounded-2xl border flex flex-col items-center justify-between text-center gap-3 transition ${
                          mod.enabled
                            ? 'bg-slate-950/90 border-emerald-500/35'
                            : 'bg-rose-950/20 border-rose-500/40'
                        }`}
                      >
                        <div className="space-y-1">
                          <span className="inline-flex px-2.5 py-0.5 rounded-full bg-slate-800 text-[10px] font-mono-code text-cyan-300 font-bold">
                            {mod.moduleKey} • {mod.badge || mod.group}
                          </span>
                          <div className="text-sm font-black text-white">{mod.label}</div>
                        </div>

                        <button
                          type="button"
                          disabled={isSaving || mod.moduleKey === 'home'}
                          onClick={() =>
                            runLiveMutation(
                              () => adminApi.updateModule(mod.moduleKey, { enabled: !mod.enabled }),
                              `${!mod.enabled ? '🟢 Đã BẬT' : '🔴 Đã TẮT'} phân hệ "${mod.label}" trên Production!`
                            )
                          }
                          className={`w-full py-2 rounded-xl text-xs font-black transition cursor-pointer disabled:opacity-50 ${
                            mod.enabled
                              ? 'bg-emerald-600/25 hover:bg-rose-600/40 border border-emerald-400/50 text-emerald-200'
                              : 'bg-rose-600 hover:bg-emerald-600 text-white shadow'
                          }`}
                        >
                          {mod.moduleKey === 'home'
                            ? '🏠 Luôn Bật (Trang Lõi)'
                            : mod.enabled
                              ? '🟢 ĐANG BẬT (Bấm để Tắt)'
                              : '🔴 ĐANG TẮT (Bấm để Bật)'}
                        </button>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            )}

            {/* ══════════════════ TAB 3: LIVE ERROR TELEMETRY CENTER ══════════════════ */}
            {activeTab === 'errors' && (
              <div className="space-y-4">
                <div className="rounded-3xl border border-rose-500/35 bg-slate-900/90 p-5 flex flex-col items-center text-center gap-3">
                  <h2 className="text-lg font-black text-rose-200 font-heading">
                    🚨 Trung Tâm Giám Sát &amp; Xử Lý Lỗi Production ({errorGroups.length})
                  </h2>
                  <p className="text-xs text-slate-300 max-w-2xl">
                    Thu thập trực tiếp lỗi thực tế phát sinh từ trình duyệt Web &amp; iPhone của học viên qua <code>/api/v1/telemetry/errors</code>.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    {[
                      { id: 'all', label: `Tất cả (${errorGroups.length})` },
                      { id: 'open', label: `Đang mở (${openErrorsCount})` },
                      { id: 'resolved', label: `Đã xử lý (${errorGroups.filter((e) => e.status === 'resolved').length})` }
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setErrorFilter(f.id)}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-black cursor-pointer border ${
                          errorFilter === f.id ? 'bg-rose-600 text-white border-rose-400' : 'bg-slate-950 text-slate-300 border-slate-800'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => runLiveMutation(() => adminApi.clearResolvedErrors(), '🧹 Đã dọn sạch lỗi đã xử lý!')}
                      className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-white/10 cursor-pointer"
                    >
                      🧹 Dọn Lỗi Đã Xử Lý
                    </button>
                  </div>
                </div>

                {filteredErrors.length === 0 ? (
                  <div className="p-10 rounded-3xl bg-slate-900/80 border border-emerald-500/30 text-center space-y-2">
                    <div className="text-3xl">✨</div>
                    <div className="text-sm font-black text-emerald-300">Hệ Thống Đang Sạch Lỗi 100%!</div>
                    <p className="text-xs text-slate-400">Không có lỗi nào trong bộ lọc hiện tại.</p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {filteredErrors.map((err) => (
                      <div key={err.id} className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                            <span className="px-2 py-0.5 rounded-lg bg-rose-500/20 text-rose-300 border border-rose-400/40 font-mono-code text-[10px] font-black">
                              {err.error_code}
                            </span>
                            <span className="text-[10px] font-mono-code text-amber-300 font-bold">
                              ×{err.occurrence_count} lần • {err.severity}
                            </span>
                            <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black ${err.status === 'resolved' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-200'}`}>
                              {err.status === 'resolved' ? 'ĐÃ XỬ LÝ' : 'ĐANG MỞ'}
                            </span>
                          </div>
                          <div className="text-xs font-bold text-white break-words">{err.message}</div>
                          {err.proposal && <div className="text-[11px] text-cyan-300">💡 Đề xuất: {err.proposal}</div>}
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            runLiveMutation(
                              () => adminApi.updateErrorStatus(err.id, err.status === 'resolved' ? 'open' : 'resolved'),
                              '✅ Đã cập nhật trạng thái lỗi!'
                            )
                          }
                          className="px-3.5 py-2 rounded-xl bg-emerald-600/25 hover:bg-emerald-600/40 border border-emerald-400/40 text-emerald-200 text-xs font-black shrink-0 cursor-pointer"
                        >
                          {err.status === 'resolved' ? 'Mở Lại' : '✓ Đánh Dấu Đã Xử Lý'}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ══════════════════ TAB 4: USERS & RBAC ══════════════════ */}
            {activeTab === 'users' && (
              <div className="space-y-4">
                {/* DEDICATED PARENT <-> STUDENT LINKING MANAGER (MAX 3 STUDENTS PER PARENT) */}
                <div
                  data-admin-users-parent-link-panel="true"
                  className="rounded-3xl border-2 border-amber-400/50 bg-gradient-to-r from-[#281024] via-slate-900/95 to-[#161533] p-4 sm:p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-left">
                      <h3 className="text-sm sm:text-base font-black text-amber-200 flex items-center gap-1.5">
                        <span>👨‍👩‍👧</span>
                        <span>Gán Phụ Huynh ↔ Học Sinh (Tối Đa 3 Học Sinh / 1 Phụ Huynh)</span>
                      </h3>
                      <p className="text-[11px] text-slate-300">
                        Gán đúng con vào tài khoản Phụ Huynh để Phụ Huynh chỉ thấy &amp; quản lý chính xác tối đa 3 bé của gia đình mình.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          const r = await adminApi.listRoleStudentLinks();
                          if (Array.isArray(r?.links)) setRoleLinksList(r.links);
                        } catch {}
                      }}
                      className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-[11px] font-black text-amber-200 cursor-pointer"
                    >
                      🔄 Tải Danh Sách Gán ({roleLinksList.filter((l) => l.guardianRole === 'parent').length})
                    </button>
                  </div>

                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (!quickParentLinkForm.parentId || !quickParentLinkForm.studentId) return;
                      setSavingParentLink(true);
                      try {
                        const res = await adminApi.saveRoleStudentLink({
                          guardianUserId: quickParentLinkForm.parentId,
                          guardianRole: 'parent',
                          studentUserId: quickParentLinkForm.studentId,
                          relationLabel: quickParentLinkForm.relationLabel || 'Con yêu'
                        });
                        if (Array.isArray(res?.links)) setRoleLinksList(res.links);
                        addToast?.('👨‍👩‍👧 Đã gán Học Sinh vào tài khoản Phụ Huynh thành công!', 'success');
                        setQuickParentLinkForm((p) => ({ ...p, studentId: '' }));
                      } catch (err) {
                        addToast?.(`⚠️ ${err?.message || 'Mỗi Phụ Huynh chỉ được gán tối đa 3 Học Sinh!'}`, 'error');
                      } finally {
                        setSavingParentLink(false);
                      }
                    }}
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-xs"
                  >
                    <select
                      required
                      value={quickParentLinkForm.parentId}
                      onChange={(e) => setQuickParentLinkForm((p) => ({ ...p, parentId: e.target.value }))}
                      className="px-3 py-2 rounded-xl bg-slate-950 border border-amber-300/45 text-white font-bold"
                    >
                      <option value="">-- Chọn Tài Khoản Phụ Huynh --</option>
                      {usersList.filter((u) => u.role === 'parent').map((p) => {
                        const cnt = roleLinksList.filter((l) => l.guardianRole === 'parent' && String(l.guardianUserId) === String(p.id)).length;
                        return (
                          <option key={p.id} value={p.id} disabled={cnt >= 3}>
                            👨‍👩‍👧 {p.displayName} (@{p.username}) [{cnt}/3 con{cnt >= 3 ? ' - ĐÃ ĐỦ' : ''}]
                          </option>
                        );
                      })}
                    </select>

                    <select
                      required
                      value={quickParentLinkForm.studentId}
                      onChange={(e) => setQuickParentLinkForm((p) => ({ ...p, studentId: e.target.value }))}
                      className="px-3 py-2 rounded-xl bg-slate-950 border border-amber-300/45 text-white font-bold"
                    >
                      <option value="">-- Chọn Học Sinh (Con) --</option>
                      {usersList.filter((u) => u.role === 'student').map((s) => (
                        <option key={s.id} value={s.id}>
                          🎓 {s.displayName} (@{s.username}) · {s.level}
                        </option>
                      ))}
                    </select>

                    <input
                      type="text"
                      value={quickParentLinkForm.relationLabel}
                      onChange={(e) => setQuickParentLinkForm((p) => ({ ...p, relationLabel: e.target.value }))}
                      placeholder="Quan hệ (Con gái / Con trai / Con yêu)"
                      className="px-3 py-2 rounded-xl bg-slate-950 border border-amber-300/45 text-white font-bold"
                    />

                    <button
                      type="submit"
                      disabled={savingParentLink || !quickParentLinkForm.parentId || !quickParentLinkForm.studentId}
                      className="px-4 py-2 rounded-xl rose-btn-primary text-xs font-black cursor-pointer disabled:opacity-50"
                    >
                      {savingParentLink ? 'Đang gán...' : '+ Gán Con Cho Phụ Huynh'}
                    </button>
                  </form>

                  {roleLinksList.filter((l) => l.guardianRole === 'parent').length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 max-h-40 overflow-y-auto custom-scrollbar">
                      {roleLinksList
                        .filter((l) => l.guardianRole === 'parent')
                        .map((lnk) => {
                          const pCount = roleLinksList.filter((x) => x.guardianRole === 'parent' && String(x.guardianUserId) === String(lnk.guardianUserId)).length;
                          return (
                            <div key={lnk.id} className="px-3 py-2 rounded-xl bg-slate-950/85 border border-amber-300/25 flex items-center justify-between gap-2 text-[11px]">
                              <div className="min-w-0 truncate text-left">
                                <span className="font-black text-amber-300">PH ({pCount}/3) {lnk.guardianName || lnk.guardianUsername}</span>
                                <span className="text-slate-400 mx-1">→</span>
                                <span className="font-black text-white">🎓 {lnk.studentName || lnk.studentUsername}</span>
                              </div>
                              <button
                                type="button"
                                onClick={async () => {
                                  try {
                                    const r = await adminApi.deleteRoleStudentLink(lnk.id);
                                    if (Array.isArray(r?.links)) setRoleLinksList(r.links);
                                    addToast?.('🗑️ Đã gỡ liên kết con khỏi phụ huynh.', 'info');
                                  } catch {}
                                }}
                                className="p-1 rounded-lg bg-rose-500/20 text-rose-200 cursor-pointer shrink-0"
                                title="Gỡ liên kết"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          );
                        })}
                    </div>
                  )}
                </div>

                <div className="rounded-3xl border border-cyan-500/35 bg-slate-900/90 p-5 space-y-4 text-center">
                  <div className="space-y-1">
                    <h2 className="text-lg font-black text-cyan-200 font-heading">
                      👥 Quản Lý &amp; Cấp Phát Tài Khoản Học Viên ({filteredUsers.length}/{usersList.length})
                    </h2>
                    <p className="text-[11px] text-slate-300">
                      🔒 Tự đăng ký đã tắt • Chỉ Admin tạo &amp; cấp tài khoản • Mật khẩu mã hóa PBKDF2 &amp; ẩn hoàn toàn • Mặc định tối đa {sysConfig.defaultMaxDevices || 5} thiết bị/tài khoản
                    </p>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                    <div className="p-2 rounded-2xl bg-slate-950 border border-emerald-400/30">
                      <div className="font-mono-code font-black text-emerald-300 text-base">{securitySummary.totalActiveSessions ?? 0}</div>
                      <div className="text-[10px] text-slate-400">Thiết bị đang online</div>
                    </div>
                    <div className="p-2 rounded-2xl bg-slate-950 border border-amber-400/30">
                      <div className="font-mono-code font-black text-amber-300 text-base">{securitySummary.pendingPasswordChangeCount ?? usersList.filter((u) => u.mustChangePassword).length}</div>
                      <div className="text-[10px] text-slate-400">Chờ đổi MK lần đầu</div>
                    </div>
                    <div className="p-2 rounded-2xl bg-slate-950 border border-rose-400/30">
                      <div className="font-mono-code font-black text-rose-300 text-base">{(securitySummary.lockedUsersCount ?? 0) + (securitySummary.suspendedUsersCount ?? 0)}</div>
                      <div className="text-[10px] text-slate-400">Đang khóa / tạm ngưng</div>
                    </div>
                    <div className="p-2 rounded-2xl bg-slate-950 border border-orange-400/30">
                      <div className="font-mono-code font-black text-orange-300 text-base">{securitySummary.blockedMaxDevices24h ?? 0}</div>
                      <div className="text-[10px] text-slate-400">Bị chặn &gt;5 thiết bị (24h)</div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <div className="relative flex-1 min-w-[200px]">
                      <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={userSearch}
                        onChange={(e) => setUserSearch(e.target.value)}
                        placeholder="Tìm theo tên, username, email hoặc lớp..."
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                      />
                    </div>
                    <select
                      value={userRoleFilter}
                      onChange={(e) => setUserRoleFilter(e.target.value)}
                      className="px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white font-bold"
                    >
                      <option value="all">Tất cả vai trò</option>
                      <option value="student">Học Viên (Student)</option>
                      <option value="parent">Phụ Huynh (Parent)</option>
                      <option value="teacher">Giảng Viên (Teacher)</option>
                      <option value="admin">Super Admin</option>
                    </select>
                    <select
                      value={userStageFilter}
                      onChange={(e) => setUserStageFilter(e.target.value)}
                      className="px-3 py-2.5 rounded-xl bg-slate-950 border border-pink-400/45 text-xs text-pink-100 font-bold"
                    >
                      <option value="all">🎓 Tất cả 4 Cấp Độ</option>
                      {LEARNER_STAGES_CATALOG.map((st) => (
                        <option key={st.id} value={st.id}>{st.icon} {st.shortLabel}</option>
                      ))}
                    </select>
                    <select
                      value={userStatusFilter}
                      onChange={(e) => setUserStatusFilter(e.target.value)}
                      className="px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white font-bold"
                    >
                      <option value="all">Mọi trạng thái</option>
                      <option value="active">🟢 Hoạt động</option>
                      <option value="must_change">🔐 Chờ đổi MK</option>
                      <option value="locked">🔒 Bị khóa sai MK</option>
                      <option value="suspended">⛔ Tạm khóa</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        const csv = toCsvString(
                          ['ID', 'Username', 'DisplayName', 'Email', 'Role', 'LearnerStage', 'Status', 'Class', 'Level', 'Stars', 'ActiveDevices', 'MaxDevices', 'MustChangePassword', 'LoginCount', 'LastLoginDevice', 'LastActiveAt', 'CreatedAt'],
                          filteredUsers.map((u) => [u.id, u.username, u.displayName, u.email, u.role, sanitizeLearnerStage(u.learnerStage, u.age, u.ageGroup), u.status, u.className, u.level, u.stars, u.activeSessionsCount ?? 0, u.maxDevices ?? 5, u.mustChangePassword, u.loginCount ?? 0, u.lastLoginDevice, u.lastActiveAt, u.createdAt])
                        );
                        downloadTextFile(`users_export_${Date.now()}.csv`, csv, 'text/csv;charset=utf-8');
                        addToast?.('📥 Đã xuất danh sách tài khoản CSV (không kèm mật khẩu)!', 'success');
                      }}
                      className="px-3 py-2.5 rounded-xl bg-emerald-600/25 border border-emerald-400/40 text-emerald-200 font-black text-xs cursor-pointer flex items-center gap-1"
                    >
                      <Download className="h-3.5 w-3.5" /> CSV
                    </button>
                    <button
                      type="button"
                      onClick={() => setBulkCreateOpen(true)}
                      className="px-3.5 py-2.5 rounded-xl bg-indigo-600/35 hover:bg-indigo-600/55 border border-indigo-400/45 text-indigo-100 font-black text-xs cursor-pointer flex items-center gap-1.5"
                    >
                      <Upload className="h-3.5 w-3.5" /> Cấp Hàng Loạt
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingItem(null);
                        setFormUser({ username: '', displayName: '', email: '', password: '', role: 'student', age: 7, ageGroup: '1-11', learnerStage: 'stage_1_kids', stagePermissions: { theoryMode: 'kids_alphabet_only' }, className: '', stars: 0, level: 'L1', streak: 0, parentPhone: '', pinCode: '', status: 'active', maxDevices: sysConfig.defaultMaxDevices || 5, mustChangePassword: true, notes: '', expiresAt: '' });
                        setModalType('user');
                      }}
                      className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-black text-xs shadow cursor-pointer flex items-center justify-center gap-1.5 shrink-0"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Tạo &amp; Cấp Tài Khoản</span>
                    </button>
                  </div>
                </div>

                <div data-even-grid="true" className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3.5">
                  {filteredUsers.map((usr) => (
                    <div
                      key={usr.id}
                      className={`p-4 rounded-3xl bg-slate-900/90 border flex flex-col justify-between gap-3 text-center shadow-lg ${
                        usr.status === 'active' && !usr.isLocked ? 'border-cyan-500/30' : 'border-rose-500/45 bg-rose-950/15'
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-center gap-1.5 flex-wrap">
                          <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-200 border border-indigo-400/35 text-[10px] font-black uppercase">
                            {usr.role}
                          </span>
                          {usr.role === 'student' && (() => {
                            const sm = getStageMeta(usr.learnerStage, usr.age, usr.ageGroup);
                            return (
                              <span className={`px-2 py-0.5 rounded-full border text-[9.5px] font-black ${sm.badgeCls}`}>
                                {sm.icon} {sm.shortLabel}
                              </span>
                            );
                          })()}
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black ${usr.status === 'active' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/25 text-rose-200'}`}>
                            {usr.status === 'active' ? '🟢 ACTIVE' : '⛔ SUSPENDED'}
                          </span>
                          {usr.mustChangePassword && (
                            <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-200 border border-amber-400/40 text-[9.5px] font-black">
                              🔐 Chờ đổi MK
                            </span>
                          )}
                          {usr.isLocked && (
                            <span className="px-2 py-0.5 rounded-full bg-rose-600/30 text-rose-100 text-[9.5px] font-black">
                              🔒 Khóa tạm
                            </span>
                          )}
                          {usr.className && (
                            <span className="px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-200 text-[9.5px] font-bold">
                              {usr.className}
                            </span>
                          )}
                        </div>
                        <div className="text-base font-black text-white">{usr.displayName}</div>
                        <div className="text-[11px] font-mono-code text-slate-400 break-all">@{usr.username} • {usr.email}</div>
                        {usr.role === 'parent' && (() => {
                          const kids = roleLinksList.filter((l) => l.guardianRole === 'parent' && String(l.guardianUserId) === String(usr.id));
                          return (
                            <div className="mt-1 px-2.5 py-1 rounded-xl bg-amber-500/15 border border-amber-300/40 text-[10.5px] font-bold text-amber-200">
                              👨‍👩‍👧 Đang quản lý {kids.length}/3 con{kids.length > 0 ? `: ${kids.map((k) => k.studentName || k.studentUsername).join(', ')}` : ' (Chưa gán)'}
                            </div>
                          );
                        })()}
                        {usr.role === 'student' && (() => {
                          const parents = roleLinksList.filter((l) => l.guardianRole === 'parent' && String(l.studentUserId) === String(usr.id));
                          if (!parents.length) return null;
                          return (
                            <div className="mt-1 px-2.5 py-1 rounded-xl bg-pink-500/15 border border-pink-300/40 text-[10.5px] font-bold text-pink-200">
                              👨‍👩‍👧 Phụ huynh: {parents.map((p) => p.guardianName || p.guardianUsername).join(', ')}
                            </div>
                          );
                        })()}
                      </div>

                      <div className="grid grid-cols-3 gap-2 p-2.5 rounded-2xl bg-slate-950/90 border border-white/5 text-[11px] font-mono-code">
                        <div>
                          <div className="text-slate-400 text-[9px] uppercase">Thiết bị</div>
                          <div className={`font-black ${(usr.activeSessionsCount ?? 0) >= (usr.maxDevices ?? 5) ? 'text-rose-300' : 'text-cyan-300'}`}>
                            {usr.activeSessionsCount ?? 0}/{usr.maxDevices ?? 5}
                          </div>
                        </div>
                        <div>
                          <div className="text-slate-400 text-[9px] uppercase">Level / ⭐</div>
                          <div className="font-black text-amber-300">{usr.level} • {usr.stars}</div>
                        </div>
                        <div>
                          <div className="text-slate-400 text-[9px] uppercase">Mật khẩu</div>
                          <div className="font-black text-emerald-300" title="Đã mã hóa PBKDF2-SHA256 & ẩn hoàn toàn">
                            ••••••••
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        data-admin-user-vip-card-btn="true"
                        onClick={() =>
                          setCredentialSlip({
                            title: `Thẻ Thông Tin Tài Khoản VIP — ${usr.displayName || usr.username}`,
                            items: [{ user: usr }]
                          })
                        }
                        className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-pink-500/30 via-purple-500/30 to-cyan-500/30 hover:brightness-115 border border-pink-300/55 text-white text-[11px] font-black cursor-pointer flex items-center justify-center gap-1.5 transition"
                      >
                        <span>🪪</span>
                        <span>Thẻ VIP • Xuất Ảnh PNG HD / QR / Word / Zalo</span>
                      </button>

                      <div className="grid grid-cols-3 gap-1.5 pt-1">
                        <button
                          type="button"
                          onClick={() => setInspectingUserId(usr.id)}
                          className="py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/35 text-cyan-200 text-[10.5px] font-black cursor-pointer flex items-center justify-center gap-1"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>Chi tiết</span>
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            if (!window.confirm(`Cấp lại mật khẩu tạm mới (ngẫu nhiên) cho @${usr.username}? Tất cả thiết bị cũ sẽ bị đăng xuất.`)) return;
                            try {
                              const res = await adminApi.resetUserPassword(usr.id, { mustChangePassword: true });
                              await loadFullSync(true);
                              if (res.oneTimeTemporaryPassword) {
                                setCredentialSlip({
                                  title: `Cấp Lại Mật Khẩu Tạm — @${usr.username}`,
                                  items: [{ user: res.user || usr, oneTimeTemporaryPassword: res.oneTimeTemporaryPassword }]
                                });
                              }
                            } catch (err) {
                              addToast?.(`❌ ${err.message}`, 'error');
                            }
                          }}
                          className="py-2 rounded-xl bg-orange-500/20 hover:bg-orange-500/35 text-orange-200 text-[10.5px] font-black cursor-pointer flex items-center justify-center gap-1"
                        >
                          <KeyRound className="h-3.5 w-3.5" />
                          <span>Đổi MK tạm</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingItem(usr);
                            setFormUser({ ...usr, password: '', pinCode: '' });
                            setModalType('user');
                          }}
                          className="py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 text-amber-200 text-[10.5px] font-black cursor-pointer flex items-center justify-center gap-1"
                        >
                          <Edit className="h-3.5 w-3.5" />
                          <span>Sửa</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedLearnerId(usr.id);
                            setActiveTab('level_controls');
                          }}
                          className="py-2 rounded-xl bg-purple-500/20 hover:bg-purple-500/35 text-purple-200 text-[10.5px] font-black cursor-pointer flex items-center justify-center gap-1"
                        >
                          <ShieldCheck className="h-3.5 w-3.5" />
                          <span>L1–L6</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const willUnlock = usr.status !== 'active' || usr.isLocked;
                            if (willUnlock) {
                              runLiveMutation(() => adminApi.unlockUser(usr.id), `🔓 Đã mở khóa tài khoản @${usr.username}!`);
                            } else if (window.confirm(`Tạm khóa tài khoản @${usr.username} và đăng xuất mọi thiết bị?`)) {
                              runLiveMutation(() => adminApi.saveUser({ id: usr.id, status: 'suspended' }), `⛔ Đã tạm khóa @${usr.username}!`);
                            }
                          }}
                          className={`py-2 rounded-xl text-[10.5px] font-black cursor-pointer flex items-center justify-center gap-1 ${
                            usr.status !== 'active' || usr.isLocked
                              ? 'bg-emerald-500/20 hover:bg-emerald-500/35 text-emerald-200'
                              : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                          }`}
                        >
                          {usr.status !== 'active' || usr.isLocked ? <Unlock className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
                          <span>{usr.status !== 'active' || usr.isLocked ? 'Mở khóa' : 'Khóa'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`Chuyển tài khoản "${usr.displayName}" vào Thùng Rác?`)) {
                              runLiveMutation(() => adminApi.deleteUser(usr.id), `🗑️ Đã chuyển "${usr.displayName}" vào Thùng Rác!`);
                            }
                          }}
                          className="py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/35 text-rose-200 text-[10.5px] font-black cursor-pointer flex items-center justify-center gap-1"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Xóa</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'sessions_security' && (
              <AdminSessionsAndLogsPanel
                usersList={usersList}
                securitySummary={securitySummary}
                onRefreshSnapshot={() => loadFullSync(true)}
                addToast={addToast}
              />
            )}

            {/* ══════════════════ TAB 5: LEVEL CONTROLS L1-L6 ══════════════════ */}
            {activeTab === 'level_controls' && (
              <div className="space-y-4">
                <div className="rounded-3xl border border-purple-500/35 bg-slate-900/90 p-5 text-center space-y-4">
                  <h2 className="text-lg font-black text-white font-heading">
                    🛡️ Ma Trận Quản Lý Khóa Cấp Độ L1–L6 (Lưu Trực Tiếp SQLite)
                  </h2>
                  <div className="flex flex-wrap items-center justify-center gap-2.5">
                    <select
                      value={selectedLearnerId}
                      onChange={(e) => setSelectedLearnerId(e.target.value)}
                      className="px-4 py-2.5 rounded-xl bg-slate-950 border border-cyan-500/40 text-cyan-200 text-xs font-black cursor-pointer"
                    >
                      <option value="global">🌐 Toàn Bộ Hệ Thống (Mặc Định Global)</option>
                      {usersList.map((u) => (
                        <option key={u.id} value={u.id}>👤 {u.displayName} (@{u.username})</option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() =>
                        runLiveMutation(
                          () => adminApi.updateLearnerLevels(selectedLearnerId, { L1: true, L2: true, L3: true, L4: true, L5: true, L6: true }, true),
                          '🔓 Đã MỞ KHÓA toàn bộ 6 cấp độ L1–L6 trên Production!'
                        )
                      }
                      className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs cursor-pointer flex items-center gap-1.5"
                    >
                      <Unlock className="h-3.5 w-3.5" />
                      <span>Mở Tất Cả 6 Cấp</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        runLiveMutation(
                          () => adminApi.updateLearnerLevels(selectedLearnerId, { L1: true, L2: false, L3: false, L4: false, L5: false, L6: false }, false),
                          '🔒 Đã đặt lại Khóa Theo Lộ Trình (Chỉ mở L1)!'
                        )
                      }
                      className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-rose-400/40 text-rose-200 font-black text-xs cursor-pointer flex items-center gap-1.5"
                    >
                      <Lock className="h-3.5 w-3.5" />
                      <span>Chỉ Mở L1</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab('arena_control')}
                      className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-pink-500 to-indigo-600 hover:brightness-110 text-white font-black text-xs cursor-pointer flex items-center gap-1.5 shadow"
                    >
                      <Gamepad2 className="h-3.5 w-3.5" />
                      <span>Mở Quản Lý 300 Ải & 8 Siêu Game →</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        runLiveMutation(
                          () => adminApi.updateConfig({ overrideAutoProgression: !sysConfig.overrideAutoProgression }),
                          `⚡ Đã ${!sysConfig.overrideAutoProgression ? 'BẬT' : 'TẮT'} bỏ qua ràng buộc chuyển cấp!`
                        )
                      }
                      className={`px-4 py-2.5 rounded-xl font-black text-xs cursor-pointer border ${
                        sysConfig.overrideAutoProgression
                          ? 'bg-amber-400 text-slate-950 border-amber-200'
                          : 'bg-slate-950 text-slate-300 border-slate-700'
                      }`}
                    >
                      {sysConfig.overrideAutoProgression ? '⚡ Bypass Ràng Buộc: BẬT' : '🔒 Bypass Ràng Buộc: TẮT'}
                    </button>
                  </div>
                </div>

                <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                  {LEVEL_CARDS_META.map((lvl) => {
                    const isUnlocked = Boolean(activeLevelLocks[lvl.id]);
                    return (
                      <div key={lvl.id} className={`p-5 rounded-3xl border-2 ${lvl.border} flex flex-col items-center justify-between text-center gap-4 shadow-xl`}>
                        <div className="space-y-1.5">
                          <span className="text-4xl block">{lvl.icon}</span>
                          <div className="text-base font-black text-white">{lvl.title}</div>
                          <div className="text-xs font-mono-code text-slate-300">{lvl.age} • {lvl.words} Từ Vựng</div>
                          <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-black ${
                            isUnlocked ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/45' : 'bg-rose-500/20 text-rose-200 border border-rose-400/45'
                          }`}>
                            {isUnlocked ? <Unlock className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
                            <span>{isUnlocked ? 'ĐANG MỞ KHÓA' : 'ĐANG KHÓA'}</span>
                          </span>
                        </div>

                        <button
                          type="button"
                          disabled={isSaving}
                          onClick={() => {
                            const nextLocks = { ...activeLevelLocks, [lvl.id]: !isUnlocked };
                            runLiveMutation(
                              () => adminApi.updateLearnerLevels(selectedLearnerId, nextLocks, sysConfig.overrideAutoProgression),
                              `${!isUnlocked ? '🔓 Đã MỞ KHÓA' : '🔒 Đã KHÓA'} cấp độ ${lvl.id}!`
                            );
                          }}
                          className={`w-full py-2.5 rounded-xl font-black text-xs transition cursor-pointer flex items-center justify-center gap-1.5 shadow ${
                            isUnlocked ? 'bg-rose-600 hover:bg-rose-500 text-white' : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                          }`}
                        >
                          {isUnlocked ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
                          <span>{isUnlocked ? `Khóa Cấp ${lvl.id}` : `Mở Khóa Cấp ${lvl.id}`}</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ══════════════════ TAB 5B: ADMIN SUPER ARENA CONTROL ══════════════════ */}
            {activeTab === 'arena_control' && (
              <AdminArenaControlPanel
                arenaConfig={arenaConfig}
                usersList={usersList}
                isSaving={isSaving}
                runLiveMutation={runLiveMutation}
              />
            )}

            {/* ══════════════════ TAB 6: HOMEWORK GRADING ══════════════════ */}
            {activeTab === 'homework' && (
              <div className="space-y-4">
                <div className="rounded-3xl border border-indigo-500/35 bg-slate-900/90 p-5 text-center space-y-3">
                  <h2 className="text-lg font-black text-indigo-200 font-heading">
                    📝 Giao Bài Tập &amp; Chấm Điểm Học Viên ({filteredHomework.length})
                  </h2>
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    {[
                      { id: 'all', label: `Tất cả (${homeworkList.length})` },
                      { id: 'pending', label: `⏳ Chờ chấm (${homeworkList.filter((h) => h.status === 'pending').length})` },
                      { id: 'graded', label: `✅ Đã chấm (${homeworkList.filter((h) => h.status === 'graded').length})` }
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setHomeworkFilter(f.id)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-black cursor-pointer border ${
                          homeworkFilter === f.id ? 'bg-indigo-600 text-white border-indigo-400' : 'bg-slate-950 text-slate-300 border-slate-800'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => {
                        setEditingItem(null);
                        const defaultStudent = usersList.find((u) => String(u?.role || '').toLowerCase() === 'student')?.displayName || '';
                        setFormHomework({ studentName: defaultStudent, level: 'L1', assignment: '', score: 0, feedback: '', status: 'pending' });
                        setModalType('homework');
                      }}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-black text-xs shadow cursor-pointer flex items-center gap-1.5"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Giao Bài Tập Mới</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {filteredHomework.map((hw) => (
                    <div key={hw.id} className="p-4 rounded-3xl bg-slate-900/90 border border-slate-800 flex flex-col justify-between gap-3 text-center">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-center gap-2 flex-wrap">
                          <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-200 text-[10px] font-black">{hw.level}</span>
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black ${hw.status === 'graded' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-200'}`}>
                            {hw.status === 'graded' ? `✅ ${hw.score} ĐIỂM` : '⏳ CHỜ CHẤM'}
                          </span>
                        </div>
                        <div className="text-sm font-black text-white">{hw.studentName}</div>
                        <div className="text-xs font-bold text-cyan-300">{hw.assignment}</div>
                        <div className="text-xs text-slate-400 italic">"{hw.feedback || 'Chưa có nhận xét'}"</div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => { setEditingItem(hw); setFormHomework({ ...hw }); setModalType('homework'); }}
                          className="py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 text-amber-200 text-xs font-black cursor-pointer"
                        >
                          ✏️ Chấm / Sửa
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm('Xóa bài tập này vào Thùng Rác?')) {
                              runLiveMutation(() => adminApi.deleteHomework(hw.id), '🗑️ Đã chuyển bài tập vào Thùng Rác!');
                            }
                          }}
                          className="py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/35 text-rose-200 text-xs font-black cursor-pointer"
                        >
                          🗑️ Xóa
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ══════════════════ TAB 7: LIVE ENGLISH 3D VOCAB CMS ══════════════════ */}
            {activeTab === 'vocab_en' && (
              <div className="space-y-4">
                <div className="rounded-3xl border border-cyan-500/35 bg-slate-900/90 p-5 text-center space-y-3.5">
                  <h2 className="text-lg font-black text-cyan-200 font-heading">
                    🇬🇧 Quản Lý Toàn Bộ Kho Từ Vựng Anh 3D ({filteredEnVocab.length.toLocaleString('en-US')} / {mergedEnVocab.length.toLocaleString('en-US')} Từ)
                  </h2>
                  <p className="text-xs text-slate-300">
                    Thêm mới, sửa bất kỳ từ nào trong 1,500+ từ gốc hoặc ẩn từ — thay đổi có hiệu lực ngay trên toàn bộ học viên!
                  </p>

                  <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
                    <div className="relative flex-1 w-full">
                      <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={vocabSearch}
                        onChange={(e) => { setVocabSearch(e.target.value); setVocabPage(1); }}
                        placeholder="Tìm từ tiếng Anh, IPA hoặc nghĩa tiếng Việt..."
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                      />
                    </div>
                    <select
                      value={vocabLevelFilter}
                      onChange={(e) => { setVocabLevelFilter(e.target.value); setVocabPage(1); }}
                      className="w-full sm:w-36 px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white font-bold"
                    >
                      <option value="ALL">Mọi Level</option>
                      {COURSE_LEVELS.map((l) => <option key={l.id} value={l.id}>{l.id}</option>)}
                    </select>
                    <button
                      type="button"
                      onClick={() => { setVocabOnlyLive((p) => !p); setVocabPage(1); }}
                      className={`w-full sm:w-auto px-3.5 py-2.5 rounded-xl text-xs font-black border cursor-pointer shrink-0 ${
                        vocabOnlyLive ? 'bg-amber-500/25 border-amber-400 text-amber-200' : 'bg-slate-950 border-slate-700 text-slate-300'
                      }`}
                    >
                      ✨ Chỉ Từ Sửa/Thêm Live ({vocabOverrides.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingItem(null);
                        setFormVocab({ word: '', ipa: '', vietnamesePhonetic: '', meaning: '', level: 'L1', category: 'Custom', ageGroup: '3-6', image: '🌟', example: '', exampleVi: '', difficulty: 'Medium' });
                        setModalType('vocab');
                      }}
                      className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 text-white font-black text-xs shadow cursor-pointer flex items-center justify-center gap-1.5 shrink-0"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Thêm Từ Mới Live</span>
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto rounded-3xl border border-cyan-500/25 bg-slate-950">
                  <table className="w-full text-left text-xs text-slate-200">
                    <thead className="bg-slate-900 text-cyan-300 uppercase text-[10px] font-black border-b border-cyan-500/25">
                      <tr>
                        <th className="p-3 text-center">Icon</th>
                        <th className="p-3">Từ Tiếng Anh</th>
                        <th className="p-3">IPA / Việt Bồi</th>
                        <th className="p-3">Nghĩa Tiếng Việt</th>
                        <th className="p-3">Level • Nguồn</th>
                        <th className="p-3 text-center">Thao Tác Live</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80">
                      {pagedEnVocab.map((item) => (
                        <tr key={item.id || item.word} className="hover:bg-cyan-950/25 transition">
                          <td className="p-2.5">
                            <div className="flex justify-center">
                              <VocabSmartIcon item={item} image={item.image || item.imageEmoji} className="w-9 h-9 text-2xl" animate={false} />
                            </div>
                          </td>
                          <td className="p-2.5 font-black text-white">
                            <div className="inline-flex items-center justify-center gap-1.5">
                              <span>{item.word}</span>
                              <CopyVocabButton item={item} addToast={addToast} iconClassName="h-3 w-3" />
                            </div>
                          </td>
                          <td className="p-2.5 font-mono-code text-cyan-300">{item.ipa || `/${item.word}/`}</td>
                          <td className="p-2.5 text-amber-300 font-bold">{item.meaning || item.meaning_vi}</td>
                          <td className="p-2.5">
                            <span className="px-2 py-0.5 rounded-lg bg-slate-800 text-purple-200 font-mono-code text-[10px] font-bold">
                              {item.level || 'L1'}
                            </span>
                            {(item.isLiveAdded || item.isLiveEdited) && (
                              <span className="ml-1 px-2 py-0.5 rounded-lg bg-emerald-500/20 text-emerald-300 text-[10px] font-black">LIVE</span>
                            )}
                          </td>
                          <td className="p-2.5">
                            <div className="inline-flex items-center justify-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingItem(item);
                                  setFormVocab({
                                    id: item.id,
                                    word: item.word || '',
                                    ipa: item.ipa || '',
                                    vietnamesePhonetic: item.vietnamesePhonetic || '',
                                    meaning: item.meaning || item.meaning_vi || '',
                                    level: item.level || 'L1',
                                    category: item.category || 'Custom',
                                    ageGroup: item.ageGroup || '3-6',
                                    image: item.image || item.imageEmoji || '🌟',
                                    example: item.example || '',
                                    exampleVi: item.exampleVi || item.example_vi || '',
                                    difficulty: item.difficulty || 'Medium'
                                  });
                                  setModalType('vocab');
                                }}
                                className="px-2.5 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/40 text-amber-200 font-bold cursor-pointer"
                              >
                                ✏️ Sửa
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  if (window.confirm(`Ẩn/Xóa từ "${item.word}" khỏi kho từ vựng thật?`)) {
                                    runLiveMutation(
                                      () => adminApi.saveVocab({ id: item.id, word: item.word, action: 'delete' }),
                                      `🗑️ Đã ẩn/xóa từ "${item.word}" trên hệ thống thật!`
                                    );
                                  }
                                }}
                                className="px-2.5 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/40 text-rose-200 font-bold cursor-pointer"
                              >
                                🗑️ Ẩn/Xóa
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Centered Pagination */}
                <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
                  <button
                    type="button"
                    disabled={safeVocabPage <= 1}
                    onClick={() => setVocabPage((p) => Math.max(1, p - 1))}
                    className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 disabled:opacity-40 font-bold cursor-pointer"
                  >
                    ← Trang Trước
                  </button>
                  <span className="px-3 py-1.5 rounded-xl bg-slate-950 border border-cyan-500/30 font-mono-code text-cyan-200 font-bold">
                    Trang {safeVocabPage} / {vocabTotalPages}
                  </span>
                  <button
                    type="button"
                    disabled={safeVocabPage >= vocabTotalPages}
                    onClick={() => setVocabPage((p) => Math.min(vocabTotalPages, p + 1))}
                    className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 disabled:opacity-40 font-bold cursor-pointer"
                  >
                    Trang Sau →
                  </button>
                </div>
              </div>
            )}

            {/* ══════════════════ TAB 8: LIVE CHINESE HSK DICTIONARY CMS ══════════════════ */}
            {activeTab === 'vocab_zh' && (
              <div className="space-y-4">
                <div className="rounded-3xl border border-rose-500/35 bg-slate-900/90 p-5 text-center space-y-3.5">
                  <h2 className="text-lg font-black text-rose-200 font-heading">
                    🇨🇳 Quản Lý Từ Điển Tiếng Trung HSK ({filteredZhVocab.length.toLocaleString('en-US')} Từ)
                  </h2>
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
                    <div className="relative flex-1 w-full">
                      <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={zhSearch}
                        onChange={(e) => { setZhSearch(e.target.value); setZhPage(1); }}
                        placeholder="Tìm chữ Hán, Pinyin, Hán-Việt hoặc nghĩa tiếng Việt..."
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                      />
                    </div>
                    <select
                      value={zhHskFilter}
                      onChange={(e) => { setZhHskFilter(e.target.value); setZhPage(1); }}
                      className="w-full sm:w-36 px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white font-bold"
                    >
                      <option value="ALL">Mọi HSK</option>
                      {[1, 2, 3, 4, 5, 6].map((h) => <option key={h} value={h}>HSK {h}</option>)}
                    </select>
                    <button
                      type="button"
                      onClick={() => { setZhOnlyLive((p) => !p); setZhPage(1); }}
                      className={`w-full sm:w-auto px-3.5 py-2.5 rounded-xl text-xs font-black border cursor-pointer shrink-0 ${
                        zhOnlyLive ? 'bg-amber-500/25 border-amber-400 text-amber-200' : 'bg-slate-950 border-slate-700 text-slate-300'
                      }`}
                    >
                      ✨ Sửa/Thêm Live ({chineseOverrides.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingItem(null);
                        setFormChinese({ hanzi: '', traditional: '', pinyin: '', hanViet: '', meaning: '', hsk: 1, category: 'HSK Live', strokes: 6, exampleZh: '', examplePinyin: '', exampleVi: '' });
                        setModalType('chinese');
                      }}
                      className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-gradient-to-r from-rose-500 to-amber-500 text-white font-black text-xs shadow cursor-pointer flex items-center justify-center gap-1.5 shrink-0"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Thêm Từ HSK Live</span>
                    </button>
                  </div>
                </div>

                {zhDbLoading ? (
                  <div className="p-10 rounded-3xl bg-slate-900/80 text-center text-xs text-slate-300">
                    ⏳ Đang nạp 2,310+ từ điển HSK...
                  </div>
                ) : (
                  <>
                    <div className="overflow-x-auto rounded-3xl border border-rose-500/25 bg-slate-950">
                      <table className="w-full text-center text-xs text-slate-200">
                        <thead className="bg-slate-900 text-rose-300 uppercase text-[10px] font-black border-b border-rose-500/25">
                          <tr>
                            <th className="p-3">Chữ Hán</th>
                            <th className="p-3">Pinyin</th>
                            <th className="p-3">Hán–Việt</th>
                            <th className="p-3">Nghĩa Tiếng Việt</th>
                            <th className="p-3">HSK • Nguồn</th>
                            <th className="p-3">Thao Tác Live</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/80">
                          {pagedZhVocab.map((item) => (
                            <tr key={item.id || item.hanzi} className="hover:bg-rose-950/20 transition">
                              <td className="p-2.5 text-lg font-black text-white">{item.hanzi}</td>
                              <td className="p-2.5 font-mono-code text-amber-300 font-bold">{item.pinyin}</td>
                              <td className="p-2.5 text-rose-300 font-bold uppercase">{item.hanViet}</td>
                              <td className="p-2.5 text-slate-200 font-semibold">{item.meaning}</td>
                              <td className="p-2.5">
                                <span className="px-2 py-0.5 rounded-lg bg-rose-500/20 text-rose-200 font-mono-code text-[10px] font-black">HSK {item.hsk}</span>
                                {(item.isLiveAdded || item.isLiveEdited) && (
                                  <span className="ml-1 px-2 py-0.5 rounded-lg bg-emerald-500/20 text-emerald-300 text-[10px] font-black">LIVE</span>
                                )}
                              </td>
                              <td className="p-2.5">
                                <div className="inline-flex items-center justify-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingItem(item);
                                      setFormChinese({
                                        id: item.id,
                                        hanzi: item.hanzi || '',
                                        traditional: item.traditional || item.hanzi || '',
                                        pinyin: item.pinyin || '',
                                        hanViet: item.hanViet || '',
                                        meaning: item.meaning || '',
                                        hsk: item.hsk || 1,
                                        category: item.category || item.topic || 'HSK Live',
                                        strokes: item.strokes || 6,
                                        exampleZh: item.exampleZh || item.example?.zh || '',
                                        examplePinyin: item.examplePinyin || item.example?.pinyin || '',
                                        exampleVi: item.exampleVi || item.example?.vi || ''
                                      });
                                      setModalType('chinese');
                                    }}
                                    className="px-2.5 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/40 text-amber-200 font-bold cursor-pointer"
                                  >
                                    ✏️ Sửa
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (window.confirm(`Ẩn/Xóa từ HSK "${item.hanzi}" khỏi từ điển thật?`)) {
                                        runLiveMutation(
                                          () => adminApi.saveChinese({ id: item.id, hanzi: item.hanzi, action: 'delete' }),
                                          `🗑️ Đã ẩn/xóa từ "${item.hanzi}"!`
                                        );
                                      }
                                    }}
                                    className="px-2.5 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/40 text-rose-200 font-bold cursor-pointer"
                                  >
                                    🗑️ Xóa
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
                      <button
                        type="button"
                        disabled={safeZhPage <= 1}
                        onClick={() => setZhPage((p) => Math.max(1, p - 1))}
                        className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 disabled:opacity-40 font-bold cursor-pointer"
                      >
                        ← Trang Trước
                      </button>
                      <span className="px-3 py-1.5 rounded-xl bg-slate-950 border border-rose-500/30 font-mono-code text-rose-200 font-bold">
                        Trang {safeZhPage} / {zhTotalPages}
                      </span>
                      <button
                        type="button"
                        disabled={safeZhPage >= zhTotalPages}
                        onClick={() => setZhPage((p) => Math.min(zhTotalPages, p + 1))}
                        className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 disabled:opacity-40 font-bold cursor-pointer"
                      >
                        Trang Sau →
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* ══════════════════ TAB 9: LIVE VIDEO ACADEMY CMS ══════════════════ */}
            {activeTab === 'videos' && (
              <div className="space-y-4">
                <div className="rounded-3xl border border-fuchsia-500/35 bg-slate-900/90 p-5 text-center space-y-3.5">
                  <h2 className="text-lg font-black text-fuchsia-200 font-heading">
                    🎬 Quản Lý Kho Học Viện Video Song Ngữ HD ({filteredVideos.length} Bài Giảng)
                  </h2>
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    {[
                      { id: 'all', label: `✨ Tất cả (${mergedVideos.length})` },
                      { id: 'en', label: `🇬🇧 Tiếng Anh (${mergedVideos.filter((v) => v.lang === 'en').length})` },
                      { id: 'zh', label: `🇨🇳 Tiếng Trung (${mergedVideos.filter((v) => v.lang === 'zh').length})` }
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => { setVideoLangFilter(f.id); setVideoVisibleCount(24); }}
                        className={`px-3.5 py-2 rounded-xl text-xs font-black cursor-pointer border ${
                          videoLangFilter === f.id ? 'bg-fuchsia-600 text-white border-fuchsia-400' : 'bg-slate-950 text-slate-300 border-slate-800'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => {
                        setEditingItem(null);
                        setFormVideo({ title: '', youtubeId: '', lang: 'en', category: 'Bài Giảng Admin', level: 'Cơ bản', duration: '10:00', channel: 'Kids Academy Official', summary: '' });
                        setModalType('video');
                      }}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-fuchsia-500 to-cyan-500 text-white font-black text-xs shadow cursor-pointer flex items-center gap-1.5"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Xuất Bản Video YouTube Mới</span>
                    </button>
                  </div>
                </div>

                <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                  {filteredVideos.slice(0, videoVisibleCount).map((vid) => (
                    <div key={vid.id} className="rounded-3xl bg-slate-900/90 border border-white/10 overflow-hidden flex flex-col justify-between text-center shadow-lg">
                      <div>
                        <div className="relative aspect-video bg-slate-950 overflow-hidden">
                          <img
                            src={`https://img.youtube.com/vi/${vid.youtubeId}/hqdefault.jpg`}
                            alt={vid.title}
                            loading="lazy"
                            className="w-full h-full object-cover"
                          />
                          <span className="absolute top-2 left-2 px-2.5 py-0.5 rounded-full bg-slate-950/85 text-[10px] font-black text-white border border-white/15">
                            {vid.lang === 'zh' ? '🇨🇳 Tiếng Trung' : '🇬🇧 Tiếng Anh'} • {vid.level}
                          </span>
                          {(vid.isAdminVideo || vid.isLiveEdited) && (
                            <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-emerald-500 text-slate-950 text-[10px] font-black">
                              LIVE CMS
                            </span>
                          )}
                        </div>
                        <div className="p-4 space-y-1.5">
                          <h3 className="text-sm font-black text-white leading-snug">{vid.title}</h3>
                          <p className="text-[11px] text-slate-400 line-clamp-2">{vid.summary}</p>
                        </div>
                      </div>

                      <div className="px-4 pb-4 grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingItem(vid);
                            setFormVideo({ ...vid });
                            setModalType('video');
                          }}
                          className="py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 text-amber-200 text-xs font-black cursor-pointer"
                        >
                          ✏️ Chỉnh Sửa
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`Ẩn/Xóa video "${vid.title}" khỏi Học Viện Video thật?`)) {
                              runLiveMutation(
                                () => adminApi.saveVideo({ id: vid.id, title: vid.title, youtubeId: vid.youtubeId, action: 'delete' }),
                                `🗑️ Đã ẩn/xóa video "${vid.title}"!`
                              );
                            }
                          }}
                          className="py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/35 text-rose-200 text-xs font-black cursor-pointer"
                        >
                          🗑️ Ẩn/Xóa
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                {videoVisibleCount < filteredVideos.length && (
                  <div className="flex justify-center pt-2">
                    <button
                      type="button"
                      onClick={() => setVideoVisibleCount((c) => c + 24)}
                      className="px-5 py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-fuchsia-400/40 text-fuchsia-200 text-xs font-black cursor-pointer"
                    >
                      Xem thêm video ({filteredVideos.length - videoVisibleCount} bài còn lại)
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* ══════════════════ TAB 10: CURRICULUM & AGE ENGINE ══════════════════ */}
            {activeTab === 'curriculum' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-2 rounded-2xl bg-slate-900/90 border border-purple-500/30">
                  {[
                    { id: 'lessons', label: `🗺️ Units Giáo Trình (${lessonsList.length})` },
                    { id: 'age', label: `🎯 Nhóm Độ Tuổi (${ageGroupEngine.length})` },
                    { id: 'scenarios', label: '🎭 1,000 Tình Huống SQLite' }
                  ].map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setCurriculumSubTab(st.id)}
                      className={`py-2.5 px-2 rounded-xl text-xs font-black transition cursor-pointer ${
                        curriculumSubTab === st.id
                          ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow'
                          : 'text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>

                {curriculumSubTab === 'lessons' && (
                  <div className="space-y-3">
                    <div className="flex justify-center">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingItem(null);
                          setFormLesson({ unitId: 'U07', level: 'L1', title: '', ageGroup: '3-6', wordCount: 12, passingScore: 80, status: 'PUBLISHED', version: 'v1.0', description: '' });
                          setModalType('lesson');
                        }}
                        className="px-5 py-2.5 rounded-2xl bg-purple-600 hover:bg-purple-500 text-white font-black text-xs shadow cursor-pointer flex items-center gap-1.5"
                      >
                        <Plus className="h-4 w-4" />
                        <span>Tạo Unit Giáo Trình Mới</span>
                      </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      {lessonsList.map((les) => (
                        <div key={les.id} className="p-4 rounded-3xl bg-slate-900/90 border border-slate-800 flex flex-col justify-between gap-3 text-center">
                          <div className="space-y-1">
                            <div className="flex items-center justify-center gap-1.5">
                              <span className="px-2 py-0.5 rounded-lg bg-purple-500/20 text-purple-200 font-mono-code text-[10px] font-black">{les.level} • {les.unitId}</span>
                              <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black ${les.status === 'PUBLISHED' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-200'}`}>{les.status}</span>
                            </div>
                            <div className="text-sm font-black text-white">{les.title}</div>
                            <div className="text-[11px] font-mono-code text-slate-400">Tuổi {les.ageGroup} • {les.wordCount} từ • Đạt ≥ {les.passingScore}% • {les.version}</div>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <button type="button" onClick={() => { setEditingItem(les); setFormLesson({ ...les }); setModalType('lesson'); }} className="py-2 rounded-xl bg-amber-500/20 text-amber-200 text-xs font-black cursor-pointer">✏️ Sửa</button>
                            <button type="button" onClick={() => runLiveMutation(() => adminApi.deleteLesson(les.id), '🗑️ Đã chuyển Unit vào Thùng Rác!')} className="py-2 rounded-xl bg-rose-500/20 text-rose-200 text-xs font-black cursor-pointer">🗑️ Xóa</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {curriculumSubTab === 'age' && (
                  <div className="space-y-3">
                    <div className="flex justify-center">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingItem(null);
                          setFormAgeGroup({ code: '', label: '', icon: '🌟', focus: '', wordTarget: 300 });
                          setModalType('age_group');
                        }}
                        className="px-5 py-2.5 rounded-2xl bg-amber-500 text-slate-950 font-black text-xs cursor-pointer"
                      >
                        ➕ Thêm Nhóm Độ Tuổi
                      </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      {ageGroupEngine.map((ag) => (
                        <div key={ag.id} className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 flex flex-col justify-between text-center gap-3">
                          <div className="space-y-1.5">
                            <div className="text-3xl">{ag.icon}</div>
                            <div className="text-sm font-black text-white">{ag.label} ({ag.code})</div>
                            <p className="text-xs text-slate-300">{ag.focus}</p>
                            <div className="text-xs font-mono-code text-amber-300 font-black">Mục tiêu: {ag.wordTarget} từ vựng</div>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <button type="button" onClick={() => { setEditingItem(ag); setFormAgeGroup({ ...ag }); setModalType('age_group'); }} className="py-2 rounded-xl bg-amber-500/20 text-amber-200 text-xs font-black cursor-pointer">✏️ Sửa</button>
                            <button type="button" onClick={() => runLiveMutation(() => adminApi.deleteAgeGroup(ag.id), '🗑️ Đã xóa nhóm độ tuổi!')} className="py-2 rounded-xl bg-rose-500/20 text-rose-200 text-xs font-black cursor-pointer">🗑️ Xóa</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {curriculumSubTab === 'scenarios' && (
                  <AdminScenariosManagerPanel addToast={addToast} />
                )}
              </div>
            )}

            {/* ══════════════════ TAB 11: AI ENGINE & GLOBAL SYSTEM CONFIG ══════════════════ */}
            {activeTab === 'ai_tech' && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                  {/* Live Cloudflare Workers AI Config */}
                  <div className="rounded-3xl border border-cyan-500/35 bg-slate-900/90 p-5 space-y-4">
                    <div className="text-center border-b border-white/10 pb-3 space-y-1">
                      <h2 className="text-base font-black text-cyan-200">🤖 Điều Khiển Cloudflare Workers AI Live</h2>
                      <p className="text-xs text-slate-400">Áp dụng trực tiếp lên endpoint <code>/api/ai/chat</code> trên môi trường thật.</p>
                    </div>

                    <div className="space-y-3 text-xs">
                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={() => {
                          const nextAi = !sysConfig.aiEnabled;
                          setSysConfig((p) => ({ ...p, aiEnabled: nextAi }));
                          runLiveMutation(
                            () => adminApi.updateConfig({ aiEnabled: nextAi }),
                            nextAi ? '🟢 Đã BẬT Gia Sư AI trên toàn hệ thống!' : '🔴 Đã TẠM TẮT Gia Sư AI!'
                          );
                        }}
                        className={`w-full py-2.5 rounded-xl font-black border cursor-pointer disabled:opacity-50 ${
                          sysConfig.aiEnabled
                            ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                            : 'bg-rose-500/20 border-rose-400 text-rose-200'
                        }`}
                      >
                        {sysConfig.aiEnabled ? '🟢 GIA SƯ AI ĐANG HOẠT ĐỘNG (Bấm Để Tắt)' : '🔴 GIA SƯ AI ĐANG TẠM TẮT (Bấm Để Bật)'}
                      </button>

                      <div>
                        <label className="block font-bold text-slate-300 mb-1">Mô Hình LLM Ưu Tiên (Cloudflare Edge)</label>
                        <select
                          value={sysConfig.aiPrimaryModel}
                          onChange={(e) => setSysConfig((p) => ({ ...p, aiPrimaryModel: e.target.value }))}
                          className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-700 text-cyan-200 font-mono-code font-bold"
                        >
                          <option value="@cf/qwen/qwen3-30b-a3b-fp8">Qwen3 30B FP8 (Song Ngữ Anh–Trung Tối Ưu)</option>
                          <option value="@cf/meta/llama-3.3-70b-instruct-fp8-fast">Llama 3.3 70B FP8 Fast</option>
                          <option value="@cf/meta/llama-4-scout-17b-16e-instruct">Llama 4 Scout 17B Instruct</option>
                        </select>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block font-bold text-slate-300 mb-1">Temperature: {sysConfig.aiTemperature}</label>
                          <input
                            type="range"
                            min="0.1"
                            max="1.0"
                            step="0.05"
                            value={sysConfig.aiTemperature}
                            onChange={(e) => setSysConfig((p) => ({ ...p, aiTemperature: parseFloat(e.target.value) }))}
                            className="w-full cursor-pointer"
                          />
                        </div>
                        <div>
                          <label className="block font-bold text-slate-300 mb-1">Max Tokens</label>
                          <input
                            type="number"
                            min="200"
                            max="2048"
                            value={sysConfig.aiMaxTokens}
                            onChange={(e) => setSysConfig((p) => ({ ...p, aiMaxTokens: Number(e.target.value) }))}
                            className="w-full p-2 rounded-xl bg-slate-950 border border-slate-700 text-amber-300 font-mono-code font-bold"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block font-bold text-slate-300 mb-1">Chỉ Dẫn Hệ Thống Bổ Sung (Custom System Prompt)</label>
                        <textarea
                          rows="3"
                          value={sysConfig.aiCustomSystemPrompt || ''}
                          onChange={(e) => setSysConfig((p) => ({ ...p, aiCustomSystemPrompt: e.target.value }))}
                          placeholder="VD: Luôn khen ngợi nhẹ nhàng học viên theo đúng tên đăng nhập, giải thích rõ ràng bằng tiếng Việt dễ hiểu..."
                          className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <button
                          type="button"
                          disabled={isSaving}
                          onClick={() =>
                            runLiveMutation(
                              () => adminApi.updateConfig({
                                aiEnabled: sysConfig.aiEnabled,
                                aiPrimaryModel: sysConfig.aiPrimaryModel,
                                aiTemperature: sysConfig.aiTemperature,
                                aiMaxTokens: sysConfig.aiMaxTokens,
                                aiCustomSystemPrompt: sysConfig.aiCustomSystemPrompt
                              }),
                              '🤖 Đã lưu cấu hình Workers AI lên Production!'
                            )
                          }
                          className="py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white font-black shadow cursor-pointer"
                        >
                          💾 Lưu Cấu Hình AI
                        </button>
                        <button
                          type="button"
                          onClick={handleTestLiveAi}
                          className="py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-cyan-400/40 text-cyan-200 font-black cursor-pointer"
                        >
                          🧪 Gọi Thử AI Live Ngay
                        </button>
                      </div>

                      {aiTestReply && (
                        <div className="p-3 rounded-xl bg-slate-950 border border-cyan-500/30 text-cyan-100 leading-relaxed">
                          {aiTestReply}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Global Visual, Audio & Child Lock Config */}
                  <div className="rounded-3xl border border-purple-500/35 bg-slate-900/90 p-5 space-y-4">
                    <div className="text-center border-b border-white/10 pb-3 space-y-1">
                      <h2 className="text-base font-black text-purple-200">⚙️ Cấu Hình Giao Diện, Âm Thanh &amp; Khóa Bé</h2>
                      <p className="text-xs text-slate-400">Mặc định toàn hệ thống đồng bộ về mọi thiết bị khi mở ứng dụng.</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div className="sm:col-span-2 p-3 rounded-2xl bg-slate-950/90 border border-pink-400/35 flex flex-wrap items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-[11px] font-black text-pink-200">
                            🎨 Nền Tối Kawaii Đang Phát Live
                          </div>
                          <div className="text-xs font-bold text-white truncate mt-0.5">
                            {resolveKawaiiBackdrop(sysConfig.kawaiiBackdropId).icon} #{String(resolveKawaiiBackdrop(sysConfig.kawaiiBackdropId).number).padStart(2, '0')} {resolveKawaiiBackdrop(sysConfig.kawaiiBackdropId).name}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveTab('backdrops')}
                          className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white font-black text-[11px] cursor-pointer shrink-0"
                        >
                          🎨 Chọn Trong 20 Nền →
                        </button>
                      </div>
                      <div>
                        <label className="block font-bold text-slate-300 mb-1">Hiệu Ứng Tương Tác Thẻ</label>
                        <select value={sysConfig.motion3dMode || 'ultra'} onChange={(e) => setSysConfig((p) => ({ ...p, motion3dMode: e.target.value }))} className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-700 text-pink-200 font-bold">
                          <option value="ultra">✨ Đầy Đủ (Nghiêng thẻ + Pháo sao khi bấm)</option>
                          <option value="balanced">⚡ Nhẹ Nhàng (Tối ưu mượt mà)</option>
                          <option value="eco">🌿 Tối Giản (Tắt hiệu ứng tương tác thẻ)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block font-bold text-slate-300 mb-1">Mục Tiêu Từ/Ngày</label>
                        <input type="number" min="1" max="100" value={sysConfig.maxDailyWords} onChange={(e) => setSysConfig((p) => ({ ...p, maxDailyWords: Number(e.target.value) }))} className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-700 text-amber-300 font-mono-code font-bold" />
                      </div>
                      <div>
                        <label className="block font-bold text-slate-300 mb-1">Tốc Độ Đọc Anh ({sysConfig.speechRateEn}x)</label>
                        <input type="number" step="0.05" min="0.6" max="1.3" value={sysConfig.speechRateEn} onChange={(e) => setSysConfig((p) => ({ ...p, speechRateEn: parseFloat(e.target.value) }))} className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-700 text-cyan-300 font-mono-code font-bold" />
                      </div>
                      <div>
                        <label className="block font-bold text-slate-300 mb-1">Tốc Độ Đọc Trung ({sysConfig.speechRateZh}x)</label>
                        <input type="number" step="0.05" min="0.6" max="1.3" value={sysConfig.speechRateZh} onChange={(e) => setSysConfig((p) => ({ ...p, speechRateZh: parseFloat(e.target.value) }))} className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-700 text-rose-300 font-mono-code font-bold" />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block font-bold text-slate-300 mb-1">Mã PIN Khóa Trẻ Em Mặc Định (Ẩn — để trống để giữ nguyên)</label>
                        <input type="password" autoComplete="off" value={sysConfig.defaultChildLockPin || ''} onChange={(e) => setSysConfig((p) => ({ ...p, defaultChildLockPin: e.target.value }))} placeholder="•••• (nhập mới nếu muốn thay đổi)" className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-700 text-rose-300 font-mono-code font-bold" />
                      </div>
                      <div>
                        <label className="block font-bold text-slate-300 mb-1">Giới hạn thiết bị mặc định / tài khoản</label>
                        <input type="number" min="1" max="20" value={sysConfig.defaultMaxDevices ?? 5} onChange={(e) => setSysConfig((p) => ({ ...p, defaultMaxDevices: Number(e.target.value) || 5 }))} className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-700 text-cyan-300 font-mono-code font-bold" />
                      </div>
                      <div>
                        <label className="block font-bold text-slate-300 mb-1">Thời hạn phiên đăng nhập (ngày)</label>
                        <input type="number" min="1" max="90" value={sysConfig.sessionTtlDays ?? 14} onChange={(e) => setSysConfig((p) => ({ ...p, sessionTtlDays: Number(e.target.value) || 14 }))} className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-700 text-emerald-300 font-mono-code font-bold" />
                      </div>
                      <div>
                        <label className="block font-bold text-slate-300 mb-1">Khóa sau số lần sai mật khẩu</label>
                        <input type="number" min="3" max="20" value={sysConfig.maxFailedLoginAttempts ?? 7} onChange={(e) => setSysConfig((p) => ({ ...p, maxFailedLoginAttempts: Number(e.target.value) || 7 }))} className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-700 text-amber-300 font-mono-code font-bold" />
                      </div>
                      <div>
                        <label className="block font-bold text-slate-300 mb-1">Thời gian khóa tạm (phút)</label>
                        <input type="number" min="1" max="180" value={sysConfig.lockoutMinutes ?? 15} onChange={(e) => setSysConfig((p) => ({ ...p, lockoutMinutes: Number(e.target.value) || 15 }))} className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-700 text-rose-300 font-mono-code font-bold" />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-950 border border-amber-400/35 text-amber-100 font-bold cursor-pointer">
                          <input type="checkbox" checked={sysConfig.requirePasswordChangeFirstLogin !== false} onChange={(e) => setSysConfig((p) => ({ ...p, requirePasswordChangeFirstLogin: e.target.checked }))} className="accent-amber-400 w-4 h-4" />
                          <span>Mặc định bắt buộc đổi mật khẩu ở lần đăng nhập đầu tiên khi Admin tạo tài khoản mới</span>
                        </label>
                      </div>
                      <div className="sm:col-span-2 p-2.5 rounded-xl bg-emerald-950/40 border border-emerald-400/35 text-[11px] text-emerald-200 font-bold">
                        🔒 Chính sách cứng trên máy chủ: Bắt buộc đăng nhập mới vào học • Tắt hoàn toàn tự đăng ký công khai • Chỉ Admin tạo/cấp tài khoản • Mật khẩu băm PBKDF2-SHA256.
                      </div>
                      <AdminUpdateWaitPanel
                        value={sysConfig.updateWaitConfig || DEFAULT_UPDATE_WAIT_CONFIG}
                        onChange={(nextCfg) => setSysConfig((p) => ({ ...p, updateWaitConfig: nextCfg }))}
                        isSaving={isSaving}
                        onSaveLive={(nextCfg) => {
                          const cleanWait = sanitizeUpdateWaitConfig(nextCfg);
                          setSysConfig((p) => ({ ...p, updateWaitConfig: cleanWait }));
                          runLiveMutation(
                            () => adminApi.updateConfig({ updateWaitConfig: cleanWait }),
                            `⏱️ Đã lưu thời gian chờ cập nhật (${cleanWait.presetId}) lên Cloudflare!`
                          );
                        }}
                      />
                    </div>

                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={() =>
                        runLiveMutation(
                          () => adminApi.updateConfig({
                            motion3dMode: sysConfig.motion3dMode || 'ultra',
                            kawaiiBackdropId: resolveKawaiiBackdrop(sysConfig.kawaiiBackdropId).id,
                            updateWaitConfig: sanitizeUpdateWaitConfig(sysConfig.updateWaitConfig || DEFAULT_UPDATE_WAIT_CONFIG),
                            speechRateEn: sysConfig.speechRateEn,
                            speechRateZh: sysConfig.speechRateZh,
                            maxDailyWords: sysConfig.maxDailyWords,
                            defaultMaxDevices: sysConfig.defaultMaxDevices ?? 5,
                            sessionTtlDays: sysConfig.sessionTtlDays ?? 14,
                            maxFailedLoginAttempts: sysConfig.maxFailedLoginAttempts ?? 7,
                            lockoutMinutes: sysConfig.lockoutMinutes ?? 15,
                            requirePasswordChangeFirstLogin: sysConfig.requirePasswordChangeFirstLogin !== false,
                            ...(sysConfig.defaultChildLockPin ? { defaultChildLockPin: sysConfig.defaultChildLockPin } : {})
                          }),
                          '⚙️ Đã lưu cấu hình giao diện & bảo mật lên Production!'
                        )
                      }
                      className="btn-3d-kawaii w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-black text-xs shadow cursor-pointer"
                    >
                      💾 Lưu Cấu Hình Hệ Thống Live
                    </button>
                  </div>
                </div>

                {/* AI Agent Personas CRUD */}
                <section className="rounded-3xl border border-purple-500/30 bg-slate-900/90 p-5 space-y-4">
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
                    <h3 className="text-sm font-black text-purple-200 uppercase">🎭 Danh Sách AI Agent Personas ({agentsList.length})</h3>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingItem(null);
                        setFormAgent({ name: '', role: '', gender: 'Female', speed: 0.9, pitch: 1.0, systemPrompt: '', status: 'active' });
                        setModalType('agent');
                      }}
                      className="px-4 py-2 rounded-xl bg-purple-600 text-white font-black text-xs cursor-pointer"
                    >
                      ➕ Thêm AI Persona
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {agentsList.map((ag) => (
                      <div key={ag.id} className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex flex-col justify-between text-center gap-3">
                        <div className="space-y-1">
                          <div className="text-sm font-black text-white">{ag.name}</div>
                          <div className="text-xs text-amber-300 font-bold">{ag.role}</div>
                          <div className="text-[11px] font-mono-code text-cyan-300">Speed {ag.speed}x • Pitch {ag.pitch}</div>
                          {ag.systemPrompt && <p className="text-[11px] text-slate-400 line-clamp-2">{ag.systemPrompt}</p>}
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <button type="button" onClick={() => { setEditingItem(ag); setFormAgent({ ...ag }); setModalType('agent'); }} className="py-1.5 rounded-xl bg-amber-500/20 text-amber-200 text-xs font-black cursor-pointer">✏️ Sửa</button>
                          <button type="button" onClick={() => runLiveMutation(() => adminApi.deleteAiAgent(ag.id), '🗑️ Đã xóa AI Persona!')} className="py-1.5 rounded-xl bg-rose-500/20 text-rose-200 text-xs font-black cursor-pointer">🗑️ Xóa</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            )}

            {/* ══════════════════ TAB 11A: KÊNH CHAT CHUNG & KIỂM SOÁT LOGIC TOÀN HỆ THỐNG ══════════════════ */}
            {activeTab === 'community_chat' && (
              <AdminCommunityChatPanel
                sysConfig={sysConfig}
                addToast={addToast}
                onUpdateGlobalConfig={(updates) => {
                  setSysConfig((prev) => ({ ...prev, ...updates }));
                  runLiveMutation(
                    () => adminApi.updateConfig(updates),
                    '✅ Đã cập nhật cấu hình Kênh Chat Chung toàn hệ thống!'
                  );
                }}
              />
            )}

            {/* ══════════════════ TAB 11B: STUDIO 20 LINH VẬT, 20 NỀN SÁNG/TỐI & 30 CON TRỎ CHUỘT CUTE ══════════════════ */}
            {activeTab === 'backdrops' && (
              <AdminBackdropStudioPanel
                activeBackdropId={sysConfig.kawaiiBackdropId || DEFAULT_KAWAII_BACKDROP_ID}
                previewBackdropId={previewBackdropId}
                onPreviewBackdrop={onPreviewBackdrop}
                activeUiThemeMode={sysConfig.uiThemeMode || 'cosmic'}
                onPublishUiThemeMode={(nextMode) => {
                  const safeMode = nextMode === 'daylight' ? 'daylight' : 'cosmic';
                  setSysConfig((prev) => ({ ...prev, uiThemeMode: safeMode }));
                  runLiveMutation(
                    () => adminApi.updateConfig({ uiThemeMode: safeMode }),
                    safeMode === 'cosmic'
                      ? '🌌 Đã đặt Nền Tối Cosmic làm mặc định toàn hệ thống!'
                      : '☀️ Đã đặt Nền Sáng Dịu Ngọc Trai làm mặc định toàn hệ thống!'
                  );
                }}
                activeMotifId={sysConfig.layoutMotifId || DEFAULT_LAYOUT_MOTIF_ID}
                previewMotifId={previewMotifId}
                onPreviewMotif={onPreviewMotif}
                borderAnimConfig={sysConfig.borderAnimConfig || DEFAULT_BORDER_ANIM_CONFIG}
                previewBorderCfg={previewBorderCfg}
                onPreviewBorderCfg={onPreviewBorderCfg}
                cloudGlassConfig={sysConfig.cloudGlassConfig || DEFAULT_CLOUD_GLASS_CONFIG}
                onPreviewCloudGlass={(nextCloudGlass) => {
                  applyCloudGlassConfigToDocument(nextCloudGlass, { persistUser: false });
                }}
                onPublishCloudGlass={(nextCloudGlass) => {
                  const clean = sanitizeCloudGlassConfig(nextCloudGlass);
                  setSysConfig((prev) => ({ ...prev, cloudGlassConfig: clean }));
                  applyCloudGlassConfigToDocument(clean, { persistUser: false });
                  runLiveMutation(
                    () => adminApi.updateConfig({ cloudGlassConfig: clean }),
                    `☁️ Đã phát Live Layout Trong Suốt (${clean.glassLevel}) • Vân Mây (${clean.cloudVeinLevel}) • Viền (${clean.themeBorderSync}) toàn hệ thống!`
                  );
                }}
                cursorConfig={sysConfig.cuteCursorConfig || DEFAULT_CUTE_CURSOR_CONFIG}
                previewCursorId={previewCursorId}
                onPreviewCursor={onPreviewCursor}
                isSaving={isSaving}
                onPublishBackdrop={(nextId) => {
                  const chosen = resolveKawaiiBackdrop(nextId);
                  setSysConfig((prev) => ({ ...prev, kawaiiBackdropId: chosen.id }));
                  applyVisualStudioToDocument({ userBackdropId: chosen.id, backdropClarity: 'crisp' }, { persistUser: true });
                  onPreviewBackdrop?.('');
                  runLiveMutation(
                    () => adminApi.updateConfig({ kawaiiBackdropId: chosen.id }),
                    `🎨 Đã đổi nền toàn hệ thống sang ${chosen.icon} #${String(chosen.number).padStart(2, '0')} ${chosen.name}!`
                  );
                }}
                onPublishMotif={(nextId) => {
                  const chosen = resolveLayoutMotif(nextId);
                  setSysConfig((prev) => ({ ...prev, layoutMotifId: chosen.id }));
                  onPreviewMotif?.('');
                  applyLayoutMotifToDocument(chosen.id, true);
                  runLiveMutation(
                    () => adminApi.updateConfig({ layoutMotifId: chosen.id }),
                    `🐉 Đã áp dụng Họa Tiết Viền & Linh Vật ${chosen.icon} #${String(chosen.number).padStart(2, '0')} ${chosen.name} toàn hệ thống!`
                  );
                }}
                onPublishBorderAnimConfig={(nextBorderCfg) => {
                  const clean = sanitizeBorderAnimConfig(nextBorderCfg);
                  setSysConfig((prev) => ({ ...prev, borderAnimConfig: clean }));
                  onPreviewBorderCfg?.(null);
                  applyBorderAnimConfigToDocument(clean, true);
                  runLiveMutation(
                    () => adminApi.updateConfig({ borderAnimConfig: clean }),
                    `✨ Đã phát Live cấu hình Viền Động (${clean.mode}) & Linh Vật (${clean.mascotStyle}) toàn hệ thống!`
                  );
                }}
                onPublishCursorConfig={(nextCursorCfg, toastMessage) => {
                  const clean = sanitizeCuteCursorConfig(nextCursorCfg);
                  setSysConfig((prev) => ({ ...prev, cuteCursorConfig: clean }));
                  runLiveMutation(
                    () => adminApi.updateConfig({ cuteCursorConfig: clean }),
                    toastMessage || '🖱️ Đã cập nhật cấu hình 30 Con Trỏ Cute toàn hệ thống!'
                  );
                }}
              />
            )}

            {/* ══════════════════ TAB 12: FLAGS, RELEASES, AUDIT, TRASH & BACKUP ══════════════════ */}
            {activeTab === 'ops_backup' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-2 rounded-2xl bg-slate-900/90 border border-purple-500/30">
                  {[
                    { id: 'flags', label: `🚩 Flags (${featureFlags.length})` },
                    { id: 'releases', label: `🚀 Releases (${releasesList.length})` },
                    { id: 'audit', label: `📜 Audit (${auditLogs.length})` },
                    { id: 'trash_backup', label: `🗑️ Rác (${trashList.length}) & Backup` }
                  ].map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setOpsSubTab(st.id)}
                      className={`py-2.5 px-2 rounded-xl text-xs font-black transition cursor-pointer ${
                        opsSubTab === st.id
                          ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow'
                          : 'text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>

                {opsSubTab === 'flags' && (
                  <div className="space-y-3">
                    <div className="flex justify-center">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingItem(null);
                          setFormFlag({ key: '', name: '', description: '', rollout: 100, enabled: true });
                          setModalType('flag');
                        }}
                        className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-black text-xs cursor-pointer"
                      >
                        ➕ Tạo Feature Flag Mới
                      </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {featureFlags.map((fl) => (
                        <div key={fl.id} className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 flex flex-col justify-between text-center gap-3">
                          <div className="space-y-1">
                            <span className="px-2.5 py-0.5 rounded-lg bg-slate-950 font-mono-code text-[10px] text-cyan-300 font-bold">{fl.key}</span>
                            <div className="text-sm font-black text-white">{fl.name}</div>
                            {fl.description && <p className="text-xs text-slate-400">{fl.description}</p>}
                            <div className="text-xs font-mono-code text-amber-300 font-bold">Rollout: {fl.rollout}%</div>
                          </div>
                          <div className="grid grid-cols-3 gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                runLiveMutation(
                                  () => adminApi.saveFeatureFlag({ ...fl, enabled: !fl.enabled }),
                                  `🚩 Flag ${fl.key} → ${!fl.enabled ? 'BẬT' : 'TẮT'}!`
                                )
                              }
                              className={`py-2 rounded-xl text-xs font-black cursor-pointer ${fl.enabled ? 'bg-emerald-600/25 text-emerald-200 border border-emerald-400/40' : 'bg-slate-800 text-slate-400'}`}
                            >
                              {fl.enabled ? '🟢 BẬT' : '⚪ TẮT'}
                            </button>
                            <button type="button" onClick={() => { setEditingItem(fl); setFormFlag({ ...fl }); setModalType('flag'); }} className="py-2 rounded-xl bg-amber-500/20 text-amber-200 text-xs font-black cursor-pointer">✏️ Sửa</button>
                            <button type="button" onClick={() => runLiveMutation(() => adminApi.deleteFeatureFlag(fl.id), '🗑️ Đã xóa Flag!')} className="py-2 rounded-xl bg-rose-500/20 text-rose-200 text-xs font-black cursor-pointer">🗑️ Xóa</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {opsSubTab === 'releases' && (
                  <div className="space-y-3">
                    <div className="flex justify-center">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingItem(null);
                          setFormRelease({ version: `V9.${releasesList.length}.0-LIVE`, change_set: '', approved_by: currentUser?.displayName || 'Quản Trị Viên', status: 'ACTIVE' });
                          setModalType('release');
                        }}
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 font-black text-xs cursor-pointer"
                      >
                        🚀 Tạo Ảnh Chụp Phát Hành (Snapshot) Mới
                      </button>
                    </div>
                    <div className="space-y-2.5">
                      {releasesList.map((rel) => (
                        <div key={rel.id} className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                              <span className="font-mono-code font-black text-white text-sm">{rel.version}</span>
                              <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black ${rel.status === 'ACTIVE' ? 'bg-emerald-500/25 text-emerald-300' : 'bg-slate-800 text-slate-400'}`}>
                                {rel.status}
                              </span>
                            </div>
                            <div className="text-xs text-slate-300">{rel.change_set}</div>
                            <div className="text-[10px] font-mono-code text-slate-500">Duyệt bởi {rel.approved_by} • {new Date(rel.createdAt).toLocaleString('vi-VN')}</div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              if (window.confirm(`Khôi phục toàn bộ cấu hình & công tắc phân hệ về snapshot ${rel.version}?`)) {
                                runLiveMutation(() => adminApi.rollbackRelease(rel.id), `⏪ Đã Rollback thành công về ${rel.version}!`);
                              }
                            }}
                            className="px-4 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/40 text-amber-200 font-black text-xs cursor-pointer flex items-center gap-1.5 shrink-0"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            <span>Rollback Về Bản Này</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {opsSubTab === 'audit' && (
                  <div className="space-y-3">
                    <input
                      type="text"
                      value={auditSearch}
                      onChange={(e) => setAuditSearch(e.target.value)}
                      placeholder="Lọc nhật ký theo hành động, người thực hiện hoặc nội dung..."
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                    />
                    <div className="space-y-2 max-h-[60vh] overflow-y-auto custom-scrollbar pr-1">
                      {filteredAudit.map((log) => (
                        <div key={log.id} className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="px-2 py-0.5 rounded bg-purple-500/20 text-purple-200 font-mono-code font-black text-[10px]">{log.action}</span>
                            <span className="text-slate-200 font-semibold">{log.summary}</span>
                          </div>
                          <span className="text-[10px] font-mono-code text-slate-400 shrink-0">{log.actor} • {new Date(log.createdAt).toLocaleString('vi-VN')}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {opsSubTab === 'trash_backup' && (
                  <div className="space-y-5">
                    {/* Backup & Restore Production Card */}
                    <div className="p-5 rounded-3xl bg-slate-900/90 border border-cyan-500/35 text-center space-y-3">
                      <h3 className="text-base font-black text-cyan-200">💾 Sao Lưu &amp; Phục Hồi Toàn Bộ Dữ Liệu Thật (JSON)</h3>
                      <p className="text-xs text-slate-300 max-w-xl mx-auto">
                        Tải xuống toàn bộ cấu hình, phân hệ, từ vựng Anh–Trung live, video, bài học, bài tập, flags từ Cloudflare SQLite hoặc nhập lại file JSON để phục hồi.
                      </p>
                      <div className="flex flex-wrap items-center justify-center gap-2.5">
                        <button
                          type="button"
                          onClick={handleDownloadBackup}
                          className="px-5 py-2.5 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs cursor-pointer flex items-center gap-1.5"
                        >
                          <Download className="h-4 w-4" />
                          <span>Tải Bản Sao Lưu Production</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="px-5 py-2.5 rounded-2xl bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/50 text-amber-200 font-black text-xs cursor-pointer flex items-center gap-1.5"
                        >
                          <Upload className="h-4 w-4" />
                          <span>Nhập &amp; Phục Hồi Từ File JSON</span>
                        </button>
                        <input ref={fileInputRef} type="file" accept="application/json" onChange={handleImportBackupFile} className="hidden" />
                      </div>
                    </div>

                    {/* Real Restorable Trash Can */}
                    <div className="p-5 rounded-3xl bg-slate-900/90 border border-rose-500/35 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-sm font-black text-rose-200 uppercase">🗑️ Thùng Rác Khôi Phục Được ({trashList.length})</h3>
                        {trashList.length > 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              if (window.confirm('Xóa vĩnh viễn toàn bộ các mục trong Thùng Rác?')) {
                                runLiveMutation(() => adminApi.purgeTrash(), '🧹 Đã dọn sạch toàn bộ Thùng Rác!');
                              }
                            }}
                            className="px-3 py-1.5 rounded-xl bg-rose-600/30 hover:bg-rose-600/50 text-rose-200 text-xs font-black cursor-pointer"
                          >
                            Dọn Sạch Vĩnh Viễn
                          </button>
                        )}
                      </div>

                      {trashList.length === 0 ? (
                        <div className="py-8 text-center text-xs text-slate-400">Thùng rác hiện đang trống.</div>
                      ) : (
                        <div className="space-y-2">
                          {trashList.map((item) => (
                            <div key={item.id} className="p-3 rounded-2xl bg-slate-950 border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-center sm:text-left">
                              <div>
                                <div className="font-black text-white">{item.name}</div>
                                <div className="text-[10px] font-mono-code text-slate-400">
                                  {item.entityType} • Xóa bởi {item.deletedBy} • {new Date(item.deletedAt).toLocaleString('vi-VN')}
                                </div>
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => runLiveMutation(() => adminApi.restoreTrash(item.id), `♻️ Đã khôi phục "${item.name}" về bảng dữ liệu gốc!`)}
                                  className="px-3 py-1.5 rounded-xl bg-emerald-600/25 hover:bg-emerald-600/40 border border-emerald-400/40 text-emerald-200 font-black cursor-pointer"
                                >
                                  ♻️ Khôi Phục
                                </button>
                                <button
                                  type="button"
                                  onClick={() => runLiveMutation(() => adminApi.purgeTrash(item.id), '🔥 Đã xóa vĩnh viễn!')}
                                  className="px-3 py-1.5 rounded-xl bg-rose-600/25 hover:bg-rose-600/40 text-rose-200 font-black cursor-pointer"
                                >
                                  Xóa Hẳn
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {curriculumSubTab === 'scenarios' && (
                  <AdminScenariosManagerPanel addToast={addToast} />
                )}
              </div>
            )}
          </main>
        </div>
      )}

      {/* ALL LIVE CRUD MODALS */}
      <AdminEntityModals
        modalType={modalType}
        editingItem={editingItem}
        isSaving={isSaving}
        onClose={() => { setModalType(null); setEditingItem(null); }}
        formVocab={formVocab}
        setFormVocab={setFormVocab}
        onSubmitVocab={(e) => {
          e.preventDefault();
          runLiveMutation(() => adminApi.saveVocab({ ...formVocab, action: 'upsert' }), `✅ Đã lưu live từ vựng "${formVocab.word}"!`);
        }}
        formChinese={formChinese}
        setFormChinese={setFormChinese}
        onSubmitChinese={(e) => {
          e.preventDefault();
          runLiveMutation(() => adminApi.saveChinese({ ...formChinese, action: 'upsert' }), `✅ Đã lưu live từ HSK "${formChinese.hanzi}"!`);
        }}
        formVideo={formVideo}
        setFormVideo={setFormVideo}
        onSubmitVideo={(e) => {
          e.preventDefault();
          const ytId = extractYouTubeId(formVideo.youtubeId);
          runLiveMutation(() => adminApi.saveVideo({ ...formVideo, youtubeId: ytId, action: 'upsert' }), `🎬 Đã xuất bản live video "${formVideo.title}"!`);
        }}
        formUser={formUser}
        setFormUser={setFormUser}
        onSubmitUser={async (e) => {
          e.preventDefault();
          setIsSaving(true);
          try {
            const res = await adminApi.saveUser(formUser);
            await loadFullSync(true);
            onRefreshLiveConfig?.();
            setModalType(null);
            setEditingItem(null);
            if (res?.oneTimeTemporaryPassword) {
              setCredentialSlip({
                title: editingItem ? `Đặt Lại Mật Khẩu — @${res.user?.username || formUser.username}` : `Phiếu Cấp Tài Khoản Mới — @${res.user?.username || formUser.username}`,
                items: [{ user: res.user || formUser, oneTimeTemporaryPassword: res.oneTimeTemporaryPassword }]
              });
            }
            addToast?.(`👤 Đã lưu tài khoản "${formUser.displayName}" lên SQLite!`, 'success');
          } catch (err) {
            if (err.status === 401 || err.status === 403) setNeedsReAuth(true);
            addToast?.(`❌ ${err.message}`, 'error');
          } finally {
            setIsSaving(false);
          }
        }}
        formLesson={formLesson}
        setFormLesson={setFormLesson}
        onSubmitLesson={(e) => {
          e.preventDefault();
          runLiveMutation(() => adminApi.saveLesson(formLesson), `🗺️ Đã lưu Unit "${formLesson.title}"!`);
        }}
        formHomework={formHomework}
        setFormHomework={setFormHomework}
        onSubmitHomework={(e) => {
          e.preventDefault();
          runLiveMutation(() => adminApi.saveHomework(formHomework), '📝 Đã lưu bài tập & điểm số!');
        }}
        formAgeGroup={formAgeGroup}
        setFormAgeGroup={setFormAgeGroup}
        onSubmitAgeGroup={(e) => {
          e.preventDefault();
          runLiveMutation(() => adminApi.saveAgeGroup(formAgeGroup), '🎯 Đã lưu nhóm độ tuổi!');
        }}
        formFlag={formFlag}
        setFormFlag={setFormFlag}
        onSubmitFlag={(e) => {
          e.preventDefault();
          runLiveMutation(() => adminApi.saveFeatureFlag(formFlag), '🚩 Đã lưu Feature Flag!');
        }}
        formAgent={formAgent}
        setFormAgent={setFormAgent}
        onSubmitAgent={(e) => {
          e.preventDefault();
          runLiveMutation(() => adminApi.saveAiAgent(formAgent), '🤖 Đã lưu AI Persona!');
        }}
        formRelease={formRelease}
        setFormRelease={setFormRelease}
        onSubmitRelease={(e) => {
          e.preventDefault();
          runLiveMutation(() => adminApi.saveRelease(formRelease), `🚀 Đã tạo Snapshot ${formRelease.version}!`);
        }}
      />

      <AdminUserInspectorModal
        userId={inspectingUserId}
        onClose={() => setInspectingUserId(null)}
        onRefreshSnapshot={() => loadFullSync(true)}
        onTriggerResetPassword={async (usr) => {
          if (!window.confirm(`Cấp lại mật khẩu tạm mới (ngẫu nhiên) cho @${usr.username}? Mọi thiết bị cũ sẽ bị đăng xuất.`)) return;
          try {
            const res = await adminApi.resetUserPassword(usr.id, { mustChangePassword: true });
            await loadFullSync(true);
            if (res.oneTimeTemporaryPassword) {
              setCredentialSlip({
                title: `Cấp Lại Mật Khẩu Tạm — @${usr.username}`,
                items: [{ user: res.user || usr, oneTimeTemporaryPassword: res.oneTimeTemporaryPassword }]
              });
            }
          } catch (err) {
            addToast?.(`❌ ${err.message}`, 'error');
          }
        }}
        addToast={addToast}
      />

      <AdminOneTimeCredentialModal
        title={credentialSlip.title}
        items={credentialSlip.items}
        onClose={() => setCredentialSlip({ title: '', items: [] })}
        addToast={addToast}
      />

      <AdminBulkCreateUsersModal
        isOpen={bulkCreateOpen}
        onClose={() => setBulkCreateOpen(false)}
        onCreated={async (createdItems) => {
          await loadFullSync(true);
          setCredentialSlip({
            title: `Đã Cấp ${createdItems.length} Tài Khoản Học Viên Mới`,
            items: createdItems
          });
        }}
        addToast={addToast}
      />

      <ConfirmActionModal
        isOpen={confirmState.isOpen}
        title={confirmState.title}
        description={confirmState.description}
        tone={confirmState.tone}
        onConfirm={confirmState.onConfirm}
        onCancel={() => setConfirmState((s) => ({ ...s, isOpen: false }))}
      />

      {/* CENTERED FOOTER */}
      <footer className="bg-slate-950/90 border-t border-white/10 px-4 py-2.5 text-center text-[10px] font-mono-code text-slate-400">
        KIDS ACADEMY PRODUCTION ADMIN • CLOUDFLARE SQLITE DURABLE OBJECT
      </footer>
    </div>
  );
}
