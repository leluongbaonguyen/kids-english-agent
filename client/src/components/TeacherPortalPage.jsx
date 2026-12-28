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
  Search,
  Database,
  Send,
  BarChart3
} from 'lucide-react';
import { apiRequest } from '../services/apiClient.js';
import { openGlobalZoomClassroom } from '../services/zoomClassroomService.js';
import { getTierMeta } from '../services/subscriptionTierEngine.js';
import SystemGrowthChartsPanel from './SystemGrowthChartsPanel.jsx';
import StudentEvaluationChartsPanel from './StudentEvaluationChartsPanel.jsx';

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
    dueDate: '',
    reminderDaily: true
  });
  const [selectedExerciseIds, setSelectedExerciseIds] = useState([]);
  const [bankLang, setBankLang] = useState('all');
  const [bankSkill, setBankSkill] = useState('all');
  const [bankQuery, setBankQuery] = useState('');
  const [bankPage, setBankPage] = useState(1);
  const [bankData, setBankData] = useState(null);
  const [subGradeDrafts, setSubGradeDrafts] = useState({});
  const [reportForm, setReportForm] = useState({
    studentUserId: '',
    periodLabel: 'Báo Cáo Đánh Giá Tuần Này',
    overallScore: 90,
    homeworkRatePct: 92,
    listening: 88,
    speaking: 86,
    reading: 92,
    writing: 85,
    englishVocab: 91,
    chineseHsk: 87,
    strengths: '',
    improvements: '',
    actionPlan: ''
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

  const loadBank2000 = useCallback(async () => {
    if (!hasTeacherAccess) return;
    try {
      const params = new URLSearchParams({
        lang: bankLang,
        skill: bankSkill,
        q: bankQuery.trim(),
        page: String(bankPage),
        limit: '12'
      });
      const { data: raw } = await apiRequest(`/api/v1/exercises/bank?${params.toString()}`, { method: 'GET', retries: 1 });
      const res = unwrapResp(raw);
      if (res?.ok) setBankData(res);
    } catch {}
  }, [hasTeacherAccess, bankLang, bankSkill, bankQuery, bankPage]);

  useEffect(() => {
    if (activeTab === 'bank2000' || activeTab === 'assignments') {
      loadBank2000();
    }
  }, [activeTab, loadBank2000]);

  const students = overview?.students || [];
  const assignments = overview?.assignments || [];
  const submissions = overview?.submissions || [];
  const reportsSent = overview?.reportsSent || [];
  const notes = overview?.notes || [];
  const summary = overview?.summary || { studentCount: 0, assignmentCount: 0, completedCount: 0, pendingGradingCount: 0, completionRatePct: 0, avgScore: 0 };

  useEffect(() => {
    if (students.length > 0 && !reportForm.studentUserId) {
      setReportForm((p) => ({ ...p, studentUserId: students[0].id }));
    }
  }, [students, reportForm.studentUserId]);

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
          dueDate: asgForm.dueDate,
          exerciseIds: selectedExerciseIds,
          reminderDaily: asgForm.reminderDaily !== false
        })
      });
      setAsgForm((p) => ({ ...p, title: '', instructions: '' }));
      setSelectedExerciseIds([]);
      addToast?.(`✅ Đã giao bài "${asgForm.title.trim()}" (${selectedExerciseIds.length || 5} câu SQLite, nhắc mỗi ngày) tới ${targetIds.length} học viên!`, 'success');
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

  const handleGradeSubmission = async (sub) => {
    const d = subGradeDrafts[sub.id] || {};
    setSaving(true);
    try {
      await apiRequest(`/api/v1/teacher/submissions/${encodeURIComponent(sub.id)}/grade`, {
        method: 'PUT',
        body: JSON.stringify({
          teacherScore: d.score !== undefined ? Number(d.score) : sub.autoScore,
          starsAwarded: d.stars !== undefined ? Number(d.stars) : 5,
          teacherFeedback: d.feedback !== undefined ? d.feedback : (sub.teacherFeedback || 'Con làm bài rất tốt, phát huy mỗi ngày!'),
          sendToParent: true
        })
      });
      addToast?.('🏆 Đã chấm điểm bài nộp, cộng sao thưởng & gửi thông báo về Phụ Huynh!', 'success');
      await loadTeacherData();
    } catch (err) {
      addToast?.(err?.message || 'Chấm bài nộp thất bại.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSendParentEvaluationReport = async (e) => {
    e.preventDefault();
    if (!reportForm.studentUserId) return;
    setSaving(true);
    try {
      await apiRequest('/api/v1/teacher/reports/parent', {
        method: 'POST',
        body: JSON.stringify({
          studentUserId: reportForm.studentUserId,
          periodLabel: reportForm.periodLabel,
          overallScore: Number(reportForm.overallScore) || 88,
          homeworkRatePct: Number(reportForm.homeworkRatePct) || 90,
          radar: {
            listening: Number(reportForm.listening) || 88,
            speaking: Number(reportForm.speaking) || 86,
            reading: Number(reportForm.reading) || 90,
            writing: Number(reportForm.writing) || 85,
            englishVocab: Number(reportForm.englishVocab) || 90,
            chineseHsk: Number(reportForm.chineseHsk) || 87
          },
          strengths: reportForm.strengths,
          improvements: reportForm.improvements,
          actionPlan: reportForm.actionPlan
        })
      });
      addToast?.('📊 Đã gửi Báo Cáo Đánh Giá & Biểu Đồ 6 Kỹ Năng trực tiếp về Cổng Phụ Huynh!', 'success');
      setReportForm((p) => ({ ...p, strengths: '', improvements: '', actionPlan: '' }));
      await loadTeacherData();
    } catch (err) {
      addToast?.(err?.message || 'Gửi báo cáo thất bại.', 'error');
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

        {/* 6 Even Navigation Tabs (Full Teacher Suite + 2,000 SQLite Bank + Grading + Parent Charts) */}
        <div data-even-grid="true" className="grid grid-cols-2 lg:grid-cols-6 gap-2 pt-2 border-t border-pink-300/20">
          {[
            { id: 'roster', icon: Users, label: `Lớp (${students.length})` },
            { id: 'bank2000', icon: Database, label: `Kho 2.000 Bài SQLite` },
            { id: 'assignments', icon: ClipboardList, label: `Giao & Chấm (${assignments.length})` },
            { id: 'submissions', icon: Award, label: `Bài Nộp (${submissions.length})` },
            { id: 'notes', icon: BarChart3, label: `Báo Cáo PH (${reportsSent.length + notes.length})` },
            { id: 'zoom', icon: Video, label: 'Zoom & Giáo Án' }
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

      {/* TAB 1.5: 2,000 SQLITE SAMPLE EXERCISES BANK FOR HOMEWORK ASSIGNMENT */}
      {activeTab === 'bank2000' && (
        <section data-teacher-sqlite-bank="true" className="studio-surface rounded-3xl p-4 sm:p-5 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div>
              <h2 className="text-sm sm:text-base font-black text-white flex items-center gap-1.5">
                <Database className="w-4 h-4 text-cyan-300" />
                <span>Kho 2.000 Bài Tập Mẫu SQLite (1.000 Anh · 1.000 Trung HSK)</span>
              </h2>
              <p className="text-[11px] text-pink-200">
                Chọn trực tiếp các câu hỏi mẫu từ SQLite để đóng gói thành Bài Tập Về Nhà giao cho học sinh!
              </p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => {
                  const ids = (bankData?.items || []).slice(0, 10).map((x) => x.id);
                  setSelectedExerciseIds((prev) => Array.from(new Set([...prev, ...ids])).slice(0, 30));
                  addToast?.(`✨ Đã chọn nhanh ${ids.length} câu từ trang hiện tại!`, 'success');
                }}
                className="rose-btn-soft px-3 py-1.5 rounded-xl text-xs font-black cursor-pointer"
              >
                + Chọn Nhanh 10 Câu
              </button>
              <button
                type="button"
                disabled={selectedExerciseIds.length === 0}
                onClick={() => setActiveTab('assignments')}
                className="rose-btn-primary px-3.5 py-1.5 rounded-xl text-xs font-black cursor-pointer disabled:opacity-45"
              >
                🚀 Giao {selectedExerciseIds.length} Câu Đã Chọn →
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-3.5 h-3.5 text-pink-300 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={bankQuery}
                onChange={(e) => { setBankQuery(e.target.value); setBankPage(1); }}
                placeholder="Tìm mã câu (EN-0001, ZH-0020) hoặc từ khóa..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950/80 border border-pink-300/35 text-xs text-white"
              />
            </div>
            <select
              value={bankLang}
              onChange={(e) => { setBankLang(e.target.value); setBankPage(1); }}
              className="px-3 py-2 rounded-xl bg-slate-900 border border-pink-300/35 text-xs font-bold text-white"
            >
              <option value="all">Tất cả (2.000 câu)</option>
              <option value="en">🇬🇧 Tiếng Anh (1.000)</option>
              <option value="zh">🇨🇳 Tiếng Trung HSK (1.000)</option>
            </select>
            <select
              value={bankSkill}
              onChange={(e) => { setBankSkill(e.target.value); setBankPage(1); }}
              className="px-3 py-2 rounded-xl bg-slate-900 border border-pink-300/35 text-xs font-bold text-white"
            >
              <option value="all">Mọi kỹ năng</option>
              <option value="vocabulary">Từ vựng</option>
              <option value="grammar">Ngữ pháp</option>
              <option value="reading">Đọc hiểu</option>
              <option value="listening">Nghe hiểu</option>
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {(bankData?.items || []).map((ex) => {
              const checked = selectedExerciseIds.includes(ex.id);
              return (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() =>
                    setSelectedExerciseIds((prev) =>
                      prev.includes(ex.id) ? prev.filter((id) => id !== ex.id) : [...prev, ex.id].slice(0, 30)
                    )
                  }
                  className={`p-3 rounded-2xl border text-left space-y-1.5 cursor-pointer transition ${
                    checked
                      ? 'bg-pink-500/20 border-pink-300 shadow'
                      : 'bg-[#160f2d]/85 border-pink-300/25 hover:border-pink-300/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[10.5px] font-black">
                    <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-200">{ex.code} · {ex.level}</span>
                    <span className={checked ? 'text-emerald-300' : 'text-pink-200'}>
                      {checked ? '✓ Đã chọn giao' : '+ Bấm chọn'}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-white line-clamp-2 whitespace-pre-line">{ex.prompt}</div>
                  <div className="text-[10.5px] text-emerald-200/90">Đáp án chuẩn: <strong>{ex.answerText}</strong> ({ex.phonetic})</div>
                </button>
              );
            })}
          </div>

          {bankData && bankData.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-1">
              <button type="button" disabled={bankPage <= 1} onClick={() => setBankPage((p) => Math.max(1, p - 1))} className="px-3 py-1.5 rounded-xl bg-white/10 text-xs font-bold disabled:opacity-40 cursor-pointer">← Trang trước</button>
              <span className="text-xs font-mono font-black text-pink-200">Trang {bankPage}/{bankData.totalPages} · Tổng {bankData.total} câu SQLite</span>
              <button type="button" disabled={bankPage >= bankData.totalPages} onClick={() => setBankPage((p) => Math.min(bankData.totalPages, p + 1))} className="px-3 py-1.5 rounded-xl bg-white/10 text-xs font-bold disabled:opacity-40 cursor-pointer">Trang sau →</button>
            </div>
          )}
        </section>
      )}

      {/* TAB 2.5: STUDENT SUBMITTED HOMEWORK GRADING QUEUE */}
      {activeTab === 'submissions' && (
        <section data-teacher-submissions-queue="true" className="studio-surface rounded-3xl p-4 sm:p-5 space-y-3">
          <h2 className="text-sm sm:text-base font-black text-white">
            🏆 Bài Tập Học Sinh Đã Nộp Chờ Giáo Viên Chấm ({submissions.length})
          </h2>
          {submissions.length === 0 ? (
            <p className="text-xs text-slate-300 p-6 text-center">Chưa có bài nộp mới nào từ học sinh. Khi học sinh nộp bài từ Siêu Bài Tập Về Nhà, bài sẽ xuất hiện ngay tại đây!</p>
          ) : (
            <div className="space-y-3">
              {submissions.map((sub) => {
                const draft = subGradeDrafts[sub.id] || {};
                const asg = assignments.find((a) => a.id === sub.assignmentId);
                return (
                  <div key={sub.id} className="p-4 rounded-2xl bg-[#160f2d]/90 border border-pink-300/30 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-xs sm:text-sm font-black text-white">
                          👨‍🎓 {sub.studentName} · {asg?.title || sub.assignmentId}
                        </div>
                        <div className="text-[11px] text-pink-200">
                          Nộp lúc: {new Date(sub.submittedAt).toLocaleString('vi-VN')} · Máy tự chấm: <strong className="text-cyan-300">{sub.autoScore}/100</strong>
                        </div>
                      </div>
                      <span className={`px-2.5 py-1 rounded-full text-[10.5px] font-black ${
                        sub.status === 'graded' ? 'bg-emerald-500/25 text-emerald-200' : 'bg-amber-400 text-slate-950'
                      }`}>
                        {sub.status === 'graded' ? `✓ Đã chấm: ${sub.finalScore}/100 (+${sub.starsAwarded}⭐)` : '⏳ Chờ GV chấm'}
                      </span>
                    </div>
                    {sub.studentNote && (
                      <div className="text-xs text-cyan-100 bg-cyan-950/35 border border-cyan-400/30 rounded-xl p-2">
                        💬 Lời nhắn học sinh: "{sub.studentNote}"
                      </div>
                    )}
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={draft.score ?? (sub.teacherScore ?? sub.autoScore)}
                        onChange={(e) => setSubGradeDrafts((p) => ({ ...p, [sub.id]: { ...p[sub.id], score: e.target.value } }))}
                        className="w-24 px-2.5 py-1.5 rounded-xl bg-slate-900 border border-pink-300/35 text-xs text-white font-mono-code"
                        placeholder="Điểm"
                      />
                      <input
                        type="number"
                        min={0}
                        max={20}
                        value={draft.stars ?? (sub.starsAwarded || 5)}
                        onChange={(e) => setSubGradeDrafts((p) => ({ ...p, [sub.id]: { ...p[sub.id], stars: e.target.value } }))}
                        className="w-20 px-2.5 py-1.5 rounded-xl bg-slate-900 border border-amber-300/40 text-xs text-amber-200 font-mono-code"
                        placeholder="Sao ⭐"
                      />
                      <input
                        type="text"
                        value={draft.feedback ?? (sub.teacherFeedback || '')}
                        onChange={(e) => setSubGradeDrafts((p) => ({ ...p, [sub.id]: { ...p[sub.id], feedback: e.target.value } }))}
                        placeholder="Lời phê chi tiết gửi học sinh & Phụ Huynh..."
                        className="flex-1 min-w-[180px] px-3 py-1.5 rounded-xl bg-slate-900 border border-pink-300/35 text-xs text-white"
                      />
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => handleGradeSubmission(sub)}
                        className="px-3.5 py-1.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-xs inline-flex items-center gap-1 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Chấm &amp; Gửi PH</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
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
            <label className="flex items-center justify-between gap-2 text-xs text-cyan-200 bg-cyan-950/35 border border-cyan-400/35 rounded-xl px-3 py-2">
              <span>🗄️ Câu hỏi đính kèm từ Kho 2.000 SQLite: <strong>{selectedExerciseIds.length} câu</strong></span>
              <button type="button" onClick={() => setActiveTab('bank2000')} className="underline font-black text-pink-200 cursor-pointer">Chọn từ SQLite</button>
            </label>
            <label className="flex items-center gap-2 text-xs text-amber-200 font-bold cursor-pointer">
              <input
                type="checkbox"
                checked={asgForm.reminderDaily !== false}
                onChange={(e) => setAsgForm((p) => ({ ...p, reminderDaily: e.target.checked }))}
              />
              <span>🔔 Bật nhắc nhở học sinh liên tục mỗi ngày cho tới khi nộp</span>
            </label>
            <button
              type="submit"
              disabled={saving}
              className="w-full py-2.5 rounded-xl rose-btn-primary text-xs font-black cursor-pointer"
            >
              {saving ? 'Đang gửi...' : '🚀 Giao Bài Tập Về Nhà Ngay'}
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

      {/* TAB 3: PEDAGOGICAL STUDENT EVALUATION CHARTS & REPORTS SENT TO PARENT PORTAL */}
      {activeTab === 'notes' && (
        <div className="space-y-4">
          <StudentEvaluationChartsPanel
            studentName={studentMap.get(reportForm.studentUserId)?.displayName || 'Học viên'}
            overallScore={reportForm.overallScore}
            homeworkRatePct={reportForm.homeworkRatePct}
            skillRadar={{
              listening: reportForm.listening,
              speaking: reportForm.speaking,
              reading: reportForm.reading,
              writing: reportForm.writing,
              englishVocab: reportForm.englishVocab,
              chineseHsk: reportForm.chineseHsk
            }}
            teacherName={currentUser?.displayName || currentUser?.username}
            periodLabel={reportForm.periodLabel}
            compact
          />

          <form onSubmit={handleSendParentEvaluationReport} className="studio-surface rounded-3xl p-4 sm:p-5 space-y-3">
            <h2 className="text-sm font-black text-white flex items-center gap-1.5">
              <Send className="w-4 h-4 text-pink-300" />
              <span>📊 Gửi Báo Cáo Biểu Đồ Đánh Giá Học Lực Chi Tiết Về Phụ Huynh</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              <select
                required
                value={reportForm.studentUserId}
                onChange={(e) => setReportForm((p) => ({ ...p, studentUserId: e.target.value }))}
                className="px-3 py-2 rounded-xl bg-slate-900 border border-pink-300/35 text-white font-bold"
              >
                <option value="">-- Chọn học viên --</option>
                {students.map((s) => (
                  <option key={s.id} value={s.id}>{s.displayName} (@{s.username})</option>
                ))}
              </select>
              <input
                type="text"
                value={reportForm.periodLabel}
                onChange={(e) => setReportForm((p) => ({ ...p, periodLabel: e.target.value }))}
                placeholder="Kỳ đánh giá (VD: Tuần 4 · Tháng 12)"
                className="px-3 py-2 rounded-xl bg-slate-900 border border-pink-300/35 text-white"
              />
              <input
                type="number"
                min={0}
                max={100}
                value={reportForm.overallScore}
                onChange={(e) => setReportForm((p) => ({ ...p, overallScore: Number(e.target.value) || 0 }))}
                placeholder="Tổng điểm /100"
                className="px-3 py-2 rounded-xl bg-slate-900 border border-emerald-400/40 text-emerald-200 font-mono-code font-black"
              />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 text-[11px]">
              {[
                ['listening', 'Nghe'],
                ['speaking', 'Nói/IPA'],
                ['reading', 'Đọc Hiểu'],
                ['writing', 'Viết'],
                ['englishVocab', 'Anh 3D'],
                ['chineseHsk', 'HSK Trung']
              ].map(([k, lbl]) => (
                <label key={k} className="p-2 rounded-xl bg-[#160f2d] border border-pink-300/25 space-y-1">
                  <div className="flex justify-between font-bold text-pink-200"><span>{lbl}</span><span className="font-mono">{reportForm[k]}%</span></div>
                  <input
                    type="range"
                    min={30}
                    max={100}
                    value={reportForm[k]}
                    onChange={(e) => setReportForm((p) => ({ ...p, [k]: Number(e.target.value) }))}
                    className="w-full accent-pink-400"
                  />
                </label>
              ))}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
              <textarea rows={2} value={reportForm.strengths} onChange={(e) => setReportForm((p) => ({ ...p, strengths: e.target.value }))} placeholder="🌟 Điểm mạnh nổi bật..." className="px-3 py-2 rounded-xl bg-slate-900 border border-pink-300/30 text-white" />
              <textarea rows={2} value={reportForm.improvements} onChange={(e) => setReportForm((p) => ({ ...p, improvements: e.target.value }))} placeholder="🎯 Cần cải thiện..." className="px-3 py-2 rounded-xl bg-slate-900 border border-pink-300/30 text-white" />
              <textarea rows={2} value={reportForm.actionPlan} onChange={(e) => setReportForm((p) => ({ ...p, actionPlan: e.target.value }))} placeholder="📅 Lộ trình tuần tới cùng PH..." className="px-3 py-2 rounded-xl bg-slate-900 border border-pink-300/30 text-white" />
            </div>
            <button type="submit" disabled={saving} className="rose-btn-primary px-5 py-2.5 rounded-xl text-xs font-black cursor-pointer">
              📊 Gửi Báo Cáo &amp; Biểu Đồ Về Cổng Phụ Huynh Ngay
            </button>
          </form>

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
