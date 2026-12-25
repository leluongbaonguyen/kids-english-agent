import { memo, useState, useMemo, useCallback } from 'react';
import {
  CheckSquare,
  Square,
  Plus,
  Trash2,
  Clock,
  Save,
  Download,
  Copy,
  Send,
  Star,
  Lock,
  BookOpen,
  UserCheck,
  FileText,
  History
} from 'lucide-react';
import { useZoomClassroom } from '../contexts/ZoomClassroomContext.jsx';
import {
  DEFAULT_LESSON_AGENDA_PRESETS,
  TEACHER_QUICK_NOTE_TEMPLATES,
  STUDENT_EVAL_TAGS,
  formatZoomDuration,
  exportTeacherNoteToMarkdown,
  triggerMarkdownDownload
} from '../services/zoomClassroomService.js';

export const ZoomTeacherNotesPanel = memo(function ZoomTeacherNotesPanel({ elapsedMs = 0, addToast }) {
  const {
    canHost,
    roomInfo,
    zoomState,
    peers,
    myClientId,
    teacherNotes,
    teacherNotesSaving,
    teacherNotesHistory,
    updateTeacherNotes,
    saveTeacherNotesNow,
    broadcastHomeworkSummary,
    refreshTeacherNotesHistory
  } = useZoomClassroom();

  const [subTab, setSubTab] = useState('notes'); // 'agenda' | 'notes' | 'evals' | 'homework' | 'history'
  const [newAgendaText, setNewAgendaText] = useState('');
  const [newAgendaMin, setNewAgendaMin] = useState(10);
  const [manualStudentName, setManualStudentName] = useState('');

  // Merge connected non-host students with already-evaluated entries
  const studentEntries = useMemo(() => {
    const map = new Map();
    const existing = teacherNotes?.studentEvals || {};
    for (const [k, v] of Object.entries(existing)) {
      map.set(k, { id: k, ...v });
    }
    for (const p of peers || []) {
      if (p.clientId === myClientId && p.isZoomHost) continue;
      if (p.isZoomHost) continue;
      const key = p.userId || p.clientId;
      if (!map.has(key)) {
        map.set(key, {
          id: key,
          name: p.name || 'Học viên',
          avatar: p.avatar || '🎓',
          attendance: 'Có mặt',
          stars: 5,
          tags: [],
          remark: ''
        });
      }
    }
    return Array.from(map.values());
  }, [peers, myClientId, teacherNotes?.studentEvals]);

  const agendaList = Array.isArray(teacherNotes?.agenda) ? teacherNotes.agenda : [];
  const agendaDoneCount = agendaList.filter((a) => a.done).length;
  const agendaTotalMin = agendaList.reduce((acc, a) => acc + (Number(a.minutes) || 0), 0);

  const handleToggleAgenda = useCallback((id) => {
    updateTeacherNotes((prev) => ({
      ...prev,
      agenda: (prev.agenda || []).map((a) => (a.id === id ? { ...a, done: !a.done } : a))
    }));
  }, [updateTeacherNotes]);

  const handleAddAgenda = useCallback(() => {
    const text = newAgendaText.trim();
    if (!text) return;
    updateTeacherNotes((prev) => ({
      ...prev,
      agenda: [
        ...(prev.agenda || []),
        { id: `ag_${Date.now()}`, text, minutes: Math.max(1, Math.min(120, Number(newAgendaMin) || 10)), done: false }
      ]
    }));
    setNewAgendaText('');
  }, [newAgendaMin, newAgendaText, updateTeacherNotes]);

  const handleDeleteAgenda = useCallback((id) => {
    updateTeacherNotes((prev) => ({
      ...prev,
      agenda: (prev.agenda || []).filter((a) => a.id !== id)
    }));
  }, [updateTeacherNotes]);

  const handleLoadPresetAgenda = useCallback((presetKey) => {
    const preset = DEFAULT_LESSON_AGENDA_PRESETS[presetKey] || DEFAULT_LESSON_AGENDA_PRESETS.song_ngu;
    updateTeacherNotes((prev) => ({
      ...prev,
      agenda: preset.map((item, idx) => ({ ...item, id: `ag_${Date.now()}_${idx}` }))
    }));
  }, [updateTeacherNotes]);

  const handleInsertTimestamp = useCallback(() => {
    const stamp = `\n⏱️ [${formatZoomDuration(elapsedMs)}] `;
    updateTeacherNotes((prev) => ({
      ...prev,
      privateNotes: `${prev.privateNotes || ''}${stamp}`
    }));
  }, [elapsedMs, updateTeacherNotes]);

  const handleInsertTemplate = useCallback((tplText) => {
    updateTeacherNotes((prev) => ({
      ...prev,
      privateNotes: `${prev.privateNotes || ''}${tplText}`
    }));
  }, [updateTeacherNotes]);

  const handleUpdateStudentEval = useCallback((studentObj, patch) => {
    updateTeacherNotes((prev) => {
      const cur = prev.studentEvals?.[studentObj.id] || studentObj;
      return {
        ...prev,
        studentEvals: {
          ...(prev.studentEvals || {}),
          [studentObj.id]: { ...cur, ...patch }
        }
      };
    });
  }, [updateTeacherNotes]);

  const handleToggleStudentTag = useCallback((studentObj, tagId) => {
    const tags = Array.isArray(studentObj.tags) ? studentObj.tags : [];
    const nextTags = tags.includes(tagId) ? tags.filter((t) => t !== tagId) : [...tags, tagId];
    handleUpdateStudentEval(studentObj, { tags: nextTags });
  }, [handleUpdateStudentEval]);

  const handleAddManualStudent = useCallback(() => {
    const name = manualStudentName.trim();
    if (!name) return;
    const id = `manual_${Date.now()}`;
    handleUpdateStudentEval(
      { id, name, avatar: '🎓', attendance: 'Có mặt', stars: 5, tags: [], remark: '' },
      {}
    );
    setManualStudentName('');
  }, [handleUpdateStudentEval, manualStudentName]);

  const handleAutoBuildSummary = useCallback(() => {
    const completed = agendaList.filter((a) => a.done).map((a) => `✅ ${a.text}`);
    const upcoming = agendaList.filter((a) => !a.done).map((a) => `📌 ${a.text}`);
    const built = [
      `📘 TÓM TẮT BUỔI HỌC: ${roomInfo?.title || teacherNotes?.title || 'Lớp Zoom Song Ngữ'}`,
      completed.length ? `\n🎯 Nội dung đã hoàn thành:\n${completed.join('\n')}` : '',
      upcoming.length ? `\n📝 Bài tập về nhà & phần ôn tiếp:\n${upcoming.join('\n')}` : '',
      '\n⭐ Dặn dò: Các bé nhớ mở Sổ Tay Lỗi Sai ôn lại 5 phút và luyện đọc to chuẩn giọng nhé!'
    ].filter(Boolean).join('\n');
    updateTeacherNotes((prev) => ({ ...prev, homeworkSummary: built }));
  }, [agendaList, roomInfo?.title, teacherNotes?.title, updateTeacherNotes]);

  const handleExportMd = useCallback((noteObj = teacherNotes) => {
    const md = exportTeacherNoteToMarkdown(noteObj, roomInfo || {});
    const code = (noteObj?.roomCode || roomInfo?.roomCode || 'ZOOM').replace(/[^A-Z0-9_-]/gi, '');
    triggerMarkdownDownload(`ghi-chu-giao-vien-${code}.md`, md);
    addToast?.('📄 Đã tải Biên Bản Ghi Chú Giáo Viên (.md)!', 'success');
  }, [addToast, roomInfo, teacherNotes]);

  const handleCopyMd = useCallback(async () => {
    try {
      const md = exportTeacherNoteToMarkdown(teacherNotes, roomInfo || {});
      await navigator.clipboard.writeText(md);
      addToast?.('📋 Đã sao chép toàn bộ Ghi Chú Giáo Viên!', 'success');
    } catch {
      addToast?.('⚠️ Không thể sao chép tự động, hãy dùng nút Tải .md.', 'info');
    }
  }, [addToast, roomInfo, teacherNotes]);

  // FAIL-CLOSED PRIVACY GUARD: Students & Parents NEVER render Teacher Notes!
  if (!canHost) return null;

  return (
    <div data-zoom-teacher-notes="true" className="flex flex-col h-full min-h-0 text-slate-100">
      {/* Privacy Header + Save Bar */}
      <div className="px-3 py-2 border-b border-amber-400/25 bg-amber-500/10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <Lock className="h-3.5 w-3.5 text-amber-300 shrink-0" />
          <span className="text-[11px] font-black text-amber-200 truncate">
            Sổ Riêng Giáo Viên • Học viên không thấy
          </span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            disabled={teacherNotesSaving}
            onClick={() => saveTeacherNotesNow()}
            className="px-2 py-1 rounded-lg bg-emerald-500/25 hover:bg-emerald-500/40 border border-emerald-400/50 text-emerald-100 text-[10.5px] font-black inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
            title="Lưu ngay lên Cloud SQLite"
          >
            <Save className="h-3 w-3" />
            <span>{teacherNotesSaving ? 'Đang lưu...' : 'Lưu'}</span>
          </button>
          <button
            type="button"
            onClick={() => handleExportMd(teacherNotes)}
            className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-white/15 text-cyan-200 cursor-pointer"
            title="Tải Biên Bản Buổi Học (.md)"
          >
            <Download className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleCopyMd}
            className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-white/15 text-slate-200 cursor-pointer"
            title="Sao chép toàn bộ ghi chú"
          >
            <Copy className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="grid grid-cols-5 gap-1 p-1.5 border-b border-white/10 bg-slate-950/90 text-[10.5px] font-black">
        {[
          { id: 'notes', label: 'Ghi chú', Icon: FileText },
          { id: 'agenda', label: 'Giáo án', Icon: BookOpen },
          { id: 'evals', label: `Đánh giá`, Icon: UserCheck },
          { id: 'homework', label: 'Gửi lớp', Icon: Send },
          { id: 'history', label: 'Lịch sử', Icon: History }
        ].map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setSubTab(id);
              if (id === 'history') refreshTeacherNotesHistory();
            }}
            className={`py-1.5 px-1 rounded-xl border flex flex-col items-center justify-center gap-0.5 cursor-pointer transition ${
              subTab === id
                ? 'bg-amber-400/20 border-amber-300/65 text-amber-100'
                : 'bg-slate-900/70 border-white/10 text-slate-400 hover:text-white'
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            <span className="truncate max-w-full">{label}</span>
          </button>
        ))}
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {/* 1. PRIVATE NOTES */}
        {subTab === 'notes' && (
          <div className="space-y-2.5 flex flex-col h-full">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleInsertTimestamp}
                className="px-2 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/45 text-cyan-100 text-[10.5px] font-black inline-flex items-center gap-1 cursor-pointer"
              >
                <Clock className="h-3 w-3" />
                <span>+Mốc [{formatZoomDuration(elapsedMs)}]</span>
              </button>
              {TEACHER_QUICK_NOTE_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.label}
                  type="button"
                  onClick={() => handleInsertTemplate(tpl.text)}
                  className="px-2 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-white/10 text-slate-200 text-[10px] font-bold cursor-pointer"
                >
                  {tpl.label}
                </button>
              ))}
            </div>

            <textarea
              data-zoom-teacher-private-notes-input="true"
              value={teacherNotes?.privateNotes || ''}
              onChange={(e) => updateTeacherNotes({ privateNotes: e.target.value })}
              rows={11}
              placeholder="Ghi chú riêng của Giáo viên: lỗi phát âm học viên hay sai, ngữ pháp cần nhắc lại, lưu ý cho buổi sau... (Tự động lưu Cloud mỗi 1.8 giây)"
              className="w-full flex-1 min-h-[210px] p-3 rounded-2xl bg-slate-950 border border-amber-400/30 text-xs text-slate-100 leading-relaxed focus:outline-none focus:border-amber-300 resize-none"
            />

            {teacherNotes?.updatedAt && (
              <div className="text-[10px] text-slate-400 font-semibold text-right">
                Tự lưu lúc: {new Date(teacherNotes.updatedAt).toLocaleTimeString('vi-VN')}
              </div>
            )}
          </div>
        )}

        {/* 2. LESSON AGENDA & PROGRESS CHECKLIST */}
        {subTab === 'agenda' && (
          <div className="space-y-3">
            <div className="p-2.5 rounded-2xl bg-slate-950 border border-white/10 space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-black">
                <span className="text-cyan-200">Tiến độ giáo án</span>
                <span className="text-emerald-300">
                  {agendaDoneCount}/{agendaList.length} mục • {agendaTotalMin} phút
                </span>
              </div>
              <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-400 to-cyan-400 transition-all"
                  style={{ width: `${agendaList.length ? Math.round((agendaDoneCount / agendaList.length) * 100) : 0}%` }}
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-1">
              {[
                { key: 'song_ngu', label: '🌏 Mẫu Song Ngữ' },
                { key: 'english', label: '🇬🇧 Mẫu Tiếng Anh' },
                { key: 'chinese', label: '🏮 Mẫu HSK' },
                { key: 'homework_review', label: '📝 Mẫu Chữa Bài' }
              ].map((p) => (
                <button
                  key={p.key}
                  type="button"
                  onClick={() => handleLoadPresetAgenda(p.key)}
                  className="px-2 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-white/10 text-[10px] font-bold text-slate-300 cursor-pointer"
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="space-y-1.5">
              {agendaList.map((item) => (
                <div
                  key={item.id}
                  className={`p-2.5 rounded-xl border flex items-start gap-2 transition ${
                    item.done
                      ? 'bg-emerald-500/10 border-emerald-400/35 text-emerald-100'
                      : 'bg-slate-950 border-white/10 text-slate-200'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleToggleAgenda(item.id)}
                    className="mt-0.5 text-emerald-300 cursor-pointer shrink-0"
                  >
                    {item.done ? <CheckSquare className="h-4 w-4" /> : <Square className="h-4 w-4 text-slate-400" />}
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className={`text-xs font-bold leading-snug ${item.done ? 'line-through opacity-75' : ''}`}>
                      {item.text}
                    </div>
                    <div className="text-[10px] text-slate-400 font-semibold mt-0.5">
                      ⏱️ Dự kiến {item.minutes || 10} phút
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteAgenda(item.id)}
                    className="text-slate-500 hover:text-rose-400 p-1 cursor-pointer shrink-0"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="p-2.5 rounded-2xl bg-slate-950 border border-white/10 space-y-2">
              <input
                type="text"
                value={newAgendaText}
                onChange={(e) => setNewAgendaText(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') handleAddAgenda(); }}
                placeholder="Thêm mục giảng dạy mới..."
                className="w-full px-2.5 py-1.5 rounded-xl bg-slate-900 border border-white/15 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
              <div className="flex items-center justify-between gap-2">
                <label className="text-[11px] font-bold text-slate-400 inline-flex items-center gap-1.5">
                  <span>Phút:</span>
                  <input
                    type="number"
                    min={1}
                    max={120}
                    value={newAgendaMin}
                    onChange={(e) => setNewAgendaMin(e.target.value)}
                    className="w-16 px-2 py-1 rounded-lg bg-slate-900 border border-white/15 text-xs text-white font-mono-code"
                  />
                </label>
                <button
                  type="button"
                  onClick={handleAddAgenda}
                  className="px-3 py-1.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-[11px] font-black inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Thêm mục</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 3. PER-STUDENT LIVE ATTENDANCE & EVALUATION */}
        {subTab === 'evals' && (
          <div className="space-y-3">
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={manualStudentName}
                onChange={(e) => setManualStudentName(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') handleAddManualStudent(); }}
                placeholder="Thêm tên học viên để đánh giá..."
                className="flex-1 px-2.5 py-1.5 rounded-xl bg-slate-950 border border-white/15 text-xs text-white focus:outline-none focus:border-amber-400"
              />
              <button
                type="button"
                onClick={handleAddManualStudent}
                className="px-2.5 py-1.5 rounded-xl bg-amber-400 text-slate-950 text-xs font-black cursor-pointer shrink-0"
              >
                + Thêm
              </button>
            </div>

            {studentEntries.length === 0 ? (
              <div className="p-4 rounded-2xl bg-slate-950 border border-white/10 text-center text-xs text-slate-400">
                Chưa có học viên nào vào lớp. Khi học viên tham gia phòng Zoom, thẻ chấm điểm & nhận xét riêng sẽ tự động hiện tại đây!
              </div>
            ) : (
              studentEntries.map((stu) => (
                <div key={stu.id} className="p-3 rounded-2xl bg-slate-950 border border-white/12 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-lg shrink-0">{stu.avatar || '🎓'}</span>
                      <span className="text-xs font-black text-white truncate">{stu.name}</span>
                    </div>
                    <select
                      value={stu.attendance || 'Có mặt'}
                      onChange={(e) => handleUpdateStudentEval(stu, { attendance: e.target.value })}
                      className="px-2 py-1 rounded-lg bg-slate-900 border border-white/15 text-[10.5px] font-bold text-emerald-200"
                    >
                      <option value="Có mặt">✅ Có mặt</option>
                      <option value="Tích cực">🌟 Rất tích cực</option>
                      <option value="Đi trễ">⏰ Vào trễ</option>
                      <option value="Cần kèm thêm">🎯 Cần kèm riêng</option>
                    </select>
                  </div>

                  {/* Star rating */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10.5px] font-bold text-slate-400">Đánh giá buổi học:</span>
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => handleUpdateStudentEval(stu, { stars: n })}
                          className="p-0.5 cursor-pointer"
                        >
                          <Star
                            className={`h-4 w-4 ${
                              n <= (Number(stu.stars) || 5)
                                ? 'text-amber-300 fill-amber-300'
                                : 'text-slate-600'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Quick evaluation tags */}
                  <div className="flex flex-wrap gap-1">
                    {STUDENT_EVAL_TAGS.map((tag) => {
                      const active = Array.isArray(stu.tags) && stu.tags.includes(tag.id);
                      return (
                        <button
                          key={tag.id}
                          type="button"
                          onClick={() => handleToggleStudentTag(stu, tag.id)}
                          className={`px-2 py-0.5 rounded-lg border text-[10px] font-bold cursor-pointer transition ${
                            active
                              ? 'bg-emerald-500/25 border-emerald-400/60 text-emerald-100'
                              : 'bg-slate-900 border-white/10 text-slate-400 hover:text-white'
                          }`}
                        >
                          {tag.label}
                        </button>
                      );
                    })}
                  </div>

                  <input
                    type="text"
                    value={stu.remark || ''}
                    onChange={(e) => handleUpdateStudentEval(stu, { remark: e.target.value })}
                    placeholder="Ghi chú riêng cho học viên này (phát âm, bài cần ôn)..."
                    className="w-full px-2.5 py-1.5 rounded-xl bg-slate-900 border border-white/10 text-[11px] text-slate-100 focus:outline-none focus:border-amber-400"
                  />
                </div>
              ))
            )}
          </div>
        )}

        {/* 4. BROADCAST HOMEWORK & LESSON SUMMARY TO ALL STUDENTS */}
        {subTab === 'homework' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-black text-cyan-200">📢 Tóm tắt & Bài Tập Gửi Lớp</div>
              <button
                type="button"
                onClick={handleAutoBuildSummary}
                className="px-2.5 py-1 rounded-lg bg-indigo-500/25 hover:bg-indigo-500/40 border border-indigo-400/45 text-indigo-100 text-[10.5px] font-black cursor-pointer"
              >
                ✨ Tổng hợp từ Giáo án
              </button>
            </div>
            <textarea
              value={teacherNotes?.homeworkSummary || ''}
              onChange={(e) => updateTeacherNotes({ homeworkSummary: e.target.value })}
              rows={8}
              placeholder="Nhập kiến thức trọng tâm & Bài tập về nhà để phát trực tiếp tới màn hình toàn bộ học viên..."
              className="w-full p-3 rounded-2xl bg-slate-950 border border-cyan-400/30 text-xs text-slate-100 leading-relaxed focus:outline-none focus:border-cyan-300"
            />
            <button
              type="button"
              onClick={() => broadcastHomeworkSummary(teacherNotes?.homeworkSummary || '')}
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 hover:brightness-105 text-slate-950 font-black text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-lg"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Phát Tóm Tắt &amp; BTVN Cho Cả Lớp Ngay</span>
            </button>
            {zoomState.sharedSummary && (
              <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-400/30 text-[11px] text-emerald-100">
                ✅ Cả lớp hiện đang thấy bản tóm tắt mới nhất trong mục <strong>Tóm Tắt Lớp</strong>.
              </div>
            )}
          </div>
        )}

        {/* 5. PAST TEACHING NOTES HISTORY */}
        {subTab === 'history' && (
          <div className="space-y-2">
            {teacherNotesHistory.length === 0 ? (
              <div className="p-4 rounded-2xl bg-slate-950 border border-white/10 text-center text-xs text-slate-400">
                Chưa có lịch sử ghi chú buổi dạy trước.
              </div>
            ) : (
              teacherNotesHistory.map((item) => (
                <div key={item.id || item.roomCode} className="p-3 rounded-2xl bg-slate-950 border border-white/12 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black text-white truncate">{item.title || item.roomCode}</span>
                    <button
                      type="button"
                      onClick={() => handleExportMd(item)}
                      className="px-2 py-0.5 rounded-lg bg-cyan-500/20 text-cyan-200 text-[10px] font-black cursor-pointer shrink-0"
                    >
                      ⬇ .md
                    </button>
                  </div>
                  <div className="text-[10px] font-mono-code text-slate-400">
                    {item.roomCode} • {item.updatedAt ? new Date(item.updatedAt).toLocaleString('vi-VN') : ''}
                  </div>
                  {item.privateNotes && (
                    <p className="text-[11px] text-slate-300 line-clamp-2 whitespace-pre-line">
                      {item.privateNotes}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
});

export default ZoomTeacherNotesPanel;
