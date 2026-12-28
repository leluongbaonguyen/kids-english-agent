import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Users,
  ClipboardList,
  MessageSquareHeart,
  Video,
  Download,
  RefreshCw,
  Plus,
  CheckCircle2,
  Trash2,
  Award,
  Sparkles,
  BookOpen,
  ShieldCheck,
  Search
} from 'lucide-react';
import { apiRequest } from '../services/apiClient.js';
import { openGlobalZoomClassroom } from '../services/zoomClassroomService.js';
import { getTierMeta } from '../services/subscriptionTierEngine.js';
import SystemGrowthChartsPanel from './SystemGrowthChartsPanel.jsx';

const SUBJECT_OPTIONS = [
  { id: 'english', label: '🇬🇧 Tiếng Anh 3D / Lộ Trình', defaultTab: 'detailed_path' },
  { id: 'english_exams', label: '🏛️ Đề IELTS · TOEIC · VSTEP · Cambridge', defaultTab: 'english_exams' },
  { id: 'chinese', label: '🇨🇳 Tiếng Trung HSK 1–9', defaultTab: 'chinese_dict' },
  { id: 'phonetics', label: '🗣️ Bảng Chữ Cái & 44 IPA / Pinyin', defaultTab: 'phonetics' },
  { id: 'arena', label: '🧠 Đấu Trường 300 Ải & Bài Tập', defaultTab: 'super_arena' }
];

function unwrapResp(raw) {
  if (raw && typeof raw === 'object' && raw.data && typeof raw.data === 'object') {
    return { ...raw, ...raw.data };
  }
  return raw || {};
}

