import React, { useState, useEffect, useMemo } from 'react';
import { Play, Star, Trophy, Eye, Volume2 } from 'lucide-react';
import SuperExerciseRunner from '../SuperExerciseRunner.jsx';
import { GameTopBar, RadialGauge, RadarPentagonSvg, CelebrationBurst } from './GameStudioHud.jsx';
import {
  getNextUniqueExerciseBatch,
  buildFlashMemoryRound,
  computeIqTitle
} from '../../services/superArenaEngine.js';
import { speakWord, speakChineseWord } from '../../services/nativeSpeechEngine.js';
import { recordArenaSessionResult } from '../../services/superArenaStorage.js';
import { getGameLevelEngine } from '../../services/gameLevelSystem.js';
import { playClickSound, playMatchSound, playMismatchSound, playVictorySound, playHintSound } from '../../utils/gameAudio.js';

const brainShowLevelEngine = getGameLevelEngine('brain_sprint');

const getShowRounds = (langFilter = 'both') => [
  { num: 1, key: 'vocab', short: 'Từ vựng', icon: '⚡', title: 'Vòng 1: Khởi Động Phản Xạ', desc: '3 câu Trắc nghiệm đa sắc thái — đồng hồ 18 giây/câu.', mult: 1, mode: 'mcq', count: 3, secs: 18 },
  { num: 2, key: 'memory', short: 'Trí nhớ', icon: '👁️', title: 'Vòng 2: Siêu Trí Nhớ Chớp Nhoáng', desc: 'Ghi nhớ 4 cặp từ đúng chuẩn trong 6 giây rồi úp lại ghép cặp!', mult: 1.5, mode: 'flash_memory', count: 4, secs: 6 },
  {
    num: 3,
    key: 'grammar',
    short: 'Ngữ pháp',
    icon: '🧩',
    title: 'Vòng 3: Xếp Hình Ngữ Pháp',
    desc: langFilter === 'en'
      ? '3 câu Sắp xếp cụm từ Tiếng Anh đúng ngữ pháp — 25 giây/câu.'
      : '3 câu Sắp xếp cụm từ Song ngữ Anh–Trung cân đối — 25 giây/câu.',
    mult: 1.5,
    mode: 'scramble',
    count: 3,
    secs: 25
  },
  {
    num: 4,
    key: 'writing',
    short: langFilter === 'en' ? 'Đánh vần' : 'Hán tự',
    icon: '✍️',
    title: langFilter === 'en' ? 'Vòng 4: Bậc Thầy Đánh Vần EN' : 'Vòng 4: Bậc Thầy Hán Tự & Viết',
    desc: langFilter === 'en'
      ? '2 câu Đánh vần & viết tay từ Tiếng Anh chuẩn — Điểm ×2!'
      : '2 câu Viết Hán tự / Đánh vần kèm bảng viết tay — Điểm ×2!',
    mult: 2,
    mode: 'write_hanzi',
    count: 2,
    secs: 35
  },
  { num: 5, key: 'translate', short: 'Phiên dịch', icon: '👑', title: 'Vòng 5: Chung Kết Đa Ngữ Tốc Độ', desc: '2 câu Dịch nâng cao (Cấp +1) — Điểm ×3 quyết định!', mult: 3, mode: 'translate', count: 2, secs: 28 }
];

const SHOW_RULES = [
  { title: 'Cấu trúc 5 vòng & hệ số', detail: 'V1 (×1.0) → V2 Flash Memory (×1.5) → V3 Ngữ pháp (×1.5) → V4 Viết (×2.0) → V5 Chung kết (×3.0).' },
  { title: 'Ngôi Sao Hy Vọng (×2)', detail: 'Dùng 1 lần duy nhất cho cả trận để nhân đôi toàn bộ điểm kiếm được ở vòng đang chơi (tối đa ×6 ở Vòng 5!).' },
  { title: 'Công thức Xếp Hạng IQ', detail: 'Trung bình % của 5 trục năng lực: ≥92% (S+) • ≥82% (S) • ≥70% (A) • ≥55% (B) • IQ = 85 + 0.75 × TB%.' }
];

