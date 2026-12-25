import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  speakWord,
  speakEnglishInstant,
  speakChineseWord,
  prefetchEnglishAudio,
  getExerciseEnglishAudioPlan,
  cycleEnglishAccent,
  getVoiceSettings,
  subscribeVoiceSettings,
  scheduleAfterSpeech,
  ACCENT_PROFILES
} from '../services/nativeSpeechEngine.js';
import {
  playClickSound,
  playMatchSound,
  playMismatchSound,
  playVictorySound,
  playComboSound,
  playHintSound,
  playAlarmWrongSound
} from '../utils/gameAudio.js';
import {
  ARENA_TIERS,
  STAGE_PASS_PCT,
  BOSS_PASS_PCT,
  STAGES_PER_TIER,
  PET_MOOD_CHEERS,
  getComboMultiplierInfo,
  getPetEvolution
} from '../services/superArenaEngine.js';
import { recordWrongExercises, getSuperArenaState } from '../services/superArenaStorage.js';
import { analyzeSessionCognitiveReport } from '../services/arenaAdaptiveDirector.js';
import { recordDetailedMistake, recordMistakeReviewPass } from '../services/mistakeNotebookService.js';
import HanziScratchPad from './HanziScratchPad.jsx';
import { RadialGauge, KawaiiPetAvatar, CelebrationBurst } from './games/GameStudioHud.jsx';
import DinoAnswerFeedbackOverlay from './games/DinoAnswerFeedbackOverlay.jsx';
import {
  setAiLiveContext,
  clearAiLiveContext,
  openAiCopilot,
  openHanziStudioLightweight
} from '../services/aiCoachHub.js';
import {
  buildEnglishAcademicProfile,
  buildChineseAcademicProfile
} from '../utils/bilingualAcademicEngine.js';
import {
  getAutopilotConfig,
  subscribeAutopilot
} from '../services/systemAutopilotEngine.js';
import { useCoStudyRoom } from '../contexts/CoStudyRoomContext.jsx';

const AUTO_AUDIO_KEY = 'kids_arena_auto_audio_v1';

