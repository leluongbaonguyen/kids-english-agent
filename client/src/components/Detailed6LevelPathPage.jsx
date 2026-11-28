import React, { useState, useMemo, useEffect } from 'react';
import {
  CheckCircle2, ChevronDown, ChevronUp, BookOpen,
  Layers, ArrowRight, Trophy, Clock, Target, GraduationCap, Compass, Volume2
} from 'lucide-react';
import {
  VOCABULARY_DATABASE,
  VOCAB_CATEGORIES
} from '../constants/kidsVocabularyDatabase.js';
import {
  COURSE_PHASES,
  RESTRUCTURED_COURSE_TRACKS,
  LOGICAL_VOCAB_TOPICS,
  getLogicalTopicForItem
} from '../constants/courseCurriculum.js';
import { speakWord } from '../services/nativeSpeechEngine.js';
import {
  getUnifiedProgressSnapshot,
  subscribeLearningProgress
} from '../services/learningProgressHub.js';

export default function Detailed6LevelPathPage({ onNavigateTab, addToast }) {
  const [activeView, setActiveView] = useState('tracks'); // 'tracks' | 'topics'
  const [selectedPhase, setSelectedPhase] = useState('all'); // 'all' | 'phase_1'..'phase_4'
  const [expandedTrackId, setExpandedTrackId] = useState('L1');
  const [enMasteredIds, setEnMasteredIds] = useState(() => getUnifiedProgressSnapshot().enMasteredIds);

  useEffect(() => {
    return subscribeLearningProgress((snap) => {
      setEnMasteredIds(snap.enMasteredIds || []);
    });
  }, []);

  const masteredSet = useMemo(() => new Set(enMasteredIds || []), [enMasteredIds]);

  const trackMetrics = useMemo(() => {
    const map = {};
    for (const track of RESTRUCTURED_COURSE_TRACKS) {
      const words = VOCABULARY_DATABASE.filter((w) => w.level === track.id);
      const mastered = words.filter((w) => masteredSet.has(w.id) || masteredSet.has(w.word)).length;
      const units = VOCAB_CATEGORIES.filter((c) => c.id !== 'all' && c.level === track.id).map((u) => {
        const uWords = words.filter((w) => w.category === u.id);
        const uMastered = uWords.filter((w) => masteredSet.has(w.id) || masteredSet.has(w.word)).length;
        return {
          ...u,
          wordCount: uWords.length,
          masteredCount: uMastered,
          sampleWords: uWords.slice(0, 4).map((w) => w.word)
        };
      });
      map[track.id] = {
        totalWords: words.length,
        masteredCount: mastered,
        percent: words.length > 0 ? Math.round((mastered / words.length) * 100) : 0,
        units
      };
    }
    return map;
  }, [masteredSet]);

  const topicMetrics = useMemo(() => {
    const map = {};
    for (const topic of LOGICAL_VOCAB_TOPICS) {
      const words = VOCABULARY_DATABASE.filter((w) => getLogicalTopicForItem(w) === topic.id);
      const mastered = words.filter((w) => masteredSet.has(w.id) || masteredSet.has(w.word)).length;
      map[topic.id] = {
        totalWords: words.length,
        masteredCount: mastered,
        percent: words.length > 0 ? Math.round((mastered / words.length) * 100) : 0,
        sampleWords: words.slice(0, 5).map((w) => w.word)
      };
    }
    return map;
  }, [masteredSet]);

  const totalMastered = useMemo(
    () => VOCABULARY_DATABASE.filter((w) => masteredSet.has(w.id) || masteredSet.has(w.word)).length,
    [masteredSet]
  );
  const overallPercent = Math.round((totalMastered / VOCABULARY_DATABASE.length) * 100);

  const visibleTracks = useMemo(() => {
    if (selectedPhase === 'all') return RESTRUCTURED_COURSE_TRACKS;
    return RESTRUCTURED_COURSE_TRACKS.filter((t) => t.phaseId === selectedPhase);
  }, [selectedPhase]);

  const gateways = [
    {
      title: `Tất Cả ${VOCABULARY_DATABASE.length.toLocaleString('en-US')} Từ Vựng (12 Chủ Đề)`,
      desc: 'Tra cứu, lọc theo 12 chủ đề logic, lật thẻ 3D, nghe phát âm chuẩn & xem ví dụ hóm hỉnh.',
      icon: '🗂️',
      targetTab: 'flashcards',
      border: 'border-cyan-500/40'
    },
    {
      title: 'Game Lật Thẻ Vượt Cấp (10 Cấp)',
      desc: 'Chinh phục 10 cấp độ từ Mầm Non (L1) tới Thần Đồng Quốc Tế (L6) kèm bảng sao.',
      icon: '🃏',
      targetTab: 'memory_game',
      border: 'border-pink-500/40'
    },
    {
      title: 'Ôn Tập Giãn Cách SRS (D1–D30)',
      desc: 'Thuật toán trí nhớ 5 bước giúp bé ghi nhớ từ vựng bền vững dài hạn.',
      icon: '🔁',
      targetTab: 'review_cycles',
      border: 'border-emerald-500/40'
    },
    {
      title: 'Bảng Tranh Minh Họa & 2,000 Bài Tập',
      desc: 'Luyện tập tương tác theo tranh minh họa và hệ thống bài tập trắc nghiệm đa cấp.',
      icon: '🖼️',
      targetTab: 'poster',
      border: 'border-amber-500/40'
    }
  ];

  return (
    <div className="cq-container w-full max-w-7xl mx-auto py-3 space-y-6 animate-fadeIn">
      {/* 1. RESTRUCTURED CURRICULUM HERO */}
      <div className="glass-panel rounded-3xl p-4 sm:p-6 md:p-7 border border-cyan-500/30 bg-gradient-to-br from-slate-950 via-indigo-950/60 to-slate-950 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-amber-400 via-pink-500 to-cyan-400" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-center lg:text-left">
          <div className="space-y-2 max-w-2xl mx-auto lg:mx-0">
            <div className="inline-flex items-center justify-center gap-2 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 text-[11px] font-black uppercase tracking-wider mx-auto lg:mx-0">
              <GraduationCap className="h-3.5 w-3.5 shrink-0" />
              <span>Kiến Trúc Khóa Học Toàn Diện V6.2</span>
            </div>
            <h2 className="fluid-heading-2 font-black text-white font-heading leading-tight">
              LỘ TRÌNH 4 GIAI ĐOẠN • 10 KHÓA HỌC • 12 CHỦ ĐỀ LOGIC
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Toàn bộ <strong className="text-amber-300">{VOCABULARY_DATABASE.length} từ vựng</strong> được tổ chức khoa học thành{' '}
              <strong className="text-cyan-300">140 bài học</strong> xuyên suốt từ Pre-A1 (4 tuổi) tới B2 IELTS Foundation (12+ tuổi), kết hợp 12 chủ đề liên môn.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2 shrink-0 w-full lg:w-auto">
            <div className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800 text-center">
              <div className="text-lg sm:text-xl font-black text-amber-300 font-mono-code">{VOCABULARY_DATABASE.length}</div>
              <div className="text-[10px] text-slate-400 font-bold uppercase">Từ Vựng Độc Bản</div>
            </div>
            <div className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800 text-center">
              <div className="text-lg sm:text-xl font-black text-cyan-300 font-mono-code">140</div>
              <div className="text-[10px] text-slate-400 font-bold uppercase">Bài Học (Units)</div>
            </div>
            <div className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800 text-center">
              <div className="text-lg sm:text-xl font-black text-pink-300 font-mono-code">12</div>
              <div className="text-[10px] text-slate-400 font-bold uppercase">Chủ Đề Logic</div>
            </div>
            <div className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800 text-center">
              <div className="text-lg sm:text-xl font-black text-emerald-300 font-mono-code">{overallPercent}%</div>
              <div className="text-[10px] text-slate-400 font-bold uppercase">Đã Thuộc ({totalMastered})</div>
            </div>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="grid grid-cols-2 p-1 rounded-2xl bg-slate-900 border border-slate-800 w-full lg:w-auto">
            <button
              type="button"
              onClick={() => setActiveView('tracks')}
              className={`px-3.5 py-2 rounded-xl text-xs font-black transition cursor-pointer flex items-center justify-center gap-1.5 text-center touch-anchor-btn ${
                activeView === 'tracks'
                  ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Layers className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">10 Khóa Học (4 Giai Đoạn)</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveView('topics')}
              className={`px-3.5 py-2 rounded-xl text-xs font-black transition cursor-pointer flex items-center justify-center gap-1.5 text-center touch-anchor-btn ${
                activeView === 'topics'
                  ? 'bg-gradient-to-r from-pink-600 to-purple-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Compass className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">12 Chủ Đề ({VOCABULARY_DATABASE.length.toLocaleString('en-US')})</span>
            </button>
          </div>

          {activeView === 'tracks' && (
            <div className="flex flex-wrap items-center justify-center lg:justify-end gap-1.5 w-full lg:w-auto">
              <button
                type="button"
                onClick={() => setSelectedPhase('all')}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-black cursor-pointer border transition whitespace-nowrap touch-anchor-btn ${
                  selectedPhase === 'all'
                    ? 'bg-amber-500 text-slate-950 border-amber-300'
                    : 'bg-slate-900 text-slate-300 border-slate-800 hover:text-white'
                }`}
              >
                🌈 Tất Cả 4 Giai Đoạn
              </button>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 w-full sm:w-auto">
                {COURSE_PHASES.map((ph) => (
                  <button
                    key={ph.id}
                    type="button"
                    onClick={() => setSelectedPhase(ph.id)}
                    className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer border transition flex items-center justify-center gap-1 whitespace-nowrap touch-anchor-btn ${
                      selectedPhase === ph.id
                        ? `bg-gradient-to-r ${ph.color} text-white border-white/50 shadow`
                        : 'bg-slate-900 text-slate-300 border-slate-800 hover:text-white'
                    }`}
                  >
                    <span className="shrink-0">{ph.icon}</span>
                    <span className="truncate">{ph.shortName}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 2. VIEW A: 10 DETAILED RESTRUCTURED COURSE TRACKS */}
      {activeView === 'tracks' && (
        <div className="space-y-4">
          {visibleTracks.map((track) => {
            const metrics = trackMetrics[track.id] || { totalWords: 0, masteredCount: 0, percent: 0, units: [] };
            const isExpanded = expandedTrackId === track.id;
            const phase = COURSE_PHASES.find((p) => p.id === track.phaseId);

            return (
              <div
                key={track.id}
                className={`rounded-3xl border ${track.border} bg-slate-900/90 p-4 sm:p-5 shadow-xl space-y-4 transition`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className={`h-14 w-14 rounded-2xl bg-gradient-to-br ${track.gradient} flex items-center justify-center text-3xl shadow-lg shrink-0 border border-white/40`}>
                      {track.icon}
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-black border ${track.badgeClass}`}>
                          {track.cefr}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-700">
                          {phase?.shortName} • {track.ageRange}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-mono-code font-bold bg-slate-950 text-cyan-300 border border-slate-800">
                          {metrics.units.length} Bài • {metrics.totalWords} Từ
                        </span>
                      </div>
                      <h3
                        onClick={() => speakWord(track.title)}
                        className="text-base sm:text-lg font-black text-white font-heading cursor-pointer hover:text-cyan-300 transition flex items-center gap-2"
                      >
                        <span>{track.title}</span>
                        <Volume2 className="h-4 w-4 text-cyan-400 shrink-0" />
                      </h3>
                      <p className="text-xs text-slate-300 leading-relaxed">{track.subtitle}</p>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-2 shrink-0">
                    <div className="flex items-center gap-2 text-xs font-mono-code">
                      <Clock className="h-3.5 w-3.5 text-amber-300" />
                      <span className="text-slate-300">{track.estimatedHours} • {track.weeklyCadence}</span>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => setExpandedTrackId(isExpanded ? null : track.id)}
                        className="px-3 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-cyan-200 text-xs font-black flex items-center gap-1.5 cursor-pointer transition"
                      >
                        <span>{isExpanded ? 'Thu gọn giáo trình' : `Xem ${metrics.units.length} bài học`}</span>
                        {isExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onNavigateTab?.('flashcards');
                          addToast?.(`📚 Đang mở kho từ vựng ${track.id}...`, 'info');
                        }}
                        className={`px-3.5 py-2 rounded-xl bg-gradient-to-r ${track.gradient} text-white text-xs font-black flex items-center gap-1.5 shadow cursor-pointer hover:scale-105 transition`}
                      >
                        <BookOpen className="h-3.5 w-3.5" />
                        <span>Học Ngay</span>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-center pt-2 border-t border-white/10">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-bold">
                      <span className="text-slate-400">Tiến độ hoàn thành khóa</span>
                      <span className="text-emerald-300 font-mono-code">{metrics.masteredCount}/{metrics.totalWords} từ ({metrics.percent}%)</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-950 border border-slate-800 overflow-hidden">
                      <div className={`h-full bg-gradient-to-r ${track.gradient}`} style={{ width: `${metrics.percent}%` }} />
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap md:justify-end">
                    {track.skillFocus.map((skill) => (
                      <span key={skill} className="px-2 py-0.5 rounded-lg bg-slate-950 border border-slate-800 text-[10.5px] font-bold text-slate-300">
                        ✦ {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {isExpanded && (
                  <div className="pt-3 border-t border-slate-800 space-y-4 animate-fadeIn">
                    <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2">
                      <div className="text-[11px] font-black uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                        <Target className="h-3.5 w-3.5" />
                        <span>Mục Tiêu Đầu Ra Của Khóa Học</span>
                      </div>
                      <ul className="space-y-1.5">
                        {track.outcomes.map((out, i) => (
                          <li key={i} className="text-xs text-slate-300 flex items-start gap-2">
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
                            <span>{out}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                      {metrics.units.map((u) => (
                        <div
                          key={u.id}
                          className="p-3 rounded-2xl bg-slate-950/90 border border-slate-800 hover:border-cyan-400/50 transition space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-black text-white truncate flex items-center gap-1.5">
                              <span>{u.icon}</span>
                              <span className="truncate">{u.name}</span>
                            </span>
                            <span className="text-[10px] font-mono-code font-bold text-cyan-300 shrink-0">
                              {u.wordCount} từ
                            </span>
                          </div>
                          <div className="text-[10.5px] text-slate-400 truncate">
                            Mẫu từ: <span className="text-slate-300">{u.sampleWords.join(', ')}</span>
                          </div>
                          <div className="flex items-center justify-between text-[10px] pt-1 border-t border-slate-900">
                            <span className="text-emerald-300 font-bold">Đã thuộc: {u.masteredCount}/{u.wordCount}</span>
                            <button
                              type="button"
                              onClick={() => onNavigateTab?.('flashcards')}
                              className="text-pink-300 hover:text-pink-200 font-black cursor-pointer"
                            >
                              Mở bài →
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* 3. VIEW B: 12 DISTINCT LOGICAL TOPICS MAP (1 / 2x6 / 3x4 / 4x3) */}
      {activeView === 'topics' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {LOGICAL_VOCAB_TOPICS.map((topic) => {
            const tm = topicMetrics[topic.id] || { totalWords: 0, masteredCount: 0, percent: 0, sampleWords: [] };
            return (
              <div
                key={topic.id}
                className="rounded-3xl border border-slate-800 hover:border-cyan-400/50 bg-slate-900/90 p-5 shadow-xl flex flex-col justify-between gap-4 transition"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className={`h-12 w-12 rounded-2xl bg-gradient-to-br ${topic.color} flex items-center justify-center text-2xl shadow-md`}>
                      {topic.icon}
                    </div>
                    <div className="text-right">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black border ${topic.badgeClass}`}>
                        {topic.categories.length} Bài • {tm.totalWords} Từ
                      </span>
                    </div>
                  </div>

                  <h3 className="text-base font-black text-white font-heading">{topic.name}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">{topic.description}</p>
                  <div className="text-[11px] text-cyan-300/90 bg-slate-950/70 px-2.5 py-1.5 rounded-xl border border-slate-800 truncate">
                    Từ tiêu biểu: {tm.sampleWords.join(', ')}...
                  </div>
                </div>

                <div className="space-y-2 pt-3 border-t border-slate-800">
                  <div className="flex items-center justify-between text-[11px] font-bold">
                    <span className="text-slate-400">Hoàn thành</span>
                    <span className="text-emerald-300 font-mono-code">{tm.masteredCount}/{tm.totalWords} ({tm.percent}%)</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-950 border border-slate-800 overflow-hidden">
                    <div className={`h-full bg-gradient-to-r ${topic.color}`} style={{ width: `${tm.percent}%` }} />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onNavigateTab?.('flashcards');
                      addToast?.(`🗂️ Chọn chủ đề "${topic.shortName}" trong Kho Từ Vựng để học trọn bộ ${tm.totalWords} từ!`, 'info');
                    }}
                    className={`w-full py-2.5 rounded-2xl bg-gradient-to-r ${topic.color} text-white font-black text-xs shadow hover:scale-[1.02] transition flex items-center justify-center gap-1.5 cursor-pointer`}
                  >
                    <span>Khám Phá Chủ Đề ({tm.totalWords} Từ)</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 4. QUICK LEARNING GATEWAYS */}
      <div className="pt-2 space-y-3">
        <h3 className="text-sm sm:text-base font-black text-white font-heading flex items-center gap-2">
          <Trophy className="h-4 w-4 text-amber-400" />
          <span>4 CỔNG LUYỆN TẬP TÍCH HỢP</span>
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {gateways.map((g) => (
            <button
              key={g.targetTab}
              type="button"
              onClick={() => onNavigateTab?.(g.targetTab)}
              className={`p-4 rounded-2xl border ${g.border} bg-slate-900/90 hover:bg-slate-800/90 text-left space-y-2 transition cursor-pointer group`}
            >
              <div className="text-2xl">{g.icon}</div>
              <div className="text-xs sm:text-sm font-black text-white group-hover:text-cyan-300 transition">{g.title}</div>
              <p className="text-[11px] text-slate-400 leading-snug">{g.desc}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
