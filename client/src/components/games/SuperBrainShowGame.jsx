import React, { useState, useEffect, useMemo } from 'react';
import { Play, Star, Trophy, Eye, Volume2, Snowflake, Shield, Flame } from 'lucide-react';
import SuperExerciseRunner from '../SuperExerciseRunner.jsx';
import { GameTopBar, RadialGauge, RadarPentagonSvg, CelebrationBurst } from './GameStudioHud.jsx';
import CoPlayLiveActionBar from './CoPlayLiveActionBar.jsx';
import { useCoStudyRoom } from '../../contexts/CoStudyRoomContext.jsx';
import { BrainShowStageArt } from './GameArtworkKit.jsx';
import {
  getNextUniqueExerciseBatch,
  buildFlashMemoryRound,
  computeIqTitle
} from '../../services/superArenaEngine.js';
import { speakEnglishInstant, speakChineseWord, prefetchEnglishAudio } from '../../services/nativeSpeechEngine.js';
import { recordArenaSessionResult } from '../../services/superArenaStorage.js';
import { getGameLevelEngine } from '../../services/gameLevelSystem.js';
import {
  playClickSound,
  playMatchSound,
  playMismatchSound,
  playVictorySound,
  playHintSound,
  playShieldBlockSound,
  playUltimateFanfareSound
} from '../../utils/gameAudio.js';

const brainShowLevelEngine = getGameLevelEngine('brain_sprint');

const getShowRounds = (langFilter = 'both') => [
  { num: 1, key: 'vocab', short: 'Từ vựng', icon: '⚡', title: 'Vòng 1: Khởi Động Phản Xạ', desc: '3 câu Trắc nghiệm đa sắc thái — đồng hồ theo Cấp 1–100.', mult: 1, mode: 'mcq', count: 3, secs: 18 },
  { num: 2, key: 'memory', short: 'Trí nhớ', icon: '👁️', title: 'Vòng 2: Siêu Trí Nhớ Chớp Nhoáng', desc: 'Ghi nhớ 4 cặp từ song ngữ siêu nhanh rồi ghép cặp chuẩn xác!', mult: 1.5, mode: 'flash_memory', count: 4, secs: 6 },
  {
    num: 3,
    key: 'grammar',
    short: 'Ngữ pháp',
    icon: '🧩',
    title: 'Vòng 3: Xếp Hình Ngữ Pháp',
    desc: langFilter === 'en'
      ? '3 câu Sắp xếp cụm từ Tiếng Anh đúng ngữ pháp — áp lực tốc độ.'
      : '3 câu Sắp xếp cụm từ Song ngữ Anh–Trung cân đối — áp lực tốc độ.',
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
      ? '2 câu Đánh vần & viết tay Tiếng Anh chuẩn — Điểm ×2!'
      : '2 câu Viết Hán tự / Đánh vần kèm bảng viết tay — Điểm ×2!',
    mult: 2,
    mode: 'write_hanzi',
    count: 2,
    secs: 35
  },
  { num: 5, key: 'translate', short: 'Phiên dịch', icon: '👑', title: 'Vòng 5: Chung Kết Đa Ngữ Tốc Độ', desc: '2 câu Dịch nâng cao (Cấp +1) — Điểm ×3 quyết định!', mult: 3, mode: 'translate', count: 2, secs: 28 }
];

const SHOW_RULES = [
  { title: 'Cấu trúc 5 Vòng & Hệ Số', detail: 'V1 (×1.0) → V2 Flash Memory (×1.5) → V3 Ngữ pháp (×1.5) → V4 Viết (×2.0) → V5 Chung kết (×3.0), tự động thích nghi theo Cấp 1–100.' },
  { title: '3 Quyền Trợ Giúp Gameshow', detail: '⭐ Ngôi Sao (×2 điểm vòng) • ⏱️ Đồng Hồ Băng (+12s/câu vòng này) • 🛡️ Khiên An Toàn (bảo vệ 1 lỗi sai / +150 điểm sàn).' },
  { title: 'Thanh Nhiệt Trường Quay (Hype)', detail: 'Đạt ≥70% mỗi vòng nạp Nhiệt Trường Quay. Khi Hype ≥ 75%, bạn kích hoạt 🔥 SIÊU THIÊN TÀI (+25% Tổng Điểm Chung Kết)!' }
];

