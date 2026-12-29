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
  BarChart3,
  AlertTriangle,
  Wand2,
  LogOut,
  Eye,
  GraduationCap,
  SlidersHorizontal,
  Star
} from 'lucide-react';
import { apiRequest } from '../services/apiClient.js';
import { openGlobalZoomClassroom } from '../services/zoomClassroomService.js';
import { getTierMeta } from '../services/subscriptionTierEngine.js';
import SystemGrowthChartsPanel from './SystemGrowthChartsPanel.jsx';
import StudentEvaluationChartsPanel from './StudentEvaluationChartsPanel.jsx';
import RoleActorSyncBanner from './RoleActorSyncBanner.jsx';
import { NotificationBellButton } from './GlobalNotificationCenter.jsx';
import { subscribeRoleRealtimeSync } from '../services/roleRealtimeSync.js';

const SUBJECT_OPTIONS = [
  { id: 'english', label: '🇬🇧 Tiếng Anh 3D / Lộ Trình', defaultTab: 'detailed_path' },
  { id: 'english_exams', label: '🏛️ Đề IELTS · TOEIC · VSTEP · Cambridge', defaultTab: 'english_exams' },
  { id: 'chinese', label: '🇨🇳 Tiếng Trung HSK 1–9', defaultTab: 'chinese_dict' },
  { id: 'phonetics', label: '🗣️ Bảng Chữ Cái & 44 IPA / Pinyin', defaultTab: 'phonetics' },
  { id: 'arena', label: '🧠 Đấu Trường 300 Ải & Bài Tập', defaultTab: 'super_arena' }
];

const LEVEL_TIER_OPTIONS = [
  { id: 'all', label: '✨ Tất Cả Cấp Độ (2.000)', desc: 'Từ Cơ Bản đến Chuyên Sâu' },
  { id: 'basic', label: '🟢 Cơ Bản', desc: 'Pre-A1 · A1 · HSK 1-2 · IPA · Pinyin' },
  { id: 'intermediate', label: '🟡 Trung Cấp', desc: 'A2 · B1 · Cambridge · HSK 3-4 · Hanzi' },
  { id: 'advanced', label: '🔴 Nâng Cao & Thi Cử', desc: 'B2 · IELTS · TOEIC · VSTEP · HSK 5-9' }
];

const SPECIFIC_LEVEL_OPTIONS = [
  { id: 'all', label: 'Mọi cấp độ chi tiết' },
  { id: 'Pre-A1', label: '🇬🇧 Pre-A1 (Nhập môn)' },
  { id: 'A1', label: '🇬🇧 A1 (Cơ bản)' },
  { id: 'A2', label: '🇬🇧 A2 (Sơ trung cấp)' },
  { id: 'B1', label: '🇬🇧 B1 (Trung cấp)' },
  { id: 'B2', label: '🇬🇧 B2 (Trên trung cấp)' },
  { id: 'IPA', label: '🇬🇧 IPA Phát Âm' },
  { id: 'Cambridge', label: '🇬🇧 Cambridge Starters–Flyers' },
  { id: 'IELTS', label: '🇬🇧 IELTS Học Thuật' },
  { id: 'TOEIC', label: '🇬🇧 TOEIC Công Sở' },
  { id: 'VSTEP', label: '🇬🇧 VSTEP B1–C1' },
  { id: 'HSK 1', label: '🇨🇳 HSK 1 (Cơ bản)' },
  { id: 'HSK 2', label: '🇨🇳 HSK 2 (Sơ cấp)' },
  { id: 'HSK 3', label: '🇨🇳 HSK 3 (Trung cấp 1)' },
  { id: 'HSK 4', label: '🇨🇳 HSK 4 (Trung cấp 2)' },
  { id: 'HSK 5', label: '🇨🇳 HSK 5 (Nâng cao 1)' },
  { id: 'HSK 6', label: '🇨🇳 HSK 6 (Nâng cao 2)' },
  { id: 'HSK 7-9', label: '🇨🇳 HSK 7–9 (Chuyên gia CTI 3.0)' },
  { id: 'Pinyin', label: '🇨🇳 Pinyin Thanh Điệu' },
  { id: 'Hanzi', label: '🇨🇳 Chữ Hán & Bộ Thủ' },
  { id: 'Dialogue', label: '🇨🇳 Hội Thoại Thực Tế' }
];

const QUICK_KEYWORD_CHIPS = [
  'IELTS',
  'HSK 1',
  'HSK 3',
  'HSK 6',
  'du lịch',
  'trường học',
  'khoa học',
  'ngữ pháp',
  'bữa sáng',
  'library',
  'mặc dù',
  'phát âm'
];

const TEACHER_NAV_ITEMS = [
  { id: 'overview', icon: '📊', short: 'Tổng Quan', label: 'Tổng Quan Lớp & Cảnh Báo' },
  { id: 'keyword_studio', icon: '📚', short: 'Kho 2.000', label: 'Cổng Từ Khóa & Kho 2.000 Bài' },
  { id: 'submissions', icon: '✍️', short: 'Giao & Chấm', label: 'Giao Bài & Chấm Điểm' },
  { id: 'students_360', icon: '🎓', short: 'HS 360°', label: 'Quản Lý Chuyên Sâu HS 360°' },
  { id: 'parent_reports', icon: '💌', short: 'Báo Cáo PH', label: 'Báo Cáo Phụ Huynh & Zoom' }
];

function unwrapResp(raw) {
  if (raw && typeof raw === 'object' && raw.data && typeof raw.data === 'object') {
    return { ...raw, ...raw.data };
  }
  return raw || {};
}

