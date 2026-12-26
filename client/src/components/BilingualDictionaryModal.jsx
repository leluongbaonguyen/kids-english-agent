import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  Search,
  Volume2,
  Sparkles,
  BookOpen,
  ShieldCheck,
  History,
  ArrowRightLeft,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Save,
  Trash2,
  RefreshCw,
  Wand2,
  X,
  PlusCircle,
  ExternalLink,
  Globe,
  Clock
} from 'lucide-react';
import { ViewportModalPortal } from './ViewportModalPortal.jsx';
import { VocabDeepExamplesPanel } from './VocabDeepExamplesPanel.jsx';
import CopyVocabButton from './CopyVocabButton.jsx';
import {
  LongmanEngine,
  LONGMAN_CORE_DICTIONARY,
  TRANSLATOR_LANGUAGES,
  ARMENIAN_VI_STARTER_DICT,
  buildGoogleTranslateUrl,
  preloadLocalBilingualDatabases,
  detectQueryLanguage
} from '../services/longmanDictionary.js';
import {
  getLiveSystemSnapshot,
  refreshLiveSystemSnapshot,
  subscribeLiveSystemConfig
} from '../services/liveSystemConfig.js';
import { adminApi } from '../services/adminApi.js';
import { speakWord, speakChineseWord, speakVietnamese } from '../services/nativeSpeechEngine.js';
import { ChineseViReadingCard } from './ChineseViReadingCard.jsx';
import { convertPinyinSentenceToVi } from '../utils/pinyinToVi.js';
import { openStudyClockStudio } from '../services/studyTimerService.js';

const QUICK_SEED_TERMS = [
  { label: 'love', lang: 'en' },
  { label: 'family', lang: 'en' },
  { label: 'beautiful', lang: 'en' },
  { label: 'globalization', lang: 'en' },
  { label: '爱', lang: 'zh' },
  { label: '学习', lang: 'zh' },
  { label: '朋友', lang: 'zh' },
  { label: 'hạnh phúc', lang: 'vi' }
];

function isAdminUser(user) {
  const role = String(user?.role || '').trim().toLowerCase();
  return role === 'admin';
}

