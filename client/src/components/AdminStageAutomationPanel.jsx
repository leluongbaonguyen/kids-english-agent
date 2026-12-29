import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  ShieldCheck,
  RefreshCw,
  Play,
  Save,
  CheckCircle2,
  XCircle,
  Users,
  Zap,
  Lock,
  Unlock,
  Sliders,
  Bell,
  Clock
} from 'lucide-react';
import { adminApi } from '../services/adminApi.js';
import {
  LEARNER_STAGES_CATALOG,
  THEORY_MODES_META,
  ALL_EN_THEORY_DOMAIN_CATALOG,
  ALL_ZH_THEORY_DOMAIN_CATALOG,
  getStageMeta
} from '../services/learnerStageEngine.js';

const ALL_MANAGEABLE_TABS = [
  { id: 'phonetics', label: '🔤 Chữ Cái · IPA & Pinyin' },
  { id: 'flashcards', label: '📚 Từ Vựng Anh 3D' },
  { id: 'poster', label: '🎨 18 Poster Tranh' },
  { id: 'chinese_dict', label: '🀄 Từ Điển & HSK 1–9' },
  { id: 'english_theory', label: '📖 Lý Thuyết Anh A0–C2' },
  { id: 'chinese_theory', label: '🏮 Lý Thuyết Trung HSK' },
  { id: 'chinese_writing', label: '✍️ Tập Viết 214 Bộ' },
  { id: 'detailed_path', label: '🗺️ Lộ Trình 6 Cấp' },
  { id: 'daily_scenarios', label: '🎭 1.000 Tình Huống' },
  { id: 'english_exams', label: '🏛️ Đề IELTS·TOEIC·VSTEP' },
  { id: 'exam_guide', label: '📘 Cẩm Nang Đề Thi' },
  { id: 'super_arena', label: '🧠 Đấu Trường 300 Ải' },
  { id: 'memory_game', label: '🃏 Lật Thẻ 3D' },
  { id: 'games', label: '🎮 Game Phản Xạ' },
  { id: 'video_academy', label: '🎬 100 Video HD' },
  { id: 'video_composer', label: '📝 Dịch Video AI' },
  { id: 'co_study', label: '👥 Học Chung 2–6 Máy' }
];

