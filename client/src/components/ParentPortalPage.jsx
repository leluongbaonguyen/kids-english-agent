import { useState, useEffect, useCallback } from 'react';
import {
  HeartHandshake,
  ShieldCheck,
  Clock,
  CreditCard,
  Award,
  RefreshCw,
  CheckCircle2,
  Save,
  Crown,
  BookOpen,
  MessageSquareHeart,
  Lock,
  Eye,
  LogOut,
  Send,
  Star,
  AlertCircle
} from 'lucide-react';
import { apiRequest } from '../services/apiClient.js';
import {
  getTierMeta,
  formatVnd,
  openSubscriptionUpgradeModal
} from '../services/subscriptionTierEngine.js';
import { useChildLock } from '../contexts/ChildLockContext.jsx';
import SystemGrowthChartsPanel from './SystemGrowthChartsPanel.jsx';
import StudentEvaluationChartsPanel from './StudentEvaluationChartsPanel.jsx';
import RoleActorSyncBanner from './RoleActorSyncBanner.jsx';
import { NotificationBellButton } from './GlobalNotificationCenter.jsx';
import { subscribeRoleRealtimeSync } from '../services/roleRealtimeSync.js';
import {
  THEORY_MODES_META,
  ALL_EN_THEORY_DOMAIN_CATALOG,
  ALL_ZH_THEORY_DOMAIN_CATALOG,
  getStageMeta
} from '../services/learnerStageEngine.js';

const PARENT_NAV_ITEMS = [
  { id: 'overview', icon: '💖', short: 'Hồ Sơ Con', label: 'Hồ Sơ & Biểu Đồ Của Con' },
  { id: 'homework', icon: '📝', short: 'Bài Tập', label: 'Bài Tập Về Nhà & Điểm Số' },
  { id: 'teacher_bridge', icon: '👩‍🏫', short: 'Giáo Viên', label: 'Liên Kết Giáo Viên & Báo Cáo' },
  { id: 'safety', icon: '🛡️', short: 'An Toàn', label: 'Kiểm Soát Giờ Học & Game' },
  { id: 'billing', icon: '👑', short: 'Gói Học', label: 'Gói Học VIP & Thanh Toán' }
];

function unwrapResp(raw) {
  if (raw && typeof raw === 'object' && raw.data && typeof raw.data === 'object') {
    return { ...raw, ...raw.data };
  }
  return raw || {};
}

