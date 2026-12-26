import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Award,
  CheckCircle2,
  Flame,
  Lock,
  Search,
  Sparkles,
  Trophy,
  Volume2,
  X,
  Zap
} from 'lucide-react';
import {
  getGame100Actions,
  getGame100Meta,
  getGameActionProgress,
  promoteGameLevel,
  subscribeGame100Actions,
  verifyAndExecuteAction
} from '../../services/game100ActionsEngine.js';
import { PVZ_QUIZ_SOURCES, drawPvzRichQuestion } from '../../services/pvzQuestionBankAdapter.js';
import { speakWord, speakChineseWord, stopSpeaking } from '../../services/nativeSpeechEngine.js';
import { playClickSound, playMatchSound, playMismatchSound, playVictorySound } from '../../utils/gameAudio.js';

const RARITY_STYLES = {
  'Thường': 'bg-slate-500/20 text-slate-200 border-slate-400/30',
  'Hiếm': 'bg-sky-500/20 text-sky-200 border-sky-300/40',
  'Sử Thi': 'bg-purple-500/25 text-purple-100 border-purple-300/45',
  'Huyền Thoại': 'bg-amber-400/25 text-amber-100 border-amber-300/55'
};

/**
 * Game100ActionsStudio — Unified 100-Action Mastery Deck & Mandatory Quiz-to-Continue /
 * Level-Up Gate UI attached to ALL 10 Games (1,000 unique playable actions!).
 *
 * All modals portal directly to document.body (zero scroll trap, zero backdrop-filter).
 */