export default function TeacherPortalPage({ currentUser, onNavigateTab, addToast }) {
  const [activeTab, setActiveTab] = useState('roster'); // 'roster' | 'assignments' | 'notes' | 'zoom'
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [overview, setOverview] = useState(null);
  const [studentSearch, setStudentSearch] = useState('');

  const [asgForm, setAsgForm] = useState({
    studentUserId: 'ALL',
    title: '',
    subject: 'english_exams',
    instructions: '',
    dueDate: ''
  });
  const [gradeDrafts, setGradeDrafts] = useState({});
  const [noteForm, setNoteForm] = useState({
    studentUserId: '',
    category: 'weekly',
    strengths: '',
    improvements: '',
    nextWeekPlan: '',
    visibleToParent: true
  });

  const role = String(currentUser?.role || '').toLowerCase();
  const hasTeacherAccess = role === 'teacher' || role === 'admin';

  const loadTeacherData = useCallback(async () => {
    if (!hasTeacherAccess) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setErrorMsg('');
    try {
      const { data: raw } = await apiRequest('/api/v1/teacher/overview', { method: 'GET', retries: 1 });
      const res = unwrapResp(raw);
      if (res?.ok) {
        setOverview(res);
        if (res.students?.length && !noteForm.studentUserId) {
          setNoteForm((p) => ({ ...p, studentUserId: res.students[0].id }));
        }
      } else {
        setErrorMsg(res?.error || 'Không thể tải dữ liệu Cổng Giáo Viên.');
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Lỗi kết nối máy chủ.');
    } finally {
      setLoading(false);
    }
  }, [hasTeacherAccess, noteForm.studentUserId]);

  useEffect(() => {
    loadTeacherData();
  }, [loadTeacherData]);

  const students = overview?.students || [];
  const assignments = overview?.assignments || [];
  const notes = overview?.notes || [];
  const summary = overview?.summary || { studentCount: 0, assignmentCount: 0, completedCount: 0, completionRatePct: 0, avgScore: 0 };

  const studentMap = useMemo(() => new Map(students.map((s) => [s.id, s])), [students]);
  const filteredStudents = useMemo(() => {
    const q = studentSearch.trim().toLowerCase();
    if (!q) return students;
    return students.filter(
      (s) =>
        String(s.displayName || '').toLowerCase().includes(q) ||
        String(s.username || '').toLowerCase().includes(q) ||
        String(s.className || '').toLowerCase().includes(q)
    );
  }, [students, studentSearch]);

  const handleCreateAssignment = async (e) => {
    e.preventDefault();
    if (!asgForm.title.trim()) return;
    setSaving(true);
    try {
      const subj = SUBJECT_OPTIONS.find((o) => o.id === asgForm.subject) || SUBJECT_OPTIONS[0];
      const targetIds = asgForm.studentUserId === 'ALL'
        ? students.map((s) => s.id)
        : [asgForm.studentUserId];
      if (!targetIds.length) {
        addToast?.('Chưa có học viên nào trong lớp để giao bài.', 'warning');
        setSaving(false);
        return;
      }
      await apiRequest('/api/v1/teacher/assignments', {
        method: 'POST',
        body: JSON.stringify({
          studentUserIds: targetIds,
          title: asgForm.title.trim(),
          subject: subj.id,
          targetTab: subj.defaultTab,
          instructions: asgForm.instructions.trim(),
          dueDate: asgForm.dueDate
        })
      });
      setAsgForm((p) => ({ ...p, title: '', instructions: '' }));
      addToast?.(`✅ Đã giao bài "${asgForm.title.trim()}" tới ${targetIds.length} học viên!`, 'success');
      await loadTeacherData();
    } catch (err) {
      addToast?.(err?.message || 'Giao bài thất bại.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleGradeAssignment = async (asg) => {
    const draft = gradeDrafts[asg.id] || {};
    setSaving(true);
    try {
      await apiRequest(`/api/v1/teacher/assignments/${encodeURIComponent(asg.id)}`, {
        method: 'PUT',
        body: JSON.stringify({
          score: draft.score !== undefined ? Number(draft.score) : (asg.score ?? 90),
          status: 'graded',
          teacherFeedback: draft.feedback !== undefined ? draft.feedback : asg.teacherFeedback
        })
      });
      addToast?.('✅ Đã lưu điểm chấm & nhận xét giáo viên (Phụ huynh xem được ngay)!', 'success');
      await loadTeacherData();
    } catch (err) {
      addToast?.(err?.message || 'Chấm bài thất bại.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAssignment = async (id) => {
    setSaving(true);
    try {
      await apiRequest(`/api/v1/teacher/assignments/${encodeURIComponent(id)}`, { method: 'DELETE' });
      addToast?.('🗑️ Đã gỡ bài tập.', 'info');
      await loadTeacherData();
    } catch (err) {
      addToast?.(err?.message || 'Xóa bài thất bại.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveStudentNote = async (e) => {
    e.preventDefault();
    if (!noteForm.studentUserId || (!noteForm.strengths.trim() && !noteForm.improvements.trim())) return;
    setSaving(true);
    try {
      await apiRequest('/api/v1/teacher/notes', {
        method: 'POST',
        body: JSON.stringify(noteForm)
      });
      setNoteForm((p) => ({ ...p, strengths: '', improvements: '', nextWeekPlan: '' }));
      addToast?.('💌 Đã lưu nhận xét chuyên môn & gửi thẳng về Cổng Phụ Huynh!', 'success');
      await loadTeacherData();
    } catch (err) {
      addToast?.(err?.message || 'Lưu nhận xét thất bại.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleExportClassCsv = () => {
    const rows = [
      ['Họ Tên', 'Tài Khoản', 'Lớp', 'Cấp Độ', 'Từ Anh Thuộc', 'Từ Trung Thuộc', 'Sao', 'Chuỗi Streak', 'Gói Học'],
      ...students.map((s) => [
        s.displayName,
        s.username,
        s.className,
        s.level,
        s.enMastered,
        s.zhMastered,
        s.stars,
        s.streak,
        getTierMeta(s.tier).name
      ])
    ];
    const csv = '\uFEFF' + rows.map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Bao-Cao-Lop-Giao-Vien-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    addToast?.('📥 Đã xuất bảng điểm lớp học chuẩn Excel/CSV!', 'success');
  };

  if (!hasTeacherAccess) {
    return (
      <section data-teacher-portal="true" className="studio-surface rounded-3xl p-6 max-w-2xl mx-auto text-center space-y-3">
        <div className="text-4xl">👩‍🏫</div>
        <h2 className="text-lg font-black text-white">Cổng Chuyên Môn Giáo Viên</h2>
        <p className="text-xs text-pink-100/90">
          Khu vực này dành riêng cho tài khoản <strong>Giáo Viên (Teacher)</strong> hoặc <strong>Siêu Admin</strong> để quản lý lớp học, giao bài, chấm điểm và mở lớp Zoom.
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

  return (
    <div data-teacher-portal="true" className="space-y-4 pb-24 animate-fadeIn">
      {/* Header Banner */}
      <section className="studio-surface rounded-3xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-12 h-12 rounded-2xl rose-btn-primary flex items-center justify-center text-2xl shrink-0">
              👩‍🏫
            </span>
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase text-pink-200">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
                <span>Không Gian Giáo Viên · Phân Quyền Đúng Chức Năng Chuyên Môn</span>
              </div>
              <h1 className="text-base sm:text-xl font-black text-white font-heading truncate">
                CỔNG QUẢN LÝ LỚP HỌC &amp; GIẢNG DẠY — {currentUser?.displayName || currentUser?.username}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap shrink-0">
            <button
              type="button"
              onClick={() => openGlobalZoomClassroom()}
              className="rose-btn-primary px-3.5 py-2 rounded-xl text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Video className="w-3.5 h-3.5" />
              <span>Mở Lớp Zoom Dạy Live</span>
            </button>
            <button
              type="button"
              onClick={handleExportClassCsv}
              className="rose-btn-soft px-3 py-2 rounded-xl text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Xuất Excel Lớp</span>
            </button>
            <button
              type="button"
              onClick={loadTeacherData}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 border border-pink-300/30 text-pink-100 cursor-pointer"
              title="Làm mới dữ liệu lớp"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* 4 Even KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          <div className="p-3 rounded-2xl bg-[#160f2d]/80 border border-pink-300/30">
            <div className="text-[10px] font-black text-pink-200 uppercase">👨‍🎓 Sĩ Số Học Viên</div>
            <div className="text-xl font-black text-white font-mono-code mt-0.5">{summary.studentCount}</div>
            <div className="text-[10px] text-slate-300">{overview?.isExplicitLinkScope ? 'Theo danh sách Admin phân công' : 'Toàn bộ học viên đang học'}</div>
          </div>
          <div className="p-3 rounded-2xl bg-[#160f2d]/80 border border-pink-300/30">
            <div className="text-[10px] font-black text-sky-200 uppercase">📝 Bài Tập Đã Giao</div>
            <div className="text-xl font-black text-white font-mono-code mt-0.5">{summary.assignmentCount}</div>
            <div className="text-[10px] text-slate-300">{summary.completedCount} bài đã chấm / hoàn thành</div>
          </div>
          <div className="p-3 rounded-2xl bg-[#160f2d]/80 border border-pink-300/30">
            <div className="text-[10px] font-black text-emerald-200 uppercase">✅ Tỉ Lệ Hoàn Thành</div>
            <div className="text-xl font-black text-emerald-300 font-mono-code mt-0.5">{summary.completionRatePct}%</div>
            <div className="text-[10px] text-slate-300">Đồng bộ trực tiếp với Phụ huynh</div>
          </div>
          <div className="p-3 rounded-2xl bg-[#160f2d]/80 border border-pink-300/30">
            <div className="text-[10px] font-black text-amber-200 uppercase">🏆 Điểm Trung Bình Lớp</div>
            <div className="text-xl font-black text-amber-300 font-mono-code mt-0.5">{summary.avgScore || '—'}/100</div>
            <div className="text-[10px] text-slate-300">{notes.length} phiếu nhận xét đã gửi</div>
          </div>
        </div>

        <SystemGrowthChartsPanel
          variant="learner"
          compact
          title="📈 Biểu Đồ Tăng Trưởng Học Lực Toàn Lớp"
          subtitle="Tổng hợp tốc độ tăng trưởng XP, Sao thành tích & Từ vựng song ngữ của cả lớp theo thời gian"
          stats={{
            xp: students.reduce((acc, s) => acc + (Number(s.xp) || 0), 0) || 3200,
            stars: students.reduce((acc, s) => acc + (Number(s.stars) || 0), 0) || 260,
            enMastered: students.reduce((acc, s) => acc + (Number(s.enMastered) || 0), 0),
            zhMastered: students.reduce((acc, s) => acc + (Number(s.zhMastered) || 0), 0),
            streak: Math.max(1, ...students.map((s) => Number(s.streak) || 1))
          }}
        />

        {/* 4 Even Navigation Tabs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 pt-2 border-t border-pink-300/20">
          {[
            { id: 'roster', icon: Users, label: `Danh Sách Lớp (${students.length})` },
            { id: 'assignments', icon: ClipboardList, label: `Giao & Chấm Bài (${assignments.length})` },
            { id: 'notes', icon: MessageSquareHeart, label: `Nhận Xét Phụ Huynh (${notes.length})` },
            { id: 'zoom', icon: Video, label: 'Phòng Dạy Zoom & Giáo Án' }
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

      {errorMsg && (
        <div className="p-3.5 rounded-2xl bg-rose-500/20 border border-rose-400/50 text-xs font-bold text-rose-100">
          ⚠️ {errorMsg}
        </div>
      )}

      {/* TAB 1: CLASS ROSTER */}
      {activeTab === 'roster' && (
        <section className="studio-surface rounded-3xl p-4 sm:p-5 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-black text-white">👨‍🎓 Bảng Theo Dõi Tiến Độ Học Viên Trong Lớp</h2>
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-pink-300 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                placeholder="Tìm tên, @username, tên lớp..."
                className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-950/75 border border-pink-300/35 text-xs text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredStudents.map((st) => {
              const tMeta = getTierMeta(st.tier);
              return (
                <div key={st.id} className="p-4 rounded-2xl bg-[#160f2d]/85 border border-pink-300/30 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-sm font-black text-white">{st.displayName}</span>
                        <span className="text-[11px] font-mono-code text-pink-200">@{st.username}</span>
                      </div>
                      <div className="text-[11px] text-slate-300 mt-0.5">
                        🏫 {st.className} • Cấp {st.level} • {tMeta.icon} Gói {tMeta.name}
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-300/45 text-amber-200 text-[10.5px] font-black shrink-0">
                      ⭐ {st.stars} • 🔥 {st.streak}d
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center text-[10.5px]">
                    <div className="p-2 rounded-xl bg-white/[0.05] border border-white/10">
                      <div className="text-slate-400">Từ Anh</div>
                      <div className="font-black text-cyan-300 font-mono-code">{st.enMastered}</div>
                    </div>
                    <div className="p-2 rounded-xl bg-white/[0.05] border border-white/10">
                      <div className="text-slate-400">Từ Trung</div>
                      <div className="font-black text-pink-300 font-mono-code">{st.zhMastered}</div>
                    </div>
                    <div className="p-2 rounded-xl bg-white/[0.05] border border-white/10">
                      <div className="text-slate-400">XP Tích Lũy</div>
                      <div className="font-black text-emerald-300 font-mono-code">{st.xp}</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setAsgForm((p) => ({ ...p, studentUserId: st.id }));
                        setActiveTab('assignments');
                      }}
                      className="py-1.5 px-2.5 rounded-xl rose-btn-soft text-[11px] font-black cursor-pointer"
                    >
                      📝 Giao Bài Tập
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setNoteForm((p) => ({ ...p, studentUserId: st.id }));
                        setActiveTab('notes');
                      }}
                      className="py-1.5 px-2.5 rounded-xl bg-white/10 hover:bg-pink-500/25 border border-pink-300/30 text-pink-100 text-[11px] font-black cursor-pointer"
                    >
                      💌 Gửi Nhận Xét
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 2: ASSIGNMENTS & GRADING */}
      {activeTab === 'assignments' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <form onSubmit={handleCreateAssignment} className="lg:col-span-5 studio-surface rounded-3xl p-4 sm:p-5 space-y-3">
            <h2 className="text-sm font-black text-white flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-pink-300" />
              <span>Giao Bài Tập / Đề Thi Mới Cho Lớp</span>
            </h2>
            <label className="block space-y-1 text-xs">
              <span className="text-pink-200 font-bold">Đối tượng nhận bài:</span>
              <select
                value={asgForm.studentUserId}
                onChange={(e) => setAsgForm((p) => ({ ...p, studentUserId: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-pink-300/35 text-white font-bold"
              >
                <option value="ALL">👥 Toàn bộ học viên trong lớp ({students.length} bé)</option>
                {students.map((s) => (
                  <option key={s.id} value={s.id}>{s.displayName} (@{s.username})</option>
                ))}
              </select>
            </label>
            <label className="block space-y-1 text-xs">
              <span className="text-pink-200 font-bold">Phân hệ luyện tập / bộ đề:</span>
              <select
                value={asgForm.subject}
                onChange={(e) => setAsgForm((p) => ({ ...p, subject: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-pink-300/35 text-white font-bold"
              >
                {SUBJECT_OPTIONS.map((o) => (
                  <option key={o.id} value={o.id}>{o.label}</option>
                ))}
              </select>
            </label>
            <label className="block space-y-1 text-xs">
              <span className="text-pink-200 font-bold">Tiêu đề bài giao:</span>
              <input
                type="text"
                required
                value={asgForm.title}
                onChange={(e) => setAsgForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="VD: Hoàn thành Đề Cambridge #005 & thuộc 20 từ HSK 1"
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-pink-300/35 text-white"
              />
            </label>
            <label className="block space-y-1 text-xs">
              <span className="text-pink-200 font-bold">Hạn nộp bài:</span>
              <input
                type="date"
                value={asgForm.dueDate}
                onChange={(e) => setAsgForm((p) => ({ ...p, dueDate: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-pink-300/35 text-white font-mono-code"
              />
            </label>
            <label className="block space-y-1 text-xs">
              <span className="text-pink-200 font-bold">Hướng dẫn &amp; yêu cầu chi tiết:</span>
              <textarea
                rows={3}
                value={asgForm.instructions}
                onChange={(e) => setAsgForm((p) => ({ ...p, instructions: e.target.value }))}
                placeholder="Nhắc con đọc to từng câu và luyện lại các câu sai trong Sổ Lỗi..."
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-pink-300/35 text-white"
              />
            </label>
            <button
              type="submit"
              disabled={saving}
              className="w-full py-2.5 rounded-xl rose-btn-primary text-xs font-black cursor-pointer"
            >
              {saving ? 'Đang gửi...' : '🚀 Giao Bài Tập Ngay'}
            </button>
          </form>

          <section className="lg:col-span-7 studio-surface rounded-3xl p-4 sm:p-5 space-y-3">
            <h2 className="text-sm font-black text-white">📋 Danh Sách Bài Đã Giao &amp; Chấm Điểm ({assignments.length})</h2>
            {assignments.length === 0 ? (
              <p className="text-xs text-slate-300 p-6 text-center">Chưa có bài tập nào được giao. Hãy tạo bài đầu tiên ở cột bên trái!</p>
            ) : (
              <div className="space-y-2.5 max-h-[540px] overflow-y-auto custom-scrollbar pr-1">
                {assignments.map((asg) => {
                  const st = studentMap.get(asg.studentUserId);
                  const draft = gradeDrafts[asg.id] || {};
                  return (
                    <div key={asg.id} className="p-3.5 rounded-2xl bg-[#160f2d]/85 border border-pink-300/25 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-xs sm:text-sm font-black text-white">{asg.title}</div>
                          <div className="text-[10.5px] text-pink-200">
                            👨‍🎓 {st ? `${st.displayName} (@${st.username})` : asg.studentUserId} {asg.dueDate ? `• Hạn: ${asg.dueDate}` : ''}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                            asg.status === 'graded' ? 'bg-emerald-500/25 text-emerald-200' : 'bg-amber-500/20 text-amber-200'
                          }`}>
                            {asg.status === 'graded' ? `✓ Đã chấm: ${asg.score}/100` : 'Đang thực hiện'}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDeleteAssignment(asg.id)}
                            className="p-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 text-rose-200 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      {asg.instructions && <p className="text-[11px] text-slate-300">{asg.instructions}</p>}
                      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/10">
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={draft.score ?? (asg.score ?? '')}
                          onChange={(e) => setGradeDrafts((p) => ({ ...p, [asg.id]: { ...p[asg.id], score: e.target.value } }))}
                          placeholder="Điểm /100"
                          className="w-24 px-2.5 py-1.5 rounded-xl bg-slate-900 border border-pink-300/35 text-xs text-white font-mono-code"
                        />
                        <input
                          type="text"
                          value={draft.feedback ?? (asg.teacherFeedback || '')}
                          onChange={(e) => setGradeDrafts((p) => ({ ...p, [asg.id]: { ...p[asg.id], feedback: e.target.value } }))}
                          placeholder="Lời khen / góp ý chấm bài..."
                          className="flex-1 min-w-[160px] px-2.5 py-1.5 rounded-xl bg-slate-900 border border-pink-300/35 text-xs text-white"
                        />
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => handleGradeAssignment(asg)}
                          className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-[11px] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Lưu Điểm</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 3: PEDAGOGICAL STUDENT NOTES SYNCED TO PARENT PORTAL */}
      {activeTab === 'notes' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <form onSubmit={handleSaveStudentNote} className="lg:col-span-5 studio-surface rounded-3xl p-4 sm:p-5 space-y-3">
            <h2 className="text-sm font-black text-white">💌 Soạn Phiếu Nhận Xét Chuyên Môn Gửi Phụ Huynh</h2>
            <select
              required
              value={noteForm.studentUserId}
              onChange={(e) => setNoteForm((p) => ({ ...p, studentUserId: e.target.value }))}
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-pink-300/35 text-xs text-white font-bold"
            >
              <option value="">-- Chọn học viên --</option>
              {students.map((s) => (
                <option key={s.id} value={s.id}>{s.displayName} (@{s.username})</option>
              ))}
            </select>
            <textarea
              rows={2}
              value={noteForm.strengths}
              onChange={(e) => setNoteForm((p) => ({ ...p, strengths: e.target.value }))}
              placeholder="🌟 Điểm mạnh nổi bật tuần này (phát âm, từ vựng, thái độ)..."
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-pink-300/35 text-xs text-white"
            />
            <textarea
              rows={2}
              value={noteForm.improvements}
              onChange={(e) => setNoteForm((p) => ({ ...p, improvements: e.target.value }))}
              placeholder="🎯 Kỹ năng cần rèn thêm (VD: âm cuối /s/, thanh 3 tiếng Trung)..."
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-pink-300/35 text-xs text-white"
            />
            <textarea
              rows={2}
              value={noteForm.nextWeekPlan}
              onChange={(e) => setNoteForm((p) => ({ ...p, nextWeekPlan: e.target.value }))}
              placeholder="📅 Kế hoạch học tuần tới cùng bố mẹ..."
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-pink-300/35 text-xs text-white"
            />
            <label className="flex items-center gap-2 text-xs text-emerald-200 font-bold cursor-pointer">
              <input
                type="checkbox"
                checked={noteForm.visibleToParent}
                onChange={(e) => setNoteForm((p) => ({ ...p, visibleToParent: e.target.checked }))}
              />
              <span>Hiển thị trực tiếp trên Cổng Phụ Huynh của bé</span>
            </label>
            <button
              type="submit"
              disabled={saving}
              className="w-full py-2.5 rounded-xl rose-btn-primary text-xs font-black cursor-pointer"
            >
              💌 Gửi Phiếu Nhận Xét
            </button>
          </form>

          <section className="lg:col-span-7 studio-surface rounded-3xl p-4 sm:p-5 space-y-3">
            <h2 className="text-sm font-black text-white">🗂️ Lịch Sử Phiếu Nhận Xét Chuyên Môn ({notes.length})</h2>
            {notes.length === 0 ? (
              <p className="text-xs text-slate-300 p-6 text-center">Chưa có phiếu nhận xét nào.</p>
            ) : (
              <div className="space-y-2.5 max-h-[500px] overflow-y-auto custom-scrollbar pr-1">
                {notes.map((n) => {
                  const st = studentMap.get(n.studentUserId);
                  return (
                    <div key={n.id} className="p-3.5 rounded-2xl bg-[#160f2d]/85 border border-pink-300/25 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-black text-white">👨‍🎓 {st?.displayName || n.studentUserId}</span>
                        <span className="text-[10px] font-mono-code text-pink-200">
                          {new Date(n.createdAt).toLocaleDateString('vi-VN')} • {n.visibleToParent ? '👨‍👩‍👧 Đã chia sẻ PH' : '🔒 Nội bộ GV'}
                        </span>
                      </div>
                      {n.strengths && <div className="text-emerald-200"><strong>🌟 Điểm mạnh:</strong> {n.strengths}</div>}
                      {n.improvements && <div className="text-amber-200"><strong>🎯 Cần rèn:</strong> {n.improvements}</div>}
                      {n.nextWeekPlan && <div className="text-sky-200"><strong>📅 Tuần tới:</strong> {n.nextWeekPlan}</div>}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 4: ZOOM LIVE CLASSROOM & QUICK LESSON LAUNCHER */}
      {activeTab === 'zoom' && (
        <section className="studio-surface rounded-3xl p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-[#160f2d]/85 border border-pink-300/35 space-y-3">
            <div className="text-2xl">🎥</div>
            <h3 className="text-sm font-black text-white">Phòng Dạy Zoom &amp; Bảng Trắng Học Viện</h3>
            <p className="text-xs text-slate-200">
              Tạo phòng dạy trực tiếp với âm thanh HD, bảng vẽ đồng bộ, khóa phòng mật khẩu và ghi chú giáo án riêng cho giáo viên.
            </p>
            <button
              type="button"
              onClick={() => openGlobalZoomClassroom()}
              className="rose-btn-primary px-4 py-2.5 rounded-xl text-xs font-black cursor-pointer"
            >
              🚀 Mở Phòng Dạy Zoom Ngay
            </button>
          </div>
          <div className="p-4 rounded-2xl bg-[#160f2d]/85 border border-pink-300/35 space-y-3">
            <div className="text-2xl">📚</div>
            <h3 className="text-sm font-black text-white">Truy Cập Nhanh Học Liệu Giảng Dạy</h3>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => onNavigateTab?.('english_exams')} className="p-2.5 rounded-xl rose-btn-soft text-xs font-black cursor-pointer">🏛️ 2,000 Đề Anh</button>
              <button type="button" onClick={() => onNavigateTab?.('chinese_dict')} className="p-2.5 rounded-xl rose-btn-soft text-xs font-black cursor-pointer">🀄 HSK 1–9</button>
              <button type="button" onClick={() => onNavigateTab?.('phonetics')} className="p-2.5 rounded-xl rose-btn-soft text-xs font-black cursor-pointer">🗣️ Chữ Cái &amp; IPA</button>
              <button type="button" onClick={() => onNavigateTab?.('detailed_path')} className="p-2.5 rounded-xl rose-btn-soft text-xs font-black cursor-pointer">🗺️ Lộ Trình 6 Cấp</button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