function FlashMemoryStage({ pairs, memorizeSecs = 6, safetyShield = false, onDone }) {
  const [phase, setPhase] = useState('memorize');
  const [countdown, setCountdown] = useState(memorizeSecs);
  const [selectedLeft, setSelectedLeft] = useState(null);
  const [matchedUids, setMatchedUids] = useState(() => new Set());
  const [mistakes, setMistakes] = useState(0);
  const [shieldAvailable, setShieldAvailable] = useState(safetyShield);
  const [shieldBlockedMsg, setShieldBlockedMsg] = useState('');
  const [wrongFlashUid, setWrongFlashUid] = useState(null);

  // Warm Studio Cloud Neural HD audio for all English Flash Memory pairs on mount!
  useEffect(() => {
    const enTerms = (pairs || []).filter((p) => p?.lang !== 'zh' && p?.term).map((p) => p.term);
    if (enTerms.length > 0) prefetchEnglishAudio(enTerms, { limit: 8, concurrency: 2 });
  }, [pairs]);

  const speakTerm = (p, e) => {
    if (e) e.stopPropagation();
    if (!p?.term) return;
    try {
      if (p.lang === 'zh') speakChineseWord(p.term, '');
      else speakEnglishInstant(p.term);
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
      if (shieldAvailable) {
        playShieldBlockSound();
        setShieldAvailable(false);
        setShieldBlockedMsg('🛡️ Khiên An Toàn đã miễn trừ lỗi nhầm đầu tiên!');
        setTimeout(() => setShieldBlockedMsg(''), 2500);
      } else {
        playMismatchSound();
        setMistakes((m) => m + 1);
      }
      setWrongFlashUid(item.uid);
      setTimeout(() => setWrongFlashUid(null), 420);
      setSelectedLeft(null);
    }
  };

  if (phase === 'memorize') {
    return (
      <div className="arena-panel-accent arena-grid-bg arena-reticle arena-stage-3d-enter rounded-3xl p-6 text-center space-y-5 text-white">
        <div className="flex flex-col items-center gap-2">
          <RadialGauge value={countdown} max={Math.max(1, memorizeSecs)} size={78} stroke={7} color={countdown <= 2 ? '#f43f5e' : '#e879f9'} centerText={`${countdown}s`} />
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
          Khớp: {matchedUids.size}/{pairs.length} • Sai: {mistakes}{shieldAvailable ? ' • 🛡️ Khiên ON' : ''}
        </div>
      </div>

      {shieldBlockedMsg && (
        <div className="arena-pop-once rounded-xl bg-cyan-500/20 border border-cyan-400/50 px-3 py-1.5 text-xs font-black text-cyan-100">
          {shieldBlockedMsg}
        </div>
      )}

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
  const coStudyRoom = useCoStudyRoom();
  const [coopBanner, setCoopBanner] = useState('');
  const levelCfg = useMemo(() => brainShowLevelEngine.getConfig(gameLevel), [gameLevel]);
  const ROUNDS = useMemo(() => {
    const baseSec = levelCfg?.baseTimerSec || 18;
    const flashSec = Math.max(3, Math.round((levelCfg?.flashMs || 5500) / 850));
    return getShowRounds(langFilter).map((r) => ({
      ...r,
      secs: r.mode === 'flash_memory' ? flashSec : Math.max(8, baseSec + (r.secs - 18))
    }));
  }, [langFilter, levelCfg]);
  const [roundIdx, setRoundIdx] = useState(0);
  const [readyToPlayRound, setReadyToPlayRound] = useState(false);
  const [score, setScore] = useState(0);
  const [roundPoints, setRoundPoints] = useState({});
  const [hypePct, setHypePct] = useState(20); // Studio Crowd Hype 0..100%

  // 3 Authentic Gameshow Lifelines (1 use each per show)
  const [hopeStarUsed, setHopeStarUsed] = useState(false);
  const [hopeStarActive, setHopeStarActive] = useState(false);
  const [freezeUsed, setFreezeUsed] = useState(false);
  const [freezeActive, setFreezeActive] = useState(false);
  const [safetyUsed, setSafetyUsed] = useState(false);
  const [safetyActive, setSafetyActive] = useState(false);

  const [radarScores, setRadarScores] = useState({ vocab: 0, memory: 0, grammar: 0, writing: 0, translate: 0 });
  const [totals, setTotals] = useState({ solved: 0, correct: 0, bestStreak: 0, ids: [] });
  const [salt, setSalt] = useState(() => Date.now());
  const [finished, setFinished] = useState(false);

  // Receive live Hype boost & round updates from teammates in the online room!
  useEffect(() => {
    if (!coStudyRoom?.subscribeCoPlayGameEvents) return undefined;
    return coStudyRoom.subscribeCoPlayGameEvents((ev) => {
      if (ev?.type !== 'COPLAY_GAME_ACTION' || ev.gameId !== 'brain_sprint') return;
      if (ev.actionKind === 'team_hype') {
        playHintSound();
        setHypePct((h) => Math.min(100, h + 15));
        setCoopBanner(`🔥 ${ev.senderAvatar || '🐼'} ${ev.senderName || 'Bạn'} vừa bơm +15% Nhiệt Trường Quay (điểm bạn: ${Number(ev.payload?.score || 0).toLocaleString()})!`);
      }
    });
  }, [coStudyRoom]);

  const currentRound = ROUNDS[roundIdx] || ROUNDS[0];
  const effectiveRoundSecs = currentRound.secs + (freezeActive ? (currentRound.mode === 'flash_memory' ? 4 : 12) : 0);

  const roundData = useMemo(() => {
    const effBaseTier = Math.max(tier, levelCfg.academicTier);
    if (currentRound.mode === 'flash_memory') {
      return { pairs: buildFlashMemoryRound(effBaseTier, langFilter, currentRound.count, salt + roundIdx * 31 + gameLevel * 13) };
    }
    const effTier = currentRound.num === 5 ? Math.min(8, effBaseTier + 1) : effBaseTier;
    return {
      exercises: getNextUniqueExerciseBatch({
        mode: currentRound.mode, langFilter, tier: effTier, count: currentRound.count,
        seenIds: arenaState?.seenByMode?.[currentRound.mode] || [], sessionSalt: salt + roundIdx * 409 + gameLevel * 17,
        sourceBucket: 'game_brain_sprint'
      })
    };
  }, [currentRound, tier, levelCfg.academicTier, gameLevel, langFilter, salt, roundIdx, arenaState]);

  const handleRoundFinished = (res) => {
    const pct = res.solved > 0 ? Math.round((res.correct / res.solved) * 100) : 0;
    const starMult = hopeStarActive ? 2 : 1;
    const rawPts = Math.round((res.correct * 100 * currentRound.mult * starMult + (res.bestStreak || 0) * 15) * levelCfg.scoreMult);
    const pts = safetyActive ? Math.max(Math.round(150 * currentRound.mult), rawPts) : rawPts;
    const nextHype = Math.min(100, Math.max(10, hypePct + (pct >= 100 ? 30 : pct >= 70 ? 20 : -10)));
    const nextRadar = { ...radarScores, [currentRound.key]: pct };
    const nextTotals = {
      solved: totals.solved + res.solved,
      correct: totals.correct + res.correct,
      bestStreak: Math.max(totals.bestStreak, res.bestStreak || 0),
      ids: [...totals.ids, ...(res.exerciseIds || [])]
    };

    const isLastRound = roundIdx + 1 >= ROUNDS.length;
    const hypeBonusMult = isLastRound && nextHype >= 75 ? 1.25 : 1.0;
    const finalScore = Math.round((score + pts) * hypeBonusMult);

    setScore(finalScore);
    setHypePct(nextHype);
    setRoundPoints((prev) => ({ ...prev, [currentRound.num]: pts }));
    setRadarScores(nextRadar);
    setTotals(nextTotals);
    setHopeStarActive(false);
    setFreezeActive(false);
    setSafetyActive(false);
    setReadyToPlayRound(false);

    if (isLastRound) {
      setFinished(true);
      if (nextHype >= 75) playUltimateFanfareSound();
      else playVictorySound();
      const nextProg = brainShowLevelEngine.completeLevel(gameLevel, pct >= 80 ? 3 : 2, finalScore);
      setGameLevel(nextProg.currentLevel);
      const saved = recordArenaSessionResult({
        mode: 'mixed', gameId: 'brain_sprint', tier: Math.max(tier, levelCfg.academicTier),
        solved: nextTotals.solved, correct: nextTotals.correct,
        sessionBestStreak: nextTotals.bestStreak, exerciseIds: nextTotals.ids, sprintScore: finalScore
      });
      onStateUpdated?.(saved);
    } else {
      setRoundIdx((r) => r + 1);
    }
  };

  const resetShow = () => {
    setRoundIdx(0); setReadyToPlayRound(false); setScore(0); setRoundPoints({}); setHypePct(20);
    setHopeStarUsed(false); setHopeStarActive(false);
    setFreezeUsed(false); setFreezeActive(false);
    setSafetyUsed(false); setSafetyActive(false);
    setRadarScores({ vocab: 0, memory: 0, grammar: 0, writing: 0, translate: 0 });
    setTotals({ solved: 0, correct: 0, bestStreak: 0, ids: [] });
    setSalt(Date.now()); setFinished(false);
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
            {hypePct >= 75 && (
              <span className="px-3 py-1 rounded-full bg-fuchsia-500/30 border border-fuchsia-300 text-fuchsia-100 text-xs font-black">
                🔥 HYPE BONUS ×1.25!
              </span>
            )}
            {isNewRecord && (
              <span className="px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-black">
                🏆 KỶ LỤC MỚI!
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
            onClick={resetShow}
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
        subtitle={`Kỷ lục: ${(arenaState?.games?.sprintBestScore || 0).toLocaleString()} điểm • Cấp ${gameLevel}/100 (${levelCfg.realm.name})`}
        objective={`${currentRound.title} — ${currentRound.desc}`}
        accentGrad="from-violet-950 via-fuchsia-950 to-slate-900"
        stats={[
          { label: 'Tổng điểm', value: score.toLocaleString(), tone: 'border-amber-400/40 text-amber-300' },
          { label: 'Vòng', value: `${currentRound.num} / 5`, tone: 'border-fuchsia-400/40 text-fuchsia-200' },
          { label: 'Hệ số', value: `×${currentRound.mult * (hopeStarActive ? 2 : 1)}`, tone: 'border-cyan-400/40 text-cyan-200' },
          { label: 'Nhiệt Hype', value: `${hypePct}% 🔥`, tone: hypePct >= 75 ? 'border-amber-300 text-amber-200' : 'border-pink-400/40 text-pink-200' }
        ]}
        rules={SHOW_RULES}
        level100={{
          gameId: 'brain_sprint',
          level: gameLevel,
          onSelectLevel: (lv) => {
            setGameLevel(lv);
            resetShow();
          }
        }}
        onClose={onClose}
      />

      <CoPlayLiveActionBar
        gameId="brain_sprint"
        modeBadge="🧠 GAMESHOW IQ TRỰC TUYẾN 5 VÒNG"
        statusText={`Vòng ${currentRound.num}/5 • Điểm live: ${score.toLocaleString()} • Bơm Nhiệt Hype & đấu điểm cùng bạn!`}
        liveBanner={coopBanner}
        quickActions={[
          {
            id: 'coop_hype',
            emoji: '🔥',
            label: 'Bơm +15% Hype Chung',
            tone: 'bg-amber-400 text-slate-950 border-amber-200',
            onClick: () => {
              playHintSound();
              setHypePct((h) => Math.min(100, h + 15));
              coStudyRoom?.sendCoPlayGameAction('brain_sprint', 'team_hype', { score, round: currentRound.num }, { summary: `bơm +15% Nhiệt Trường Quay (Vòng ${currentRound.num})!`, emoji: '🔥' });
              coStudyRoom?.publishCoPlayTelemetry({ kind: 'game', gameId: 'brain_sprint', activityTitle: '🧠 Siêu Trí Tuệ 5 Vòng Online', score, level: gameLevel, status: 'active' }, { force: true });
              setCoopBanner('🔥 Đã bơm +15% Hype cho cả trường quay!');
            }
          }
        ]}
        choiceProposal={{
          title: 'Lựa chọn vòng thi Siêu Trí Tuệ:',
          subtitle: 'Thống nhất chiến lược trước khi bước vào vòng mới!',
          options: [
            { id: 'star_x2', emoji: '⭐', label: 'Dùng Ngôi Sao ×2 Điểm Vòng Này' },
            { id: 'freeze', emoji: '⏱️', label: 'Bật Đồng Hồ Băng (+12s)' },
            { id: 'go_now', emoji: '🚀', label: 'Cùng Bấm Bắt Đầu Ngay!' },
            { id: 'switch_mono', emoji: '🎲', label: 'Đổi Sang Cờ Tỉ Phú PvP', action: { kind: 'launch_game', gameId: 'monopoly' } }
          ]
        }}
      />

      {/* Even 4-Item Lifeline & Hype Console */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2" data-brainshow-lifelines="true">
        <button
          type="button"
          disabled={hopeStarUsed || hopeStarActive || readyToPlayRound}
          data-sparkle-click="true"
          onClick={() => { playHintSound(); setHopeStarUsed(true); setHopeStarActive(true); }}
          className={`arena-tactile-btn arena-btn-3d inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-2xl text-xs font-black border cursor-pointer disabled:opacity-40 ${
            hopeStarActive ? 'bg-yellow-400 text-slate-950 border-white' : 'bg-yellow-500/20 border-yellow-400/45 text-yellow-100'
          }`}
        >
          <Star className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{hopeStarActive ? 'Đang Bật ×2!' : hopeStarUsed ? 'Đã Dùng ⭐' : 'Ngôi Sao ×2'}</span>
        </button>

        <button
          type="button"
          data-brainshow-freeze-btn="true"
          disabled={freezeUsed || freezeActive || readyToPlayRound}
          data-sparkle-click="true"
          onClick={() => { playHintSound(); setFreezeUsed(true); setFreezeActive(true); }}
          className={`arena-tactile-btn arena-btn-3d inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-2xl text-xs font-black border cursor-pointer disabled:opacity-40 ${
            freezeActive ? 'bg-cyan-400 text-slate-950 border-white' : 'bg-cyan-500/20 border-cyan-400/45 text-cyan-100'
          }`}
        >
          <Snowflake className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{freezeActive ? '+12s Đang Bật!' : freezeUsed ? 'Đã Dùng ⏱️' : 'Đóng Băng +12s'}</span>
        </button>

        <button
          type="button"
          data-brainshow-shield-btn="true"
          disabled={safetyUsed || safetyActive || readyToPlayRound}
          data-sparkle-click="true"
          onClick={() => { playShieldBlockSound(); setSafetyUsed(true); setSafetyActive(true); }}
          className={`arena-tactile-btn arena-btn-3d inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-2xl text-xs font-black border cursor-pointer disabled:opacity-40 ${
            safetyActive ? 'bg-emerald-400 text-slate-950 border-white' : 'bg-emerald-500/20 border-emerald-400/45 text-emerald-100'
          }`}
        >
          <Shield className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{safetyActive ? 'Khiên Đang Bật!' : safetyUsed ? 'Đã Dùng 🛡️' : 'Khiên An Toàn'}</span>
        </button>

        <div className="rounded-2xl border border-fuchsia-400/40 bg-slate-950/75 px-3 py-2 flex items-center justify-between gap-2 text-xs font-black">
          <span className="inline-flex items-center gap-1 text-fuchsia-200 truncate">
            <Flame className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            {hypePct >= 75 ? 'Hype ×1.25!' : 'Hype Quay'}
          </span>
          <span className="text-amber-300 shrink-0">{hypePct}%</span>
        </div>
      </div>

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

      {/* Round Briefing Gate with Illustrated Esports TV Studio Stage */}
      {!readyToPlayRound ? (
        <div key={`brief_${roundIdx}`} className="arena-panel-accent arena-grid-bg arena-reticle arena-stage-3d-enter rounded-3xl p-5 sm:p-7 text-center space-y-4">
          <BrainShowStageArt roundNum={currentRound.num} hypePct={hypePct} />
          <div className="inline-flex flex-wrap items-center justify-center gap-2">
            <span className="px-3 py-1 rounded-full bg-fuchsia-500/25 border border-fuchsia-300/45 text-xs font-black text-fuchsia-100">
              HỆ SỐ ×{currentRound.mult * (hopeStarActive ? 2 : 1)}
            </span>
            <span className="px-3 py-1 rounded-full bg-cyan-500/20 border border-cyan-300/45 text-xs font-black text-cyan-100">
              ⏱️ {effectiveRoundSecs}s{freezeActive ? ' (+Băng!)' : ''}
            </span>
            {safetyActive && (
              <span className="px-3 py-1 rounded-full bg-emerald-500/25 border border-emerald-300 text-xs font-black text-emerald-100">
                🛡️ Khiên An Toàn ON
              </span>
            )}
          </div>
          <h3 className="text-xl sm:text-3xl font-black text-white">{currentRound.icon} {currentRound.title}</h3>
          <p className="text-sm text-slate-300 max-w-lg mx-auto">{currentRound.desc}</p>
          <div className="pt-1">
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
        <FlashMemoryStage
          key={`flash_${salt}_${roundIdx}`}
          pairs={roundData.pairs}
          memorizeSecs={effectiveRoundSecs}
          safetyShield={safetyActive}
          onDone={handleRoundFinished}
        />
      ) : (
        <SuperExerciseRunner
          key={`show_${salt}_${roundIdx}`}
          exercises={roundData.exercises}
          title={`${currentRound.icon} ${currentRound.title}`}
          subtitle={`Hệ số điểm: ×${currentRound.mult * (hopeStarActive ? 2 : 1)}${safetyActive ? ' • 🛡️ Khiên An Toàn ON' : ''}`}
          tier={currentRound.num === 5 ? Math.min(8, Math.max(tier, levelCfg.academicTier) + 1) : Math.max(tier, levelCfg.academicTier)}
          secondsPerQuestion={effectiveRoundSecs}
          onComplete={handleRoundFinished}
          onCancel={onClose}
        />
      )}
    </div>
  );
}