export default function TeacherPortalPage({
  currentUser,
  standaloneShell = false,
  onOpenStudentPreview,
  onLogout,
  onNavigateTab,
  addToast
}) {
  const [activeTab, setActiveTab] = useState('keyword_studio'); // 'overview' | 'keyword_studio' | 'submissions' | 'students_360' | 'parent_reports'
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [overview, setOverview] = useState(null);
  const [studentSearch, setStudentSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState('all'); // 'all' | 'alert' | 'watch' | 'good'
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [customQuestions, setCustomQuestions] = useState([]);
  const [customQDraft, setCustomQDraft] = useState({
    prompt: '',
    optA: '',
    optB: '',
    optC: '',
    optD: '',
    correctIndex: 0,
    explanationVi: ''
  });
  const [showCustomQComposer, setShowCustomQComposer] = useState(false);

  // Keyword Extractor + 2,000 SQLite Exercise Bank State
  const [keywordInput, setKeywordInput] = useState('');
  const [bankLang, setBankLang] = useState('all');
  const [bankTier, setBankTier] = useState('all');
  const [bankLevel, setBankLevel] = useState('all');
  const [bankSkill, setBankSkill] = useState('all');
  const [bankDifficulty, setBankDifficulty] = useState('all');
  const [packSize, setPackSize] = useState(10);
  const [bankPage, setBankPage] = useState(1);
  const [bankData, setBankData] = useState(null);
  const [extractedPack, setExtractedPack] = useState(null);
  const [selectedExerciseMap, setSelectedExerciseMap] = useState(() => new Map());

  // Assignment Form
  const [asgForm, setAsgForm] = useState({
    studentUserId: 'ALL',
    title: '',
    subject: 'english_exams',
    instructions: '',
    dueDate: '',
    reminderDaily: true
  });

  // Grading + Student 360° Management + Notes + Parent Reports
  const [subGradeDrafts, setSubGradeDrafts] = useState({});
  const [manageForm, setManageForm] = useState({
    level: 'L1',
    className: 'Lớp Song Ngữ 3D',
    bonusStars: 20,
    guidanceNote: ''
  });
  const [noteForm, setNoteForm] = useState({
    studentUserId: '',
    category: 'weekly',
    strengths: '',
    improvements: '',
    nextWeekPlan: '',
    visibleToParent: true
  });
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
        const first = res.students?.[0];
        if (first) {
          setSelectedStudentId((prev) => prev || first.id);
          setNoteForm((p) => (p.studentUserId ? p : { ...p, studentUserId: first.id }));
          setReportForm((p) => (p.studentUserId ? p : { ...p, studentUserId: first.id }));
        }
      } else {
        setErrorMsg(res?.error || 'Không thể tải dữ liệu Bàn Làm Việc Giáo Viên.');
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Lỗi kết nối máy chủ.');
    } finally {
      setLoading(false);
    }
  }, [hasTeacherAccess]);

  useEffect(() => {
    loadTeacherData();
  }, [loadTeacherData]);

  // Instant 3-Actor Realtime Sync: auto-refresh teacher workspace when students submit homework/progress or parents reply
  useEffect(() => {
    if (!hasTeacherAccess) return undefined;
    return subscribeRoleRealtimeSync((evt) => {
      if (evt?.type !== 'role_sync_event') return;
      const interesting = new Set([
        'homework_submitted',
        'student_progress_live',
        'parent_replied_report',
        'parent_message_teacher',
        'parent_link_updated',
        'homework_assigned',
        'homework_graded'
      ]);
      if (interesting.has(evt.eventKind)) {
        loadTeacherData();
        if (evt.actorRole !== 'teacher' && evt.summaryVi) {
          addToast?.(`⚡ ${evt.summaryVi}`, 'info');
        }
      }
    });
  }, [hasTeacherAccess, loadTeacherData, addToast]);

  const loadBank2000 = useCallback(async () => {
    if (!hasTeacherAccess) return;
    try {
      const params = new URLSearchParams({
        lang: bankLang,
        tier: bankTier,
        level: bankLevel,
        skill: bankSkill,
        difficulty: bankDifficulty,
        q: keywordInput.trim(),
        page: String(bankPage),
        limit: '12'
      });
      const { data: raw } = await apiRequest(`/api/v1/exercises/bank?${params.toString()}`, { method: 'GET', retries: 1 });
      const res = unwrapResp(raw);
      if (res?.ok) setBankData(res);
    } catch {}
  }, [hasTeacherAccess, bankLang, bankTier, bankLevel, bankSkill, bankDifficulty, keywordInput, bankPage]);

  useEffect(() => {
    if (activeTab === 'keyword_studio') {
      loadBank2000();
    }
  }, [activeTab, loadBank2000]);

  const students = overview?.students || [];
  const assignments = overview?.assignments || [];
  const submissions = overview?.submissions || [];
  const reportsSent = overview?.reportsSent || [];
  const parentMessages = overview?.parentMessages || [];
  const notes = overview?.notes || [];
  const summary = overview?.summary || {
    studentCount: 0,
    assignmentCount: 0,
    completedCount: 0,
    pendingGradingCount: 0,
    alertStudentsCount: 0,
    parentMessageCount: 0,
    completionRatePct: 0,
    avgScore: 0
  };

  const studentMap = useMemo(() => new Map(students.map((s) => [s.id, s])), [students]);
  const selectedStudent = useMemo(
    () => students.find((s) => s.id === selectedStudentId) || students[0] || null,
    [students, selectedStudentId]
  );

  useEffect(() => {
    if (selectedStudent) {
      setManageForm({
        level: selectedStudent.level || 'L1',
        className: selectedStudent.className || 'Lớp Song Ngữ 3D',
        bonusStars: 20,
        guidanceNote: ''
      });
      setNoteForm((p) => ({ ...p, studentUserId: selectedStudent.id }));
      setReportForm((p) => ({
        ...p,
        studentUserId: selectedStudent.id,
        overallScore: selectedStudent.avgScore || 88,
        homeworkRatePct: selectedStudent.hwRatePct || 90
      }));
    }
  }, [selectedStudent?.id]);

  const filteredStudents = useMemo(() => {
    const q = studentSearch.trim().toLowerCase();
    return students.filter((s) => {
      if (riskFilter !== 'all' && s.riskLevel !== riskFilter) return false;
      if (!q) return true;
      return `${s.displayName} ${s.username} ${s.className} ${s.level}`.toLowerCase().includes(q);
    });
  }, [students, studentSearch, riskFilter]);

  const handlePreviewExerciseAudio = async (item) => {
    try {
      const mod = await import('../services/nativeSpeechEngine.js');
      const cleanPrompt = String(item?.answerText || item?.prompt || '').trim();
      if (!cleanPrompt) return;
      if (item?.lang === 'zh') {
        await mod.speakChineseWord(cleanPrompt, '', { delayMs: 0 });
      } else {
        await mod.speakWord(cleanPrompt, { lang: 'en', delayMs: 0 });
      }
    } catch {}
  };

  const handleAddCustomQuestion = () => {
    if (!customQDraft.prompt.trim() || !customQDraft.optA.trim() || !customQDraft.optB.trim()) {
      addToast?.('Vui lòng nhập nội dung câu hỏi và ít nhất 2 đáp án A, B.', 'error');
      return;
    }
    const opts = [customQDraft.optA, customQDraft.optB, customQDraft.optC, customQDraft.optD]
      .map((t) => t.trim())
      .filter(Boolean)
      .map((text, idx) => ({ id: String.fromCharCode(65 + idx), text }));
    setCustomQuestions((prev) => [
      ...prev,
      {
        id: `custom_${Date.now()}_${prev.length + 1}`,
        prompt: customQDraft.prompt.trim(),
        options: opts,
        correctIndex: Math.min(opts.length - 1, Number(customQDraft.correctIndex) || 0),
        explanationVi: customQDraft.explanationVi.trim() || 'Câu hỏi do Giáo Viên tự biên soạn.'
      }
    ]);
    setCustomQDraft({ prompt: '', optA: '', optB: '', optC: '', optD: '', correctIndex: 0, explanationVi: '' });
    addToast?.('✅ Đã thêm câu hỏi tự soạn vào bộ đề sắp giao!', 'success');
  };

  const handleExportPackWord = () => {
    const allItems = [
      ...selectedExercisesList.map((ex, idx) => ({
        no: idx + 1,
        code: `${ex.code} · ${ex.level}`,
        prompt: ex.prompt,
        options: ex.options || [],
        answer: ex.options?.[ex.correctIndex]?.text || ex.answerText || '',
        explanation: ex.explanationVi || ''
      })),
      ...customQuestions.map((cq, idx) => ({
        no: selectedExercisesList.length + idx + 1,
        code: `GV-Tự Soạn`,
        prompt: cq.prompt,
        options: cq.options || [],
        answer: cq.options?.[cq.correctIndex]?.text || '',
        explanation: cq.explanationVi || ''
      }))
    ];
    if (!allItems.length) {
      addToast?.('Hãy rút hoặc chọn ít nhất 1 câu hỏi trước khi xuất đề Word.', 'info');
      return;
    }
    const docTitle = asgForm.title.trim() || extractedPack?.suggestedTitle || `Bộ Đề Song Ngữ (${allItems.length} câu)`;
    const html = `<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>${docTitle}</title><style>body{font-family:Arial,sans-serif;line-height:1.6;padding:24px;color:#111}h1{color:#065f46;border-bottom:2px solid #10b981;padding-bottom:8px}.q{margin:12px 0;padding:10px;border:1px solid #d1d5db;border-radius:8px}.ans{background:#ecfdf5;padding:10px;border-left:4px solid #10b981;margin-top:20px}</style></head><body><h1>${docTitle}</h1><p><strong>Giáo viên biên soạn:</strong> ${currentUser?.displayName || currentUser?.username || 'Giáo viên'} · <strong>Tổng số câu:</strong> ${allItems.length}</p>${allItems.map((q) => `<div class="q"><div><strong>Câu ${q.no} [${q.code}]:</strong> ${q.prompt.replace(/\n/g, '<br/>')}</div><div>${q.options.map((o) => `<div>&nbsp;&nbsp;${o.id}. ${o.text}</div>`).join('')}</div></div>`).join('')}<div class="ans"><h2>ĐÁP ÁN &amp; GIẢI THÍCH CHI TIẾT</h2>${allItems.map((q) => `<p><strong>Câu ${q.no}:</strong> ${q.answer} — <em>${q.explanation}</em></p>`).join('')}</div></body></html>`;
    const blob = new Blob(['\uFEFF', html], { type: 'application/msword;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `de-bai-tap-giao-vien-${Date.now()}.doc`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    addToast?.(`📄 Đã xuất Bộ Đề & Đáp Án Word (${allItems.length} câu)!`, 'success');
  };

  const alertStudents = useMemo(
    () => students.filter((s) => s.riskLevel === 'alert' || s.riskLevel === 'watch'),
    [students]
  );

  const selectedExercisesList = useMemo(
    () => Array.from(selectedExerciseMap.values()),
    [selectedExerciseMap]
  );
  const selectedExerciseIds = useMemo(
    () => selectedExercisesList.map((x) => x.id),
    [selectedExercisesList]
  );

  const toggleSelectExercise = (item) => {
    setSelectedExerciseMap((prev) => {
      const next = new Map(prev);
      if (next.has(item.id)) {
        next.delete(item.id);
      } else {
        if (next.size >= 30) {
          addToast?.('Tối đa 30 câu cho mỗi bộ bài tập giao!', 'info');
          return prev;
        }
        next.set(item.id, item);
      }
      return next;
    });
  };

  // 1-Click Keyword Extractor from 2,000 SQLite Bank
  const handleExtractByKeyword = async (e) => {
    e?.preventDefault?.();
    setExtracting(true);
    try {
      const { data: raw } = await apiRequest('/api/v1/teacher/exercises/extract-pack', {
        method: 'POST',
        body: JSON.stringify({
          keyword: keywordInput.trim(),
          lang: bankLang,
          tier: bankTier,
          level: bankLevel,
          skill: bankSkill,
          difficulty: bankDifficulty,
          count: packSize
        })
      });
      const res = unwrapResp(raw);
      if (res?.ok && Array.isArray(res.items)) {
        setExtractedPack(res);
        const nextMap = new Map();
        res.items.forEach((it) => nextMap.set(it.id, it));
        setSelectedExerciseMap(nextMap);
        setAsgForm((prev) => ({
          ...prev,
          title: res.suggestedTitle || prev.title,
          subject: bankLang === 'zh' ? 'chinese' : 'english_exams',
          instructions: keywordInput.trim()
            ? `Hoàn thành trọn bộ ${res.extractedCount} câu chủ đề "${keywordInput.trim()}" từ Kho 2.000 bài SQLite và nộp bài trước hạn.`
            : `Hoàn thành trọn bộ ${res.extractedCount} câu theo cấp độ đã chọn và xem giải thích chi tiết sau khi nộp.`
        }));
        addToast?.(
          `⚡ Đã rút ngay ${res.extractedCount} câu từ Kho 2.000 bài SQLite (${res.matchedByKeywordCount} câu khớp từ khóa trực tiếp)!`,
          'success'
        );
      } else {
        addToast?.(res?.error || 'Không thể rút bộ đề từ khóa.', 'error');
      }
    } catch (err) {
      addToast?.(err?.message || 'Lỗi trích xuất bộ đề.', 'error');
    } finally {
      setExtracting(false);
    }
  };

  const handleAssignPack = async (e) => {
    e?.preventDefault?.();
    const title = asgForm.title.trim() || extractedPack?.suggestedTitle || `Bài Tập Song Ngữ (${selectedExerciseIds.length} câu)`;
    const targetIds = asgForm.studentUserId === 'ALL'
      ? students.map((s) => s.id)
      : [asgForm.studentUserId];
    if (!targetIds.length) {
      addToast?.('Chưa có học viên nào trong lớp để giao bài.', 'error');
      return;
    }
    setSaving(true);
    try {
      const subj = SUBJECT_OPTIONS.find((s) => s.id === asgForm.subject) || SUBJECT_OPTIONS[0];
      const { data: raw } = await apiRequest('/api/v1/teacher/assignments', {
        method: 'POST',
        body: JSON.stringify({
          studentUserIds: targetIds,
          title,
          subject: subj.id,
          targetTab: subj.defaultTab,
          instructions: asgForm.instructions.trim(),
          dueDate: asgForm.dueDate,
          exerciseIds: selectedExerciseIds,
          customQuestions,
          reminderDaily: Boolean(asgForm.reminderDaily)
        })
      });
      const res = unwrapResp(raw);
      if (res?.ok) {
        addToast?.(
          `📚 Đã giao bộ "${title}" (${selectedExerciseIds.length + customQuestions.length} câu) tới ${targetIds.length} học viên & đồng bộ Cổng Phụ Huynh!`,
          'success'
        );
        setSelectedExerciseMap(new Map());
        setCustomQuestions([]);
        setExtractedPack(null);
        setAsgForm((p) => ({ ...p, title: '', instructions: '' }));
        await loadTeacherData();
      } else {
        addToast?.(res?.error || 'Giao bài thất bại.', 'error');
      }
    } catch (err) {
      addToast?.(err?.message || 'Giao bài thất bại.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleGradeSubmission = async (sub) => {
    const draft = subGradeDrafts[sub.id] || {};
    const score = draft.score !== undefined ? Number(draft.score) : (sub.autoScore || 90);
    setSaving(true);
    try {
      const { data: raw } = await apiRequest(`/api/v1/teacher/submissions/${encodeURIComponent(sub.id)}/grade`, {
        method: 'PUT',
        body: JSON.stringify({
          teacherScore: score,
          teacherFeedback: draft.feedback || 'Giáo viên đã chấm chi tiết — Con làm bài rất tốt!',
          starsAwarded: draft.stars !== undefined ? Number(draft.stars) : 15,
          sendToParent: draft.sendToParent !== false
        })
      });
      const res = unwrapResp(raw);
      if (res?.ok) {
        addToast?.(`✅ Đã chấm ${score}/100 điểm cho ${sub.studentName} & gửi thông báo về Phụ Huynh!`, 'success');
        await loadTeacherData();
      }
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
      addToast?.('🗑️ Đã xóa bài giao.', 'info');
      await loadTeacherData();
    } catch (err) {
      addToast?.(err?.message || 'Xóa bài thất bại.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleManageStudentSave = async (e) => {
    e?.preventDefault?.();
    if (!selectedStudent) return;
    setSaving(true);
    try {
      const { data: raw } = await apiRequest(`/api/v1/teacher/students/${encodeURIComponent(selectedStudent.id)}/manage`, {
        method: 'POST',
        body: JSON.stringify(manageForm)
      });
      const res = unwrapResp(raw);
      if (res?.ok) {
        addToast?.(
          `🎓 Đã cập nhật hồ sơ ${selectedStudent.displayName} (Cấp ${res.level}${res.bonusStars > 0 ? ` · +${res.bonusStars} ⭐` : ''}) & đồng bộ Phụ Huynh!`,
          'success'
        );
        setManageForm((p) => ({ ...p, bonusStars: 0, guidanceNote: '' }));
        await loadTeacherData();
      } else {
        addToast?.(res?.error || 'Cập nhật hồ sơ thất bại.', 'error');
      }
    } catch (err) {
      addToast?.(err?.message || 'Lỗi lưu hồ sơ học viên.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveNote = async (e) => {
    e?.preventDefault?.();
    if (!noteForm.studentUserId) return;
    setSaving(true);
    try {
      await apiRequest('/api/v1/teacher/notes', {
        method: 'POST',
        body: JSON.stringify(noteForm)
      });
      addToast?.('💌 Đã lưu sổ nhận xét & đồng bộ tức thì sang Cổng Phụ Huynh!', 'success');
      setNoteForm((p) => ({ ...p, strengths: '', improvements: '', nextWeekPlan: '' }));
      await loadTeacherData();
    } catch (err) {
      addToast?.(err?.message || 'Lưu nhận xét thất bại.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSendParentReport = async (e) => {
    e?.preventDefault?.();
    if (!reportForm.studentUserId) {
      addToast?.('Vui lòng chọn học viên nhận báo cáo.', 'error');
      return;
    }
    setSaving(true);
    try {
      const { data: raw } = await apiRequest('/api/v1/teacher/reports/parent', {
        method: 'POST',
        body: JSON.stringify({
          studentUserId: reportForm.studentUserId,
          periodLabel: reportForm.periodLabel,
          overallScore: Number(reportForm.overallScore) || 88,
          homeworkRatePct: Number(reportForm.homeworkRatePct) || 90,
          radar: {
            listening: Number(reportForm.listening) || 85,
            speaking: Number(reportForm.speaking) || 85,
            reading: Number(reportForm.reading) || 88,
            writing: Number(reportForm.writing) || 84,
            englishVocab: Number(reportForm.englishVocab) || 90,
            chineseHsk: Number(reportForm.chineseHsk) || 86
          },
          strengths: reportForm.strengths,
          improvements: reportForm.improvements,
          actionPlan: reportForm.actionPlan
        })
      });
      const res = unwrapResp(raw);
      if (res?.ok) {
        addToast?.('📊 Đã gửi Báo Cáo Đánh Giá Kèm Biểu Đồ 6 Kỹ Năng về Cổng Phụ Huynh!', 'success');
        setReportForm((p) => ({ ...p, strengths: '', improvements: '', actionPlan: '' }));
        await loadTeacherData();
      }
    } catch (err) {
      addToast?.(err?.message || 'Gửi báo cáo thất bại.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleExportCsv = () => {
    const headers = ['Ma_HS', 'Ho_Ten', 'Lop', 'Cap_Do', 'Tu_Anh', 'Tu_HSK', 'Sao', 'Chuoi', 'Diem_TB', 'Ty_Le_BT', 'Canh_Bao'];
    const rows = students.map((s) => [
      s.username, s.displayName, s.className, s.level, s.enMastered, s.zhMastered, s.stars, s.streak, s.avgScore, `${s.hwRatePct}%`, s.riskLevel
    ]);
    const csv = '\uFEFF' + [headers, ...rows].map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `so-diem-lop-hoc-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    addToast?.('📥 Đã xuất Sổ Điểm & Cảnh Báo Lớp Học (.csv)!', 'success');
  };

  if (!hasTeacherAccess) {
    return (
      <section data-teacher-portal="true" className="teacher-card p-6 max-w-2xl mx-auto text-center space-y-3">
        <div className="text-4xl">👩‍🏫</div>
        <h2 className="text-lg font-black text-white">Bàn Làm Việc Chuyên Biệt Của Giáo Viên</h2>
        <p className="text-xs text-emerald-100/85">
          Khu vực này dành riêng cho tài khoản <strong>Giáo Viên (Teacher)</strong> hoặc <strong>Siêu Admin</strong>.
        </p>
        <button
          type="button"
          onClick={() => onNavigateTab?.('home')}
          className="teacher-btn-primary px-5 py-2.5 rounded-xl text-xs font-black cursor-pointer"
        >
          ← Quay Về Trung Tâm Học Tập
        </button>
      </section>
    );
  }

  const mainContent = (
    <div data-teacher-portal="true" className="space-y-4">
      <RoleActorSyncBanner activeActorRole="teacher" />
      {errorMsg && (
        <div className="rounded-2xl p-3 bg-rose-950/90 border border-rose-400/60 text-xs font-bold text-rose-100">
          ⚠️ {errorMsg}
        </div>
      )}

      {/* ==================== TAB 1: OVERVIEW & RISK ALERTS ==================== */}
      {activeTab === 'overview' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
            <div className="teacher-card p-3.5">
              <div className="text-[10.5px] font-black text-emerald-300 uppercase">Sĩ Số Phụ Trách</div>
              <div className="text-2xl font-black text-white font-mono mt-1">{summary.studentCount}</div>
              <div className="text-[10px] text-emerald-100/75 mt-0.5">Đồng bộ SQLite thời gian thực</div>
            </div>
            <div className="teacher-card p-3.5 border-amber-400/55">
              <div className="text-[10.5px] font-black text-amber-300 uppercase">Bài Nộp Chờ Chấm</div>
              <div className="text-2xl font-black text-amber-200 font-mono mt-1">{summary.pendingGradingCount || 0}</div>
              <div className="text-[10px] text-amber-100/75 mt-0.5">Tổng {assignments.length} bài đã giao</div>
            </div>
            <div className="teacher-card p-3.5 border-rose-400/55">
              <div className="text-[10.5px] font-black text-rose-300 uppercase">HS Cần Kèm Ngay</div>
              <div className="text-2xl font-black text-rose-200 font-mono mt-1">{summary.alertStudentsCount || 0}</div>
              <div className="text-[10px] text-rose-100/75 mt-0.5">Thiếu bài / chuỗi đứt / điểm thấp</div>
            </div>
            <div className="teacher-card p-3.5 border-cyan-400/55">
              <div className="text-[10.5px] font-black text-cyan-300 uppercase">Kho Đề SQLite</div>
              <div className="text-2xl font-black text-cyan-200 font-mono mt-1">2,000</div>
              <div className="text-[10px] text-cyan-100/75 mt-0.5">1.000 Anh · 1.000 HSK Cơ Bản→Nâng Cao</div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
            {/* Academic Risk Radar */}
            <section className="teacher-card p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-white flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-300" />
                  <span>Cảnh Báo Sớm Học Sinh Cần Hỗ Trợ ({alertStudents.length})</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveTab('students_360')}
                  className="text-[11px] font-black text-emerald-300 hover:underline cursor-pointer"
                >
                  Mở Hồ Sơ 360° →
                </button>
              </div>
              {alertStudents.length === 0 ? (
                <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-400/30 text-xs font-bold text-emerald-200">
                  🎉 Tuyệt vời! Cả lớp đang giữ phong độ học tập ổn định và hoàn thành bài đều đặn.
                </div>
              ) : (
                <div className="space-y-2 max-h-72 overflow-y-auto custom-scrollbar">
                  {alertStudents.map((st) => (
                    <div key={st.id} className="p-2.5 rounded-xl bg-slate-950/65 border border-amber-300/35 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-xs font-black text-white flex items-center gap-1.5">
                          <span>{st.riskLevel === 'alert' ? '🔴' : '🟡'}</span>
                          <span className="truncate">{st.displayName}</span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-emerald-200">{st.level}</span>
                        </div>
                        <div className="text-[10.5px] text-amber-100/80">
                          Chưa nộp: <strong>{st.pendingCount}</strong> · TB: <strong>{st.avgScore}/100</strong> · Chuỗi: <strong>{st.streak}d</strong>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedStudentId(st.id);
                          setActiveTab('students_360');
                        }}
                        className="px-2.5 py-1.5 rounded-lg teacher-btn-primary text-[10.5px] font-black cursor-pointer shrink-0"
                      >
                        Kèm Ngay
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Direct 2-Way Messages from Parents */}
            <section className="teacher-card p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-white flex items-center gap-1.5">
                  <MessageSquareHeart className="w-4 h-4 text-pink-300" />
                  <span>Tin Nhắn Từ Phụ Huynh ({parentMessages.length})</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveTab('parent_reports')}
                  className="text-[11px] font-black text-amber-300 hover:underline cursor-pointer"
                >
                  Gửi Báo Cáo PH →
                </button>
              </div>
              {parentMessages.length === 0 ? (
                <div className="p-4 rounded-xl bg-slate-950/60 border border-white/10 text-xs text-emerald-100/75">
                  Chưa có tin nhắn mới từ phụ huynh. Khi phụ huynh gửi phản hồi từ Cổng Phụ Huynh, tin nhắn sẽ hiện ngay tại đây.
                </div>
              ) : (
                <div className="space-y-2 max-h-72 overflow-y-auto custom-scrollbar">
                  {parentMessages.map((pm) => {
                    const st = studentMap.get(pm.studentUserId);
                    return (
                      <div key={pm.id} className="p-2.5 rounded-xl bg-slate-950/70 border border-pink-300/35 text-xs space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-black text-pink-200">{pm.teacherName}</span>
                          <span className="text-[10px] text-emerald-200">HS: {st?.displayName || pm.studentUserId}</span>
                        </div>
                        <p className="text-white leading-relaxed">{pm.improvements || pm.strengths}</p>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>

          <SystemGrowthChartsPanel
            title="📈 Biểu Đồ Tăng Trưởng Lớp Học Song Ngữ"
            subtitle="Theo dõi xu hướng hoàn thành bài tập, từ vựng Anh–Trung và điểm trung bình toàn lớp"
            compact
            metricsOverride={{
              totalUsers: Math.max(1, summary.studentCount),
              avgScore: summary.avgScore || 86
            }}
          />
        </div>
      )}

      {/* ==================== TAB 2: KEYWORD EXTRACTOR + 2,000 SQLITE BANK ==================== */}
      {activeTab === 'keyword_studio' && (
        <div className="space-y-4">
          {/* KEYWORD EXTRACTION PORTAL */}
          <section data-teacher-keyword-portal="true" className="teacher-card p-4 sm:p-5 space-y-3.5 border-2 border-amber-300/60">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase text-amber-300">
                  <Wand2 className="w-3.5 h-3.5" />
                  <span>Cổng Nhập Từ Khóa Rút Bộ Đề Tự Động · 2.000 Bài Tập Mẫu SQLite</span>
                </div>
                <h2 className="text-base sm:text-lg font-black text-white">
                  Nhập Từ Khóa &amp; Chọn Cấp Độ (Cơ Bản → Nâng Cao) Để Rút &amp; Giao Bộ Bài Tập Song Ngữ
                </h2>
              </div>
              <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-300/50 text-emerald-200 text-[11px] font-black">
                Đã chọn: {selectedExerciseIds.length}/30 câu
              </span>
            </div>

            {/* Level Tier Strip (Cơ Bản -> Trung Cấp -> Nâng Cao) */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
              {LEVEL_TIER_OPTIONS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => { setBankTier(t.id); setBankLevel('all'); setBankPage(1); }}
                  className={`p-2.5 rounded-xl border text-left cursor-pointer transition ${
                    bankTier === t.id
                      ? 'bg-emerald-500/25 border-amber-300 text-white shadow'
                      : 'bg-slate-950/60 border-emerald-300/25 text-emerald-100 hover:border-emerald-300/65'
                  }`}
                >
                  <div className="text-xs font-black">{t.label}</div>
                  <div className="text-[10px] text-emerald-100/75 truncate">{t.desc}</div>
                </button>
              ))}
            </div>

            {/* Keyword Input + Filters + Extract CTA */}
            <form onSubmit={handleExtractByKeyword} className="space-y-2.5">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-2">
                <div className="lg:col-span-5 relative">
                  <Search className="w-4 h-4 text-amber-300 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    data-teacher-keyword-input="true"
                    value={keywordInput}
                    onChange={(e) => { setKeywordInput(e.target.value); setBankPage(1); }}
                    placeholder="Nhập từ khóa bất kỳ (VD: IELTS du lịch, HSK 3, bữa sáng, library, mặc dù...)"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-950/90 border border-amber-300/55 text-xs font-bold text-white placeholder-emerald-200/55 focus:outline-none focus:border-amber-300"
                  />
                </div>
                <select
                  value={bankLang}
                  onChange={(e) => { setBankLang(e.target.value); setBankPage(1); }}
                  className="lg:col-span-2 px-2.5 py-2.5 rounded-xl bg-slate-950/90 border border-emerald-300/40 text-xs font-bold text-white"
                >
                  <option value="all">Song Ngữ (2.000)</option>
                  <option value="en">🇬🇧 Tiếng Anh (1.000)</option>
                  <option value="zh">🇨🇳 Tiếng Trung (1.000)</option>
                </select>
                <select
                  value={bankLevel}
                  onChange={(e) => { setBankLevel(e.target.value); setBankPage(1); }}
                  className="lg:col-span-2 px-2.5 py-2.5 rounded-xl bg-slate-950/90 border border-emerald-300/40 text-xs font-bold text-white"
                >
                  {SPECIFIC_LEVEL_OPTIONS.map((lv) => (
                    <option key={lv.id} value={lv.id}>{lv.label}</option>
                  ))}
                </select>
                <select
                  value={packSize}
                  onChange={(e) => setPackSize(Number(e.target.value))}
                  className="lg:col-span-1 px-2 py-2.5 rounded-xl bg-slate-950/90 border border-emerald-300/40 text-xs font-bold text-white"
                >
                  {[5, 10, 15, 20, 30].map((n) => (
                    <option key={n} value={n}>{n} câu</option>
                  ))}
                </select>
                <button
                  type="submit"
                  data-teacher-extract-pack-btn="true"
                  disabled={extracting}
                  className="lg:col-span-2 py-2.5 px-3 rounded-xl teacher-btn-primary text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer shadow"
                >
                  <Wand2 className="w-4 h-4 shrink-0" />
                  <span>{extracting ? 'Đang rút...' : '⚡ Rút Bộ Đề'}</span>
                </button>
              </div>

              {/* Extra Skill & Difficulty + Quick Keyword Chips */}
              <div className="flex flex-wrap items-center gap-1.5">
                <select
                  value={bankSkill}
                  onChange={(e) => { setBankSkill(e.target.value); setBankPage(1); }}
                  className="px-2.5 py-1 rounded-lg bg-slate-950/80 border border-emerald-300/35 text-[11px] font-bold text-emerald-100"
                >
                  <option value="all">Mọi kỹ năng</option>
                  <option value="vocabulary">Từ vựng</option>
                  <option value="grammar">Ngữ pháp</option>
                  <option value="reading">Đọc hiểu</option>
                  <option value="listening">Nghe hiểu</option>
                </select>
                <select
                  value={bankDifficulty}
                  onChange={(e) => { setBankDifficulty(e.target.value); setBankPage(1); }}
                  className="px-2.5 py-1 rounded-lg bg-slate-950/80 border border-emerald-300/35 text-[11px] font-bold text-emerald-100"
                >
                  <option value="all">Mọi độ khó</option>
                  <option value="easy">Dễ (Cơ bản)</option>
                  <option value="medium">Trung bình</option>
                  <option value="hard">Khó (Nâng cao)</option>
                  <option value="master">Chuyên sâu</option>
                </select>
                <span className="text-[10.5px] font-black text-amber-200 ml-1">Gợi ý nhanh:</span>
                {QUICK_KEYWORD_CHIPS.map((kw) => (
                  <button
                    key={kw}
                    type="button"
                    onClick={() => { setKeywordInput(kw); setBankPage(1); }}
                    className="px-2 py-0.5 rounded-full bg-white/10 hover:bg-amber-400/25 border border-emerald-300/30 text-[10px] font-bold text-emerald-100 cursor-pointer"
                  >
                    #{kw}
                  </button>
                ))}
              </div>
            </form>

            {/* READY-TO-ASSIGN PACK COMPOSER (Shows whenever exercises or custom questions exist!) */}
            {(selectedExercisesList.length > 0 || customQuestions.length > 0 || showCustomQComposer) && (
              <div className="rounded-2xl p-3.5 bg-slate-950/80 border-2 border-emerald-400/60 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-black text-emerald-300">
                      ✅ Bộ Đề Chuẩn Bị Giao ({selectedExercisesList.length} câu SQLite + {customQuestions.length} câu GV tự soạn)
                    </div>
                    {extractedPack && (
                      <div className="text-[10.5px] text-amber-200">
                        Khớp trực tiếp từ khóa: {extractedPack.matchedByKeywordCount} câu
                        {extractedPack.paddedCount > 0 ? ` · Bổ sung cùng cấp độ: ${extractedPack.paddedCount} câu` : ''}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      data-teacher-custom-q-toggle="true"
                      onClick={() => setShowCustomQComposer((v) => !v)}
                      className="px-2.5 py-1 rounded-lg bg-cyan-500/25 border border-cyan-300/50 text-cyan-100 text-[10.5px] font-black cursor-pointer"
                    >
                      {showCustomQComposer ? 'Ẩn Soạn Riêng' : '+ Tự Soạn Câu Hỏi'}
                    </button>
                    <button
                      type="button"
                      data-teacher-export-word-btn="true"
                      onClick={handleExportPackWord}
                      className="px-2.5 py-1 rounded-lg bg-amber-400/25 border border-amber-300/55 text-amber-100 text-[10.5px] font-black cursor-pointer"
                    >
                      📄 Xuất Đề &amp; Đáp Án Word
                    </button>
                    <button
                      type="button"
                      onClick={() => { setSelectedExerciseMap(new Map()); setCustomQuestions([]); setExtractedPack(null); }}
                      className="px-2.5 py-1 rounded-lg bg-rose-500/25 border border-rose-300/40 text-rose-200 text-[10.5px] font-black cursor-pointer"
                    >
                      Xóa giỏ đề
                    </button>
                  </div>
                </div>

                {showCustomQComposer && (
                  <div className="p-3 rounded-xl bg-[#072026] border border-cyan-300/40 space-y-2 text-xs">
                    <div className="font-black text-cyan-200">✍️ Tự Soạn Câu Hỏi Trắc Nghiệm Riêng (Trộn Chung Với Kho 2.000 Bài):</div>
                    <input
                      type="text"
                      value={customQDraft.prompt}
                      onChange={(e) => setCustomQDraft((p) => ({ ...p, prompt: e.target.value }))}
                      placeholder="Nhập đề câu hỏi..."
                      className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-emerald-300/35 text-white"
                    />
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                      {[['optA', 'Đáp án A'], ['optB', 'Đáp án B'], ['optC', 'Đáp án C'], ['optD', 'Đáp án D']].map(([k, ph]) => (
                        <input
                          key={k}
                          type="text"
                          value={customQDraft[k]}
                          onChange={(e) => setCustomQDraft((p) => ({ ...p, [k]: e.target.value }))}
                          placeholder={ph}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-emerald-300/30 text-white text-[11px]"
                        />
                      ))}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-1.5">
                      <select
                        value={customQDraft.correctIndex}
                        onChange={(e) => setCustomQDraft((p) => ({ ...p, correctIndex: Number(e.target.value) }))}
                        className="sm:col-span-3 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-amber-300/45 text-amber-200 font-bold text-[11px]"
                      >
                        <option value={0}>Đáp án đúng: A</option>
                        <option value={1}>Đáp án đúng: B</option>
                        <option value={2}>Đáp án đúng: C</option>
                        <option value={3}>Đáp án đúng: D</option>
                      </select>
                      <input
                        type="text"
                        value={customQDraft.explanationVi}
                        onChange={(e) => setCustomQDraft((p) => ({ ...p, explanationVi: e.target.value }))}
                        placeholder="Giải thích chi tiết cho học sinh..."
                        className="sm:col-span-6 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-emerald-300/30 text-white text-[11px]"
                      />
                      <button
                        type="button"
                        onClick={handleAddCustomQuestion}
                        className="sm:col-span-3 py-1.5 rounded-lg teacher-btn-primary text-[11px] font-black cursor-pointer"
                      >
                        + Thêm Câu Vào Đề
                      </button>
                    </div>
                  </div>
                )}

                {/* Preview of selected exercises + custom questions */}
                <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1 custom-scrollbar">
                  {selectedExercisesList.map((ex, idx) => (
                    <div key={ex.id} className="p-2 rounded-xl bg-[#0b2a32] border border-emerald-300/25 flex items-start justify-between gap-2 text-[11px]">
                      <div className="min-w-0">
                        <span className="font-mono font-black text-amber-300 mr-1.5">Câu {idx + 1} [{ex.code} · {ex.level}]</span>
                        <span className="text-white font-semibold">{ex.prompt}</span>
                        <div className="text-[10px] text-emerald-300 mt-0.5">Đáp án chuẩn: {ex.answerText} · {ex.explanationVi}</div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handlePreviewExerciseAudio(ex)}
                          className="px-1.5 py-0.5 rounded bg-cyan-500/25 text-cyan-200 text-[10px] font-black cursor-pointer"
                          title="Nghe thử phát âm chuẩn"
                        >
                          🔊
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleSelectExercise(ex)}
                          className="text-rose-300 hover:text-rose-200 font-black text-xs px-1.5 cursor-pointer"
                          title="Bỏ câu này"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  ))}
                  {customQuestions.map((cq, idx) => (
                    <div key={cq.id} className="p-2 rounded-xl bg-cyan-950/50 border border-cyan-300/35 flex items-start justify-between gap-2 text-[11px]">
                      <div className="min-w-0">
                        <span className="font-mono font-black text-cyan-300 mr-1.5">Câu GV #{idx + 1}</span>
                        <span className="text-white font-semibold">{cq.prompt}</span>
                        <div className="text-[10px] text-emerald-300 mt-0.5">Đáp án: {cq.options?.[cq.correctIndex]?.text} · {cq.explanationVi}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setCustomQuestions((prev) => prev.filter((x) => x.id !== cq.id))}
                        className="text-rose-300 font-black text-xs px-1.5 cursor-pointer shrink-0"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>

                {/* 1-Click Assign Bar */}
                <form onSubmit={handleAssignPack} className="grid grid-cols-1 md:grid-cols-12 gap-2 pt-2 border-t border-emerald-300/25">
                  <select
                    value={asgForm.studentUserId}
                    onChange={(e) => setAsgForm((p) => ({ ...p, studentUserId: e.target.value }))}
                    className="md:col-span-3 px-2.5 py-2 rounded-xl bg-[#072026] border border-emerald-300/40 text-xs font-bold text-white"
                  >
                    <option value="ALL">👥 Giao Cả Lớp ({students.length} HS)</option>
                    {students.map((s) => (
                      <option key={s.id} value={s.id}>🎓 {s.displayName} ({s.level})</option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={asgForm.title}
                    onChange={(e) => setAsgForm((p) => ({ ...p, title: e.target.value }))}
                    placeholder="Tiêu đề bộ bài tập giao..."
                    className="md:col-span-4 px-3 py-2 rounded-xl bg-[#072026] border border-emerald-300/40 text-xs font-bold text-white"
                  />
                  <input
                    type="date"
                    value={asgForm.dueDate}
                    onChange={(e) => setAsgForm((p) => ({ ...p, dueDate: e.target.value }))}
                    className="md:col-span-2 px-2.5 py-2 rounded-xl bg-[#072026] border border-emerald-300/40 text-xs font-bold text-white"
                  />
                  <button
                    type="submit"
                    disabled={saving}
                    className="md:col-span-3 py-2 px-3 rounded-xl teacher-btn-primary text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer shadow"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{saving ? 'Đang giao...' : '🚀 Giao Bài Ngay'}</span>
                  </button>
                </form>
              </div>
            )}
          </section>

          {/* FULL 2,000 SQLITE BANK BROWSER */}
          <section data-teacher-sqlite-bank="true" className="teacher-card p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-black text-white flex items-center gap-1.5">
                <Database className="w-4 h-4 text-emerald-300" />
                <span>Danh Sách Kho 2.000 Bài Tập Mẫu SQLite ({bankData?.total ?? 2000} câu khớp bộ lọc)</span>
              </h3>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowCustomQComposer((v) => !v)}
                  className="px-2.5 py-1 rounded-lg bg-cyan-500/20 border border-cyan-300/45 text-cyan-100 text-[10.5px] font-black cursor-pointer"
                >
                  + Tự Soạn Câu Riêng
                </button>
                <span className="text-[11px] font-bold text-emerald-200">
                  Bấm từng thẻ để chọn / bỏ khỏi bộ đề giao
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {(bankData?.items || []).map((item) => {
                const picked = selectedExerciseMap.has(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleSelectExercise(item)}
                    className={`p-3 rounded-2xl border text-left space-y-1.5 cursor-pointer transition ${
                      picked
                        ? 'bg-emerald-500/20 border-amber-300 shadow'
                        : 'bg-slate-950/65 border-emerald-300/25 hover:border-emerald-300/70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5 flex-wrap">
                      <span className="text-[10px] font-mono font-black px-2 py-0.5 rounded-full bg-emerald-500/25 text-emerald-200">
                        {item.code} · {item.level} · {item.difficulty}
                      </span>
                      <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${picked ? 'bg-amber-400 text-slate-950' : 'bg-white/10 text-emerald-100'}`}>
                        {picked ? '✓ Đã vào bộ đề' : '+ Thêm vào đề'}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-white whitespace-pre-line">{item.prompt}</div>
                    <div className="grid grid-cols-2 gap-1 text-[10.5px]">
                      {(item.options || []).map((opt, oi) => (
                        <div
                          key={opt.id || oi}
                          className={`px-2 py-0.5 rounded-lg border ${
                            oi === item.correctIndex
                              ? 'bg-emerald-500/25 border-emerald-300/50 text-emerald-100 font-black'
                              : 'bg-white/5 border-white/10 text-slate-300'
                          }`}
                        >
                          {opt.id}. {opt.text}
                        </div>
                      ))}
                    </div>
                    <div className="text-[10px] text-amber-200/90">💡 {item.explanationVi}</div>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                disabled={bankPage <= 1}
                onClick={() => setBankPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1.5 rounded-xl bg-slate-950/80 border border-emerald-300/35 text-xs font-black text-white disabled:opacity-40 cursor-pointer"
              >
                ← Trang Trước
              </button>
              <span className="text-xs font-mono font-black text-amber-200">
                Trang {bankData?.page || bankPage} / {bankData?.totalPages || 167}
              </span>
              <button
                type="button"
                disabled={bankPage >= (bankData?.totalPages || 1)}
                onClick={() => setBankPage((p) => p + 1)}
                className="px-3 py-1.5 rounded-xl bg-slate-950/80 border border-emerald-300/35 text-xs font-black text-white disabled:opacity-40 cursor-pointer"
              >
                Trang Sau →
              </button>
            </div>
          </section>
        </div>
      )}

      {/* ==================== TAB 3: SUBMISSIONS GRADING & ASSIGNMENTS ==================== */}
      {activeTab === 'submissions' && (
        <div className="space-y-4">
          <section data-teacher-submissions-queue="true" className="teacher-card p-4 space-y-3">
            <h3 className="text-sm font-black text-white flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-300" />
              <span>Hàng Đợi Bài Nộp Từ Học Sinh ({submissions.length})</span>
            </h3>
            {submissions.length === 0 ? (
              <div className="p-5 rounded-2xl bg-slate-950/60 border border-white/10 text-xs text-emerald-100/80 text-center">
                Chưa có bài nộp nào. Khi học sinh nộp bài tập về nhà, bài sẽ hiển thị tại đây để Giáo Viên chấm điểm &amp; đẩy thẳng sang Phụ Huynh.
              </div>
            ) : (
              <div className="space-y-2.5">
                {submissions.map((sub) => {
                  const draft = subGradeDrafts[sub.id] || {};
                  return (
                    <div key={sub.id} className="p-3.5 rounded-2xl bg-slate-950/75 border border-emerald-300/35 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="text-xs font-black text-white">
                            🎓 {sub.studentName} · Máy chấm: <span className="text-cyan-300">{sub.autoScore}/100</span>
                          </div>
                          <div className="text-[10.5px] text-emerald-200/80">
                            Nộp lúc: {String(sub.submittedAt || '').slice(0, 16).replace('T', ' ')}
                            {sub.studentNote ? ` · Ghi chú HS: "${sub.studentNote}"` : ''}
                          </div>
                        </div>
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black ${sub.status === 'graded' ? 'bg-emerald-500/25 text-emerald-200' : 'bg-amber-400/25 text-amber-200'}`}>
                          {sub.status === 'graded' ? `✅ Đã chấm ${sub.finalScore}/100` : '⏳ Chờ Giáo Viên Chấm'}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-12 gap-2">
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={draft.score !== undefined ? draft.score : (sub.teacherScore ?? sub.autoScore ?? 90)}
                          onChange={(e) => setSubGradeDrafts((p) => ({ ...p, [sub.id]: { ...p[sub.id], score: e.target.value } }))}
                          placeholder="Điểm /100"
                          className="md:col-span-2 px-2.5 py-2 rounded-xl bg-[#072026] border border-emerald-300/40 text-xs font-black text-amber-200"
                        />
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={draft.stars !== undefined ? draft.stars : (sub.starsAwarded || 15)}
                          onChange={(e) => setSubGradeDrafts((p) => ({ ...p, [sub.id]: { ...p[sub.id], stars: e.target.value } }))}
                          placeholder="Thưởng ⭐"
                          className="md:col-span-2 px-2.5 py-2 rounded-xl bg-[#072026] border border-emerald-300/40 text-xs font-black text-yellow-300"
                        />
                        <input
                          type="text"
                          value={draft.feedback !== undefined ? draft.feedback : (sub.teacherFeedback || '')}
                          onChange={(e) => setSubGradeDrafts((p) => ({ ...p, [sub.id]: { ...p[sub.id], feedback: e.target.value } }))}
                          placeholder="Lời nhận xét gửi Học Sinh & Phụ Huynh..."
                          className="md:col-span-5 px-3 py-2 rounded-xl bg-[#072026] border border-emerald-300/40 text-xs text-white"
                        />
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => handleGradeSubmission(sub)}
                          className="md:col-span-3 py-2 px-3 rounded-xl teacher-btn-primary text-xs font-black cursor-pointer"
                        >
                          ✅ Lưu Điểm &amp; Báo PH
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <section className="teacher-card p-4 space-y-2.5">
            <h3 className="text-sm font-black text-white">📋 Tất Cả Bài Tập Đã Giao ({assignments.length})</h3>
            <div className="space-y-2 max-h-96 overflow-y-auto custom-scrollbar">
              {assignments.map((a) => {
                const st = studentMap.get(a.studentUserId);
                return (
                  <div key={a.id} className="p-3 rounded-xl bg-slate-950/70 border border-emerald-300/25 flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-black text-white">{a.title}</div>
                      <div className="text-[10.5px] text-emerald-200/80">
                        HS: <strong>{st?.displayName || a.studentUserId}</strong> · {a.exerciseIds?.length || 0} câu SQLite · Hạn: {a.dueDate || 'Mỗi ngày'} · Trạng thái: <strong>{a.status}</strong>
                        {typeof a.score === 'number' ? ` · Điểm: ${a.score}/100` : ''}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteAssignment(a.id)}
                      className="p-2 rounded-lg bg-rose-500/20 border border-rose-400/40 text-rose-200 hover:bg-rose-500/35 cursor-pointer"
                      title="Xóa bài giao"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* ==================== TAB 4: STUDENT 360° DEEP MANAGEMENT ==================== */}
      {activeTab === 'students_360' && (
        <div data-teacher-student-360="true" className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left Roster List with Risk Filter Pills */}
          <div className="lg:col-span-4 teacher-card p-3.5 space-y-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-emerald-300 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                placeholder="Tìm học sinh theo tên, lớp..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950/85 border border-emerald-300/35 text-xs font-bold text-white"
              />
            </div>
            <div className="grid grid-cols-4 gap-1 text-[10px] font-black">
              {[
                { id: 'all', label: `Tất cả (${students.length})` },
                { id: 'alert', label: '🔴 Kèm' },
                { id: 'watch', label: '🟡 Theo dõi' },
                { id: 'good', label: '🟢 Tốt' }
              ].map((rf) => (
                <button
                  key={rf.id}
                  type="button"
                  onClick={() => setRiskFilter(rf.id)}
                  className={`py-1 px-1.5 rounded-lg border cursor-pointer truncate ${
                    riskFilter === rf.id
                      ? 'teacher-btn-primary'
                      : 'bg-slate-950/70 border-emerald-300/25 text-emerald-200'
                  }`}
                >
                  {rf.label}
                </button>
              ))}
            </div>
            <div className="space-y-1.5 max-h-[600px] overflow-y-auto custom-scrollbar">
              {filteredStudents.map((st) => {
                const active = selectedStudent?.id === st.id;
                const tier = getTierMeta(st.tier);
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setSelectedStudentId(st.id)}
                    className={`w-full p-2.5 rounded-xl border text-left cursor-pointer transition ${
                      active
                        ? 'bg-emerald-500/25 border-amber-300 text-white'
                        : 'bg-slate-950/60 border-emerald-300/20 text-emerald-100 hover:border-emerald-300/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-xs font-black truncate">{st.displayName}</span>
                      <span className="text-[10px]">
                        {st.riskLevel === 'alert' ? '🔴' : st.riskLevel === 'watch' ? '🟡' : '🟢'}
                      </span>
                    </div>
                    <div className="text-[10px] text-emerald-200/80 flex items-center justify-between mt-0.5">
                      <span>{st.level} · {tier.name}</span>
                      <span>TB {st.avgScore} · ⭐{st.stars}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right 360° Academic Profile & Direct Controls */}
          <div className="lg:col-span-8 space-y-4">
            {selectedStudent ? (
              <>
                <section className="teacher-card p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-[10px] font-black uppercase text-amber-300">Hồ Sơ Quản Lý Chuyên Sâu 360°</div>
                      <h3 className="text-base sm:text-lg font-black text-white">
                        🎓 {selectedStudent.displayName} (@{selectedStudent.username})
                      </h3>
                      <div className="text-xs text-emerald-200">
                        Lớp: <strong>{selectedStudent.className}</strong> · Cấp: <strong>{selectedStudent.level}</strong> · Anh: <strong>{selectedStudent.enMastered} từ</strong> · HSK: <strong>{selectedStudent.zhMastered} từ</strong> · Chuỗi: <strong>{selectedStudent.streak} ngày</strong>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setAsgForm((p) => ({ ...p, studentUserId: selectedStudent.id }));
                        setActiveTab('keyword_studio');
                      }}
                      className="px-3 py-2 rounded-xl teacher-btn-primary text-xs font-black cursor-pointer"
                    >
                      📚 Giao Bài Riêng Cho Em Này
                    </button>
                  </div>

                  {/* Direct Teacher Academic Intervention Form */}
                  <form onSubmit={handleManageStudentSave} className="p-3.5 rounded-2xl bg-slate-950/75 border border-amber-300/40 space-y-2.5">
                    <div className="text-xs font-black text-amber-200 flex items-center gap-1.5">
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                      <span>Điều Chỉnh Lộ Trình · Thưởng Sao · Gửi Nhắc Nhở Học Tập (Lưu SQLite &amp; Đồng Bộ Phụ Huynh)</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <div>
                        <label className="text-[10px] font-black text-emerald-200 block mb-1">Cấp Độ Lộ Trình:</label>
                        <select
                          value={manageForm.level}
                          onChange={(e) => setManageForm((p) => ({ ...p, level: e.target.value }))}
                          className="w-full px-2.5 py-2 rounded-xl bg-[#072026] border border-emerald-300/40 text-xs font-bold text-white"
                        >
                          {['L1', 'L2', 'L3', 'L4', 'L5', 'L6'].map((lv) => (
                            <option key={lv} value={lv}>Cấp {lv}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="text-[10px] font-black text-emerald-200 block mb-1">Tên Lớp:</label>
                        <input
                          type="text"
                          value={manageForm.className}
                          onChange={(e) => setManageForm((p) => ({ ...p, className: e.target.value }))}
                          className="w-full px-2.5 py-2 rounded-xl bg-[#072026] border border-emerald-300/40 text-xs font-bold text-white"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-black text-amber-200 block mb-1">Thưởng Nóng Sao (⭐):</label>
                        <input
                          type="number"
                          min="0"
                          max="500"
                          value={manageForm.bonusStars}
                          onChange={(e) => setManageForm((p) => ({ ...p, bonusStars: Number(e.target.value) || 0 }))}
                          className="w-full px-2.5 py-2 rounded-xl bg-[#072026] border border-amber-300/45 text-xs font-black text-amber-200"
                        />
                      </div>
                    </div>
                    <input
                      type="text"
                      value={manageForm.guidanceNote}
                      onChange={(e) => setManageForm((p) => ({ ...p, guidanceNote: e.target.value }))}
                      placeholder="Nhập chỉ dẫn học tập / lời khen / cảnh báo cần gửi tới học sinh & phụ huynh..."
                      className="w-full px-3 py-2 rounded-xl bg-[#072026] border border-emerald-300/40 text-xs text-white"
                    />
                    <button
                      type="submit"
                      disabled={saving}
                      className="px-4 py-2 rounded-xl teacher-btn-primary text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Star className="w-3.5 h-3.5" />
                      <span>{saving ? 'Đang lưu...' : '💾 Áp Dụng Can Thiệp Học Vụ & Thưởng Sao'}</span>
                    </button>
                  </form>
                </section>

                <StudentEvaluationChartsPanel
                  studentName={selectedStudent.displayName}
                  overallScore={selectedStudent.avgScore || 86}
                  homeworkRatePct={selectedStudent.hwRatePct || 85}
                  skillRadar={{
                    listening: Math.min(99, (selectedStudent.avgScore || 85) + 2),
                    speaking: Math.min(98, (selectedStudent.avgScore || 85) - 2),
                    reading: Math.min(99, (selectedStudent.avgScore || 85) + 4),
                    writing: Math.min(96, (selectedStudent.avgScore || 85) - 3),
                    englishVocab: Math.min(99, 55 + Math.round(selectedStudent.enMastered / 8)),
                    chineseHsk: Math.min(99, 52 + Math.round(selectedStudent.zhMastered / 10))
                  }}
                />

                {/* Teacher Structured Weekly Note */}
                <form onSubmit={handleSaveNote} className="teacher-card p-4 space-y-2.5">
                  <h4 className="text-xs font-black text-emerald-200">📝 Ghi Sổ Nhận Xét Chuyên Môn (Đồng Bộ Cổng Phụ Huynh)</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={noteForm.strengths}
                      onChange={(e) => setNoteForm((p) => ({ ...p, strengths: e.target.value }))}
                      placeholder="Điểm mạnh nổi bật..."
                      className="px-3 py-2 rounded-xl bg-slate-950/80 border border-emerald-300/35 text-xs text-white"
                    />
                    <input
                      type="text"
                      value={noteForm.improvements}
                      onChange={(e) => setNoteForm((p) => ({ ...p, improvements: e.target.value }))}
                      placeholder="Điểm cần rèn thêm..."
                      className="px-3 py-2 rounded-xl bg-slate-950/80 border border-emerald-300/35 text-xs text-white"
                    />
                    <input
                      type="text"
                      value={noteForm.nextWeekPlan}
                      onChange={(e) => setNoteForm((p) => ({ ...p, nextWeekPlan: e.target.value }))}
                      placeholder="Mục tiêu tuần tới..."
                      className="px-3 py-2 rounded-xl bg-slate-950/80 border border-emerald-300/35 text-xs text-white"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-4 py-2 rounded-xl bg-emerald-500/25 hover:bg-emerald-500/40 border border-emerald-300/50 text-xs font-black text-emerald-100 cursor-pointer"
                  >
                    💌 Lưu Nhận Xét Vào Hồ Sơ HS &amp; Gửi Phụ Huynh
                  </button>
                </form>
              </>
            ) : (
              <div className="teacher-card p-6 text-center text-xs text-emerald-200">Chưa có học viên nào được gán vào lớp.</div>
            )}
          </div>
        </div>
      )}

      {/* ==================== TAB 5: PARENT EVALUATION REPORTS & ZOOM ==================== */}
      {activeTab === 'parent_reports' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <form onSubmit={handleSendParentReport} className="lg:col-span-6 teacher-card p-4 space-y-3">
              <h3 className="text-sm font-black text-white flex items-center gap-1.5">
                <BarChart3 className="w-4 h-4 text-amber-300" />
                <span>Soạn &amp; Gửi Báo Cáo Biểu Đồ Định Kỳ Về Phụ Huynh</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <select
                  value={reportForm.studentUserId}
                  onChange={(e) => setReportForm((p) => ({ ...p, studentUserId: e.target.value }))}
                  className="px-3 py-2 rounded-xl bg-slate-950/85 border border-emerald-300/40 text-xs font-bold text-white"
                >
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>🎓 {s.displayName}</option>
                  ))}
                </select>
                <input
                  type="text"
                  value={reportForm.periodLabel}
                  onChange={(e) => setReportForm((p) => ({ ...p, periodLabel: e.target.value }))}
                  className="px-3 py-2 rounded-xl bg-slate-950/85 border border-emerald-300/40 text-xs font-bold text-white"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {[
                  ['listening', '🎧 Nghe'],
                  ['speaking', '🎙️ Nói'],
                  ['reading', '📖 Đọc'],
                  ['writing', '✍️ Viết'],
                  ['englishVocab', '🇬🇧 Từ Anh'],
                  ['chineseHsk', '🇨🇳 HSK']
                ].map(([key, label]) => (
                  <label key={key} className="p-2 rounded-xl bg-slate-950/70 border border-emerald-300/25 text-[10.5px] font-bold text-emerald-100 block">
                    <div className="flex justify-between mb-1">
                      <span>{label}</span>
                      <span className="text-amber-300 font-mono">{reportForm[key]}</span>
                    </div>
                    <input
                      type="range"
                      min="40"
                      max="100"
                      value={reportForm[key]}
                      onChange={(e) => setReportForm((p) => ({ ...p, [key]: Number(e.target.value) }))}
                      className="w-full accent-emerald-400"
                    />
                  </label>
                ))}
              </div>

              <textarea
                rows={2}
                value={reportForm.strengths}
                onChange={(e) => setReportForm((p) => ({ ...p, strengths: e.target.value }))}
                placeholder="Điểm mạnh của học sinh trong tuần/tháng..."
                className="w-full px-3 py-2 rounded-xl bg-slate-950/85 border border-emerald-300/35 text-xs text-white"
              />
              <textarea
                rows={2}
                value={reportForm.actionPlan}
                onChange={(e) => setReportForm((p) => ({ ...p, actionPlan: e.target.value }))}
                placeholder="Đề xuất phối hợp cùng Phụ Huynh tại nhà..."
                className="w-full px-3 py-2 rounded-xl bg-slate-950/85 border border-emerald-300/35 text-xs text-white"
              />
              <button
                type="submit"
                disabled={saving}
                className="w-full py-2.5 rounded-xl teacher-btn-primary text-xs font-black cursor-pointer shadow"
              >
                {saving ? 'Đang gửi...' : '📊 Gửi Báo Cáo Kèm Biểu Đồ Tới Cổng Phụ Huynh'}
              </button>
            </form>

            <div className="lg:col-span-6 space-y-3">
              <StudentEvaluationChartsPanel
                studentName={studentMap.get(reportForm.studentUserId)?.displayName || 'Xem trước biểu đồ'}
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
              />
              <div className="teacher-card p-3.5 flex items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-black text-white">🔴 Phòng Dạy Trực Tuyến Zoom 2–6 Máy</div>
                  <div className="text-[10.5px] text-emerald-200/80">Mở lớp giảng bài, chia sẻ bảng viết chữ Hán &amp; phát âm trực tiếp</div>
                </div>
                <button
                  type="button"
                  onClick={() => openGlobalZoomClassroom()}
                  className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-black cursor-pointer shrink-0"
                >
                  🎥 Mở Zoom
                </button>
              </div>
            </div>
          </div>

          <section className="teacher-card p-4 space-y-2.5">
            <h4 className="text-xs font-black text-amber-200">📬 Báo Cáo Đã Gửi &amp; Phản Hồi Xác Nhận Từ Phụ Huynh ({reportsSent.length})</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {reportsSent.map((r) => (
                <div key={r.id} className="p-3 rounded-xl bg-slate-950/75 border border-emerald-300/30 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-black text-white">{studentMap.get(r.studentUserId)?.displayName || r.studentUserId} · {r.periodLabel}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${r.parentAcknowledged ? 'bg-emerald-500/25 text-emerald-200' : 'bg-amber-400/20 text-amber-200'}`}>
                      {r.parentAcknowledged ? '✓ PH Đã Xem' : 'Chờ PH Xem'}
                    </span>
                  </div>
                  <div className="text-[11px] text-emerald-200">Điểm TB: {r.overallScore}/100 · Bài tập: {r.homeworkRatePct}%</div>
                  {r.parentReply && (
                    <div className="p-2 rounded-lg bg-pink-500/15 border border-pink-300/35 text-pink-100 text-[11px]">
                      💌 Phản hồi Phụ Huynh: "{r.parentReply}"
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );

  // If embedded inside Admin or Student preview tab, render clean compact wrapper
  if (!standaloneShell) {
    return (
      <div data-workspace-role="teacher" className="rounded-3xl p-3 sm:p-5 space-y-4 pb-24">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-emerald-300/25">
          <div className="flex items-center gap-2.5">
            <span className="w-10 h-10 rounded-xl teacher-btn-primary flex items-center justify-center text-xl">👩‍🏫</span>
            <div>
              <h1 className="text-base sm:text-lg font-black text-white">Bàn Làm Việc Chuyên Biệt Của Giáo Viên</h1>
              <div className="text-[11px] text-emerald-200">Kho 2.000 Bài SQLite · Cổng Từ Khóa · Hồ Sơ HS 360° · Báo Cáo Phụ Huynh</div>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button type="button" onClick={handleExportCsv} className="px-3 py-1.5 rounded-xl bg-white/10 text-xs font-black text-emerald-100 cursor-pointer">📥 CSV</button>
            <button type="button" onClick={loadTeacherData} className="px-3 py-1.5 rounded-xl bg-white/10 text-xs font-black text-emerald-100 cursor-pointer">🔄 Tải lại</button>
          </div>
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 mobile-chip-rail">
          {TEACHER_NAV_ITEMS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-3 py-2 rounded-xl text-xs font-black border shrink-0 cursor-pointer transition ${
                activeTab === t.id
                  ? 'teacher-btn-primary'
                  : 'bg-slate-950/65 border-emerald-300/30 text-emerald-100'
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

  // DEDICATED STANDALONE TEACHER WORKSPACE SHELL (100% SEPARATE FROM STUDENT APP!)
  return (
    <div data-workspace-role="teacher" data-teacher-standalone-shell="true" className="min-h-[100dvh] w-full flex flex-col">
      {/* Dedicated Solid Emerald-Gold Teacher Top Bar */}
      <header data-role-topbar="teacher" className="sticky top-0 z-40 px-3 sm:px-5 py-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-10 h-10 rounded-xl teacher-btn-primary flex items-center justify-center text-xl shrink-0 shadow">
            👩‍🏫
          </span>
          <div className="min-w-0">
            <div className="text-[10px] font-black uppercase tracking-wider text-amber-300 flex items-center gap-1">
              <GraduationCap className="w-3 h-3" />
              <span>Bàn Làm Việc Giáo Viên · Hệ Thống Quản Lý Đào Tạo</span>
            </div>
            <div className="text-sm sm:text-base font-black text-white truncate">
              Thầy/Cô {currentUser?.displayName || currentUser?.username}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <NotificationBellButton compact />
          <button
            type="button"
            onClick={() => openGlobalZoomClassroom()}
            className="hidden sm:inline-flex px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-black items-center gap-1 cursor-pointer"
          >
            <Video className="w-3.5 h-3.5" />
            <span>Mở Zoom</span>
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="hidden md:inline-flex px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-emerald-300/35 text-emerald-100 text-xs font-black items-center gap-1 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Sổ Điểm</span>
          </button>
          {onOpenStudentPreview && (
            <button
              type="button"
              onClick={onOpenStudentPreview}
              className="px-2.5 sm:px-3 py-2 rounded-xl bg-amber-400/20 hover:bg-amber-400/35 border border-amber-300/55 text-amber-100 text-[11px] sm:text-xs font-black inline-flex items-center gap-1 cursor-pointer"
              title="Xem thử giao diện Học Sinh"
            >
              <Eye className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Góc HS</span>
            </button>
          )}
          <button
            type="button"
            onClick={loadTeacherData}
            className="p-2 rounded-xl bg-white/10 border border-emerald-300/35 text-emerald-100 cursor-pointer"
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

      {/* Main Split: Pinned Desktop Teacher Sidebar + Workspace Body */}
      <div className="flex-1 w-full max-w-[1440px] mx-auto px-3 sm:px-5 py-4 pb-24 lg:pb-8 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <aside
          data-role-sidebar="teacher"
          className="hidden lg:flex lg:col-span-3 flex-col gap-2 p-3.5 rounded-3xl sticky top-[76px]"
        >
          <div className="px-2 py-1.5 text-[10.5px] font-black uppercase tracking-wider text-amber-300 border-b border-emerald-300/20">
            ⚡ Điều Hành Chuyên Môn Giáo Viên
          </div>
          {TEACHER_NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`w-full px-3.5 py-3 rounded-2xl text-left text-xs font-black flex items-center justify-between gap-2 cursor-pointer transition ${
                activeTab === item.id
                  ? 'teacher-btn-primary shadow-lg'
                  : 'bg-slate-950/55 hover:bg-emerald-950/80 border border-emerald-300/20 text-emerald-100'
              }`}
            >
              <span className="flex items-center gap-2 min-w-0">
                <span className="text-base">{item.icon}</span>
                <span className="truncate">{item.label}</span>
              </span>
              {item.id === 'submissions' && summary.pendingGradingCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black">
                  {summary.pendingGradingCount}
                </span>
              )}
              {item.id === 'overview' && summary.alertStudentsCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-black">
                  {summary.alertStudentsCount}
                </span>
              )}
            </button>
          ))}
          <div className="mt-2 p-3 rounded-2xl bg-slate-950/70 border border-emerald-300/25 text-[11px] space-y-1 text-emerald-100/90">
            <div className="font-black text-amber-300">🔗 Liên Kết 3 Chiều Trực Tiếp</div>
            <div>• Giao bài → Tự nhắc Học Sinh mỗi ngày</div>
            <div>• Chấm điểm → Tự đẩy về Cổng Phụ Huynh</div>
            <div>• Nhận phản hồi 2 chiều từ Phụ Huynh</div>
          </div>
        </aside>

        <main className="lg:col-span-9 min-w-0">{mainContent}</main>
      </div>

      {/* Dedicated Solid Mobile Bottom Dock (Teacher-Only 5 Tabs!) */}
      <nav
        data-role-mobile-dock="teacher"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-50 px-1.5 py-1.5 pb-[max(env(safe-area-inset-bottom,0px),6px)] grid grid-cols-5 gap-1"
      >
        {TEACHER_NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveTab(item.id)}
            className={`min-h-[48px] rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10.5px] font-black cursor-pointer transition ${
              activeTab === item.id
                ? 'teacher-btn-primary shadow'
                : 'text-emerald-100/85 hover:bg-white/10'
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
