import { useState, useEffect, useCallback } from 'react';
import {
  X,
  BellRing,
  CheckCircle2,
  Send,
  Database,
  Clock,
  Award,
  Volume2,
  Search,
  Sparkles,
  BookOpen,
  RefreshCw
} from 'lucide-react';
import { ViewportModalPortal } from './ViewportModalPortal.jsx';
import { apiRequest } from '../services/apiClient.js';
import { triggerAutoRead } from '../services/globalAutoReadEngine.js';
import { CosmicMascot2DArt } from './CosmicMascot2DArt.jsx';
import { getSavedMascot50Id } from '../constants/cosmicFairytaleMascots50.js';
import { HOMEWORK_SUMMARY_SYNC_EVENT } from '../services/systemNotificationHub.js';

function unwrap(raw) {
  if (raw && typeof raw === 'object' && raw.data && typeof raw.data === 'object') {
    return { ...raw, ...raw.data };
  }
  return raw || {};
}

export const OPEN_DAILY_HOMEWORK_EVENT = 'kids-open-daily-homework-studio';

export function openDailyHomeworkStudio() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(OPEN_DAILY_HOMEWORK_EVENT));
  }
}

/**
 * DailyHomeworkReminderBanner — Continuous Daily Homework Reminder Card
 * Displayed on HomeHub & MobileNativeHomeApp so students NEVER miss teacher-assigned homework
 * and can 1-tap open & submit straight to SQLite for Teacher grading!
 */
