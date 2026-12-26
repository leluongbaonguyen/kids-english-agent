import React, { useState, useEffect, useMemo, useRef, useDeferredValue } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  BookOpen,
  Search,
  Volume2,
  Pin,
  CheckCircle2,
  Trash2,
  Save,
  Sparkles,
  Brain,
  AlertTriangle,
  Play,
  StickyNote,
  Copy,
  Check,
  Clock,
  Bot,
  FileText,
  History,
  Mic,
  Square,
  Download,
  TrendingUp,
  Target,
  Activity,
  Wrench
} from 'lucide-react';
import {
  getMistakeNotebook,
  subscribeMistakeNotebook,
  computeNotebookAnalytics,
  updateMistakeNote,
  toggleMistakePin,
  markMistakeMastered,
  deleteMistakeEntry,
  recordPronunciationMistake,
  updatePronunciationNote,
  togglePronunciationPin,
  markPronunciationMastered,
  deletePronunciationEntry,
  updateCrashNote,
  clearCrashLogs,
  recordMistakeReviewPass,
  buildPlayableExercisesFromMistakes,
  formatNotebookStudySheetText,
  formatPronunciationStudySheetText,
  formatUnifiedStudySheetText,
  MISTAKE_SOURCE_META,
  PRONUNCIATION_ERROR_META,
  QUICK_NOTE_TAGS
} from '../services/mistakeNotebookService.js';
import { buildWrongBookBatch } from '../services/superArenaEngine.js';
import { speakEnglishInstant, speakChineseWord } from '../services/nativeSpeechEngine.js';
import { startUniversalSpeechCapture } from '../services/speechCaptureEngine.js';
import { openAiCopilot } from '../services/aiCoachHub.js';
import { playClickSound, playMatchSound } from '../utils/gameAudio.js';
import { SpeechPronunciationReportCard } from './SpeechAssessmentStudio.jsx';
import SuperExerciseRunner from './SuperExerciseRunner.jsx';

const FILTER_OPTIONS = [
  { id: 'active', label: 'Chưa thuộc' },
  { id: 'all', label: 'Tất cả' },
  { id: 'repeated', label: 'Sai lặp ≥2' },
  { id: 'srs_due', label: 'Đến hạn SRS' },
  { id: 'pinned', label: 'Đã ghim' },
  { id: 'noted', label: 'Có ghi chú' },
  { id: 'en', label: 'Anh' },
  { id: 'zh', label: 'Trung' },
  { id: 'mastered', label: 'Đã thuộc' }
];

const PRON_FILTER_OPTIONS = [
  { id: 'active', label: 'Cần sửa' },
  { id: 'all', label: 'Tất cả' },
  { id: 'improving', label: 'Đang tiến bộ' },
  { id: 'critical', label: 'Lỗi nặng (<58)' },
  { id: 'en', label: 'Tiếng Anh' },
  { id: 'zh', label: 'Tiếng Trung' },
  { id: 'pinned', label: 'Đã ghim' },
  { id: 'mastered', label: 'Đã chuẩn' }
];

function formatShortDate(iso) {
  if (!iso) return '';
  try {
    const d = new Date(iso);
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')} • ${d.getDate()}/${d.getMonth() + 1}`;
  } catch {
    return '';
  }
}

function downloadTextFile(filename, content) {
  try {
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  } catch {
    return false;
  }
}

function getScoreColorCls(score = 0) {
  const n = Number(score) || 0;
  if (n >= 85) return 'text-emerald-300 border-emerald-400/50 bg-emerald-500/20';
  if (n >= 70) return 'text-cyan-300 border-cyan-400/50 bg-cyan-500/20';
  if (n >= 55) return 'text-amber-300 border-amber-400/50 bg-amber-500/20';
  return 'text-rose-300 border-rose-400/50 bg-rose-500/20';
}

