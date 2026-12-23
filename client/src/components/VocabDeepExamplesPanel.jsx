import React, { useState, useMemo, memo } from 'react';
import {
  Volume2,
  Sparkles,
  Layers,
  BookOpen,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  Languages,
  Puzzle,
  Quote,
  GraduationCap
} from 'lucide-react';
import { getEnglishDeepVocabBundle } from '../utils/englishDeepVocabEngine.js';
import { getChineseDeepVocabBundle } from '../utils/chineseDeepVocabEngine.js';
import {
  speakWord,
  speakFunnyExample,
  speakChineseWord,
  speakVietnameseDetailed
} from '../services/nativeSpeechEngine.js';
import { cleanTheoryTextForVietnameseTts } from '../utils/theorySpeechBuilder.js';
import CopyVocabButton from './CopyVocabButton.jsx';
import { openStudyClockStudio } from '../services/studyTimerService.js';

const STAGE_FILTERS = [
  { id: 'all', label: 'Tất Cả (20)', shortLabel: 'Tất Cả' },
  { id: 'basic', label: '1–5 Cơ Bản', shortLabel: 'Cơ Bản' },
  { id: 'grammar', label: '6–10 Ngữ Pháp', shortLabel: 'Ngữ Pháp' },
  { id: 'daily', label: '11–15 Đời Sống', shortLabel: 'Đời Sống' },
  { id: 'advanced', label: '16–20 Nâng Cao', shortLabel: 'Nâng Cao' }
];

const STAGE_BADGE_STYLES = {
  basic: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35',
  grammar: 'bg-cyan-500/15 text-cyan-300 border-cyan-400/35',
  daily: 'bg-pink-500/15 text-pink-300 border-pink-400/35',
  advanced: 'bg-amber-500/15 text-amber-300 border-amber-400/35'
};

function renderHighlightedSentence(sentence, keyword, lang) {
  const text = String(sentence || '');
  const cleanKey = String(keyword || '').split('/')[0].trim();
  if (!text || !cleanKey || cleanKey.length < 1) return text;

  try {
    const escaped = cleanKey.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = lang === 'zh'
      ? new RegExp(`(${escaped})`, 'g')
      : new RegExp(`(\\b${escaped}(?:s|es|ed|ing)?\\b)`, 'gi');
    const parts = text.split(regex);
    if (parts.length <= 1) return text;
    return parts.map((part, idx) => {
      const matched = lang === 'zh'
        ? part === cleanKey
        : new RegExp(`^${escaped}(?:s|es|ed|ing)?$`, 'i').test(part);
      return matched ? (
        <mark
          key={`${idx}-${part}`}
          className="px-1 py-0.5 rounded-md bg-cyan-500/25 text-cyan-200 border border-cyan-400/35 font-black"
        >
          {part}
        </mark>
      ) : (
        <React.Fragment key={`${idx}-${part}`}>{part}</React.Fragment>
      );
    });
  } catch {
    return text;
  }
}

function buildCopyAllPayload(bundle) {
  if (!bundle) return '';
  const lines = [
    `=== ${bundle.word} (${bundle.meaning}) — ${bundle.posTitle} ===`,
    bundle.usageSummary ? `Tổng quan: ${bundle.usageSummary}` : '',
    '',
    '--- CẤU TRÚC & NGỮ PHÁP ---',
    ...(bundle.structures || []).map(
      (s, i) =>
        `${i + 1}. ${s.title}\n   Công thức: ${s.formula}\n   Cách dùng: ${s.usage}\n   Ví dụ: ${
          bundle.lang === 'zh' ? `${s.sampleZh} (${s.samplePy}) -> ${s.sampleVi}` : `${s.sampleEn} -> ${s.sampleVi}`
        }\n   Lưu ý: ${s.pitfall}`
    ),
    '',
    '--- 20 CÂU VÍ DỤ SIÊU CHI TIẾT ---',
    ...(bundle.examples20 || []).map((ex) =>
      bundle.lang === 'zh'
        ? `${String(ex.num).padStart(2, '0')}. [${ex.tag} • ${ex.pattern}] ${ex.zh} | ${ex.pinyin} ("${ex.viPhonetic}") -> ${ex.vi}`
        : `${String(ex.num).padStart(2, '0')}. [${ex.tag} • ${ex.pattern}] ${ex.en} -> ${ex.vi}`
    )
  ];
  return lines.filter(Boolean).join('\n');
}