export function DailyHomeworkReminderBanner({ compact = false, onOpenStudio }) {
  const [summary, setSummary] = useState(null);
  const [nextItem, setNextItem] = useState(null);

  const loadReminder = useCallback(async () => {
    try {
      const token = typeof window !== 'undefined' ? (localStorage.getItem('v5_token') || localStorage.getItem('auth_token')) : '';
      if (!token) return;
      const { data: raw } = await apiRequest('/api/v1/student/homework', { method: 'GET', retries: 0 });
      const res = unwrap(raw);
      if (res?.ok) {
        setSummary(res.summary || null);
        const firstPending = (res.items || []).find((it) => !['submitted', 'completed', 'graded'].includes(it.status));
        const nextHw = firstPending || res.items?.[0] || null;
        setNextItem(nextHw);
        if (typeof window !== 'undefined' && res.summary) {
          window.dispatchEvent(new CustomEvent(HOMEWORK_SUMMARY_SYNC_EVENT, {
            detail: { summary: res.summary, nextItem: nextHw }
          }));
        }
      }
    } catch {}
  }, []);

  useEffect(() => {
    loadReminder();
    // Refresh daily reminder gently every 3 minutes while tab is active
    const tid = setInterval(() => {
      if (typeof document !== 'undefined' && !document.hidden) loadReminder();
    }, 180000);
    return () => clearInterval(tid);
  }, [loadReminder]);

  const pending = Number(summary?.pendingCount || 0);
  const overdue = Number(summary?.overdueCount || 0);
  const graded = Number(summary?.gradedCount || 0);

  return (
    <div
      data-daily-homework-reminder="true"
      className={`rounded-2xl border ${
        overdue > 0
          ? 'border-rose-400/70 bg-gradient-to-r from-[#3a1230]/95 via-[#261038]/95 to-[#1b1236]/95'
          : pending > 0
          ? 'border-amber-300/65 bg-gradient-to-r from-[#2c1542]/95 via-[#211238]/95 to-[#171236]/95'
          : 'border-pink-400/45 bg-gradient-to-r from-[#22123c]/90 via-[#1a1034]/90 to-[#24133e]/90'
      } ${compact ? 'p-2.5' : 'p-3.5 sm:p-4'} flex flex-wrap items-center justify-between gap-2.5 shadow-lg`}
    >
      <div className="flex items-center gap-2.5 min-w-0 flex-1">
        <CosmicMascot2DArt mascotId={getSavedMascot50Id()} size={compact ? 38 : 46} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9.5px] font-black uppercase ${
              overdue > 0
                ? 'bg-rose-500 text-white'
                : pending > 0
                ? 'bg-amber-400 text-slate-950'
                : 'bg-pink-500/30 text-pink-100 border border-pink-300/40'
            }`}>
              <BellRing className="w-3 h-3" />
              <span>
                {overdue > 0
                  ? `Nhắc Khẩn: ${overdue} Bài Quá Hạn!`
                  : pending > 0
                  ? `Nhắc Mỗi Ngày: ${pending} Bài Tập Chưa Nộp`
                  : 'Siêu Bài Tập Về Nhà · Kho 2.000 Câu SQLite'}
              </span>
            </span>
            {graded > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/25 border border-emerald-400/45 text-emerald-200 text-[9.5px] font-black">
                ✓ {graded} bài GV đã chấm
              </span>
            )}
          </div>
          <div className="text-xs sm:text-sm font-black text-white truncate mt-0.5">
            {nextItem
              ? `${nextItem.title}${nextItem.dueDate ? ` · Hạn ${nextItem.dueDate}` : ''}`
              : 'Luyện tập mỗi ngày từ 2.000 bài mẫu SQLite & nộp Giáo Viên chấm chi tiết'}
          </div>
        </div>
      </div>

      <button
        type="button"
        data-open-homework-studio-btn="true"
        onClick={() => (onOpenStudio ? onOpenStudio() : openDailyHomeworkStudio())}
        className="rose-btn-primary px-3.5 py-2 rounded-xl text-xs font-black inline-flex items-center gap-1.5 cursor-pointer shrink-0 shadow"
      >
        <BookOpen className="w-3.5 h-3.5" />
        <span>{pending > 0 ? 'Làm & Nộp GV Ngay' : 'Mở Siêu Bài Tập'}</span>
      </button>
    </div>
  );
}

/**
 * DailyHomeworkStudioModal — Student Homework Solver + Teacher Grading Inbox + 2,000 SQLite Exercise Bank
 */
export function DailyHomeworkStudioModal({ isOpen, onClose, addToast }) {
  const [tab, setTab] = useState('assigned'); // 'assigned' | 'graded' | 'bank2000'
  const [loading, setLoading] = useState(false);
  const [hwData, setHwData] = useState(null);
  const [activeAsg, setActiveAsg] = useState(null);
  const [answers, setAnswers] = useState({});
  const [studentNote, setStudentNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // 2,000 SQLite Bank self-practice explorer
  const [bankLang, setBankLang] = useState('all');
  const [bankSkill, setBankSkill] = useState('all');
  const [bankQuery, setBankQuery] = useState('');
  const [bankPage, setBankPage] = useState(1);
  const [bankRes, setBankRes] = useState(null);
  const [bankAnswers, setBankAnswers] = useState({});

  const loadHomework = useCallback(async () => {
    setLoading(true);
    try {
      const { data: raw } = await apiRequest('/api/v1/student/homework', { method: 'GET', retries: 1 });
      const res = unwrap(raw);
      if (res?.ok) setHwData(res);
    } catch {
      // Guest / offline gracefully handled
    } finally {
      setLoading(false);
    }
  }, []);

  const loadBankPage = useCallback(async () => {
    try {
      const params = new URLSearchParams({
        lang: bankLang,
        skill: bankSkill,
        q: bankQuery.trim(),
        page: String(bankPage),
        limit: '12'
      });
      const { data: raw } = await apiRequest(`/api/v1/exercises/bank?${params.toString()}`, { method: 'GET', retries: 1 });
      const res = unwrap(raw);
      if (res?.ok) setBankRes(res);
    } catch {}
  }, [bankLang, bankSkill, bankQuery, bankPage]);

  useEffect(() => {
    if (!isOpen) return;
    loadHomework();
  }, [isOpen, loadHomework]);

  useEffect(() => {
    if (!isOpen || tab !== 'bank2000') return;
    loadBankPage();
  }, [isOpen, tab, loadBankPage]);

  if (!isOpen) return null;

  const items = hwData?.items || [];
  const pendingItems = items.filter((it) => !['submitted', 'completed', 'graded'].includes(it.status));
  const doneItems = items.filter((it) => ['submitted', 'completed', 'graded'].includes(it.status));

  const handleSubmitActiveHomework = async () => {
    if (!activeAsg || submitting) return;
    setSubmitting(true);
    try {
      const { data: raw } = await apiRequest(`/api/v1/student/homework/${encodeURIComponent(activeAsg.id)}/submit`, {
        method: 'POST',
        body: JSON.stringify({
          answers,
          studentNote: studentNote.trim()
        })
      });
      const res = unwrap(raw);
      if (res?.ok) {
        addToast?.(`📨 Đã nộp bài thành công (${res.correctCount}/${res.totalCount} câu đúng · Tạm tính ${res.autoScore}/100) — Đã gửi tới Giáo Viên chấm!`, 'success');
        setActiveAsg(null);
        setAnswers({});
        setStudentNote('');
        await loadHomework();
        setTab('graded');
      } else {
        addToast?.(res?.error || 'Nộp bài thất bại.', 'error');
      }
    } catch (err) {
      addToast?.(err?.message || 'Lỗi gửi bài về máy chủ.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ViewportModalPortal
      isOpen={isOpen}
      onClose={onClose}
      maxWidthClass="max-w-5xl"
      dataAttr="data-daily-homework-studio-modal"
    >
      <div className="bg-[#150d2d] border-2 border-pink-400/55 rounded-3xl overflow-hidden text-white shadow-2xl flex flex-col max-h-[90dvh]">
        {/* Header */}
        <div className="px-4 py-3.5 sm:px-5 border-b border-pink-300/25 flex items-center justify-between gap-3 bg-gradient-to-r from-[#28134a] via-[#1c1038] to-[#32144c]">
          <div className="flex items-center gap-2.5 min-w-0">
            <CosmicMascot2DArt mascotId={getSavedMascot50Id()} size={42} />
            <div className="min-w-0">
              <div className="text-[10px] font-black uppercase tracking-wider text-pink-300 flex items-center gap-1">
                <Database className="w-3 h-3" />
                <span>Siêu Bài Tập Về Nhà · Kho 2.000 Câu SQLite Trực Tuyến</span>
              </div>
              <h2 className="text-sm sm:text-base font-black text-white truncate">
                {activeAsg ? `Đang làm: ${activeAsg.title}` : 'Nhắc Nhở Hằng Ngày & Nộp Giáo Viên Chấm'}
              </h2>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={loadHomework}
              className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 border border-pink-300/35 flex items-center justify-center cursor-pointer"
              title="Tải lại bài tập mới"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 border border-pink-300/35 flex items-center justify-center cursor-pointer"
              aria-label="Đóng siêu bài tập"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        {!activeAsg && (
          <div className="px-4 py-2.5 border-b border-pink-300/20 grid grid-cols-3 gap-2 bg-[#120b26]">
            {[
              { id: 'assigned', label: `🔔 Cần Làm (${pendingItems.length})` },
              { id: 'graded', label: `🏆 Đã Nộp & Chấm (${doneItems.length})` },
              { id: 'bank2000', label: '🗄️ Kho 2.000 Bài SQLite' }
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`py-2 px-2.5 rounded-xl text-[11px] sm:text-xs font-black border cursor-pointer transition truncate ${
                  tab === t.id ? 'rose-btn-primary border-pink-200' : 'bg-white/5 border-pink-300/25 text-pink-100 hover:bg-white/10'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        )}

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
          {/* ACTIVE HOMEWORK SOLVER */}
          {activeAsg ? (
            <div className="space-y-4">
              <div className="rounded-2xl border border-pink-300/35 bg-[#1d123b] p-3.5 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-black text-pink-200">
                    👩‍🏫 GV giao: {activeAsg.teacherName}{activeAsg.dueDate ? ` · Hạn nộp: ${activeAsg.dueDate}` : ''}
                  </div>
                  {activeAsg.instructions && (
                    <p className="text-xs text-slate-200 mt-1">{activeAsg.instructions}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setActiveAsg(null)}
                  className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
                >
                  ← Danh sách bài
                </button>
              </div>

              {(activeAsg.exercises || []).map((ex, idx) => {
                const picked = answers[ex.id];
                return (
                  <div key={ex.id} className="rounded-2xl border border-pink-300/30 bg-[#1a1034] p-3.5 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-0.5 min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="px-2 py-0.5 rounded-full bg-pink-500/25 border border-pink-300/40 text-[10px] font-black text-pink-200">
                            Câu {idx + 1} · {ex.code || ex.level}
                          </span>
                          <span className="text-[10px] font-bold text-cyan-300">{ex.skill}</span>
                        </div>
                        <div className="text-xs sm:text-sm font-extrabold text-white whitespace-pre-line pt-1">
                          {ex.prompt}
                        </div>
                        {ex.subPrompt && <div className="text-[11px] text-pink-200/85">{ex.subPrompt}</div>}
                      </div>
                      <button
                        type="button"
                        onClick={() => triggerAutoRead(ex.answerText || ex.prompt, { lang: ex.lang === 'zh' ? 'zh' : 'en', force: true, delayMs: 0 })}
                        className="p-2 rounded-xl bg-pink-500/20 hover:bg-pink-500/35 border border-pink-300/40 text-pink-100 cursor-pointer shrink-0"
                        title="Nghe phát âm mẫu"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {(ex.options || []).map((opt, oIdx) => {
                        const isSel = picked === oIdx;
                        return (
                          <button
                            key={oIdx}
                            type="button"
                            onClick={() => setAnswers((prev) => ({ ...prev, [ex.id]: oIdx }))}
                            className={`p-2.5 rounded-xl border text-left flex items-center gap-2 cursor-pointer transition ${
                              isSel
                                ? 'bg-pink-500/28 border-pink-300 text-white shadow'
                                : 'bg-[#120b26] border-white/15 text-slate-200 hover:border-pink-300/60'
                            }`}
                          >
                            <span className={`w-6 h-6 rounded-full text-[11px] font-black flex items-center justify-center shrink-0 ${
                              isSel ? 'bg-pink-400 text-slate-950' : 'bg-white/10 text-pink-200'
                            }`}>
                              {opt.id || String.fromCharCode(65 + oIdx)}
                            </span>
                            <span className="text-xs font-bold leading-snug">{opt.text}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

              <div className="rounded-2xl border border-pink-300/30 bg-[#1a1034] p-3.5 space-y-2.5">
                <label className="block text-xs font-black text-pink-200">
                  💌 Ghi chú của con gửi tới Giáo Viên (tùy chọn):
                </label>
                <textarea
                  rows={2}
                  value={studentNote}
                  onChange={(e) => setStudentNote(e.target.value)}
                  placeholder="Ví dụ: Con đã làm kỹ phần từ vựng, nhờ cô xem giúp câu 3 ạ!"
                  className="w-full rounded-xl bg-[#110a24] border border-pink-300/35 px-3 py-2 text-xs text-white"
                />
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleSubmitActiveHomework}
                  className="w-full rose-btn-primary py-3 rounded-2xl text-xs sm:text-sm font-black flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 shadow-lg"
                >
                  <Send className="w-4 h-4" />
                  <span>
                    {submitting
                      ? 'Đang nộp bài lên máy chủ SQLite...'
                      : `📨 Nộp Bài (${Object.keys(answers).length}/${activeAsg.exercises?.length || 0} câu) Cho Giáo Viên Chấm`}
                  </span>
                </button>
              </div>
            </div>
          ) : tab === 'assigned' ? (
            <div className="space-y-2.5">
              {pendingItems.length === 0 ? (
                <div className="rounded-2xl border border-emerald-400/35 bg-emerald-950/25 p-6 text-center space-y-2">
                  <div className="text-3xl">🎉</div>
                  <div className="text-sm font-black text-emerald-200">Tuyệt vời! Bạn đã hoàn thành hết bài tập Giáo Viên giao!</div>
                  <p className="text-xs text-slate-300">Chuyển sang tab "🗄️ Kho 2.000 Bài SQLite" để tự luyện thêm điểm XP nhé!</p>
                </div>
              ) : (
                pendingItems.map((it) => (
                  <div key={it.id} className="rounded-2xl border border-pink-300/35 bg-[#1b1136] p-3.5 flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {it.isOverdue && <span className="px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-black">⚠️ Quá hạn</span>}
                        {it.isDueToday && <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black">⏰ Hạn hôm nay</span>}
                        <span className="px-2 py-0.5 rounded-full bg-pink-500/20 border border-pink-300/35 text-pink-200 text-[10px] font-bold">
                          {it.exerciseCount} câu SQLite · GV {it.teacherName}
                        </span>
                      </div>
                      <div className="text-sm font-black text-white">{it.title}</div>
                      {it.instructions && <div className="text-xs text-slate-300 line-clamp-2">{it.instructions}</div>}
                      {it.dueDate && (
                        <div className="text-[11px] text-amber-200 font-bold inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" /> Hạn nộp: {it.dueDate}
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveAsg(it);
                        setAnswers({});
                        setStudentNote('');
                      }}
                      className="rose-btn-primary px-4 py-2.5 rounded-xl text-xs font-black cursor-pointer shrink-0 shadow"
                    >
                      ✏️ Làm Bài Ngay
                    </button>
                  </div>
                ))
              )}
            </div>
          ) : tab === 'graded' ? (
            <div className="space-y-2.5">
              {doneItems.length === 0 ? (
                <div className="text-center text-xs text-slate-400 py-8">Chưa có bài tập đã nộp nào.</div>
              ) : (
                doneItems.map((it) => (
                  <div key={it.id} className="rounded-2xl border border-emerald-400/35 bg-[#161233] p-3.5 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-sm font-black text-white">{it.title}</div>
                        <div className="text-[11px] text-pink-200">GV: {it.teacherName}</div>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-black border ${
                        it.status === 'graded'
                          ? 'bg-emerald-500/25 border-emerald-400/60 text-emerald-200'
                          : 'bg-sky-500/25 border-sky-400/60 text-sky-200'
                      }`}>
                        {it.status === 'graded'
                          ? `🏆 GV chấm: ${it.score ?? it.submission?.finalScore ?? 0}/100`
                          : `📨 Đã nộp (Tạm tính ${it.submission?.autoScore ?? it.score ?? 0}/100 · Chờ GV chấm)`}
                      </span>
                    </div>
                    {(it.teacherFeedback || it.submission?.teacherFeedback) && (
                      <div className="rounded-xl bg-emerald-950/40 border border-emerald-400/35 p-2.5 text-xs text-emerald-100">
                        <strong className="text-emerald-300">💬 Lời phê Giáo Viên:</strong> {it.teacherFeedback || it.submission?.teacherFeedback}
                      </div>
                    )}
                    {it.submission?.starsAwarded > 0 && (
                      <div className="text-[11px] font-black text-amber-300 inline-flex items-center gap-1">
                        <Award className="w-3.5 h-3.5" /> Thưởng thêm +{it.submission.starsAwarded} sao từ Giáo Viên!
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          ) : (
            /* TAB 3: LIVE 2,000 SQLITE EXERCISE BANK EXPLORER */
            <div className="space-y-3">
              <div className="rounded-2xl border border-cyan-400/35 bg-[#120d2a] p-3 flex flex-wrap items-center gap-2">
                <div className="relative flex-1 min-w-[180px]">
                  <Search className="w-3.5 h-3.5 text-pink-300 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={bankQuery}
                    onChange={(e) => { setBankQuery(e.target.value); setBankPage(1); }}
                    placeholder="Tìm trong 2.000 bài tập SQLite (mã EN-0001, ZH-0010, từ khóa...)"
                    className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-[#1b1238] border border-pink-300/30 text-xs text-white"
                  />
                </div>
                <select
                  value={bankLang}
                  onChange={(e) => { setBankLang(e.target.value); setBankPage(1); }}
                  className="px-2.5 py-1.5 rounded-xl bg-[#1b1238] border border-pink-300/30 text-xs font-bold text-white"
                >
                  <option value="all">Tất cả (2.000 câu)</option>
                  <option value="en">🇬🇧 Tiếng Anh (1.000)</option>
                  <option value="zh">🇨🇳 Tiếng Trung HSK (1.000)</option>
                </select>
                <select
                  value={bankSkill}
                  onChange={(e) => { setBankSkill(e.target.value); setBankPage(1); }}
                  className="px-2.5 py-1.5 rounded-xl bg-[#1b1238] border border-pink-300/30 text-xs font-bold text-white"
                >
                  <option value="all">Mọi kỹ năng</option>
                  <option value="vocabulary">Từ vựng</option>
                  <option value="grammar">Ngữ pháp</option>
                  <option value="reading">Đọc hiểu</option>
                  <option value="listening">Nghe hiểu</option>
                </select>
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/45 text-[10.5px] font-black text-emerald-200">
                  SQLite: {bankRes?.total ?? 2000} câu
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {(bankRes?.items || []).map((ex) => {
                  const chosen = bankAnswers[ex.id];
                  const answered = chosen !== undefined;
                  return (
                    <div key={ex.id} className="rounded-2xl border border-pink-300/25 bg-[#1a1034] p-3 space-y-2">
                      <div className="flex items-center justify-between gap-2 text-[10px] font-black">
                        <span className="px-2 py-0.5 rounded-full bg-pink-500/20 text-pink-200">{ex.code} · {ex.level}</span>
                        <span className="text-cyan-300">{ex.categoryLabel}</span>
                      </div>
                      <div className="text-xs font-bold text-white whitespace-pre-line">{ex.prompt}</div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {(ex.options || []).map((o, oi) => {
                          const isCorr = oi === ex.correctIndex;
                          const isPick = chosen === oi;
                          return (
                            <button
                              key={oi}
                              type="button"
                              onClick={() => setBankAnswers((p) => ({ ...p, [ex.id]: oi }))}
                              className={`p-1.5 rounded-lg border text-left text-[11px] font-bold cursor-pointer truncate ${
                                answered && isCorr
                                  ? 'bg-emerald-500/30 border-emerald-400 text-emerald-100'
                                  : answered && isPick && !isCorr
                                  ? 'bg-rose-500/30 border-rose-400 text-rose-100'
                                  : 'bg-[#120b26] border-white/15 text-slate-200 hover:border-pink-300/60'
                              }`}
                            >
                              {o.id}. {o.text}
                            </button>
                          );
                        })}
                      </div>
                      {answered && (
                        <div className="text-[11px] text-emerald-200 bg-emerald-950/35 border border-emerald-400/30 rounded-lg p-2">
                          <CheckCircle2 className="w-3.5 h-3.5 inline mr-1" />
                          {ex.explanationVi}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {bankRes && bankRes.totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-1">
                  <button
                    type="button"
                    disabled={bankPage <= 1}
                    onClick={() => setBankPage((p) => Math.max(1, p - 1))}
                    className="px-3 py-1.5 rounded-xl bg-white/10 text-xs font-bold disabled:opacity-40 cursor-pointer"
                  >
                    ← Trang trước
                  </button>
                  <span className="text-xs font-mono font-black text-pink-200">
                    Trang {bankPage} / {bankRes.totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={bankPage >= bankRes.totalPages}
                    onClick={() => setBankPage((p) => Math.min(bankRes.totalPages, p + 1))}
                    className="px-3 py-1.5 rounded-xl bg-white/10 text-xs font-bold disabled:opacity-40 cursor-pointer"
                  >
                    Trang sau →
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </ViewportModalPortal>
  );
}

export default DailyHomeworkStudioModal;