export default function MistakeNotebookProModal({
  isOpen = false,
  onClose,
  initialTab = 'questions', // 'overview' | 'questions' | 'pronunciation' | 'crashes'
  initialSource = 'all',
  portalTarget = null,
  onPracticeMistakes = null
}) {
  const [notebook, setNotebook] = useState(() => getMistakeNotebook());
  const [tab, setTab] = useState(initialTab);
  const [filter, setFilter] = useState('active');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sourceFilter, setSourceFilter] = useState(initialSource);
  const [pronFilter, setPronFilter] = useState('active');
  const [pronErrFilter, setPronErrFilter] = useState('all');
  const [search, setSearch] = useState('');
  const deferredSearch = useDeferredValue(search);
  const [questionPage, setQuestionPage] = useState(1);
  const [pronPage, setPronPage] = useState(1);
  const [crashPage, setCrashPage] = useState(1);
  const [editingId, setEditingId] = useState(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [tagDraft, setTagDraft] = useState([]);
  const [expandedHistoryId, setExpandedHistoryId] = useState(null);
  const [copiedSheet, setCopiedSheet] = useState(false);
  const [savedToast, setSavedToast] = useState('');
  const [inlineDrill, setInlineDrill] = useState(null); // { title, exercises }

  // Live Pronunciation Clinic Mic State
  const [recordingId, setRecordingId] = useState(null);
  const [recPhase, setRecPhase] = useState('idle');
  const [recInterim, setRecInterim] = useState('');
  const [recResultsMap, setRecResultsMap] = useState({});
  const [customPhrase, setCustomPhrase] = useState('');
  const [customLang, setCustomLang] = useState('en');
  const micHandleRef = useRef(null);

  const stopActiveMic = (cancel = false) => {
    const h = micHandleRef.current;
    micHandleRef.current = null;
    if (h) {
      try {
        if (cancel) h.cancel?.();
        else h.stop?.();
      } catch {}
    }
    if (cancel) {
      setRecordingId(null);
      setRecPhase('idle');
      setRecInterim('');
    }
  };

  useEffect(() => {
    if (isOpen) {
      setNotebook(getMistakeNotebook());
      setTab(initialTab || 'questions');
      if (initialSource) setSourceFilter(initialSource);
    } else {
      stopActiveMic(true);
    }
    return () => stopActiveMic(true);
  }, [isOpen, initialTab, initialSource]);

  useEffect(() => subscribeMistakeNotebook(setNotebook), []);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape' && !inlineDrill) onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, inlineDrill, onClose]);

  const analytics = useMemo(() => computeNotebookAnalytics(notebook), [notebook]);

  const mistakeSearchIndex = useMemo(() => {
    const map = new Map();
    const list = notebook.mistakes || [];
    for (let i = 0; i < list.length; i += 1) {
      const m = list[i];
      const optTexts = (m.questionSnapshot?.options || []).map((o) => o.label).join(' ');
      map.set(
        m.id,
        `${m.term} ${m.meaning} ${m.phonetic} ${m.prompt} ${m.subPrompt || ''} ${m.sentence || ''} ${optTexts} ${m.chosenAnswer || ''} ${m.correctAnswer || ''} ${m.userNote} ${(m.tags || []).join(' ')} ${m.diagnosis?.categoryLabel || ''} ${m.sourceLabel || ''}`.toLowerCase()
      );
    }
    return map;
  }, [notebook.mistakes]);

  const pronSearchIndex = useMemo(() => {
    const map = new Map();
    const list = notebook.pronunciationMistakes || [];
    for (let i = 0; i < list.length; i += 1) {
      const p = list[i];
      map.set(
        p.id,
        `${p.expectedText} ${p.lastTranscript} ${p.moduleLabel} ${p.diagnosis?.primaryErrorLabel || ''} ${p.userNote || ''} ${(p.tags || []).join(' ')}`.toLowerCase()
      );
    }
    return map;
  }, [notebook.pronunciationMistakes]);

  const filteredMistakes = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    const nowMs = Date.now();
    return (notebook.mistakes || [])
      .filter((m) => {
        if (sourceFilter !== 'all' && (m.source || 'super_arena') !== sourceFilter) return false;
        if (categoryFilter !== 'all' && (m.diagnosis?.categoryId || 'semantic_confusion') !== categoryFilter) return false;
        if (filter === 'active' && m.status === 'mastered') return false;
        if (filter === 'mastered' && m.status !== 'mastered') return false;
        if (filter === 'repeated' && ((m.mistakeCount || 1) < 2 || m.status === 'mastered')) return false;
        if (filter === 'srs_due') {
          if (m.status === 'mastered') return false;
          if (m.nextReviewAt) {
            const t = Date.parse(m.nextReviewAt);
            if (!Number.isNaN(t) && t > nowMs) return false;
          }
        }
        if (filter === 'pinned' && !m.pinned) return false;
        if (filter === 'noted' && !String(m.userNote || '').trim()) return false;
        if (filter === 'en' && m.lang === 'zh') return false;
        if (filter === 'zh' && m.lang !== 'zh') return false;
        if (!q) return true;
        return (mistakeSearchIndex.get(m.id) || '').includes(q);
      })
      .sort((a, b) => {
        if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
        if ((a.status === 'mastered') !== (b.status === 'mastered')) return a.status === 'mastered' ? 1 : -1;
        return (b.mistakeCount || 1) - (a.mistakeCount || 1) || String(b.lastAt || '').localeCompare(String(a.lastAt || ''));
      });
  }, [notebook.mistakes, mistakeSearchIndex, filter, categoryFilter, sourceFilter, deferredSearch]);

  const filteredPronunciation = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    return (notebook.pronunciationMistakes || [])
      .filter((p) => {
        if (pronErrFilter !== 'all' && p.diagnosis?.primaryErrorId !== pronErrFilter) return false;
        if (pronFilter === 'active' && p.status === 'mastered') return false;
        if (pronFilter === 'mastered' && p.status !== 'mastered') return false;
        if (pronFilter === 'improving' && p.status !== 'improving') return false;
        if (pronFilter === 'critical' && (Number(p.latestScore) || 0) >= 58) return false;
        if (pronFilter === 'pinned' && !p.pinned) return false;
        if (pronFilter === 'en' && p.lang === 'zh') return false;
        if (pronFilter === 'zh' && p.lang !== 'zh') return false;
        if (!q) return true;
        return (pronSearchIndex.get(p.id) || '').includes(q);
      })
      .sort((a, b) => {
        if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
        if ((a.status === 'mastered') !== (b.status === 'mastered')) return a.status === 'mastered' ? 1 : -1;
        return (Number(a.latestScore) || 0) - (Number(b.latestScore) || 0);
      });
  }, [notebook.pronunciationMistakes, pronSearchIndex, pronFilter, pronErrFilter, deferredSearch]);

  useEffect(() => { setQuestionPage(1); }, [filter, categoryFilter, sourceFilter, deferredSearch]);
  useEffect(() => { setPronPage(1); }, [pronFilter, pronErrFilter, deferredSearch]);

  const QUESTION_PAGE_SIZE = 10;
  const PRON_PAGE_SIZE = 10;
  const CRASH_PAGE_SIZE = 16;

  const qTotalPages = Math.max(1, Math.ceil(filteredMistakes.length / QUESTION_PAGE_SIZE));
  const safeQPage = Math.min(questionPage, qTotalPages);
  const pagedMistakes = filteredMistakes.slice((safeQPage - 1) * QUESTION_PAGE_SIZE, safeQPage * QUESTION_PAGE_SIZE);

  const pTotalPages = Math.max(1, Math.ceil(filteredPronunciation.length / PRON_PAGE_SIZE));
  const safePPage = Math.min(pronPage, pTotalPages);
  const pagedPronunciation = filteredPronunciation.slice((safePPage - 1) * PRON_PAGE_SIZE, safePPage * PRON_PAGE_SIZE);

  const crashLogsAll = notebook.crashLogs || [];
  const cTotalPages = Math.max(1, Math.ceil(crashLogsAll.length / CRASH_PAGE_SIZE));
  const safeCPage = Math.min(crashPage, cTotalPages);
  const pagedCrashes = crashLogsAll.slice((safeCPage - 1) * CRASH_PAGE_SIZE, safeCPage * CRASH_PAGE_SIZE);

  if (!isOpen) return null;

  const flashMsg = (msg) => {
    setSavedToast(msg);
    setTimeout(() => setSavedToast(''), 2800);
  };

  const speakItem = (text, lang = 'en', slow = false) => {
    playClickSound();
    const txt = String(text || '').trim();
    if (!txt) return;
    if (lang === 'zh' || /[\u4e00-\u9fff]/.test(txt)) {
      speakChineseWord(txt, '', { rate: slow ? 0.68 : 1.0 });
    } else {
      speakEnglishInstant(txt, { slow });
    }
  };

  const speakMinimalPair = (pairStr = '', lang = 'en') => {
    const clean = String(pairStr || '').replace(/→/g, '/').split('/')[0]?.trim();
    if (clean) speakItem(clean, lang, true);
  };

  const openNoteEditor = (item) => {
    playClickSound();
    setEditingId(item.id);
    setNoteDraft(item.userNote || '');
    setTagDraft(Array.isArray(item.tags) ? item.tags : []);
  };

  const handleSaveNote = (id, kind = 'question') => {
    playMatchSound();
    if (kind === 'crash') updateCrashNote(id, noteDraft);
    else if (kind === 'pronunciation') updatePronunciationNote(id, noteDraft, tagDraft);
    else updateMistakeNote(id, noteDraft, tagDraft);
    setEditingId(null);
    flashMsg('Đã lưu ghi chú cá nhân & đồng bộ đám mây.');
  };

  const handleCopyStudySheet = () => {
    const md =
      tab === 'pronunciation'
        ? formatPronunciationStudySheetText(filteredPronunciation.length > 0 ? filteredPronunciation : (notebook.pronunciationMistakes || []))
        : tab === 'overview'
        ? formatUnifiedStudySheetText(notebook)
        : formatNotebookStudySheetText(filteredMistakes.length > 0 ? filteredMistakes : (notebook.mistakes || []));
    try {
      navigator.clipboard?.writeText(md);
    } catch {}
    setCopiedSheet(true);
    flashMsg('Đã sao chép Phiếu Chữa Lỗi chi tiết (Markdown).');
    setTimeout(() => setCopiedSheet(false), 2400);
  };

  const handleDownloadStudySheet = () => {
    const md = formatUnifiedStudySheetText(notebook);
    const ok = downloadTextFile(`phieu-chua-loi-${new Date().toISOString().slice(0, 10)}.md`, md);
    flashMsg(ok ? 'Đã tải file Phiếu Chữa Lỗi Tổng Hợp (.md).' : 'Không thể tải file trên trình duyệt này.');
  };

  const handleAskAiDeepDive = (item) => {
    playClickSound();
    const snap = item.questionSnapshot || {};
    const opts = (snap.options || []).map((o) => `${o.letter}. ${o.label}`).join(' | ');
    const prompt = `Giải thích siêu chi tiết câu hỏi tôi vừa làm sai:\n- Đề bài: ${snap.prompt || item.prompt || item.term}\n${opts ? `- Các phương án: ${opts}\n` : ''}- Tôi đã chọn: ${item.chosenAnswer}\n- Đáp án đúng: ${item.correctAnswer}\nHãy phân tích vì sao sai, quy tắc ngữ pháp/từ vựng và cho 2 ví dụ tương tự để tôi nhớ mãi!`;
    onClose?.();
    openAiCopilot({ mode: 'tutor', prefillPrompt: prompt });
  };

  const handleAskAiPronunciation = (p) => {
    playClickSound();
    const d = p.diagnosis || {};
    const prompt = `Hãy làm huấn luyện viên phát âm siêu chi tiết giúp tôi sửa lỗi này:\n- Ngôn ngữ: ${p.lang === 'zh' ? 'Tiếng Trung (Pinyin)' : 'Tiếng Anh (IPA)'}\n- Câu/từ mẫu chuẩn: ${p.expectedText}\n- Máy nghe tôi đọc thành: "${p.lastTranscript || '(không rõ)'}" (${p.latestScore}/100)\n- Lỗi phát hiện: ${d.primaryErrorLabel || 'Chưa chuẩn'}\nHãy chỉ rõ khẩu hình môi/lưỡi, lỗi âm nào, mẹo nhớ và cho 3 cặp từ luyện tai!`;
    onClose?.();
    openAiCopilot({ mode: 'tutor', prefillPrompt: prompt });
  };

  const startLivePronunciationRetry = async (entryId, expectedText, lang = 'en') => {
    const cleanText = String(expectedText || '').trim();
    if (!cleanText) {
      flashMsg('Nhập từ hoặc câu cần kiểm tra phát âm trước nhé.');
      return;
    }
    if (recordingId === entryId) {
      stopActiveMic(false);
      return;
    }
    stopActiveMic(true);
    playClickSound();
    setRecordingId(entryId);
    setRecPhase('preparing');
    setRecInterim('');
    const targetLang = lang === 'zh' || /[\u4e00-\u9fff]/.test(cleanText) ? 'zh-CN' : 'en-US';
    const shortLang = targetLang.startsWith('zh') ? 'zh' : 'en';

    try {
      const handle = await startUniversalSpeechCapture({
        lang: targetLang,
        expectedText: cleanText,
        moduleId: 'pronunciation_clinic',
        recordHistory: true,
        onPhase: (ph) => setRecPhase(ph),
        onInterim: (txt) => setRecInterim(txt || ''),
        onError: (msg) => {
          setRecordingId(null);
          setRecPhase('idle');
          micHandleRef.current = null;
          flashMsg(String(msg || 'Không thể mở micro. Hãy kiểm tra quyền micro!'));
        },
        onFinish: (res) => {
          micHandleRef.current = null;
          setRecordingId(null);
          setRecPhase('idle');
          setRecInterim('');
          if (!res) return;
          setRecResultsMap((prev) => ({ ...prev, [entryId]: res }));
          if (!res.noSpeechDetected && res.transcript) {
            recordPronunciationMistake({
              expectedText: cleanText,
              transcript: res.transcript,
              lang: shortLang,
              score: res.score,
              grade: res.grade,
              rubric: res.rubric,
              charBreakdown: res.charBreakdown,
              weakUnits: res.weakUnits,
              acousticMetrics: res.acousticMetrics,
              coachingTips: res.coachingTips,
              moduleId: 'pronunciation_clinic',
              engine: res.engine
            });
            if (Number(res.score) >= 85) {
              playMatchSound();
              flashMsg(`Tuyệt vời! Bạn đạt ${res.score}/100 — hệ thống đã cập nhật tiến độ chữa lỗi!`);
            } else {
              flashMsg(`Điểm mới: ${res.score}/100 — xem hướng dẫn khẩu hình bên dưới và thử lại!`);
            }
          } else {
            flashMsg('Chưa nghe rõ giọng nói. Hãy đọc gần micro và to rõ hơn nhé!');
          }
        }
      });
      micHandleRef.current = handle;
    } catch (err) {
      setRecordingId(null);
      setRecPhase('idle');
      flashMsg(err?.message || 'Lỗi khởi động micro.');
    }
  };

  const applyCurePlanStep = (step) => {
    playClickSound();
    if (step.targetTab === 'pronunciation') {
      setTab('pronunciation');
      if (step.targetPronFilter && PRONUNCIATION_ERROR_META[step.targetPronFilter]) {
        setPronFilter('active');
        setPronErrFilter(step.targetPronFilter);
      } else {
        setPronFilter('active');
        setPronErrFilter('all');
      }
      return;
    }
    setTab('questions');
    if (step.targetFilter?.startsWith('cat:')) {
      setFilter('active');
      setCategoryFilter(step.targetFilter.slice(4));
    } else if (step.targetFilter) {
      setCategoryFilter('all');
      setFilter(step.targetFilter);
    }
  };

  const startPracticeItems = (items = []) => {
    const source = items.length > 0 ? items : filteredMistakes.filter((m) => m.status !== 'mastered').slice(0, 10);
    if (!source.length) {
      flashMsg('Không có câu lỗi nào cần ôn!');
      return;
    }
    const directPlayable = buildPlayableExercisesFromMistakes(source);
    const fallbackPool = source.filter((m) => !directPlayable.some((d) => d._wrongBookKey === m.id));
    const generatedFallback = fallbackPool.length
      ? buildWrongBookBatch(
          fallbackPool.map((m) => ({
            uid: m.uid,
            mode: m.mode,
            lang: m.lang,
            term: m.term,
            phonetic: m.phonetic,
            meaning: m.meaning,
            sentence: m.sentence,
            sentenceVi: m.sentenceVi,
            count: m.mistakeCount || 1
          })),
          Math.min(10, fallbackPool.length),
          Date.now()
        )
      : [];
    const batch = [...directPlayable, ...generatedFallback].slice(0, 12);
    if (!batch.length) {
      flashMsg('Chưa tạo được bộ câu ôn từ mục này.');
      return;
    }
    playClickSound();
    if (typeof onPracticeMistakes === 'function') {
      onPracticeMistakes(batch);
      onClose?.();
      return;
    }
    setInlineDrill({
      title: `Ôn Luyện ${batch.length} Câu Sai Chi Tiết Toàn Hệ Thống`,
      exercises: batch
    });
  };

  const modalContent = (
    <div
      data-mistake-notebook-modal="true"
      className="fixed inset-0 z-[99990] bg-[#060814]/95 flex items-center justify-center p-2 sm:p-4 overflow-hidden"
      onClick={(e) => {
        if (e.target === e.currentTarget && !inlineDrill) onClose?.();
      }}
    >
      <div className="w-full max-w-6xl max-h-[94dvh] rounded-2xl sm:rounded-3xl border-2 border-cyan-400/45 bg-[#0c1028] text-white flex flex-col overflow-hidden">
        {/* Top Studio Header */}
        <div className="px-3 sm:px-5 py-2.5 sm:py-3 border-b border-white/10 bg-gradient-to-r from-[#181446] via-[#13193e] to-[#201342] flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
            <span className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-gradient-to-br from-rose-500 via-fuchsia-500 to-cyan-400 flex items-center justify-center shrink-0 shadow-lg">
              <Wrench className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <h3 className="text-xs sm:text-lg font-black text-white truncate leading-tight">
                  Trung Tâm Phân Tích &amp; Chữa Lỗi Toàn Hệ Thống
                </h3>
                <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-400/45 text-[10px] font-black text-cyan-200">
                  Đáp Án 6 Tầng • Khẩu Hình &amp; Phát Âm AI
                </span>
              </div>
              <p className="hidden sm:block text-xs text-slate-300 truncate">
                Gom toàn bộ lỗi sai đáp án, lỗi phát âm Anh–Trung và phản xạ Dino • Tự động chữa lành khi đạt chuẩn
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {(analytics.totalMistakes > 0 || analytics.pronunciationTotal > 0) && !inlineDrill && (
              <>
                <button
                  type="button"
                  onClick={handleCopyStudySheet}
                  className="min-h-[36px] px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-cyan-200 font-black text-[11px] hidden sm:flex items-center gap-1 cursor-pointer whitespace-nowrap"
                  title="Sao chép phiếu chữa lỗi đầy đủ"
                >
                  {copiedSheet ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedSheet ? 'Đã Copy' : 'Copy Phiếu'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadStudySheet}
                  className="min-h-[36px] px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-amber-200 font-black text-[11px] hidden md:flex items-center gap-1 cursor-pointer whitespace-nowrap"
                  title="Tải file Markdown phiếu chữa lỗi tổng hợp"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Tải .md</span>
                </button>
              </>
            )}
            {analytics.activeCount > 0 && !inlineDrill && (
              <button
                type="button"
                onClick={() => startPracticeItems()}
                className="arena-tactile-btn min-h-[36px] px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 text-slate-950 font-black text-[11px] sm:text-xs flex items-center gap-1 cursor-pointer whitespace-nowrap shadow"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Chữa {Math.min(10, analytics.activeCount)} Câu</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (inlineDrill) setInlineDrill(null);
                else {
                  stopActiveMic(true);
                  onClose?.();
                }
              }}
              className="w-9 h-9 rounded-xl bg-white/10 hover:bg-rose-500/30 border border-white/15 flex items-center justify-center text-slate-200 cursor-pointer"
              aria-label="Đóng trung tâm chữa lỗi"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Inline Practice Runner Mode */}
        {inlineDrill ? (
          <div className="flex-1 overflow-y-auto p-3 sm:p-5">
            <SuperExerciseRunner
              exercises={inlineDrill.exercises}
              title={inlineDrill.title}
              subtitle="Trả lời đúng 2 lần sẽ tự động nâng cấp lên Đã Thuộc (100% SRS) trong Sổ Tay!"
              tier={2}
              onComplete={(res) => {
                if (Array.isArray(res?.wrongBookClearedKeys)) {
                  res.wrongBookClearedKeys.forEach((k) => recordMistakeReviewPass(k));
                }
              }}
              onCancel={() => setInlineDrill(null)}
            />
          </div>
        ) : (
          <>
            {/* Unified 4-Tile KPI Strip + 4 Strictly Even Tabs */}
            <div className="px-3.5 sm:px-5 pt-3 pb-2.5 border-b border-white/10 bg-[#0a0e22] space-y-2.5 shrink-0">
              <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                <div className="rounded-xl bg-[#151b3b] border border-emerald-400/35 px-3 py-2 flex items-center justify-between">
                  <div>
                    <div className="text-[10px] font-bold text-slate-400 uppercase">Sức Khỏe Học Tập</div>
                    <div className="text-[10.5px] text-emerald-200">Đã chữa {analytics.totalMasteredAll} lỗi toàn web</div>
                  </div>
                  <span className="text-lg font-black text-emerald-300 font-mono">{analytics.unifiedHealthScore}%</span>
                </div>
                <div className="rounded-xl bg-[#151b3b] border border-rose-400/35 px-3 py-2 flex items-center justify-between">
                  <div>
                    <div className="text-[10px] font-bold text-slate-400 uppercase">Sai Đáp Án Chưa Thuộc</div>
                    <div className="text-[10.5px] text-rose-200">Sai lặp ≥2: {analytics.repeatedCount} câu</div>
                  </div>
                  <span className="text-lg font-black text-rose-300 font-mono">{analytics.activeCount}</span>
                </div>
                <div className="rounded-xl bg-[#151b3b] border border-cyan-400/35 px-3 py-2 flex items-center justify-between">
                  <div>
                    <div className="text-[10px] font-bold text-slate-400 uppercase">Lỗi Phát Âm Cần Sửa</div>
                    <div className="text-[10.5px] text-cyan-200">
                      {analytics.pronunciationTotal > 0 ? `TB nói: ${analytics.pronunciationAvgScore}/100` : 'Chưa phát sinh lỗi'}
                    </div>
                  </div>
                  <span className="text-lg font-black text-cyan-300 font-mono">{analytics.pronunciationActive}</span>
                </div>
                <div className="rounded-xl bg-[#151b3b] border border-amber-400/35 px-3 py-2 flex items-center justify-between">
                  <div>
                    <div className="text-[10px] font-bold text-slate-400 uppercase">SRS Đến Hạn / Ghi Chú</div>
                    <div className="text-[10.5px] text-amber-200">Ghi chú: {analytics.notedCount} · Dino: {analytics.crashCount}</div>
                  </div>
                  <span className="text-lg font-black text-amber-300 font-mono">{analytics.srsDueCount}</span>
                </div>
              </div>

              <div data-even-grid="true" className="grid grid-cols-2 lg:grid-cols-4 gap-2">
                {[
                  { id: 'overview', label: `Tổng Quan & Phác Đồ`, icon: Activity, activeCls: 'from-violet-400 to-fuchsia-400 text-slate-950 border-fuchsia-200' },
                  { id: 'questions', label: `Sai Đáp Án (${analytics.totalMistakes})`, icon: Brain, activeCls: 'from-cyan-400 to-indigo-400 text-slate-950 border-cyan-200' },
                  { id: 'pronunciation', label: `Sai Phát Âm (${analytics.pronunciationTotal})`, icon: Mic, activeCls: 'from-emerald-400 to-teal-400 text-slate-950 border-emerald-200' },
                  { id: 'crashes', label: `Phản Xạ Dino (${analytics.crashCount})`, icon: AlertTriangle, activeCls: 'from-amber-400 to-rose-400 text-slate-950 border-amber-200' }
                ].map((t) => {
                  const Icon = t.icon;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      data-notebook-tab={t.id}
                      onClick={() => {
                        playClickSound();
                        stopActiveMic(true);
                        setTab(t.id);
                      }}
                      className={`min-h-[38px] px-2.5 py-1.5 rounded-xl font-black text-[11px] sm:text-xs border cursor-pointer flex items-center justify-center gap-1.5 transition ${
                        tab === t.id
                          ? `bg-gradient-to-r ${t.activeCls} shadow`
                          : 'bg-white/5 text-slate-300 border-white/10 hover:text-white'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{t.label}</span>
                    </button>
                  );
                })}
              </div>

              {savedToast && (
                <div className="px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/50 text-xs font-bold text-emerald-200 text-center">
                  {savedToast}
                </div>
              )}
            </div>

            {/* Body Scroll Container */}
            <div className="flex-1 overflow-y-auto p-3.5 sm:p-5 space-y-4">
              {/* ============ TAB 0: UNIFIED OVERVIEW & CURE PLAN ============ */}
              {tab === 'overview' && (
                <div data-notebook-overview-tab="true" className="space-y-4">
                  {/* Daily Cure Plan */}
                  <div className="rounded-2xl border border-fuchsia-400/35 bg-[#151839] p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-sm font-black text-white flex items-center gap-1.5">
                        <TrendingUp className="w-4 h-4 text-emerald-300" />
                        <span>Phác Đồ Chữa Lỗi Ưu Tiên Hôm Nay</span>
                      </h4>
                      <span className="text-[11px] font-bold text-cyan-200">
                        Cần chữa: {analytics.totalAllActiveIssues} mục · Sức khỏe {analytics.unifiedHealthScore}%
                      </span>
                    </div>

                    {analytics.dailyCurePlan.length === 0 ? (
                      <div className="rounded-xl bg-emerald-950/35 border border-emerald-400/40 p-4 text-xs text-emerald-100 font-bold">
                        Tuyệt vời! Bạn hiện không có lỗi đáp án hay phát âm tồn đọng nào. Hãy mở tab &ldquo;Sai Phát Âm&rdquo; để thử đọc kiểm tra thêm bất kỳ câu Anh/Trung nào!
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5">
                        {analytics.dailyCurePlan.map((step) => (
                          <div key={step.id} className="rounded-xl bg-[#0c1026] border border-white/15 p-3 flex items-start justify-between gap-3">
                            <div className="min-w-0 space-y-1">
                              <span
                                className="inline-block px-2 py-0.5 rounded-md text-[10px] font-black text-slate-950"
                                style={{ backgroundColor: step.color }}
                              >
                                {step.priority}
                              </span>
                              <div className="text-xs font-black text-white">{step.title}</div>
                              <p className="text-[11px] text-slate-300 leading-snug">{step.detail}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => applyCurePlanStep(step)}
                              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-cyan-400 hover:text-slate-950 border border-white/20 text-[11px] font-black text-cyan-200 cursor-pointer shrink-0"
                            >
                              Chữa ngay
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Side-by-Side: Answer Root Causes vs Pronunciation Root Causes */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div className="rounded-2xl border border-indigo-400/35 bg-[#131838] p-4 space-y-2.5">
                      <h4 className="text-xs font-black text-indigo-200 uppercase flex items-center gap-1.5">
                        <Brain className="w-4 h-4" />
                        <span>Nguyên Nhân Sai Đáp Án Phổ Biến</span>
                      </h4>
                      {analytics.topCategories.length === 0 ? (
                        <div className="text-xs text-slate-400 py-3">Chưa có lỗi đáp án tồn đọng.</div>
                      ) : (
                        <div className="space-y-2">
                          {analytics.topCategories.map((c) => {
                            const maxCnt = analytics.topCategories[0]?.count || 1;
                            const widthPct = Math.max(8, Math.round((c.count / maxCnt) * 100));
                            return (
                              <button
                                key={c.id}
                                type="button"
                                onClick={() => { setCategoryFilter(c.id); setFilter('active'); setTab('questions'); }}
                                className="w-full text-left p-2.5 rounded-xl bg-black/30 hover:bg-black/50 border border-white/10 space-y-1 cursor-pointer"
                              >
                                <div className="flex items-center justify-between gap-2 text-xs font-bold">
                                  <span className="text-white truncate">{c.emoji} {c.label}</span>
                                  <span className="text-rose-300 font-mono shrink-0">{c.count} lượt</span>
                                </div>
                                <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                                  <div className="h-full rounded-full bg-gradient-to-r from-rose-500 to-amber-400" style={{ width: `${widthPct}%` }} />
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    <div className="rounded-2xl border border-emerald-400/35 bg-[#101c31] p-4 space-y-2.5">
                      <h4 className="text-xs font-black text-emerald-200 uppercase flex items-center gap-1.5">
                        <Mic className="w-4 h-4" />
                        <span>Lỗi Phát Âm &amp; 5 Trục Nói Trung Bình</span>
                      </h4>
                      {analytics.pronunciationTotal > 0 && (
                        <div className="space-y-1.5 pb-2 border-b border-white/10">
                          {analytics.pronunciationAxisAverages.map((ax) => (
                            <div key={ax.key} className="space-y-0.5 text-[11px]">
                              <div className="flex items-center justify-between font-bold">
                                <span className={analytics.pronunciationWeakAxis?.key === ax.key ? 'text-amber-300' : 'text-slate-200'}>
                                  {ax.label}{analytics.pronunciationWeakAxis?.key === ax.key ? ' (yếu nhất)' : ''}
                                </span>
                                <span className="font-mono text-cyan-200">{ax.avg}/100</span>
                              </div>
                              <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                                <div
                                  className={`h-full rounded-full ${ax.avg >= 85 ? 'bg-emerald-400' : ax.avg >= 70 ? 'bg-cyan-400' : 'bg-rose-400'}`}
                                  style={{ width: `${Math.max(4, ax.avg)}%` }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {analytics.topPronunciationErrors.length === 0 ? (
                        <div className="text-xs text-slate-400 py-2">
                          Chưa có lỗi phát âm tồn đọng — mọi lần luyện nói ở Tình Huống, Hội Thoại AI, Flashcard &amp; Đề Thi đều tự động phân tích về đây!
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {analytics.topPronunciationErrors.map((pe) => (
                            <button
                              key={pe.id}
                              type="button"
                              onClick={() => { setPronErrFilter(pe.id); setPronFilter('active'); setTab('pronunciation'); }}
                              className="w-full text-left p-2.5 rounded-xl bg-black/30 hover:bg-black/50 border border-white/10 space-y-0.5 cursor-pointer"
                            >
                              <div className="flex items-center justify-between gap-2 text-xs font-bold">
                                <span className="text-white truncate">{pe.emoji} {pe.label}</span>
                                <span className="text-cyan-300 font-mono shrink-0">{pe.count} mục</span>
                              </div>
                              <div className="text-[10.5px] text-slate-300 line-clamp-1">{pe.mouthGuideVi}</div>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* ============ TAB 1: WRONG ANSWERS & 6-LAYER ANALYSIS ============ */}
              {tab === 'questions' && (
                <>
                  {/* Top AI Error Pattern Breakdown + System-Wide Source Coverage */}
                  {(analytics.topCategories.length > 0 || analytics.sourceBreakdown.length > 0) && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5">
                      {analytics.topCategories.length > 0 && (
                        <div className="rounded-2xl border border-indigo-400/30 bg-[#131838] p-3 space-y-2">
                          <div className="text-[11px] font-black text-cyan-200 flex items-center justify-between gap-1.5">
                            <span className="flex items-center gap-1.5"><Brain className="w-3.5 h-3.5" /> LỌC THEO NHÓM LỖI GỐC</span>
                            {categoryFilter !== 'all' && (
                              <button type="button" onClick={() => setCategoryFilter('all')} className="text-[10px] text-amber-300 cursor-pointer hover:underline">
                                Bỏ lọc
                              </button>
                            )}
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {analytics.topCategories.map((c) => {
                              const on = categoryFilter === c.id;
                              return (
                                <button
                                  key={c.id}
                                  type="button"
                                  onClick={() => { playClickSound(); setCategoryFilter(on ? 'all' : c.id); }}
                                  className={`px-2.5 py-1 rounded-xl border text-[10.5px] font-black cursor-pointer ${
                                    on ? 'bg-amber-400 text-slate-950 border-amber-200' : c.badgeCls
                                  }`}
                                >
                                  {c.emoji} {c.label}: {c.count}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {analytics.sourceBreakdown.length > 0 && (
                        <div className="rounded-2xl border border-fuchsia-400/30 bg-[#131838] p-3 space-y-2">
                          <div className="text-[11px] font-black text-fuchsia-200 flex items-center gap-1.5">
                            <FileText className="w-3.5 h-3.5" />
                            <span>LỌC THEO PHÂN HỆ TOÀN WEB</span>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            <button
                              type="button"
                              onClick={() => { playClickSound(); setSourceFilter('all'); }}
                              className={`px-2.5 py-1 rounded-xl border text-[10.5px] font-black cursor-pointer ${
                                sourceFilter === 'all'
                                  ? 'bg-fuchsia-400 text-slate-950 border-fuchsia-200'
                                  : 'bg-white/5 text-slate-300 border-white/15 hover:text-white'
                              }`}
                            >
                              Tất cả ({analytics.totalMistakes})
                            </button>
                            {analytics.sourceBreakdown.map((src) => (
                              <button
                                key={src.id}
                                type="button"
                                onClick={() => { playClickSound(); setSourceFilter(src.id); }}
                                className={`px-2.5 py-1 rounded-xl border text-[10.5px] font-black cursor-pointer ${
                                  sourceFilter === src.id
                                    ? 'bg-cyan-400 text-slate-950 border-cyan-200'
                                    : `${src.badgeCls} hover:brightness-110`
                                }`}
                              >
                                {src.emoji} {src.label}: {src.count}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Search + Status Filter Pills */}
                  <div className="flex flex-col sm:flex-row gap-2">
                    <div className="relative flex-1 min-w-0">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Tìm theo đề bài, đáp án A/B/C/D, từ vựng, lỗi sai hoặc ghi chú..."
                        className="w-full min-h-[38px] pl-9 pr-3 py-1.5 rounded-xl bg-[#090d1f] border border-white/15 focus:border-cyan-400 text-xs text-white placeholder-slate-400 outline-none"
                      />
                    </div>
                  </div>
                  <div className="arena-touch-rail gap-1.5 pb-0.5">
                    {FILTER_OPTIONS.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => { playClickSound(); setFilter(f.id); }}
                        className={`px-2.5 py-1.5 rounded-xl text-[11px] font-black border cursor-pointer whitespace-nowrap ${
                          filter === f.id
                            ? 'bg-cyan-400 text-slate-950 border-cyan-200'
                            : 'bg-white/5 text-slate-300 border-white/10 hover:text-white'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>

                  {/* ULTRA-DETAILED FULL-QUESTION + 6-LAYER ANALYSIS CARDS */}
                  {filteredMistakes.length === 0 ? (
                    <div className="rounded-2xl border border-emerald-400/30 bg-emerald-950/20 p-8 text-center space-y-1.5">
                      <div className="text-sm font-black text-emerald-200">
                        {analytics.totalMistakes === 0
                          ? 'Chưa có lỗi đáp án nào được ghi nhận trên toàn hệ thống!'
                          : 'Không có câu sai nào khớp bộ lọc hiện tại!'}
                      </div>
                      <p className="text-xs text-slate-400">
                        Mọi câu làm sai ở Đấu Trường 300 Ải, Khủng Long, 100 Trắc Nghiệm, Đề Thi HSK 1–9, Đề Tiếng Anh, Lý Thuyết Anh/Trung đều tự động lưu trọn vẹn đề bài + phân tích 6 tầng tại đây.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {pagedMistakes.map((item, rawIdx) => {
                        const cardIdx = (safeQPage - 1) * QUESTION_PAGE_SIZE + rawIdx;
                        const diag = item.diagnosis || {};
                        const snap = item.questionSnapshot || {};
                        const srcMeta = MISTAKE_SOURCE_META[item.source] || MISTAKE_SOURCE_META.super_arena;
                        const isEditing = editingId === item.id;
                        const isMastered = item.status === 'mastered';
                        const hasOptions = Array.isArray(snap.options) && snap.options.length > 0;
                        const hasTiles = Array.isArray(snap.shuffledTiles) && snap.shuffledTiles.length > 0;
                        const hasWordDiff = item.wordDiff?.kind === 'tokens' && Array.isArray(item.wordDiff.items) && item.wordDiff.items.length > 0;
                        const showHistory = expandedHistoryId === item.id;
                        const masteryPct = Number(item.masteryPct) || (isMastered ? 100 : Math.min(55, (item.reviewCorrectCount || 0) * 50));

                        return (
                          <div
                            key={item.id}
                            data-mistake-card="true"
                            style={{ contentVisibility: 'auto', containIntrinsicSize: '0 340px' }}
                            className={`rounded-2xl border-2 p-3.5 sm:p-4 space-y-3 ${
                              isMastered
                                ? 'bg-emerald-950/25 border-emerald-400/40'
                                : item.pinned
                                  ? 'bg-[#1a1542] border-amber-400/65'
                                  : 'bg-[#131836] border-indigo-400/30'
                            }`}
                          >
                            {/* 1. Card Metadata & Audio / Action Toolbar */}
                            <div className="flex flex-wrap items-start justify-between gap-2 pb-2 border-b border-white/10">
                              <div className="min-w-0 flex-1 space-y-1.5">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="px-2 py-0.5 rounded-md bg-slate-950 border border-white/15 text-[10px] font-mono font-black text-cyan-300">
                                    #{cardIdx + 1}
                                  </span>
                                  <span className="px-2 py-0.5 rounded-md bg-white/10 text-[10px] font-black text-white">
                                    {item.lang === 'zh' ? 'Tiếng Trung' : 'Tiếng Anh'}
                                  </span>
                                  <span className={`px-2 py-0.5 rounded-md border text-[10px] font-black ${srcMeta.badgeCls}`}>
                                    {item.sourceLabel || `${srcMeta.emoji} ${srcMeta.label}`}
                                  </span>
                                  {diag.categoryLabel && (
                                    <span className={`px-2 py-0.5 rounded-md border text-[10px] font-black ${diag.categoryBadgeCls || 'bg-cyan-500/20 border-cyan-400/40 text-cyan-200'}`}>
                                      {diag.categoryEmoji} {diag.categoryLabel}
                                    </span>
                                  )}
                                  <span className="px-2 py-0.5 rounded-md bg-rose-500/20 border border-rose-400/40 text-[10px] font-black text-rose-200">
                                    Sai {item.mistakeCount || 1} lần
                                  </span>
                                  <span className={`px-2 py-0.5 rounded-md border text-[10px] font-black ${isMastered ? 'bg-emerald-500/25 border-emerald-400/50 text-emerald-200' : 'bg-indigo-500/20 border-indigo-400/40 text-indigo-200'}`}>
                                    SRS {masteryPct}%
                                  </span>
                                  <span className="text-[10px] text-slate-400 inline-flex items-center gap-1">
                                    <Clock className="w-3 h-3" /> {formatShortDate(item.lastAt)}
                                  </span>
                                </div>

                                {(item.term || item.meaning) && (
                                  <div className="text-sm sm:text-base font-black text-white break-words">
                                    {item.term && <span>{item.term}</span>}{' '}
                                    {item.phonetic && <span className="text-cyan-300 font-semibold text-xs sm:text-sm">({item.phonetic})</span>}
                                    {item.viPhonetic && item.lang === 'zh' && (
                                      <span className="text-pink-300 text-xs font-bold ml-1.5">{item.viPhonetic}</span>
                                    )}
                                    {item.hanViet && item.lang === 'zh' && (
                                      <span className="text-amber-200 text-xs font-bold ml-1.5">[{item.hanViet}]</span>
                                    )}
                                    {item.meaning && item.meaning !== item.term && (
                                      <>
                                        {' — '}
                                        <span className="text-amber-300">{item.meaning}</span>
                                      </>
                                    )}
                                  </div>
                                )}
                              </div>

                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => speakItem(item.term || item.sentence || item.correctAnswer, item.lang, false)}
                                  className="px-2.5 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/40 text-cyan-200 text-xs font-black cursor-pointer"
                                  title="Nghe phát âm chuẩn bản xứ"
                                >
                                  <Volume2 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => speakItem(item.term || item.sentence || item.correctAnswer, item.lang, true)}
                                  className="px-2.5 py-1.5 rounded-xl bg-sky-500/20 hover:bg-sky-500/35 border border-sky-400/35 text-sky-200 text-[10.5px] font-black cursor-pointer"
                                  title="Nghe chậm 0.7x"
                                >
                                  0.7x
                                </button>
                                <button
                                  type="button"
                                  onClick={() => { playClickSound(); toggleMistakePin(item.id); }}
                                  className={`p-1.5 rounded-xl border cursor-pointer ${item.pinned ? 'bg-amber-400 text-slate-950 border-amber-200' : 'bg-white/5 text-slate-300 border-white/10'}`}
                                  title={item.pinned ? 'Bỏ ghim' : 'Ghim lên đầu'}
                                >
                                  <Pin className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => { playMatchSound(); markMistakeMastered(item.id, !isMastered); }}
                                  className={`p-1.5 rounded-xl border cursor-pointer ${isMastered ? 'bg-emerald-400 text-slate-950 border-emerald-200' : 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35'}`}
                                  title={isMastered ? 'Đánh dấu cần ôn lại' : 'Đánh dấu đã thuộc'}
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => { playClickSound(); deleteMistakeEntry(item.id); }}
                                  className="p-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/30 border border-rose-400/30 text-rose-300 cursor-pointer"
                                  title="Xóa khỏi sổ"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            {/* 2. FULL ORIGINAL QUESTION REPLAY BLOCK */}
                            <div
                              data-full-question-box="true"
                              className="rounded-2xl bg-[#0b0f26] border border-cyan-400/35 p-3 sm:p-3.5 space-y-2.5"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-1.5">
                                <span className="text-[10.5px] font-black uppercase tracking-wider text-cyan-300">
                                  TOÀN BỘ CÂU HỎI GỐC {snap.badge ? `• ${snap.badge}` : ''}
                                </span>
                                {item.history?.[0]?.elapsedSec > 0 && (
                                  <span className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[10px] font-bold text-slate-300">
                                    Trả lời trong {item.history[0].elapsedSec}s
                                  </span>
                                )}
                              </div>

                              <div className="space-y-1">
                                <div className="text-sm sm:text-[15px] font-black text-white leading-relaxed break-words">
                                  {snap.imageEmoji && <span className="mr-1.5 text-lg">{snap.imageEmoji}</span>}
                                  {snap.prompt || item.prompt || item.term}
                                </div>
                                {(snap.subPrompt || item.subPrompt) && (
                                  <div className="text-xs text-slate-300 leading-snug">
                                    Gợi ý: {snap.subPrompt || item.subPrompt}
                                  </div>
                                )}
                              </div>

                              {hasOptions && (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                                  {snap.options.map((opt) => {
                                    const boxCls = opt.isCorrect
                                      ? 'bg-emerald-950/70 border-emerald-400 text-emerald-100 ring-1 ring-emerald-400/50'
                                      : opt.isChosen
                                        ? 'bg-rose-950/70 border-rose-400 text-rose-100 ring-1 ring-rose-400/50'
                                        : 'bg-slate-950/75 border-white/10 text-slate-300 opacity-85';
                                    return (
                                      <div
                                        key={`${item.id}_${opt.letter}_${opt.id}`}
                                        className={`rounded-xl border px-3 py-2 text-xs flex items-start justify-between gap-2 ${boxCls}`}
                                      >
                                        <div className="min-w-0 flex items-start gap-2">
                                          <span className={`w-5 h-5 rounded-md flex items-center justify-center text-[10.5px] font-black shrink-0 ${
                                            opt.isCorrect ? 'bg-emerald-400 text-slate-950' : opt.isChosen ? 'bg-rose-400 text-slate-950' : 'bg-white/10 text-slate-200'
                                          }`}>
                                            {opt.letter}
                                          </span>
                                          <div className="min-w-0">
                                            <div className="font-bold break-words">{opt.label}</div>
                                            {opt.sub && <div className="text-[10px] opacity-80">{opt.sub}</div>}
                                          </div>
                                        </div>
                                        {opt.isCorrect && (
                                          <span className="px-1.5 py-0.5 rounded bg-emerald-400/25 text-emerald-200 text-[9.5px] font-black shrink-0">
                                            ĐÚNG
                                          </span>
                                        )}
                                        {opt.isChosen && !opt.isCorrect && (
                                          <span className="px-1.5 py-0.5 rounded bg-rose-400/25 text-rose-200 text-[9.5px] font-black shrink-0">
                                            ĐÃ CHỌN
                                          </span>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                              )}

                              {hasTiles && (
                                <div className="space-y-1 pt-1">
                                  <div className="text-[10px] font-black text-fuchsia-300 uppercase">Các mảnh ghép trong đề:</div>
                                  <div className="flex flex-wrap gap-1.5">
                                    {snap.shuffledTiles.map((tk, tIdx) => (
                                      <span key={tIdx} className="px-2 py-0.5 rounded-lg bg-fuchsia-500/15 border border-fuchsia-400/35 text-xs font-bold text-fuchsia-100">
                                        {tk}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {hasWordDiff && (
                                <div className="space-y-1 pt-1 border-t border-white/10">
                                  <div className="text-[10px] font-black text-amber-300 uppercase">Đối chiếu từng từ / ký tự:</div>
                                  <div className="flex flex-wrap gap-1.5">
                                    {item.wordDiff.items.map((w, wi) => (
                                      <span
                                        key={wi}
                                        className={`px-2 py-0.5 rounded-lg border text-[11px] font-bold ${
                                          w.status === 'match'
                                            ? 'bg-emerald-500/20 border-emerald-400/45 text-emerald-200'
                                            : w.status === 'misplaced'
                                              ? 'bg-amber-500/20 border-amber-400/45 text-amber-200'
                                              : 'bg-rose-500/20 border-rose-400/45 text-rose-200'
                                        }`}
                                      >
                                        {w.status === 'match' ? `✓ ${w.expected}` : `${w.picked} → ${w.expected}`}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* 3. Direct Wrong vs Right Contrast */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                              <div className="rounded-xl bg-rose-950/60 border border-rose-400/45 px-3 py-2">
                                <div className="text-[10px] font-black text-rose-300 uppercase">Bạn đã chọn / trả lời</div>
                                <div className="font-bold text-rose-100 mt-0.5 break-words">{item.chosenAnswer || '(Bỏ trống)'}</div>
                              </div>
                              <div className="rounded-xl bg-emerald-950/60 border border-emerald-400/45 px-3 py-2">
                                <div className="text-[10px] font-black text-emerald-300 uppercase">Đáp án chuẩn xác</div>
                                <div className="font-bold text-emerald-100 mt-0.5 break-words">{item.correctAnswer}</div>
                              </div>
                            </div>

                            {/* 4. SUPER-DETAILED 6-LAYER AI ANALYSIS PANEL */}
                            <div
                              data-deep-analysis-box="true"
                              className="rounded-2xl bg-[#0c112a] border border-indigo-400/30 p-3.5 space-y-2 text-xs"
                            >
                              <div className="text-[10.5px] font-black uppercase tracking-wider text-indigo-300 flex items-center justify-between gap-2">
                                <span>PHÂN TÍCH CHUYÊN SÂU 6 TẦNG</span>
                                {Array.isArray(item.history) && item.history.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() => setExpandedHistoryId(showHistory ? null : item.id)}
                                    className="text-[10px] font-black text-cyan-300 hover:underline flex items-center gap-1 cursor-pointer"
                                  >
                                    <History className="w-3 h-3" />
                                    <span>{showHistory ? 'Ẩn lịch sử' : `Xem ${item.history.length} lần làm`}</span>
                                  </button>
                                )}
                              </div>

                              <div className="text-slate-100 leading-relaxed">
                                <strong className="text-rose-300">1. Nguyên nhân gốc rễ:</strong> {diag.whyWrong}
                              </div>
                              {diag.optionBreakdown && (
                                <div className="text-emerald-100 leading-relaxed">
                                  <strong className="text-emerald-300">2. Bóc tách từng phương án:</strong> {diag.optionBreakdown}
                                </div>
                              )}
                              {diag.grammarRule && (
                                <div className="text-cyan-100 leading-relaxed">
                                  <strong className="text-cyan-300">3. Cấu trúc, Từ loại &amp; Phiên âm:</strong> {diag.grammarRule}
                                </div>
                              )}
                              {diag.viTrapWarning && (
                                <div className="text-orange-100 leading-relaxed">
                                  <strong className="text-orange-300">4. Bẫy người Việt hay mắc:</strong> {diag.viTrapWarning}
                                </div>
                              )}
                              {diag.memoryTrick && (
                                <div className="text-amber-100 leading-relaxed">
                                  <strong className="text-amber-300">5. Mẹo nhớ siêu tốc:</strong> {diag.memoryTrick}
                                </div>
                              )}
                              <div className="text-indigo-100 leading-relaxed">
                                <strong className="text-indigo-300">6. Tốc độ &amp; Bước khắc phục SRS:</strong> {diag.speedNote} {diag.actionStep}
                              </div>

                              {item.sentence && (
                                <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-slate-200">
                                  <div className="min-w-0 flex-1">
                                    <strong className="text-white">Ví dụ ngữ cảnh chuẩn:</strong> {item.sentence}
                                    {item.sentenceVi && <> → <em className="text-emerald-200">{item.sentenceVi}</em></>}
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => speakItem(item.sentence, item.lang, false)}
                                    className="px-2 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/35 text-[10.5px] font-black text-cyan-200 cursor-pointer shrink-0"
                                  >
                                    Nghe câu
                                  </button>
                                </div>
                              )}

                              {showHistory && Array.isArray(item.history) && (
                                <div className="pt-2 border-t border-white/10 space-y-1">
                                  <div className="text-[10px] font-black text-slate-400 uppercase">Lịch sử các lần trả lời sai:</div>
                                  {item.history.map((h, hIdx) => (
                                    <div key={hIdx} className="text-[11px] text-slate-300 flex flex-wrap items-center justify-between gap-1 bg-slate-950/60 px-2.5 py-1 rounded-lg">
                                      <span>Lần {item.history.length - hIdx}: Chọn <strong className="text-rose-300">{h.chosen}</strong> ({h.elapsedSec}s)</span>
                                      <span className="text-[10px] text-slate-400">{formatShortDate(h.at)}</span>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>

                            {/* 5. Personal Note + Retry + AI */}
                            {isEditing ? (
                              <div className="rounded-xl bg-[#0b1026] border border-cyan-400/45 p-3 space-y-2">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="text-[10.5px] font-black text-cyan-200">Gắn thẻ nhanh:</span>
                                  {QUICK_NOTE_TAGS.map((tg) => {
                                    const on = tagDraft.includes(tg);
                                    return (
                                      <button
                                        key={tg}
                                        type="button"
                                        onClick={() => setTagDraft((prev) => (on ? prev.filter((x) => x !== tg) : [...prev, tg]))}
                                        className={`px-2 py-0.5 rounded-lg text-[10px] font-black border cursor-pointer ${
                                          on ? 'bg-amber-400 text-slate-950 border-amber-200' : 'bg-white/5 text-slate-300 border-white/15'
                                        }`}
                                      >
                                        {tg}
                                      </button>
                                    );
                                  })}
                                </div>
                                <textarea
                                  rows={3}
                                  value={noteDraft}
                                  onChange={(e) => setNoteDraft(e.target.value)}
                                  placeholder="Ghi chú mẹo nhớ riêng, cách phát âm hoặc lỗi cần tránh cho câu hỏi này..."
                                  className="w-full rounded-xl bg-slate-950 border border-white/15 focus:border-cyan-400 p-2.5 text-xs text-white placeholder-slate-400 outline-none resize-y"
                                />
                                <div className="flex items-center justify-end gap-2">
                                  <button type="button" onClick={() => setEditingId(null)} className="px-3 py-1.5 rounded-xl bg-white/10 text-xs font-bold text-slate-300 cursor-pointer">
                                    Hủy
                                  </button>
                                  <button type="button" onClick={() => handleSaveNote(item.id, 'question')} className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 text-slate-950 text-xs font-black flex items-center gap-1 cursor-pointer">
                                    <Save className="w-3.5 h-3.5" /> Lưu Ghi Chú
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                                <div className="min-w-0 flex-1">
                                  {item.userNote ? (
                                    <div className="rounded-xl bg-amber-500/10 border border-amber-400/30 px-3 py-1.5 text-xs text-amber-100">
                                      <span className="font-black text-amber-300">Note:</span> {item.userNote}
                                      {Array.isArray(item.tags) && item.tags.length > 0 && (
                                        <span className="ml-2 text-[10px] font-black text-cyan-300">{item.tags.join(' ')}</span>
                                      )}
                                    </div>
                                  ) : (
                                    <span className="text-[11px] text-slate-400">Chưa có ghi chú cá nhân — bấm để tự note lại mẹo nhớ!</span>
                                  )}
                                </div>
                                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                                  <button type="button" onClick={() => openNoteEditor(item)} className="px-2.5 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/40 text-amber-200 text-[11px] font-black flex items-center gap-1 cursor-pointer">
                                    <StickyNote className="w-3.5 h-3.5" />
                                    <span>{item.userNote ? 'Sửa Note' : 'Viết Note'}</span>
                                  </button>
                                  <button type="button" onClick={() => handleAskAiDeepDive(item)} className="px-2.5 py-1.5 rounded-xl bg-fuchsia-500/20 hover:bg-fuchsia-500/35 border border-fuchsia-400/40 text-fuchsia-200 text-[11px] font-black flex items-center gap-1 cursor-pointer">
                                    <Bot className="w-3.5 h-3.5" />
                                    <span>Hỏi AI</span>
                                  </button>
                                  <button type="button" onClick={() => startPracticeItems([item])} className="px-2.5 py-1.5 rounded-xl bg-indigo-500/25 hover:bg-indigo-500/40 border border-indigo-400/45 text-indigo-100 text-[11px] font-black flex items-center gap-1 cursor-pointer">
                                    <Sparkles className="w-3.5 h-3.5" />
                                    <span>Ôn Câu Này</span>
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                  {qTotalPages > 1 && (
                    <div data-notebook-pagination="questions" className="flex items-center justify-between gap-2 pt-2 border-t border-white/10 text-xs font-black">
                      <button
                        type="button"
                        disabled={safeQPage <= 1}
                        onClick={() => setQuestionPage((pg) => Math.max(1, pg - 1))}
                        className="px-3 py-1.5 rounded-xl bg-slate-900 border border-white/15 text-white disabled:opacity-35 cursor-pointer"
                      >
                        ← Trang trước
                      </button>
                      <span className="font-mono text-cyan-200">
                        Trang {safeQPage}/{qTotalPages} · {filteredMistakes.length} câu
                      </span>
                      <button
                        type="button"
                        disabled={safeQPage >= qTotalPages}
                        onClick={() => setQuestionPage((pg) => Math.min(qTotalPages, pg + 1))}
                        className="px-3 py-1.5 rounded-xl bg-slate-900 border border-white/15 text-white disabled:opacity-35 cursor-pointer"
                      >
                        Trang sau →
                      </button>
                    </div>
                  )}
                </>
              )}

              {/* ============ TAB 2: PRONUNCIATION CLINIC & LIVE MIC RE-TEST ============ */}
              {tab === 'pronunciation' && (
                <div data-pronunciation-clinic-tab="true" className="space-y-3.5">
                  {/* Live Instant Pronunciation Check Sandbox */}
                  <div className="rounded-2xl border border-emerald-400/35 bg-[#101c31] p-3.5 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-xs font-black text-emerald-200 flex items-center gap-1.5">
                        <Mic className="w-4 h-4" />
                        <span>Kiểm Tra &amp; Chữa Phát Âm Trực Tiếp (Tự động lưu nếu &lt; 85 điểm)</span>
                      </div>
                      <div className="flex items-center gap-1">
                        {[
                          { id: 'en', label: 'EN' },
                          { id: 'zh', label: 'ZH' }
                        ].map((lg) => (
                          <button
                            key={lg.id}
                            type="button"
                            onClick={() => setCustomLang(lg.id)}
                            className={`px-2.5 py-1 rounded-lg text-[10.5px] font-black border cursor-pointer ${
                              customLang === lg.id ? 'bg-emerald-400 text-slate-950 border-emerald-200' : 'bg-white/5 text-slate-300 border-white/15'
                            }`}
                          >
                            {lg.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={customPhrase}
                        onChange={(e) => setCustomPhrase(e.target.value)}
                        placeholder={customLang === 'zh' ? 'Nhập câu/từ tiếng Trung cần kiểm tra (VD: 明天上午九点开会)...' : 'Nhập từ/câu tiếng Anh cần kiểm tra (VD: The weather is very pleasant)...'}
                        className="flex-1 min-h-[38px] px-3 py-1.5 rounded-xl bg-slate-950 border border-white/15 focus:border-emerald-400 text-xs text-white placeholder-slate-400 outline-none"
                      />
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => speakItem(customPhrase, customLang, true)}
                          disabled={!customPhrase.trim()}
                          className="min-h-[38px] px-3 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/35 disabled:opacity-40 border border-cyan-400/40 text-cyan-200 text-xs font-black cursor-pointer inline-flex items-center gap-1"
                        >
                          <Volume2 className="w-3.5 h-3.5" /> Mẫu 0.7×
                        </button>
                        <button
                          type="button"
                          onClick={() => startLivePronunciationRetry('__custom__', customPhrase, customLang)}
                          disabled={!customPhrase.trim() && recordingId !== '__custom__'}
                          className={`min-h-[38px] px-3.5 rounded-xl text-xs font-black cursor-pointer inline-flex items-center gap-1.5 ${
                            recordingId === '__custom__'
                              ? 'bg-rose-500 text-white border border-rose-200'
                              : 'bg-emerald-400 hover:bg-emerald-300 text-slate-950 disabled:opacity-40'
                          }`}
                        >
                          {recordingId === '__custom__' ? <Square className="w-3.5 h-3.5 fill-current" /> : <Mic className="w-3.5 h-3.5" />}
                          <span>{recordingId === '__custom__' ? 'Dừng & Chấm' : 'Thu Âm Kiểm Tra'}</span>
                        </button>
                      </div>
                    </div>

                    {recordingId === '__custom__' && (
                      <div className="px-3 py-2 rounded-xl bg-rose-950/50 border border-rose-400/45 text-xs text-rose-100 font-bold">
                        {recPhase === 'preparing' ? 'Đang mở micro...' : recInterim ? `Đang nghe: "${recInterim}"` : 'Hãy đọc to và rõ câu mẫu vào micro...'}
                      </div>
                    )}
                    {recResultsMap.__custom__ && (
                      <SpeechPronunciationReportCard
                        result={recResultsMap.__custom__}
                        onPlaySample={() => speakItem(customPhrase, customLang, true)}
                        onRetry={() => startLivePronunciationRetry('__custom__', customPhrase, customLang)}
                        onInspectUnit={(u) => speakItem(u.char, customLang, true)}
                        onClose={() => setRecResultsMap((prev) => { const n = { ...prev }; delete n.__custom__; return n; })}
                      />
                    )}
                  </div>

                  {/* Top Phonetic Error Chips */}
                  {analytics.topPronunciationErrors.length > 0 && (
                    <div className="rounded-2xl border border-cyan-400/30 bg-[#131838] p-3 space-y-2">
                      <div className="flex items-center justify-between text-[11px] font-black text-cyan-200">
                        <span className="flex items-center gap-1.5"><Target className="w-3.5 h-3.5" /> LỌC THEO LỖI KHẨU HÌNH / ÂM VỊ</span>
                        {pronErrFilter !== 'all' && (
                          <button type="button" onClick={() => setPronErrFilter('all')} className="text-[10px] text-amber-300 cursor-pointer hover:underline">
                            Bỏ lọc
                          </button>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {analytics.topPronunciationErrors.map((pe) => {
                          const on = pronErrFilter === pe.id;
                          return (
                            <button
                              key={pe.id}
                              type="button"
                              onClick={() => { playClickSound(); setPronErrFilter(on ? 'all' : pe.id); }}
                              className={`px-2.5 py-1 rounded-xl border text-[10.5px] font-black cursor-pointer ${
                                on ? 'bg-amber-400 text-slate-950 border-amber-200' : pe.badgeCls
                              }`}
                            >
                              {pe.emoji} {pe.shortLabel}: {pe.count}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Search + Pronunciation Status Filter Pills */}
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Tìm từ/câu phát âm sai, lỗi âm vị hoặc ghi chú..."
                      className="w-full min-h-[38px] pl-9 pr-3 py-1.5 rounded-xl bg-[#090d1f] border border-white/15 focus:border-emerald-400 text-xs text-white placeholder-slate-400 outline-none"
                    />
                  </div>
                  <div className="arena-touch-rail gap-1.5 pb-0.5">
                    {PRON_FILTER_OPTIONS.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => { playClickSound(); setPronFilter(f.id); }}
                        className={`px-2.5 py-1.5 rounded-xl text-[11px] font-black border cursor-pointer whitespace-nowrap ${
                          pronFilter === f.id
                            ? 'bg-emerald-400 text-slate-950 border-emerald-200'
                            : 'bg-white/5 text-slate-300 border-white/10 hover:text-white'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>

                  {/* Pronunciation Fix Cards */}
                  {filteredPronunciation.length === 0 ? (
                    <div className="rounded-2xl border border-emerald-400/30 bg-emerald-950/20 p-8 text-center space-y-1.5">
                      <div className="text-sm font-black text-emerald-200">
                        {analytics.pronunciationTotal === 0
                          ? 'Chưa ghi nhận lỗi phát âm nào — hãy luyện nói hoặc dùng ô Kiểm Tra Trực Tiếp phía trên!'
                          : 'Không có mục phát âm nào khớp bộ lọc hiện tại.'}
                      </div>
                      <p className="text-xs text-slate-400">
                        Mọi lượt nói dưới 85 điểm tại 1,000 Tình Huống, Hội Thoại AI, Flashcard, Lộ Trình 140 Units, HSKK &amp; Video Shadowing đều tự động được phân tích khẩu hình tại đây!
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {pagedPronunciation.map((p) => {
                        const d = p.diagnosis || {};
                        const isMastered = p.status === 'mastered';
                        const isRec = recordingId === p.id;
                        const isEditing = editingId === p.id;
                        const rubric = p.rubric || {};
                        const breakdown = Array.isArray(p.charBreakdown) ? p.charBreakdown : [];

                        return (
                          <div
                            key={p.id}
                            data-pronunciation-fix-card="true"
                            style={{ contentVisibility: 'auto', containIntrinsicSize: '0 320px' }}
                            className={`rounded-2xl border-2 p-3.5 sm:p-4 space-y-3 ${
                              isMastered
                                ? 'bg-emerald-950/25 border-emerald-400/45'
                                : p.pinned
                                ? 'bg-[#1a1542] border-amber-400/65'
                                : 'bg-[#10192e] border-cyan-400/35'
                            }`}
                          >
                            {/* Top Meta Row */}
                            <div className="flex flex-wrap items-start justify-between gap-2 pb-2 border-b border-white/10">
                              <div className="min-w-0 flex-1 space-y-1">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="px-2 py-0.5 rounded-md bg-white/10 text-[10px] font-black text-white">
                                    {p.lang === 'zh' ? 'Tiếng Trung' : 'Tiếng Anh'}
                                  </span>
                                  <span className={`px-2 py-0.5 rounded-md border text-[10px] font-black ${getScoreColorCls(p.latestScore)}`}>
                                    {p.latestScore}/100 (Best {p.bestScore})
                                  </span>
                                  {d.primaryErrorLabel && (
                                    <span className={`px-2 py-0.5 rounded-md border text-[10px] font-black ${d.primaryErrorBadgeCls || 'bg-rose-500/20 border-rose-400/40 text-rose-200'}`}>
                                      {d.primaryErrorEmoji} {d.primaryErrorShort || d.primaryErrorLabel}
                                    </span>
                                  )}
                                  <span className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[10px] font-bold text-slate-300">
                                    {p.moduleLabel} · {p.attemptsCount} lần
                                  </span>
                                  {isMastered && (
                                    <span className="px-2 py-0.5 rounded-md bg-emerald-400/25 border border-emerald-400/50 text-[10px] font-black text-emerald-200">
                                      Đã chuẩn
                                    </span>
                                  )}
                                </div>
                                <div className="text-base sm:text-lg font-black text-white break-words">
                                  {p.expectedText}
                                </div>
                              </div>

                              <div className="flex items-center gap-1 shrink-0">
                                <button type="button" onClick={() => speakItem(p.expectedText, p.lang, false)} className="px-2.5 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/40 text-cyan-200 text-xs font-black cursor-pointer" title="Nghe mẫu chuẩn">
                                  <Volume2 className="w-3.5 h-3.5" />
                                </button>
                                <button type="button" onClick={() => speakItem(p.expectedText, p.lang, true)} className="px-2 py-1.5 rounded-xl bg-sky-500/20 hover:bg-sky-500/35 border border-sky-400/35 text-sky-200 text-[10.5px] font-black cursor-pointer" title="Nghe chậm 0.7x">
                                  0.7×
                                </button>
                                <button type="button" onClick={() => { playClickSound(); togglePronunciationPin(p.id); }} className={`p-1.5 rounded-xl border cursor-pointer ${p.pinned ? 'bg-amber-400 text-slate-950 border-amber-200' : 'bg-white/5 text-slate-300 border-white/10'}`} title="Ghim">
                                  <Pin className="w-3.5 h-3.5" />
                                </button>
                                <button type="button" onClick={() => { playMatchSound(); markPronunciationMastered(p.id, !isMastered); }} className={`p-1.5 rounded-xl border cursor-pointer ${isMastered ? 'bg-emerald-400 text-slate-950 border-emerald-200' : 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35'}`} title={isMastered ? 'Cần luyện lại' : 'Đánh dấu đã chuẩn'}>
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                </button>
                                <button type="button" onClick={() => { playClickSound(); deletePronunciationEntry(p.id); }} className="p-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/30 border border-rose-400/30 text-rose-300 cursor-pointer" title="Xóa">
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            {/* Side-by-side Transcript Comparison */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                              <div className="rounded-xl bg-rose-950/55 border border-rose-400/40 px-3 py-2">
                                <div className="text-[10px] font-black text-rose-300 uppercase">Máy nghe thấy bạn đọc</div>
                                <div className="font-bold text-rose-100 mt-0.5 break-words">&ldquo;{p.lastTranscript || '(không rõ âm)'}&rdquo;</div>
                              </div>
                              <div className="rounded-xl bg-emerald-950/55 border border-emerald-400/40 px-3 py-2">
                                <div className="text-[10px] font-black text-emerald-300 uppercase">Câu / Từ mẫu chuẩn</div>
                                <div className="font-bold text-emerald-100 mt-0.5 break-words">{p.expectedText}</div>
                              </div>
                            </div>

                            {/* Interactive Weak Character/Word Heatmap */}
                            {breakdown.length > 0 && (
                              <div className="space-y-1">
                                <div className="text-[10px] font-black text-slate-400 uppercase">
                                  Bản đồ từng chữ (chạm chữ đỏ/vàng để nghe chậm 0.7×):
                                </div>
                                <div className="flex flex-wrap gap-1.5">
                                  {breakdown.map((ch, idx) => (
                                    <button
                                      key={`${p.id}_${idx}`}
                                      type="button"
                                      onClick={() => speakItem(ch.char, p.lang, true)}
                                      className={`px-2 py-1 rounded-lg border text-xs font-black cursor-pointer inline-flex flex-col items-center leading-tight ${
                                        ch.status === 'match'
                                          ? 'bg-emerald-500/20 border-emerald-400/45 text-emerald-100'
                                          : ch.status === 'close'
                                          ? 'bg-amber-500/20 border-amber-400/50 text-amber-100'
                                          : 'bg-rose-500/25 border-rose-400/55 text-rose-100'
                                      }`}
                                    >
                                      <span>{ch.char}</span>
                                      {ch.pinyin && <span className="text-[8.5px] font-mono opacity-80">{ch.pinyin}</span>}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* 5-Axis Rubric Mini Grid */}
                            <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                              {[
                                { k: 'accuracy', l: 'Chính xác' },
                                { k: 'completeness', l: 'Đầy đủ' },
                                { k: 'fluency', l: 'Trôi chảy' },
                                { k: 'clarity', l: 'Rõ nét' },
                                { k: 'prosody', l: 'Ngữ điệu' }
                              ].map((ax) => {
                                const val = Number(rubric[ax.k]) || 0;
                                return (
                                  <div key={ax.k} className="rounded-lg bg-black/35 border border-white/10 px-2 py-1.5 space-y-1">
                                    <div className="flex items-center justify-between text-[10px] font-bold text-slate-300">
                                      <span>{ax.l}</span>
                                      <span className="font-mono text-white">{val}</span>
                                    </div>
                                    <div className="h-1 rounded-full bg-slate-800 overflow-hidden">
                                      <div className={`h-full rounded-full ${val >= 85 ? 'bg-emerald-400' : val >= 70 ? 'bg-cyan-400' : 'bg-rose-400'}`} style={{ width: `${Math.max(4, val)}%` }} />
                                    </div>
                                  </div>
                                );
                              })}
                            </div>

                            {/* Mouth Position Clinic & Minimal Pair Drills */}
                            <div data-mouth-clinic-box="true" className="rounded-2xl bg-[#0a1224] border border-cyan-400/30 p-3.5 space-y-2 text-xs">
                              <div className="font-black text-cyan-300 text-[10.5px] uppercase tracking-wider">
                                Phác Đồ Chỉnh Khẩu Hình &amp; Đặt Lưỡi — {d.primaryErrorLabel || 'Chuẩn hóa phát âm'}
                              </div>
                              <p className="text-slate-100 leading-relaxed">{d.mouthGuideVi}</p>

                              {Array.isArray(d.quickFixSteps) && d.quickFixSteps.length > 0 && (
                                <ul className="list-disc list-inside space-y-0.5 text-[11.5px] text-amber-100/95">
                                  {d.quickFixSteps.map((st, si) => <li key={si}>{st}</li>)}
                                </ul>
                              )}

                              {Array.isArray(d.drillPairs) && d.drillPairs.length > 0 && (
                                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                                  <span className="text-[10.5px] font-black text-emerald-300">Cặp từ luyện tai:</span>
                                  {d.drillPairs.map((pair) => (
                                    <button
                                      key={pair}
                                      type="button"
                                      onClick={() => speakMinimalPair(pair, p.lang)}
                                      className="px-2 py-0.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/30 border border-emerald-400/40 text-[10.5px] font-bold text-emerald-200 cursor-pointer"
                                      title="Chạm để nghe mẫu chậm"
                                    >
                                      {pair}
                                    </button>
                                  ))}
                                </div>
                              )}

                              {Array.isArray(p.history) && p.history.length > 1 && (
                                <div className="pt-1.5 border-t border-white/10 flex flex-wrap items-center gap-1.5 text-[10.5px]">
                                  <span className="font-black text-slate-400">Tiến độ điểm:</span>
                                  {[...p.history].reverse().map((h, hi) => (
                                    <span key={hi} className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10 font-mono text-cyan-200">
                                      #{hi + 1}: {h.score}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>

                            {/* Live Inline Re-test Report */}
                            {isRec && (
                              <div className="px-3 py-2 rounded-xl bg-rose-950/50 border border-rose-400/45 text-xs text-rose-100 font-bold">
                                {recPhase === 'preparing' ? 'Đang mở micro...' : recInterim ? `Đang nghe: "${recInterim}"` : 'Hãy đọc lại câu chuẩn vào micro...'}
                              </div>
                            )}
                            {recResultsMap[p.id] && (
                              <SpeechPronunciationReportCard
                                result={recResultsMap[p.id]}
                                onPlaySample={() => speakItem(p.expectedText, p.lang, true)}
                                onRetry={() => startLivePronunciationRetry(p.id, p.expectedText, p.lang)}
                                onInspectUnit={(u) => speakItem(u.char, p.lang, true)}
                                onClose={() => setRecResultsMap((prev) => { const n = { ...prev }; delete n[p.id]; return n; })}
                              />
                            )}

                            {/* Bottom Actions & Note Editor */}
                            {isEditing ? (
                              <div className="rounded-xl bg-[#0b1026] border border-cyan-400/45 p-3 space-y-2">
                                <textarea
                                  rows={2}
                                  value={noteDraft}
                                  onChange={(e) => setNoteDraft(e.target.value)}
                                  placeholder="Ghi chú riêng về khẩu hình, mẹo đọc hoặc âm cần chú ý..."
                                  className="w-full rounded-xl bg-slate-950 border border-white/15 focus:border-cyan-400 p-2 text-xs text-white outline-none"
                                />
                                <div className="flex justify-end gap-2">
                                  <button type="button" onClick={() => setEditingId(null)} className="px-3 py-1 rounded-xl bg-white/10 text-xs font-bold text-slate-300 cursor-pointer">Hủy</button>
                                  <button type="button" onClick={() => handleSaveNote(p.id, 'pronunciation')} className="px-3 py-1 rounded-xl bg-emerald-400 text-slate-950 text-xs font-black cursor-pointer">Lưu Note</button>
                                </div>
                              </div>
                            ) : (
                              <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                                <div className="min-w-0 flex-1 text-[11px] text-amber-100">
                                  {p.userNote ? (
                                    <span className="px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-400/30 inline-block">
                                      <strong className="text-amber-300">Note:</strong> {p.userNote}
                                    </span>
                                  ) : (
                                    <span className="text-slate-400">Đọc đạt ≥ 85/100 sẽ tự động đánh dấu Đã Chuẩn!</span>
                                  )}
                                </div>
                                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                                  <button type="button" onClick={() => openNoteEditor(p)} className="px-2.5 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/40 text-amber-200 text-[11px] font-black inline-flex items-center gap-1 cursor-pointer">
                                    <StickyNote className="w-3.5 h-3.5" /> Note
                                  </button>
                                  <button type="button" onClick={() => handleAskAiPronunciation(p)} className="px-2.5 py-1.5 rounded-xl bg-fuchsia-500/20 hover:bg-fuchsia-500/35 border border-fuchsia-400/40 text-fuchsia-200 text-[11px] font-black inline-flex items-center gap-1 cursor-pointer">
                                    <Bot className="w-3.5 h-3.5" /> Hỏi AI
                                  </button>
                                  <button
                                    type="button"
                                    data-retry-pronunciation-btn="true"
                                    onClick={() => startLivePronunciationRetry(p.id, p.expectedText, p.lang)}
                                    className={`px-3 py-1.5 rounded-xl text-[11px] font-black inline-flex items-center gap-1.5 cursor-pointer ${
                                      isRec
                                        ? 'bg-rose-500 text-white border border-rose-200'
                                        : 'bg-emerald-400 hover:bg-emerald-300 text-slate-950'
                                    }`}
                                  >
                                    {isRec ? <Square className="w-3.5 h-3.5 fill-current" /> : <Mic className="w-3.5 h-3.5" />}
                                    <span>{isRec ? 'Dừng & Chấm' : 'Thu Âm Chữa Ngay'}</span>
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                  {pTotalPages > 1 && (
                    <div data-notebook-pagination="pronunciation" className="flex items-center justify-between gap-2 pt-2 border-t border-white/10 text-xs font-black">
                      <button
                        type="button"
                        disabled={safePPage <= 1}
                        onClick={() => setPronPage((pg) => Math.max(1, pg - 1))}
                        className="px-3 py-1.5 rounded-xl bg-slate-900 border border-white/15 text-white disabled:opacity-35 cursor-pointer"
                      >
                        ← Trang trước
                      </button>
                      <span className="font-mono text-emerald-200">
                        Trang {safePPage}/{pTotalPages} · {filteredPronunciation.length} mục
                      </span>
                      <button
                        type="button"
                        disabled={safePPage >= pTotalPages}
                        onClick={() => setPronPage((pg) => Math.min(pTotalPages, pg + 1))}
                        className="px-3 py-1.5 rounded-xl bg-slate-900 border border-white/15 text-white disabled:opacity-35 cursor-pointer"
                      >
                        Trang sau →
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* ============ TAB 3: DINO OBSTACLE CRASH ANALYTICS ============ */}
              {tab === 'crashes' && (
                <div className="space-y-3.5">
                  {analytics.topFatalObstacles.length > 0 && (
                    <div className="rounded-2xl border border-rose-400/35 bg-[#1a1333] p-3.5 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-black text-rose-200 flex items-center gap-1.5">
                          <AlertTriangle className="w-4 h-4 text-amber-300" />
                          TOP CHƯỚNG NGẠI HAY LÀM MẤT MẠNG NHẤT
                        </span>
                        <button
                          type="button"
                          onClick={() => { playClickSound(); clearCrashLogs(); flashMsg('Đã làm sạch nhật ký va chạm!'); }}
                          className="text-[10.5px] font-bold text-slate-400 hover:text-rose-300 cursor-pointer"
                        >
                          Xóa nhật ký
                        </button>
                      </div>
                      <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                        {analytics.topFatalObstacles.map((ob) => (
                          <div key={ob.obstacleId} className="rounded-xl bg-[#0d1126] border border-white/10 p-2.5 space-y-1">
                            <div className="flex items-center justify-between gap-1 text-xs font-black">
                              <span className="text-white truncate">{ob.icon} {ob.name}</span>
                              <span className="px-1.5 py-0.5 rounded bg-rose-500/25 text-rose-200 text-[10px] shrink-0">
                                {ob.count} lần
                              </span>
                            </div>
                            <div className="text-[10.5px] text-cyan-200">TB gặp tại: {ob.avgDist.toLocaleString()}m</div>
                            <div className="text-[10.5px] text-amber-200 leading-snug">{ob.dodgeTip}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {(notebook.crashLogs || []).length === 0 ? (
                    <div className="rounded-2xl border border-cyan-400/30 bg-cyan-950/20 p-8 text-center text-xs text-slate-300">
                      Nhật ký va chạm đang sạch bong! Khi va chướng ngại trong Đường Chạy Khủng Long, hệ thống sẽ ghi lại mốc mét, tốc độ và cách né tối ưu tại đây.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {pagedCrashes.map((c) => {
                        const isEditing = editingId === c.id;
                        return (
                          <div key={c.id} className="rounded-2xl border border-white/15 bg-[#141836] p-3 space-y-2 text-xs">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="font-black text-white">
                                {c.obstacleIcon} Va <span className="text-rose-300">{c.obstacleName}</span> tại{' '}
                                <span className="text-cyan-300">{c.distM.toLocaleString()}m</span> (Lv{c.level100}/100 • {c.speed} px/s)
                              </div>
                              <span className="text-[10px] text-slate-400">{formatShortDate(c.at)}</span>
                            </div>
                            <div className="text-[11px] text-emerald-200">
                              <strong>Cách né chuẩn:</strong> {c.dodgeTip}
                            </div>
                            {isEditing ? (
                              <div className="flex flex-col sm:flex-row gap-2">
                                <input
                                  type="text"
                                  value={noteDraft}
                                  onChange={(e) => setNoteDraft(e.target.value)}
                                  placeholder="Ghi chú nhịp nhảy / lúc nào nên bấm Lướt..."
                                  className="flex-1 px-3 py-1.5 rounded-xl bg-slate-950 border border-cyan-400/50 text-xs text-white outline-none"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleSaveNote(c.id, 'crash')}
                                  className="px-3 py-1.5 rounded-xl bg-emerald-400 text-slate-950 font-black text-xs cursor-pointer"
                                >
                                  Lưu Note
                                </button>
                              </div>
                            ) : (
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[11px] text-amber-200 truncate">
                                  {c.userNote ? `Note: ${c.userNote}` : 'Chưa ghi chú cách khắc phục'}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => { setEditingId(c.id); setNoteDraft(c.userNote || ''); }}
                                  className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[10.5px] font-bold text-cyan-200 cursor-pointer shrink-0"
                                >
                                  Note
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                  {cTotalPages > 1 && (
                    <div data-notebook-pagination="crashes" className="flex items-center justify-between gap-2 pt-2 border-t border-white/10 text-xs font-black">
                      <button
                        type="button"
                        disabled={safeCPage <= 1}
                        onClick={() => setCrashPage((pg) => Math.max(1, pg - 1))}
                        className="px-3 py-1.5 rounded-xl bg-slate-900 border border-white/15 text-white disabled:opacity-35 cursor-pointer"
                      >
                        ← Trang trước
                      </button>
                      <span className="font-mono text-amber-200">
                        Trang {safeCPage}/{cTotalPages} · {crashLogsAll.length} lượt
                      </span>
                      <button
                        type="button"
                        disabled={safeCPage >= cTotalPages}
                        onClick={() => setCrashPage((pg) => Math.min(cTotalPages, pg + 1))}
                        className="px-3 py-1.5 rounded-xl bg-slate-900 border border-white/15 text-white disabled:opacity-35 cursor-pointer"
                      >
                        Trang sau →
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, portalTarget || document.body) : modalContent;
}