function normalizeAnswerText(val, lang) {
  const s = String(val || '').trim();
  if (lang === 'zh') {
    return s.replace(/[\s，。！？、；：""''（）《》,.!?;:()…—\-]/g, '');
  }
  return s
    .toLowerCase()
    .replace(/[.!?;:,"()]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

const MODE_THEMES = {
  mcq: {
    border: 'border-cyan-400/35',
    bg: 'from-slate-900 via-cyan-950/35 to-indigo-950/60',
    pill: 'bg-cyan-500/25 border-cyan-400/45 text-cyan-100',
    arenaTag: '🎯 ĐẤU TRÍ TRẮC NGHIỆM'
  },
  scramble: {
    border: 'border-fuchsia-400/35',
    bg: 'from-slate-900 via-fuchsia-950/35 to-purple-950/60',
    pill: 'bg-fuchsia-500/25 border-fuchsia-400/45 text-fuchsia-100',
    arenaTag: '🧩 XƯỞNG LẮP RÁP NGỮ PHÁP'
  },
  translate: {
    border: 'border-emerald-400/35',
    bg: 'from-slate-900 via-emerald-950/35 to-teal-950/60',
    pill: 'bg-emerald-500/25 border-emerald-400/45 text-emerald-100',
    arenaTag: '🌐 PHÒNG PHIÊN DỊCH SONG NGỮ'
  },
  write_hanzi: {
    border: 'border-amber-400/40',
    bg: 'from-slate-900 via-amber-950/30 to-rose-950/50',
    pill: 'bg-amber-500/25 border-amber-400/45 text-amber-100',
    arenaTag: '✍️ THƯ PHÁP 米字格 & CHÍNH TẢ'
  },
  vi_to_build: {
    border: 'border-indigo-400/40',
    bg: 'from-slate-900 via-indigo-950/45 to-cyan-950/55',
    pill: 'bg-indigo-500/25 border-indigo-400/45 text-indigo-100',
    arenaTag: '⚡ TRẠM CHUYỂN NGỮ VIỆT → ANH/TRUNG'
  },
  image_guess: {
    border: 'border-pink-400/40',
    bg: 'from-slate-900 via-pink-950/35 to-amber-950/45',
    pill: 'bg-pink-500/25 border-pink-400/45 text-pink-100',
    arenaTag: '🖼️ TRIỂN LÃM 3D ĐOÁN NGHĨA'
  }
};

export default function SuperExerciseRunner({
  exercises = [],
  title = 'Siêu Bài Tập Song Ngữ',
  subtitle = '',
  tier = 1,
  stage = null,
  stageBlueprint = null,
  passPctOverride = null,
  maxHearts = 0,
  secondsPerQuestion = 0,
  singleQuestionMode = false,
  petStage,
  petAccessory,
  petName,
  showAnswerFx = true,
  onAnswerResult,
  onComplete,
  onCancel,
  onReplayNew,
  onNextStage,
  onReviewMissed
}) {
  const [idx, setIdx] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [solvedCount, setSolvedCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [hearts, setHearts] = useState(maxHearts > 0 ? maxHearts : 0);
  const [feedback, setFeedback] = useState(null);
  const [selectedChoiceId, setSelectedChoiceId] = useState(null);
  const [pickedTiles, setPickedTiles] = useState([]);
  const [typedInput, setTypedInput] = useState('');
  const [hintLevel, setHintLevel] = useState(0); // 0..3 progressive clues
  const [eliminatedIds, setEliminatedIds] = useState([]); // 50:50 lifeline
  const [lifelines, setLifelines] = useState({ fifty: 2, step: 2, freeze: 2 });
  const [timeLeft, setTimeLeft] = useState(secondsPerQuestion || 0);
  const [history, setHistory] = useState([]); // Detailed review log
  const [finished, setFinished] = useState(false);
  const [reviewFilter, setReviewFilter] = useState('all'); // 'all' | 'wrong' | 'correct'
  const [burstKey, setBurstKey] = useState(0);
  const [petReactKey, setPetReactKey] = useState(0);
  const [imgErr, setImgErr] = useState(false);
  const [autopilotCfg, setAutopilotCfg] = useState(() => getAutopilotConfig());
  const [autoAdvancePaused, setAutoAdvancePaused] = useState(false);
  const [waitingSpeechAdvance, setWaitingSpeechAdvance] = useState(false);
  const [voiceAccent, setVoiceAccent] = useState(() => getVoiceSettings().accent || 'US');
  const [autoAudio, setAutoAudio] = useState(() => {
    try {
      const saved = localStorage.getItem(AUTO_AUDIO_KEY);
      if (saved === '0') return false;
      return true;
    } catch {
      return true;
    }
  });
  const [copiedSentence, setCopiedSentence] = useState(false);
  const coStudyRoom = useCoStudyRoom();
  const questionStartRef = useRef(Date.now());
  const singleTimerRef = useRef(null);

  const companion = useMemo(() => {
    if (petStage) {
      return { stage: petStage, accessory: petAccessory || 'none', name: petName || 'Bông Sao' };
    }
    const st = getSuperArenaState();
    const evo = getPetEvolution(st?.pet?.xp || 0);
    return {
      stage: evo.stage,
      accessory: st?.pet?.equippedAccessory || 'none',
      name: st?.pet?.name || 'Bông Sao'
    };
  }, [petStage, petAccessory, petName]);

  const current = exercises[idx] || null;
  const englishAudioPlan = useMemo(() => getExerciseEnglishAudioPlan(current), [current]);
  const accentProfile = ACCENT_PROFILES[voiceAccent] || ACCENT_PROFILES.US;
  const total = exercises.length;
  const tierMeta = useMemo(() => ARENA_TIERS.find((t) => t.tier === tier) || ARENA_TIERS[0], [tier]);
  const theme = MODE_THEMES[current?.mode] || MODE_THEMES.mcq;
  const comboInfo = getComboMultiplierInfo(streak);
  const academicSnap = useMemo(() => {
    if (!current || !feedback) return null;
    try {
      const posRaw = String(current.pos || '').toLowerCase();
      if (current.lang === 'zh') {
        const zhPosKey = /thành ngữ|成语/.test(posRaw)
          ? 'idiom'
          : /lượng từ|量词/.test(posRaw)
            ? 'measure'
            : /động từ|动词/.test(posRaw)
              ? 'verb'
              : /tính từ|形容词/.test(posRaw)
                ? 'adjective'
                : /phó từ|trạng từ|副词/.test(posRaw)
                  ? 'adverb'
                  : 'noun';
        return buildChineseAcademicProfile(
          {
            hanzi: current.term,
            pinyin: current.phonetic || '',
            hsk: Math.min(6, Math.max(1, tier)),
            hanViet: current.hanViet || '',
            radical: current.radical || '',
            strokes: current.strokes || 0
          },
          zhPosKey,
          current.term || '',
          current.phonetic || '',
          current.meaning || ''
        );
      }
      const enPosKey = /cụm từ|idiom|phrase/.test(posRaw)
        ? 'phrase'
        : /động từ|verb/.test(posRaw)
          ? 'verb'
          : /tính từ|adjective/.test(posRaw)
            ? 'adjective'
            : /phó từ|trạng từ|adverb/.test(posRaw)
              ? 'adverb'
              : /giới từ|preposition/.test(posRaw)
                ? 'preposition'
                : /số/.test(posRaw)
                  ? 'number'
                  : 'countable_noun';
      const mappedLv = tier <= 1 ? 'L1' : tier === 2 ? 'L2' : tier === 3 ? 'L3' : tier === 4 ? 'L4' : tier === 5 ? 'L5' : 'L6';
      return buildEnglishAcademicProfile(
        { word: current.term || '', ipa: current.phonetic || '', level: mappedLv },
        enPosKey,
        current.meaning || ''
      );
    } catch {
      return null;
    }
  }, [current, feedback, tier]);

  const avgElapsedSec = useMemo(() => {
    const timed = history.filter((h) => Number(h?.elapsedSec) > 0);
    if (timed.length === 0) return 0;
    const sum = timed.reduce((acc, h) => acc + Number(h.elapsedSec || 0), 0);
    return Math.round((sum / timed.length) * 10) / 10;
  }, [history]);

  const petMood = feedback
    ? feedback.isCorrect
      ? streak >= 3 ? 'excited' : 'happy'
      : 'oops'
    : 'thinking';
  const cheerPool = feedback
    ? feedback.isCorrect
      ? streak >= 3 ? PET_MOOD_CHEERS.combo : PET_MOOD_CHEERS.correct
      : PET_MOOD_CHEERS.oops
    : PET_MOOD_CHEERS.thinking;
  const activeCheer = cheerPool[(idx + streak + solvedCount) % cheerPool.length] || PET_MOOD_CHEERS.thinking[0];

  useEffect(() => {
    return subscribeVoiceSettings((vs) => {
      if (vs?.accent) setVoiceAccent(vs.accent);
    });
  }, []);

  useEffect(() => {
    return subscribeAutopilot((cfg) => {
      setAutopilotCfg(cfg);
      if (cfg.masterEnabled && cfg.autoSpeak) setAutoAudio(true);
    });
  }, []);

  useEffect(() => {
    setFeedback(null);
    setAutoAdvancePaused(false);
    setSelectedChoiceId(null);
    setPickedTiles([]);
    setTypedInput('');
    setHintLevel(0);
    setEliminatedIds([]);
    setImgErr(false);
    setTimeLeft(secondsPerQuestion || 0);
    questionStartRef.current = Date.now();
    if (singleTimerRef.current) {
      if (typeof singleTimerRef.current === 'function') singleTimerRef.current();
      else clearTimeout(singleTimerRef.current);
      singleTimerRef.current = null;
    }
    setWaitingSpeechAdvance(false);
  }, [idx, exercises, secondsPerQuestion]);

  useEffect(() => () => {
    if (singleTimerRef.current) {
      if (typeof singleTimerRef.current === 'function') singleTimerRef.current();
      else clearTimeout(singleTimerRef.current);
      singleTimerRef.current = null;
    }
    clearAiLiveContext('exercise_runner');
  }, []);

  // Publish active exercise to AI Tutor Coach (for instant 3-step progressive hints)
  useEffect(() => {
    if (finished || !current) {
      clearAiLiveContext('exercise_runner');
      return;
    }
    setAiLiveContext({
      sourceId: 'exercise_runner',
      kind: 'exercise',
      title,
      mode: current.mode,
      tier,
      stage,
      lang: current.lang,
      prompt: current.prompt,
      promptSub: current.promptSub,
      topic: current.topic,
      pos: current.pos,
      term: current.term,
      meaning: current.meaning,
      phonetic: current.phonetic,
      hanViet: current.hanViet,
      radical: current.radical,
      strokes: current.strokes,
      charCount: current.charCount,
      letterHint: current.letterHint,
      structureTip: current.structureTip,
      sentence: current.sentence,
      sentenceVi: current.sentenceVi,
      answerDisplay: current.answerDisplay,
      options: current.options,
      targetTokens: current.targetTokens,
      feedback: feedback ? { isCorrect: Boolean(feedback.isCorrect) } : null
    });
  }, [finished, current, title, tier, stage, feedback]);

  const speakAudio = useCallback((text, lang, slow = false, silentClick = false) => {
    if (!text) return;
    if (!silentClick) playClickSound();
    try {
      const vs = getVoiceSettings();
      if (lang === 'zh') {
        const rate = slow ? 0.72 : (vs.zhRate || 1.04);
        speakChineseWord(text, '', { rate, preserveIfSameSpeaking: silentClick });
      } else {
        speakEnglishInstant(text, {
          slow,
          rate: slow ? 0.72 : undefined,
          preserveIfSameSpeaking: silentClick
        });
      }
    } catch { }
  }, []);

  const handleCycleEnglishAccent = useCallback(() => {
    playClickSound();
    const res = cycleEnglishAccent();
    setVoiceAccent(res.accent);
    if (current?.lang !== 'zh') {
      const textToHear = englishAudioPlan.preText || current?.audioText || current?.term;
      if (textToHear) {
        speakEnglishInstant(textToHear, { accent: res.accent, enPersona: res.persona?.id });
      }
    }
  }, [current, englishAudioPlan.preText]);

  // Lookahead Prefetch: silently warm Studio Cloud Neural HD audio for current + next 3 English exercises (0ms hit!)
  useEffect(() => {
    if (finished || !Array.isArray(exercises) || exercises.length === 0) return;
    const upcoming = [];
    for (let offset = 0; offset <= 3; offset += 1) {
      const item = exercises[idx + offset];
      if (!item || item.lang === 'zh') continue;
      const plan = getExerciseEnglishAudioPlan(item);
      if (plan.preText) upcoming.push(plan.preText);
      if (offset <= 1 && plan.postText && plan.postText !== plan.preText) {
        upcoming.push(plan.postText);
      }
    }
    if (upcoming.length > 0) {
      prefetchEnglishAudio(upcoming, { limit: 6, concurrency: 2 });
    }
  }, [exercises, idx, finished, voiceAccent]);

  // Instant 0ms Auto-Pronunciation on every question mount (ZERO artificial delay!)
  useEffect(() => {
    if (!autoAudio || finished || feedback || !current) return;
    if (current.lang === 'zh') {
      if (current.audioText) speakAudio(current.audioText, 'zh', false, true);
      return;
    }
    const textToSpeak = englishAudioPlan.preText || current.audioText || current.term;
    if (textToSpeak) {
      speakAudio(textToSpeak, 'en', false, true);
    }
  }, [autoAudio, finished, feedback, current, englishAudioPlan.preText, speakAudio]);

  const toggleAutoAudio = () => {
    setAutoAudio((prev) => {
      const next = !prev;
      try { localStorage.setItem(AUTO_AUDIO_KEY, next ? '1' : '0'); } catch { }
      return next;
    });
  };

  const finalizeSession = useCallback(
    (finalSolved, finalCorrect, finalBestStreak, finalHistory, failedByHearts = false) => {
      setFinished(true);
      const missed = (finalHistory || []).filter((h) => !h.isCorrect).map((h) => h.exercise);
      if (missed.length > 0 && !singleQuestionMode) {
        try { recordWrongExercises(missed); } catch { }
      }
      if (!failedByHearts && finalSolved > 0 && finalCorrect / finalSolved >= 0.7) {
        playVictorySound();
      }
      if (typeof onComplete === 'function') {
        const safeHist = Array.isArray(finalHistory) ? finalHistory : [];
        const wrongBookClearedKeys = safeHist
          .filter((h) => h.isCorrect && h.exercise?._wrongBookKey)
          .map((h) => h.exercise._wrongBookKey);

        const timedItems = safeHist.filter((h) => Number(h?.elapsedSec) > 0);
        const sessionAvgElapsedSec = timedItems.length > 0
          ? Math.round((timedItems.reduce((sum, h) => sum + Number(h.elapsedSec || 0), 0) / timedItems.length) * 10) / 10
          : 0;

        const langBreakdown = { enSolved: 0, enCorrect: 0, zhSolved: 0, zhCorrect: 0 };
        const modeBreakdown = {};
        for (const h of safeHist) {
          const ex = h?.exercise || {};
          const ok = Boolean(h?.isCorrect);
          if (ex.lang === 'zh') {
            langBreakdown.zhSolved += 1;
            if (ok) langBreakdown.zhCorrect += 1;
          } else {
            langBreakdown.enSolved += 1;
            if (ok) langBreakdown.enCorrect += 1;
          }
          const mId = ex.mode || 'mcq';
          if (!modeBreakdown[mId]) {
            modeBreakdown[mId] = { attempts: 0, correct: 0, totalSec: 0, timedCount: 0, results: [] };
          }
          modeBreakdown[mId].attempts += 1;
          if (ok) modeBreakdown[mId].correct += 1;
          if (Number(h?.elapsedSec) > 0) {
            modeBreakdown[mId].totalSec += Number(h.elapsedSec);
            modeBreakdown[mId].timedCount += 1;
          }
          modeBreakdown[mId].results.push(ok);
        }

        onComplete({
          solved: finalSolved,
          correct: finalCorrect,
          bestStreak: finalBestStreak,
          failedByHearts,
          missedCount: missed.length,
          missedExercises: missed,
          wrongBookClearedKeys,
          timeLeft,
          avgElapsedSec: sessionAvgElapsedSec,
          langBreakdown,
          modeBreakdown,
          exerciseIds: exercises.slice(0, finalSolved).map((e) => e.exerciseId)
        });
      }
    },
    [exercises, onComplete, singleQuestionMode, timeLeft]
  );

  const commitAnswer = useCallback(
    (isCorrect, chosenLabel = '') => {
      if (feedback || !current) return;
      const nextSolved = solvedCount + 1;
      const nextCorrect = correctCount + (isCorrect ? 1 : 0);
      const nextStreak = isCorrect ? streak + 1 : 0;
      const nextBestStreak = Math.max(bestStreak, nextStreak);
      const nextHearts = maxHearts > 0 && !isCorrect ? Math.max(0, hearts - 1) : hearts;
      const elapsedSec = Math.max(0.2, Math.round(((Date.now() - (questionStartRef.current || Date.now())) / 100)) / 10);
      const entry = {
        exercise: current,
        isCorrect,
        elapsedSec,
        chosenLabel: chosenLabel || '(Hết giờ / Bỏ trống)'
      };
      const nextHistory = [...history, entry];

      setSolvedCount(nextSolved);
      setCorrectCount(nextCorrect);
      setStreak(nextStreak);
      setBestStreak(nextBestStreak);
      setHistory(nextHistory);
      if (maxHearts > 0) setHearts(nextHearts);
      setPetReactKey((k) => k + 1);

      if (isCorrect) {
        setBurstKey((k) => k + 1);
        if (nextStreak >= 3) playComboSound(nextStreak);
        else playMatchSound();
        if (current._wrongBookKey) {
          try { recordMistakeReviewPass(current._wrongBookKey); } catch {}
        }
      } else {
        playMismatchSound();
        try {
          const srcKind = singleQuestionMode ? 'dino_runner' : (stage ? 'campaign_300' : 'super_arena');
          const srcLbl = singleQuestionMode
            ? '🦖 Khủng Long Pro'
            : stage
              ? `🗺️ 300 Ải • Cấp ${tier} • Ải ${stage}`
              : (title || '🧠 Siêu Bài Tập Arena');
          recordDetailedMistake({
            exercise: { ...current, tier, badge: current.badge || theme.arenaTag },
            chosenAnswer: entry.chosenLabel,
            elapsedSec,
            source: srcKind,
            sourceLabel: srcLbl
          });
        } catch {}
        if (showAnswerFx) {
          try { playAlarmWrongSound(); } catch {}
          try {
            if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
              navigator.vibrate([70, 40, 70]);
            }
          } catch {}
        }
      }

      if (typeof onAnswerResult === 'function') {
        try {
          onAnswerResult({ isCorrect, chosenLabel: entry.chosenLabel, exercise: current });
        } catch {}
      }

      if (coStudyRoom?.isInRoom) {
        try {
          coStudyRoom.publishExerciseAnswer({
            activityTitle: title,
            qIndex: idx,
            qTotal: total,
            isCorrect,
            chosenLabel: entry.chosenLabel,
            prompt: current.prompt || current.term || current.sentence || '',
            streak: nextStreak,
            correct: nextCorrect,
            solved: nextSolved,
            score: nextCorrect * 100 + nextBestStreak * 25,
            finished: Boolean(idx + 1 >= total || (maxHearts > 0 && nextHearts <= 0))
          });
        } catch {}
      }

      setFeedback({
        isCorrect,
        elapsedSec,
        chosenLabel: entry.chosenLabel,
        expectedDisplay: current.answerDisplay || current.term,
        outOfHearts: maxHearts > 0 && nextHearts <= 0
      });

      // Instant Post-Answer Native English Reinforcement (locks in exact authentic pronunciation!)
      if (autoAudio && current.lang !== 'zh') {
        const reinforceText = !isCorrect
          ? (englishAudioPlan.preText || current.term || current.sentence)
          : (current.mode === 'image_guess' || current.mode === 'write_hanzi' || current.mode === 'vi_to_build' || /_{2,}/.test(String(current.prompt || '')))
            ? (current.term || englishAudioPlan.preText)
            : '';
        if (reinforceText) {
          speakEnglishInstant(reinforceText, { preserveIfSameSpeaking: true });
        }
      }

      if (singleQuestionMode) {
        // STRICT FINISH-BEFORE-SWITCH: let active question/answer voice finish completely before returning to game!
        singleTimerRef.current = scheduleAfterSpeech(
          () => {
            singleTimerRef.current = null;
            finalizeSession(nextSolved, nextCorrect, nextBestStreak, nextHistory, maxHearts > 0 && nextHearts <= 0);
          },
          { minDelayMs: 900, settleMs: 360, onWaitingStateChange: setWaitingSpeechAdvance }
        );
      }
    },
    [feedback, current, solvedCount, correctCount, streak, bestStreak, hearts, maxHearts, history, singleQuestionMode, finalizeSession, onAnswerResult, showAnswerFx, autoAudio, englishAudioPlan.preText, coStudyRoom, title, idx, total]
  );

  // Optional countdown timer for Speed / Reflex / Gameshow modes
  useEffect(() => {
    if (!secondsPerQuestion || secondsPerQuestion <= 0 || finished || feedback || !current) return;
    if (timeLeft <= 0) {
      commitAnswer(false, '⏰ Hết giờ');
      return;
    }
    const id = setTimeout(() => setTimeLeft((t) => Math.max(0, t - 1)), 1000);
    return () => clearTimeout(id);
  }, [secondsPerQuestion, timeLeft, finished, feedback, current, commitAnswer]);

  // Keyboard shortcuts 1-4 for MCQ/Translate/Image & Enter to go next
  useEffect(() => {
    const onKeyDown = (e) => {
      if (finished || !current) return;
      const tag = (e.target?.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea') return;
      if (feedback && !singleQuestionMode && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        if (feedback.outOfHearts || idx + 1 >= total) {
          finalizeSession(solvedCount, correctCount, bestStreak, history, Boolean(feedback.outOfHearts));
        } else {
          setIdx((p) => p + 1);
        }
        return;
      }
      if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        const replayText = current.lang === 'zh' ? current.audioText : (englishAudioPlan.preText || current.audioText || current.term);
        if (replayText) speakAudio(replayText, current.lang, false);
        return;
      }
      if (!feedback && (current.interaction === 'choice' || current.interaction === 'image_choice')) {
        const num = Number(e.key);
        if (num >= 1 && num <= 4) {
          const opt = current.options?.[num - 1];
          if (opt && !eliminatedIds.includes(opt.id)) {
            setSelectedChoiceId(opt.id);
            commitAnswer(Boolean(opt.isCorrect), opt.label);
          }
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [finished, current, feedback, singleQuestionMode, idx, total, solvedCount, correctCount, bestStreak, history, eliminatedIds, commitAnswer, finalizeSession, englishAudioPlan.preText, speakAudio]);

  const useFiftyFifty = () => {
    if (!current || feedback || lifelines.fifty <= 0 || eliminatedIds.length > 0) return;
    const wrongs = (current.options || []).filter((o) => !o.isCorrect);
    if (wrongs.length < 2) return;
    // Deterministic rotate so 50:50 doesn't always remove the first two positions
    const seed = (Number(current.bankIdx) || 0) + idx * 3;
    const rotated = wrongs.map((_, i) => wrongs[(i + seed) % wrongs.length]).slice(0, 2);
    playHintSound();
    setEliminatedIds(rotated.map((w) => w.id));
    setLifelines((l) => ({ ...l, fifty: l.fifty - 1 }));
  };

  const useStepHint = () => {
    if (!current || feedback || lifelines.step <= 0) return;
    const targets = current.targetTokens || [];
    if (!targets.length) return;
    // Keep only the correct prefix up to the first mismatch, then place the true next token
    let prefixLen = 0;
    while (prefixLen < pickedTiles.length && prefixLen < targets.length && pickedTiles[prefixLen]?.text === targets[prefixLen]) {
      prefixLen += 1;
    }
    if (prefixLen >= targets.length) return;
    const kept = pickedTiles.slice(0, prefixLen);
    const expectedText = targets[prefixLen];
    const usedSet = new Set(kept.map((t) => t.id));
    const matchTile = (current.shuffledTiles || []).find(
      (t) => !usedSet.has(t.id) && t.text === expectedText
    );
    if (!matchTile) return;
    playHintSound();
    setPickedTiles([...kept, matchTile]);
    setLifelines((l) => ({ ...l, step: l.step - 1 }));
  };

  const useFreezeTimer = () => {
    if (!secondsPerQuestion || feedback || lifelines.freeze <= 0) return;
    playHintSound();
    setTimeLeft((t) => t + 10);
    setLifelines((l) => ({ ...l, freeze: l.freeze - 1 }));
  };

  const handleSelectChoice = (opt) => {
    if (feedback || eliminatedIds.includes(opt.id)) return;
    setSelectedChoiceId(opt.id);
    commitAnswer(Boolean(opt.isCorrect), opt.label);
  };

  const handleToggleTile = (tile) => {
    if (feedback) return;
    playClickSound();
    const exists = pickedTiles.some((t) => t.id === tile.id);
    if (exists) {
      setPickedTiles((prev) => prev.filter((t) => t.id !== tile.id));
    } else {
      setPickedTiles((prev) => [...prev, tile]);
      if (autoAudio && current?.lang !== 'zh' && current?.interaction === 'tile_order' && tile?.text) {
        speakEnglishInstant(tile.text);
      }
    }
  };

  const handleRemovePickedAt = (pos) => {
    if (feedback) return;
    playClickSound();
    setPickedTiles((prev) => prev.filter((_, i) => i !== pos));
  };

  const handleCheckTiles = () => {
    if (feedback || !current) return;
    const joiner = current.joiner ?? ' ';
    const userJoined = pickedTiles.map((t) => t.text).join(joiner);
    const expectedJoined = (current.targetTokens || []).join(joiner);
    commitAnswer(
      normalizeAnswerText(userJoined, current.lang) === normalizeAnswerText(expectedJoined, current.lang),
      userJoined
    );
  };

  const handleCheckWrite = (e) => {
    if (e) e.preventDefault();
    if (feedback || !current) return;
    const candidate = typedInput.trim() || pickedTiles.map((t) => t.text).join('');
    if (!candidate) return;
    const expected = current.expectedText || current.term;
    const normCand = normalizeAnswerText(candidate, current.lang);
    const normExp = normalizeAnswerText(expected, current.lang);
    // Allow matching multi-word English phrases without spaces when constructed from letter tiles
    const isCorrect =
      normCand === normExp ||
      normCand.replace(/\s+/g, '') === normExp.replace(/\s+/g, '');
    commitAnswer(isCorrect, candidate);
  };

  const handleNext = useCallback(() => {
    playClickSound();
    if (feedback?.outOfHearts || idx + 1 >= total) {
      finalizeSession(solvedCount, correctCount, bestStreak, history, Boolean(feedback?.outOfHearts));
      return;
    }
    setIdx((prev) => prev + 1);
  }, [feedback, idx, total, solvedCount, correctCount, bestStreak, history, finalizeSession]);

  // Automatic Hands-Free Question Advance — STRICT FINISH-BEFORE-SWITCH (NEVER cuts off speech!)
  useEffect(() => {
    if (
      !feedback ||
      finished ||
      singleQuestionMode ||
      autoAdvancePaused ||
      !autopilotCfg.masterEnabled ||
      !autopilotCfg.autoAdvance
    ) {
      setWaitingSpeechAdvance(false);
      return undefined;
    }
    const waitMs = feedback.isCorrect
      ? (autopilotCfg.exerciseAdvanceCorrectMs || 1650)
      : (autopilotCfg.exerciseAdvanceWrongMs || 3200);
    const cancel = scheduleAfterSpeech(
      () => {
        setWaitingSpeechAdvance(false);
        if (feedback.outOfHearts || idx + 1 >= total) {
          finalizeSession(solvedCount, correctCount, bestStreak, history, Boolean(feedback.outOfHearts));
        } else {
          setIdx((prev) => prev + 1);
        }
      },
      { minDelayMs: waitMs, settleMs: 400, onWaitingStateChange: setWaitingSpeechAdvance }
    );
    return () => cancel();
  }, [
    feedback,
    finished,
    singleQuestionMode,
    autoAdvancePaused,
    autopilotCfg.masterEnabled,
    autopilotCfg.autoAdvance,
    autopilotCfg.exerciseAdvanceCorrectMs,
    autopilotCfg.exerciseAdvanceWrongMs,
    idx,
    total,
    solvedCount,
    correctCount,
    bestStreak,
    history,
    finalizeSession
  ]);

  // Broadcast active question to online Co-Study room & spectators whenever question advances
  useEffect(() => {
    if (!coStudyRoom?.isInRoom || singleQuestionMode || finished || !current) return;
    coStudyRoom.publishCoPlayTelemetry(
      {
        kind: 'exercise',
        activityTitle: title,
        qIndex: idx,
        qTotal: total,
        correct: correctCount,
        solved: solvedCount,
        streak,
        score: correctCount * 100 + bestStreak * 25,
        currentPrompt: current.prompt || current.term || current.sentence || '',
        status: 'active'
      },
      { force: true }
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, finished, coStudyRoom?.isInRoom, singleQuestionMode]);

  if (!exercises.length) {
    return (
      <div className="rounded-3xl border border-white/15 bg-slate-900 p-6 text-center text-white">
        <div className="text-4xl mb-2">✨</div>
        <p className="text-sm text-slate-300">Không tìm thấy câu hỏi phù hợp. Vui lòng thử lại!</p>
        {onCancel && (
          <button type="button" onClick={onCancel} className="mt-4 px-5 py-2 rounded-xl bg-indigo-600 font-bold text-sm cursor-pointer">
            Quay lại
          </button>
        )}
      </div>
    );
  }

  // DETAILED COMPLETION & PER-QUESTION REVIEW SCREEN
  if (finished && !singleQuestionMode) {
    const pct = solvedCount > 0 ? Math.round((correctCount / solvedCount) * 100) : 0;
    const reqPct =
      passPctOverride ||
      (stageBlueprint ? stageBlueprint.passPct : stage === STAGES_PER_TIER ? BOSS_PASS_PCT : STAGE_PASS_PCT);
    const passed = stage ? pct >= reqPct && solvedCount >= 3 && !(maxHearts > 0 && hearts <= 0) : pct >= 70;
    const earnedStars = pct >= 95 ? 3 : pct >= 85 ? 2 : passed ? 1 : 0;
    const grade = pct >= 98 ? 'S+' : pct >= 90 ? 'S' : pct >= 80 ? 'A' : pct >= 65 ? 'B' : 'C';
    const missedItems = history.filter((h) => !h.isCorrect);
    const missedCount = missedItems.length;
    const avgSec = history.length > 0
      ? (history.reduce((sum, h) => sum + (Number(h.elapsedSec) || 0), 0) / history.length).toFixed(1)
      : '0.0';
    const cognitiveReport = analyzeSessionCognitiveReport({
      history,
      correctCount,
      solvedCount,
      bestStreak,
      avgElapsedSec: Number(avgSec) || 0,
      tier,
      stagePassed: passed
    });
    const filteredHistory =
      reviewFilter === 'wrong' ? missedItems :
        reviewFilter === 'correct' ? history.filter((h) => h.isCorrect) :
          history;

    return (
      <div className="relative arena-stage-3d-enter rounded-3xl border border-indigo-400/35 bg-gradient-to-br from-slate-900 via-indigo-950 to-purple-950 p-4 sm:p-8 text-white shadow-2xl space-y-5 sm:space-y-6 overflow-hidden">
        {passed && <CelebrationBurst burstKey={solvedCount + 1000} />}
        <div className="text-center relative z-10">
          <div className="flex items-center justify-center gap-3 mb-2">
            <div className="flex flex-col items-center">
              <KawaiiPetAvatar
                stage={companion.stage}
                accessory={companion.accessory}
                mood={passed ? 'proud' : 'thinking'}
                size={76}
                reactKey={1}
              />
              <div className="arena-pedestal-3d w-16 h-3 bg-gradient-to-r from-amber-300/75 via-pink-400/75 to-cyan-300/75 -mt-1.5" aria-hidden="true" />
            </div>
            <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-gradient-to-br from-amber-400 via-pink-500 to-cyan-400 text-slate-950 text-2xl sm:text-3xl font-black shadow-xl">
              {grade}
            </div>
          </div>
          <h3 className="text-xl sm:text-3xl font-black bg-gradient-to-r from-amber-300 via-pink-300 to-cyan-300 bg-clip-text text-transparent">
            {passed
              ? stageBlueprint
                ? `Vượt Ải #${stageBlueprint.globalNumber}/300 — ${stageBlueprint.title} Thành Công!`
                : stage
                  ? `Vượt Ải ${tierMeta.emoji} Cấp ${tier} – Ải ${stage} Thành Công!`
                  : 'Hoàn Thành Phiên Luyện Siêu Đẳng!'
              : 'Chưa Đủ Điểm Đạt — Ôn Câu Sai & Thử Lại Nhé!'}
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            {stage
              ? `Điều kiện mở khóa ải kế tiếp: ≥ ${reqPct}% đúng (${
                  stageBlueprint?.isRealmBoss || stage === STAGES_PER_TIER
                    ? '👑 Boss Đại Cõi Thăng Cấp'
                    : stageBlueprint?.isChapterBoss
                      ? '⚔️ Boss Chương'
                      : stageBlueprint?.isMiniBoss
                        ? '🛡️ Thủ Vệ Tinh Anh'
                        : 'Ải Chiến Dịch'
                })`
              : 'Đã tự động cộng XP, Sao, Xu Đấu Trường & đồng bộ lên Bảng Xếp Hạng!'}
            {missedCount > 0 && ` • Đã lưu ${missedCount} câu sai vào 📓 Sổ Lỗi Sai!`}
          </p>

          {earnedStars > 0 && (
            <div className="flex items-center justify-center gap-2 mt-2.5 text-3xl">
              {[1, 2, 3].map((s) => (
                <span key={s} className={s <= earnedStars ? 'opacity-100 arena-hop-once' : 'opacity-20'}>⭐</span>
              ))}
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 mt-4">
            <div className="rounded-2xl bg-white/10 border border-white/15 p-3">
              <div className="text-[11px] text-slate-300">Đúng / Tổng</div>
              <div className="text-lg sm:text-xl font-black text-emerald-300">{correctCount}/{solvedCount}</div>
            </div>
            <div className="rounded-2xl bg-white/10 border border-white/15 p-3">
              <div className="text-[11px] text-slate-300">Độ chính xác</div>
              <div className="text-lg sm:text-xl font-black text-cyan-300">{pct}%</div>
            </div>
            <div className="rounded-2xl bg-white/10 border border-white/15 p-3">
              <div className="text-[11px] text-slate-300">Chuỗi dài nhất</div>
              <div className="text-lg sm:text-xl font-black text-amber-300">🔥 {bestStreak}</div>
            </div>
            <div className="rounded-2xl bg-white/10 border border-white/15 p-3">
              <div className="text-[11px] text-slate-300">Tốc độ TB</div>
              <div className="text-lg sm:text-xl font-black text-pink-300">⚡ {avgSec}s/câu</div>
            </div>
          </div>

          {/* Pro AI Cognitive Diagnostic Summary Card */}
          <div
            data-session-cognitive-report="true"
            className="mt-4 rounded-2xl border border-cyan-400/35 bg-slate-950/75 p-3.5 sm:p-4 text-left space-y-2.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="px-2 py-0.5 rounded-lg bg-cyan-500/20 border border-cyan-400/45 text-[10.5px] font-black text-cyan-200">
                  🧠 CHẨN ĐOÁN NHẬN THỨC AI
                </span>
                <span className="px-2 py-0.5 rounded-lg bg-fuchsia-500/20 border border-fuchsia-400/45 text-[10.5px] font-black text-fuchsia-200">
                  {cognitiveReport.fluencyLabel} ({cognitiveReport.fluencyScore}/100)
                </span>
                <span className={`px-2 py-0.5 rounded-lg border text-[10.5px] font-black ${
                  cognitiveReport.eloDelta >= 0
                    ? 'bg-emerald-500/20 border-emerald-400/45 text-emerald-200'
                    : 'bg-rose-500/20 border-rose-400/45 text-rose-200'
                }`}>
                  {cognitiveReport.eloDelta >= 0 ? `+${cognitiveReport.eloDelta}` : cognitiveReport.eloDelta} Elo
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 text-[10.5px] font-bold">
                {cognitiveReport.enStats.solved > 0 && (
                  <span className="px-2 py-0.5 rounded-lg bg-white/10 text-cyan-200">
                    🇬🇧 Anh: {cognitiveReport.enStats.correct}/{cognitiveReport.enStats.solved} ({cognitiveReport.enStats.pct}%)
                  </span>
                )}
                {cognitiveReport.zhStats.solved > 0 && (
                  <span className="px-2 py-0.5 rounded-lg bg-white/10 text-pink-200">
                    🇨🇳 Trung: {cognitiveReport.zhStats.correct}/{cognitiveReport.zhStats.solved} ({cognitiveReport.zhStats.pct}%)
                  </span>
                )}
              </div>
            </div>
            <div className="text-xs text-slate-200 leading-relaxed">
              <strong className="text-amber-300">🤖 Lời khuyên AI:</strong> {cognitiveReport.nextAdvice}
              {cognitiveReport.weakestPattern && (
                <span className="ml-1.5 inline-block px-2 py-0.5 rounded-md bg-rose-500/20 border border-rose-400/35 text-[10.5px] font-bold text-rose-200">
                  Trọng tâm cần ôn: {cognitiveReport.weakestPattern}
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center justify-center gap-2 sm:gap-3 mt-5">
            {passed && stage && onNextStage && (
              <button
                type="button"
                data-sparkle-click="true"
                onClick={onNextStage}
                className="arena-tactile-btn arena-btn-3d min-h-[44px] px-6 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-400 via-cyan-400 to-indigo-500 text-slate-950 font-black text-xs sm:text-sm shadow-lg cursor-pointer"
              >
                ▶ Qua Ải Kế Tiếp {stageBlueprint ? `(#${stageBlueprint.globalNumber + 1}/300)` : ''}
              </button>
            )}
            {missedCount > 0 && onReviewMissed && (
              <button
                type="button"
                data-sparkle-click="true"
                onClick={() => onReviewMissed(missedItems.map((h) => h.exercise))}
                className="arena-tactile-btn arena-btn-3d min-h-[44px] px-5 py-2.5 rounded-2xl bg-gradient-to-r from-rose-500 to-orange-500 text-white font-black text-xs sm:text-sm shadow-lg cursor-pointer"
              >
                🎯 Ôn Ngay {missedCount} Câu Sai Vừa Rồi
              </button>
            )}
            {onReplayNew && (
              <button
                type="button"
                data-sparkle-click="true"
                onClick={onReplayNew}
                className="arena-tactile-btn arena-btn-3d min-h-[44px] px-5 py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 to-pink-500 text-white font-black text-xs sm:text-sm shadow-lg cursor-pointer"
              >
                🔄 Làm Bộ Đề Mới (Không Trùng Lặp)
              </button>
            )}
            {onCancel && (
              <button
                type="button"
                data-sparkle-click="true"
                onClick={onCancel}
                className="arena-tactile-btn arena-btn-3d min-h-[44px] px-6 py-2.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white font-black text-xs sm:text-sm shadow-lg cursor-pointer"
              >
                ✨ Quay Về Đấu Trường
              </button>
            )}
          </div>
        </div>

        {/* Detailed Per-Question Review Table with Filter Tabs */}
        <div className="rounded-2xl border border-white/15 bg-slate-950/75 p-3.5 sm:p-4 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <h4 className="text-xs sm:text-sm font-black text-amber-300">
              📋 Xem Lại Chi Tiết Từng Câu ({history.length} câu)
            </h4>
            <div className="grid grid-cols-3 sm:flex gap-1.5">
              {[
                { id: 'all', label: `Tất cả (${history.length})` },
                { id: 'wrong', label: `Sai (${missedCount})` },
                { id: 'correct', label: `Đúng (${history.length - missedCount})` }
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setReviewFilter(tab.id)}
                  className={`px-2.5 py-1 rounded-xl text-[11px] font-black border cursor-pointer ${reviewFilter === tab.id
                    ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                    : 'bg-white/5 text-slate-300 border-white/10'
                    }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
            {filteredHistory.length === 0 ? (
              <div className="text-center text-xs text-slate-400 py-5">🎉 Không có câu nào trong mục này!</div>
            ) : filteredHistory.map((h, i) => (
              <div
                key={`${h.exercise.exerciseId}_${i}`}
                className={`rounded-xl border p-3 flex items-start sm:items-center justify-between gap-2 text-xs ${h.isCorrect
                  ? 'bg-emerald-500/10 border-emerald-400/30 text-emerald-100'
                  : 'bg-rose-500/10 border-rose-400/35 text-rose-100'
                  }`}
              >
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="font-black break-words">
                    {h.isCorrect ? '✅' : '❌'} <span className="text-white">{h.exercise.term}</span>{' '}
                    {h.exercise.phonetic && <span className="text-cyan-300 font-semibold">({h.exercise.phonetic})</span>}
                    {h.exercise.lang === 'zh' && h.exercise.viPhonetic && (
                      <span className="text-pink-300 font-bold ml-1">🗣️ {h.exercise.viPhonetic}</span>
                    )}
                    {' — '}
                    <span className="text-amber-200">{h.exercise.meaning}</span>
                    {h.elapsedSec > 0 && <span className="ml-1.5 text-[10px] text-slate-400 font-bold">⚡{h.elapsedSec}s</span>}
                  </div>
                  {!h.isCorrect && (
                    <div className="text-[11px] text-rose-200">
                      Bạn chọn: <em>{h.chosenLabel}</em> • Chuẩn: <strong className="text-emerald-300">{h.exercise.answerDisplay}</strong>
                    </div>
                  )}
                  <div className="text-[11px] text-slate-300 line-clamp-2">
                    {h.exercise.sentence}
                    {h.exercise.lang === 'zh' && h.exercise.sentenceViPhonetic ? ` (${h.exercise.sentenceViPhonetic})` : ''} → {h.exercise.sentenceVi}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => speakAudio(h.exercise.audioText || h.exercise.term, h.exercise.lang, false)}
                  className="px-2.5 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/35 text-cyan-100 font-bold shrink-0 cursor-pointer touch-manipulation"
                >
                  🔊
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!current) return null;
  const progressPct = Math.round(((idx + (feedback ? 1 : 0)) / Math.max(1, total)) * 100);
  const pickedIds = new Set(pickedTiles.map((t) => t.id));
  const isChoiceMode = current.interaction === 'choice' || current.interaction === 'image_choice';

  return (
    <div
      data-quiz-runner="true"
      className={`relative arena-shell arena-panel uni-ornate-frame quiz-fit-shell rounded-3xl border-2 ${theme.border} text-white shadow-2xl overflow-hidden ${
        feedback && !feedback.isCorrect ? (showAnswerFx ? 'dino-alarm-shake' : 'arena-shake-once') : ''
      }`}
    >
      {showAnswerFx && feedback && (
        <DinoAnswerFeedbackOverlay
          fullscreen
          compact={singleQuestionMode}
          fx={{
            id: `${idx}_${current.exerciseId || ''}_${feedback.elapsedSec}`,
            kind: feedback.isCorrect ? 'correct' : 'wrong',
            label: feedback.isCorrect
              ? streak >= 3
                ? `COMBO ×${streak} • VÂN MÂY CÁT TƯỜNG!`
                : 'CHÍNH XÁC • VÂN MÂY CÁT TƯỜNG!'
              : 'BÁO ĐỘNG • TRẢ LỜI SAI!'
          }}
        />
      )}
      {/* Live Online Co-Study Teammates Strip (visible whenever inside an active Online Room) */}
      {coStudyRoom?.isInRoom && !singleQuestionMode && (
        <div
          data-coplay-exercise-strip="true"
          className="mb-2.5 rounded-2xl border border-emerald-400/35 bg-slate-950/85 px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px]"
        >
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            <span className="px-2 py-0.5 rounded-lg bg-emerald-500/20 border border-emerald-400/45 text-emerald-200 font-black whitespace-nowrap">
              🌐 {coStudyRoom.roomState?.roomCode} • {coStudyRoom.peerCount} Online
            </span>
            {(coStudyRoom.livePlayers || []).slice(0, 4).map((p) => {
              const tel = p.telemetry || {};
              return (
                <span
                  key={p.id}
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border font-bold whitespace-nowrap ${
                    p.isSelf
                      ? 'bg-cyan-500/20 border-cyan-300/50 text-cyan-100'
                      : 'bg-white/10 border-white/15 text-slate-100'
                  }`}
                >
                  <span>{p.avatar || '🐼'}</span>
                  <span className="max-w-[72px] truncate">{p.name}</span>
                  <span className="text-amber-300">
                    {p.coPlayMode === 'spectating'
                      ? '👁️'
                      : `${tel.correct || 0}/${tel.solved || 0}`}
                  </span>
                </span>
              );
            })}
          </div>
          <div className="flex items-center gap-1 shrink-0">
            {['🔥', '👏', '🎉'].map((emo) => (
              <button
                key={emo}
                type="button"
                onClick={() => coStudyRoom.sendCoPlayCheer(emo, 'Làm bài siêu giỏi!')}
                className="px-1.5 py-0.5 rounded-lg bg-white/10 hover:bg-amber-400/30 text-xs cursor-pointer"
                title="Gửi cổ vũ trực tuyến"
              >
                {emo}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Top Runner Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 pb-3 border-b border-white/10">
        <div className="flex items-center justify-between sm:justify-start gap-2 min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className={`px-2 py-1 rounded-xl text-[11px] font-black bg-gradient-to-r ${tierMeta.gradient} text-white shrink-0`}>
              {tierMeta.emoji} C{tier}{stage ? `•Ải ${stage}` : ''}
            </span>
            <div className="min-w-0">
              <div className="text-xs sm:text-base font-black text-white truncate">{title}</div>
              {subtitle && <div className="text-[10.5px] sm:text-xs text-slate-400 truncate">{subtitle}</div>}
            </div>
          </div>
          {onCancel && (
            <button type="button" onClick={onCancel} className="sm:hidden arena-tactile-btn shrink-0 px-2.5 py-1.5 rounded-xl bg-white/10 text-[11px] font-bold text-slate-200 cursor-pointer">
              ✕ Thoát
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between sm:justify-end gap-1.5 sm:gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {secondsPerQuestion > 0 && (
              <RadialGauge
                value={timeLeft}
                max={Math.max(secondsPerQuestion, timeLeft)}
                size={38}
                stroke={4}
                color={timeLeft <= 5 ? '#f43f5e' : '#22d3ee'}
                centerText={`${timeLeft}s`}
              />
            )}
            {maxHearts > 0 && (
              <span className="px-2 py-1 rounded-xl bg-rose-500/20 border border-rose-400/30 text-[11px] font-bold text-rose-200">
                {'❤️'.repeat(Math.max(0, hearts))}{'🖤'.repeat(Math.max(0, maxHearts - hearts))}
              </span>
            )}
            <span className="px-2 py-1 rounded-xl bg-amber-500/20 border border-amber-400/30 text-[11px] font-black text-amber-200">
              🔥 {streak}
            </span>
            {solvedCount >= 2 && (
              <span className="hidden sm:inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-[10.5px] font-black text-emerald-200">
                🎯 {Math.round((correctCount / solvedCount) * 100)}%{avgElapsedSec > 0 ? ` • ⚡${avgElapsedSec}s` : ''}
              </span>
            )}
            {comboInfo.mult > 1 && (
              <span className={`arena-pop-once px-2 py-1 rounded-xl border text-[10.5px] font-black ${comboInfo.cls}`}>
                {comboInfo.label}
              </span>
            )}
            <span className="px-2 py-1 rounded-xl bg-white/10 text-[11px] font-black text-cyan-200">
              {idx + 1}/{total}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleAutoAudio}
              className={`px-2 py-1 rounded-xl border text-[10.5px] font-black cursor-pointer touch-manipulation ${autoAudio
                ? 'bg-emerald-500/25 border-emerald-400/50 text-emerald-100'
                : 'bg-white/5 border-white/15 text-slate-400'
                }`}
              title="Tự động phát âm Anh/Trung khi sang câu mới"
            >
              {autoAudio ? '🔊 Tự đọc' : '🔇 Tắt tự đọc'}
            </button>
            {onCancel && (
              <button type="button" onClick={onCancel} className="hidden sm:inline-flex arena-tactile-btn px-3 py-1 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-slate-200 cursor-pointer">
                ✕ Thoát
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Live Question Status Stepper + Progress Bar */}
      <div className="mt-3 mb-4 space-y-2">
        {total > 1 && total <= 20 && (
          <div className="flex items-center gap-1">
            {Array.from({ length: total }, (_, qIdx) => {
              const past = history[qIdx];
              const isCur = qIdx === idx && !finished;
              const cls = past
                ? past.isCorrect
                  ? 'bg-emerald-400 border-emerald-200'
                  : 'bg-rose-500 border-rose-300'
                : isCur
                  ? 'bg-cyan-300 border-white scale-y-125'
                  : 'bg-white/15 border-transparent';
              return <div key={qIdx} className={`flex-1 h-1.5 rounded-full border transition-all ${cls}`} title={`Câu ${qIdx + 1}`} />;
            })}
          </div>
        )}
        <div className="w-full h-1 rounded-full bg-white/10 overflow-hidden">
          <div
            className={`h-full rounded-full bg-gradient-to-r ${tierMeta.gradient} transition-all duration-300`}
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Mode-Themed Question Arena Card */}
      <CelebrationBurst burstKey={burstKey} />
      <div key={`${idx}_${current.exerciseId || ''}_${current._retryIdx || 0}`} className={`relative arena-stage-3d-enter quiz-fit-card rounded-2xl border ${theme.border} bg-gradient-to-br ${theme.bg}`}>

        {/* Mode Identity Strip + Audio & Lifelines */}
        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2 mb-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className={`px-2.5 py-1 rounded-full border text-[10.5px] sm:text-[11px] font-black ${theme.pill}`}>
              {current.mode === 'write_hanzi' && current.lang !== 'zh'
                ? '✍️ ĐÁNH VẦN & CHÍNH TẢ TIẾNG ANH'
                : theme.arenaTag}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-white/10 text-[10.5px] sm:text-[11px] font-bold text-slate-200">
              {current.lang === 'zh' ? '🇨🇳 Trung' : '🇬🇧 Anh'} • #{current.bankDisplayIdx || ((Number(current.bankIdx) % (current.bankTotal || 3000)) + 1)}/{(current.bankTotal || 3000).toLocaleString('en-US')}
            </span>
            {current._adaptiveTag && (
              <span className="px-2 py-0.5 rounded-full bg-fuchsia-500/25 border border-fuchsia-300/50 text-[10px] font-black text-fuchsia-100">
                {current._adaptiveTag}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(current.audioText || englishAudioPlan.preText) && (
              <>
                <button
                  type="button"
                  onClick={() => speakAudio(current.lang === 'zh' ? current.audioText : (englishAudioPlan.preText || current.audioText), current.lang, false)}
                  className="px-2.5 py-1.5 rounded-xl bg-cyan-500/25 hover:bg-cyan-500/35 border border-cyan-400/40 text-xs font-bold text-cyan-100 cursor-pointer"
                  title="Phát âm chuẩn bản xứ ngay lập tức (Phím R)"
                >
                  🔊 Nghe {current.lang === 'zh' ? 'TQ' : 'Anh'}
                </button>
                <button
                  type="button"
                  onClick={() => speakAudio(current.lang === 'zh' ? current.audioText : (englishAudioPlan.slowText || current.audioText), current.lang, true)}
                  className="px-2 py-1.5 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/35 text-xs font-bold text-sky-100 cursor-pointer"
                  title="Nghe phát âm chậm 0.7x rõ từng âm tiết"
                >
                  🐢 0.7x
                </button>
                {current.lang !== 'zh' && (
                  <button
                    type="button"
                    onClick={handleCycleEnglishAccent}
                    className="px-2 py-1.5 rounded-xl bg-indigo-500/25 hover:bg-indigo-500/40 border border-indigo-400/45 text-[11px] font-black text-indigo-100 cursor-pointer"
                    title="Đổi nhanh giọng bản xứ Anh-Mỹ / Anh-Anh / Anh-Úc / Anh-Ireland & đọc lại ngay"
                  >
                    {accentProfile.flag} {voiceAccent}
                  </button>
                )}
              </>
            )}

            {/* Mode-Specific Lifelines */}
            {!feedback && isChoiceMode && !singleQuestionMode && (
              <button
                type="button"
                disabled={lifelines.fifty <= 0 || eliminatedIds.length > 0}
                onClick={useFiftyFifty}
                className="px-2.5 py-1.5 rounded-xl bg-fuchsia-500/25 hover:bg-fuchsia-500/35 border border-fuchsia-400/40 text-xs font-black text-fuchsia-100 disabled:opacity-35 cursor-pointer"
              >
                ⚡ 50:50 ({lifelines.fifty})
              </button>
            )}
            {!feedback && !isChoiceMode && !singleQuestionMode && (
              <button
                type="button"
                disabled={lifelines.step <= 0}
                onClick={useStepHint}
                className="px-2.5 py-1.5 rounded-xl bg-emerald-500/25 hover:bg-emerald-500/35 border border-emerald-400/40 text-xs font-black text-emerald-100 disabled:opacity-35 cursor-pointer"
              >
                🎯 Đặt 1 mảnh ({lifelines.step})
              </button>
            )}
            {!feedback && secondsPerQuestion > 0 && !singleQuestionMode && (
              <button
                type="button"
                disabled={lifelines.freeze <= 0}
                onClick={useFreezeTimer}
                className="px-2.5 py-1.5 rounded-xl bg-blue-500/25 hover:bg-blue-500/35 border border-blue-400/40 text-xs font-black text-blue-100 disabled:opacity-35 cursor-pointer"
              >
                ❄️ +10s ({lifelines.freeze})
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                playHintSound();
                setHintLevel((h) => Math.min(3, h + 1));
              }}
              className="px-2.5 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/35 text-xs font-bold text-amber-200 cursor-pointer"
            >
              💡 Gợi ý {hintLevel > 0 ? `(${hintLevel}/3)` : ''}
            </button>
            <button
              type="button"
              onClick={() => openAiCopilot({ mode: 'exercise_coach', view: 'coach' })}
              className="px-2.5 py-1.5 rounded-xl bg-fuchsia-500/25 hover:bg-fuchsia-500/35 border border-fuchsia-300/45 text-xs font-black text-fuchsia-100 cursor-pointer"
              title="Mở Gia Sư AI gợi ý từng bước câu bài tập này"
            >
              🤖 Hỏi AI
            </button>
          </div>
        </div>

        {/* Compact Cute Mascot Cheer Buddy (hidden in tight single-question mini-mode) */}
        {!singleQuestionMode && (
          <div className="mb-3 rounded-2xl bg-slate-950/60 border border-pink-300/20 px-3 py-1.5 flex items-center gap-2.5">
            <KawaiiPetAvatar
              stage={companion.stage}
              accessory={companion.accessory}
              mood={petMood}
              size={38}
              reactKey={petReactKey}
              className="shrink-0"
            />
            <div className="min-w-0 flex-1 text-[11px] leading-snug">
              <span className="font-black text-pink-200">{companion.name}: </span>
              <span className="font-bold text-cyan-200">{current.lang === 'zh' ? activeCheer.zh : activeCheer.en}</span>
              <span className="text-slate-300"> — {activeCheer.vi}</span>
            </div>
            <button
              type="button"
              onClick={() => speakAudio(current.lang === 'zh' ? activeCheer.zh : activeCheer.en, current.lang, false)}
              className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-bold text-cyan-200 shrink-0 cursor-pointer"
              title="Nghe lời cổ vũ"
            >
              🔊
            </button>
          </div>
        )}

        {/* Progressive 3-Tier Hint Strip */}
        {hintLevel > 0 && (
          <div className="mb-4 flex flex-wrap justify-center gap-2 text-xs">
            <span className="px-3 py-1 rounded-xl bg-amber-500/20 border border-amber-400/35 text-amber-100">
              1️⃣ Chủ đề: <strong>{current.topic}</strong> ({current.pos})
            </span>
            {hintLevel >= 2 && (
              <span className="px-3 py-1 rounded-xl bg-cyan-500/20 border border-cyan-400/35 text-cyan-100">
                2️⃣ Khung từ: <strong>{current.letterHint}</strong>
                {current.hanViet ? ` • Hán–Việt: ${current.hanViet}` : ''}
              </span>
            )}
            {hintLevel >= 3 && (
              <span className="px-3 py-1 rounded-xl bg-pink-500/20 border border-pink-400/35 text-pink-100">
                3️⃣ Phiên âm: <strong>{current.phonetic || '—'}</strong>
                {current.lang === 'zh' && current.viPhonetic ? ` • 🗣️ ${current.viPhonetic}` : ''}
                {current.radical ? ` • Bộ thủ: ${current.radical}` : ''}
              </span>
            )}
          </div>
        )}

        {/* Responsive Media + Prompt Wrapper (stacks vertically on portrait, side-by-side on short landscape phones!) */}
        <div className={current.interaction === 'image_choice' ? 'quiz-media-prompt-wrap my-1.5 sm:my-2.5' : ''}>
          {/* IMAGE_GUESS: 3D Museum Pedestal Showcase (with glossy 3D Color Orb support) */}
          {current.interaction === 'image_choice' && (
            <div className="flex flex-col items-center justify-center shrink-0">
              <div data-3d-tilt="true" className="arena-card-3d quiz-fit-media relative rounded-3xl bg-gradient-to-br from-pink-500/25 via-indigo-500/30 to-amber-500/25 border-2 border-pink-300/45 flex items-center justify-center shadow-2xl overflow-hidden">
                {current.colorHex ? (
                  <div className="relative flex flex-col items-center justify-center w-full h-full p-2.5 sm:p-3">
                    <div
                      className="quiz-fit-media-orb relative rounded-full border-2 border-white/75"
                      style={{
                        backgroundColor: current.colorHex,
                        backgroundImage: 'radial-gradient(circle at 30% 26%, rgba(255,255,255,0.78) 0%, rgba(255,255,255,0.16) 24%, transparent 56%, rgba(0,0,0,0.34) 100%)',
                        boxShadow: `0 14px 28px -6px ${current.colorHex}aa, inset 0 -8px 16px rgba(0,0,0,0.3)`
                      }}
                      title={`${current.meaning} (${current.colorHex})`}
                    />
                    {current.icon3dUrl && !imgErr && (
                      <img
                        src={current.icon3dUrl}
                        alt={current.meaning}
                        onError={() => setImgErr(true)}
                        className="absolute top-2 left-2 w-10 h-10 object-contain drop-shadow"
                        loading="lazy"
                      />
                    )}
                    <span className="mt-1.5 px-2 py-0.5 rounded-full bg-slate-950/75 border border-white/20 text-[10px] font-mono font-bold text-white/90">
                      {current.colorHex}
                    </span>
                  </div>
                ) : current.icon3dUrl && !imgErr ? (
                  <img
                    src={current.icon3dUrl}
                    alt={current.meaning}
                    onError={() => setImgErr(true)}
                    className="w-full h-full object-contain p-2.5 sm:p-3"
                    loading="lazy"
                  />
                ) : (
                  <span className="text-5xl sm:text-7xl select-none">{current.emoji || '🖼️'}</span>
                )}
                <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded-full bg-black/55 text-[9px] sm:text-[10px] font-black text-amber-200">
                  {current.colorHex ? 'COLOR 3D' : '3D'} • {current.lang === 'zh' ? 'TQ' : 'EN'}
                </span>
              </div>
              <div className="arena-pedestal-3d w-24 sm:w-28 h-3 bg-gradient-to-r from-pink-400/75 via-amber-300/80 to-indigo-400/75 mt-1.5" aria-hidden="true" />
            </div>
          )}

          {/* TRANSLATE & VI_TO_BUILD: Special Bilingual Quotation Stage */}
          {current.mode === 'translate' || current.mode === 'vi_to_build' ? (
            <div className="my-2 sm:my-3 rounded-2xl border border-white/20 bg-slate-950/65 p-3 sm:p-4 text-center min-w-0 w-full">
              <div className="flex flex-wrap items-center justify-center gap-1.5 mb-1">
                <span className="text-[10.5px] sm:text-[11px] font-black uppercase tracking-wider text-amber-300">
                  {current.badge}
                </span>
                {current.cefr && (
                  <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-[10px] font-black text-cyan-200">
                    {current.cefr}{current.hsk ? ` • HSK ${current.hsk}` : ''}
                  </span>
                )}
              </div>
              <div className="quiz-fit-prompt font-black text-white">
                “{current.prompt}”
              </div>
              {current.promptSub && (
                <div className="text-xs sm:text-sm text-cyan-200/90 mt-1.5 font-medium break-words">{current.promptSub}</div>
              )}
            </div>
          ) : (
            <div className="text-center my-1.5 sm:my-2.5 min-w-0">
              <div className="flex flex-wrap items-center justify-center gap-1.5 mb-0.5">
                <span className="text-[11px] sm:text-xs font-bold text-slate-300">{current.badge}</span>
                {current.cefr && (
                  <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-400/40 text-[10px] font-black text-indigo-200">
                    {current.cefr}{current.hsk ? ` • HSK ${current.hsk}` : ''}
                  </span>
                )}
              </div>
              <div
                onClick={() => {
                  const t = current.lang === 'zh' ? current.audioText : (englishAudioPlan.preText || current.audioText);
                  if (t) speakAudio(t, current.lang, false);
                }}
                className="quiz-fit-prompt-xl font-black text-white cursor-pointer hover:text-cyan-200 transition-colors"
                title="Chạm để nghe phát âm chuẩn ngay lập tức"
              >
                {current.prompt}
              </div>
              {current.promptSub && (
                <div className="text-xs sm:text-sm text-cyan-200/90 mt-1 font-medium break-words">{current.promptSub}</div>
              )}
            </div>
          )}
        </div>

        {/* MODE INTERACTION 1: CHOICE / IMAGE_CHOICE (with 50:50 & keyboard 1-4) */}
        {isChoiceMode && (
          <div className="quiz-fit-choices mt-3 sm:mt-4">
            {(current.options || []).map((opt, oIdx) => {
              const letters = ['A', 'B', 'C', 'D'];
              const isSelected = selectedChoiceId === opt.id;
              const isEliminated = eliminatedIds.includes(opt.id);
              let cls = 'bg-slate-900/90 hover:bg-indigo-900/70 border-white/15 hover:border-cyan-400/60 text-white';
              if (isEliminated) {
                cls = 'bg-slate-950/40 border-white/5 text-slate-600 line-through opacity-30 cursor-not-allowed';
              } else if (feedback) {
                if (opt.isCorrect) cls = 'bg-emerald-500/25 border-emerald-400 text-emerald-100';
                else if (isSelected && !opt.isCorrect) cls = 'bg-rose-500/25 border-rose-400 text-rose-100';
                else cls = 'bg-slate-900/40 border-white/10 text-slate-400 opacity-55';
              }
              return (
                <button
                  key={opt.id || oIdx}
                  type="button"
                  disabled={Boolean(feedback) || isEliminated}
                  onClick={() => handleSelectChoice(opt)}
                  className={`arena-tactile-btn ${!feedback && !isEliminated ? 'arena-tile-3d' : ''} quiz-fit-choice-btn text-left rounded-2xl border-2 transition-all cursor-pointer disabled:cursor-default ${cls}`}
                >
                  <div className="flex items-start gap-2.5 sm:gap-3 min-w-0">
                    <span className="w-6 h-6 sm:w-7 sm:h-7 shrink-0 rounded-xl bg-white/15 flex items-center justify-center text-[11px] sm:text-xs font-black">
                      {letters[oIdx] || oIdx + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="quiz-fit-choice-label font-bold">{opt.label}</div>
                      {opt.sub && <div className="text-[11px] sm:text-xs opacity-80 mt-0.5 break-words">{opt.sub}</div>}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* MODE INTERACTION 2: TILE ORDER (SCRAMBLE & VI_TO_BUILD with numbered slots & decoy tag) */}
        {current.interaction === 'tile_order' && (
          <div className="mt-5 space-y-4">
            <div className="flex items-center justify-between text-xs font-bold text-slate-300 px-1">
              <span>Đã ghép: <strong className="text-cyan-300">{pickedTiles.length}</strong> / {(current.targetTokens || []).length} mảnh chuẩn</span>
              {current.mode === 'vi_to_build' && (
                <span className="text-amber-300">⚠️ Kiểm tra kỹ tránh chọn nhầm mảnh nhiễu!</span>
              )}
            </div>

            <div className="min-h-[68px] rounded-2xl border-2 border-dashed border-cyan-400/45 bg-slate-950/70 p-3 flex flex-wrap items-center gap-2">
              {pickedTiles.length === 0 ? (
                <span className="text-xs sm:text-sm text-slate-400 mx-auto">
                  👇 Bấm lần lượt từng mảnh bên dưới để lắp ráp thành câu hoàn chỉnh...
                </span>
              ) : (
                pickedTiles.map((tile, pIdx) => (
                  <button
                    key={`${tile.id}_${pIdx}`}
                    type="button"
                    disabled={Boolean(feedback)}
                    onClick={() => handleRemovePickedAt(pIdx)}
                    className="arena-tile-3d px-3 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white font-bold text-sm sm:text-base shadow cursor-pointer flex items-center gap-1.5"
                  >
                    <span className="w-4 h-4 rounded-full bg-black/30 text-[10px] flex items-center justify-center">
                      {pIdx + 1}
                    </span>
                    <span>{tile.text}</span>
                  </button>
                ))
              )}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              {(current.shuffledTiles || []).map((tile) => {
                const used = pickedIds.has(tile.id);
                const showDecoyMark = Boolean(feedback && tile.isDecoy);
                return (
                  <button
                    key={tile.id}
                    type="button"
                    disabled={Boolean(feedback) || used}
                    onClick={() => handleToggleTile(tile)}
                    className={`arena-tactile-btn ${!feedback && !used ? 'arena-tile-3d' : ''} min-h-[42px] px-3 sm:px-3.5 py-2 rounded-xl border font-bold text-sm sm:text-base transition-all cursor-pointer ${showDecoyMark
                      ? 'bg-rose-500/20 border-rose-400/50 text-rose-200 line-through'
                      : used
                        ? 'bg-white/5 border-white/10 text-slate-500 opacity-35 cursor-default'
                        : 'bg-slate-800 hover:bg-indigo-700 border-white/20 text-white shadow'
                      }`}
                  >
                    {tile.text}{showDecoyMark ? ' 🚫' : ''}
                  </button>
                );
              })}
            </div>

            {!feedback && (
              <div className="flex items-center justify-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setPickedTiles([])}
                  disabled={pickedTiles.length === 0}
                  className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-slate-200 disabled:opacity-40 cursor-pointer"
                >
                  ↺ Xếp lại
                </button>
                <button
                  type="button"
                  data-sparkle-click="true"
                  onClick={handleCheckTiles}
                  disabled={pickedTiles.length === 0}
                  className="arena-tactile-btn arena-btn-3d px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 text-white font-black text-sm shadow-lg disabled:opacity-40 cursor-pointer"
                >
                  ✅ Kiểm Tra Câu
                </button>
              </div>
            )}
          </div>
        )}

        {/* MODE INTERACTION 3: WRITE HANZI (ZH: Mi-Zi-Ge Pad + Tiles/Typing) / SPELL ENGLISH (Clean Centered Spelling, ZERO Hanzi Pad!) */}
        {current.interaction === 'write_construct' && (
          <div
            className={
              current.lang === 'zh'
                ? 'mt-3 sm:mt-4 grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4 items-start'
                : 'mt-3 sm:mt-4 max-w-xl mx-auto'
            }
          >
            {current.lang === 'zh' && (
              <div className="lg:col-span-5 flex justify-center min-w-0 max-w-full overflow-hidden">
                <HanziScratchPad
                  targetText={current.expectedText || current.term}
                  isChinese
                  totalStrokes={current.strokes || 0}
                  revealTrace={Boolean(feedback)}
                />
              </div>
            )}

            <form onSubmit={handleCheckWrite} className={current.lang === 'zh' ? 'lg:col-span-7 space-y-3.5' : 'space-y-3.5'}>
              {/* Linguistic Metadata Badges */}
              <div className="flex flex-wrap gap-1.5 text-[11px] font-bold">
                <span className="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-200 border border-amber-400/30">
                  📏 {current.charCount} {current.lang === 'zh' ? 'chữ Hán' : 'ký tự'}
                </span>
                {current.lang === 'zh' && current.strokes > 0 && (
                  <span className="px-2.5 py-1 rounded-lg bg-rose-500/20 text-rose-200 border border-rose-400/30">
                    🖌️ {current.strokes} nét
                  </span>
                )}
                {current.radical && (
                  <span className="px-2.5 py-1 rounded-lg bg-pink-500/20 text-pink-200 border border-pink-400/30">
                    🏮 Bộ thủ: {current.radical}
                  </span>
                )}
                {current.hanViet && (
                  <span className="px-2.5 py-1 rounded-lg bg-purple-500/20 text-purple-200 border border-purple-400/30">
                    📖 Hán–Việt: {current.hanViet}
                  </span>
                )}
              </div>

              <div className="min-h-[60px] rounded-2xl border-2 border-dashed border-amber-400/45 bg-slate-950/70 p-3 flex flex-wrap items-center justify-center gap-2">
                {pickedTiles.length > 0 ? (
                  pickedTiles.map((tile, pIdx) => (
                    <button
                      key={`${tile.id}_${pIdx}`}
                      type="button"
                      disabled={Boolean(feedback)}
                      onClick={() => handleRemovePickedAt(pIdx)}
                      className="arena-tile-3d min-w-[42px] px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 text-white font-black text-xl shadow cursor-pointer"
                    >
                      {tile.text}
                    </button>
                  ))
                ) : (
                  <span className="text-xs text-slate-400 text-center">
                    {current.lang === 'zh'
                      ? '✍️ Tập viết tay ở bảng 米字格 bên trái, rồi ghép ô Hán tự bên dưới HOẶC gõ trực tiếp!'
                      : '✍️ Ghép từng chữ cái Tiếng Anh bên dưới HOẶC gõ trực tiếp!'}
                  </span>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={typedInput}
                  disabled={Boolean(feedback)}
                  onChange={(e) => setTypedInput(e.target.value)}
                  placeholder={current.lang === 'zh' ? 'Gõ Hán tự (VD: 学习)...' : 'Gõ từ Tiếng Anh...'}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-slate-950 border border-white/20 text-white text-center font-bold text-base focus:outline-none focus:border-amber-400"
                />
                {!feedback && (
                  <button
                    type="submit"
                    data-sparkle-click="true"
                    disabled={!typedInput.trim() && pickedTiles.length === 0}
                    className="arena-tactile-btn arena-btn-3d px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-pink-500 hover:brightness-110 text-white font-black text-sm shadow-lg disabled:opacity-40 cursor-pointer"
                  >
                    ✅ Xác Nhận
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2">
                {(current.shuffledTiles || []).map((tile) => {
                  const used = pickedIds.has(tile.id);
                  return (
                    <button
                      key={tile.id}
                      type="button"
                      disabled={Boolean(feedback) || used}
                      onClick={() => handleToggleTile(tile)}
                      className={`arena-tactile-btn ${!feedback && !used ? 'arena-tile-3d' : ''} min-w-[44px] px-3.5 py-2 rounded-xl border font-black text-lg transition-all cursor-pointer ${used
                        ? 'bg-white/5 border-white/10 text-slate-500 opacity-35 cursor-default'
                        : 'bg-slate-800 hover:bg-amber-600/80 border-white/20 text-white shadow'
                        }`}
                    >
                      {tile.text}
                    </button>
                  );
                })}
              </div>

              {!feedback && pickedTiles.length > 0 && (
                <div className="text-center">
                  <button type="button" onClick={() => setPickedTiles([])} className="px-3.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold text-slate-200 cursor-pointer">
                    ↺ Xóa ô đã chọn
                  </button>
                </div>
              )}
            </form>
          </div>
        )}

        {/* Rich Deep Feedback & Keyword Breakdown Panel */}
        {feedback && (
          <div className={`quiz-fit-feedback mt-3 sm:mt-4 rounded-2xl border space-y-2 ${feedback.isCorrect
            ? 'bg-emerald-500/15 border-emerald-400/45 text-emerald-100'
            : 'bg-rose-500/15 border-rose-400/45 text-rose-100'
            }`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-black text-sm sm:text-base flex flex-wrap items-center gap-2">
                <span>{feedback.isCorrect ? '🎉 Chuẩn Siêu Trí Tuệ! +XP & +Xu!' : '💡 Chưa Chính Xác — Đã Lưu Sổ Lỗi Sai!'}</span>
                {feedback.elapsedSec > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-black/30 text-[10.5px] font-black text-cyan-200">
                    ⚡ {feedback.elapsedSec}s
                  </span>
                )}
              </div>
              {!singleQuestionMode && (
                <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                  {autopilotCfg.masterEnabled && autopilotCfg.autoAdvance && !autoAdvancePaused && (
                    <button
                      type="button"
                      onClick={() => setAutoAdvancePaused(true)}
                      className="px-3 py-2 rounded-xl bg-amber-400/20 hover:bg-amber-400/35 border border-amber-300/55 text-amber-200 font-black text-xs cursor-pointer animate-pulse"
                      title="Tạm dừng tự động sang câu tiếp để đọc kỹ lời giải"
                    >
                      {waitingSpeechAdvance ? '🔊 Đang đọc hết câu mới chuyển… (Dừng)' : '⚡ Tự sang câu… (Dừng)'}
                    </button>
                  )}
                  <button
                    type="button"
                    data-sparkle-click="true"
                    onClick={handleNext}
                    className="arena-tactile-btn arena-btn-3d flex-1 sm:flex-none min-h-[42px] px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white font-black text-sm shadow cursor-pointer"
                  >
                    {feedback.outOfHearts ? 'Xem Kết Quả →' : idx + 1 >= total ? 'Hoàn Thành 🏆' : 'Câu Tiếp Theo (Enter) →'}
                  </button>
                </div>
              )}
            </div>

            <div className="text-xs sm:text-sm space-y-2 text-white/95">
              <div>
                <span className="text-slate-300">Đáp án chuẩn: </span>
                <strong className="text-amber-200">{feedback.expectedDisplay}</strong>
              </div>
              <div>
                <span className="text-slate-300">Từ vựng gốc: </span>
                <strong>{current.term}</strong>{' '}
                {current.phonetic && <span className="text-cyan-200">({current.phonetic})</span>}
                {current.lang === 'zh' && current.viPhonetic && (
                  <span className="ml-1.5 px-2 py-0.5 rounded-md bg-pink-500/20 border border-pink-400/40 text-pink-200 font-black text-xs">
                    🗣️ {current.viPhonetic}
                  </span>
                )}
                {current.hanViet && <span className="text-amber-200"> • Hán–Việt: {current.hanViet}</span>}
                {' — '}
                <span className="text-emerald-200">{current.meaning}</span>
              </div>

              {/* Structural Grammar Blueprint & Why-Explanation Box */}
              {(current.grammarPatternName || current.structureTip) && (
                <div className="rounded-xl bg-indigo-950/60 border border-indigo-400/35 px-3 py-2 space-y-1.5 text-xs">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {current.registerLabel && (
                      <span className={`px-2 py-0.5 rounded-md border font-black text-[10.5px] ${
                        current.register === 'academic'
                          ? 'bg-purple-500/25 border-purple-300/45 text-purple-100'
                          : 'bg-emerald-500/25 border-emerald-300/45 text-emerald-100'
                      }`}>
                        {current.registerLabel}
                      </span>
                    )}
                    <span className="px-2 py-0.5 rounded-md bg-indigo-500/30 border border-indigo-300/40 font-black text-indigo-100 text-[11px]">
                      📐 {current.grammarPatternName || 'Cấu trúc câu chuẩn'}
                    </span>
                    {current.grammarFormula && (
                      <span className="font-mono-code font-bold text-cyan-200 text-[11px]">
                        {current.grammarFormula}
                      </span>
                    )}
                  </div>
                  <div className="text-slate-200 leading-relaxed">
                    💡 {current.explanationWhy || current.structureTip}
                  </div>
                  {current.semanticNuance && (
                    <div className="text-emerald-200/95 leading-relaxed">
                      🔎 <strong>Sắc thái ngữ nghĩa:</strong> {current.semanticNuance}
                    </div>
                  )}
                  {current.communicativeContext && (
                    <div className="text-amber-200/95 leading-relaxed">
                      🌍 <strong>Ứng dụng thực tế:</strong> {current.communicativeContext}
                    </div>
                  )}
                </div>
              )}

              {current.sentence && (
                <div className="text-xs sm:text-sm text-slate-200 bg-black/30 rounded-xl px-3 py-2 flex items-start justify-between gap-2">
                  <div className="min-w-0 space-y-0.5">
                    <div className="break-words">📌 <strong>{current.sentence}</strong></div>
                    {current.sentencePhonetic && <div className="text-cyan-300 text-xs">{current.sentencePhonetic}</div>}
                    {current.lang === 'zh' && current.sentenceViPhonetic && (
                      <div className="text-pink-300 text-xs font-bold">🗣️ Đọc Việt: {current.sentenceViPhonetic}</div>
                    )}
                    <div className="text-amber-200/95">👉 {current.sentenceVi}</div>
                  </div>
                  <div className="flex flex-col gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => speakAudio(current.sentence, current.lang, false)}
                      className="px-2 py-1 rounded-lg bg-cyan-500/25 text-cyan-100 text-[11px] font-bold cursor-pointer"
                      title="Nghe cả câu"
                    >
                      🔊
                    </button>
                    <button
                      type="button"
                      onClick={() => speakAudio(current.sentence, current.lang, true)}
                      className="px-2 py-1 rounded-lg bg-sky-500/20 text-sky-100 text-[11px] font-bold cursor-pointer"
                      title="Nghe chậm 0.7x"
                    >
                      🐢
                    </button>
                  </div>
                </div>
              )}
              {Array.isArray(current.keywordChips) && current.keywordChips.length > 1 && (
                <div className="space-y-1 pt-0.5">
                  <div className="text-[10px] font-black uppercase tracking-wider text-cyan-300">
                    🧩 Phân Tích Thành Phần Câu &amp; Từ Khóa:
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {current.keywordChips.map((chip, cIdx) => {
                      const isKey = String(chip.note || '').includes('Từ khóa');
                      return (
                        <span
                          key={cIdx}
                          className={`px-2 py-0.5 rounded-lg border text-[11px] font-bold ${
                            isKey
                              ? 'bg-amber-500/25 border-amber-400/55 text-amber-100'
                              : 'bg-white/10 border-white/15 text-cyan-100'
                          }`}
                        >
                          {chip.label} <span className={isKey ? 'text-amber-200' : 'text-slate-300'}>({chip.note})</span>
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Academic Profile Micro-Summary + Pro Deep-Dive Action Bar */}
              <div className="pt-2.5 mt-2 border-t border-white/15 space-y-2">
                {academicSnap && (
                  <div className="flex flex-wrap items-center gap-1.5 text-[10.5px]">
                    <span className="px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-400/40 font-black text-amber-200">
                      🎓 {academicSnap.frameworkLabel}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-cyan-500/20 border border-cyan-400/40 font-bold text-cyan-100">
                      {academicSnap.registerTag}
                    </span>
                    {avgElapsedSec > 0 && (
                      <span className="px-2 py-0.5 rounded-md bg-white/10 border border-white/15 font-bold text-slate-200">
                        ⏱️ TB {avgElapsedSec}s/câu
                      </span>
                    )}
                    {academicSnap.viTraps?.[0] && (
                      <div className="w-full text-[11px] text-amber-100/95 bg-amber-950/40 border border-amber-400/30 rounded-lg px-2.5 py-1.5">
                        ⚠️ <strong>Lưu ý người Việt:</strong> {academicSnap.viTraps[0].replace(/\*\*/g, '')}
                      </div>
                    )}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      playClickSound();
                      window.dispatchEvent(
                        new CustomEvent('kids-open-bilingual-dict', {
                          detail: { term: current.term || '', tab: 'lookup' }
                        })
                      );
                    }}
                    className="arena-tactile-btn px-2.5 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/45 text-[11px] font-black text-cyan-100 cursor-pointer"
                  >
                    📖 Tra Từ Điển Sâu
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playClickSound();
                      openAiCopilot({
                        mode: 'tutor',
                        prompt: `Giải thích siêu chi tiết từ "${current.term}" (${current.meaning}) gồm cách dùng, gốc từ/bộ thủ, bẫy dễ sai và 2 ví dụ chuẩn!`
                      });
                    }}
                    className="arena-tactile-btn px-2.5 py-1.5 rounded-xl bg-fuchsia-500/20 hover:bg-fuchsia-500/35 border border-fuchsia-400/45 text-[11px] font-black text-fuchsia-100 cursor-pointer"
                  >
                    🤖 AI Giải Thích Sâu
                  </button>
                  {current.lang === 'zh' && (
                    <button
                      type="button"
                      onClick={() => {
                        playClickSound();
                        openHanziStudioLightweight(current.term || '', current.term || '');
                      }}
                      className="arena-tactile-btn px-2.5 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/45 text-[11px] font-black text-amber-100 cursor-pointer"
                    >
                      ✍️ Tập Viết Hán Tự
                    </button>
                  )}
                  {(current.sentence || current.term) && (
                    <button
                      type="button"
                      onClick={() => {
                        const txt = current.sentence
                          ? `${current.sentence}${current.sentenceVi ? ` — ${current.sentenceVi}` : ''}`
                          : `${current.term} (${current.phonetic || ''}) — ${current.meaning || ''}`;
                        navigator.clipboard?.writeText?.(txt).catch(() => {});
                        setCopiedSentence(true);
                        setTimeout(() => setCopiedSentence(false), 1600);
                      }}
                      className="arena-tactile-btn px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-[11px] font-bold text-slate-100 cursor-pointer"
                    >
                      {copiedSentence ? '✓ Đã chép!' : '📋 Chép mẫu câu'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