const ExampleItemCard = memo(function ExampleItemCard({ ex, lang, keyword, addToast }) {
  const badgeStyle = STAGE_BADGE_STYLES[ex.stage] || STAGE_BADGE_STYLES.basic;
  const primaryText = lang === 'zh' ? ex.zh : ex.en;
  const copyLine = lang === 'zh'
    ? `${ex.zh} (${ex.pinyin}) — ${ex.vi}`
    : `${ex.en} — ${ex.vi}`;

  const handlePlayNormal = () => {
    if (lang === 'zh') {
      speakChineseWord(ex.zh, ex.vi, { bilingual: false });
    } else {
      speakWord(ex.en, { lang: 'en-US' });
    }
  };

  const handlePlaySlow = () => {
    if (lang === 'zh') {
      speakChineseWord(ex.zh, ex.vi, { slow: true, bilingual: false });
    } else {
      speakWord(ex.en, { lang: 'en-US', rate: 0.72 });
    }
  };

  const handlePlayBilingual = () => {
    if (lang === 'zh') {
      speakChineseWord(ex.zh, ex.vi, { bilingual: true });
    } else {
      speakFunnyExample({ funnyExample: ex.en, funnyExampleVi: ex.vi, word: keyword || ex.en });
    }
  };

  return (
    <div className="rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-cyan-500/40 p-3 space-y-2 transition">
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center justify-center min-w-[26px] h-5 px-1.5 rounded-md bg-slate-800 text-slate-200 border border-slate-700 text-[10px] font-black font-mono-code">
            #{String(ex.num).padStart(2, '0')}
          </span>
          <span className={`px-2 py-0.5 rounded-full border text-[10px] font-extrabold ${badgeStyle}`}>
            {ex.tag}
          </span>
          <span className="px-2 py-0.5 rounded-full bg-slate-950/80 border border-slate-700/80 text-[10px] font-bold text-slate-300 font-mono-code">
            {ex.pattern}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handlePlayNormal}
            className="px-2 py-1 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/30 border border-cyan-400/35 text-[10px] font-bold text-cyan-200 inline-flex items-center gap-1 cursor-pointer transition active:scale-95"
            title="Nghe phát âm chuẩn"
          >
            <Volume2 className="h-3 w-3" />
            <span>Nghe</span>
          </button>
          <button
            type="button"
            onClick={handlePlaySlow}
            className="px-2 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/30 border border-emerald-400/35 text-[10px] font-bold text-emerald-200 inline-flex items-center gap-1 cursor-pointer transition active:scale-95"
            title="Nghe chậm 0.72x"
          >
            <span>🐢 Chậm</span>
          </button>
          <button
            type="button"
            onClick={handlePlayBilingual}
            className="px-2 py-1 rounded-lg bg-pink-500/15 hover:bg-pink-500/30 border border-pink-400/35 text-[10px] font-bold text-pink-200 inline-flex items-center gap-1 cursor-pointer transition active:scale-95"
            title="Nghe song ngữ (Câu gốc -> Nghĩa tiếng Việt)"
          >
            <Languages className="h-3 w-3" />
            <span className="hidden sm:inline">Song ngữ</span>
          </button>
          {ex.vi && (
            <button
              type="button"
              onClick={() => speakVietnameseDetailed(cleanTheoryTextForVietnameseTts(ex.vi))}
              className="px-2 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/30 border border-emerald-400/35 text-[10px] font-bold text-emerald-200 inline-flex items-center gap-1 cursor-pointer transition active:scale-95"
              title="Nghe nghĩa tiếng Việt"
            >
              <span>🇻🇳</span>
            </button>
          )}
          <CopyVocabButton
            text={copyLine}
            addToast={addToast}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 cursor-pointer transition"
            iconClassName="h-3 w-3"
            title="Sao chép câu ví dụ này"
          />
        </div>
      </div>

      <div className="space-y-1">
        <p className={`text-sm sm:text-[15px] font-bold text-white leading-snug ${lang === 'zh' ? 'tracking-wide' : ''}`}>
          {renderHighlightedSentence(primaryText, keyword, lang)}
        </p>

        {lang === 'zh' && ex.pinyin && (
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px]">
            <span className="font-mono-code font-bold text-cyan-300">{ex.pinyin}</span>
            {ex.viPhonetic && (
              <span className="text-pink-300 font-semibold">"{ex.viPhonetic}"</span>
            )}
          </div>
        )}

        <p className="text-xs text-slate-300 leading-relaxed">
          👉 <span className="text-slate-200">{ex.vi}</span>
        </p>
      </div>
    </div>
  );
});