export default function Game100ActionsStudio({
  gameId,
  tier = 1,
  langFilter = 'both',
  arenaState,
  onActionExecuted,
  onLevelPromoted,
  compact = false
}) {
  const meta = useMemo(() => getGame100Meta(gameId), [gameId]);
  const actions = useMemo(() => getGame100Actions(gameId), [gameId]);

  const [progress, setProgress] = useState(() => getGameActionProgress(gameId));
  const [studioOpen, setStudioOpen] = useState(false);
  const [activeCat, setActiveCat] = useState('all');
  const [rarityFilter, setRarityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all'); // all | todo | done
  const [searchTerm, setSearchTerm] = useState('');
  const [sourceId, setSourceId] = useState('all');
  const [autoRead, setAutoRead] = useState(true);
  const [quizGate, setQuizGate] = useState(null); // { action, ex, done, needed, feedback, purpose }
  const [levelUpModal, setLevelUpModal] = useState(null);
  const [lastBanner, setLastBanner] = useState('');

  useEffect(() => {
    setProgress(getGameActionProgress(gameId));
    setActiveCat('all');
    setSearchTerm('');
    return subscribeGame100Actions(() => setProgress(getGameActionProgress(gameId)));
  }, [gameId]);

  const readQuizVoice = (ex, rate = 0.95) => {
    if (!ex) return;
    const text = String(ex.audioText || ex.term || ex.prompt || '').trim();
    if (!text) return;
    try {
      if (ex.lang === 'zh' || /[\u4e00-\u9fff]/.test(text)) speakChineseWord(text, '');
      else speakWord(text, { lang: 'en', instant: true, rate });
    } catch {}
  };

  useEffect(() => {
    if (!quizGate?.ex || !autoRead) return undefined;
    const t = setTimeout(() => readQuizVoice(quizGate.ex, 0.95), 110);
    return () => clearTimeout(t);
  }, [quizGate?.ex?.id, autoRead]);

  useEffect(() => {
    if (!studioOpen && !quizGate && !levelUpModal) return undefined;
    const prevOverflow = typeof document !== 'undefined' ? document.body.style.overflow : '';
    if (typeof document !== 'undefined') document.body.style.overflow = 'hidden';
    const onKey = (ev) => {
      if (ev.key === 'Escape') {
        if (quizGate) {
          stopSpeaking();
          setQuizGate(null);
        } else if (levelUpModal) {
          setLevelUpModal(null);
        } else if (studioOpen) {
          setStudioOpen(false);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      if (typeof document !== 'undefined') document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [studioOpen, Boolean(quizGate), Boolean(levelUpModal)]);

  useEffect(() => {
    return () => {
      try { stopSpeaking(); } catch {}
    };
  }, []);

  const drawQuestionFor = (seedOffset = 0) =>
    drawPvzRichQuestion({
      sourceId,
      langFilter,
      tier: Math.max(1, Number(tier) || progress.currentLevel || 1),
      arenaState,
      questionIndex: Date.now() + seedOffset,
      sessionSalt: Date.now() + seedOffset * 17
    });

  const openActionQuiz = (action, purpose = 'action') => {
    try { playClickSound(); } catch {}
    const ex = drawQuestionFor(action.seq || 1);
    if (!ex) return;
    setQuizGate({
      action,
      ex,
      done: 0,
      needed: purpose === 'gate' ? 1 : action.quizCount || 1,
      feedback: null,
      purpose
    });
  };

  const handleAnswerQuiz = (opt) => {
    if (!quizGate || quizGate.feedback) return;
    const isCorrect = Boolean(opt?.isCorrect);
    const correctOpt = quizGate.ex.options.find((o) => o.isCorrect);
    const answerDisplay = correctOpt?.label || quizGate.ex.answer || '';

    if (!isCorrect) {
      try { playMismatchSound(); } catch {}
      verifyAndExecuteAction(gameId, quizGate.action.id, false, { awardExternal: false });
      setProgress(getGameActionProgress(gameId));
      setQuizGate((prev) =>
        prev
          ? {
              ...prev,
              feedback: {
                ok: false,
                answerDisplay,
                explanationVi: prev.ex.explanationVi || 'Hãy đọc kỹ câu hỏi và thử câu mới để mở khóa thao tác nhé!'
              }
            }
          : null
      );
      return;
    }

    try { playMatchSound(); } catch {}
    const nextDone = quizGate.done + 1;
    if (nextDone < quizGate.needed) {
      setQuizGate((prev) =>
        prev
          ? {
              ...prev,
              done: nextDone,
              feedback: {
                ok: true,
                answerDisplay: `Đúng ${nextDone}/${prev.needed} câu! Tiếp tục câu kế để kích hoạt "${prev.action.name}"`,
                explanationVi: prev.ex.explanationVi || ''
              }
            }
          : null
      );
      setTimeout(() => {
        const nextEx = drawQuestionFor(nextDone * 41);
        setQuizGate((prev) => (prev && nextEx ? { ...prev, ex: nextEx, feedback: null } : null));
      }, 850);
      return;
    }

    const res = verifyAndExecuteAction(gameId, quizGate.action.id, true);
    setProgress(res.progress);
    onActionExecuted?.(res);
    setLastBanner(`✅ ${res.action.emoji} ${res.action.name} (+${res.xpEarned} XP • +${res.coinsEarned}🪙)`);
    setTimeout(() => setLastBanner(''), 3400);

    setQuizGate((prev) =>
      prev
        ? {
            ...prev,
            done: nextDone,
            feedback: {
              ok: true,
              answerDisplay: `Đã mở khóa "${res.action.name}" • ${res.action.effect} (+${res.xpEarned} XP, +${res.coinsEarned}🪙)!`,
              explanationVi: res.levelUpReady
                ? '🏆 Bạn đã giải đủ bài tập! Cổng Lên Cấp đã mở sẵn sàng!'
                : `Tiến độ qua màn: ${res.progress.levelGateSolved}/${res.progress.levelGateRequired} câu đúng.`
            }
          }
        : null
    );
    setTimeout(() => {
      stopSpeaking();
      setQuizGate(null);
    }, 1050);
  };

  const handleRetryNewQuestion = () => {
    if (!quizGate) return;
    try { playClickSound(); } catch {}
    const nextEx = drawQuestionFor(Math.floor(Math.random() * 999));
    if (nextEx) setQuizGate((prev) => (prev ? { ...prev, ex: nextEx, feedback: null } : null));
  };

  const handleTryLevelUp = () => {
    const res = promoteGameLevel(gameId);
    if (!res.ok) {
      // Hard gate: prompt learner directly with a mandatory question!
      const nextTodo = actions.find((a) => !progress.executedIds.includes(a.id)) || actions[0];
      openActionQuiz(nextTodo, 'gate');
      return;
    }
    try { playVictorySound(); } catch {}
    setProgress(res.progress);
    setLevelUpModal(res);
    onLevelPromoted?.(res);
  };

  const quickActions = useMemo(() => {
    const undone = actions.filter((a) => !progress.executedIds.includes(a.id));
    return (undone.length >= 3 ? undone : actions).slice(0, 3);
  }, [actions, progress.executedIds]);

  const filteredActions = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return actions.filter((a) => {
      if (activeCat !== 'all' && a.categoryId !== activeCat) return false;
      if (rarityFilter !== 'all' && a.rarity !== rarityFilter) return false;
      const done = progress.executedIds.includes(a.id);
      if (statusFilter === 'done' && !done) return false;
      if (statusFilter === 'todo' && done) return false;
      if (q && !`${a.code} ${a.name} ${a.effect} ${a.categoryName}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [actions, activeCat, rarityFilter, statusFilter, searchTerm, progress.executedIds]);

  const gateRatio = Math.min(1, progress.levelGateSolved / Math.max(1, progress.levelGateRequired));
  const doneCount = progress.executedIds.length;

  return (
    <>
      {/* Sleek Compact 100-Action Command Ribbon & Hard Level-Up Gate Bar */}
      <div
        data-game-100-bar="true"
        data-game-id={gameId}
        className={`g100-bar-shell silk-view-enter ${compact ? 'px-2.5 py-2' : 'px-3 py-2.5 mt-2'} text-white`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* Left: 100-Action Studio Trigger + Done Counter */}
          <div className="flex items-center gap-2 flex-wrap min-w-0">
            <button
              type="button"
              data-open-100-actions="true"
              onClick={() => {
                try { playClickSound(); } catch {}
                setStudioOpen(true);
              }}
              className="silk-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-500/80 via-fuchsia-500/75 to-pink-500/80 border border-pink-200/45 text-white font-black text-[11px] sm:text-xs cursor-pointer shadow-sm"
            >
              <Zap className="w-3.5 h-3.5 text-amber-200" />
              <span>100 Thao Tác ({doneCount}/100)</span>
            </button>

            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white/[0.06] border border-white/12 text-[10.5px] font-bold">
              <Flame className="w-3 h-3 text-amber-300" />
              <span className="text-amber-200 tabular-nums">×{progress.combo}</span>
              <span className="text-slate-400">•</span>
              <span className="text-sky-200 tabular-nums">Cấp {progress.currentLevel}</span>
            </div>

            {/* Quick-Fire 3 Actions (Desktop/Tablet) */}
            <div className="hidden xl:flex items-center gap-1.5">
              {quickActions.map((act) => (
                <button
                  key={act.id}
                  type="button"
                  onClick={() => openActionQuiz(act, 'action')}
                  className="silk-btn inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/[0.05] hover:bg-pink-400/20 border border-white/12 hover:border-pink-200/40 text-[10.5px] font-bold text-slate-100 cursor-pointer"
                  title={act.description}
                >
                  <span>{act.emoji}</span>
                  <span className="truncate max-w-[125px]">{act.name}</span>
                  <Lock className="w-2.5 h-2.5 text-amber-200 shrink-0" />
                </button>
              ))}
            </div>
          </div>

          {/* Right: Mastery Gate Progress + Hard Level-Up Button */}
          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap ml-auto">
            <div className="flex items-center gap-2 min-w-[128px]">
              <div className="space-y-0.5 flex-1">
                <div className="flex items-center justify-between text-[9.5px] font-black">
                  <span className={progress.levelUpReady ? 'text-emerald-300' : 'text-pink-100'}>
                    {progress.levelUpReady ? 'Đủ điều kiện!' : 'Giải để qua màn'}
                  </span>
                  <span className="tabular-nums text-amber-200">
                    {progress.levelGateSolved}/{progress.levelGateRequired}
                  </span>
                </div>
                <div className="silk-progress-track h-2 rounded-full p-[1px]">
                  <div
                    className="silk-progress-fill"
                    style={{
                      transform: `scaleX(${Math.max(0.04, gateRatio)})`,
                      transition: 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1)'
                    }}
                  />
                </div>
              </div>
            </div>

            <button
              type="button"
              data-game-levelup-btn="true"
              onClick={handleTryLevelUp}
              className={`silk-btn inline-flex items-center gap-1 px-3 py-1.5 rounded-xl font-black text-[11px] border cursor-pointer shrink-0 ${
                progress.levelUpReady
                  ? 'bg-gradient-to-r from-emerald-400 via-sky-300 to-amber-300 text-slate-950 border-white/80 shadow-md'
                  : 'bg-white/[0.07] hover:bg-amber-400/20 text-amber-200 border-amber-300/35'
              }`}
            >
              {progress.levelUpReady ? <Trophy className="w-3.5 h-3.5" /> : <Lock className="w-3 h-3" />}
              <span>{progress.levelUpReady ? `Lên Cấp ${Math.min(100, progress.currentLevel + 1)} →` : 'Giải Đề Qua Màn'}</span>
            </button>
          </div>
        </div>

        {lastBanner && (
          <div className="g100-pop mt-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-300/40 text-emerald-100 text-[10.5px] font-bold">
            {lastBanner}
          </div>
        )}
      </div>

      {/* FULL 100-ACTION STUDIO MODAL (Portaled to document.body — zero scroll trap!) */}
      {studioOpen && typeof document !== 'undefined' && createPortal(
        <div
          data-game-100-studio="true"
          className="uni-q-backdrop"
          onClick={() => setStudioOpen(false)}
        >
          <div className="g100-studio-card silk-modal-card p-3.5 sm:p-5 text-white gap-3" onClick={(e) => e.stopPropagation()}>
            {/* Header */}
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/10 shrink-0">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xl">{meta.emoji}</span>
                  <h2 className="text-sm sm:text-lg font-black text-white truncate">
                    100 Thao Tác &amp; Hành Động — {meta.name}
                  </h2>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-400/20 border border-emerald-300/40 text-emerald-200 text-[10px] font-black">
                    {doneCount}/100 đã mở
                  </span>
                </div>
                <p className="text-[11px] text-sky-200/90 mt-0.5 truncate">
                  Bắt buộc giải đúng bài tập để kích hoạt thao tác &amp; mở cổng lên Cấp {Math.min(100, progress.currentLevel + 1)} ({progress.levelGateSolved}/{progress.levelGateRequired} câu đúng)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setStudioOpen(false)}
                className="silk-btn p-2 rounded-xl bg-white/[0.08] hover:bg-white/[0.16] text-slate-200 cursor-pointer shrink-0"
                aria-label="Đóng bảng 100 thao tác"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Filters */}
            <div className="space-y-2 shrink-0">
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative flex-1 min-w-[160px]">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Tìm thao tác (#001..#100, hiệu ứng...)"
                    className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-950/75 border border-white/15 text-xs text-white placeholder:text-slate-400"
                  />
                </div>
                <select
                  value={sourceId}
                  onChange={(e) => setSourceId(e.target.value)}
                  className="px-2.5 py-1.5 rounded-xl bg-slate-950/80 border border-white/15 text-[11px] font-bold text-cyan-200"
                  aria-label="Nguồn câu hỏi"
                >
                  {PVZ_QUIZ_SOURCES.map((s) => (
                    <option key={s.id} value={s.id}>{s.emoji} {s.label}</option>
                  ))}
                </select>
                <select
                  value={rarityFilter}
                  onChange={(e) => setRarityFilter(e.target.value)}
                  className="px-2.5 py-1.5 rounded-xl bg-slate-950/80 border border-white/15 text-[11px] font-bold text-amber-200"
                >
                  <option value="all">Tất cả độ hiếm</option>
                  <option value="Thường">Thường</option>
                  <option value="Hiếm">Hiếm</option>
                  <option value="Sử Thi">Sử Thi (2 câu)</option>
                  <option value="Huyền Thoại">Huyền Thoại (3 câu)</option>
                </select>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-2.5 py-1.5 rounded-xl bg-slate-950/80 border border-white/15 text-[11px] font-bold text-pink-100"
                >
                  <option value="all">Tất cả ({actions.length})</option>
                  <option value="todo">Chưa làm ({100 - doneCount})</option>
                  <option value="done">Đã hoàn thành ({doneCount})</option>
                </select>
              </div>

              {/* 10 Category Pills */}
              <div className="g100-scroll-thin flex items-center gap-1.5 overflow-x-auto pb-1">
                <button
                  type="button"
                  onClick={() => setActiveCat('all')}
                  className={`silk-btn px-2.5 py-1 rounded-full text-[10.5px] font-black border whitespace-nowrap cursor-pointer ${
                    activeCat === 'all'
                      ? 'bg-pink-400/30 border-pink-200/70 text-white'
                      : 'bg-white/[0.05] border-white/12 text-slate-300'
                  }`}
                >
                  Tất cả (100)
                </button>
                {meta.categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCat(cat.id)}
                    className={`silk-btn px-2.5 py-1 rounded-full text-[10.5px] font-bold border whitespace-nowrap cursor-pointer ${
                      activeCat === cat.id
                        ? 'bg-sky-400/25 border-sky-200/65 text-white'
                        : 'bg-white/[0.05] border-white/12 text-slate-300'
                    }`}
                  >
                    {cat.emoji} {cat.name} (10)
                  </button>
                ))}
              </div>
            </div>

            {/* 100 Actions Grid */}
            <div className="g100-scroll-thin flex-1 min-h-0 overflow-y-auto pr-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {filteredActions.map((act) => {
                const isDone = progress.executedIds.includes(act.id);
                return (
                  <button
                    key={act.id}
                    type="button"
                    onClick={() => openActionQuiz(act, 'action')}
                    className={`g100-action-card ${isDone ? 'is-done' : ''} p-3 text-left flex flex-col justify-between gap-2 cursor-pointer`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="font-mono-code text-[10px] font-black text-sky-300">{act.code}</span>
                        <span className={`px-1.5 py-0.5 rounded-full border text-[9.5px] font-black ${RARITY_STYLES[act.rarity] || RARITY_STYLES['Thường']}`}>
                          {act.rarity}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 font-black text-xs text-white">
                        <span className="text-base leading-none">{act.emoji}</span>
                        <span className="truncate">{act.name}</span>
                      </div>
                      <div className="text-[10.5px] text-cyan-200/90 font-semibold">{act.effect}</div>
                    </div>

                    <div className="flex items-center justify-between gap-1 pt-1.5 border-t border-white/10 text-[10px] font-bold">
                      <span className="text-amber-200">+{act.xpReward} XP • +{act.coinReward}🪙</span>
                      <span className={`inline-flex items-center gap-1 ${isDone ? 'text-emerald-300' : 'text-pink-200'}`}>
                        {isDone ? <CheckCircle2 className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                        {isDone ? 'Luyện lại' : `${act.quizCount} câu`}
                      </span>
                    </div>
                  </button>
                );
              })}
              {filteredActions.length === 0 && (
                <div className="col-span-full py-10 text-center text-xs text-slate-400">
                  Không tìm thấy thao tác phù hợp — hãy thử từ khóa khác.
                </div>
              )}
            </div>

            {/* Footer Gate Status */}
            <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 shrink-0 text-xs">
              <div className="text-slate-300 font-semibold">
                Tổng đã nhận: <span className="text-amber-200 font-black">+{progress.totalActionXp} XP</span> •{' '}
                <span className="text-amber-300 font-black">+{progress.totalActionCoins}🪙</span> • Kỷ lục chuỗi:{' '}
                <span className="text-pink-200 font-black">×{progress.bestCombo}</span>
              </div>
              <button
                type="button"
                onClick={handleTryLevelUp}
                className="silk-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-400 via-sky-300 to-amber-300 text-slate-950 font-black text-xs cursor-pointer"
              >
                <Trophy className="w-3.5 h-3.5" />
                {progress.levelUpReady
                  ? `Mở Cấp ${Math.min(100, progress.currentLevel + 1)} Ngay →`
                  : `Giải Câu Để Lên Cấp (${progress.levelGateSolved}/${progress.levelGateRequired})`}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* MANDATORY ZERO-SCROLL QUIZ GATE MODAL (Portaled to document.body!) */}
      {quizGate && typeof document !== 'undefined' && createPortal(
        <div data-game-action-quiz="true" className="uni-q-backdrop">
          <div
            className={`uni-q-frame border border-pink-200/35 text-white ${
              quizGate.feedback ? (quizGate.feedback.ok ? 'g100-pop' : 'g100-shake') : ''
            }`}
            style={{
              background:
                'radial-gradient(circle at 12% 0%, rgba(249,168,212,0.16), transparent 46%), linear-gradient(164deg, rgba(24,20,56,0.98) 0%, rgba(12,17,40,0.99) 100%)'
            }}
          >
            <div className="flex items-center justify-between gap-2 shrink-0">
              <div className="min-w-0">
                <div className="text-[10px] font-black text-amber-300 uppercase tracking-wide truncate">
                  {quizGate.ex.sourceLabel} • {quizGate.purpose === 'gate' ? 'CỔNG BẮT BUỘC QUA MÀN' : `THAO TÁC ${quizGate.action.code}`} • {quizGate.done}/{quizGate.needed}
                </div>
                <h3 className="text-sm sm:text-base font-black text-white truncate">
                  {quizGate.action.emoji} {quizGate.action.name} — {quizGate.action.effect}
                </h3>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setAutoRead((v) => !v)}
                  className={`silk-btn px-2 py-1 rounded-lg border text-[10px] font-black cursor-pointer ${
                    autoRead ? 'bg-emerald-500/25 border-emerald-300/45 text-emerald-100' : 'bg-white/10 border-white/15 text-slate-300'
                  }`}
                >
                  {autoRead ? 'Tự Đọc' : 'Tắt Đọc'}
                </button>
                <button
                  type="button"
                  onClick={() => readQuizVoice(quizGate.ex, 0.72)}
                  className="silk-btn px-2 py-1 rounded-lg bg-amber-500/20 border border-amber-300/35 text-amber-200 text-[10px] font-black cursor-pointer"
                >
                  0.75×
                </button>
                <button
                  type="button"
                  onClick={() => readQuizVoice(quizGate.ex, 0.95)}
                  className="silk-btn p-1.5 rounded-lg bg-sky-500/25 border border-sky-300/45 text-sky-100 cursor-pointer"
                  aria-label="Đọc lại câu hỏi"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stopSpeaking();
                    setQuizGate(null);
                  }}
                  className="silk-btn p-1.5 rounded-lg bg-white/10 text-slate-300 cursor-pointer"
                  aria-label="Đóng"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="uni-q-prompt-box rounded-2xl bg-slate-950/75 border border-white/12 space-y-1 shrink-0">
              {quizGate.ex.visualEmoji && (
                <div className="uni-q-emoji text-2xl sm:text-3xl text-center leading-none">{quizGate.ex.visualEmoji}</div>
              )}
              <div className="uni-q-prompt-text font-black text-white">{quizGate.ex.prompt}</div>
              {quizGate.ex.promptSub && (
                <div className="text-[11px] text-cyan-200/90 leading-snug">{quizGate.ex.promptSub}</div>
              )}
            </div>

            <div className="uni-q-options shrink-0">
              {quizGate.ex.options.slice(0, 4).map((opt, idx) => (
                <button
                  key={`${opt.id}_${idx}`}
                  type="button"
                  disabled={Boolean(quizGate.feedback)}
                  onClick={() => handleAnswerQuiz(opt)}
                  className={`uni-q-btn rounded-xl border text-left font-bold cursor-pointer ${
                    quizGate.feedback
                      ? opt.isCorrect
                        ? 'bg-emerald-600/35 border-emerald-300/70 text-emerald-100'
                        : 'bg-slate-950/55 border-white/10 text-slate-400'
                      : 'bg-white/[0.06] border-white/16 hover:bg-pink-400/22 hover:border-pink-200/55 text-white'
                  }`}
                >
                  <div>{String.fromCharCode(65 + idx)}. {opt.label}</div>
                  {opt.sub && <div className="text-[10px] font-normal text-amber-200/85 mt-0.5 truncate">{opt.sub}</div>}
                </button>
              ))}
            </div>

            {quizGate.feedback && (
              <div
                className={`uni-q-feedback rounded-xl border font-bold shrink-0 space-y-1.5 ${
                  quizGate.feedback.ok
                    ? 'bg-emerald-950/88 border-emerald-300/50 text-emerald-100'
                    : 'bg-rose-950/88 border-rose-300/50 text-rose-100'
                }`}
              >
                <div>{quizGate.feedback.ok ? `✅ ${quizGate.feedback.answerDisplay}` : `❌ Chưa đúng — đáp án đúng: ${quizGate.feedback.answerDisplay}`}</div>
                {quizGate.feedback.explanationVi && (
                  <div className="text-[10.5px] font-normal opacity-90">{quizGate.feedback.explanationVi}</div>
                )}
                {!quizGate.feedback.ok && (
                  <button
                    type="button"
                    onClick={handleRetryNewQuestion}
                    className="silk-btn mt-1 px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-amber-300 to-pink-300 text-slate-950 font-black text-[11px] cursor-pointer"
                  >
                    🔄 Thử Câu Khác Để Mở Khóa
                  </button>
                )}
              </div>
            )}
          </div>
        </div>,
        document.body
      )}

      {/* LEVEL-UP CELEBRATION MODAL (Portaled to document.body!) */}
      {levelUpModal && typeof document !== 'undefined' && createPortal(
        <div
          data-game-levelup-modal="true"
          className="uni-q-backdrop"
          onClick={() => setLevelUpModal(null)}
        >
          <div
            className="uni-q-frame max-w-md border border-amber-200/45 text-center text-white g100-pop"
            style={{
              background:
                'radial-gradient(circle at 50% 0%, rgba(251,191,36,0.22), transparent 48%), linear-gradient(170deg, rgba(28,22,64,0.98) 0%, rgba(13,18,44,0.99) 100%)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="inline-flex items-center justify-center gap-1.5 px-3 py-1 rounded-full bg-amber-300/20 border border-amber-200/50 text-amber-100 text-[10.5px] font-black uppercase mx-auto">
              <Award className="w-3.5 h-3.5" /> THĂNG CẤP THÀNH CÔNG!
            </div>
            <div className="text-4xl leading-none">{meta.emoji}</div>
            <div>
              <h3 className="text-xl font-black text-white">
                Cấp {levelUpModal.prevLevel} → Cấp {levelUpModal.newLevel}
              </h3>
              <p className="text-xs text-sky-200 mt-1">{meta.name} • Đã vượt cổng kiến thức!</p>
            </div>
            <div className="rounded-2xl bg-slate-950/75 border border-white/12 p-3 text-xs space-y-1">
              <div className="flex justify-between"><span>Thưởng thăng cấp XP:</span><span className="font-black text-amber-200">+{levelUpModal.bonusXp} XP</span></div>
              <div className="flex justify-between"><span>Thưởng Xu vàng:</span><span className="font-black text-amber-300">+{levelUpModal.bonusCoins}🪙</span></div>
              <div className="flex justify-between"><span>Thao tác đã mở khóa:</span><span className="font-black text-emerald-300">{doneCount}/100</span></div>
            </div>
            <button
              type="button"
              onClick={() => setLevelUpModal(null)}
              className="silk-btn w-full py-2.5 rounded-2xl bg-gradient-to-r from-emerald-400 via-sky-300 to-amber-300 text-slate-950 font-black text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" /> Chơi Tiếp Cấp {levelUpModal.newLevel} →
            </button>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