export default function BilingualDictionaryModal({
  isOpen,
  initialTerm = 'love',
  initialTab = 'lookup',
  initialSourceLang = 'hy',
  initialTargetLang = 'vi',
  currentUser = null,
  onClose,
  addToast
}) {
  const isAdmin = isAdminUser(currentUser);
  const [activeTab, setActiveTab] = useState(initialTab || 'lookup'); // lookup | translate | ai | manager | history
  const [searchInput, setSearchInput] = useState(initialTerm || 'love');
  const [activeTerm, setActiveTerm] = useState(initialTerm || 'love');
  const [detail, setDetail] = useState(null);
  const [isLoadingLookup, setIsLoadingLookup] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [recentHistory, setRecentHistory] = useState([]);
  const [liveSnap, setLiveSnap] = useState(() => getLiveSystemSnapshot());

  // Multi-language Google Translate Hub state (defaults to Armenian hy -> Vietnamese vi)
  const [trSourceLang, setTrSourceLang] = useState(initialSourceLang || 'hy');
  const [trTargetLang, setTrTargetLang] = useState(initialTargetLang || 'vi');
  const [trInput, setTrInput] = useState('');
  const [trResult, setTrResult] = useState(null);
  const [trError, setTrError] = useState('');
  const [isTranslating, setIsTranslating] = useState(false);

  // AI Analyze state
  const [aiMode, setAiMode] = useState('enrich');
  const [aiResult, setAiResult] = useState(null);
  const [aiError, setAiError] = useState('');
  const [isLoadingAi, setIsLoadingAi] = useState(false);

  // AI Dictionary Manager & Audit state
  const [auditReport, setAuditReport] = useState(null);
  const [isAuditing, setIsAuditing] = useState(false);
  const [editorLang, setEditorLang] = useState('en');
  const [editorForm, setEditorForm] = useState({
    word: '',
    ipa: '',
    meaning: '',
    type: 'Noun',
    level: 'L1',
    example: '',
    exampleVi: '',
    hanzi: '',
    traditional: '',
    pinyin: '',
    hanViet: '',
    hsk: 1,
    category: 'HSK Live',
    strokes: 6,
    exampleZh: '',
    examplePinyin: ''
  });
  const [isSavingOverride, setIsSavingOverride] = useState(false);
  const audioRef = useRef(null);

  useEffect(() => {
    const unsub = subscribeLiveSystemConfig((snap) => setLiveSnap(snap));
    return unsub;
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    if (initialTab) setActiveTab(initialTab);
    if (initialSourceLang) setTrSourceLang(initialSourceLang);
    if (initialTargetLang) setTrTargetLang(initialTargetLang);
    if (initialTerm && initialTerm.trim()) {
      setSearchInput(initialTerm.trim());
      setActiveTerm(initialTerm.trim());
      if (initialTab === 'translate' && initialTerm.trim() !== 'love') {
        setTrInput(initialTerm.trim());
      }
    }
  }, [isOpen, initialTerm, initialTab, initialSourceLang, initialTargetLang]);

  const handleRunTranslate = useCallback(async (textOverride = null, slOverride = null, tlOverride = null) => {
    const text = String(textOverride !== null ? textOverride : trInput).trim();
    const sl = slOverride || trSourceLang;
    const tl = tlOverride || trTargetLang;
    if (!text) {
      setTrError('Vui lòng nhập từ hoặc câu cần dịch.');
      return;
    }
    setIsTranslating(true);
    setTrError('');
    try {
      const res = await LongmanEngine.translateText(text, { sl, tl });
      setTrResult(res);
      if (res.provider === 'offline-hy-vi-starter') {
        addToast?.('⚡ Đã dịch nhanh từ bộ Armenia–Việt nội bộ!', 'success');
      } else {
        addToast?.('🌐 Đã dịch xong bằng AI đa ngôn ngữ!', 'success');
      }
    } catch (err) {
      const msg = err?.message || 'Chưa dịch được bằng AI. Bạn có thể bấm nút "Mở Google Dịch" bên dưới.';
      setTrError(msg);
      addToast?.(msg, 'error');
    } finally {
      setIsTranslating(false);
    }
  }, [trInput, trSourceLang, trTargetLang, addToast]);

  const performLookup = useCallback(async (rawTerm) => {
    const clean = String(rawTerm || '').trim();
    if (!clean) return;
    setIsLoadingLookup(true);
    setAiError('');
    try {
      const res = await LongmanEngine.lookupBilingualAsync(clean, { fetchOnline: true });
      setDetail(res);
      setAiResult(res?.aiAnalysis || null);
      setRecentHistory((prev) => {
        const next = [
          {
            term: res?.word || clean,
            lang: res?.lang || detectQueryLanguage(clean),
            meaning: res?.meaning || '',
            ts: Date.now()
          },
          ...prev.filter((p) => p.term.toLowerCase() !== String(res?.word || clean).toLowerCase())
        ];
        return next.slice(0, 20);
      });
    } catch {
      setDetail(LongmanEngine.lookupSuperDetailed(clean));
    } finally {
      setIsLoadingLookup(false);
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    performLookup(activeTerm);
  }, [isOpen, activeTerm, performLookup]);

  useEffect(() => {
    if (!isOpen) return;
    const trimmed = searchInput.trim();
    if (trimmed.length < 1) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(() => {
      setSuggestions(LongmanEngine.getSearchSuggestions(trimmed, 6));
    }, 120);
    return () => clearTimeout(timer);
  }, [searchInput, isOpen]);

  const playAudioSmart = useCallback((text, lang = 'en', mp3Url = '') => {
    if (!text && !mp3Url) return;
    if (mp3Url && /^https:\/\//i.test(mp3Url)) {
      try {
        if (audioRef.current) {
          audioRef.current.pause();
          audioRef.current = null;
        }
        const a = new Audio(mp3Url);
        audioRef.current = a;
        a.play().catch(() => {
          if (lang === 'zh') speakChineseWord(text, '', { bilingual: false });
          else if (lang === 'vi') speakVietnamese(text);
          else speakWord(text, { lang: 'en-US' });
        });
        return;
      } catch {}
    }
    if (lang === 'zh') {
      speakChineseWord(text, '', { bilingual: false });
    } else if (lang === 'vi') {
      speakVietnamese(text);
    } else {
      speakWord(text, { lang: 'en-US' });
    }
  }, []);

  const handleJumpToWord = useCallback((word) => {
    const clean = String(word || '').trim();
    if (!clean) return;
    setSearchInput(clean);
    setActiveTerm(clean);
    setSuggestions([]);
    setActiveTab('lookup');
  }, []);

  const handleSearchSubmit = (e) => {
    e?.preventDefault?.();
    const clean = searchInput.trim();
    if (!clean) return;
    setSuggestions([]);
    if (clean.toLowerCase() === activeTerm.toLowerCase()) {
      performLookup(clean);
    } else {
      setActiveTerm(clean);
    }
    setActiveTab('lookup');
  };

  const handleRunAiAnalyze = useCallback(async (modeOverride = aiMode, targetTerm = activeTerm, force = false) => {
    const clean = String(targetTerm || '').trim();
    if (!clean) return;
    setAiMode(modeOverride);
    setIsLoadingAi(true);
    setAiError('');
    try {
      const res = await LongmanEngine.aiAnalyzeWord(clean, {
        mode: modeOverride,
        existingEntry: detail?.isFound ? detail : null,
        force
      });
      setAiResult(res);
      setDetail((prev) => (prev ? { ...prev, aiAnalysis: res } : prev));
      addToast?.(`🤖 AI đã phân tích xong từ "${clean}"!`, 'success');
    } catch (err) {
      const msg = err?.message || 'Chưa thể gọi AI phân tích từ điển (kiểm tra đăng nhập / mạng).';
      setAiError(msg);
      addToast?.(msg, 'error');
    } finally {
      setIsLoadingAi(false);
    }
  }, [activeTerm, aiMode, detail, addToast]);

  const handleRunAudit = useCallback(async () => {
    setIsAuditing(true);
    try {
      const { enDb, zhDb } = await preloadLocalBilingualDatabases();
      const report = LongmanEngine.auditDictionaryQuality(enDb, zhDb, getLiveSystemSnapshot());
      setAuditReport(report);
      addToast?.(`🛡️ Đã kiểm duyệt ${report.enTotal.toLocaleString()} từ Anh & ${report.zhTotal.toLocaleString()} từ Trung!`, 'success');
    } catch {
      addToast?.('Không thể chạy kiểm duyệt từ điển.', 'error');
    } finally {
      setIsAuditing(false);
    }
  }, [addToast]);

  useEffect(() => {
    if (isOpen && activeTab === 'manager' && !auditReport && !isAuditing) {
      handleRunAudit();
    }
  }, [isOpen, activeTab, auditReport, isAuditing, handleRunAudit]);

  const fillEditorFromCurrent = useCallback((langOverride = null, sourceObj = null) => {
    const src = sourceObj || aiResult || detail || {};
    const targetLang = langOverride || (src.lang === 'zh' || (src.hanzi && !src.word) ? 'zh' : 'en');
    setEditorLang(targetLang);
    if (targetLang === 'zh') {
      const eq = src.chineseEquivalent || {};
      const ex = src.examples?.[0] || {};
      setEditorForm((prev) => ({
        ...prev,
        hanzi: src.hanzi || eq.hanzi || (detectQueryLanguage(activeTerm) === 'zh' ? activeTerm : ''),
        traditional: src.traditional || src.hanzi || eq.hanzi || '',
        pinyin: src.pinyin || eq.pinyin || '',
        hanViet: src.hanViet || eq.hanViet || '',
        meaning: src.meaningVi || src.meaning || eq.meaningVi || '',
        hsk: Number(String(src.hsk || '').replace(/\D+/g, '')) || 1,
        category: src.category || 'AI Biên Tập',
        strokes: Number(src.strokes) || 6,
        exampleZh: src.exampleZh || ex.orig || '',
        examplePinyin: src.examplePinyin || ex.pinyin || '',
        exampleVi: src.exampleVi || ex.vi || ''
      }));
    } else {
      const ex = src.examples?.[0] || {};
      setEditorForm((prev) => ({
        ...prev,
        word: src.word || activeTerm,
        ipa: src.ipa || src.ipaUs || src.ipaUk || '',
        meaning: src.meaningVi || src.meaning || '',
        type: src.partOfSpeech || src.type || 'Noun',
        level: src.level || (String(src.cefr || '').startsWith('C') ? 'L6' : String(src.cefr || '').startsWith('B2') ? 'L5' : String(src.cefr || '').startsWith('B1') ? 'L4' : 'L1'),
        example: src.example || ex.orig || '',
        exampleVi: src.exampleVi || ex.vi || ''
      }));
    }
    setActiveTab('manager');
  }, [activeTerm, aiResult, detail]);

  const handleSaveOverride = async (e) => {
    e?.preventDefault?.();
    if (!isAdmin) return;
    setIsSavingOverride(true);
    try {
      if (editorLang === 'zh') {
        if (!editorForm.hanzi.trim()) throw new Error('Vui lòng nhập Chữ Hán.');
        await adminApi.saveChinese({
          action: 'upsert',
          hanzi: editorForm.hanzi.trim(),
          traditional: editorForm.traditional.trim() || editorForm.hanzi.trim(),
          pinyin: editorForm.pinyin.trim(),
          hanViet: editorForm.hanViet.trim(),
          meaning: editorForm.meaning.trim(),
          hsk: Number(editorForm.hsk) || 1,
          category: editorForm.category.trim() || 'AI Biên Tập',
          strokes: Number(editorForm.strokes) || 6,
          exampleZh: editorForm.exampleZh.trim(),
          examplePinyin: editorForm.examplePinyin.trim(),
          exampleVi: editorForm.exampleVi.trim()
        });
        addToast?.(`👑 Đã lưu từ Trung "${editorForm.hanzi.trim()}" lên Cloudflare SQLite!`, 'success');
      } else {
        if (!editorForm.word.trim()) throw new Error('Vui lòng nhập từ Tiếng Anh.');
        await adminApi.saveVocab({
          action: 'upsert',
          word: editorForm.word.trim(),
          ipa: editorForm.ipa.trim(),
          meaning: editorForm.meaning.trim(),
          type: editorForm.type.trim() || 'Noun',
          level: editorForm.level || 'L1',
          example: editorForm.example.trim(),
          exampleVi: editorForm.exampleVi.trim()
        });
        addToast?.(`👑 Đã lưu từ Anh "${editorForm.word.trim()}" lên Cloudflare SQLite!`, 'success');
      }
      const nextSnap = await refreshLiveSystemSnapshot(true);
      setLiveSnap(nextSnap);
      await performLookup(editorLang === 'zh' ? editorForm.hanzi.trim() : editorForm.word.trim());
      handleRunAudit();
    } catch (err) {
      addToast?.(err?.message || 'Lưu từ điển thất bại.', 'error');
    } finally {
      setIsSavingOverride(false);
    }
  };

  const handleDeleteOverride = async (lang, id, label) => {
    if (!isAdmin || !id) return;
    try {
      if (lang === 'zh') await adminApi.deleteChineseOverride(id);
      else await adminApi.deleteVocabOverride(id);
      const nextSnap = await refreshLiveSystemSnapshot(true);
      setLiveSnap(nextSnap);
      addToast?.(`🗑️ Đã ẩn/xóa override "${label}".`, 'info');
      handleRunAudit();
    } catch (err) {
      addToast?.(err?.message || 'Xóa override thất bại.', 'error');
    }
  };

  const activeOverrides = useMemo(() => {
    const en = (liveSnap?.vocabOverrides || []).filter((o) => o && o.action !== 'delete').map((o) => ({ ...o, _lang: 'en' }));
    const zh = (liveSnap?.chineseOverrides || []).filter((o) => o && o.action !== 'delete').map((o) => ({ ...o, _lang: 'zh' }));
    return [...en, ...zh];
  }, [liveSnap]);

  const userGreetingName = currentUser?.displayName || currentUser?.name || '';

  if (!isOpen) return null;

  return (
    <ViewportModalPortal
      onClose={onClose}
      mobileSheet
      zIndexClass="z-[999930]"
      backdropClassName="bg-slate-950/88"
      className="cursor-pointer"
    >
      <div
        className="mobile-bottom-sheet viewport-modal-panel relative w-full sm:max-w-4xl bg-gradient-to-b from-slate-900 via-slate-900/95 to-slate-950 border-t-2 sm:border-2 border-cyan-500/45 rounded-t-[24px] sm:rounded-3xl p-3 sm:p-6 shadow-[0_0_60px_rgba(6,182,212,0.28)] space-y-3 sm:space-y-4 max-h-[92dvh] overflow-y-auto custom-scrollbar cursor-default pb-[max(env(safe-area-inset-bottom,0px),12px)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2.5 border-b border-slate-800 pb-2.5 sm:pb-3.5">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="p-2 sm:p-3 rounded-xl sm:rounded-2xl bg-gradient-to-br from-cyan-500/25 to-indigo-500/25 border border-cyan-400/40 text-cyan-200 shadow-lg shrink-0">
              <BookOpen className="h-4 w-4 sm:h-6 sm:w-6" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-xl font-black text-white tracking-tight truncate">
                TỪ ĐIỂN SONG NGỮ ANH–TRUNG–VIỆT
              </h2>
              <p className="hidden sm:block text-xs text-cyan-300 font-semibold truncate">
                1,500 Từ Anh 3D • 2,329 Từ Trung HSK 3.0 • Free Dictionary API • AI Quản Lý &amp; Kiểm Duyệt
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng từ điển"
            className="w-9 h-9 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition border border-slate-700 cursor-pointer shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Search Bar + Auto-complete */}
        <div className="relative">
          <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 sm:h-5 sm:w-5 text-cyan-400" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Nhập Anh (love), Trung (爱), Pinyin (ài) hoặc Việt (yêu thương)..."
                className="w-full pl-10 sm:pl-11 pr-3 py-2.5 sm:py-3 bg-slate-950/90 border border-slate-700 rounded-2xl text-white placeholder-slate-500 text-xs sm:text-sm font-semibold focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20 transition"
              />
            </div>
            <button
              type="submit"
              disabled={isLoadingLookup}
              className="px-4 sm:px-5 py-2.5 sm:py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-black text-xs sm:text-sm rounded-2xl hover:brightness-110 transition shadow-lg inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60 shrink-0"
            >
              {isLoadingLookup ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
              <span className="hidden sm:inline">TRA CỨU</span>
            </button>
          </form>

          {suggestions.length > 0 && document.activeElement?.tagName === 'INPUT' && (
            <div className="absolute left-0 right-0 top-full mt-1.5 z-30 rounded-2xl bg-slate-900 border border-cyan-500/40 shadow-2xl overflow-hidden divide-y divide-slate-800">
              {suggestions.map((sg) => (
                <button
                  key={`${sg.lang}-${sg.word}`}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleJumpToWord(sg.word);
                  }}
                  className="w-full px-3.5 py-2 flex items-center justify-between gap-2 text-left hover:bg-slate-800/80 transition cursor-pointer"
                >
                  <div className="min-w-0">
                    <span className="text-xs sm:text-sm font-black text-white">{sg.word}</span>
                    <span className="ml-2 text-[11px] text-slate-300 truncate">{sg.meaning}</span>
                  </div>
                  <span className="px-2 py-0.5 rounded-md bg-slate-800 border border-slate-700 text-[10px] font-bold text-cyan-300 shrink-0">
                    {sg.badge}
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* Quick Pills — Sleek single-row horizontal strip on mobile, wrap on sm+ */}
          <div className="flex sm:flex-wrap items-center gap-1.5 mt-2 overflow-x-auto no-scrollbar pb-0.5">
            <span className="text-[10px] font-bold text-slate-400 mr-0.5 shrink-0">Gợi ý:</span>
            {QUICK_SEED_TERMS.map((q) => (
              <button
                key={q.label}
                type="button"
                onClick={() => handleJumpToWord(q.label)}
                className={`px-2.5 py-1 sm:py-0.5 rounded-full text-[11px] font-bold border transition cursor-pointer whitespace-nowrap shrink-0 ${
                  activeTerm.toLowerCase() === q.label.toLowerCase()
                    ? 'bg-cyan-500/25 border-cyan-400/50 text-cyan-200'
                    : 'bg-slate-900/90 border-slate-700 text-slate-300 hover:border-cyan-500/40 hover:text-white'
                }`}
              >
                {q.label}
              </button>
            ))}
          </div>
        </div>

        {/* Navigation Tabs — EXACT 6 EVEN (2x3 mobile / 3x2 tablet / 6x1 desktop) */}
        <div data-even-grid="true" className="grid grid-cols-2 lg:grid-cols-6 gap-1.5 p-1.5 rounded-2xl bg-slate-950/90 border border-slate-800">
          {[
            { id: 'lookup', label: 'Tra Cứu', icon: BookOpen },
            { id: 'translate', label: 'Dịch (HY↔VI)', icon: Globe },
            { id: 'ai', label: 'AI Phân Tích', icon: Sparkles },
            { id: 'manager', label: isAdmin ? 'AI Quản Trị' : 'Kiểm Duyệt', icon: ShieldCheck },
            { id: 'history', label: `Lịch Sử (${recentHistory.length})`, icon: History }
          ].map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`w-full py-2 px-2.5 rounded-xl text-[11px] sm:text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition ${
                  active
                    ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white shadow'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{t.label}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              onClose?.();
              openStudyClockStudio({ subjectId: 'english', tab: 'clock' });
            }}
            className="w-full py-2 px-2.5 rounded-xl text-[11px] sm:text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition bg-amber-500/15 hover:bg-amber-500/30 border border-amber-400/35 text-amber-200"
          >
            <Clock className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">Đồng Hồ 3D</span>
          </button>
        </div>

        {/* TAB 1: DETAILED BILINGUAL LOOKUP */}
        {activeTab === 'lookup' && (
          <div className="space-y-4">
            {isLoadingLookup && !detail ? (
              <div className="p-8 rounded-2xl bg-slate-950/70 border border-slate-800 flex items-center justify-center gap-2 text-cyan-300 text-sm font-bold">
                <Loader2 className="h-5 w-5 animate-spin" />
                Đang đối chiếu kho nội bộ &amp; từ điển trực tuyến...
              </div>
            ) : detail && !detail.isFound ? (
              <div className="p-5 sm:p-6 rounded-2xl bg-amber-950/25 border border-amber-500/40 space-y-3">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="h-6 w-6 text-amber-400 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h3 className="text-base font-black text-amber-200">
                      Chưa tìm thấy "{detail.word}" trong kho offline &amp; API
                    </h3>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Hệ thống áp dụng nguyên tắc <strong>không bịa đặt phiên âm/định nghĩa giả</strong>. Bạn có thể bấm nút bên dưới để nhờ <strong>AI Gia Sư Từ Điển</strong> biên tập nghĩa Anh–Trung–Việt chuẩn xác{isAdmin ? ' rồi lưu thẳng lên Cloudflare SQLite.' : '.'}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('ai');
                      handleRunAiAnalyze('enrich', detail.word, true);
                    }}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-fuchsia-500 to-cyan-500 text-white font-black text-xs inline-flex items-center gap-1.5 cursor-pointer hover:brightness-110"
                  >
                    <Wand2 className="h-4 w-4" />
                    AI Biên Tập &amp; Giải Nghĩa "{detail.word}"
                  </button>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => fillEditorFromCurrent(detectQueryLanguage(detail.word) === 'zh' ? 'zh' : 'en', { word: detail.word })}
                      className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <PlusCircle className="h-4 w-4" />
                      Thêm Thủ Công Vào SQLite
                    </button>
                  )}
                </div>
              </div>
            ) : detail ? (
              <div className="space-y-4">
                {/* Main Identity Card */}
                <div className="rounded-2xl bg-slate-950/70 border border-slate-800 p-4 sm:p-5 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800/80 pb-3.5">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-2xl sm:text-3xl font-black text-white tracking-wide">
                          {detail.lang === 'zh' ? detail.hanzi : detail.word}
                        </span>
                        {detail.cefr && (
                          <span className="px-2 py-0.5 rounded-lg bg-cyan-950 border border-cyan-500/40 text-cyan-300 font-bold text-[11px]">
                            {detail.cefr}
                          </span>
                        )}
                        {detail.type && (
                          <span className="px-2 py-0.5 rounded-lg bg-amber-950 border border-amber-500/40 text-amber-300 font-bold text-[11px]">
                            {detail.type}
                          </span>
                        )}
                        <span className="px-2 py-0.5 rounded-lg bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 font-bold text-[10px]">
                          {detail.completenessScore}% đầy đủ
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        {detail.lang === 'zh' ? (
                          <>
                            <span className="font-pinyin font-bold text-purple-300">{detail.pinyin}</span>
                            {detail.viPhonetic && (
                              <span className="px-2 py-0.5 rounded bg-pink-500/20 border border-pink-400/40 text-pink-200 font-black">
                                🗣️ Đọc Việt: {detail.viPhonetic}
                              </span>
                            )}
                            {detail.hanViet && (
                              <span className="px-2 py-0.5 rounded bg-amber-950/70 border border-amber-500/35 text-amber-200 font-bold">
                                Hán–Việt: {detail.hanViet}
                              </span>
                            )}
                            {detail.radical && (
                              <span className="text-slate-300">
                                Bộ thủ: <strong className="text-white">{detail.radical}</strong> • {detail.strokes || '?'} nét
                              </span>
                            )}
                          </>
                        ) : (
                          <>
                            {detail.ipa && <span className="font-ipa font-bold text-purple-300">{detail.ipa}</span>}
                            {detail.ipaUk && detail.ipaUk !== detail.ipa && (
                              <span className="text-slate-300 font-ipa">UK: {detail.ipaUk}</span>
                            )}
                            {detail.viPhonetic && (
                              <span className="px-2 py-0.5 rounded bg-emerald-950/60 border border-emerald-500/30 text-emerald-300 font-semibold">
                                Gợi đọc: {detail.viPhonetic}
                              </span>
                            )}
                          </>
                        )}
                      </div>

                      <div className="text-[10px] text-slate-400 flex flex-wrap items-center gap-2">
                        <span>Nguồn: <strong className="text-cyan-300">{detail.source}</strong></span>
                        {detail.lemmatizedFrom && (
                          <span>(đưa về gốc từ từ "{detail.lemmatizedFrom}")</span>
                        )}
                        {isLoadingLookup && <Loader2 className="h-3 w-3 animate-spin text-cyan-400" />}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          playAudioSmart(
                            detail.lang === 'zh' ? detail.hanzi : detail.word,
                            detail.lang,
                            detail.audioUrl
                          )
                        }
                        className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-black text-xs hover:brightness-110 transition shadow-md inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Volume2 className="h-4 w-4" />
                        <span>{detail.audioUrl ? 'Phát Âm Gốc' : 'Phát Âm'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab('ai');
                          handleRunAiAnalyze('enrich', detail.word, false);
                        }}
                        className="px-3 py-2 rounded-xl bg-fuchsia-500/20 hover:bg-fuchsia-500/30 border border-fuchsia-400/40 text-fuchsia-200 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>AI Phân Tích</span>
                      </button>
                      <CopyVocabButton
                        text={`${detail.word} ${detail.ipa || detail.pinyin || ''} — ${detail.meaning || detail.longmanDefinition || ''}`}
                        addToast={addToast}
                        className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 cursor-pointer"
                        iconClassName="h-3.5 w-3.5"
                        title="Sao chép mục từ"
                      />
                    </div>
                  </div>

                  {/* Ultra-Detailed Chinese -> Vietnamese Phonetic Coach */}
                  {detail.lang === 'zh' && detail.pinyin && (
                    <ChineseViReadingCard
                      hanzi={detail.hanzi}
                      pinyin={detail.pinyin}
                      meaning={detail.meaning}
                      compact
                    />
                  )}

                  {/* Vietnamese Meaning */}
                  {detail.meaning && (
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="text-[10px] font-black text-amber-400 uppercase tracking-wider">
                          🇻🇳 Nghĩa Tiếng Việt
                        </div>
                        <button
                          type="button"
                          onClick={() => speakVietnamese(detail.meaning)}
                          className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/40 text-emerald-200 font-black text-[10.5px] inline-flex items-center gap-1 cursor-pointer transition"
                          title="Nghe đọc nghĩa tiếng Việt"
                        >
                          <Volume2 className="h-3 w-3" />
                          <span>Nghe nghĩa</span>
                        </button>
                      </div>
                      <div className="text-base sm:text-lg font-black text-amber-200">{detail.meaning}</div>
                    </div>
                  )}

                  {/* Cross-Language Equivalent Bridge EN ↔ ZH */}
                  {(detail.chineseEquivalent?.hanzi || detail.englishEquivalent?.word) && (
                    <div className="rounded-2xl bg-gradient-to-r from-indigo-950/70 to-cyan-950/60 border border-cyan-500/35 p-3 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <ArrowRightLeft className="h-4 w-4 text-cyan-300 shrink-0" />
                        {detail.chineseEquivalent?.hanzi ? (
                          <div className="text-xs sm:text-sm min-w-0">
                            <span className="text-slate-400 font-bold mr-1.5">Tương đương tiếng Trung:</span>
                            <button
                              type="button"
                              onClick={() => handleJumpToWord(detail.chineseEquivalent.hanzi)}
                              className="font-black text-white hover:text-cyan-300 underline decoration-cyan-500/50 cursor-pointer"
                            >
                              {detail.chineseEquivalent.hanzi}
                            </button>
                            <span className="ml-2 font-pinyin text-cyan-300 font-bold">{detail.chineseEquivalent.pinyin}</span>
                            {detail.chineseEquivalent.hanViet && (
                              <span className="ml-2 text-pink-200 text-xs">({detail.chineseEquivalent.hanViet})</span>
                            )}
                          </div>
                        ) : (
                          <div className="text-xs sm:text-sm min-w-0">
                            <span className="text-slate-400 font-bold mr-1.5">Tương đương tiếng Anh:</span>
                            <button
                              type="button"
                              onClick={() => handleJumpToWord(detail.englishEquivalent.word)}
                              className="font-black text-white hover:text-cyan-300 underline decoration-cyan-500/50 cursor-pointer"
                            >
                              {detail.englishEquivalent.word}
                            </button>
                            {detail.englishEquivalent.ipa && (
                              <span className="ml-2 font-ipa text-purple-300">{detail.englishEquivalent.ipa}</span>
                            )}
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          detail.chineseEquivalent?.hanzi
                            ? playAudioSmart(detail.chineseEquivalent.hanzi, 'zh')
                            : playAudioSmart(detail.englishEquivalent.word, 'en')
                        }
                        className="px-2.5 py-1 rounded-lg bg-slate-900/90 border border-cyan-400/35 text-[11px] font-bold text-cyan-200 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Volume2 className="h-3 w-3" />
                        Nghe
                      </button>
                    </div>
                  )}

                  {/* English Definition & Multi-POS Senses */}
                  {detail.senses?.length > 0 ? (
                    <div className="space-y-2">
                      <div className="text-[10px] font-black text-cyan-400 uppercase tracking-wider">
                        📖 Các Lớp Nghĩa Theo Từ Loại ({detail.senses.length})
                      </div>
                      <div className="space-y-1.5 max-h-[240px] overflow-y-auto pr-1">
                        {detail.senses.map((s, idx) => (
                          <div key={idx} className="rounded-xl bg-slate-900/80 border border-slate-800 p-2.5 text-xs space-y-1">
                            <div className="flex items-start gap-2">
                              <span className="px-1.5 py-0.5 rounded bg-indigo-500/20 border border-indigo-400/35 text-indigo-200 font-bold text-[10px] uppercase shrink-0">
                                {s.pos || 'sense'}
                              </span>
                              <span className="text-slate-100 leading-relaxed">{s.definition}</span>
                            </div>
                            {s.example && (
                              <p className="text-[11px] italic text-purple-200 pl-1">“{s.example}”</p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : detail.longmanDefinition ? (
                    <div className="space-y-1">
                      <div className="text-[10px] font-black text-cyan-400 uppercase tracking-wider">
                        📖 Định Nghĩa Chuẩn / Ghi Chú Sử Dụng
                      </div>
                      <div className="text-xs sm:text-sm italic text-slate-200 bg-slate-900/80 p-3 rounded-xl border border-slate-800">
                        {detail.longmanDefinition}
                      </div>
                    </div>
                  ) : null}

                  {/* Etymology / Origin */}
                  {detail.origin && (
                    <div className="text-[11px] text-indigo-200 bg-indigo-950/40 border border-indigo-500/30 rounded-xl p-2.5">
                      <strong className="text-indigo-300">Từ nguyên:</strong> {detail.origin}
                    </div>
                  )}

                  {/* Context Example */}
                  {detail.example && (
                    <div className="space-y-1">
                      <div className="text-[10px] font-black text-purple-400 uppercase tracking-wider">
                        💬 Ví Dụ Ngữ Cảnh
                      </div>
                      <div className="p-3 rounded-xl bg-slate-900/80 border border-purple-500/30 space-y-1">
                        <p className="text-sm font-bold text-purple-100">{detail.example}</p>
                        {detail.examplePinyin && (
                          <p className="text-xs font-pinyin text-cyan-300">{detail.examplePinyin}</p>
                        )}
                        {detail.examplePinyin && (
                          <p className="text-xs font-bold text-pink-300">
                            🗣️ Đọc Việt: {detail.exampleViPhonetic || convertPinyinSentenceToVi(detail.examplePinyin, { hanziContext: detail.example || '' })}
                          </p>
                        )}
                        {detail.exampleVi && (
                          <p className="text-xs text-slate-300">➔ {detail.exampleVi}</p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Collocations / Synonyms / Antonyms / Word Family */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {detail.collocations?.length > 0 && (
                      <div className="space-y-1.5">
                        <div className="text-[10px] font-black text-teal-400 uppercase tracking-wider">
                          🔗 Cụm Từ Đi Kèm (Collocations)
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {detail.collocations.slice(0, 8).map((c, i) => (
                            <span key={`${c}-${i}`} className="text-[11px] font-semibold px-2 py-0.5 rounded-lg bg-teal-950/75 border border-teal-500/35 text-teal-200">
                              {c}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {(detail.synonyms?.length > 0 || detail.antonyms?.length > 0) && (
                      <div className="space-y-1.5">
                        <div className="text-[10px] font-black text-pink-400 uppercase tracking-wider">
                          ✨ Đồng Nghĩa / Trái Nghĩa
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {detail.synonyms?.slice(0, 8).map((s) => (
                            <button
                              key={`syn-${s}`}
                              type="button"
                              onClick={() => handleJumpToWord(s)}
                              className="text-[11px] font-semibold px-2 py-0.5 rounded-lg bg-emerald-950/75 border border-emerald-500/35 text-emerald-200 hover:bg-emerald-900/70 cursor-pointer"
                            >
                              ≈ {s}
                            </button>
                          ))}
                          {detail.antonyms?.slice(0, 6).map((a) => (
                            <button
                              key={`ant-${a}`}
                              type="button"
                              onClick={() => handleJumpToWord(a)}
                              className="text-[11px] font-semibold px-2 py-0.5 rounded-lg bg-rose-950/75 border border-rose-500/35 text-rose-200 hover:bg-rose-900/70 cursor-pointer"
                            >
                              ≠ {a}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {detail.wordFamily?.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="font-black text-slate-400 uppercase text-[10px]">Họ từ:</span>
                      {detail.wordFamily.map((wf) => (
                        <button
                          key={wf}
                          type="button"
                          onClick={() => handleJumpToWord(wf)}
                          className="px-2 py-0.5 rounded-md bg-slate-800 hover:bg-cyan-500/20 border border-slate-700 text-slate-200 font-semibold cursor-pointer"
                        >
                          {wf}
                        </button>
                      ))}
                    </div>
                  )}

                  {detail.hint && (
                    <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-500/35 text-amber-200 text-xs leading-relaxed">
                      <strong className="text-amber-300">
                        💡 Mẹo Ghi Nhớ{userGreetingName ? ` cho ${userGreetingName}` : ''}:
                      </strong>{' '}
                      {detail.hint}
                    </div>
                  )}

                  {detail.sourceUrls?.length > 0 && (
                    <div className="flex flex-wrap gap-2 text-[10px] text-slate-400">
                      {detail.sourceUrls.map((u) => (
                        <a
                          key={u}
                          href={u}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-cyan-400 hover:underline"
                        >
                          <ExternalLink className="h-3 w-3" />
                          Nguồn đối chiếu
                        </a>
                      ))}
                    </div>
                  )}
                </div>

                {/* Deep 20 Examples + Structures + Academic Profile */}
                {detail.deepBundle && detail.rawEntry && (
                  <VocabDeepExamplesPanel
                    lang={detail.lang}
                    item={detail.rawEntry}
                    addToast={addToast}
                    compactDefault={true}
                  />
                )}
              </div>
            ) : null}
          </div>
        )}

        {/* TAB 2: MULTI-LANGUAGE TRANSLATOR & ARMENIAN (hy <-> vi) HUB */}
        {activeTab === 'translate' && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-slate-950/80 border border-emerald-500/35 p-4 space-y-3.5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-black text-white flex items-center gap-1.5">
                    <Globe className="h-4 w-4 text-emerald-400" />
                    Trình Dịch Đa Ngôn Ngữ &amp; Liên Kết Google Dịch
                  </h3>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Tích hợp sẵn cặp <strong className="text-emerald-300">🇦🇲 Armenia (hy) ↔ 🇻🇳 Tiếng Việt (vi)</strong> cùng 15 ngôn ngữ. Google Dịch chặn nhúng <code>&lt;iframe&gt;</code> nên hệ thống dịch trực tiếp bằng AI + mở thẳng Google Dịch 1 chạm.
                  </p>
                </div>
                <a
                  href={buildGoogleTranslateUrl(trInput, trSourceLang, trTargetLang)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-xl bg-blue-500/20 hover:bg-blue-500/30 border border-blue-400/45 text-blue-200 font-bold text-xs inline-flex items-center gap-1.5 shrink-0"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Mở Google Dịch
                </a>
              </div>

              {/* Quick Language Presets */}
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: '🇦🇲 Armenia → 🇻🇳 Việt', sl: 'hy', tl: 'vi' },
                  { label: '🇻🇳 Việt → 🇦🇲 Armenia', sl: 'vi', tl: 'hy' },
                  { label: '🇬🇧 Anh → 🇻🇳 Việt', sl: 'en', tl: 'vi' },
                  { label: '🇨🇳 Trung → 🇻🇳 Việt', sl: 'zh-CN', tl: 'vi' },
                  { label: '🌐 Tự phát hiện → 🇻🇳 Việt', sl: 'auto', tl: 'vi' }
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setTrSourceLang(preset.sl);
                      setTrTargetLang(preset.tl);
                      setTrResult(null);
                      setTrError('');
                    }}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold border cursor-pointer transition ${
                      trSourceLang === preset.sl && trTargetLang === preset.tl
                        ? 'bg-emerald-500/25 border-emerald-400 text-emerald-100'
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-emerald-400/40'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              {/* Language Selectors & Swap */}
              <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-2 items-center">
                <select
                  aria-label="Ngôn ngữ nguồn"
                  value={trSourceLang}
                  onChange={(e) => setTrSourceLang(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold text-white"
                >
                  {TRANSLATOR_LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.flag} {l.label} ({l.native})
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => {
                    if (trSourceLang === 'auto') {
                      setTrSourceLang(trTargetLang);
                      setTrTargetLang('vi');
                    } else {
                      const prevSl = trSourceLang;
                      setTrSourceLang(trTargetLang);
                      setTrTargetLang(prevSl);
                    }
                    if (trResult?.translatedText) {
                      setTrInput(trResult.translatedText);
                    }
                    setTrResult(null);
                  }}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-cyan-300 font-bold flex items-center justify-center cursor-pointer"
                  title="Đảo chiều ngôn ngữ"
                >
                  <ArrowRightLeft className="h-4 w-4" />
                </button>
                <select
                  aria-label="Ngôn ngữ đích"
                  value={trTargetLang}
                  onChange={(e) => setTrTargetLang(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold text-white"
                >
                  {TRANSLATOR_LANGUAGES.filter((l) => l.code !== 'auto').map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.flag} {l.label} ({l.native})
                    </option>
                  ))}
                </select>
              </div>

              {/* Dual Translation Boxes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <textarea
                    rows={4}
                    value={trInput}
                    onChange={(e) => setTrInput(e.target.value)}
                    placeholder={
                      trSourceLang === 'hy'
                        ? 'Nhập tiếng Armenia (VD: Բարև, Շնորհակալություն)...'
                        : 'Nhập văn bản cần dịch (tối đa 1,500 ký tự)...'
                    }
                    className="w-full p-3 rounded-2xl bg-slate-900 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400 resize-none"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[10px] text-slate-500">{trInput.length}/1500 ký tự</span>
                    <div className="flex items-center gap-1.5">
                      {trInput && (
                        <button
                          type="button"
                          onClick={() => {
                            setTrInput('');
                            setTrResult(null);
                            setTrError('');
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] font-bold text-slate-300 cursor-pointer"
                        >
                          Xóa
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={isTranslating}
                        onClick={() => handleRunTranslate()}
                        className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 font-black text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        {isTranslating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Globe className="h-3.5 w-3.5" />}
                        Dịch Ngay
                      </button>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-3 flex flex-col justify-between min-h-[120px] space-y-2">
                  {isTranslating ? (
                    <div className="flex items-center justify-center gap-2 text-xs text-emerald-300 font-bold h-full py-6">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Đang dịch...
                    </div>
                  ) : trError ? (
                    <div className="text-xs text-rose-200 space-y-2">
                      <p>{trError}</p>
                      <a
                        href={buildGoogleTranslateUrl(trInput, trSourceLang, trTargetLang)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-blue-300 font-bold hover:underline"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Mở ngay trên Google Dịch (giữ nguyên văn bản)
                      </a>
                    </div>
                  ) : trResult ? (
                    <>
                      <div className="space-y-1.5">
                        <div className="text-base font-black text-white leading-snug break-words">
                          {trResult.translatedText}
                        </div>
                        {trResult.sourceRomanization && (
                          <div className="text-[11px] text-cyan-300 font-mono space-y-0.5">
                            <div>Đọc gốc: {trResult.sourceRomanization}</div>
                            {(trSourceLang === 'zh-CN' || /[\u4e00-\u9fff]/.test(trInput)) && (
                              <div className="text-pink-300 font-sans font-bold">
                                🗣️ Đọc Việt gốc: {convertPinyinSentenceToVi(trResult.sourceRomanization, { hanziContext: trInput })}
                              </div>
                            )}
                          </div>
                        )}
                        {trResult.targetRomanization && (
                          <div className="text-[11px] text-emerald-300 font-mono space-y-0.5">
                            <div>Đọc dịch: {trResult.targetRomanization}</div>
                            {(trTargetLang === 'zh-CN' || /[\u4e00-\u9fff]/.test(trResult.translatedText || '')) && (
                              <div className="text-pink-300 font-sans font-bold">
                                🗣️ Đọc Việt dịch: {convertPinyinSentenceToVi(trResult.targetRomanization, { hanziContext: trResult.translatedText || '' })}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800">
                        <span className="text-[10px] text-slate-400">
                          Nguồn: {trResult.model}
                        </span>
                        <CopyVocabButton
                          text={trResult.translatedText}
                          addToast={addToast}
                          label="Chép bản dịch"
                          copiedLabel="Đã chép!"
                          className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[10px] font-bold text-slate-200 inline-flex items-center gap-1 cursor-pointer"
                          iconClassName="h-3 w-3"
                        />
                      </div>
                    </>
                  ) : (
                    <div className="text-xs text-slate-500 my-auto text-center py-6">
                      Bản dịch, phiên âm cách đọc &amp; phân tích từng từ sẽ hiển thị tại đây.
                    </div>
                  )}
                </div>
              </div>

              {/* Chinese -> Vietnamese Ultra-Detailed Coach for Translator Result */}
              {trResult &&
                ((trTargetLang === 'zh-CN' && trResult.targetRomanization) ||
                  (trSourceLang === 'zh-CN' && trResult.sourceRomanization)) && (
                  <ChineseViReadingCard
                    hanzi={trTargetLang === 'zh-CN' ? trResult.translatedText : trInput}
                    pinyin={trTargetLang === 'zh-CN' ? trResult.targetRomanization : trResult.sourceRomanization}
                    compact
                    showQuickRules={false}
                  />
                )}

              {/* Word-by-word breakdown / Alternatives / Notes */}
              {trResult && (trResult.wordBreakdown?.length > 0 || trResult.alternatives?.length > 0 || trResult.notes?.length > 0) && (
                <div className="space-y-2 pt-2 border-t border-slate-800 text-xs">
                  {trResult.wordBreakdown?.length > 0 && (
                    <div className="space-y-1">
                      <div className="text-[10px] font-black text-cyan-300 uppercase">Tách Từ &amp; Nghĩa Từng Chữ</div>
                      <div className="flex flex-wrap gap-1.5">
                        {trResult.wordBreakdown.map((w, i) => {
                          const zhViRead =
                            w.romanization && /[\u4e00-\u9fff]/.test(String(w.token || ''))
                              ? convertPinyinSentenceToVi(w.romanization, { hanziContext: w.token })
                              : '';
                          return (
                            <span key={i} className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-[11px]">
                              <strong className="text-white">{w.token}</strong>
                              {w.romanization && <span className="text-cyan-300 font-mono ml-1">({w.romanization})</span>}
                              {zhViRead && <span className="text-pink-300 font-bold ml-1">🗣️ {zhViRead}</span>}
                              <span className="text-amber-200 ml-1">= {w.meaningVi}</span>
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  )}
                  {trResult.alternatives?.length > 0 && (
                    <div className="text-[11px] text-slate-300">
                      <strong className="text-purple-300">Cách diễn đạt khác:</strong> {trResult.alternatives.join(' • ')}
                    </div>
                  )}
                  {trResult.notes?.length > 0 && (
                    <div className="text-[11px] text-amber-200 space-y-0.5">
                      {trResult.notes.map((n, i) => <div key={i}>• {n}</div>)}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Armenian <-> Vietnamese Quick Pocket Dictionary (16 verified offline phrases) */}
            <div className="rounded-2xl bg-slate-950/80 border border-slate-800 p-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-xs sm:text-sm font-black text-white">
                  🇦🇲 Từ Điển Bỏ Túi Armenia (Հայերեն) ↔ 🇻🇳 Tiếng Việt (16 Cụm Dùng Offline Ngay)
                </h4>
                <a
                  href="https://translate.google.com/?hl=vi&sl=hy&tl=vi&op=translate"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] font-bold text-blue-300 hover:underline inline-flex items-center gap-1"
                >
                  <ExternalLink className="h-3 w-3" />
                  Link gốc hy → vi
                </a>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {ARMENIAN_VI_STARTER_DICT.map((item) => (
                  <button
                    key={item.hy}
                    type="button"
                    onClick={() => {
                      setTrSourceLang('hy');
                      setTrTargetLang('vi');
                      setTrInput(item.hy);
                      handleRunTranslate(item.hy, 'hy', 'vi');
                    }}
                    className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-emerald-400/45 text-left transition cursor-pointer"
                  >
                    <div className="text-xs font-black text-white truncate">{item.hy}</div>
                    <div className="text-[10px] font-mono text-cyan-300 truncate">{item.roman}</div>
                    <div className="text-[11px] text-amber-200 font-semibold truncate">{item.vi}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: AI ANALYZE, COMPARE & MNEMONIC */}
        {activeTab === 'ai' && (
          <div className="space-y-3">
            <div className="rounded-2xl bg-slate-950/80 border border-fuchsia-500/35 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-black text-white flex items-center gap-1.5">
                    <Sparkles className="h-4 w-4 text-fuchsia-400" />
                    AI Biên Tập &amp; Phân Tích Sâu: <span className="text-cyan-300">"{activeTerm}"</span>
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Sử dụng Cloudflare Workers AI để đối chiếu Anh–Trung–Việt, tìm từ dễ nhầm, bẫy người Việt và chấm điểm chất lượng mục từ.
                  </p>
                </div>
                {isAdmin && aiResult && (
                  <button
                    type="button"
                    onClick={() => fillEditorFromCurrent(aiResult.lang, aiResult)}
                    className="px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/45 text-amber-200 font-bold text-xs inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Save className="h-3.5 w-3.5" />
                    Nạp Vào Form Admin Lưu SQLite
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { id: 'enrich', label: '✨ Biên Tập Đủ' },
                  { id: 'compare', label: '⚖️ So Sánh Dễ Nhầm' },
                  { id: 'mnemonic', label: '🧠 Mẹo Nhớ Nhanh' },
                  { id: 'audit', label: '🛡️ Chấm Điểm Lỗi' }
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    disabled={isLoadingAi}
                    onClick={() => handleRunAiAnalyze(m.id, activeTerm, true)}
                    className={`py-2 px-2.5 rounded-xl text-[11px] font-black border cursor-pointer transition disabled:opacity-50 ${
                      aiMode === m.id && aiResult
                        ? 'bg-fuchsia-500/25 border-fuchsia-400 text-fuchsia-100'
                        : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-cyan-400/50'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              {isLoadingAi && (
                <div className="p-6 rounded-xl bg-slate-900/70 border border-slate-800 flex items-center justify-center gap-2 text-fuchsia-300 text-xs font-bold">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Workers AI đang phân tích song ngữ Anh – Trung – Việt...
                </div>
              )}

              {aiError && !isLoadingAi && (
                <div className="p-3 rounded-xl bg-rose-950/50 border border-rose-500/40 text-xs text-rose-200">
                  {aiError}
                </div>
              )}

              {aiResult && !isLoadingAi && (
                <div className="space-y-3 rounded-2xl bg-slate-900/80 border border-slate-800 p-4 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-black text-white">{aiResult.word}</span>
                      {aiResult.ipa && <span className="font-ipa text-purple-300">{aiResult.ipa}</span>}
                      {aiResult.pinyin && <span className="font-pinyin text-cyan-300">{aiResult.pinyin}</span>}
                      {aiResult.cefr && (
                        <span className="px-2 py-0.5 rounded bg-cyan-950 border border-cyan-500/40 text-cyan-200 font-bold text-[10px]">
                          {aiResult.cefr}
                        </span>
                      )}
                      {aiResult.hsk && (
                        <span className="px-2 py-0.5 rounded bg-pink-950 border border-pink-500/40 text-pink-200 font-bold text-[10px]">
                          {aiResult.hsk}
                        </span>
                      )}
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 font-bold text-[10px]">
                      Điểm chất lượng: {aiResult.qualityScore}/100
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {aiResult.meaningVi && (
                      <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800">
                        <div className="text-[10px] font-black text-amber-400 uppercase">Nghĩa Việt</div>
                        <div className="text-sm font-bold text-amber-100 mt-0.5">{aiResult.meaningVi}</div>
                      </div>
                    )}
                    {(aiResult.chineseEquivalent?.hanzi || aiResult.englishEquivalent?.word) && (
                      <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800">
                        <div className="text-[10px] font-black text-cyan-400 uppercase">Đối chiếu song ngữ</div>
                        <div className="text-xs font-bold text-white mt-0.5">
                          {aiResult.chineseEquivalent?.hanzi
                            ? `${aiResult.chineseEquivalent.hanzi} (${aiResult.chineseEquivalent.pinyin}) • ${aiResult.chineseEquivalent.hanViet}`
                            : `${aiResult.englishEquivalent.word} ${aiResult.englishEquivalent.ipa}`}
                        </div>
                      </div>
                    )}
                  </div>

                  {aiResult.englishDefinition && (
                    <p className="italic text-slate-200">"{aiResult.englishDefinition}"</p>
                  )}

                  {aiResult.etymology && (
                    <div className="text-indigo-200"><strong className="text-indigo-300">Từ nguyên:</strong> {aiResult.etymology}</div>
                  )}

                  {aiResult.examples?.length > 0 && (
                    <div className="space-y-1.5">
                      <div className="text-[10px] font-black text-purple-300 uppercase">Ví dụ song ngữ AI</div>
                      {aiResult.examples.map((ex, i) => (
                        <div key={i} className="p-2 rounded-lg bg-slate-950/70 border border-slate-800 space-y-0.5">
                          <div className="font-bold text-white">{ex.orig}</div>
                          {ex.pinyin && <div className="font-pinyin text-cyan-300">{ex.pinyin}</div>}
                          <div className="text-slate-300">➔ {ex.vi}</div>
                        </div>
                      ))}
                    </div>
                  )}

                  {aiResult.viTraps?.length > 0 && (
                    <div className="p-2.5 rounded-xl bg-amber-950/35 border border-amber-500/35 space-y-1">
                      <div className="text-[10px] font-black text-amber-300 uppercase">Bẫy người Việt / Lưu ý phân biệt</div>
                      <ul className="list-disc list-inside text-amber-100 space-y-0.5">
                        {aiResult.viTraps.map((t, i) => <li key={i}>{t}</li>)}
                      </ul>
                    </div>
                  )}

                  {aiResult.mnemonic && (
                    <div className="p-2.5 rounded-xl bg-fuchsia-950/35 border border-fuchsia-500/35 text-fuchsia-100">
                      <strong className="text-fuchsia-300">Mẹo ghi nhớ:</strong> {aiResult.mnemonic}
                    </div>
                  )}

                  {aiResult.qualityIssues?.length > 0 && (
                    <div className="p-2.5 rounded-xl bg-rose-950/35 border border-rose-500/35 space-y-1">
                      <div className="text-[10px] font-black text-rose-300 uppercase">Lỗi phát hiện khi kiểm duyệt</div>
                      <ul className="list-disc list-inside text-rose-100 space-y-0.5">
                        {aiResult.qualityIssues.map((iss, i) => <li key={i}>{iss}</li>)}
                      </ul>
                    </div>
                  )}

                  <div className="text-[10px] text-slate-500">
                    Mô hình: {aiResult.model} • Chế độ: {aiResult.mode}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: AI DICTIONARY MANAGER & QUALITY AUDITOR */}
        {activeTab === 'manager' && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-slate-950/80 border border-cyan-500/35 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-black text-white flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4 text-emerald-400" />
                    Trung Tâm Kiểm Duyệt &amp; Sức Khỏe Từ Điển Song Ngữ
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Quét trực tiếp dữ liệu nội bộ (EN + ZH) và các bản ghi SQLite Admin Live Override.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleRunAudit}
                  disabled={isAuditing}
                  className="px-3 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/45 text-cyan-200 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${isAuditing ? 'animate-spin' : ''}`} />
                  Quét Lại Ngay
                </button>
              </div>

              {auditReport && (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/35">
                      <div className="text-[10px] font-bold text-emerald-300 uppercase">Điểm Sức Khỏe</div>
                      <div className="text-xl font-black text-white">{auditReport.healthScore}%</div>
                    </div>
                    <div className="p-3 rounded-xl bg-cyan-950/40 border border-cyan-500/35">
                      <div className="text-[10px] font-bold text-cyan-300 uppercase">Từ Tiếng Anh</div>
                      <div className="text-xl font-black text-white">{auditReport.enTotal.toLocaleString()}</div>
                      <div className="text-[10px] text-slate-400">+{auditReport.activeEnOverrides} live • Core: {Object.keys(LONGMAN_CORE_DICTIONARY).length}</div>
                    </div>
                    <div className="p-3 rounded-xl bg-pink-950/40 border border-pink-500/35">
                      <div className="text-[10px] font-bold text-pink-300 uppercase">Từ Tiếng Trung</div>
                      <div className="text-xl font-black text-white">{auditReport.zhTotal.toLocaleString()}</div>
                      <div className="text-[10px] text-slate-400">+{auditReport.activeZhOverrides} live</div>
                    </div>
                    <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-500/35">
                      <div className="text-[10px] font-bold text-amber-300 uppercase">Cần Kiểm Tra</div>
                      <div className="text-xl font-black text-white">
                        {auditReport.enMissingIpa + auditReport.enMissingExample + auditReport.enDuplicates + auditReport.zhMissingPinyin + auditReport.zhMissingExample + auditReport.zhDuplicates}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        IPA:{auditReport.enMissingIpa} • Py:{auditReport.zhMissingPinyin} • Trùng:{auditReport.enDuplicates + auditReport.zhDuplicates}
                      </div>
                    </div>
                  </div>

                  {(auditReport.enIssues.length > 0 || auditReport.zhIssues.length > 0) ? (
                    <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
                      {[...auditReport.enIssues, ...auditReport.zhIssues].slice(0, 12).map((iss, idx) => (
                        <div key={idx} className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-[11px]">
                          <span className="text-slate-200 truncate">
                            <strong className="uppercase text-cyan-300 mr-1.5">[{iss.lang}]</strong>
                            <strong>{iss.word}</strong> — {iss.issue}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleJumpToWord(iss.word)}
                            className="text-cyan-300 hover:underline font-bold shrink-0 cursor-pointer"
                          >
                            Mở
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-3 rounded-xl bg-emerald-950/35 border border-emerald-500/30 text-xs text-emerald-200 flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                      Toàn bộ từ vựng trong kho có đủ IPA/Pinyin, ví dụ và không bị trùng lặp!
                    </div>
                  )}
                </>
              )}
            </div>

            {isAdmin ? (
              <div className="rounded-2xl bg-slate-950/80 border border-amber-500/40 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm font-black text-amber-200">
                    👑 Admin Live CMS: Biên Tập &amp; Xuất Bản Lên Cloudflare SQLite
                  </h4>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => fillEditorFromCurrent('en')}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                        editorLang === 'en' ? 'bg-cyan-500/25 border-cyan-400 text-white' : 'bg-slate-900 border-slate-700 text-slate-300'
                      }`}
                    >
                      🇬🇧 Anh
                    </button>
                    <button
                      type="button"
                      onClick={() => fillEditorFromCurrent('zh')}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                        editorLang === 'zh' ? 'bg-pink-500/25 border-pink-400 text-white' : 'bg-slate-900 border-slate-700 text-slate-300'
                      }`}
                    >
                      🇨🇳 Trung
                    </button>
                  </div>
                </div>

                <form onSubmit={handleSaveOverride} className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  {editorLang === 'en' ? (
                    <>
                      <input
                        value={editorForm.word}
                        onChange={(e) => setEditorForm((p) => ({ ...p, word: e.target.value }))}
                        placeholder="Từ tiếng Anh (VD: love)"
                        className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
                      />
                      <input
                        value={editorForm.ipa}
                        onChange={(e) => setEditorForm((p) => ({ ...p, ipa: e.target.value }))}
                        placeholder="IPA (VD: /lʌv/)"
                        className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono"
                      />
                      <input
                        value={editorForm.meaning}
                        onChange={(e) => setEditorForm((p) => ({ ...p, meaning: e.target.value }))}
                        placeholder="Nghĩa tiếng Việt chính xác"
                        className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white sm:col-span-2"
                      />
                      <input
                        value={editorForm.type}
                        onChange={(e) => setEditorForm((p) => ({ ...p, type: e.target.value }))}
                        placeholder="Từ loại (Noun / Verb)"
                        className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
                      />
                      <select
                        value={editorForm.level}
                        onChange={(e) => setEditorForm((p) => ({ ...p, level: e.target.value }))}
                        className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
                      >
                        {['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'ENC'].map((lv) => (
                          <option key={lv} value={lv}>{lv}</option>
                        ))}
                      </select>
                      <input
                        value={editorForm.example}
                        onChange={(e) => setEditorForm((p) => ({ ...p, example: e.target.value }))}
                        placeholder="Câu ví dụ tiếng Anh"
                        className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white sm:col-span-2"
                      />
                      <input
                        value={editorForm.exampleVi}
                        onChange={(e) => setEditorForm((p) => ({ ...p, exampleVi: e.target.value }))}
                        placeholder="Dịch nghĩa ví dụ"
                        className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white sm:col-span-2"
                      />
                    </>
                  ) : (
                    <>
                      <input
                        value={editorForm.hanzi}
                        onChange={(e) => setEditorForm((p) => ({ ...p, hanzi: e.target.value }))}
                        placeholder="Chữ Hán (VD: 爱)"
                        className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
                      />
                      <input
                        value={editorForm.pinyin}
                        onChange={(e) => setEditorForm((p) => ({ ...p, pinyin: e.target.value }))}
                        placeholder="Pinyin (VD: ài)"
                        className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono"
                      />
                      <input
                        value={editorForm.hanViet}
                        onChange={(e) => setEditorForm((p) => ({ ...p, hanViet: e.target.value }))}
                        placeholder="Hán–Việt (VD: Ái)"
                        className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
                      />
                      <input
                        type="number"
                        min="1"
                        max="6"
                        value={editorForm.hsk}
                        onChange={(e) => setEditorForm((p) => ({ ...p, hsk: e.target.value }))}
                        placeholder="HSK (1-6)"
                        className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
                      />
                      <input
                        value={editorForm.meaning}
                        onChange={(e) => setEditorForm((p) => ({ ...p, meaning: e.target.value }))}
                        placeholder="Nghĩa tiếng Việt chính xác"
                        className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white sm:col-span-2"
                      />
                      <input
                        value={editorForm.exampleZh}
                        onChange={(e) => setEditorForm((p) => ({ ...p, exampleZh: e.target.value }))}
                        placeholder="Ví dụ tiếng Trung"
                        className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white sm:col-span-2"
                      />
                      <input
                        value={editorForm.exampleVi}
                        onChange={(e) => setEditorForm((p) => ({ ...p, exampleVi: e.target.value }))}
                        placeholder="Dịch nghĩa ví dụ"
                        className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white sm:col-span-2"
                      />
                    </>
                  )}
                  <div className="sm:col-span-2 flex flex-wrap gap-2 pt-1">
                    <button
                      type="submit"
                      disabled={isSavingOverride}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-slate-950 font-black text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      {isSavingOverride ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                      Lưu Đồng Bộ Toàn Hệ Thống
                    </button>
                    <button
                      type="button"
                      onClick={() => fillEditorFromCurrent(editorLang, detail)}
                      className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-xs cursor-pointer"
                    >
                      Lấy Từ Đang Tra
                    </button>
                  </div>
                </form>

                {activeOverrides.length > 0 && (
                  <div className="space-y-1.5 pt-2 border-t border-slate-800">
                    <div className="text-[10px] font-black text-slate-400 uppercase">
                      Bản Ghi Admin Live Đang Hoạt Động ({activeOverrides.length})
                    </div>
                    <div className="space-y-1 max-h-[160px] overflow-y-auto pr-1">
                      {activeOverrides.map((ov) => {
                        const label = ov._lang === 'zh' ? ov.hanzi : ov.word;
                        return (
                          <div key={`${ov._lang}-${ov.id}`} className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-[11px]">
                            <button
                              type="button"
                              onClick={() => handleJumpToWord(label)}
                              className="text-left text-slate-200 hover:text-cyan-300 truncate cursor-pointer"
                            >
                              <strong className="uppercase text-amber-300 mr-1.5">[{ov._lang}]</strong>
                              <strong>{label}</strong> — {ov.meaning}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteOverride(ov._lang, ov.id, label)}
                              className="p-1 rounded bg-rose-950/70 hover:bg-rose-900 text-rose-300 border border-rose-500/35 cursor-pointer shrink-0"
                              title="Ẩn/xóa override"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 text-xs text-slate-300">
                🔒 Chức năng chỉnh sửa &amp; xuất bản từ điển lên máy chủ SQLite chỉ dành cho tài khoản <strong>Quản trị viên (Admin)</strong>. Bạn vẫn có thể xem điểm sức khỏe từ điển và dùng tab <strong>AI Phân Tích</strong> để tra cứu sâu mọi từ.
              </div>
            )}
          </div>
        )}

        {/* TAB 4: RECENT HISTORY */}
        {activeTab === 'history' && (
          <div className="rounded-2xl bg-slate-950/80 border border-slate-800 p-4 space-y-2.5">
            <h3 className="text-sm font-black text-white">Lịch Sử Tra Cứu Phiên Này</h3>
            {recentHistory.length === 0 ? (
              <p className="text-xs text-slate-400">Chưa có từ nào được tra cứu.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {recentHistory.map((h) => (
                  <button
                    key={`${h.term}-${h.ts}`}
                    type="button"
                    onClick={() => handleJumpToWord(h.term)}
                    className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/40 text-left flex items-center justify-between gap-2 cursor-pointer transition"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-black text-white truncate">{h.term}</div>
                      <div className="text-[11px] text-slate-400 truncate">{h.meaning || 'Chưa có nghĩa Việt'}</div>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-[10px] font-bold text-cyan-300 uppercase shrink-0">
                      {h.lang}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800 text-[10px] text-slate-500">
          <span>Không bịa đặt dữ liệu • Tự động đồng bộ Admin Live Overrides</span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs border border-slate-700 cursor-pointer"
          >
            Đóng
          </button>
        </div>
      </div>
    </ViewportModalPortal>
  );
}
