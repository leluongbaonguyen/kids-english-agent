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
  Lock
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

function unwrapResp(raw) {
  if (raw && typeof raw === 'object' && raw.data && typeof raw.data === 'object') {
    return { ...raw, ...raw.data };
  }
  return raw || {};
}

export default function ParentPortalPage({ currentUser, onNavigateTab, onOpenCertificateModal, addToast }) {
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'teacher' | 'safety' | 'billing'
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [overview, setOverview] = useState(null);
  const [selectedChildId, setSelectedChildId] = useState('');
  const [replyDrafts, setReplyDrafts] = useState({});
  const [ctrlForm, setCtrlForm] = useState({
    dailyStudyGoalMin: 30,
    dailyGameLimitMin: 25,
    bedtimeHour: 21,
    blockHellMode: false,
    focusModeEnabled: true,
    weeklyReportEnabled: true
  });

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
      addToast?.(err?.message || 'Không thể tải Cổng Phụ Huynh.', 'error');
    } finally {
      setLoading(false);
    }
  }, [hasParentAccess, addToast]);

  useEffect(() => {
    loadParentData();
  }, [loadParentData]);

  const children = overview?.children || [];
  const activeChild = children.find((c) => c.id === selectedChildId) || children[0] || null;

  useEffect(() => {
    if (activeChild?.controls) {
      setCtrlForm(activeChild.controls);
    }
  }, [activeChild?.id]);

  const handleReplyReport = async (reportId) => {
    setSaving(true);
    try {
      await apiRequest(`/api/v1/parent/reports/${encodeURIComponent(reportId)}/reply`, {
        method: 'POST',
        body: JSON.stringify({ reply: (replyDrafts[reportId] || 'Phụ huynh đã xem báo cáo, cảm ơn thầy/cô rất nhiều!').trim() })
      });
      addToast?.('💌 Đã xác nhận & gửi phản hồi trực tiếp tới Giáo Viên!', 'success');
      await loadParentData();
    } catch (err) {
      addToast?.(err?.message || 'Không thể gửi phản hồi lúc này.', 'error');
    } finally {
      setSaving(false);
    }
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
          ...ctrlForm
        })
      });
      addToast?.(`🛡️ Đã lưu cài đặt an toàn & giờ học cho bé ${activeChild.displayName}!`, 'success');
      await loadParentData();
    } catch (err) {
      addToast?.(err?.message || 'Lưu cài đặt thất bại.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (!hasParentAccess) {
    return (
      <section data-parent-portal="true" className="studio-surface rounded-3xl p-6 max-w-2xl mx-auto text-center space-y-3">
        <div className="text-4xl">👨‍👩‍👧</div>
        <h2 className="text-lg font-black text-white">Cổng Gia Đình &amp; Phụ Huynh</h2>
        <p className="text-xs text-pink-100/90">
          Khu vực này dành riêng cho tài khoản <strong>Phụ Huynh (Parent)</strong> hoặc <strong>Siêu Admin</strong> để theo dõi tiến độ con, xem nhận xét giáo viên, cài giờ học và quản lý gói học VietQR.
        </p>
        <button
          type="button"
          onClick={() => onNavigateTab?.('home')}
          className="rose-btn-primary px-5 py-2.5 rounded-xl text-xs font-black cursor-pointer"
        >
          ← Quay Về Trung Tâm Học Tập
        </button>
      </section>
    );
  }

  const tierMeta = getTierMeta(activeChild?.tier || 'basic');

  return (
    <div data-parent-portal="true" className="space-y-4 pb-24 animate-fadeIn">
      {/* Family Header */}
      <section className="studio-surface rounded-3xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-12 h-12 rounded-2xl rose-btn-primary flex items-center justify-center text-2xl shrink-0">
              👨‍👩‍👧
            </span>
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase text-pink-200">
                <HeartHandshake className="w-3.5 h-3.5 text-pink-300" />
                <span>Cổng Đồng Hành Phụ Huynh · Riêng Tư Cho Gia Đình</span>
              </div>
              <h1 className="text-base sm:text-xl font-black text-white font-heading truncate">
                THEO DÕI HỌC TẬP, AN TOÀN &amp; GÓI HỌC CỦA CON
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap shrink-0">
            {children.length > 1 && (
              <select
                value={activeChild?.id || ''}
                onChange={(e) => setSelectedChildId(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-900 border border-pink-300/40 text-xs font-black text-white"
              >
                {children.map((c) => (
                  <option key={c.id} value={c.id}>👧 {c.displayName} (@{c.username})</option>
                ))}
              </select>
            )}
            <button
              type="button"
              onClick={() => openSubscriptionUpgradeModal({ tier: activeChild?.tier === 'advanced' ? 'vip_pro' : 'advanced' })}
              className="rose-btn-primary px-3.5 py-2 rounded-xl text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Crown className="w-3.5 h-3.5" />
              <span>Gia Hạn / Nâng Gói VietQR</span>
            </button>
            {onOpenCertificateModal && (
              <button
                type="button"
                onClick={onOpenCertificateModal}
                className="rose-btn-soft px-3 py-2 rounded-xl text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Award className="w-3.5 h-3.5" />
                <span>Chứng Nhận Bé</span>
              </button>
            )}
            <button
              type="button"
              onClick={loadParentData}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 border border-pink-300/30 text-pink-100 cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* 4 Even Navigation Tabs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 pt-2 border-t border-pink-300/20">
          {[
            { id: 'overview', icon: BookOpen, label: '📊 Tiến Độ Của Con' },
            { id: 'teacher', icon: MessageSquareHeart, label: `👩‍🏫 Giáo Viên (${(activeChild?.teacherNotes?.length || 0) + (activeChild?.assignments?.length || 0)})` },
            { id: 'safety', icon: ShieldCheck, label: '🛡️ Giờ Học & An Toàn' },
            { id: 'billing', icon: CreditCard, label: '💳 Gói Học & VietQR' }
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`py-2.5 px-3 rounded-2xl text-xs font-black border flex items-center justify-center gap-1.5 cursor-pointer transition ${
                  activeTab === t.id ? 'rose-btn-primary' : 'bg-[#1a1033]/80 border-pink-300/30 text-pink-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{t.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {!activeChild ? (
        <section className="studio-surface rounded-3xl p-6 text-center space-y-2">
          <div className="text-3xl">🌱</div>
          <h3 className="text-sm font-black text-white">Chưa liên kết tài khoản con</h3>
          <p className="text-xs text-slate-300">
            Vui lòng nhờ Siêu Admin liên kết tài khoản học viên của con với tài khoản Phụ huynh này trong mục Siêu Admin → Liên Kết Giáo Viên &amp; Phụ Huynh.
          </p>
        </section>
      ) : (
        <>
          {/* TAB 1: CHILD PROGRESS */}
          {activeTab === 'overview' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="studio-surface rounded-2xl p-4">
                  <div className="text-[10.5px] font-black text-pink-200 uppercase">⭐ Sao &amp; Điểm XP</div>
                  <div className="text-xl font-black text-white font-mono-code mt-1">{activeChild.stars} ⭐</div>
                  <div className="text-[10.5px] text-emerald-300 font-bold">{activeChild.xp.toLocaleString('vi-VN')} XP tích lũy</div>
                </div>
                <div className="studio-surface rounded-2xl p-4">
                  <div className="text-[10.5px] font-black text-amber-200 uppercase">🔥 Chuỗi Ngày Học</div>
                  <div className="text-xl font-black text-amber-300 font-mono-code mt-1">{activeChild.streak} ngày</div>
                  <div className="text-[10.5px] text-slate-300">Mục tiêu {ctrlForm.dailyStudyGoalMin} phút/ngày</div>
                </div>
                <div className="studio-surface rounded-2xl p-4">
                  <div className="text-[10.5px] font-black text-cyan-200 uppercase">📚 Từ Vựng Đã Thuộc</div>
                  <div className="text-xl font-black text-cyan-300 font-mono-code mt-1">{activeChild.enMastered} Anh · {activeChild.zhMastered} Trung</div>
                  <div className="text-[10.5px] text-slate-300">Cấp hiện tại: {activeChild.level}</div>
                </div>
                <div className="studio-surface rounded-2xl p-4">
                  <div className="text-[10.5px] font-black text-fuchsia-200 uppercase">👑 Gói Đang Học</div>
                  <div className="text-xl font-black text-white mt-1">{tierMeta.icon} {tierMeta.name}</div>
                  <div className="text-[10.5px] text-pink-200">
                    {activeChild.expiresAt ? `Hạn: ${new Date(activeChild.expiresAt).toLocaleDateString('vi-VN')}` : 'Mở từ Cấp 1'}
                  </div>
                </div>
              </div>

              <StudentEvaluationChartsPanel
                studentName={activeChild.displayName}
                overallScore={activeChild.evaluationSummary?.overallScore ?? 88}
                homeworkRatePct={activeChild.evaluationSummary?.homeworkRatePct ?? 90}
                skillRadar={activeChild.evaluationSummary?.skillRadar || {}}
                scoreTrend={activeChild.evaluationSummary?.scoreTrend || []}
                teacherName={activeChild.progressReports?.[0]?.teacherName || ''}
                periodLabel={activeChild.progressReports?.[0]?.periodLabel || 'Đánh Giá Học Tập Chi Tiết Của Con'}
                compact
              />

              <SystemGrowthChartsPanel
                variant="learner"
                compact
                title={`📈 Biểu Đồ Tăng Trưởng Của Bé ${activeChild.displayName}`}
                subtitle="Theo dõi đà tiến bộ XP, Sao thưởng, Từ vựng Anh–Trung & Kỷ luật học hằng ngày"
                stats={{
                  xp: activeChild.xp,
                  stars: activeChild.stars,
                  enMastered: activeChild.enMastered,
                  zhMastered: activeChild.zhMastered,
                  streak: activeChild.streak
                }}
              />

              <section className="studio-surface rounded-3xl p-4 sm:p-5 space-y-3">
                <h2 className="text-sm font-black text-white">👧 Hồ Sơ Học Tập Bé {activeChild.displayName}</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="p-3.5 rounded-2xl bg-[#160f2d]/85 border border-pink-300/25 space-y-1.5">
                    <div className="font-black text-pink-200">🏫 Thông tin lớp học</div>
                    <div className="text-slate-200">Tài khoản: <strong className="text-white font-mono-code">@{activeChild.username}</strong></div>
                    <div className="text-slate-200">Lớp: <strong className="text-white">{activeChild.className}</strong></div>
                    <div className="text-slate-200">Nhóm tuổi: <strong className="text-white">{activeChild.ageGroup} tuổi</strong></div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-[#160f2d]/85 border border-pink-300/25 space-y-2">
                    <div className="font-black text-pink-200">🔒 Trạng Thái Khóa Trẻ Em Trên Thiết Bị Này</div>
                    <div className="text-slate-200">
                      Hiện tại: <strong className={isChildLocked ? 'text-emerald-300' : 'text-amber-200'}>{isChildLocked ? 'Đang BẬT khóa trẻ em' : 'Chưa bật khóa trẻ em'}</strong>
                    </div>
                    <button
                      type="button"
                      onClick={() => (isChildLocked ? requestUnlock?.() : activateLock?.())}
                      className="rose-btn-soft px-3.5 py-1.5 rounded-xl text-[11px] font-black inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>{isChildLocked ? 'Mở Khóa Bằng PIN Phụ Huynh' : 'Bật Khóa An Toàn Cho Con'}</span>
                    </button>
                  </div>
                </div>
              </section>
            </div>
          )}

          {/* TAB 2: TEACHER EVALUATION REPORTS, ASSIGNMENTS & REVIEWS */}
          {activeTab === 'teacher' && (
            <div className="space-y-4">
              {(activeChild.progressReports || []).length > 0 && (
                <section data-parent-eval-reports="true" className="studio-surface rounded-3xl p-4 sm:p-5 space-y-3">
                  <h2 className="text-sm font-black text-white">📊 Báo Cáo Đánh Giá Định Kỳ Từ Giáo Viên ({activeChild.progressReports.length})</h2>
                  <div className="space-y-3">
                    {activeChild.progressReports.map((rep) => (
                      <div key={rep.id} className="p-4 rounded-2xl bg-[#160f2d]/90 border border-pink-300/35 space-y-2.5 text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <div className="text-sm font-black text-white">{rep.periodLabel}</div>
                            <div className="text-[11px] text-pink-200">👩‍🏫 GV {rep.teacherName} · {new Date(rep.createdAt).toLocaleDateString('vi-VN')}</div>
                          </div>
                          <span className="px-3 py-1 rounded-full bg-emerald-500/25 border border-emerald-400/50 text-emerald-200 font-black">
                            Tổng điểm: {rep.overallScore}/100 · Bài tập {rep.homeworkRatePct}%
                          </span>
                        </div>
                        {rep.strengths && <div className="text-emerald-200"><strong>🌟 Điểm mạnh:</strong> {rep.strengths}</div>}
                        {rep.improvements && <div className="text-amber-200"><strong>🎯 Cần rèn thêm:</strong> {rep.improvements}</div>}
                        {rep.actionPlan && <div className="text-sky-200"><strong>📅 Lộ trình tuần tới:</strong> {rep.actionPlan}</div>}
                        {rep.parentAcknowledged ? (
                          <div className="rounded-xl bg-emerald-950/35 border border-emerald-400/35 p-2 text-emerald-200 font-bold">
                            ✓ Phụ huynh đã phản hồi: "{rep.parentReply || 'Đã xem báo cáo'}"
                          </div>
                        ) : (
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <input
                              type="text"
                              value={replyDrafts[rep.id] || ''}
                              onChange={(e) => setReplyDrafts((p) => ({ ...p, [rep.id]: e.target.value }))}
                              placeholder="Gửi lời nhắn phản hồi lại cho Giáo Viên..."
                              className="flex-1 min-w-[180px] px-3 py-1.5 rounded-xl bg-slate-900 border border-pink-300/35 text-xs text-white"
                            />
                            <button
                              type="button"
                              disabled={saving}
                              onClick={() => handleReplyReport(rep.id)}
                              className="rose-btn-primary px-3.5 py-1.5 rounded-xl text-[11px] font-black cursor-pointer"
                            >
                              ✅ Xác Nhận &amp; Gửi GV
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <section className="studio-surface rounded-3xl p-4 sm:p-5 space-y-3">
                <h2 className="text-sm font-black text-white">📝 Bài Tập Giáo Viên Giao ({activeChild.assignments.length})</h2>
                {activeChild.assignments.length === 0 ? (
                  <p className="text-xs text-slate-300">Chưa có bài tập nào được giao gần đây.</p>
                ) : (
                  <div className="space-y-2">
                    {activeChild.assignments.map((a) => (
                      <div key={a.id} className="p-3 rounded-2xl bg-[#160f2d]/85 border border-pink-300/25 space-y-1 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-black text-white">{a.title}</span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                            a.status === 'graded' ? 'bg-emerald-500/25 text-emerald-200' : 'bg-amber-500/20 text-amber-200'
                          }`}>
                            {a.status === 'graded' ? `${a.score}/100` : 'Chờ hoàn thành'}
                          </span>
                        </div>
                        <div className="text-[10.5px] text-pink-200">👩‍🏫 {a.teacherName} {a.dueDate ? `• Hạn ${a.dueDate}` : ''}</div>
                        {a.teacherFeedback && <div className="text-emerald-200">💬 Nhận xét: {a.teacherFeedback}</div>}
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section className="studio-surface rounded-3xl p-4 sm:p-5 space-y-3">
                <h2 className="text-sm font-black text-white">💌 Phiếu Nhận Xét Từ Giáo Viên ({activeChild.teacherNotes.length})</h2>
                {activeChild.teacherNotes.length === 0 ? (
                  <p className="text-xs text-slate-300">Chưa có phiếu nhận xét tuần từ giáo viên.</p>
                ) : (
                  <div className="space-y-2">
                    {activeChild.teacherNotes.map((n) => (
                      <div key={n.id} className="p-3.5 rounded-2xl bg-[#160f2d]/85 border border-pink-300/25 space-y-1.5 text-xs">
                        <div className="flex items-center justify-between text-[10.5px] text-pink-200 font-bold">
                          <span>👩‍🏫 {n.teacherName}</span>
                          <span>{new Date(n.createdAt).toLocaleDateString('vi-VN')}</span>
                        </div>
                        {n.strengths && <div className="text-emerald-200"><strong>🌟 Điểm mạnh:</strong> {n.strengths}</div>}
                        {n.improvements && <div className="text-amber-200"><strong>🎯 Cần rèn:</strong> {n.improvements}</div>}
                        {n.nextWeekPlan && <div className="text-sky-200"><strong>📅 Kế hoạch tuần tới:</strong> {n.nextWeekPlan}</div>}
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
            </div>
          )}

          {/* TAB 3: PARENTAL SAFETY & STUDY LIMITS */}
          {activeTab === 'safety' && (
            <form onSubmit={handleSaveControls} className="studio-surface rounded-3xl p-4 sm:p-5 space-y-4 max-w-2xl">
              <h2 className="text-sm font-black text-white flex items-center gap-2">
                <Clock className="w-4 h-4 text-pink-300" />
                <span>Thiết Lập Giờ Học, Giới Hạn Game &amp; Bảo Vệ Mắt Cho Bé {activeChild.displayName}</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <label className="space-y-1 block">
                  <span className="text-pink-200 font-bold">Mục tiêu học/ngày (phút)</span>
                  <input
                    type="number"
                    min={10}
                    max={240}
                    value={ctrlForm.dailyStudyGoalMin}
                    onChange={(e) => setCtrlForm((p) => ({ ...p, dailyStudyGoalMin: Number(e.target.value) || 30 }))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-pink-300/35 text-white font-mono-code font-black"
                  />
                </label>
                <label className="space-y-1 block">
                  <span className="text-pink-200 font-bold">Giới hạn Game/ngày (phút)</span>
                  <input
                    type="number"
                    min={0}
                    max={180}
                    value={ctrlForm.dailyGameLimitMin}
                    onChange={(e) => setCtrlForm((p) => ({ ...p, dailyGameLimitMin: Number(e.target.value) || 0 }))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-pink-300/35 text-white font-mono-code font-black"
                  />
                </label>
                <label className="space-y-1 block">
                  <span className="text-pink-200 font-bold">Giờ nghỉ đi ngủ (19h–23h)</span>
                  <input
                    type="number"
                    min={19}
                    max={23}
                    value={ctrlForm.bedtimeHour}
                    onChange={(e) => setCtrlForm((p) => ({ ...p, bedtimeHour: Number(e.target.value) || 21 }))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-pink-300/35 text-white font-mono-code font-black"
                  />
                </label>
              </div>
              <div className="space-y-2 text-xs">
                <label className="flex items-center gap-2 text-pink-100 font-bold cursor-pointer">
                  <input type="checkbox" checked={ctrlForm.focusModeEnabled} onChange={(e) => setCtrlForm((p) => ({ ...p, focusModeEnabled: e.target.checked }))} />
                  <span>Bật chế độ Tập Trung (ưu tiên hoàn thành bài tập trước khi mở trò chơi)</span>
                </label>
                <label className="flex items-center gap-2 text-pink-100 font-bold cursor-pointer">
                  <input type="checkbox" checked={ctrlForm.blockHellMode} onChange={(e) => setCtrlForm((p) => ({ ...p, blockHellMode: e.target.checked }))} />
                  <span>Ẩn chế độ Địa Ngục / Siêu Khó đối với bé nhỏ tuổi</span>
                </label>
                <label className="flex items-center gap-2 text-emerald-200 font-bold cursor-pointer">
                  <input type="checkbox" checked={ctrlForm.weeklyReportEnabled} onChange={(e) => setCtrlForm((p) => ({ ...p, weeklyReportEnabled: e.target.checked }))} />
                  <span>Nhận tổng hợp tiến độ học hằng tuần từ hệ thống &amp; giáo viên</span>
                </label>
              </div>
              <button
                type="submit"
                disabled={saving}
                className="rose-btn-primary px-5 py-2.5 rounded-xl text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Đang lưu...' : 'Lưu Cài Đặt An Toàn Gia Đình'}</span>
              </button>
            </form>
          )}

          {/* TAB 4: SUBSCRIPTION & VIETQR BILLING HISTORY */}
          {activeTab === 'billing' && (
            <section className="studio-surface rounded-3xl p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-black text-white">💳 Quản Lý Gói Học &amp; Lịch Sử Thanh Toán VietQR</h2>
                  <p className="text-xs text-pink-200">
                    Gói hiện tại của bé: <strong>{tierMeta.icon} {tierMeta.name}</strong> • Số dư ví: <strong className="text-emerald-300 font-mono-code">{formatVnd(activeChild.walletBalance)}</strong>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openSubscriptionUpgradeModal({ tier: activeChild.tier === 'advanced' ? 'vip_pro' : 'advanced' })}
                  className="rose-btn-primary px-4 py-2 rounded-xl text-xs font-black cursor-pointer"
                >
                  💳 Mở Mã VietQR Nâng Cấp Ngay
                </button>
              </div>
              {activeChild.orders.length === 0 ? (
                <p className="text-xs text-slate-300">Chưa có giao dịch nạp gói nào.</p>
              ) : (
                <div className="space-y-2">
                  {activeChild.orders.map((o) => (
                    <div key={o.id} className="p-3 rounded-2xl bg-[#160f2d]/85 border border-pink-300/25 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div>
                        <span className="font-mono-code font-black text-white">{o.orderCode}</span>
                        <span className="text-pink-200 ml-2">{o.targetTier === 'vip_pro' ? '👑 VIP Pro' : '💎 Nâng Cao'}</span>
                        <span className="text-emerald-300 font-mono-code ml-2">{formatVnd(o.amountVnd)}</span>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[10.5px] font-black inline-flex items-center gap-1 ${
                        o.status === 'approved' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-200'
                      }`}>
                        <CheckCircle2 className="w-3 h-3" />
                        <span>{o.status === 'approved' ? 'Đã duyệt' : o.status === 'rejected' ? 'Từ chối' : 'Chờ duyệt'}</span>
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}
        </>
      )}
    </div>
  );
}