export function VocabDeepExamplesPanel({ lang = 'en', item, addToast, compactDefault = true }) {
  const [activeTab, setActiveTab] = useState('examples');
  const [stageFilter, setStageFilter] = useState('all');
  const [expandedAll, setExpandedAll] = useState(!compactDefault);

  const itemKey = `${lang}:${item?.id || ''}:${item?.word || item?.hanzi || ''}:${item?.meaning || ''}`;

  const bundle = useMemo(() => {
    if (!item) return null;
    return lang === 'zh'
      ? getChineseDeepVocabBundle(item)
      : getEnglishDeepVocabBundle(item);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemKey, item]);

  const filteredExamples = useMemo(() => {
    if (!bundle?.examples20) return [];
    if (stageFilter === 'all') return bundle.examples20;
    return bundle.examples20.filter((ex) => ex.stage === stageFilter);
  }, [bundle, stageFilter]);

  const visibleExamples = useMemo(() => {
    if (stageFilter !== 'all' || expandedAll) return filteredExamples;
    return filteredExamples.slice(0, 4);
  }, [filteredExamples, stageFilter, expandedAll]);

  const copyAllText = useMemo(() => buildCopyAllPayload(bundle), [bundle]);

  if (!bundle) return null;

  const firstStructure = bundle.structures?.[0];

  return (
    <div className="rounded-2xl sm:rounded-3xl bg-slate-950/90 border border-cyan-500/35 p-3 sm:p-4 space-y-3 text-left shadow-lg">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1 min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border border-cyan-400/40 text-[10px] font-black uppercase tracking-wider text-cyan-200">
              <Sparkles className="h-3 w-3 text-amber-300" />
              20 Câu Ví Dụ &amp; Cấu Trúc Siêu Chi Tiết
            </span>
            <span className="px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-[10px] font-extrabold text-amber-300">
              {bundle.posTitle}
            </span>
          </div>
          {bundle.usageSummary && (
            <p className="text-[11px] sm:text-xs text-slate-300 leading-relaxed">
              {bundle.usageSummary}
            </p>
          )}
        </div>

        <CopyVocabButton
          text={copyAllText}
          label="Chép trọn 20 câu"
          copiedLabel="Đã chép 20 câu!"
          addToast={addToast}
          className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-cyan-500/20 border border-slate-700 hover:border-cyan-400/50 text-[11px] font-bold text-cyan-200 inline-flex items-center gap-1.5 cursor-pointer transition shrink-0"
          iconClassName="h-3.5 w-3.5"
          title="Sao chép toàn bộ cấu trúc ngữ pháp và 20 câu ví dụ"
        />
      </div>

      {/* Primary Grammar Structure Spotlight (Always visible for instant clarity) */}
      {firstStructure && (
        <div className="rounded-2xl bg-indigo-950/45 border border-indigo-400/35 p-2.5 sm:p-3 space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <span className="text-[10px] font-black uppercase tracking-wider text-indigo-300 inline-flex items-center gap-1">
              <Puzzle className="h-3 w-3 text-indigo-400" />
              Cấu Trúc Trọng Tâm: {firstStructure.title}
            </span>
            <code className="px-2 py-0.5 rounded-md bg-slate-950/90 border border-indigo-400/30 text-[11px] font-bold text-amber-300 font-mono-code break-all">
              {firstStructure.formula}
            </code>
          </div>
          <p className="text-[11px] text-slate-200 leading-relaxed">
            {firstStructure.usage} <span className="text-indigo-300 font-semibold">({firstStructure.patternVi})</span>
          </p>
        </div>
      )}

      {/* Navigation Tabs — EXACT 4 EVEN (2x2 mobile / 4x1 desktop) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 rounded-2xl bg-slate-900/90 border border-slate-800">
        <button
          type="button"
          onClick={() => setActiveTab('examples')}
          className={`w-full py-2 px-2 rounded-xl text-[11px] sm:text-xs font-black flex items-center justify-center gap-1 cursor-pointer transition ${
            activeTab === 'examples'
              ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow'
              : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
          }`}
        >
          <BookOpen className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">20 Ví Dụ</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('structures')}
          className={`w-full py-2 px-2 rounded-xl text-[11px] sm:text-xs font-black flex items-center justify-center gap-1 cursor-pointer transition ${
            activeTab === 'structures'
              ? 'bg-gradient-to-r from-purple-500 to-pink-600 text-white shadow'
              : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
          }`}
        >
          <Layers className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">Cấu Trúc ({bundle.structures.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('academic')}
          className={`w-full py-2 px-2 rounded-xl text-[11px] sm:text-xs font-black flex items-center justify-center gap-1 cursor-pointer transition ${
            activeTab === 'academic'
              ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-slate-950 shadow'
              : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
          }`}
        >
          <GraduationCap className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">Học Thuật</span>
        </button>

        <button
          type="button"
          onClick={() => openStudyClockStudio({ subjectId: lang === 'zh' ? 'chinese' : 'english', tab: 'clock' })}
          className="w-full py-2 px-2 rounded-xl text-[11px] sm:text-xs font-black flex items-center justify-center gap-1 cursor-pointer transition bg-cyan-500/15 hover:bg-cyan-500/30 text-cyan-200 border border-cyan-400/30"
        >
          <span>⏱️</span>
          <span className="truncate">Đồng Hồ 3D</span>
        </button>
      </div>

      {/* TAB 1: 20 EXAMPLES */}
      {activeTab === 'examples' && (
        <div className="space-y-2.5">
          {/* Stage filter pills */}
          <div className="flex flex-wrap gap-1.5">
            {STAGE_FILTERS.map((st) => {
              const active = stageFilter === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => {
                    setStageFilter(st.id);
                    if (st.id !== 'all') setExpandedAll(true);
                  }}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold border cursor-pointer transition ${
                    active
                      ? 'bg-cyan-500/25 border-cyan-400 text-cyan-200 shadow-sm'
                      : 'bg-slate-900 border-slate-700/80 text-slate-400 hover:text-slate-200 hover:border-slate-600'
                  }`}
                >
                  <span className="hidden sm:inline">{st.label}</span>
                  <span className="sm:hidden">{st.shortLabel}</span>
                </button>
              );
            })}
          </div>

          {/* Example rows */}
          <div className="space-y-2 max-h-[420px] overflow-y-auto pr-0.5 custom-scrollbar">
            {visibleExamples.map((ex) => (
              <ExampleItemCard
                key={`${ex.num}-${ex.stage}`}
                ex={ex}
                lang={bundle.lang}
                keyword={bundle.word}
                addToast={addToast}
              />
            ))}
          </div>

          {/* Expand/Collapse button when showing 'all' */}
          {stageFilter === 'all' && filteredExamples.length > 4 && (
            <button
              type="button"
              onClick={() => setExpandedAll((prev) => !prev)}
              className="w-full py-2.5 px-3 rounded-2xl bg-slate-900 hover:bg-cyan-500/15 border border-cyan-500/35 text-xs font-black text-cyan-200 flex items-center justify-center gap-1.5 cursor-pointer transition"
            >
              {expandedAll ? (
                <>
                  <ChevronUp className="h-4 w-4" />
                  <span>Thu Gọn Lại (Hiển thị 4 câu tiêu biểu)</span>
                </>
              ) : (
                <>
                  <ChevronDown className="h-4 w-4" />
                  <span>Mở Xem Đầy Đủ Tất Cả {filteredExamples.length} Câu Ví Dụ (#1 → #{filteredExamples.length})</span>
                </>
              )}
            </button>
          )}
        </div>
      )}

      {/* TAB 2: GRAMMAR STRUCTURES, MORPHOLOGY & COLLOCATIONS */}
      {activeTab === 'structures' && (
        <div className="space-y-3">
          {/* Morphology 4-tile Grid */}
          {Array.isArray(bundle.morphology) && bundle.morphology.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[10px] font-black uppercase tracking-wider text-emerald-300">
                🔬 Giải Phẫu Hình Thái &amp; Biến Thể Từ
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {bundle.morphology.map((m, idx) => (
                  <div
                    key={`${m.label}-${idx}`}
                    className="rounded-xl bg-slate-900/90 border border-slate-800 p-2 space-y-0.5"
                  >
                    <div className="text-[10px] font-bold text-slate-400">{m.label}</div>
                    <div className="text-xs font-black text-emerald-300 break-words">{m.value}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Collocations */}
          {Array.isArray(bundle.collocations) && bundle.collocations.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[10px] font-black uppercase tracking-wider text-pink-300">
                🧲 Cụm Từ Kết Hợp Tự Nhiên (Collocations — Bấm để nghe)
              </div>
              <div className="flex flex-wrap gap-1.5">
                {bundle.collocations.map((col, idx) => (
                  <button
                    key={`${col}-${idx}`}
                    type="button"
                    onClick={() =>
                      bundle.lang === 'zh'
                        ? speakChineseWord(col, '', { bilingual: false })
                        : speakWord(col, { lang: 'en-US' })
                    }
                    className="px-2.5 py-1 rounded-xl bg-pink-500/15 hover:bg-pink-500/30 border border-pink-400/35 text-xs font-bold text-pink-200 inline-flex items-center gap-1 cursor-pointer transition active:scale-95"
                    title="Bấm để nghe cụm từ này"
                  >
                    <Volume2 className="h-3 w-3 text-pink-300" />
                    <span>{col}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Structure Formula Cards */}
          <div className="space-y-2 max-h-[380px] overflow-y-auto pr-0.5">
            {bundle.structures.map((st, idx) => {
              const sampleOrig = bundle.lang === 'zh' ? st.sampleZh : st.sampleEn;
              const copyStructText = `${st.title}\nCông thức: ${st.formula}\nCách dùng: ${st.usage}\nVí dụ: ${sampleOrig} -> ${st.sampleVi}\nLưu ý: ${st.pitfall}`;
              return (
                <div
                  key={st.id || idx}
                  className="rounded-2xl bg-slate-900/85 border border-purple-500/30 p-3 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="text-xs font-black text-purple-200">
                        {idx + 1}. {st.title}
                      </div>
                      <code className="inline-block px-2 py-0.5 rounded-lg bg-slate-950 border border-purple-400/30 text-[11px] font-bold text-amber-300 font-mono-code">
                        {st.formula}
                      </code>
                    </div>
                    <CopyVocabButton
                      text={copyStructText}
                      addToast={addToast}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 cursor-pointer shrink-0"
                      iconClassName="h-3 w-3"
                      title="Sao chép cấu trúc này"
                    />
                  </div>

                  <p className="text-xs text-slate-200 leading-relaxed">
                    {st.usage}{' '}
                    {st.patternVi && (
                      <span className="text-cyan-300 font-semibold">• Khung dịch: {st.patternVi}</span>
                    )}
                  </p>

                  {/* Sample box */}
                  <div className="rounded-xl bg-slate-950/90 border border-slate-800 p-2.5 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-black uppercase text-cyan-300 inline-flex items-center gap-1">
                        <Quote className="h-3 w-3" />
                        Ví dụ minh họa
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            bundle.lang === 'zh'
                              ? speakChineseWord(sampleOrig, st.sampleVi, { bilingual: false })
                              : speakWord(sampleOrig, { lang: 'en-US' })
                          }
                          className="px-2 py-0.5 rounded-md bg-cyan-500/15 hover:bg-cyan-500/30 border border-cyan-400/35 text-[10px] font-bold text-cyan-200 cursor-pointer"
                        >
                          🔊 Nghe
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            bundle.lang === 'zh'
                              ? speakChineseWord(sampleOrig, st.sampleVi, { slow: true, bilingual: false })
                              : speakWord(sampleOrig, { lang: 'en-US', rate: 0.72 })
                          }
                          className="px-2 py-0.5 rounded-md bg-emerald-500/15 hover:bg-emerald-500/30 border border-emerald-400/35 text-[10px] font-bold text-emerald-200 cursor-pointer"
                        >
                          🐢 Chậm
                        </button>
                      </div>
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-white">{sampleOrig}</div>
                    {bundle.lang === 'zh' && st.samplePy && (
                      <div className="text-[11px] font-mono-code font-bold text-cyan-300">{st.samplePy}</div>
                    )}
                    <div className="text-xs text-slate-300">👉 {st.sampleVi}</div>
                  </div>

                  {/* Pitfall warning */}
                  {st.pitfall && (
                    <div className="rounded-xl bg-amber-500/10 border border-amber-400/30 px-2.5 py-1.5 text-[11px] text-amber-200 flex items-start gap-1.5">
                      <AlertTriangle className="h-3.5 w-3.5 text-amber-400 shrink-0 mt-0.5" />
                      <span>{st.pitfall}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: ULTRA-DETAILED ACADEMIC DICTIONARY PROFILE */}
      {activeTab === 'academic' && bundle.academicProfile && (
        <div className="space-y-3">
          {/* CEFR/HSK & Register Badges */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div className="rounded-2xl bg-amber-500/10 border border-amber-400/35 p-3 space-y-1">
              <div className="text-[10px] font-black uppercase tracking-wider text-amber-300">
                🎓 Chuẩn Khảo Thí &amp; Cấp Độ Học Thuật
              </div>
              <div className="text-sm font-black text-white">{bundle.academicProfile.frameworkLabel}</div>
              <div className="text-[11px] text-amber-100/85">
                {bundle.academicProfile.tierDesc} • Lĩnh vực: <strong className="text-white">{bundle.academicProfile.domain}</strong>
              </div>
            </div>
            <div className="rounded-2xl bg-cyan-500/10 border border-cyan-400/35 p-3 space-y-1">
              <div className="text-[10px] font-black uppercase tracking-wider text-cyan-300">
                🗣️ Văn Phong &amp; Ngữ Cảnh (Register)
              </div>
              <div className="text-sm font-black text-cyan-200">{bundle.academicProfile.registerTag}</div>
              <div className="text-[11px] text-slate-200">{bundle.academicProfile.registerDesc}</div>
            </div>
          </div>

          {/* Etymology / Roots / Radical Analysis */}
          {bundle.academicProfile.etymology && (
            <div className="rounded-2xl bg-indigo-950/50 border border-indigo-400/35 p-3 space-y-1.5">
              <div className="text-[10px] font-black uppercase tracking-wider text-indigo-300">
                🧬 {bundle.lang === 'zh' ? 'Chiết Tự • Hán–Việt • Bộ Thủ' : 'Từ Nguyên • Tiền Tố / Hậu Tố (Latin–Hy Lạp)'}
              </div>
              <div className="text-xs sm:text-sm font-black text-white">
                {bundle.academicProfile.etymology.label}
              </div>
              <p className="text-[11px] text-slate-200 leading-relaxed">
                {bundle.academicProfile.etymology.meaning}
              </p>
              {bundle.academicProfile.etymology.siblings?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {bundle.academicProfile.etymology.siblings.map((sib, i) => (
                    <span
                      key={`${sib}-${i}`}
                      className="px-2 py-0.5 rounded-lg bg-slate-900 border border-indigo-400/30 text-[11px] font-bold text-indigo-200"
                    >
                      {sib}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Synonyms & Antonyms */}
          {(bundle.academicProfile.synonyms?.length > 0 || bundle.academicProfile.antonyms?.length > 0) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {bundle.academicProfile.synonyms?.length > 0 && (
                <div className="rounded-2xl bg-emerald-500/10 border border-emerald-400/30 p-2.5 space-y-1.5">
                  <div className="text-[10px] font-black uppercase tracking-wider text-emerald-300">
                    ≈ Từ Đồng Nghĩa Học Thuật (Synonyms)
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {bundle.academicProfile.synonyms.map((s) => (
                      <span key={s} className="px-2 py-0.5 rounded-lg bg-emerald-500/20 border border-emerald-400/35 text-[11px] font-bold text-emerald-100">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {bundle.academicProfile.antonyms?.length > 0 && (
                <div className="rounded-2xl bg-rose-500/10 border border-rose-400/30 p-2.5 space-y-1.5">
                  <div className="text-[10px] font-black uppercase tracking-wider text-rose-300">
                    ≠ Từ Trái Nghĩa (Antonyms)
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {bundle.academicProfile.antonyms.map((a) => (
                      <span key={a} className="px-2 py-0.5 rounded-lg bg-rose-500/20 border border-rose-400/35 text-[11px] font-bold text-rose-100">
                        {a}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Vietnamese Learner Traps */}
          {bundle.academicProfile.viTraps?.length > 0 && (
            <div className="rounded-2xl bg-amber-500/10 border border-amber-400/35 p-3 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <div className="text-[10px] font-black uppercase tracking-wider text-amber-300 flex items-center gap-1">
                  <AlertTriangle className="h-3.5 w-3.5 text-amber-400" />
                  Bẫy Hay Sai Nhất Của Người Việt
                </div>
                <button
                  type="button"
                  onClick={() =>
                    speakVietnameseDetailed(
                      cleanTheoryTextForVietnameseTts(
                        `Phân tích học thuật từ ${bundle.word}, nghĩa là ${bundle.meaning}. ${bundle.academicProfile.etymology?.label || ''}: ${bundle.academicProfile.etymology?.meaning || ''}. Lưu ý bẫy hay sai của người Việt: ${(bundle.academicProfile.viTraps || []).join('. ')}`
                      )
                    )
                  }
                  className="px-2 py-0.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/40 text-emerald-200 text-[10px] font-black cursor-pointer inline-flex items-center gap-1"
                  title="Nghe giảng học thuật & bẫy người Việt bằng giọng Tiếng Việt"
                >
                  <Volume2 className="h-3 w-3" />
                  <span>🇻🇳 Nghe giảng</span>
                </button>
              </div>
              <ul className="space-y-1 text-[11px] text-amber-100 list-disc list-inside leading-relaxed">
                {bundle.academicProfile.viTraps.map((t, i) => (
                  <li key={i}>{t.replace(/\*\*/g, '')}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Active Recall Prompt */}
          {bundle.academicProfile.selfCheckPrompt && (
            <div className="rounded-2xl bg-slate-900 border border-fuchsia-400/35 p-3 flex items-start justify-between gap-2">
              <div className="space-y-0.5 text-[11px]">
                <div className="text-[10px] font-black uppercase tracking-wider text-fuchsia-300">
                  🎯 Tự Kiểm Tra Phản Xạ (Active Recall)
                </div>
                <p className="text-slate-100 leading-relaxed">{bundle.academicProfile.selfCheckPrompt}</p>
              </div>
              <CopyVocabButton
                text={[
                  `[HỌC THUẬT] ${bundle.word} — ${bundle.meaning}`,
                  bundle.academicProfile.frameworkLabel,
                  `Register: ${bundle.academicProfile.registerTag}`,
                  `Từ nguyên/Bộ thủ: ${bundle.academicProfile.etymology?.label || ''} (${bundle.academicProfile.etymology?.meaning || ''})`,
                  bundle.academicProfile.synonyms?.length ? `Đồng nghĩa: ${bundle.academicProfile.synonyms.join(', ')}` : '',
                  bundle.academicProfile.antonyms?.length ? `Trái nghĩa: ${bundle.academicProfile.antonyms.join(', ')}` : '',
                  `Bẫy người Việt: ${(bundle.academicProfile.viTraps || []).join(' | ')}`
                ].filter(Boolean).join('\n')}
                addToast={addToast}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 cursor-pointer shrink-0"
                iconClassName="h-3 w-3"
                title="Sao chép hồ sơ học thuật"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default VocabDeepExamplesPanel;