function FlashMemoryStage({ pairs, onDone }) {
  const [phase, setPhase] = useState('memorize');
  const [countdown, setCountdown] = useState(6);
  const [selectedLeft, setSelectedLeft] = useState(null);
  const [matchedUids, setMatchedUids] = useState(() => new Set());
  const [mistakes, setMistakes] = useState(0);
  const [wrongFlashUid, setWrongFlashUid] = useState(null);

  const speakTerm = (p, e) => {
    if (e) e.stopPropagation();
    if (!p?.term) return;
    try {
      if (p.lang === 'zh') speakChineseWord(p.term, '', { rate: 0.94 });
      else speakWord(p.term, { rate: 0.94 });
    } catch {}
  };

  const rightList = useMemo(() => {
    const arr = [...pairs];
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = (i * 7 + 3) % (i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }, [pairs]);

  useEffect(() => {
    if (phase !== 'memorize') return;
    if (countdown <= 0) { setPhase('match'); return; }
    const id = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(id);
  }, [phase, countdown]);

  const handlePickRight = (item) => {
    if (!selectedLeft || matchedUids.has(item.uid)) return;
    if (selectedLeft.uid === item.uid) {
      playMatchSound();
      const next = new Set([...matchedUids, item.uid]);
      setMatchedUids(next);
      setSelectedLeft(null);
      if (next.size >= pairs.length) {
        setTimeout(() => {
          onDone({ solved: pairs.length, correct: Math.max(1, pairs.length - Math.min(mistakes, pairs.length - 1)), mistakes });
        }, 450);
      }
    } else {
      playMismatchSound();
      setMistakes((m) => m + 1);
      setWrongFlashUid(item.uid);
      setTimeout(() => setWrongFlashUid(null), 420);
      setSelectedLeft(null);
    }
  };

  if (phase === 'memorize') {
    return (
      <div className="arena-panel-accent arena-grid-bg arena-reticle arena-stage-3d-enter rounded-3xl p-6 text-center space-y-5 text-white">
        <div className="flex flex-col items-center gap-2">
          <RadialGauge value={countdown} max={6} size={78} stroke={7} color={countdown <= 2 ? '#f43f5e' : '#e879f9'} centerText={`${countdown}s`} />
          <div className="text-sm font-black text-fuchsia-200 inline-flex items-center gap-1.5">
            <Eye className="w-4 h-4" /> GHI NHỚ NHANH 4 CẶP TỪ SONG NGỮ!
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 max-w-2xl mx-auto">
          {pairs.map((p, i) => (
            <div key={p.uid} data-3d-tilt="true" className="arena-card-3d rounded-2xl border border-cyan-400/40 bg-slate-950/90 p-3.5 sm:p-4 flex items-center justify-between gap-2.5">
              <div className="text-left min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-black text-amber-300">#{i + 1} • {p.lang === 'zh' ? '🇨🇳 ZH' : '🇬🇧 EN'}</span>
                  <button type="button" onClick={(e) => speakTerm(p, e)} className="p-1 rounded-md bg-cyan-500/20 text-cyan-200 cursor-pointer" title="Nghe phát âm">
                    <Volume2 className="w-3 h-3" />
                  </button>
                </div>
                <div className="text-lg sm:text-xl font-black text-white truncate">{p.term}</div>
                <div className="text-[11px] sm:text-xs text-cyan-300 truncate">{p.phonetic}</div>
              </div>
              <div className="text-right font-black text-xs sm:text-sm text-emerald-300 max-w-[140px]">{p.meaning}</div>
            </div>
          ))}
        </div>
        <button type="button" data-sparkle-click="true" onClick={() => setPhase('match')} className="arena-tactile-btn arena-btn-3d px-5 py-2 rounded-xl bg-fuchsia-600/40 border border-fuchsia-300/50 text-xs font-black cursor-pointer">
          ⚡ Đã nhớ xong — Chuyển sang ghép ngay!
        </button>
      </div>
    );
  }

  return (
    <div className="arena-panel arena-stage-3d-enter rounded-3xl p-5 sm:p-6 space-y-4 text-white">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
        <div className="font-black text-sm sm:text-base text-cyan-200">
          Ghép lại {pairs.length} cặp từ (chọn cột trái → chọn nghĩa cột phải)
        </div>
        <div className="text-xs font-black text-amber-300">
          Khớp: {matchedUids.size}/{pairs.length} • Sai: {mistakes}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:gap-4 items-stretch">
        <div className="space-y-2.5">
          {pairs.map((p) => {
            const done = matchedUids.has(p.uid);
            const active = selectedLeft?.uid === p.uid;
            return (
              <button
                key={p.uid}
                type="button"
                disabled={done}
                onClick={() => { playClickSound(); setSelectedLeft(p); speakTerm(p); }}
                className={`arena-tactile-btn ${!done ? 'arena-tile-3d' : ''} w-full min-h-[70px] rounded-2xl border-2 p-3 text-left flex flex-col justify-center cursor-pointer ${
                  done ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200 opacity-60' :
                  active ? 'bg-pink-500/30 border-pink-300 text-white' :
                  'bg-slate-900 border-white/15 hover:border-cyan-400/50'
                }`}
              >
                <div className="font-black text-sm sm:text-base truncate">{p.term}</div>
                <div className="text-[10px] text-cyan-300">{p.lang === 'zh' ? '🇨🇳 Trung' : '🇬🇧 Anh'} • 🔊</div>
              </button>
            );
          })}
        </div>

        <div className="space-y-2.5">
          {rightList.map((p) => {
            const done = matchedUids.has(p.uid);
            const isWrong = wrongFlashUid === p.uid;
            return (
              <button
                key={p.uid}
                type="button"
                disabled={done || !selectedLeft}
                onClick={() => handlePickRight(p)}
                className={`arena-tactile-btn ${!done ? 'arena-tile-3d' : ''} w-full min-h-[70px] rounded-2xl border-2 p-3 text-left flex items-center cursor-pointer ${
                  done ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200 opacity-60' :
                  isWrong ? 'bg-rose-500/35 border-rose-300 text-rose-100 arena-shake-once' :
                  selectedLeft ? 'bg-slate-900 hover:bg-cyan-700/50 border-cyan-400/55' :
                  'bg-slate-950/60 border-white/10 text-slate-400 cursor-default'
                }`}
              >
                <div className="font-bold text-xs sm:text-sm leading-snug line-clamp-2">{p.meaning}</div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function SuperBrainShowGame({ tier = 1, langFilter = 'both', arenaState, onClose, onStateUpdated }) {
  const [gameLevel, setGameLevel] = useState(() => brainShowLevelEngine.getProgress().currentLevel);
  const levelCfg = useMemo(() => brainShowLevelEngine.getConfig(gameLevel), [gameLevel]);
  const ROUNDS = useMemo(() => getShowRounds(langFilter), [langFilter]);
  const [roundIdx, setRoundIdx] = useState(0);
  const [readyToPlayRound, setReadyToPlayRound] = useState(false); // Round Briefing gate so timer never surprises player!
  const [score, setScore] = useState(0);
  const [roundPoints, setRoundPoints] = useState({}); // { 1: 300, ... }
  const [hopeStarUsed, setHopeStarUsed] = useState(false);
  const [hopeStarActive, setHopeStarActive] = useState(false);
  const [radarScores, setRadarScores] = useState({ vocab: 0, memory: 0, grammar: 0, writing: 0, translate: 0 });
  const [totals, setTotals] = useState({ solved: 0, correct: 0, bestStreak: 0, ids: [] });
  const [salt, setSalt] = useState(() => Date.now());
  const [finished, setFinished] = useState(false);

  const currentRound = ROUNDS[roundIdx] || ROUNDS[0];

  const roundData = useMemo(() => {
    const effBaseTier = Math.max(tier, levelCfg.academicTier);
    if (currentRound.mode === 'flash_memory') {
      return { pairs: buildFlashMemoryRound(effBaseTier, langFilter, currentRound.count, salt + roundIdx * 31 + gameLevel * 13) };
    }
    const effTier = currentRound.num === 5 ? Math.min(8, effBaseTier + 1) : effBaseTier;
    return {
      exercises: getNextUniqueExerciseBatch({
        mode: currentRound.mode, langFilter, tier: effTier, count: currentRound.count,
        seenIds: arenaState?.seenByMode?.[currentRound.mode] || [], sessionSalt: salt + roundIdx * 409 + gameLevel * 17
      })
    };
  }, [currentRound, tier, levelCfg.academicTier, gameLevel, langFilter, salt, roundIdx, arenaState]);

  const handleRoundFinished = (res) => {
    const pct = res.solved > 0 ? Math.round((res.correct / res.solved) * 100) : 0;
    const starMult = hopeStarActive ? 2 : 1;
    const pts = Math.round((res.correct * 100 * currentRound.mult * starMult + (res.bestStreak || 0) * 15) * levelCfg.scoreMult);
    const nextScore = score + pts;
    const nextRadar = { ...radarScores, [currentRound.key]: pct };
    const nextTotals = {
      solved: totals.solved + res.solved,
      correct: totals.correct + res.correct,
      bestStreak: Math.max(totals.bestStreak, res.bestStreak || 0),
      ids: [...totals.ids, ...(res.exerciseIds || [])]
    };
    setScore(nextScore);
    setRoundPoints((prev) => ({ ...prev, [currentRound.num]: pts }));
    setRadarScores(nextRadar);
    setTotals(nextTotals);
    setHopeStarActive(false);
    setReadyToPlayRound(false);

    if (roundIdx + 1 >= ROUNDS.length) {
      setFinished(true);
      playVictorySound();
      const nextProg = brainShowLevelEngine.completeLevel(gameLevel, pct >= 80 ? 3 : 2, nextScore);
      setGameLevel(nextProg.currentLevel);
      const saved = recordArenaSessionResult({
        mode: 'mixed', gameId: 'brain_sprint', tier: Math.max(tier, levelCfg.academicTier),
        solved: nextTotals.solved, correct: nextTotals.correct,
        sessionBestStreak: nextTotals.bestStreak, exerciseIds: nextTotals.ids, sprintScore: nextScore
      });
      onStateUpdated?.(saved);
    } else {
      setRoundIdx((r) => r + 1);
    }
  };

  if (finished) {
    const avgPct = Math.round(Object.values(radarScores).reduce((a, b) => a + b, 0) / 5);
    const iqScore = 85 + Math.round(avgPct * 0.75);
    const grade = avgPct >= 92 ? 'S+' : avgPct >= 82 ? 'S' : avgPct >= 70 ? 'A' : avgPct >= 55 ? 'B' : 'C';
    const iqMeta = computeIqTitle(avgPct);
    const prevBest = Number(arenaState?.games?.sprintBestScore) || 0;
    const isNewRecord = score > 0 && score >= prevBest;
    const axes = ROUNDS.map((r) => ({ label: r.short, value: radarScores[r.key] }));

    return (
      <div className="relative arena-shell arena-panel-accent arena-grid-bg arena-stage-3d-enter rounded-3xl p-5 sm:p-8 text-white space-y-6 overflow-hidden">
        <CelebrationBurst burstKey={score + 777} />
        <div className="text-center space-y-2 relative z-10">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-amber-300 via-pink-500 to-cyan-400 text-slate-950 text-3xl font-black shadow-2xl arena-hop-once">
            {grade}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className={`px-3 py-1 rounded-full border text-xs font-black ${iqMeta.badgeCls}`}>
              {iqMeta.emoji} {iqMeta.title}
            </span>
            {isNewRecord && (
              <span className="px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-black">
                🔥 KỶ LỤC MỚI!
              </span>
            )}
          </div>
          <h2 className="text-xl sm:text-3xl font-black text-amber-300 inline-flex items-center justify-center gap-2 w-full">
            <Trophy className="w-6 h-6 sm:w-7 sm:h-7" /> TỔNG KẾT SIÊU TRÍ TUỆ VŨ TRỤ
          </h2>
          <p className="text-xs sm:text-sm text-slate-300">
            Tổng điểm: <strong className="text-cyan-300">{score.toLocaleString()}</strong> • Đúng {totals.correct}/{totals.solved} • Chỉ số IQ Ngôn Ngữ: <strong className="text-pink-300">{iqScore}</strong>
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center max-w-4xl mx-auto">
          <div className="rounded-3xl bg-slate-950/80 border border-white/15 p-4">
            <div className="text-[11px] font-black tracking-wider text-cyan-300 uppercase text-center mb-1">
              Biểu Đồ Radar Ngũ Giác IQ
            </div>
            <RadarPentagonSvg axes={axes} />
          </div>

          <div className="space-y-2.5">
            <div className="text-[11px] font-black tracking-wider text-amber-300 uppercase">Bảng Điểm Chi Tiết 5 Vòng</div>
            {ROUNDS.map((r) => (
              <div key={r.num} className="rounded-xl bg-slate-950/80 border border-white/10 px-3.5 py-2.5 flex items-center justify-between text-xs">
                <div>
                  <div className="font-black text-white">{r.icon} Vòng {r.num}: {r.short} <span className="text-slate-400">(×{r.mult})</span></div>
                  <div className="text-[10.5px] text-cyan-300">Chính xác: {radarScores[r.key]}%</div>
                </div>
                <span className="font-black text-amber-300">+{roundPoints[r.num] || 0}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              setRoundIdx(0); setReadyToPlayRound(false); setScore(0); setRoundPoints({});
              setHopeStarUsed(false); setHopeStarActive(false);
              setRadarScores({ vocab: 0, memory: 0, grammar: 0, writing: 0, translate: 0 });
              setTotals({ solved: 0, correct: 0, bestStreak: 0, ids: [] });
              setSalt(Date.now()); setFinished(false);
            }}
            data-sparkle-click="true"
            className="arena-tactile-btn arena-btn-3d px-6 py-2.5 rounded-2xl bg-gradient-to-r from-pink-500 to-amber-500 font-black text-sm cursor-pointer"
          >
            ▶ Thi Đấu Mùa Mới
          </button>
          <button type="button" onClick={onClose} className="px-6 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 font-bold text-sm cursor-pointer">
            Quay Về Sảnh
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="arena-shell arena-stage-3d-enter space-y-4 text-white">
      <GameTopBar
        badge="GAMESHOW IQ • 5 VÒNG"
        badgeCls="bg-fuchsia-500/20 text-fuchsia-200 border-fuchsia-400/40"
        title="Siêu Trí Tuệ Vũ Trụ"
        subtitle={`Kỷ lục cao nhất: ${(arenaState?.games?.sprintBestScore || 0).toLocaleString()} điểm • Đang ở Vòng ${currentRound.num}/5`}
        objective={`${currentRound.title} — ${currentRound.desc}`}
        accentGrad="from-violet-950 via-fuchsia-950 to-slate-900"
        stats={[
          { label: 'Tổng điểm', value: score.toLocaleString(), tone: 'border-amber-400/40 text-amber-300' },
          { label: 'Vòng hiện tại', value: `${currentRound.num} / 5`, tone: 'border-fuchsia-400/40 text-fuchsia-200' },
          { label: 'Hệ số điểm', value: `×${currentRound.mult * (hopeStarActive ? 2 : 1)}`, tone: 'border-cyan-400/40 text-cyan-200' }
        ]}
        rules={SHOW_RULES}
        level100={{
          gameId: 'brain_sprint',
          level: gameLevel,
          onSelectLevel: (lv) => {
            setGameLevel(lv);
            setRoundIdx(0);
            setReadyToPlayRound(false);
            setSalt(Date.now());
          }
        }}
        onClose={onClose}
        rightExtra={
          <button
            type="button"
            disabled={hopeStarUsed || hopeStarActive}
            data-sparkle-click="true"
            onClick={() => { playHintSound(); setHopeStarUsed(true); setHopeStarActive(true); }}
            className={`arena-tactile-btn arena-btn-3d inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-black border cursor-pointer disabled:opacity-40 ${
              hopeStarActive ? 'bg-yellow-400 text-slate-950 border-white' : 'bg-yellow-500/25 border-yellow-400/45 text-yellow-100'
            }`}
          >
            <Star className="w-3.5 h-3.5" />
            <span>{hopeStarActive ? 'ĐANG BẬT ×2!' : 'Ngôi Sao (×2)'}</span>
          </button>
        }
      />

      {/* 5-Round Esports Scoreboard Stepper */}
      <div className="grid grid-cols-5 gap-2">
        {ROUNDS.map((r, i) => (
          <div
            key={r.num}
            className={`rounded-2xl p-2 sm:p-2.5 border text-center ${
              i < roundIdx ? 'bg-emerald-500/20 border-emerald-400/45 text-emerald-200' :
              i === roundIdx ? 'bg-gradient-to-r from-pink-500/35 to-cyan-500/35 border-white text-white shadow-lg' :
              'bg-slate-900/80 border-white/10 text-slate-400'
            }`}
          >
            <div className="text-xs font-black">{r.icon} V{r.num}</div>
            <div className="text-[10px] font-bold hidden sm:block truncate">{r.short}</div>
            <div className="text-[10px] text-amber-300 font-black mt-0.5">
              {i < roundIdx ? `+${roundPoints[r.num] || 0}` : `×${r.mult}`}
            </div>
          </div>
        ))}
      </div>

      {/* Round Briefing Gate (player clicks Start when ready!) */}
      {!readyToPlayRound ? (
        <div key={`brief_${roundIdx}`} className="arena-panel-accent arena-grid-bg arena-reticle arena-stage-3d-enter rounded-3xl p-8 text-center space-y-4">
          <div className="inline-flex px-3 py-1 rounded-full bg-fuchsia-500/25 border border-fuchsia-300/45 text-xs font-black text-fuchsia-100">
            CHUẨN BỊ • HỆ SỐ ×{currentRound.mult * (hopeStarActive ? 2 : 1)}
          </div>
          <div className="text-5xl">{currentRound.icon}</div>
          <h3 className="text-2xl sm:text-3xl font-black text-white">{currentRound.title}</h3>
          <p className="text-sm text-slate-300 max-w-lg mx-auto">{currentRound.desc}</p>
          {!hopeStarUsed && (
            <p className="text-xs text-amber-300">
              💡 Mẹo: Bạn có thể bấm <strong>⭐ Ngôi Sao (×2)</strong> ở góc phải phía trên trước khi bắt đầu vòng này!
            </p>
          )}
          <div className="pt-2">
            <button
              type="button"
              data-sparkle-click="true"
              onClick={() => { playClickSound(); setReadyToPlayRound(true); }}
              className="arena-tactile-btn arena-btn-3d inline-flex items-center gap-2 px-8 py-3 rounded-2xl bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-500 text-white font-black text-sm shadow-xl cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>BẮT ĐẦU VÒNG {currentRound.num}</span>
            </button>
          </div>
        </div>
      ) : currentRound.mode === 'flash_memory' ? (
        <FlashMemoryStage key={`flash_${salt}_${roundIdx}`} pairs={roundData.pairs} onDone={handleRoundFinished} />
      ) : (
        <SuperExerciseRunner
          key={`show_${salt}_${roundIdx}`}
          exercises={roundData.exercises}
          title={`${currentRound.icon} ${currentRound.title}`}
          subtitle={`Hệ số điểm vòng này: ×${currentRound.mult * (hopeStarActive ? 2 : 1)}`}
          tier={currentRound.num === 5 ? Math.min(8, tier + 1) : tier}
          secondsPerQuestion={currentRound.secs}
          onComplete={handleRoundFinished}
          onCancel={onClose}
        />
      )}
    </div>
  );
}