export default function AdminStageAutomationPanel({ usersList = [], onRefreshUsers, addToast }) {
  const [subView, setSubView] = useState('auto_ops'); // 'auto_ops' | 'stage_policy' | 'user_locks' | 'requests'
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusData, setStatusData] = useState(null);
  const [requests, setRequests] = useState([]);

  // Editable Auto-Ops Config
  const [autoCfg, setAutoCfg] = useState({
    enabled: true,
    intervalMinutes: 60,
    autoNormalizeStages: true,
    autoPromoteByAge: false,
    autoPromoteCompletedLevels: true,
    autoDowngradeExpiredTiers: true,
    autoSuspendExpiredAccounts: true,
    autoNotifyInactiveDays: 3,
    autoPurge24hEphemeral: true,
    autoOptimizeSqlite: true
  });

  // Editable Global 4-Stage Policies
  const [policies, setPolicies] = useState({});

  // Per-User Granular Stage & Theory Lock Editor
  const students = useMemo(
    () => (Array.isArray(usersList) ? usersList.filter((u) => String(u.role || '').toLowerCase() === 'student') : []),
    [usersList]
  );
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [userStageDraft, setUserStageDraft] = useState('stage_1_kids');
  const [userPermDraft, setUserPermDraft] = useState({
    theoryMode: 'kids_alphabet_only',
    unlockedEnDomains: [],
    unlockedZhDomains: [],
    unlockedTabs: [],
    lockedTabs: [],
    allowConnectedSpeech: false,
    allowWritingStudio: false,
    allowExams: false,
    allowScenarios: false,
    allowStudyAbroad: false,
    allowVideoComposer: false
  });

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [st, reqs] = await Promise.all([
        adminApi.getAutoOpsStatus(),
        adminApi.listTheoryUnlockRequests('all')
      ]);
      if (st?.ok) {
        setStatusData(st);
        if (st.config) setAutoCfg(st.config);
        if (st.policies) setPolicies(st.policies);
      }
      if (reqs?.ok) setRequests(reqs.items || []);
    } catch (err) {
      addToast?.(`❌ Lỗi tải bảng phân cấp & tự động hóa: ${err?.message}`, 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const activeStudent = useMemo(
    () => students.find((s) => String(s.id) === String(selectedStudentId)) || students[0] || null,
    [students, selectedStudentId]
  );

  useEffect(() => {
    if (!activeStudent) return;
    if (!selectedStudentId) setSelectedStudentId(activeStudent.id);
    const meta = getStageMeta(activeStudent.learnerStage, activeStudent.age, activeStudent.ageGroup);
    setUserStageDraft(meta.id);
    const p = activeStudent.stagePermissions || {};
    setUserPermDraft({
      theoryMode: p.theoryMode || (meta.id === 'stage_1_kids' ? 'kids_alphabet_only' : 'full_theory'),
      unlockedEnDomains: Array.isArray(p.unlockedEnDomains) ? p.unlockedEnDomains : [],
      unlockedZhDomains: Array.isArray(p.unlockedZhDomains) ? p.unlockedZhDomains : [],
      unlockedTabs: Array.isArray(p.unlockedTabs) ? p.unlockedTabs : [],
      lockedTabs: Array.isArray(p.lockedTabs) ? p.lockedTabs : [],
      allowConnectedSpeech: Boolean(p.allowConnectedSpeech ?? meta.id !== 'stage_1_kids'),
      allowWritingStudio: Boolean(p.allowWritingStudio ?? meta.id !== 'stage_1_kids'),
      allowExams: Boolean(p.allowExams ?? meta.id !== 'stage_1_kids'),
      allowScenarios: Boolean(p.allowScenarios ?? meta.id !== 'stage_1_kids'),
      allowStudyAbroad: Boolean(p.allowStudyAbroad ?? (meta.id === 'stage_3_hs_uni' || meta.id === 'stage_4_pro_abroad')),
      allowVideoComposer: Boolean(p.allowVideoComposer ?? (meta.id === 'stage_3_hs_uni' || meta.id === 'stage_4_pro_abroad'))
    });
  }, [activeStudent?.id, activeStudent?.learnerStage, activeStudent?.updatedAt]);

  const handleSaveAutoConfig = async () => {
    setSaving(true);
    try {
      await adminApi.saveAutoOpsConfig(autoCfg);
      addToast?.('✅ Đã lưu cấu hình Hệ Thống Tự Động Hóa lên Cloudflare SQLite!', 'success');
      await loadAll();
    } catch (err) {
      addToast?.(`❌ ${err?.message}`, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleRunAutoOpsNow = async () => {
    setSaving(true);
    try {
      const res = await adminApi.runAutoOpsNow();
      addToast?.(
        `⚡ Đã chạy Tự Động Hóa xong (${res?.durationMs || 0}ms): xử lý ${res?.actionsTaken || 0} tác vụ hệ thống!`,
        'success'
      );
      await loadAll();
      onRefreshUsers?.();
    } catch (err) {
      addToast?.(`❌ ${err?.message}`, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveGlobalPolicies = async () => {
    setSaving(true);
    try {
      await adminApi.saveStagePolicies(policies);
      addToast?.('✅ Đã lưu Chính Sách Cấp Khóa 4 Cấp Độ & đồng bộ tới mọi học viên!', 'success');
      await loadAll();
      onRefreshUsers?.();
    } catch (err) {
      addToast?.(`❌ ${err?.message}`, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveUserStagePermissions = async (resetToStageDefault = false) => {
    if (!activeStudent) return;
    setSaving(true);
    try {
      await adminApi.updateUserStagePermissions(activeStudent.id, {
        learnerStage: userStageDraft,
        stagePermissions: userPermDraft,
        resetToStageDefault
      });
      addToast?.(
        `✅ Đã cập nhật phân cấp & khóa Lý Thuyết cho ${activeStudent.displayName} (đồng bộ tức thì)!`,
        'success'
      );
      onRefreshUsers?.();
      await loadAll();
    } catch (err) {
      addToast?.(`❌ ${err?.message}`, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleReviewRequest = async (reqId, decision) => {
    setSaving(true);
    try {
      await adminApi.reviewTheoryUnlockRequest(reqId, {
        decision,
        note: decision === 'approve' ? 'Admin đã duyệt mở khóa chuyên đề.' : 'Admin giữ khóa theo đúng độ tuổi.'
      });
      addToast?.(
        decision === 'approve'
          ? '✅ Đã duyệt mở khóa & đẩy quyền trực tiếp sang tài khoản học viên!'
          : '🛡️ Đã từ chối yêu cầu mở khóa.',
        'success'
      );
      await loadAll();
      onRefreshUsers?.();
    } catch (err) {
      addToast?.(`❌ ${err?.message}`, 'error');
    } finally {
      setSaving(false);
    }
  };

  const togglePolicyTab = (stageId, tabId) => {
    setPolicies((prev) => {
      const cur = prev?.[stageId] || {};
      const list = Array.isArray(cur.allowedTabs) ? cur.allowedTabs : [];
      const nextList = list.includes(tabId)
        ? list.filter((x) => x !== tabId)
        : [...list, tabId];
      return { ...prev, [stageId]: { ...cur, allowedTabs: nextList } };
    });
  };

  const toggleDraftArray = (field, val) => {
    setUserPermDraft((prev) => {
      const arr = Array.isArray(prev[field]) ? prev[field] : [];
      return {
        ...prev,
        [field]: arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val]
      };
    });
  };

  const stageCounts = statusData?.stageCounts || {};
  const pendingReqs = requests.filter((r) => r.status === 'pending');

  return (
    <div className="space-y-4">
      {/* Header + 4-Stage Live Distribution KPI Strip */}
      <div className="rounded-3xl border border-pink-400/40 bg-gradient-to-br from-[#190e38] via-[#12163b] to-[#0f172a] p-4 sm:p-5 space-y-4 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-black uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5" />
              <span>Siêu Quản Lý 4 Cấp Độ Học Viên · Khóa Lý Thuyết · Tự Động Hóa (v132)</span>
            </div>
            <h2 className="text-base sm:text-xl font-black text-white mt-0.5">
              🎓 Phân Cấp 4 Độ Tuổi/Mục Tiêu &amp; Động Cơ Auto-Ops 24/7
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleRunAutoOpsNow}
              disabled={saving}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer shadow disabled:opacity-50"
            >
              <Play className="w-3.5 h-3.5 fill-slate-950" />
              <span>⚡ Chạy Tự Động Hóa Ngay</span>
            </button>
            <button
              type="button"
              onClick={loadAll}
              disabled={loading}
              className="px-3 py-2 rounded-xl bg-slate-900 border border-white/15 text-slate-200 text-xs font-black inline-flex items-center gap-1 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Làm mới</span>
            </button>
          </div>
        </div>

        {/* Strictly Even 4-Stage KPI Matrix */}
        <div data-even-grid="true" className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          {LEARNER_STAGES_CATALOG.map((st) => (
            <div key={st.id} className={`rounded-2xl border p-3 space-y-1 ${st.cardAccent}`}>
              <div className="flex items-center justify-between gap-1">
                <span className="text-lg">{st.icon}</span>
                <span className="px-2 py-0.5 rounded-full bg-slate-950/75 border border-white/15 text-[10px] font-black text-white font-mono-code">
                  {stageCounts[st.id] ?? 0} HV
                </span>
              </div>
              <div className="text-xs font-black text-white leading-snug">{st.shortLabel}</div>
              <div className="text-[10px] text-slate-200/80 leading-snug">
                {st.fullTheoryByDefault ? '✅ Mở Full Lý Thuyết 100%' : '🛡️ Chỉ Chữ Cái & Đúng Tuổi'}
              </div>
            </div>
          ))}
        </div>

        {/* 4 Even Sub-View Tabs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 pt-2 border-t border-white/10">
          {[
            { id: 'auto_ops', icon: '🤖', label: 'Tự Động Hóa Hệ Thống (Auto-Ops)' },
            { id: 'stage_policy', icon: '🎛️', label: 'Ma Trận Khóa 4 Cấp Độ' },
            { id: 'user_locks', icon: '🔑', label: 'Cấp Khóa Chi Tiết Từng Học Viên' },
            { id: 'requests', icon: '💌', label: `Duyệt Xin Mở Lý Thuyết (${pendingReqs.length})` }
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubView(t.id)}
              className={`px-3 py-2.5 rounded-2xl text-xs font-black border cursor-pointer transition text-center ${
                subView === t.id
                  ? 'bg-gradient-to-r from-pink-500/35 to-cyan-500/35 border-pink-300/75 text-white shadow'
                  : 'bg-slate-950/70 border-white/10 text-slate-300 hover:text-white'
              }`}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* ===================== SUBVIEW 1: AUTO-OPS AUTOMATION ENGINE ===================== */}
      {subView === 'auto_ops' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-7 rounded-3xl border border-cyan-400/35 bg-slate-900/90 p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm sm:text-base font-black text-white flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-emerald-300" />
                  <span>Cấu Hình Tự Động Hóa Quản Trị 24/7 (Durable Object Alarm)</span>
                </h3>
                <p className="text-[11px] text-slate-400">
                  Hệ thống tự chạy định kỳ ngay trên Cloudflare Durable Object — không cần Admin mở máy!
                </p>
              </div>
              <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/50 text-xs font-black text-emerald-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(autoCfg.enabled)}
                  onChange={(e) => setAutoCfg((p) => ({ ...p, enabled: e.target.checked }))}
                  className="accent-emerald-400 w-4 h-4"
                />
                <span>{autoCfg.enabled ? '🟢 ĐANG BẬT AUTO' : '🔴 ĐANG TẮT'}</span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <label className="p-3 rounded-2xl bg-slate-950/80 border border-white/10 space-y-1 block">
                <span className="text-[10.5px] font-black text-cyan-300 uppercase">⏱️ Chu Kỳ Tự Động Chạy (Phút)</span>
                <select
                  value={autoCfg.intervalMinutes}
                  onChange={(e) => setAutoCfg((p) => ({ ...p, intervalMinutes: Number(e.target.value) }))}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/15 text-white font-bold"
                >
                  <option value={15}>Mỗi 15 phút (Siêu sát)</option>
                  <option value={30}>Mỗi 30 phút</option>
                  <option value={60}>Mỗi 1 giờ (Khuyên dùng)</option>
                  <option value={180}>Mỗi 3 giờ</option>
                  <option value={720}>Mỗi 12 giờ</option>
                  <option value={1440}>Mỗi 24 giờ</option>
                </select>
              </label>

              <label className="p-3 rounded-2xl bg-slate-950/80 border border-white/10 space-y-1 block">
                <span className="text-[10.5px] font-black text-amber-300 uppercase">🔔 Cảnh Báo Học Viên Nghỉ Học (Ngày)</span>
                <input
                  type="number"
                  min="0"
                  max="30"
                  value={autoCfg.autoNotifyInactiveDays}
                  onChange={(e) => setAutoCfg((p) => ({ ...p, autoNotifyInactiveDays: Number(e.target.value) || 0 }))}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/15 text-white font-mono-code font-bold"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {[
                ['autoNormalizeStages', '🎓 Tự động chuẩn hóa 4 Cấp Độ cho mọi tài khoản'],
                ['autoPromoteByAge', '📈 Tự động nâng Cấp Độ khi học viên tăng độ tuổi'],
                ['autoPromoteCompletedLevels', '🔓 Tự động mở L1–L6 tiếp theo khi đủ từ vựng'],
                ['autoDowngradeExpiredTiers', '💎 Tự động hạ gói Nâng Cao/VIP khi hết hạn'],
                ['autoSuspendExpiredAccounts', '⛔ Tự động tạm khóa tài khoản quá ngày hết hạn'],
                ['autoPurge24hEphemeral', '🧹 Tự động xóa log/chat/session cũ quá 24 giờ'],
                ['autoOptimizeSqlite', '🗄️ Tự động tối ưu chỉ mục & không gian MySQLite']
              ].map(([k, label]) => (
                <label
                  key={k}
                  className="p-2.5 rounded-xl bg-slate-950/75 border border-white/10 flex items-center gap-2 font-bold text-slate-100 cursor-pointer hover:border-cyan-400/40"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(autoCfg[k])}
                    onChange={(e) => setAutoCfg((p) => ({ ...p, [k]: e.target.checked }))}
                    className="accent-cyan-400 w-4 h-4 shrink-0"
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={handleSaveAutoConfig}
                disabled={saving}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer shadow"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Lưu Cấu Hình Auto-Ops</span>
              </button>
              <button
                type="button"
                onClick={handleRunAutoOpsNow}
                disabled={saving}
                className="px-4 py-2.5 rounded-xl bg-emerald-500/25 border border-emerald-400/55 text-emerald-200 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Chạy Quét &amp; Xử Lý Ngay</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-3xl border border-white/15 bg-slate-900/90 p-4 space-y-3">
            <h3 className="text-sm font-black text-amber-200 flex items-center gap-1.5">
              <Clock className="w-4 h-4" />
              <span>Nhật Ký Tự Động Hóa Gần Nhất ({statusData?.recentRuns?.length || 0})</span>
            </h3>
            <div className="space-y-2 max-h-[420px] overflow-y-auto custom-scrollbar pr-1">
              {(statusData?.recentRuns || []).length === 0 ? (
                <div className="p-4 rounded-2xl bg-slate-950/70 text-xs text-slate-400 text-center">
                  Chưa có lượt chạy Auto-Ops nào. Bấm <strong>"⚡ Chạy Tự Động Hóa Ngay"</strong> để chạy lượt đầu tiên!
                </div>
              ) : (
                statusData.recentRuns.map((run) => (
                  <div key={run.id} className="p-3 rounded-2xl bg-slate-950/80 border border-white/10 text-[11px] space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-black text-emerald-300">
                        ✅ {run.triggeredBy === 'auto_alarm' ? '🤖 Auto Alarm' : '👑 Admin Chạy Tay'} · {run.actionsTaken} tác vụ
                      </span>
                      <span className="font-mono-code text-[10px] text-slate-400">
                        {String(run.createdAt || '').slice(0, 16).replace('T', ' ')} ({run.durationMs}ms)
                      </span>
                    </div>
                    <div className="text-slate-300 flex flex-wrap gap-x-2.5 gap-y-0.5 text-[10.5px]">
                      <span>Chuẩn hóa cấp: <strong>{run.summary?.stagesNormalized || 0}</strong></span>
                      <span>Mở L1–L6: <strong>{run.summary?.levelsAutoUnlocked || 0}</strong></span>
                      <span>Hạ VIP hết hạn: <strong>{run.summary?.expiredTiersDowngraded || 0}</strong></span>
                      <span>Dọn rác 24h: <strong>{run.summary?.ephemeralPurged || 0}</strong></span>
                      <span>Nghỉ học: <strong>{run.summary?.inactiveLearnersFlagged || 0}</strong></span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ===================== SUBVIEW 2: GLOBAL 4-STAGE LOCK POLICY MATRIX ===================== */}
      {subView === 'stage_policy' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <p className="text-xs text-slate-300">
              Cấu hình phân hệ hiển thị &amp; chế độ Lý Thuyết mặc định cho từng trong <strong>4 Cấp Độ</strong> — giúp mỗi đối tượng có không gian sạch sẽ, không nhiễu loạn.
            </p>
            <button
              type="button"
              onClick={handleSaveGlobalPolicies}
              disabled={saving}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-pink-500 to-purple-600 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer shadow"
            >
              <Save className="w-3.5 h-3.5" />
              <span>💾 Lưu Ma Trận 4 Cấp Độ Lên SQLite</span>
            </button>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            {LEARNER_STAGES_CATALOG.map((st) => {
              const p = policies?.[st.id] || {};
              const allowed = Array.isArray(p.allowedTabs) ? p.allowedTabs : st.defaultAllowedTabs;
              return (
                <div key={st.id} className={`rounded-3xl border-2 p-4 space-y-3 ${st.cardAccent}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-sm font-black text-white">{st.icon} {st.fullTitle}</div>
                      <div className="text-[11px] text-slate-200/80">{st.workspaceName}</div>
                    </div>
                    <select
                      value={p.defaultTheoryMode || st.defaultTheoryMode}
                      onChange={(e) =>
                        setPolicies((prev) => ({
                          ...prev,
                          [st.id]: { ...(prev[st.id] || {}), defaultTheoryMode: e.target.value }
                        }))
                      }
                      className="px-2.5 py-1.5 rounded-xl bg-slate-950 border border-white/20 text-[11px] font-black text-amber-200"
                    >
                      {THEORY_MODES_META.map((m) => (
                        <option key={m.id} value={m.id}>{m.icon} {m.label}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <div className="text-[10.5px] font-black uppercase text-slate-300">
                      Phân Hệ Hiển Thị Trong Không Gian Này ({allowed.length}/{ALL_MANAGEABLE_TABS.length}):
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {ALL_MANAGEABLE_TABS.map((t) => {
                        const on = allowed.includes(t.id);
                        return (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => togglePolicyTab(st.id, t.id)}
                            className={`px-2 py-1 rounded-lg text-[10.5px] font-bold border cursor-pointer transition ${
                              on
                                ? 'bg-emerald-500/25 border-emerald-400/60 text-emerald-100'
                                : 'bg-slate-950/60 border-white/10 text-slate-400 line-through opacity-75'
                            }`}
                          >
                            {on ? '✓' : '✕'} {t.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ===================== SUBVIEW 3: PER-USER GRANULAR STAGE & THEORY LOCK STUDIO ===================== */}
      {subView === 'user_locks' && (
        <div className="rounded-3xl border border-purple-400/40 bg-slate-900/90 p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/10">
            <div className="space-y-1">
              <h3 className="text-sm sm:text-base font-black text-white flex items-center gap-1.5">
                <Sliders className="w-4 h-4 text-purple-300" />
                <span>Cấp Khóa Cấp Độ &amp; Phân Quyền Lý Thuyết Cá Nhân Hóa Từng Học Viên</span>
              </h3>
              <p className="text-[11px] text-slate-400">
                Chuyển cấp 1–4 hoặc mở/khóa đích danh từng chuyên đề Lý Thuyết Anh/Trung cho học viên (đặc biệt học viên Cấp 1 muốn học vượt cấp).
              </p>
            </div>

            <select
              value={activeStudent?.id || ''}
              onChange={(e) => setSelectedStudentId(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-cyan-400/50 text-xs font-black text-white min-w-[260px]"
            >
              {students.map((s) => {
                const sm = getStageMeta(s.learnerStage, s.age, s.ageGroup);
                return (
                  <option key={s.id} value={s.id}>
                    {sm.icon} {s.displayName} (@{s.username}) · {sm.shortLabel}
                  </option>
                );
              })}
            </select>
          </div>

          {activeStudent ? (
            <div className="space-y-4">
              {/* Step 1: Select Stage 1-4 */}
              <div className="space-y-2">
                <div className="text-xs font-black text-cyan-200 uppercase">1. Cấp Độ Học Tập Của {activeStudent.displayName}:</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                  {LEARNER_STAGES_CATALOG.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => {
                        setUserStageDraft(st.id);
                        setUserPermDraft((p) => ({
                          ...p,
                          theoryMode: st.defaultTheoryMode,
                          allowConnectedSpeech: st.id !== 'stage_1_kids',
                          allowWritingStudio: st.id !== 'stage_1_kids',
                          allowExams: st.id !== 'stage_1_kids',
                          allowScenarios: st.id !== 'stage_1_kids'
                        }));
                      }}
                      className={`p-3 rounded-2xl border-2 text-left cursor-pointer transition ${
                        userStageDraft === st.id
                          ? 'border-amber-300 bg-amber-500/20 text-white shadow'
                          : 'border-white/10 bg-slate-950/70 text-slate-300 hover:border-white/30'
                      }`}
                    >
                      <div className="text-xs font-black">{st.icon} {st.shortLabel}</div>
                      <div className="text-[10px] opacity-80 mt-0.5">{st.ageRangeLabel}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Step 2: Theory Mode & Extended Capabilities */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="p-3.5 rounded-2xl bg-slate-950/75 border border-white/10 space-y-2">
                  <div className="text-xs font-black text-pink-200">2. Chế Độ Mở Lý Thuyết:</div>
                  {THEORY_MODES_META.map((m) => (
                    <label
                      key={m.id}
                      className={`flex items-start gap-2 p-2 rounded-xl border text-xs cursor-pointer ${
                        userPermDraft.theoryMode === m.id
                          ? 'bg-pink-500/20 border-pink-300/65 text-white'
                          : 'bg-slate-900/60 border-white/10 text-slate-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="admin_user_theory_mode"
                        checked={userPermDraft.theoryMode === m.id}
                        onChange={() => setUserPermDraft((p) => ({ ...p, theoryMode: m.id }))}
                        className="mt-0.5 accent-pink-400"
                      />
                      <div>
                        <div className="font-black">{m.icon} {m.label}</div>
                        <div className="text-[10.5px] opacity-80">{m.desc}</div>
                      </div>
                    </label>
                  ))}
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-950/75 border border-white/10 space-y-2">
                  <div className="text-xs font-black text-cyan-200">3. Quyền Mở Rộng Các Phân Hệ Đặc Biệt:</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {[
                      ['allowConnectedSpeech', '🔗 97 Mẫu Nối Từ – Bỏ Từ'],
                      ['allowWritingStudio', '✍️ Studio Tập Viết 214 Bộ'],
                      ['allowExams', '🏛️ Đề Thi IELTS·TOEIC·VSTEP'],
                      ['allowScenarios', '🎭 1.000 Tình Huống Đời Sống'],
                      ['allowStudyAbroad', '✈️ Hồ Sơ Du Học CSC'],
                      ['allowVideoComposer', '📝 Dịch Thuật Video AI']
                    ].map(([field, label]) => (
                      <label key={field} className="p-2.5 rounded-xl bg-slate-900/80 border border-white/10 flex items-center gap-2 font-bold text-slate-100 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(userPermDraft[field])}
                          onChange={(e) => setUserPermDraft((p) => ({ ...p, [field]: e.target.checked }))}
                          className="accent-cyan-400 w-4 h-4"
                        />
                        <span>{label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              {/* Step 3: Granular En & Zh Theory Domain Toggles (when Stage 1 or custom_domains) */}
              {userPermDraft.theoryMode !== 'full_theory' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="p-3.5 rounded-2xl bg-slate-950/75 border border-cyan-400/30 space-y-2">
                    <div className="text-xs font-black text-cyan-200">🇬🇧 Tích Mở Thêm Chuyên Đề Lý Thuyết Tiếng Anh:</div>
                    <div className="grid grid-cols-1 gap-1.5 max-h-[260px] overflow-y-auto custom-scrollbar pr-1">
                      {ALL_EN_THEORY_DOMAIN_CATALOG.map((d) => {
                        const checked = d.kidsSafe || userPermDraft.unlockedEnDomains.includes(d.id);
                        return (
                          <label key={d.id} className="flex items-center gap-2 p-2 rounded-xl bg-slate-900/80 border border-white/10 text-[11px] cursor-pointer">
                            <input
                              type="checkbox"
                              disabled={d.kidsSafe}
                              checked={checked}
                              onChange={() => toggleDraftArray('unlockedEnDomains', d.id)}
                              className="accent-cyan-400 w-3.5 h-3.5"
                            />
                            <span className={checked ? 'text-white font-bold' : 'text-slate-400'}>
                              {d.kidsSafe ? '🟢 [Mặc định Cấp 1] ' : ''}{d.label}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-slate-950/75 border border-rose-400/30 space-y-2">
                    <div className="text-xs font-black text-rose-200">🇨🇳 Tích Mở Thêm Chuyên Đề Lý Thuyết Tiếng Trung:</div>
                    <div className="grid grid-cols-1 gap-1.5 max-h-[260px] overflow-y-auto custom-scrollbar pr-1">
                      {ALL_ZH_THEORY_DOMAIN_CATALOG.map((d) => {
                        const checked = d.kidsSafe || userPermDraft.unlockedZhDomains.includes(d.id);
                        return (
                          <label key={d.id} className="flex items-center gap-2 p-2 rounded-xl bg-slate-900/80 border border-white/10 text-[11px] cursor-pointer">
                            <input
                              type="checkbox"
                              disabled={d.kidsSafe}
                              checked={checked}
                              onChange={() => toggleDraftArray('unlockedZhDomains', d.id)}
                              className="accent-rose-400 w-3.5 h-3.5"
                            />
                            <span className={checked ? 'text-white font-bold' : 'text-slate-400'}>
                              {d.kidsSafe ? '🟢 [Mặc định Cấp 1] ' : ''}{d.label}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/10">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSaveUserStagePermissions(false)}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-pink-500 via-purple-600 to-cyan-500 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer shadow"
                >
                  <Save className="w-4 h-4" />
                  <span>💾 Lưu Phân Cấp &amp; Quyền Lý Thuyết Cho {activeStudent.displayName}</span>
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSaveUserStagePermissions(true)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 border border-white/15 text-slate-200 text-xs font-bold cursor-pointer"
                >
                  🔄 Đặt Lại Mặc Định Của Cấp Này
                </button>
              </div>
            </div>
          ) : (
            <div className="p-6 text-center text-xs text-slate-400">Chưa có tài khoản học viên nào.</div>
          )}
        </div>
      )}

      {/* ===================== SUBVIEW 4: THEORY UNLOCK REQUESTS QUEUE ===================== */}
      {subView === 'requests' && (
        <div className="rounded-3xl border border-amber-400/35 bg-slate-900/90 p-4 sm:p-5 space-y-3">
          <h3 className="text-sm sm:text-base font-black text-amber-200 flex items-center gap-1.5">
            <Bell className="w-4 h-4" />
            <span>Hàng Đợi Học Viên Cấp 1 Xin Mở Thêm Lý Thuyết / Kiến Thức ({requests.length})</span>
          </h3>
          {requests.length === 0 ? (
            <div className="p-6 rounded-2xl bg-slate-950/70 text-xs text-slate-400 text-center">
              Hiện chưa có yêu cầu xin mở khóa nào từ học viên.
            </div>
          ) : (
            <div className="space-y-2">
              {requests.map((r) => (
                <div key={r.id} className="p-3.5 rounded-2xl bg-slate-950/80 border border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="space-y-0.5 min-w-0">
                    <div className="font-black text-white">
                      💌 {r.studentName} — xin mở: <span className="text-amber-300">{r.targetLabel}</span>
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Loại: {r.requestKind} · Mã: <code className="text-cyan-300">{r.targetKey}</code> · Gửi lúc {String(r.createdAt || '').slice(0, 16).replace('T', ' ')}
                    </div>
                    {r.status !== 'pending' && (
                      <div className="text-[11px] font-bold text-emerald-300">
                        {r.status === 'approved' ? '✅ Đã duyệt' : '❌ Đã từ chối'} bởi {r.reviewedBy} ({r.reviewedRole})
                      </div>
                    )}
                  </div>
                  {r.status === 'pending' ? (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => handleReviewRequest(r.id, 'approve')}
                        className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs inline-flex items-center gap-1 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Duyệt Mở Ngay
                      </button>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => handleReviewRequest(r.id, 'reject')}
                        className="px-3 py-2 rounded-xl bg-rose-500/20 border border-rose-400/50 text-rose-200 font-black text-xs inline-flex items-center gap-1 cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Giữ Khóa
                      </button>
                    </div>
                  ) : (
                    <span className={`px-2.5 py-1 rounded-full text-[10.5px] font-black ${r.status === 'approved' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-200'}`}>
                      {r.status.toUpperCase()}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
