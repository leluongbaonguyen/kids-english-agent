import { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import {
  CheckCircle2,
  Mic,
  MicOff,
  Plane,
  Repeat,
  Search,
  Sparkles,
  Target,
  Volume2,
  XCircle
} from 'lucide-react';
import {
  HSK30_OFFICIAL_BANDS,
  HSK30_CONFUSSING_PAIRS,
  HSK30_PRACTICE_CHALLENGES,
  CHINA_STUDY_CHECKLIST,
  CHINA_SURVIVAL_SCENARIOS
} from '../constants/hsk30StudyAbroadData.js';
import {
  speakChineseWord,
  speakChineseShadowing,
  speakChineseDialogue,
  stopSpeaking
} from '../services/nativeSpeechEngine.js';
import { scrollToTop } from '../utils/scrollHelper.js';
import {
  getUnifiedProgressSnapshot,
  subscribeLearningProgress,
  awardLearningStars
} from '../services/learningProgressHub.js';
import { startUniversalSpeechCapture } from '../services/speechCaptureEngine.js';

const STORAGE_CHECKLIST_KEY = 'kids_china_checklist_v1';
const STORAGE_PREP_DONE_KEY = 'kids_hsk30_prep_done_v1';

export default function HskStudyAbroadPrepSuite({
  onOpenChineseVoiceStudio,
  onJumpToStudyAbroadVocab,
  onOpenCurriculum30,
  onOpenMockExams
}) {
  const [subTab, setSubTab] = useState('roadmap'); // 'roadmap' | 'skills_5' | 'survival_csc'

  const [liveProgress, setLiveProgress] = useState(() => {
    const snap = getUnifiedProgressSnapshot();
    return {
      masteredCount: snap.zhMasteredCount,
      lessonsDone: snap.hskLessonsDone,
      examsPassed: snap.hskExamsPassed
    };
  });

  useEffect(() => {
    return subscribeLearningProgress((snap) => {
      setLiveProgress({
        masteredCount: snap.zhMasteredCount,
        lessonsDone: snap.hskLessonsDone,
        examsPassed: snap.hskExamsPassed
      });
    });
  }, []);

  // Checklist persistence
  const [checkedSteps, setCheckedSteps] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CHECKLIST_KEY);
      return saved ? new Set(JSON.parse(saved)) : new Set();
    } catch {
      return new Set();
    }
  });

  const checkedStepsRef = useRef(checkedSteps);
  checkedStepsRef.current = checkedSteps;

  const toggleChecklistItem = useCallback((id) => {
    const next = new Set(checkedStepsRef.current);
    const added = !next.has(id);
    if (added) next.add(id);
    else next.delete(id);
    checkedStepsRef.current = next;
    setCheckedSteps(next);
    try {
      localStorage.setItem(STORAGE_CHECKLIST_KEY, JSON.stringify([...next]));
    } catch {}
    if (added) awardLearningStars(2, 'china_study_checklist', id);
  }, []);

  // 5-Skill Practice Engine State
  const [stageFilter, setStageFilter] = useState('all'); // 'all' | 'S1' | 'S2' | 'S3'
  const [skillFilter, setSkillFilter] = useState('all'); // 'all' | 'listening' | 'reading' | 'writing' | 'speaking_hskk' | 'translation'
  const [mcqPicks, setMcqPicks] = useState({}); // { id: optIdx }
  const [textInputs, setTextInputs] = useState({}); // { id: string }
  const [textChecked, setTextChecked] = useState({}); // { id: boolean }
  const [revealedSpeaking, setRevealedSpeaking] = useState({}); // { id: boolean }
  const [doneChallengeIds, setDoneChallengeIds] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_PREP_DONE_KEY);
      return saved ? new Set(JSON.parse(saved)) : new Set();
    } catch {
      return new Set();
    }
  });

  // Live Mandarin SpeechRecognition (HSKK speaking evaluator)
  const [recordingId, setRecordingId] = useState(null);
  const [speechTranscripts, setSpeechTranscripts] = useState({}); // { id: { text, matchedKeywords, error } }
  const recognitionRef = useRef(null);

  useEffect(() => {
    return () => {
      stopSpeaking();
      try {
        recognitionRef.current?.cancel?.();
        recognitionRef.current?.stop?.();
      } catch {}
    };
  }, []);

  const markChallengeDone = useCallback((id, mark = true) => {
    setDoneChallengeIds((prev) => {
      const next = new Set(prev);
      if (mark) next.add(id);
      else next.delete(id);
      try {
        localStorage.setItem(STORAGE_PREP_DONE_KEY, JSON.stringify([...next]));
      } catch {}
      return next;
    });
  }, []);

  const handleStartSpeechCheck = useCallback(
    async (challenge) => {
      if (recordingId === challenge.id && recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
        return;
      }

      stopSpeaking();
      try {
        recognitionRef.current?.cancel?.();
      } catch {}
      recognitionRef.current = null;
      setRecordingId(challenge.id);

      const expectedSample = challenge.sampleAnswer || challenge.promptZh || (challenge.expectedKeywords || []).join('，');
      const session = await startUniversalSpeechCapture({
        lang: 'zh-CN',
        expectedText: expectedSample,
        autoStopOnSilence: true,
        silenceStopMs: 1800,
        maxDurationMs: 16000,
        moduleId: 'hskk_study_abroad',
        onInterim: (txt) => {
          setSpeechTranscripts((prev) => ({
            ...prev,
            [challenge.id]: { ...(prev[challenge.id] || {}), text: txt, error: '' }
          }));
        },
        onError: (errMsg) => {
          recognitionRef.current = null;
          setRecordingId(null);
          setSpeechTranscripts((prev) => ({
            ...prev,
            [challenge.id]: { text: '', matchedKeywords: [], error: errMsg }
          }));
        },
        onFinish: (res) => {
          recognitionRef.current = null;
          setRecordingId(null);
          if (!res || res.noSpeechDetected || !res.transcript) {
            setSpeechTranscripts((prev) => ({
              ...prev,
              [challenge.id]: {
                text: '',
                matchedKeywords: [],
                error: res?.tipVi || 'Chưa thu được giọng nói rõ ràng. Hãy đọc gần Micro hơn rồi thử lại nhé!'
              }
            }));
            return;
          }
          const spoken = String(res.transcript || '').trim();
          const kws = challenge.expectedKeywords || [];
          const matched = kws.filter((kw) => spoken.includes(kw));
          setSpeechTranscripts((prev) => ({
            ...prev,
            [challenge.id]: {
              text: `${spoken}${Number.isFinite(res.score) ? ` (${res.score}/100 • Hạng ${res.grade || 'A'})` : ''}`,
              matchedKeywords: matched,
              error: ''
            }
          }));
          if (matched.length >= Math.max(1, Math.floor(kws.length / 2)) || Number(res.score) >= 75) {
            markChallengeDone(challenge.id, true);
          }
        }
      });

      if (session) {
        recognitionRef.current = session;
      } else {
        setRecordingId(null);
      }
    },
    [recordingId, markChallengeDone]
  );

  const filteredChallenges = useMemo(() => {
    return HSK30_PRACTICE_CHALLENGES.filter((ch) => {
      if (stageFilter !== 'all' && ch.stage !== stageFilter) return false;
      if (skillFilter !== 'all' && ch.skill !== skillFilter) return false;
      return true;
    });
  }, [stageFilter, skillFilter]);

  const totalChecklistItems = useMemo(
    () => CHINA_STUDY_CHECKLIST.reduce((acc, p) => acc + p.items.length, 0),
    []
  );

  return (
    <div className="space-y-5 animate-fadeIn">
      {/* 1. HERO BANNER: OFFICIAL HSK 3.0 CHINA STANDARD + STUDY ABROAD */}
      <div className="studio-surface rounded-3xl p-5 sm:p-6 border-emerald-500/30 relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-200 text-[11px] font-black uppercase tracking-wider">
              <Plane className="h-3.5 w-3.5" />
              <span>Chuẩn Đề Cương CTI HSK 3.0 (2025/2026) &amp; Hồ Sơ Du Học Trung Quốc</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white font-heading leading-tight">
              TRUNG TÂM ÔN THI HSK 3.0 &amp; DU HỌC TRUNG QUỐC
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Thiết kế chuẩn hệ <strong className="text-cyan-300">三等九级 (3 Bậc – 9 Cấp)</strong> và nguyên tắc{' '}
              <strong className="text-amber-300">认写分流 (Tách Nhận Diện &amp; Viết Tay)</strong>: đủ lộ trình 5 kỹ năng{' '}
              <strong className="text-white">Nghe · Nói (HSKK) · Đọc · Viết · Dịch 7–9</strong>, cẩm nang săn{' '}
              <strong className="text-emerald-300">Học bổng CSC/CIS</strong>, thủ tục Visa X1, Alipay/WeChat &amp; 12306!
            </p>
          </div>

          {/* Real Live Tracker Snapshot */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2.5 shrink-0">
            <div className="p-3 rounded-2xl bg-slate-900/95 border border-cyan-500/30 text-center">
              <div className="text-lg font-black text-cyan-300 font-mono-code">
                {liveProgress.masteredCount}
              </div>
              <div className="text-[10px] text-slate-400 font-bold uppercase">Từ Đã Thuộc</div>
            </div>
            <div className="p-3 rounded-2xl bg-slate-900/95 border border-amber-500/30 text-center">
              <div className="text-lg font-black text-amber-300 font-mono-code">
                {doneChallengeIds.size}/{HSK30_PRACTICE_CHALLENGES.length}
              </div>
              <div className="text-[10px] text-slate-400 font-bold uppercase">Bài 5 Kỹ Năng</div>
            </div>
            <div className="p-3 rounded-2xl bg-slate-900/95 border border-purple-500/30 text-center">
              <div className="text-lg font-black text-purple-300 font-mono-code">
                {liveProgress.lessonsDone}/100
              </div>
              <div className="text-[10px] text-slate-400 font-bold uppercase">Bài Giáo Trình 3.0</div>
            </div>
            <div className="p-3 rounded-2xl bg-slate-900/95 border border-emerald-500/30 text-center">
              <div className="text-lg font-black text-emerald-300 font-mono-code">
                {checkedSteps.size}/{totalChecklistItems}
              </div>
              <div className="text-[10px] text-slate-400 font-bold uppercase">Checklist Du Học</div>
            </div>
          </div>
        </div>

        {/* Sub-Mode Switcher + Quick Cross-Links */}
        <div className="mt-5 pt-4 border-t border-white/[0.08] space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 w-full">
            <button
              type="button"
              onClick={() => setSubTab('roadmap')}
              className={`w-full px-3 py-2.5 rounded-2xl text-xs font-black transition cursor-pointer flex items-center justify-center gap-1.5 text-center ${
                subTab === 'roadmap'
                  ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 shadow'
                  : 'bg-slate-900 text-slate-300 border border-slate-800 hover:border-cyan-400/50'
              }`}
            >
              <Target className="h-4 w-4 shrink-0" />
              <span>📊 Chuẩn HSK 3.0 &amp; Chống Sai</span>
            </button>

            <button
              type="button"
              onClick={() => setSubTab('skills_5')}
              className={`w-full px-3 py-2.5 rounded-2xl text-xs font-black transition cursor-pointer flex items-center justify-center gap-1.5 text-center ${
                subTab === 'skills_5'
                  ? 'bg-gradient-to-r from-amber-500 to-rose-500 text-white shadow'
                  : 'bg-slate-900 text-slate-300 border border-slate-800 hover:border-amber-400/50'
              }`}
            >
              <Sparkles className="h-4 w-4 shrink-0" />
              <span>⚡ Thực Chiến 5 Kỹ Năng ({HSK30_PRACTICE_CHALLENGES.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setSubTab('survival_csc')}
              className={`w-full px-3 py-2.5 rounded-2xl text-xs font-black transition cursor-pointer flex items-center justify-center gap-1.5 text-center ${
                subTab === 'survival_csc'
                  ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow'
                  : 'bg-slate-900 text-slate-300 border border-slate-800 hover:border-pink-400/50'
              }`}
            >
              <Plane className="h-4 w-4 shrink-0" />
              <span>✈️ Cẩm Nang Du Học CSC</span>
            </button>
          </div>

          <div className="flex items-center justify-center sm:justify-end gap-2 flex-wrap">
            {onJumpToStudyAbroadVocab && (
              <button
                type="button"
                onClick={onJumpToStudyAbroadVocab}
                className="px-3 py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/30 border border-cyan-400/40 text-cyan-200 text-[11px] font-black cursor-pointer flex items-center gap-1"
              >
                <Search className="h-3.5 w-3.5" />
                <span>Mở 74 Từ Sống Còn Du Học TQ</span>
              </button>
            )}
            {onOpenChineseVoiceStudio && (
              <button
                type="button"
                onClick={onOpenChineseVoiceStudio}
                className="px-3 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/30 border border-rose-400/40 text-rose-200 text-[11px] font-black cursor-pointer flex items-center gap-1"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>Studio Giọng Trung</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ───────────────────────────────────────────────────────────────────── */}
      {/* SUB-TAB 1: OFFICIAL HSK 3.0 ROADMAP (2025/2026 CTI) & WRITING TRAPS   */}
      {/* ───────────────────────────────────────────────────────────────────── */}
      {subTab === 'roadmap' && (
        <div className="space-y-5">
          {/* Action Quick-Start Tiles */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => setSubTab('skills_5')}
              className="studio-card rounded-2xl p-4 text-left border-amber-400/30 hover:border-amber-400/70 transition cursor-pointer space-y-1"
            >
              <div className="text-xs font-black text-amber-300">⚡ Đề Thực Chiến Mới 3.0</div>
              <div className="text-sm font-black text-white">Luyện Đủ 5 Kỹ Năng &amp; Thu Âm HSKK</div>
              <p className="text-[11px] text-slate-400">Nghe tình huống TQ, gõ Hán tự tránh 错别字, luyện nói micro &amp; dịch 7–9.</p>
            </button>

            <button
              type="button"
              onClick={() => onOpenCurriculum30?.()}
              className="studio-card rounded-2xl p-4 text-left border-cyan-400/30 hover:border-cyan-400/70 transition cursor-pointer space-y-1"
            >
              <div className="text-xs font-black text-cyan-300">🎓 Giáo Trình HSK 3.0 Chi Tiết</div>
              <div className="text-sm font-black text-white">Vào Học 100 Bài Ngữ Pháp (500 Bài Tập)</div>
              <p className="text-[11px] text-slate-400">Đã hoàn thành {liveProgress.lessonsDone}/100 bài theo cấu trúc Bậc 1–9.</p>
            </button>

            <button
              type="button"
              onClick={() => onOpenMockExams?.()}
              className="studio-card rounded-2xl p-4 text-left border-purple-400/30 hover:border-purple-400/70 transition cursor-pointer space-y-1"
            >
              <div className="text-xs font-black text-purple-300">📝 Phòng Thi Bấm Giờ</div>
              <div className="text-sm font-black text-white">Thi Thử 100 Đề HSK (1,000 Câu)</div>
              <p className="text-[11px] text-slate-400">Đã đạt {liveProgress.examsPassed}/100 đề với điểm đỗ chuẩn 60–100%.</p>
            </button>
          </div>

          {/* 7 Official Band Cards */}
          <div className="studio-surface rounded-3xl p-4 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-lg font-black text-white font-heading">
                  📋 Khung Quy Chuẩn Tân HSK 3.0 Chính Thức Tại Trung Quốc (2025–2026)
                </h3>
                <p className="text-xs text-slate-400">
                  Theo quy chuẩn GF0025-2021 và Đề cương thi sửa đổi mới nhất của Hán Khảo Quốc Tế (CTI · 汉考国际): 5 chiều đánh giá Nhiệm vụ · Chủ đề · Từ vựng · Ngữ pháp · Chữ Hán.
                </p>
              </div>
              <span className="px-3 py-1 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-200 text-[11px] font-black">
                Học Bổng CSC: Thường cần HSK 4–5 (≥ 180–210đ) + HSKK
              </span>
            </div>

            <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {HSK30_OFFICIAL_BANDS.map((b) => (
                <div
                  key={b.band}
                  className={`rounded-2xl border p-4 space-y-2.5 ${b.colorClass}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-base font-black text-white">{b.band}</span>
                    <div className="flex items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-lg bg-slate-950/70 border border-white/10 text-[10px] font-black">
                        {b.stage}
                      </span>
                      <span className="px-2 py-0.5 rounded-lg bg-slate-950/90 text-white text-[10px] font-mono-code font-black">
                        CEFR {b.cefr}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                    <div className="p-2 rounded-xl bg-slate-950/70 border border-white/[0.06]">
                      <div className="text-[10px] text-slate-400">Từ vựng tích lũy</div>
                      <div className="font-black text-white">{b.vocabTarget}</div>
                    </div>
                    <div className="p-2 rounded-xl bg-slate-950/70 border border-white/[0.06]">
                      <div className="text-[10px] text-slate-400">Chữ nhận diện</div>
                      <div className="font-black text-white">{b.charsRecognize}</div>
                    </div>
                  </div>

                  <div className="text-[11px] text-slate-200 space-y-1">
                    <div>
                      <strong className="text-amber-300">✍️ Viết tay (认写分流):</strong> {b.charsWrite}
                    </div>
                    <div>
                      <strong className="text-cyan-300">⏱️ Cấu trúc ({b.duration}):</strong> {b.examStructure}
                    </div>
                    <div className="pt-1 border-t border-white/10 text-emerald-200">
                      <strong>🎓 Mục tiêu Du học:</strong> {b.studyAbroadUse}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 6 Confusing Character Pairs (错别字 & Trợ từ HSK 3.0) */}
          <div className="studio-surface rounded-3xl p-4 sm:p-6 space-y-3">
            <h3 className="text-base sm:text-lg font-black text-white font-heading">
              ✍️ Cẩm Nang Chống Sai Chữ Đồng Âm &amp; Trợ Từ Kinh Điển Khi Đi Thi (错别字)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {HSK30_CONFUSSING_PAIRS.map((item, idx) => (
                <div key={idx} className="rounded-2xl bg-slate-900/90 border border-white/10 p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-black text-amber-300">{item.pair}</span>
                    <button
                      type="button"
                      onClick={() => speakChineseWord(item.sampleZh)}
                      className="px-2.5 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500 text-rose-200 hover:text-white border border-rose-400/40 text-[11px] font-black cursor-pointer flex items-center gap-1"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      <span>Nghe Mẫu</span>
                    </button>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{item.rule}</p>
                  <div className="p-2.5 rounded-xl bg-slate-950/90 border border-slate-800 space-y-0.5">
                    <div className="text-xs font-bold text-white">{item.sampleZh}</div>
                    <div className="text-[11px] font-mono-code text-cyan-300">{item.samplePy}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────────────── */}
      {/* SUB-TAB 2: 5-SKILL HSK 3.0 EXAM PRACTICE + LIVE HSKK VOICE TRAINER    */}
      {/* ───────────────────────────────────────────────────────────────────── */}
      {subTab === 'skills_5' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="studio-surface rounded-3xl p-4 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: 'all', label: '🌈 Tất Cả Bậc 1–9' },
                { id: 'S1', label: '🌱 Sơ Đẳng (Bậc 1–3)' },
                { id: 'S2', label: '🚀 Trung Đẳng (Bậc 4–6)' },
                { id: 'S3', label: '👑 Cao Đẳng (Bậc 7–9)' }
              ].map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setStageFilter(st.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black border cursor-pointer transition ${
                    stageFilter === st.id
                      ? 'bg-amber-400 text-slate-950 border-amber-300'
                      : 'bg-slate-900 text-slate-300 border-slate-800 hover:text-white'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: 'all', label: '🎯 Đủ 5 Kỹ Năng' },
                { id: 'listening', label: '🎧 Nghe' },
                { id: 'reading', label: '📖 Đọc Hiểu' },
                { id: 'writing', label: '✍️ Viết & Hán Tự' },
                { id: 'speaking_hskk', label: '🗣️ Nói HSKK (Micro)' },
                { id: 'translation', label: '🌏 Dịch 7–9' }
              ].map((sk) => (
                <button
                  key={sk.id}
                  type="button"
                  onClick={() => setSkillFilter(sk.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black border cursor-pointer transition ${
                    skillFilter === sk.id
                      ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                      : 'bg-slate-900 text-slate-300 border-slate-800 hover:text-white'
                  }`}
                >
                  {sk.label}
                </button>
              ))}
            </div>
          </div>

          {/* Challenge Cards */}
          <div className="space-y-4">
            {filteredChallenges.map((ch) => {
              const isDone = doneChallengeIds.has(ch.id);
              const pickedMcq = mcqPicks[ch.id];
              const isTextMode = ch.typeInput === 'text';
              const isSpeaking = ch.skill === 'speaking_hskk';
              const speechRes = speechTranscripts[ch.id];
              const isRec = recordingId === ch.id;

              const textVal = textInputs[ch.id] || '';
              const isTextChecked = Boolean(textChecked[ch.id]);
              const isTextPassed =
                isTextChecked &&
                ((ch.expectedAnswers &&
                  ch.expectedAnswers.some(
                    (a) => textVal.replace(/\s+/g, '') === a.replace(/\s+/g, '')
                  )) ||
                  (ch.expectedKeywords &&
                    ch.expectedKeywords.every((kw) => textVal.includes(kw))));

              return (
                <div
                  key={ch.id}
                  className={`studio-surface rounded-3xl p-4 sm:p-5 space-y-3 border ${
                    isDone ? 'border-emerald-500/45' : 'border-white/10'
                  }`}
                >
                  {/* Header */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/[0.07]">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2.5 py-1 rounded-xl bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 text-xs font-black">
                        {ch.skillLabel}
                      </span>
                      <span className="px-2.5 py-1 rounded-xl bg-slate-900 border border-white/10 text-amber-300 text-xs font-bold">
                        {ch.bandLabel}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {ch.audioText && (
                        <>
                          <button
                            type="button"
                            onClick={() => speakChineseWord(ch.audioText)}
                            className="px-3 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500 text-rose-200 hover:text-white border border-rose-400/40 text-xs font-black cursor-pointer flex items-center gap-1"
                          >
                            <Volume2 className="h-3.5 w-3.5" />
                            <span>Nghe Mẫu</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => speakChineseShadowing(ch.audioText)}
                            className="px-2.5 py-1.5 rounded-xl bg-purple-500/20 hover:bg-purple-500 text-purple-200 hover:text-white border border-purple-400/40 text-xs font-black cursor-pointer flex items-center gap-1"
                            title="Nghe 3 tốc độ (0.6x -> 0.85x -> 1.02x)"
                          >
                            <Repeat className="h-3.5 w-3.5" />
                            <span>3x</span>
                          </button>
                        </>
                      )}

                      {isDone && (
                        <span className="px-2.5 py-1 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 text-xs font-black flex items-center gap-1">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>Đã Xong</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Prompt */}
                  <div className="space-y-1.5">
                    <div className="text-xs sm:text-sm font-black text-amber-300">{ch.instruction}</div>
                    <div className="p-3.5 rounded-2xl bg-slate-950/90 border border-white/[0.08] space-y-1">
                      <div className="text-sm sm:text-base font-bold text-white leading-relaxed">
                        {ch.promptZh}
                      </div>
                      <div className="text-xs font-mono-code text-cyan-300">{ch.promptPinyin}</div>
                      {ch.promptViReading && (
                        <div className="text-[11px] font-bold text-pink-300">
                          🗣️ Đọc gần âm: {ch.promptViReading}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Interaction Mode */}
                  {isSpeaking ? (
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleStartSpeechCheck(ch)}
                          className={`px-4 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer transition ${
                            isRec
                              ? 'bg-rose-600 text-white ring-2 ring-rose-400'
                              : 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 hover:brightness-110'
                          }`}
                        >
                          {isRec ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                          <span>{isRec ? 'Đang Nghe Tiếng Trung... (Bấm dừng)' : '🎙️ Bấm Nói & Chấm Từ Khóa HSKK'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setRevealedSpeaking((p) => ({ ...p, [ch.id]: !p[ch.id] }))
                          }
                          className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-200 text-xs font-black cursor-pointer"
                        >
                          {revealedSpeaking[ch.id] ? 'Ẩn Đáp Án Mẫu' : '👁️ Xem Đáp Án Mẫu & Từ Khóa'}
                        </button>

                        <button
                          type="button"
                          onClick={() => markChallengeDone(ch.id, !isDone)}
                          className={`px-3.5 py-2 rounded-xl text-xs font-black cursor-pointer border ${
                            isDone
                              ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                              : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-emerald-400'
                          }`}
                        >
                          {isDone ? '✓ Đã Thuộc Phần Này' : 'Đánh Dấu Đã Nói Tốt'}
                        </button>
                      </div>

                      {speechRes && (
                        <div className="p-3 rounded-2xl bg-slate-900 border border-cyan-500/35 text-xs space-y-1">
                          {speechRes.error ? (
                            <div className="text-amber-200">{speechRes.error}</div>
                          ) : (
                            <>
                              <div className="text-white">
                                🗣️ Hệ thống nghe bạn nói:{' '}
                                <strong className="text-cyan-300">"{speechRes.text}"</strong>
                              </div>
                              <div className="text-emerald-300 font-bold">
                                Khớp từ khóa chuẩn ({speechRes.matchedKeywords.length}/
                                {(ch.expectedKeywords || []).length}):{' '}
                                {speechRes.matchedKeywords.join(', ') || 'Hãy thử nói rõ thêm các từ gợi ý!'}
                              </div>
                            </>
                          )}
                        </div>
                      )}

                      {revealedSpeaking[ch.id] && (
                        <div className="p-3.5 rounded-2xl bg-amber-950/35 border border-amber-500/40 space-y-2 text-xs">
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <strong className="text-amber-300">💬 Câu Trả Lời Mẫu Đạt Điểm Tối Đa:</strong>
                            <button
                              type="button"
                              onClick={() => speakChineseWord(ch.sampleAnswer)}
                              className="px-2.5 py-1 rounded-lg bg-rose-500/25 text-rose-200 font-black cursor-pointer flex items-center gap-1"
                            >
                              <Volume2 className="h-3.5 w-3.5" />
                              <span>Nghe Câu Mẫu</span>
                            </button>
                          </div>
                          <div className="text-sm font-bold text-white leading-relaxed">{ch.sampleAnswer}</div>
                          <div className="text-cyan-300">
                            Từ khóa ăn điểm: {(ch.expectedKeywords || []).join(' • ')}
                          </div>
                          <div className="text-amber-100">💡 {ch.explanation}</div>
                        </div>
                      )}
                    </div>
                  ) : isTextMode ? (
                    <div className="space-y-3">
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          value={textVal}
                          onChange={(e) => {
                            setTextInputs((p) => ({ ...p, [ch.id]: e.target.value }));
                            setTextChecked((p) => ({ ...p, [ch.id]: false }));
                          }}
                          placeholder="Gõ chữ Hán câu trả lời của bạn tại đây..."
                          className="flex-1 px-4 py-2.5 rounded-2xl bg-slate-900 border border-slate-700 focus:border-amber-400 focus:outline-none text-sm text-white"
                        />
                        <button
                          type="button"
                          disabled={!textVal.trim()}
                          onClick={() => {
                            const passed = Boolean(
                              (ch.expectedAnswers &&
                                ch.expectedAnswers.some(
                                  (a) => textVal.replace(/\s+/g, '') === a.replace(/\s+/g, '')
                                )) ||
                                (ch.expectedKeywords &&
                                  ch.expectedKeywords.every((kw) => textVal.includes(kw)))
                            );
                            setTextChecked((p) => ({ ...p, [ch.id]: true }));
                            if (passed) {
                              markChallengeDone(ch.id, true);
                            }
                          }}
                          className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 text-xs font-black cursor-pointer disabled:opacity-40"
                        >
                          ✅ Kiểm Tra Viết
                        </button>
                      </div>

                      {isTextChecked && (
                        <div
                          className={`p-3.5 rounded-2xl border text-xs space-y-1 ${
                            isTextPassed
                              ? 'bg-emerald-950/35 border-emerald-500/40 text-emerald-100'
                              : 'bg-amber-950/35 border-amber-500/40 text-amber-100'
                          }`}
                        >
                          <div className="font-black">
                            {isTextPassed
                              ? '✅ Chính xác hoàn toàn! Không mắc lỗi chữ Hán!'
                              : `💡 Đối chiếu đáp án chuẩn: ${ch.sampleAnswer}`}
                          </div>
                          <div>{ch.explanation}</div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {(ch.options || []).map((opt, idx) => {
                          const isPicked = pickedMcq === idx;
                          const isRight = idx === ch.correctIndex;
                          let cls = 'border-white/10 bg-slate-900/90 hover:border-amber-400/60 text-white';
                          if (pickedMcq !== undefined) {
                            if (isRight) cls = 'border-emerald-400 bg-emerald-950/50 text-emerald-100';
                            else if (isPicked && !isRight) cls = 'border-rose-500 bg-rose-950/50 text-rose-100';
                          }
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => {
                                if (pickedMcq !== undefined) return;
                                setMcqPicks((p) => ({ ...p, [ch.id]: idx }));
                                if (idx === ch.correctIndex) markChallengeDone(ch.id, true);
                              }}
                              className={`p-3 rounded-2xl border-2 text-left flex items-center gap-3 cursor-pointer transition ${cls}`}
                            >
                              <span className="w-7 h-7 rounded-lg bg-slate-950 border border-white/10 flex items-center justify-center font-black text-xs shrink-0">
                                {opt.id}
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="text-xs sm:text-sm font-bold leading-snug">{opt.text}</div>
                                {opt.py && (
                                  <div className="text-[11px] font-mono-code text-cyan-300 mt-0.5">{opt.py}</div>
                                )}
                              </div>
                              {pickedMcq !== undefined && isRight && (
                                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                              )}
                              {pickedMcq !== undefined && isPicked && !isRight && (
                                <XCircle className="h-4 w-4 text-rose-400 shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {pickedMcq !== undefined && (
                        <div className="p-3.5 rounded-2xl bg-amber-950/35 border border-amber-500/40 text-xs text-amber-100 leading-relaxed">
                          <strong>💡 Giải thích 3.0:</strong> {ch.explanation}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────────────── */}
      {/* SUB-TAB 3: STUDY IN CHINA CHECKLIST & 8 SURVIVAL DIALOGUES            */}
      {/* ───────────────────────────────────────────────────────────────────── */}
      {subTab === 'survival_csc' && (
        <div className="space-y-6">
          {/* Interactive Study Abroad Checklist */}
          <div className="studio-surface rounded-3xl p-4 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-lg font-black text-white font-heading">
                  📋 Checklist Toàn Tập Chuẩn Bị Thi &amp; Sang Trung Quốc Du Học
                </h3>
                <p className="text-xs text-slate-400">
                  Tự động lưu tiến độ chuẩn bị hồ sơ CSC/CIS, Visa X1/X2, tạm trú 24h, thẻ cư trú 30 ngày &amp; Alipay/WeChat.
                </p>
              </div>
              <span className="px-3 py-1 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-xs font-black font-mono-code">
                Đã xong {checkedSteps.size}/{totalChecklistItems} bước
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {CHINA_STUDY_CHECKLIST.map((phase) => (
                <div
                  key={phase.step}
                  className="rounded-2xl bg-slate-900/90 border border-white/10 p-4 space-y-3"
                >
                  <span className={`inline-block px-2.5 py-1 rounded-xl text-xs font-black border ${phase.badgeClass}`}>
                    {phase.phase}
                  </span>
                  <div className="space-y-2">
                    {phase.items.map((item) => {
                      const done = checkedSteps.has(item.id);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => toggleChecklistItem(item.id)}
                          className={`w-full p-2.5 rounded-xl border text-left text-xs flex items-start gap-2.5 cursor-pointer transition ${
                            done
                              ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-100'
                              : 'bg-slate-950/80 border-slate-800 text-slate-200 hover:border-cyan-400/50'
                          }`}
                        >
                          <CheckCircle2
                            className={`h-4 w-4 shrink-0 mt-0.5 ${
                              done ? 'text-emerald-400' : 'text-slate-600'
                            }`}
                          />
                          <span className={done ? 'line-through opacity-80' : ''}>{item.text}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 8 Survival Roleplay Scenarios */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <h3 className="text-lg font-black text-white font-heading">
                🗣️ 8 Kịch Bản Giao Tiếp Sống Còn Khi Mới Sang Trung Quốc (Giọng Nam/Nữ)
              </h3>
              {onJumpToStudyAbroadVocab && (
                <button
                  type="button"
                  onClick={() => {
                    onJumpToStudyAbroadVocab();
                    scrollToTop(true);
                  }}
                  className="text-xs font-black text-cyan-300 hover:text-cyan-200 cursor-pointer"
                >
                  → Tra Toàn Bộ Từ Vựng Du Học Trong Từ Điển
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {CHINA_SURVIVAL_SCENARIOS.map((sc) => (
                <div
                  key={sc.id}
                  className="studio-card rounded-3xl p-4 sm:p-5 space-y-3 border-white/10"
                >
                  <div className="flex items-start justify-between gap-2 pb-2 border-b border-white/[0.08]">
                    <div>
                      <div className="text-sm sm:text-base font-black text-white">
                        {sc.icon} {sc.title}
                      </div>
                      <div className="text-[11px] text-amber-300 mt-0.5">{sc.situation}</div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => speakChineseDialogue(sc.dialogue)}
                        className="px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-rose-500 to-amber-500 text-white text-[11px] font-black cursor-pointer flex items-center gap-1"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        <span>Nghe 2 Vai</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => speakChineseDialogue(sc.dialogue, { slow: true })}
                        className="px-2 py-1.5 rounded-xl bg-amber-500/20 text-amber-200 border border-amber-400/40 text-[11px] font-black cursor-pointer"
                        title="Nghe chậm 0.65x"
                      >
                        🐢
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {sc.dialogue.map((dl, i) => {
                      const isFemale = dl.gender !== 'male';
                      return (
                        <div
                          key={i}
                          className="p-3 rounded-2xl bg-slate-950/90 border border-slate-800 space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                                isFemale
                                  ? 'bg-pink-500/20 text-pink-300 border border-pink-400/30'
                                  : 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/30'
                              }`}
                            >
                              {isFemale ? '👩‍🎓 Du học sinh / Hỏi' : '👨‍💼 Nhân viên / Giáo sư'}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                speakChineseWord(dl.zh, '', {
                                  zhPersona: isFemale ? 'xiaoxiao' : 'yunxi',
                                  gender: dl.gender
                                })
                              }
                              className="px-2 py-0.5 rounded-lg bg-slate-800 hover:bg-rose-600 text-slate-200 hover:text-white text-[10px] font-bold cursor-pointer flex items-center gap-1"
                            >
                              <Volume2 className="h-3 w-3" />
                              <span>Đọc</span>
                            </button>
                          </div>
                          <div className="text-xs sm:text-sm font-bold text-white leading-relaxed">
                            {dl.zh}
                          </div>
                          <div className="text-[11px] font-mono-code text-cyan-300">{dl.pinyin}</div>
                          {dl.viReading && (
                            <div className="text-[10px] font-bold text-pink-300">
                              🗣️ Đọc: {dl.viReading}
                            </div>
                          )}
                          <div className="text-[11px] text-amber-200/90 italic pt-1 border-t border-white/[0.06]">
                            👉 {dl.vi}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