export default function ParentPortalPage({
  currentUser,
  standaloneShell = false,
  onOpenStudentPreview,
  onLogout,
  onNavigateTab,
  addToast
}) {
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [overview, setOverview] = useState(null);
  const [selectedChildId, setSelectedChildId] = useState('');
  const [replyDrafts, setReplyDrafts] = useState({});
  const [praiseMsg, setPraiseMsg] = useState('');
  const [praiseStars, setPraiseStars] = useState(20);
  const [teacherMsg, setTeacherMsg] = useState('');
  const [linkChildOpen, setLinkChildOpen] = useState(false);
  const [linkChildForm, setLinkChildForm] = useState({ studentUsername: '', studentPassword: '', relationLabel: 'Con yêu' });
  const [ctrlForm, setCtrlForm] = useState({
    dailyStudyGoalMin: 30,
    dailyGameLimitMin: 25,
    bedtimeHour: 21,
    blockHellMode: false,
    focusModeEnabled: true,
    weeklyReportEnabled: true
  });
  const [theoryPermForm, setTheoryPermForm] = useState({
    theoryMode: 'kids_alphabet_only',
    unlockedEnDomains: [],
    unlockedZhDomains: [],
    allowConnectedSpeech: false,
    allowWritingStudio: false,
    allowExams: false,
    allowScenarios: false
  });
  const [showDomainMatrix, setShowDomainMatrix] = useState(false);

  const { isChildLocked, activateLock, requestUnlock } = useChildLock();

  const role = String(currentUser?.role || '').toLowerCase();
  const hasParentAccess = role === 'parent' || role === 'admin';

  const loadParentData = useCallback(async () => {
    if (!hasParentAccess) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const { data: raw } = await apiRequest('/api/v1/parent/overview', { method: 'GET', retries: 1 });
      const res = unwrapResp(raw);
      if (res?.ok) {
        setOverview(res);
        const firstChild = res.children?.[0];
        if (firstChild) {
          setSelectedChildId((prev) => prev || firstChild.id);
          setCtrlForm(firstChild.controls);
        }
      }
    } catch (err) {
      addToast?.(err?.message || 'Không thể tải Trung Tâm Phụ Huynh.', 'error');
    } finally {
      setLoading(false);
    }
  }, [hasParentAccess, addToast]);

  useEffect(() => {
    loadParentData();
  }, [loadParentData]);

  // Instant 3-Actor Realtime Sync: auto-refresh parent console when teacher grades/assigns/reports or child finishes lessons
  useEffect(() => {
    if (!hasParentAccess) return undefined;
    return subscribeRoleRealtimeSync((evt) => {
      if (evt?.type !== 'role_sync_event') return;
      const interesting = new Set([
        'homework_assigned',
        'homework_graded',
        'homework_submitted',
        'student_progress_live',
        'parent_report_sent',
        'teacher_note_updated',
        'teacher_student_managed',
        'parent_link_updated',
        'theory_unlock_requested',
        'stage_permissions_updated'
      ]);
      if (interesting.has(evt.eventKind)) {
        loadParentData();
        if (evt.actorRole !== 'parent' && evt.summaryVi) {
          addToast?.(`⚡ ${evt.summaryVi}`, 'info');
        }
      }
    });
  }, [hasParentAccess, loadParentData, addToast]);

  const children = overview?.children || [];
  const activeChild = children.find((c) => c.id === selectedChildId) || children[0] || null;

  useEffect(() => {
    if (activeChild?.controls) {
      setCtrlForm(activeChild.controls);
    }
    if (activeChild) {
      const p = activeChild.stagePermissions || activeChild.controls?.theoryPermissions || {};
      const stMeta = getStageMeta(activeChild.learnerStage, activeChild.age, activeChild.ageGroup);
      setTheoryPermForm({
        theoryMode: p.theoryMode || (stMeta.id === 'stage_1_kids' ? 'kids_alphabet_only' : 'full_theory'),
        unlockedEnDomains: Array.isArray(p.unlockedEnDomains) ? p.unlockedEnDomains : [],
        unlockedZhDomains: Array.isArray(p.unlockedZhDomains) ? p.unlockedZhDomains : [],
        allowConnectedSpeech: Boolean(p.allowConnectedSpeech ?? stMeta.id !== 'stage_1_kids'),
        allowWritingStudio: Boolean(p.allowWritingStudio ?? stMeta.id !== 'stage_1_kids'),
        allowExams: Boolean(p.allowExams ?? stMeta.id !== 'stage_1_kids'),
        allowScenarios: Boolean(p.allowScenarios ?? stMeta.id !== 'stage_1_kids')
      });
    }
  }, [activeChild?.id, activeChild?.learnerStage, activeChild?.updatedAt]);

  const handleReplyReport = async (reportId) => {
    setSaving(true);
    try {
      await apiRequest(`/api/v1/parent/reports/${encodeURIComponent(reportId)}/reply`, {
        method: 'POST',
        body: JSON.stringify({
          reply: (replyDrafts[reportId] || 'Phụ huynh đã xem báo cáo, cảm ơn thầy/cô rất nhiều!').trim()
        })
      });
      addToast?.('💌 Đã xác nhận & gửi phản hồi 2 chiều trực tiếp tới Giáo Viên!', 'success');
      await loadParentData();
    } catch (err) {
      addToast?.(err?.message || 'Không thể gửi phản hồi lúc này.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSendFamilyPraise = async (e) => {
    e?.preventDefault?.();
    if (!activeChild || !praiseMsg.trim()) return;
    setSaving(true);
    try {
      const { data: raw } = await apiRequest('/api/v1/parent/encourage', {
        method: 'POST',
        body: JSON.stringify({
          studentUserId: activeChild.id,
          kind: 'parent_praise',
          message: praiseMsg.trim(),
          rewardStars: Number(praiseStars) || 0
        })
      });
      const res = unwrapResp(raw);
      if (res?.ok) {
        addToast?.(
          `💖 Đã gửi lời động viên${res.rewardStars > 0 ? ` + thưởng ${res.rewardStars} ⭐` : ''} thẳng vào tài khoản bé ${activeChild.displayName}!`,
          'success'
        );
        setPraiseMsg('');
        await loadParentData();
      }
    } catch (err) {
      addToast?.(err?.message || 'Gửi lời động viên thất bại.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSendMessageToTeacher = async (e) => {
    e?.preventDefault?.();
    if (!activeChild || !teacherMsg.trim()) return;
    setSaving(true);
    try {
      const { data: raw } = await apiRequest('/api/v1/parent/encourage', {
        method: 'POST',
        body: JSON.stringify({
          studentUserId: activeChild.id,
          kind: 'teacher_message',
          message: teacherMsg.trim()
        })
      });
      const res = unwrapResp(raw);
      if (res?.ok) {
        addToast?.('📩 Đã gửi tin nhắn trao đổi trực tiếp sang Bàn Làm Việc Giáo Viên!', 'success');
        setTeacherMsg('');
        await loadParentData();
      }
    } catch (err) {
      addToast?.(err?.message || 'Gửi tin nhắn tới Giáo Viên thất bại.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleLinkChildSubmit = async (e) => {
    e?.preventDefault?.();
    if (!linkChildForm.studentUsername.trim() || !linkChildForm.studentPassword) return;
    setSaving(true);
    try {
      const { data: raw } = await apiRequest('/api/v1/parent/link-child', {
        method: 'POST',
        body: JSON.stringify(linkChildForm)
      });
      const res = unwrapResp(raw);
      if (res?.ok) {
        addToast?.(`👨‍👩‍👧 Đã gắn thành công bé ${res.child?.displayName || linkChildForm.studentUsername} vào tài khoản Phụ Huynh!`, 'success');
        setLinkChildForm({ studentUsername: '', studentPassword: '', relationLabel: 'Con yêu' });
        setLinkChildOpen(false);
        await loadParentData();
      } else {
        addToast?.(res?.error || 'Không thể gắn tài khoản con.', 'error');
      }
    } catch (err) {
      addToast?.(err?.message || 'Gắn tài khoản con thất bại.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleUnlinkChild = async (child) => {
    if (!window.confirm(`Gỡ liên kết quản lý bé ${child.displayName} khỏi tài khoản Phụ Huynh của bạn?`)) return;
    setSaving(true);
    try {
      await apiRequest(`/api/v1/parent/link-child/${encodeURIComponent(child.id)}`, { method: 'DELETE' });
      addToast?.(`Đã gỡ liên kết bé ${child.displayName}.`, 'info');
      setSelectedChildId('');
      await loadParentData();
    } catch (err) {
      addToast?.(err?.message || 'Không thể gỡ liên kết.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleExportFamilyReport = () => {
    if (!activeChild) return;
    const ev = activeChild.evaluationSummary || {};
    const radar = ev.skillRadar || {};
    const html = `<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>Báo Cáo Học Tập - ${activeChild.displayName}</title><style>body{font-family:Arial,sans-serif;line-height:1.6;padding:24px;color:#111}h1{color:#9d174d;border-bottom:2px solid #ec4899;padding-bottom:8px}.grid{display:flex;gap:12px;flex-wrap:wrap;margin:14px 0}.box{border:1px solid #f472b6;border-radius:10px;padding:10px 14px;background:#fdf2f8;min-width:140px}table{width:100%;border-collapse:collapse;margin-top:12px}th,td{border:1px solid #e5e7eb;padding:8px;text-align:left}</style></head><body><h1>BÁO CÁO HỌC TẬP GIA ĐÌNH — ${activeChild.displayName}</h1><p><strong>Tài khoản:</strong> @${activeChild.username} · <strong>Cấp độ:</strong> ${activeChild.level} · <strong>Ngày xuất:</strong> ${new Date().toLocaleDateString('vi-VN')}</p><div class="grid"><div class="box"><strong>Điểm TB:</strong> ${ev.overallScore || 88}/100</div><div class="box"><strong>Hoàn thành BT:</strong> ${ev.homeworkRatePct || 0}%</div><div class="box"><strong>Từ Anh:</strong> ${activeChild.enMastered} từ</div><div class="box"><strong>Từ HSK:</strong> ${activeChild.zhMastered} từ</div><div class="box"><strong>Sao thưởng:</strong> ${activeChild.stars} ⭐</div><div class="box"><strong>Chuỗi học:</strong> ${activeChild.streak} ngày</div></div><h2>Phân Tích 6 Kỹ Năng Song Ngữ</h2><table><tr><th>Nghe</th><th>Nói</th><th>Đọc</th><th>Viết</th><th>Từ Vựng Anh</th><th>HSK Trung</th></tr><tr><td>${radar.listening || 85}</td><td>${radar.speaking || 84}</td><td>${radar.reading || 88}</td><td>${radar.writing || 83}</td><td>${radar.englishVocab || 86}</td><td>${radar.chineseHsk || 85}</td></tr></table><h2>Nhận Xét &amp; Báo Cáo Từ Giáo Viên</h2>${(activeChild.progressReports || []).map((r) => `<p><strong>${r.periodLabel} (${r.teacherName}):</strong> Điểm ${r.overallScore}/100 — Điểm mạnh: ${r.strengths || 'Tốt'} · Phối hợp: ${r.actionPlan || 'Duy trì học đều'}</p>`).join('') || '<p>Đang học tập ổn định.</p>'}</body></html>`;
    const blob = new Blob(['\uFEFF', html], { type: 'application/msword;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `bao-cao-hoc-tap-${activeChild.username || 'con'}-${new Date().toISOString().slice(0, 10)}.doc`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    addToast?.(`📄 Đã xuất Báo Cáo Học Tập Gia Đình (.doc) cho bé ${activeChild.displayName}!`, 'success');
  };

  const handleReadFeedbackAloud = async (text) => {
    if (!text) return;
    try {
      const mod = await import('../services/nativeSpeechEngine.js');
      await mod.speakVietnamese(text);
    } catch {}
  };

  const handleSaveControls = async (e) => {
    e.preventDefault();
    if (!activeChild) return;
    setSaving(true);
    try {
      await apiRequest('/api/v1/parent/controls', {
        method: 'PUT',
        body: JSON.stringify({
          studentUserId: activeChild.id,
          ...ctrlForm,
          theoryPermissions: theoryPermForm
        })
      });
      addToast?.(`🛡️ Đã lưu cấu hình giờ học, giới hạn game & phân quyền Lý Thuyết cho bé ${activeChild.displayName}!`, 'success');
      await loadParentData();
    } catch (err) {
      addToast?.(err?.message || 'Lưu cài đặt thất bại.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleParentReviewUnlockRequest = async (reqId, decision) => {
    setSaving(true);
    try {
      await apiRequest(`/api/v1/parent/theory-requests/${encodeURIComponent(reqId)}/review`, {
        method: 'POST',
        body: JSON.stringify({
          decision,
          note: decision === 'approve' ? 'Phụ huynh đồng ý mở khóa chuyên đề này cho con.' : 'Phụ huynh giữ khóa theo đúng độ tuổi của con.'
        })
      });
      addToast?.(
        decision === 'approve'
          ? '✅ Đã duyệt mở khóa & đẩy quyền thẳng sang tài khoản học của con!'
          : '🛡️ Đã giữ khóa chuyên đề theo đúng độ tuổi.',
        'success'
      );
      await loadParentData();
    } catch (err) {
      addToast?.(err?.message || 'Không xử lý được yêu cầu lúc này.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const toggleParentTheoryDomain = (field, id) => {
    setTheoryPermForm((prev) => {
      const cur = Array.isArray(prev[field]) ? prev[field] : [];
      return {
        ...prev,
        theoryMode: prev.theoryMode === 'kids_alphabet_only' ? 'custom_domains' : prev.theoryMode,
        [field]: cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]
      };
    });
  };

  if (!hasParentAccess) {
    return (
      <section data-parent-portal="true" className="parent-card p-6 max-w-2xl mx-auto text-center space-y-3">
        <div className="text-4xl">👨‍👩‍👧</div>
        <h2 className="text-lg font-black text-white">Trung Tâm Phụ Huynh &amp; Gia Đình</h2>
        <p className="text-xs text-pink-100/90">
          Khu vực này dành riêng cho tài khoản <strong>Phụ Huynh (Parent)</strong> hoặc <strong>Siêu Admin</strong>.
        </p>
        <button
          type="button"
          onClick={() => onNavigateTab?.('home')}
          className="parent-btn-primary px-5 py-2.5 rounded-xl text-xs font-black cursor-pointer"
        >
          ← Quay Về Trung Tâm Học Tập
        </button>
      </section>
    );
  }

  const tierMeta = getTierMeta(activeChild?.tier || 'basic');
  const pendingHwCount = (activeChild?.assignments || []).filter((a) => a.status === 'assigned').length;
  const unreadReportsCount = (activeChild?.progressReports || []).filter((r) => !r.parentAcknowledged).length;

  const maxChildrenLimit = overview?.maxChildrenLimit || 3;
  const canAddMoreChildren = children.length < maxChildrenLimit;

  const familyLinkBar = (
    <section
      data-parent-family-links="true"
      className="parent-card p-3.5 sm:p-4 space-y-3 border-2 border-amber-300/50"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-[10px] font-black uppercase text-amber-300">
            👨‍👩‍👧 Quản Lý Con Của Tôi • Giới Hạn Tối Đa {maxChildrenLimit} Học Sinh / 1 Phụ Huynh
          </div>
          <div className="text-xs sm:text-sm font-black text-white">
            Đang gắn {children.length}/{maxChildrenLimit} con
            {activeChild ? ` · Đang xem: ${activeChild.displayName} (@${activeChild.username})` : ''}
          </div>
        </div>
        <button
          type="button"
          data-parent-add-child-btn="true"
          disabled={!canAddMoreChildren}
          onClick={() => setLinkChildOpen((v) => !v)}
          className="px-3 py-1.5 rounded-xl parent-btn-primary text-[11px] font-black cursor-pointer disabled:opacity-50"
        >
          {canAddMoreChildren ? `+ Gắn Tài Khoản Con (${children.length}/${maxChildrenLimit})` : `✓ Đã Đủ Tối Đa ${maxChildrenLimit}/${maxChildrenLimit} Con`}
        </button>
      </div>

      {/* Clickable Linked Children Cards (Max 3) */}
      {children.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {children.map((ch) => {
            const isSel = ch.id === activeChild?.id;
            return (
              <div
                key={ch.id}
                onClick={() => setSelectedChildId(ch.id)}
                className={`p-2.5 rounded-2xl border flex items-center justify-between gap-2 cursor-pointer transition ${
                  isSel
                    ? 'bg-pink-500/25 border-amber-300 shadow'
                    : 'bg-slate-950/65 border-pink-300/25 hover:border-pink-300/60'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-xs font-black text-white truncate">🧒 {ch.displayName}</div>
                  <div className="text-[10px] text-amber-200 truncate">
                    @{ch.username} · {ch.level} · {ch.relationLabel || 'Con yêu'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleUnlinkChild(ch);
                  }}
                  className="px-2 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/40 text-rose-200 text-[10px] font-black cursor-pointer shrink-0"
                  title="Gỡ liên kết con này"
                >
                  Gỡ
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Inline PBKDF2-Verified Link Child Form */}
      {linkChildOpen && canAddMoreChildren && (
        <form onSubmit={handleLinkChildSubmit} className="p-3 rounded-2xl bg-slate-950/85 border border-amber-300/40 space-y-2">
          <div className="text-[11px] font-black text-amber-200">
            🔐 Xác Thực Gắn Con Mới (Nhập đúng tên đăng nhập &amp; mật khẩu tài khoản của con, tối đa {maxChildrenLimit} con):
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
            <input
              type="text"
              required
              value={linkChildForm.studentUsername}
              onChange={(e) => setLinkChildForm((p) => ({ ...p, studentUsername: e.target.value }))}
              placeholder="Tên đăng nhập của con..."
              className="px-3 py-2 rounded-xl bg-[#1a0d2e] border border-pink-300/35 text-xs font-bold text-white"
            />
            <input
              type="password"
              required
              value={linkChildForm.studentPassword}
              onChange={(e) => setLinkChildForm((p) => ({ ...p, studentPassword: e.target.value }))}
              placeholder="Mật khẩu tài khoản con..."
              className="px-3 py-2 rounded-xl bg-[#1a0d2e] border border-pink-300/35 text-xs font-bold text-white"
            />
            <input
              type="text"
              value={linkChildForm.relationLabel}
              onChange={(e) => setLinkChildForm((p) => ({ ...p, relationLabel: e.target.value }))}
              placeholder="Quan hệ (Con gái / Con trai)"
              className="px-3 py-2 rounded-xl bg-[#1a0d2e] border border-pink-300/35 text-xs font-bold text-white"
            />
            <button
              type="submit"
              disabled={saving}
              className="px-3 py-2 rounded-xl parent-btn-primary text-xs font-black cursor-pointer"
            >
              {saving ? 'Đang xác thực...' : '✅ Xác Thực & Gắn Con'}
            </button>
          </div>
        </form>
      )}
    </section>
  );

  const mainContent = !activeChild ? (
    <div data-parent-portal="true" className="space-y-4">
      <RoleActorSyncBanner activeActorRole="parent" />
      {familyLinkBar}
      <div className="parent-card p-6 text-center space-y-2">
        <div className="text-3xl">👨‍👩‍👧</div>
        <h3 className="text-base font-black text-white">Chưa có tài khoản con nào được gắn</h3>
        <p className="text-xs text-pink-100/80">
          Bấm nút <strong>"+ Gắn Tài Khoản Con (0/3)"</strong> ở ngay trên để tự xác thực gắn con bằng tài khoản &amp; mật khẩu của bé, hoặc nhờ Quản trị viên gán giúp (tối đa 3 học sinh / 1 phụ huynh).
        </p>
      </div>
    </div>
  ) : (
    <div data-parent-portal="true" data-parent-child-console="true" className="space-y-4">
      <RoleActorSyncBanner activeActorRole="parent" />
      {familyLinkBar}

      {/* ==================== TAB 1: CHILD OVERVIEW, CHARTS & FAMILY ENCOURAGEMENT ==================== */}
      {activeTab === 'overview' && (
        <div className="space-y-4">
          {/* Active Parental Guard Live Status Strip + 1-Click Family Word Report Export */}
          <div
            data-parent-live-guard-summary="true"
            className="parent-card p-3 sm:p-3.5 flex flex-wrap items-center justify-between gap-2 text-[11px]"
          >
            <div className="flex flex-wrap items-center gap-2 font-black">
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-300/45 text-emerald-200">
                ⏱️ Mục tiêu: {ctrlForm.dailyStudyGoalMin}p/ngày
              </span>
              <span className="px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-300/45 text-amber-200">
                🎮 Game: {ctrlForm.dailyGameLimitMin === 0 ? 'Đã khóa' : `${ctrlForm.dailyGameLimitMin}p/ngày`}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-cyan-500/20 border border-cyan-300/45 text-cyan-200">
                🌙 Đi ngủ: {ctrlForm.bedtimeHour}:00
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                data-parent-export-report-btn="true"
                onClick={handleExportFamilyReport}
                className="px-3 py-1.5 rounded-xl bg-amber-400/20 hover:bg-amber-400/35 border border-amber-300/55 text-amber-100 font-black cursor-pointer"
              >
                📄 Xuất Báo Cáo Word
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('safety')}
                className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-pink-100 font-black cursor-pointer"
              >
                🛡️ Sửa Giờ Học
              </button>
            </div>
          </div>

          {pendingHwCount > 0 && (
            <div className="rounded-2xl p-3 bg-amber-500/20 border border-amber-300/60 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 text-amber-100 font-black">
                <AlertCircle className="w-4 h-4 text-amber-300 shrink-0" />
                <span>Bé {activeChild.displayName} hiện còn {pendingHwCount} bài tập Giáo Viên giao chưa hoàn thành!</span>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('homework')}
                className="px-3 py-1 rounded-lg bg-amber-400 text-slate-950 font-black text-[11px] cursor-pointer"
              >
                Xem Bài Tập →
              </button>
            </div>
          )}

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
            <div className="parent-card p-3.5">
              <div className="text-[10.5px] font-black text-amber-300 uppercase">Điểm Đánh Giá TB</div>
              <div className="text-2xl font-black text-white font-mono mt-1">{activeChild.evaluationSummary?.overallScore || 88}/100</div>
              <div className="text-[10px] text-pink-100/75">Cấp độ hiện tại: {activeChild.level}</div>
            </div>
            <div className="parent-card p-3.5">
              <div className="text-[10.5px] font-black text-emerald-300 uppercase">Hoàn Thành Bài Tập</div>
              <div className="text-2xl font-black text-emerald-200 font-mono mt-1">{activeChild.evaluationSummary?.homeworkRatePct || 0}%</div>
              <div className="text-[10px] text-pink-100/75">{activeChild.assignments?.length || 0} bài Giáo Viên giao</div>
            </div>
            <div className="parent-card p-3.5">
              <div className="text-[10.5px] font-black text-cyan-300 uppercase">Từ Vựng Đã Thuộc</div>
              <div className="text-2xl font-black text-cyan-200 font-mono mt-1">{activeChild.enMastered + activeChild.zhMastered}</div>
              <div className="text-[10px] text-pink-100/75">🇬🇧 {activeChild.enMastered} · 🇨🇳 {activeChild.zhMastered} HSK</div>
            </div>
            <div className="parent-card p-3.5">
              <div className="text-[10.5px] font-black text-pink-300 uppercase">Sao &amp; Chuỗi Học</div>
              <div className="text-2xl font-black text-amber-200 font-mono mt-1">⭐ {activeChild.stars}</div>
              <div className="text-[10px] text-pink-100/75">🔥 Chuỗi liên tiếp {activeChild.streak} ngày</div>
            </div>
          </div>

          <StudentEvaluationChartsPanel
            studentName={activeChild.displayName}
            overallScore={activeChild.evaluationSummary?.overallScore || 88}
            homeworkRatePct={activeChild.evaluationSummary?.homeworkRatePct || 85}
            skillRadar={activeChild.evaluationSummary?.skillRadar}
            scoreTrend={activeChild.evaluationSummary?.scoreTrend}
          />

          {/* Family Praise & Bonus Stars directly into Child's Account */}
          <form onSubmit={handleSendFamilyPraise} className="parent-card p-4 space-y-2.5 border-2 border-amber-300/45">
            <div className="text-xs font-black text-amber-200 flex items-center gap-1.5">
              <Star className="w-4 h-4 text-amber-300 fill-amber-300" />
              <span>Gửi Lời Động Viên &amp; Thưởng Sao Gia Đình Tới Tài Khoản Bé {activeChild.displayName}</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-2">
              <input
                type="text"
                value={praiseMsg}
                onChange={(e) => setPraiseMsg(e.target.value)}
                placeholder="VD: Bố mẹ rất tự hào vì con hoàn thành hết bài tập Tiếng Anh & HSK hôm nay! 💖"
                className="md:col-span-7 px-3 py-2.5 rounded-xl bg-slate-950/85 border border-pink-300/40 text-xs font-bold text-white"
              />
              <select
                value={praiseStars}
                onChange={(e) => setPraiseStars(Number(e.target.value))}
                className="md:col-span-2 px-2.5 py-2.5 rounded-xl bg-slate-950/85 border border-amber-300/45 text-xs font-black text-amber-200"
              >
                <option value={10}>+10 ⭐</option>
                <option value={20}>+20 ⭐</option>
                <option value={50}>+50 ⭐</option>
                <option value={100}>+100 ⭐</option>
              </select>
              <button
                type="submit"
                disabled={saving}
                className="md:col-span-3 py-2.5 px-3 rounded-xl parent-btn-primary text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>💖 Gửi Lời Khen</span>
              </button>
            </div>
          </form>

          <SystemGrowthChartsPanel
            title={`📈 Tiến Trình Tăng Trưởng Của Bé ${activeChild.displayName}`}
            subtitle="Theo dõi đều đặn từng tuần để đồng hành sát sao cùng con"
            compact
            metricsOverride={{ totalUsers: 1, avgScore: activeChild.evaluationSummary?.overallScore || 88 }}
          />
        </div>
      )}

      {/* ==================== TAB 2: HOMEWORK & GRADES MONITOR ==================== */}
      {activeTab === 'homework' && (
        <div className="space-y-4">
          <section className="parent-card p-4 space-y-3">
            <h3 className="text-sm font-black text-white flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-amber-300" />
              <span>Danh Sách Bài Tập Về Nhà Giáo Viên Giao ({activeChild.assignments?.length || 0})</span>
            </h3>
            {(activeChild.assignments || []).length === 0 ? (
              <div className="p-4 rounded-xl bg-slate-950/60 text-xs text-pink-100/80 text-center">
                Hiện chưa có bài tập nào được giao cho bé.
              </div>
            ) : (
              <div className="space-y-2">
                {activeChild.assignments.map((a) => (
                  <div key={a.id} className="p-3 rounded-xl bg-slate-950/75 border border-pink-300/30 flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-black text-white">{a.title}</div>
                      <div className="text-[10.5px] text-pink-200/80">
                        GV: {a.teacherName} · Hạn: {a.dueDate || 'Nhắc hằng ngày'}
                        {a.teacherFeedback ? ` · Nhận xét: "${a.teacherFeedback}"` : ''}
                      </div>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-[10.5px] font-black ${
                      a.status === 'graded'
                        ? 'bg-emerald-500/25 text-emerald-200'
                        : a.status === 'submitted'
                          ? 'bg-cyan-500/25 text-cyan-200'
                          : 'bg-amber-400/25 text-amber-200'
                    }`}>
                      {a.status === 'graded' ? `✅ ${a.score}/100 điểm` : a.status === 'submitted' ? '⏳ Đã nộp chờ chấm' : '🔔 Chưa hoàn thành'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* ==================== TAB 3: TEACHER BRIDGE, REPORTS & 2-WAY MESSAGING ==================== */}
      {activeTab === 'teacher_bridge' && (
        <div className="space-y-4">
          {/* Direct Message to Teacher */}
          <form onSubmit={handleSendMessageToTeacher} className="parent-card p-4 space-y-2.5 border-2 border-cyan-300/45">
            <h3 className="text-sm font-black text-cyan-200 flex items-center gap-1.5">
              <MessageSquareHeart className="w-4 h-4" />
              <span>Nhắn Tin Trao Đổi Trực Tiếp Tới Giáo Viên Phụ Trách</span>
            </h3>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={teacherMsg}
                onChange={(e) => setTeacherMsg(e.target.value)}
                placeholder="VD: Nhờ thầy/cô tuần này giao thêm bài luyện nghe HSK 2 & phát âm IPA cho bé giúp gia đình nhé!"
                className="flex-1 px-3 py-2.5 rounded-xl bg-slate-950/85 border border-cyan-300/40 text-xs font-bold text-white"
              />
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2.5 rounded-xl parent-btn-primary text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Gửi Giáo Viên</span>
              </button>
            </div>
          </form>

          {/* Teacher Evaluation Reports with 2-Way Reply */}
          <section data-parent-eval-reports="true" className="parent-card p-4 space-y-3">
            <h3 className="text-sm font-black text-white flex items-center gap-1.5">
              <Award className="w-4 h-4 text-amber-300" />
              <span>Báo Cáo Đánh Giá Định Kỳ Từ Giáo Viên ({activeChild.progressReports?.length || 0})</span>
            </h3>
            {(activeChild.progressReports || []).length === 0 ? (
              <div className="p-4 rounded-xl bg-slate-950/60 text-xs text-pink-100/80 text-center">
                Chưa có báo cáo định kỳ mới. Khi Giáo Viên gửi báo cáo kèm biểu đồ, báo cáo sẽ hiện ngay tại đây.
              </div>
            ) : (
              <div className="space-y-3">
                {activeChild.progressReports.map((rep) => (
                  <div key={rep.id} className="p-3.5 rounded-2xl bg-slate-950/75 border border-amber-300/40 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-xs font-black text-amber-200">{rep.periodLabel} · GV {rep.teacherName}</div>
                        <div className="text-[11px] text-white font-bold">
                          Điểm tổng: <strong className="text-emerald-300">{rep.overallScore}/100</strong> · Hoàn thành bài: <strong>{rep.homeworkRatePct}%</strong>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleReadFeedbackAloud(`Báo cáo ${rep.periodLabel} của giáo viên ${rep.teacherName}. Điểm tổng ${rep.overallScore} trên 100. ${rep.strengths || ''} ${rep.actionPlan || ''}`)}
                          className="px-2.5 py-0.5 rounded-full bg-cyan-500/25 border border-cyan-300/45 text-cyan-100 text-[10px] font-black cursor-pointer"
                          title="Đọc to báo cáo bằng giọng tiếng Việt chuẩn"
                        >
                          🔊 Nghe
                        </button>
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black ${rep.parentAcknowledged ? 'bg-emerald-500/25 text-emerald-200' : 'bg-amber-400/25 text-amber-200'}`}>
                          {rep.parentAcknowledged ? '✅ Đã xác nhận' : '🔔 Báo cáo mới'}
                        </span>
                      </div>
                    </div>
                    {rep.strengths && <div className="text-xs text-emerald-100">🌟 Điểm mạnh: {rep.strengths}</div>}
                    {rep.improvements && <div className="text-xs text-amber-100">🎯 Cần rèn thêm: {rep.improvements}</div>}
                    {rep.actionPlan && <div className="text-xs text-cyan-100">📌 Phối hợp tại nhà: {rep.actionPlan}</div>}

                    {rep.parentAcknowledged ? (
                      <div className="p-2 rounded-lg bg-emerald-950/60 border border-emerald-400/35 text-[11px] text-emerald-200">
                        💌 Phản hồi của gia đình: "{rep.parentReply}"
                      </div>
                    ) : (
                      <div className="flex flex-col sm:flex-row gap-2 pt-1">
                        <input
                          type="text"
                          value={replyDrafts[rep.id] || ''}
                          onChange={(e) => setReplyDrafts((p) => ({ ...p, [rep.id]: e.target.value }))}
                          placeholder="Gửi lời cảm ơn hoặc trao đổi lại với Giáo Viên..."
                          className="flex-1 px-3 py-2 rounded-xl bg-[#1b0e30] border border-pink-300/35 text-xs text-white"
                        />
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => handleReplyReport(rep.id)}
                          className="px-4 py-2 rounded-xl parent-btn-primary text-xs font-black cursor-pointer shrink-0"
                        >
                          ✅ Xác Nhận &amp; Gửi GV
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Teacher Notes & Family Log */}
          <section className="parent-card p-4 space-y-2.5">
            <h4 className="text-xs font-black text-pink-200">📒 Sổ Liên Lạc &amp; Nhận Xét Học Tập ({activeChild.teacherNotes?.length || 0})</h4>
            <div className="space-y-2">
              {(activeChild.teacherNotes || []).map((n) => (
                <div key={n.id} className="p-3 rounded-xl bg-slate-950/65 border border-pink-300/25 text-xs space-y-1">
                  <div className="flex items-center justify-between text-[10.5px] text-amber-200 font-black">
                    <span>{n.teacherName}</span>
                    <span>{String(n.createdAt || '').slice(0, 10)}</span>
                  </div>
                  {n.strengths && <div className="text-white">{n.strengths}</div>}
                  {n.improvements && <div className="text-pink-200">{n.improvements}</div>}
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ==================== TAB 4: STUDY TIME, GAME LIMITS & SAFETY CONTROLS ==================== */}
      {activeTab === 'safety' && (
        <form onSubmit={handleSaveControls} className="parent-card p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm sm:text-base font-black text-white flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-300" />
                <span>Thiết Lập Giờ Học, Giới Hạn Game &amp; An Toàn Cho Bé {activeChild.displayName}</span>
              </h3>
              <p className="text-[11px] text-pink-100/80">Lưu trực tiếp vào SQLite và áp dụng đồng bộ trên thiết bị học của con.</p>
            </div>
            <button
              type="button"
              onClick={() => (isChildLocked ? requestUnlock?.() : activateLock?.({ tab: 'home' }))}
              className="px-3.5 py-2 rounded-xl bg-amber-400/20 border border-amber-300/60 text-amber-100 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>{isChildLocked ? '🔓 Mở Khóa Trẻ Em' : '🔒 Bật Khóa Tập Trung'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <label className="p-3.5 rounded-2xl bg-slate-950/75 border border-pink-300/30 space-y-2 block">
              <div className="flex justify-between text-xs font-black text-white">
                <span>⏱️ Mục tiêu học / ngày</span>
                <span className="text-emerald-300">{ctrlForm.dailyStudyGoalMin} phút</span>
              </div>
              <input
                type="range"
                min="15"
                max="180"
                step="5"
                value={ctrlForm.dailyStudyGoalMin}
                onChange={(e) => setCtrlForm((p) => ({ ...p, dailyStudyGoalMin: Number(e.target.value) }))}
                className="w-full accent-emerald-400"
              />
            </label>

            <label className="p-3.5 rounded-2xl bg-slate-950/75 border border-pink-300/30 space-y-2 block">
              <div className="flex justify-between text-xs font-black text-white">
                <span>🎮 Giới hạn Game 3D / ngày</span>
                <span className="text-amber-300">{ctrlForm.dailyGameLimitMin === 0 ? 'Khóa Game' : `${ctrlForm.dailyGameLimitMin} phút`}</span>
              </div>
              <input
                type="range"
                min="0"
                max="120"
                step="5"
                value={ctrlForm.dailyGameLimitMin}
                onChange={(e) => setCtrlForm((p) => ({ ...p, dailyGameLimitMin: Number(e.target.value) }))}
                className="w-full accent-amber-400"
              />
            </label>

            <label className="p-3.5 rounded-2xl bg-slate-950/75 border border-pink-300/30 space-y-2 block">
              <div className="flex justify-between text-xs font-black text-white">
                <span>🌙 Giờ đi ngủ tự nhắc nghỉ</span>
                <span className="text-cyan-300">{ctrlForm.bedtimeHour}:00</span>
              </div>
              <input
                type="range"
                min="19"
                max="23"
                step="1"
                value={ctrlForm.bedtimeHour}
                onChange={(e) => setCtrlForm((p) => ({ ...p, bedtimeHour: Number(e.target.value) }))}
                className="w-full accent-cyan-400"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
            {[
              ['focusModeEnabled', '🔕 Bật Chế Độ Học Tập Trung'],
              ['blockHellMode', '🛡️ Chặn Chế Độ Game Quá Khó'],
              ['weeklyReportEnabled', '📊 Nhận Báo Cáo Tuần Tự Động']
            ].map(([field, label]) => (
              <label key={field} className="p-3 rounded-xl bg-slate-950/70 border border-pink-300/25 flex items-center gap-2 font-bold text-white cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(ctrlForm[field])}
                  onChange={(e) => setCtrlForm((p) => ({ ...p, [field]: e.target.checked }))}
                  className="accent-pink-500 w-4 h-4"
                />
                <span>{label}</span>
              </label>
            ))}
          </div>

          {/* V132: PARENT GRANULAR THEORY & KNOWLEDGE PERMISSION STUDIO FOR LINKED CHILD */}
          {(() => {
            const childStageMeta = getStageMeta(activeChild.learnerStage, activeChild.age, activeChild.ageGroup);
            const pendingReqs = (activeChild.theoryUnlockRequests || []).filter((r) => r.status === 'pending');
            return (
              <div className="p-4 rounded-2xl bg-slate-950/80 border-2 border-amber-300/40 space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs sm:text-sm font-black text-amber-200 flex items-center gap-1.5">
                      <span>🎓 Phân Quyền Kiến Thức &amp; Lý Thuyết Cho Bé {activeChild.displayName}</span>
                    </div>
                    <p className="text-[11px] text-pink-100/80">
                      Cấp độ hiện tại: <strong className="text-white">{childStageMeta.icon} {childStageMeta.label}</strong>
                      {childStageMeta.id === 'stage_1_kids'
                        ? ' — Mặc định chỉ mở Bảng Chữ Cái & kiến thức đúng tuổi; Phụ Huynh có toàn quyền mở thêm từng chuyên đề!'
                        : ' — Cấp độ này mặc định đã mở 100% kho Lý Thuyết Anh–Trung.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowDomainMatrix((v) => !v)}
                    className="px-3 py-1.5 rounded-xl bg-white/10 border border-pink-300/35 text-[11px] font-black text-pink-100 cursor-pointer"
                  >
                    {showDomainMatrix ? '▲ Ẩn Bảng 32 Chuyên Đề' : '🎛️ Chọn Chi Tiết 32 Chuyên Đề Anh–Trung'}
                  </button>
                </div>

                {/* Pending child unlock requests */}
                {pendingReqs.length > 0 && (
                  <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-300/50 space-y-2">
                    <div className="text-xs font-black text-amber-200">
                      💌 Bé {activeChild.displayName} đang xin Ba Mẹ mở khóa {pendingReqs.length} chuyên đề:
                    </div>
                    {pendingReqs.map((req) => (
                      <div key={req.id} className="p-2.5 rounded-xl bg-slate-950/80 border border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div>
                          <div className="font-black text-white">{req.targetLabel}</div>
                          <div className="text-[10.5px] text-pink-200/80">Gửi lúc {String(req.createdAt || '').slice(0, 16).replace('T', ' ')}</div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => handleParentReviewUnlockRequest(req.id, 'approve')}
                            className="px-3 py-1.5 rounded-lg bg-emerald-500 text-slate-950 font-black text-[11px] cursor-pointer"
                          >
                            ✅ Duyệt Mở
                          </button>
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => handleParentReviewUnlockRequest(req.id, 'reject')}
                            className="px-3 py-1.5 rounded-lg bg-rose-500/25 border border-rose-400/50 text-rose-200 font-black text-[11px] cursor-pointer"
                          >
                            ❌ Giữ Khóa
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* 4 Theory Mode Options */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {THEORY_MODES_META.map((m) => (
                    <label
                      key={m.id}
                      className={`p-2.5 rounded-xl border flex items-start gap-2 cursor-pointer ${
                        theoryPermForm.theoryMode === m.id
                          ? 'bg-pink-500/25 border-pink-300 text-white'
                          : 'bg-slate-900/75 border-white/10 text-pink-100/80'
                      }`}
                    >
                      <input
                        type="radio"
                        name="parent_child_theory_mode"
                        checked={theoryPermForm.theoryMode === m.id}
                        onChange={() => setTheoryPermForm((p) => ({ ...p, theoryMode: m.id }))}
                        className="mt-0.5 accent-pink-400"
                      />
                      <div>
                        <div className="font-black">{m.icon} {m.label}</div>
                        <div className="text-[10px] opacity-85 leading-snug">{m.desc}</div>
                      </div>
                    </label>
                  ))}
                </div>

                {/* Quick Extra Capabilities */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                  {[
                    ['allowConnectedSpeech', '🔗 97 Mẫu Nối–Bỏ Từ'],
                    ['allowWritingStudio', '✍️ Tập Viết 214 Bộ'],
                    ['allowScenarios', '🎭 1.000 Tình Huống'],
                    ['allowExams', '🏛️ Kho Đề Thi']
                  ].map(([field, label]) => (
                    <label key={field} className="p-2 rounded-xl bg-slate-900/85 border border-pink-300/25 flex items-center gap-1.5 font-bold text-white cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(theoryPermForm[field])}
                        onChange={(e) => setTheoryPermForm((p) => ({ ...p, [field]: e.target.checked }))}
                        className="accent-amber-400 w-3.5 h-3.5"
                      />
                      <span>{label}</span>
                    </label>
                  ))}
                </div>

                {/* Granular 16 EN + 16 ZH Domain Checkboxes */}
                {showDomainMatrix && theoryPermForm.theoryMode !== 'full_theory' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-white/10">
                    <div className="space-y-1.5">
                      <div className="text-[11px] font-black text-cyan-200">🇬🇧 Chuyên Đề Lý Thuyết Tiếng Anh:</div>
                      <div className="space-y-1 max-h-[210px] overflow-y-auto custom-scrollbar pr-1">
                        {ALL_EN_THEORY_DOMAIN_CATALOG.map((d) => {
                          const checked = d.kidsSafe || theoryPermForm.unlockedEnDomains.includes(d.id);
                          return (
                            <label key={d.id} className="flex items-center gap-2 p-1.5 rounded-lg bg-slate-900/85 text-[11px] cursor-pointer">
                              <input
                                type="checkbox"
                                disabled={d.kidsSafe}
                                checked={checked}
                                onChange={() => toggleParentTheoryDomain('unlockedEnDomains', d.id)}
                                className="accent-cyan-400"
                              />
                              <span className={checked ? 'text-white font-bold' : 'text-slate-400'}>
                                {d.kidsSafe ? '🟢 ' : ''}{d.label}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <div className="text-[11px] font-black text-rose-200">🇨🇳 Chuyên Đề Lý Thuyết Tiếng Trung:</div>
                      <div className="space-y-1 max-h-[210px] overflow-y-auto custom-scrollbar pr-1">
                        {ALL_ZH_THEORY_DOMAIN_CATALOG.map((d) => {
                          const checked = d.kidsSafe || theoryPermForm.unlockedZhDomains.includes(d.id);
                          return (
                            <label key={d.id} className="flex items-center gap-2 p-1.5 rounded-lg bg-slate-900/85 text-[11px] cursor-pointer">
                              <input
                                type="checkbox"
                                disabled={d.kidsSafe}
                                checked={checked}
                                onChange={() => toggleParentTheoryDomain('unlockedZhDomains', d.id)}
                                className="accent-rose-400"
                              />
                              <span className={checked ? 'text-white font-bold' : 'text-slate-400'}>
                                {d.kidsSafe ? '🟢 ' : ''}{d.label}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })()}

          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 rounded-xl parent-btn-primary text-xs font-black inline-flex items-center gap-1.5 cursor-pointer shadow"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Đang lưu...' : '💾 Lưu Cài Đặt & Phân Quyền Lý Thuyết Cho Con'}</span>
          </button>
        </form>
      )}

      {/* ==================== TAB 5: SUBSCRIPTION & VIETQR BILLING ==================== */}
      {activeTab === 'billing' && (
        <div className="space-y-4">
          <section className="parent-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-[10.5px] font-black uppercase text-amber-300">Gói Học Hiện Tại Của Bé {activeChild.displayName}</div>
              <div className="text-lg font-black text-white mt-0.5">
                {tierMeta.icon} {tierMeta.name} · Số dư ví: <span className="text-emerald-300">{formatVnd(activeChild.walletBalance || 0)}</span>
              </div>
              <div className="text-xs text-pink-100/80">
                Hạn dùng: {activeChild.expiresAt ? String(activeChild.expiresAt).slice(0, 10) : 'Không giới hạn (Cơ Bản)'}
              </div>
            </div>
            <button
              type="button"
              onClick={() => openSubscriptionUpgradeModal({ tier: activeChild.tier === 'basic' ? 'advanced' : 'vip_pro' })}
              className="px-4 py-2.5 rounded-xl parent-btn-primary text-xs font-black inline-flex items-center gap-1.5 cursor-pointer shadow"
            >
              <Crown className="w-4 h-4" />
              <span>Nâng Cấp Gói Bằng VietQR 24/7</span>
            </button>
          </section>

          <section className="parent-card p-4 space-y-2.5">
            <h4 className="text-xs font-black text-amber-200 flex items-center gap-1.5">
              <CreditCard className="w-4 h-4" />
              <span>Lịch Sử Giao Dịch &amp; Đơn Nạp Học Phí ({activeChild.orders?.length || 0})</span>
            </h4>
            {(activeChild.orders || []).length === 0 ? (
              <div className="p-4 rounded-xl bg-slate-950/60 text-xs text-pink-100/75 text-center">Chưa có lịch sử giao dịch nào.</div>
            ) : (
              <div className="space-y-2">
                {activeChild.orders.map((o) => (
                  <div key={o.id} className="p-3 rounded-xl bg-slate-950/75 border border-pink-300/25 flex items-center justify-between text-xs">
                    <div>
                      <div className="font-mono font-black text-white">{o.orderCode} · {o.targetTier}</div>
                      <div className="text-[10.5px] text-pink-200/80">{String(o.createdAt || '').slice(0, 16).replace('T', ' ')}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-black text-amber-300">{formatVnd(o.amountVnd)}</div>
                      <div className="text-[10px] font-black text-emerald-300">{o.status}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );

  if (!standaloneShell) {
    return (
      <div data-workspace-role="parent" className="rounded-3xl p-3 sm:p-5 space-y-4 pb-24">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-pink-300/25">
          <div className="flex items-center gap-2.5">
            <span className="w-10 h-10 rounded-xl parent-btn-primary flex items-center justify-center text-xl">👨‍👩‍👧</span>
            <div>
              <h1 className="text-base sm:text-lg font-black text-white">Trung Tâm Phụ Huynh &amp; Gia Đình</h1>
              <div className="text-[11px] text-pink-200">Biểu Đồ 6 Kỹ Năng · Kết Nối 2 Chiều Giáo Viên · Kiểm Soát Giờ Học</div>
            </div>
          </div>
          <button type="button" onClick={loadParentData} className="px-3 py-1.5 rounded-xl bg-white/10 text-xs font-black text-pink-100 cursor-pointer">🔄 Tải lại</button>
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 mobile-chip-rail">
          {PARENT_NAV_ITEMS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-3 py-2 rounded-xl text-xs font-black border shrink-0 cursor-pointer transition ${
                activeTab === t.id
                  ? 'parent-btn-primary'
                  : 'bg-slate-950/65 border-pink-300/30 text-pink-100'
              }`}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>
        {mainContent}
      </div>
    );
  }

  // DEDICATED STANDALONE PARENT FAMILY CONSOLE SHELL (100% SEPARATE FROM STUDENT & TEACHER!)
  return (
    <div data-workspace-role="parent" data-parent-standalone-shell="true" className="min-h-[100dvh] w-full flex flex-col">
      {/* Dedicated Solid Royal Family Top Bar */}
      <header data-role-topbar="parent" className="sticky top-0 z-40 px-3 sm:px-5 py-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-10 h-10 rounded-xl parent-btn-primary flex items-center justify-center text-xl shrink-0 shadow">
            👨‍👩‍👧
          </span>
          <div className="min-w-0">
            <div className="text-[10px] font-black uppercase tracking-wider text-amber-300 flex items-center gap-1">
              <HeartHandshake className="w-3 h-3" />
              <span>Trung Tâm Phụ Huynh &amp; Gia Đình · Đồng Hành Cùng Con</span>
            </div>
            <div className="text-sm sm:text-base font-black text-white truncate">
              Phụ huynh {currentUser?.displayName || currentUser?.username}
              {activeChild ? ` · Bé ${activeChild.displayName}` : ''}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <NotificationBellButton compact />
          {onOpenStudentPreview && (
            <button
              type="button"
              onClick={onOpenStudentPreview}
              className="px-2.5 sm:px-3 py-2 rounded-xl bg-amber-400/20 hover:bg-amber-400/35 border border-amber-300/55 text-amber-100 text-[11px] sm:text-xs font-black inline-flex items-center gap-1 cursor-pointer"
              title="Xem góc học tập của con"
            >
              <Eye className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Góc Học Của Con</span>
            </button>
          )}
          <button
            type="button"
            onClick={loadParentData}
            className="p-2 rounded-xl bg-white/10 border border-pink-300/35 text-pink-100 cursor-pointer"
            title="Làm mới dữ liệu"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              className="p-2 rounded-xl bg-rose-950/90 border border-rose-400/50 text-rose-200 cursor-pointer"
              title="Đăng xuất"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </header>

      {/* Main Split: Pinned Desktop Parent Sidebar + Family Workspace Body */}
      <div className="flex-1 w-full max-w-[1440px] mx-auto px-3 sm:px-5 py-4 pb-24 lg:pb-8 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <aside
          data-role-sidebar="parent"
          className="hidden lg:flex lg:col-span-3 flex-col gap-2 p-3.5 rounded-3xl sticky top-[76px]"
        >
          <div className="px-2 py-1.5 text-[10.5px] font-black uppercase tracking-wider text-amber-300 border-b border-pink-300/20">
            💖 Bảng Điều Khiển Gia Đình
          </div>
          {PARENT_NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`w-full px-3.5 py-3 rounded-2xl text-left text-xs font-black flex items-center justify-between gap-2 cursor-pointer transition ${
                activeTab === item.id
                  ? 'parent-btn-primary shadow-lg'
                  : 'bg-slate-950/55 hover:bg-pink-950/70 border border-pink-300/20 text-pink-100'
              }`}
            >
              <span className="flex items-center gap-2 min-w-0">
                <span className="text-base">{item.icon}</span>
                <span className="truncate">{item.label}</span>
              </span>
              {item.id === 'homework' && pendingHwCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black">
                  {pendingHwCount}
                </span>
              )}
              {item.id === 'teacher_bridge' && unreadReportsCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-black">
                  {unreadReportsCount}
                </span>
              )}
            </button>
          ))}
          <div className="mt-2 p-3 rounded-2xl bg-slate-950/70 border border-pink-300/25 text-[11px] space-y-1 text-pink-100/90">
            <div className="font-black text-amber-300">🔗 Kết Nối Gia Đình – Nhà Trường</div>
            <div>• Nhận điểm &amp; báo cáo ngay khi GV chấm</div>
            <div>• Gửi lời khen + thưởng sao thẳng cho con</div>
            <div>• Kiểm soát giờ học, giờ game &amp; giờ ngủ</div>
          </div>
        </aside>

        <main className="lg:col-span-9 min-w-0">{mainContent}</main>
      </div>

      {/* Dedicated Solid Mobile Bottom Dock (Parent-Only 5 Tabs!) */}
      <nav
        data-role-mobile-dock="parent"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-50 px-1.5 py-1.5 pb-[max(env(safe-area-inset-bottom,0px),6px)] grid grid-cols-5 gap-1"
      >
        {PARENT_NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveTab(item.id)}
            className={`min-h-[48px] rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10.5px] font-black cursor-pointer transition ${
              activeTab === item.id
                ? 'parent-btn-primary shadow'
                : 'text-pink-100/85 hover:bg-white/10'
            }`}
          >
            <span className="text-base leading-none">{item.icon}</span>
            <span className="truncate max-w-full px-0.5">{item.short}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
