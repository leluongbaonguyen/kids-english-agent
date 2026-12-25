import { useState, useEffect, useRef, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  Volume2,
  Mic,
  Star,
  Sparkles,
  CheckCircle2,
  RotateCw,
  Play,
  ChevronRight,
  Trophy,
  Heart,
  ShieldCheck,
  Smile,
  Frown,
  Meh,
  Award,
  Wand2,
  Lock
} from 'lucide-react';

import { OnlineVocabFetcher } from '../services/onlineVocabFetcher';
import {
  speakEnglishInstant,
  speakBilingualWord,
  prefetchEnglishAudio,
  scheduleAfterSpeech
} from '../services/nativeSpeechEngine.js';
import SuperDetailedAudioBar from './SuperDetailedAudioBar.jsx';
import VocabSmartIcon from './VocabSmartIcon.jsx';
import CopyVocabButton from './CopyVocabButton.jsx';
import FunnyExampleCard from './FunnyExampleCard.jsx';
import { getSuperDetailedVocabInfo } from '../constants/kidsVocabularyDatabase.js';
import { useChildLock } from '../contexts/ChildLockContext.jsx';
import {
  getAutopilotConfig,
  subscribeAutopilot,
  isAutopilotFeatureActive,
  saveAutopilotResume
} from '../services/systemAutopilotEngine.js';
import { startUniversalSpeechCapture } from '../services/speechCaptureEngine.js';
import { SpeechPronunciationReportCard } from './SpeechAssessmentStudio.jsx';

const DEFAULT_LESSON_WORDS = [
  { id: 'w1', word: 'Cat', meaning: 'Con mèo', type: 'Danh từ', ipa: '/kæt/', image: '🐱', example: 'This cute cat loves sleeping on the sofa.', exampleVi: 'Chú mèo dễ thương này thích ngủ trên ghế sofa.', hint: 'Động vật kêu meo meo' },
  { id: 'w2', word: 'Dog', meaning: 'Con chó', type: 'Danh từ', ipa: '/dɒɡ/', image: '🐶', example: 'The friendly dog plays happily in the yard.', exampleVi: 'Chú chó thân thiện chơi vui vẻ ngoài sân.', hint: 'Động vật trung thành' },
  { id: 'w3', word: 'Apple', meaning: 'Quả táo', type: 'Danh từ', ipa: '/ˈæp.əl/', image: '🍎', example: 'I eat a crisp red apple every morning.', exampleVi: 'Bé ăn một quả táo đỏ giòn mỗi buổi sáng.', hint: 'Trái cây màu đỏ' },
  { id: 'w4', word: 'Sun', meaning: 'Mặt trời', type: 'Danh từ', ipa: '/sʌn/', image: '☀️', example: 'The warm sun shines brightly in the morning sky.', exampleVi: 'Mặt trời ấm áp chiếu sáng rực rỡ trên bầu trời sáng.', hint: 'Tỏa sáng ban ngày' },
  { id: 'w5', word: 'Star', meaning: 'Ngôi sao', type: 'Danh từ', ipa: '/stɑːr/', image: '⭐', example: 'A bright star twinkles high in the night sky.', exampleVi: 'Một ngôi sao sáng lấp lánh trên bầu trời đêm.', hint: 'Lấp lánh trên trời' }
];

function deterministicShuffle(arr, seed) {
  const out = [...arr];
  let s = (Number(seed) || 1) >>> 0;
  for (let i = out.length - 1; i > 0; i -= 1) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const j = s % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function buildLessonDialogue(wordObj) {
  const w = String(wordObj?.word || 'word').trim();
  const low = w.toLowerCase();
  const meaning = String(wordObj?.meaning || '').trim();
  const pos = String(wordObj?.type || 'Danh từ').toLowerCase();
  const example = String(wordObj?.example || '').trim();
  const exampleVi = String(wordObj?.exampleVi || '').trim();

  if (pos.includes('động từ')) {
    return {
      aiPrompt: `Hi friend! What action means "${meaning}" in English?`,
      aiPromptVi: `Chào bạn! Hành động nào trong tiếng Anh có nghĩa là "${meaning}"?`,
      correctReply: example || `We can ${low} together every day!`,
      correctReplyVi: exampleVi || `Chúng ta có thể ${meaning} cùng nhau mỗi ngày!`,
      aiCheer: `Spot on! "${w}" is a great action verb! 🌟`
    };
  }
  if (pos.includes('tính từ')) {
    return {
      aiPrompt: `Let's describe things! Which word means "${meaning}"?`,
      aiPromptVi: `Cùng miêu tả nhé! Tính từ nào mang nghĩa "${meaning}"?`,
      correctReply: example || `It looks really ${low} today!`,
      correctReplyVi: exampleVi || `Hôm nay trông thật ${meaning}!`,
      aiCheer: `Wonderful adjective usage for "${w}"! ✨`
    };
  }
  if (pos.includes('cụm từ')) {
    return {
      aiPrompt: `Can you use the expression "${w}" (${meaning}) in a real sentence?`,
      aiPromptVi: `Bạn hãy dùng cụm từ "${w}" (${meaning}) vào một câu tự nhiên nhé!`,
      correctReply: example || `I learned the phrase "${low}" today!`,
      correctReplyVi: exampleVi || `Hôm nay mình đã học cụm "${meaning}"!`,
      aiCheer: `Natural and fluent! Great mastery of "${w}"! 🏆`
    };
  }
  const article = /^[aeiou]/i.test(low) ? 'an' : 'a';
  return {
    aiPrompt: `Look closely! Can you tell me a sentence about "${meaning}"?`,
    aiPromptVi: `Hãy nói một câu tiếng Anh thật chuẩn có từ "${meaning}" nhé!`,
    correctReply: example || `This is ${article} ${low}.`,
    correctReplyVi: exampleVi || `Đây là ${meaning}.`,
    aiCheer: `Awesome sentence with "${w}"! You nailed the grammar! 🌟`
  };
}

function buildContextualMicroStory(wordObj) {
  const w = String(wordObj?.word || 'word').trim();
  const meaning = String(wordObj?.meaning || '').trim();
  const pos = String(wordObj?.type || 'Danh từ').trim();
  const example = String(wordObj?.example || '').trim();
  const exampleVi = String(wordObj?.exampleVi || '').trim();
  const posLow = pos.toLowerCase();

  if (posLow.includes('động từ')) {
    return {
      title: `Câu Chuyện Hành Động: "${w}" (${meaning})`,
      sentences: [
        { en: `Today in class, we practice how to use the verb "${w}".`, vi: `Hôm nay trên lớp, chúng ta luyện cách dùng động từ "${w}" (${meaning}).` },
        { en: example || `Every day, students ${w.toLowerCase()} with joy and confidence.`, vi: exampleVi || `Mỗi ngày, học sinh đều ${meaning} đầy tự tin và vui vẻ.` },
        { en: `Using "${w}" in real conversations helps us speak English naturally!`, vi: `Áp dụng "${w}" trong giao tiếp thực tế giúp chúng ta nói tiếng Anh tự nhiên hơn!` }
      ]
    };
  }
  if (posLow.includes('tính từ')) {
    return {
      title: `Câu Chuyện Miêu Tả: "${w}" (${meaning})`,
      sentences: [
        { en: `Look around our bright world and notice something ${w.toLowerCase()}.`, vi: `Hãy nhìn quanh thế giới rực rỡ và nhận ra điều thật ${meaning}.` },
        { en: example || `Everyone smiles when they see something so ${w.toLowerCase()}.`, vi: exampleVi || `Ai cũng mỉm cười khi thấy điều ${meaning} như vậy.` },
        { en: `Great storytellers choose vivid adjectives like "${w}" to bring scenes to life!`, vi: `Những người kể chuyện giỏi luôn chọn tính từ sinh động như "${w}" để làm khung cảnh sống động!` }
      ]
    };
  }
  return {
    title: `Truyện Ngắn Ngữ Cảnh: "${w}" (${meaning})`,
    sentences: [
      { en: `During our bilingual adventure today, we discovered the word "${w}".`, vi: `Trong chuyến phiêu lưu song ngữ hôm nay, chúng ta đã khám phá từ "${w}" (${meaning}).` },
      { en: example || `We saw "${w}" right in front of us and smiled brightly.`, vi: exampleVi || `Chúng ta nhìn thấy "${meaning}" ngay trước mắt và mỉm cười rạng rỡ.` },
      { en: `Now we can read, pronounce, and use "${w}" accurately in any sentence!`, vi: `Giờ chúng ta đã có thể đọc, phát âm và dùng "${w}" chuẩn xác trong mọi câu!` }
    ]
  };
}

export default function LessonRunnerModal({
  isOpen,
  onClose,
  topicObj,
  levelId = 'L1',
  vocabList = [],
  voiceGender = 'female',
  onCompleteLesson,
  addToast
}) {
  const { isChildLocked, activateLock, requestUnlock } = useChildLock();

  // Active step in the 11-step lesson flow
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [lives, setLives] = useState(3);
  const [earnedXp, setEarnedXp] = useState(0);
  const [earnedStars, setEarnedStars] = useState(0);
  const [isAutoAdvancing, setIsAutoAdvancing] = useState(false);

  // Dynamic online fetched words state
  const [dynamicVocab, setDynamicVocab] = useState([]);
  const [isFetchingOnline, setIsFetchingOnline] = useState(false);

  // Active target vocabulary words for this lesson (stable fallback identity prevents infinite reset loop)
  const activeVocabSource = dynamicVocab.length > 0 ? dynamicVocab : (vocabList.length > 0 ? vocabList : []);
  const lessonWords = activeVocabSource.length > 0 ? activeVocabSource.slice(0, 10) : DEFAULT_LESSON_WORDS;

  const currentWord = lessonWords[currentStepIndex % lessonWords.length] || lessonWords[0];
  const stepAdvanceTimerRef = useRef(null);
  const [autopilotCfg, setAutopilotCfg] = useState(() => getAutopilotConfig());

  useEffect(() => subscribeAutopilot(setAutopilotCfg), []);

  useEffect(() => {
    return () => {
      if (stepAdvanceTimerRef.current) {
        if (typeof stepAdvanceTimerRef.current === 'function') stepAdvanceTimerRef.current();
        else clearTimeout(stepAdvanceTimerRef.current);
        stepAdvanceTimerRef.current = null;
      }
    };
  }, []);

  // Prefetch all English lesson words & examples when modal opens so every step plays at 0ms!
  useEffect(() => {
    if (!isOpen || !lessonWords.length) return;
    const texts = [];
    for (const w of lessonWords) {
      if (w?.word) texts.push(w.word);
      if (w?.example) texts.push(w.example);
    }
    if (texts.length > 0) prefetchEnglishAudio(texts, { limit: 10, concurrency: 2 });
  }, [isOpen, lessonWords]);

  // Auto-save lesson progress & 0ms instant English pronunciation whenever step opens
  useEffect(() => {
    if (!isOpen || !topicObj || !currentWord?.word) return;
    saveAutopilotResume('lesson', {
      tab: 'detailed_path',
      title: `${levelId} • ${topicObj.name || topicObj.title} (Bước ${currentStepIndex + 1}/11)`,
      subtitle: `Đang học từ "${currentWord.word}" (${currentWord.meaning})`,
      icon: '📖'
    });
    if (currentStepIndex < 10 && (!autopilotCfg.masterEnabled || autopilotCfg.autoSpeak !== false)) {
      speakEnglishInstant(currentWord.word, { preserveIfSameSpeaking: true });
    }
    return undefined;
  }, [isOpen, topicObj, levelId, currentStepIndex, currentWord?.word, currentWord?.meaning, autopilotCfg.masterEnabled, autopilotCfg.autoSpeak]);

  // Tự động truy cập mạng tìm bài tập & từ vựng mới
  const handleFetchOnlineVocab = async () => {
    setIsFetchingOnline(true);
    addToast?.('🌐 Hệ thống đang tự động truy cập mạng tìm bài tập & từ vựng mới...', 'info');
    const newWords = await OnlineVocabFetcher.fetchOnlineVocab(topicObj?.name || 'animals', 8);
    if (newWords && newWords.length > 0) {
      setDynamicVocab(newWords);
      addToast?.(`✅ Đã nạp thành công ${newWords.length} từ vựng mới từ Internet!`, 'success');
    }
    setIsFetchingOnline(false);
  };

  // Speech synthesis helper with Speed Control
  const [audioSpeed, setAudioSpeed] = useState(1.0);

  const playAudio = (text, slow = false, customRate = null) => {
    if (!text) return;
    speakEnglishInstant(text, {
      slow,
      rate: customRate ?? undefined
    });
  };

  // State for Step 1: Flashcard flip
  const [isFlipped, setIsFlipped] = useState(false);
  const [wordRatings, setWordRatings] = useState({}); // { wordId: 'mastered' | 'remembered' | 'familiar' | 'weak' }

  // State for Step 2: Canvas Tracing
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [traceCompleted, setTraceCompleted] = useState(false);

  // State for Step 3: Quiz options
  const [quizSelected, setQuizSelected] = useState(null);
  const [quizAnswered, setQuizAnswered] = useState(false);

  // State for Step 4: AI Speech Coach (Universal DSP + Whisper + 5-Axis Rubric)
  const [isRecording, setIsRecording] = useState(false);
  const [isScoringSpeech, setIsScoringSpeech] = useState(false);
  const [speechSpectrum, setSpeechSpectrum] = useState(() => new Array(12).fill(0));
  const [speechErrorMsg, setSpeechErrorMsg] = useState('');
  const [speechReport, setSpeechReport] = useState(null);
  const [speechResult, setSpeechResult] = useState('');
  const [speechScore, setSpeechScore] = useState(null); // 'excellent' | 'good' | 'retry'
  const speechSessionRef = useRef(null);

  // State for Step 5: Spelling (tracks tile objects { id, ch } so each letter is used once!)
  const [spellingInput, setSpellingInput] = useState([]);
  const [spellingTiles, setSpellingTiles] = useState([]);

  // State for Step 6: Sentence Builder (tracks tile objects { id, text } + full validation feedback!)
  const [sentenceInput, setSentenceInput] = useState([]);
  const [sentenceTiles, setSentenceTiles] = useState([]);
  const [sentenceTargetWords, setSentenceTargetWords] = useState([]);
  const [sentenceFeedback, setSentenceFeedback] = useState(null); // null | 'correct' | 'wrong'

  // State for Step 7: Mini Conversation (POS-aware & contextual!)
  const [chatHistory, setChatHistory] = useState([]);
  const [chatReplied, setChatReplied] = useState(false);

  // State for Step 9: Balloon Mini-Game
  const [balloonPicked, setBalloonPicked] = useState(null);

  // State for Step 8: Story Karaoke
  const [karaokeActiveIndex, setKaraokeActiveIndex] = useState(-1);
  const [isPlayingKaraoke, setIsPlayingKaraoke] = useState(false);

  // State for Hints (3-tier hint system)
  const [hintTier, setHintTier] = useState(0); // 0 = none, 1 = replay audio, 2 = eliminate 2 options, 3 = highlight answer
  const [eliminatedOptions, setEliminatedOptions] = useState([]);

  // Guaranteed 4 distinct shuffled options that ALWAYS include currentWord!
  const quizOptions = useMemo(() => {
    if (!currentWord) return [];
    const pool = [...lessonWords, ...DEFAULT_LESSON_WORDS];
    const distractors = [];
    const seen = new Set([String(currentWord.word || '').toLowerCase()]);
    for (const cand of pool) {
      const k = String(cand?.word || '').toLowerCase();
      if (!k || seen.has(k)) continue;
      seen.add(k);
      distractors.push(cand);
      if (distractors.length >= 3) break;
    }
    return deterministicShuffle([currentWord, ...distractors], (currentStepIndex + 1) * 97 + String(currentWord.word || '').length);
  }, [currentWord, lessonWords, currentStepIndex]);

  const balloonOptions = useMemo(() => {
    if (!currentWord) return [];
    const pool = [...lessonWords, ...DEFAULT_LESSON_WORDS];
    const distractors = [];
    const seen = new Set([String(currentWord.word || '').toLowerCase()]);
    for (const cand of pool) {
      const k = String(cand?.word || '').toLowerCase();
      if (!k || seen.has(k)) continue;
      seen.add(k);
      distractors.push(cand);
      if (distractors.length >= 2) break;
    }
    return deterministicShuffle([currentWord, ...distractors], (currentStepIndex + 3) * 131 + String(currentWord.word || '').length);
  }, [currentWord, lessonWords, currentStepIndex]);

  const activeDialogue = useMemo(() => buildLessonDialogue(currentWord), [currentWord]);
  const dialogueChoices = useMemo(() => {
    if (!currentWord) return [];
    const pool = [...lessonWords, ...DEFAULT_LESSON_WORDS];
    const distractors = [];
    const seen = new Set([String(currentWord.word || '').toLowerCase()]);
    for (const cand of pool) {
      const k = String(cand?.word || '').toLowerCase();
      if (!k || seen.has(k)) continue;
      seen.add(k);
      const d = buildLessonDialogue(cand);
      distractors.push({ id: `dlg_${k}`, text: d.correctReply, vi: d.correctReplyVi, isCorrect: false, word: cand.word });
      if (distractors.length >= 2) break;
    }
    return deterministicShuffle(
      [
        { id: `dlg_ok_${currentWord.word}`, text: activeDialogue.correctReply, vi: activeDialogue.correctReplyVi, isCorrect: true, word: currentWord.word },
        ...distractors
      ],
      (currentStepIndex + 5) * 89 + String(currentWord.word || '').length
    );
  }, [currentWord, lessonWords, activeDialogue, currentStepIndex]);
  const activeStory = useMemo(() => buildContextualMicroStory(currentWord), [currentWord]);

  // Initialize Spelling, Sentence, Conversation & Balloon state on word/step change
  useEffect(() => {
    if (currentWord) {
      const cleanLetters = Array.from(String(currentWord.word || '').toUpperCase()).filter((c) => /[A-Z0-9-]/.test(c));
      const rawLetterObjs = cleanLetters.map((ch, i) => ({ id: `sp_${i}_${ch}`, ch }));
      let shuffledLetters = deterministicShuffle(rawLetterObjs, currentStepIndex * 43 + cleanLetters.length * 17);
      if (shuffledLetters.length >= 2 && shuffledLetters.every((o, i) => o.ch === cleanLetters[i])) {
        [shuffledLetters[0], shuffledLetters[1]] = [shuffledLetters[1], shuffledLetters[0]];
      }
      setSpellingTiles(shuffledLetters);
      setSpellingInput([]);

      // Sentence tiles: preserve apostrophes (don't, children's), strip outer punctuation cleanly
      const targetSentence = String(currentWord.example || `This is ${currentWord.word.toLowerCase()}.`).trim();
      const words = targetSentence
        .replace(/[.,/#!$%^&*;:{}=_`~()?"“”]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .split(' ')
        .filter(Boolean);
      const wordObjs = words.map((text, i) => ({ id: `sw_${i}`, text }));
      let shuffledWords = deterministicShuffle(wordObjs, currentStepIndex * 71 + words.length * 29);
      if (shuffledWords.length >= 2 && shuffledWords.every((o, i) => o.text === words[i])) {
        [shuffledWords[0], shuffledWords[1]] = [shuffledWords[1], shuffledWords[0]];
      }
      setSentenceTargetWords(words);
      setSentenceTiles(shuffledWords);
      setSentenceInput([]);
      setSentenceFeedback(null);

      // Reset POS-accurate mini dialogue
      const dlg = buildLessonDialogue(currentWord);
      setChatHistory([{ sender: 'ai', text: dlg.aiPrompt, vi: dlg.aiPromptVi }]);
      setChatReplied(false);
      setBalloonPicked(null);

      setQuizSelected(null);
      setQuizAnswered(false);
      setHintTier(0);
      setEliminatedOptions([]);
      setIsFlipped(false);
      try { speechSessionRef.current?.cancel(); } catch {}
      speechSessionRef.current = null;
      setIsRecording(false);
      setIsScoringSpeech(false);
      setSpeechSpectrum(new Array(12).fill(0));
      setSpeechErrorMsg('');
      setSpeechReport(null);
      setSpeechResult('');
      setSpeechScore(null);
      setIsAutoAdvancing(false);
      setKaraokeActiveIndex(-1);
    }
  }, [currentStepIndex, currentWord?.id, currentWord?.word]);

  // Full-System Autopilot: smooth auto-advance right after answering/speaking/matching!
  const isStepCompleted =
    (currentStepIndex === 3 && quizAnswered && quizSelected === currentWord?.word) ||
    (currentStepIndex === 4 && speechScore === 'excellent') ||
    (currentStepIndex === 6 && sentenceFeedback === 'correct') ||
    (currentStepIndex === 7 && chatReplied) ||
    (currentStepIndex === 9 && balloonPicked === currentWord?.word);

  const clearStepAdvanceTimer = () => {
    if (stepAdvanceTimerRef.current) {
      if (typeof stepAdvanceTimerRef.current === 'function') stepAdvanceTimerRef.current();
      else clearTimeout(stepAdvanceTimerRef.current);
      stepAdvanceTimerRef.current = null;
    }
  };

  useEffect(() => {
    if (!isOpen || !topicObj || !isStepCompleted || currentStepIndex >= 10) return undefined;
    if (!isAutopilotFeatureActive('autoAdvance')) return undefined;
    setIsAutoAdvancing(true);
    clearStepAdvanceTimer();
    stepAdvanceTimerRef.current = scheduleAfterSpeech(
      () => {
        stepAdvanceTimerRef.current = null;
        setIsAutoAdvancing(false);
        setCurrentStepIndex((prev) => (prev < 10 ? prev + 1 : prev));
        setEarnedXp((prev) => prev + 5);
        setEarnedStars((prev) => prev + 1);
      },
      { minDelayMs: autopilotCfg.lessonAdvanceMs || 1450, settleMs: 380 }
    );
    return () => clearStepAdvanceTimer();
  }, [isOpen, topicObj, isStepCompleted, currentStepIndex, autopilotCfg.lessonAdvanceMs]);

  if (!isOpen || !topicObj) return null;

  // Canvas drawing handlers for Phonics tracing
  const startDrawing = (e) => {
    setIsDrawing(true);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX || e.touches?.[0]?.clientX) - rect.left;
    const y = (e.clientY || e.touches?.[0]?.clientY) - rect.top;
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const draw = (e) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX || e.touches?.[0]?.clientX) - rect.left;
    const y = (e.clientY || e.touches?.[0]?.clientY) - rect.top;
    ctx.lineTo(x, y);
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
    setTraceCompleted(true);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setTraceCompleted(false);
  };

  // AI Speech Recognition trigger (Real Universal DSP + Whisper + 5-Axis Rubric — ZERO fake simulation!)
  const handleSpeechRecord = async () => {
    if (isRecording && speechSessionRef.current) {
      speechSessionRef.current.stop();
      return;
    }
    if (isScoringSpeech) return;

    setSpeechErrorMsg('');
    setSpeechReport(null);
    setSpeechResult('');
    setSpeechScore(null);

    const session = await startUniversalSpeechCapture({
      lang: 'en-US',
      expectedText: currentWord.word,
      autoStopOnSilence: true,
      silenceStopMs: 1500,
      maxDurationMs: 10000,
      moduleId: 'lesson_runner_step5',
      onSpectrum: (bars) => setSpeechSpectrum(bars),
      onInterim: (txt) => setSpeechResult(txt),
      onPhase: (ph) => {
        if (ph === 'listening') {
          setIsRecording(true);
          setIsScoringSpeech(false);
        } else if (ph === 'scoring') {
          setIsRecording(false);
          setIsScoringSpeech(true);
        } else {
          setIsRecording(false);
          setIsScoringSpeech(false);
        }
      },
      onError: (errMsg) => {
        speechSessionRef.current = null;
        setIsRecording(false);
        setIsScoringSpeech(false);
        setSpeechSpectrum(new Array(12).fill(0));
        setSpeechErrorMsg(errMsg);
      },
      onFinish: (res) => {
        speechSessionRef.current = null;
        setIsRecording(false);
        setIsScoringSpeech(false);
        setSpeechSpectrum(new Array(12).fill(0));

        if (!res || res.noSpeechDetected || !res.transcript) {
          setSpeechErrorMsg(res?.tipVi || 'Chưa thu được giọng nói rõ ràng. Bé hãy đưa miệng gần Micro và đọc to lại nhé!');
          setSpeechScore('retry');
          return;
        }

        const spoken = String(res.transcript || '').trim();
        setSpeechResult(spoken);
        setSpeechReport(res);
        const numericScore = Number(res.score) || 0;
        if (numericScore >= 70 || spoken.toLowerCase().includes(currentWord.word.toLowerCase())) {
          setSpeechScore('excellent');
          setEarnedXp((prev) => prev + 3);
          playAudio('Awesome pronunciation!');
        } else {
          setSpeechScore('retry');
        }
      }
    });

    if (session) {
      speechSessionRef.current = session;
    }
  };

  // 3-Tier Hint Trigger
  const handleUseHint = () => {
    if (hintTier === 0) {
      setHintTier(1);
      playAudio(currentWord.word, true);
      addToast?.('💡 Gợi ý 1: Đã phát lại âm thanh chậm!', 'info');
    } else if (hintTier === 1) {
      setHintTier(2);
      // Eliminate 2 wrong options for quiz
      const wrongs = lessonWords.filter((w) => w.word !== currentWord.word).slice(0, 2).map((w) => w.word);
      setEliminatedOptions(wrongs);
      addToast?.('💡 Gợi ý 2: Đã loại bỏ 2 phương án sai!', 'info');
    } else {
      setHintTier(3);
      addToast?.(`💡 Gợi ý 3: Đáp án đúng là "${currentWord.word}"!`, 'info');
    }
  };

  // Next step transition
  const handleNextStep = () => {
    clearStepAdvanceTimer();
    setIsAutoAdvancing(false);
    if (currentStepIndex < 10) {
      setCurrentStepIndex((prev) => prev + 1);
      setEarnedXp((prev) => prev + 5);
      setEarnedStars((prev) => prev + 1);
    } else {
      // Finished all 11 steps!
      onCompleteLesson?.({
        topicId: topicObj.id,
        xp: earnedXp + 20,
        stars: earnedStars + 3,
        ratings: wordRatings
      });
    }
  };

  const stepsList = [
    { title: '1. Khám Phá Từ Mới', icon: '🌟' },
    { title: '2. Thẻ Flashcard 2 Mặt', icon: '🃏' },
    { title: '3. Luyện Phonics & Tô Chữ', icon: '✍️' },
    { title: '4. Nghe & Nhận Diện Hình', icon: '🎧' },
    { title: '5. Chấm Âm AI Speech', icon: '🎤' },
    { title: '6. Ghép Chữ Thành Từ', icon: '🧩' },
    { title: '7. Ghép Câu Ngữ Cảnh', icon: '📝' },
    { title: '8. Hội Thoại Mini Role-Play', icon: '💬' },
    { title: '9. Đọc Truyện Karaoke', icon: '📖' },
    { title: '10. Thử Thách Mini Game', icon: '🎮' },
    { title: '11. Tổng Kết Thành Quả', icon: '🏆' }
  ];

  return createPortal(
    <div
      className="quiz-fit-backdrop fixed inset-0 z-[999999] bg-slate-950/95 backdrop-blur-md animate-fadeIn cursor-pointer"
      onClick={() => {
        if (isChildLocked) {
          // When child locked, prevent closing on backdrop clicks (no annoying popup loops on mobile)
          return;
        }
        onClose();
      }}
    >
      <div
        data-lesson-modal-card="true"
        className="quiz-fit-modal-frame uni-ornate-frame relative w-full max-w-4xl my-auto rounded-3xl border-2 border-pink-500/50 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 p-2.5 sm:p-5 space-y-3 text-white shadow-2xl custom-scrollbar cursor-default"
        onClick={(e) => e.stopPropagation()}
      >

        {/* ========================================================================= */}
        {/* FULLSCREEN LESSON HEADER */}
        {/* ========================================================================= */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                if (isChildLocked) {
                  requestUnlock(onClose, 'Bé muốn thoát bài học');
                  return;
                }
                onClose();
              }}
              className="p-2 rounded-2xl bg-rose-950 border border-rose-500/50 text-rose-300 hover:bg-rose-900 transition cursor-pointer"
              title={isChildLocked ? "Bài học đang bị khóa trẻ em - Nhập mật mã để thoát" : "Thoát bài học"}
            >
              {isChildLocked ? <Lock className="h-5 w-5 text-amber-400 animate-pulse" /> : <X className="h-5 w-5" />}
            </button>

            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black text-amber-400 uppercase tracking-widest">{levelId} • {topicObj.name || topicObj.title}</span>
                <span className="rounded-full bg-amber-500/20 border border-amber-400 px-2 py-0.5 text-[10px] font-mono-code text-amber-300">
                  {stepsList[currentStepIndex]?.title}
                </span>
                {isChildLocked && (
                  <span className="px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 text-[10px] font-black uppercase tracking-wider flex items-center gap-1 shadow-sm animate-pulse">
                    <Lock className="h-2.5 w-2.5" /> ĐÃ KHÓA
                  </span>
                )}
              </div>
              <h2 className="text-lg sm:text-xl font-black font-heading tracking-tight text-white flex items-center gap-2">
                <span>{stepsList[currentStepIndex]?.icon}</span>
                <span>{topicObj.name} • Mốc {currentStepIndex + 1}/11</span>
              </h2>
            </div>
          </div>

          {/* Right Header Stats: Lives, Stars, XP & Lock & Fetch button */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* Quick Parental Lock Toggle */}
            <button
              type="button"
              onClick={() => {
                if (isChildLocked) {
                  requestUnlock(null, 'Phụ huynh mở khóa bài học');
                } else {
                  activateLock({
                    type: 'lesson',
                    title: `${levelId} • ${topicObj.name || topicObj.title}`,
                    level: levelId,
                    id: topicObj.id
                  });
                }
              }}
              className={`px-2.5 py-1.5 rounded-2xl text-xs font-black transition flex items-center gap-1 cursor-pointer shadow-md ${
                isChildLocked
                  ? 'bg-amber-500 text-slate-950 border border-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.6)] animate-pulse'
                  : 'bg-slate-950 border border-amber-500/40 text-amber-300 hover:bg-amber-950 hover:text-white'
              }`}
              title={isChildLocked ? "Bài học đang bị khóa trẻ em - Bấm để Phụ huynh mở khóa" : "Khóa bài học này - Bé chỉ học bài này và không thể thoát ra"}
            >
              {isChildLocked ? <Lock className="h-3.5 w-3.5" /> : <ShieldCheck className="h-3.5 w-3.5 text-amber-400" />}
              <span>{isChildLocked ? 'ĐÃ KHÓA BÀI' : 'Khóa Bài Này'}</span>
            </button>

            {/* Lives */}
            <div className="flex items-center gap-1 bg-slate-950 border border-slate-800 px-3 py-1.5 rounded-2xl text-xs font-black text-rose-400">
              <Heart className="h-4 w-4 fill-rose-500 text-rose-500 animate-pulse" />
              <span>{lives} mạng</span>
            </div>

            {/* Stars */}
            <div className="flex items-center gap-1 bg-amber-950 border border-amber-500/40 px-3 py-1.5 rounded-2xl text-xs font-black text-yellow-300">
              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
              <span>+{earnedStars} ⭐</span>
            </div>

            {/* XP */}
            <div className="flex items-center gap-1 bg-indigo-950 border border-indigo-500/40 px-3 py-1.5 rounded-2xl text-xs font-black text-indigo-300">
              <Trophy className="h-4 w-4 text-indigo-400" />
              <span>+{earnedXp} XP</span>
            </div>

            {/* Online Content Fetch Button */}
            <button
              onClick={handleFetchOnlineVocab}
              disabled={isFetchingOnline}
              className="flex items-center gap-1.5 bg-gradient-to-r from-cyan-600 to-blue-600 text-white px-3 py-1.5 rounded-2xl text-xs font-black hover:scale-105 transition cursor-pointer shadow-md disabled:opacity-50"
              title="Tự động tìm kiếm bài tập & từ vựng mới từ Internet"
            >
              <Sparkles className="h-4 w-4 text-yellow-300 animate-spin" />
              <span>{isFetchingOnline ? 'Đang Tải...' : '🌐 Tìm Từ Mới Online'}</span>
            </button>

            {/* 3-Tier Hint Button */}
            <button
              onClick={handleUseHint}
              className="flex items-center gap-1.5 bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 px-3 py-1.5 rounded-2xl text-xs font-black hover:scale-105 transition cursor-pointer shadow-md"
              title="Bấm để nhận gợi ý bài học"
            >
              <Wand2 className="h-4 w-4 text-slate-950" />
              <span>Gợi ý {hintTier > 0 ? `(${hintTier}/3)` : ''}</span>
            </button>
          </div>
        </div>

        {/* PROGRESS BAR ACROSS 11 STEPS */}
        <div className="w-full bg-slate-950 rounded-full border border-slate-800 h-3 overflow-hidden p-0.5">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400 rounded-full transition-all duration-500 shadow-[0_0_10px_rgba(52,211,153,0.8)]"
            style={{ width: `${((currentStepIndex + 1) / 11) * 100}%` }}
          ></div>
        </div>

        {/* ========================================================================= */}
        {/* DYNAMIC ACTIVITY BODY (11 STEPS) */}
        {/* ========================================================================= */}
        <div className="my-auto py-4">

          {/* STEP 0: WARMUP & DISCOVER */}
          {currentStepIndex === 0 && (
            <div className="text-center space-y-6 animate-fadeIn">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/20 border border-amber-400 text-xs font-black text-amber-300">
                <Sparkles className="h-4 w-4 text-amber-400" />
                <span>Bước 1: Khám Phá Từ Vựng Mới Nào Bé Ơi!</span>
              </div>

              <div className="relative max-w-sm mx-auto p-6 rounded-3xl border-2 border-cyan-400/50 bg-slate-900 shadow-2xl space-y-4">
                <div className="flex justify-center">
                  <VocabSmartIcon item={currentWord} className="w-28 h-28 sm:w-32 sm:h-32 text-8xl drop-shadow-2xl" />
                </div>
                <div className="flex items-center justify-center gap-2">
                  <h3 className="text-3xl font-black font-heading text-white tracking-tight">{currentWord.word}</h3>
                  <CopyVocabButton item={currentWord} addToast={addToast} />
                </div>
                <p className="text-sm font-mono-code text-cyan-300 font-bold">{currentWord.ipa}</p>
                <p className="text-lg font-black text-amber-300">"{currentWord.meaning}"</p>
                <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-slate-300 italic">
                  "{currentWord.example}"
                </div>

                <FunnyExampleCard
                  item={currentWord}
                  info={getSuperDetailedVocabInfo(currentWord)}
                  addToast={addToast}
                  className="max-w-md mx-auto"
                />

                {/* Interactive Audio Speed Adjustment Bar */}
                <div className="space-y-3 pt-2">
                  <div className="flex items-center justify-center gap-1.5 bg-slate-950 p-2 rounded-2xl border border-slate-800 flex-wrap">
                    <span className="text-xs font-black text-amber-300 mr-1">⚡ Tốc độ đọc:</span>
                    {[
                      { rate: 0.5, label: '0.5x 🐢' },
                      { rate: 0.75, label: '0.75x 🐢' },
                      { rate: 1.0, label: '1.0x ⚡' },
                      { rate: 1.25, label: '1.25x 🚀' },
                      { rate: 1.5, label: '1.5x 🏎️' }
                    ].map((sp) => (
                      <button
                        key={sp.rate}
                        onClick={() => {
                          setAudioSpeed(sp.rate);
                          playAudio(currentWord.word, false, sp.rate);
                        }}
                        className={`px-3 py-1 rounded-xl text-xs font-black transition cursor-pointer ${
                          audioSpeed === sp.rate
                            ? 'bg-amber-400 text-slate-950 shadow scale-105 border border-amber-200'
                            : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                        }`}
                      >
                        {sp.label}
                      </button>
                    ))}
                  </div>

                  {/* Ultra-Detailed Dual Audio Control Bar */}
                  <SuperDetailedAudioBar
                    word={currentWord.word}
                    ipa={currentWord.ipa}
                    vietnamesePhonetic={currentWord.vietnamesePhonetic}
                    showSyllables={true}
                    showStudioDrawer={true}
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 1: 2-SIDED FLASHCARD */}
          {currentStepIndex === 1 && (
            <div className="text-center space-y-5 animate-fadeIn">
              <div className="text-xs font-black text-pink-300 uppercase tracking-widest">
                Bước 2: Lật Mặt Thẻ Flashcard & Đánh Giá Mức Độ Ghi Nhớ (7 Trạng Thái)
              </div>

              <div
                onClick={() => {
                  setIsFlipped(!isFlipped);
                  speakBilingualWord(currentWord);
                }}
                className={`max-w-md mx-auto min-h-[280px] rounded-3xl border-2 p-6 cursor-pointer transition-all duration-500 transform backdrop-blur-xl flex flex-col justify-between shadow-2xl ${
                  isFlipped
                    ? 'border-amber-400 bg-gradient-to-br from-slate-900 via-amber-950/40 to-slate-900'
                    : 'border-cyan-400 bg-gradient-to-br from-slate-900 via-cyan-950/40 to-slate-900'
                }`}
              >
                {!isFlipped ? (
                  <div className="my-auto space-y-4">
                    <div className="flex justify-center">
                      <VocabSmartIcon item={currentWord} className="w-28 h-28 sm:w-32 sm:h-32 text-8xl" />
                    </div>
                    <div className="text-xs font-bold text-slate-400">Bấm vào thẻ để xem đáp án tiếng Việt!</div>
                    <button
                      onClick={(e) => { e.stopPropagation(); playAudio(currentWord.word); }}
                      className="px-4 py-2 rounded-xl bg-cyan-500/20 text-cyan-300 border border-cyan-400 text-xs font-black mx-auto flex items-center gap-1.5"
                    >
                      <Volume2 className="h-4 w-4" /> Phát âm từ
                    </button>
                  </div>
                ) : (
                  <div className="my-auto max-h-[290px] overflow-y-auto custom-scrollbar px-1 space-y-3">
                    <div className="text-4xl font-black font-heading text-yellow-300">{currentWord.word.toUpperCase()}</div>
                    <div className="text-sm font-mono-code text-cyan-300">{currentWord.ipa}</div>
                    <div className="text-xl font-extrabold text-white">"{currentWord.meaning}"</div>
                    <p className="text-xs text-slate-300 italic font-medium">"{currentWord.example}"</p>
                    <FunnyExampleCard
                      item={currentWord}
                      info={getSuperDetailedVocabInfo(currentWord)}
                      compact
                      addToast={addToast}
                      className="max-w-md mx-auto"
                    />
                    <div className="pt-1 flex justify-center" onClick={(e) => e.stopPropagation()}>
                      <CopyVocabButton item={currentWord} mode="full" label="Sao chép thẻ" addToast={addToast} />
                    </div>
                  </div>
                )}
              </div>

              {/* 4 Self-Rating Mastery Buttons */}
              <div className="max-w-md mx-auto grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
                <button
                  onClick={() => setWordRatings({ ...wordRatings, [currentWord.id]: 'weak' })}
                  className="p-2 rounded-2xl bg-rose-950 border border-rose-500/50 text-rose-300 text-xs font-black hover:bg-rose-900 flex flex-col items-center gap-1"
                >
                  <Frown className="h-4 w-4 text-rose-400" />
                  <span>😟 Chưa nhớ</span>
                </button>

                <button
                  onClick={() => setWordRatings({ ...wordRatings, [currentWord.id]: 'familiar' })}
                  className="p-2 rounded-2xl bg-amber-950 border border-amber-500/50 text-amber-300 text-xs font-black hover:bg-amber-900 flex flex-col items-center gap-1"
                >
                  <Meh className="h-4 w-4 text-amber-400" />
                  <span>🙂 Hơi nhớ</span>
                </button>

                <button
                  onClick={() => setWordRatings({ ...wordRatings, [currentWord.id]: 'remembered' })}
                  className="p-2 rounded-2xl bg-emerald-950 border border-emerald-500/50 text-emerald-300 text-xs font-black hover:bg-emerald-900 flex flex-col items-center gap-1"
                >
                  <Smile className="h-4 w-4 text-emerald-400" />
                  <span>😄 Nhớ rồi</span>
                </button>

                <button
                  onClick={() => setWordRatings({ ...wordRatings, [currentWord.id]: 'mastered' })}
                  className="p-2 rounded-2xl bg-purple-950 border border-purple-500/50 text-purple-300 text-xs font-black hover:bg-purple-900 flex flex-col items-center gap-1"
                >
                  <Award className="h-4 w-4 text-purple-400" />
                  <span>👑 Rất dễ</span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: PHONICS & LETTER TRACING */}
          {currentStepIndex === 2 && (
            <div className="text-center space-y-4 animate-fadeIn">
              <div className="text-xs font-black text-amber-300 uppercase tracking-widest">
                Bước 3: Luyện Phonics & Tô Chữ Cái Đầu "{currentWord.word.charAt(0).toUpperCase()}"
              </div>

              <div className="max-w-md mx-auto p-4 rounded-3xl border border-slate-800 bg-slate-950 space-y-3">
                <div className="text-xs text-slate-300">
                  Dùng ngón tay hoặc chuột vẽ tô theo chữ cái <strong className="text-yellow-300 text-lg font-black">{currentWord.word.charAt(0).toUpperCase()}</strong> nhé!
                </div>

                <div className="relative w-64 h-64 mx-auto border-2 border-dashed border-amber-400/60 rounded-2xl bg-slate-900 flex items-center justify-center overflow-hidden">
                  <span className="absolute text-9xl font-black text-slate-700 select-none pointer-events-none font-heading">
                    {currentWord.word.charAt(0).toUpperCase()}
                  </span>

                  <canvas
                    ref={canvasRef}
                    width={256}
                    height={256}
                    onMouseDown={startDrawing}
                    onMouseMove={draw}
                    onMouseUp={stopDrawing}
                    onTouchStart={startDrawing}
                    onTouchMove={draw}
                    onTouchEnd={stopDrawing}
                    className="relative z-10 cursor-crosshair touch-none"
                  />
                </div>

                <div className="flex justify-center gap-2">
                  <button
                    onClick={clearCanvas}
                    className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold hover:bg-slate-700"
                  >
                    🔄 Vẽ lại
                  </button>

                  <button
                    onClick={() => playAudio(`Letter ${currentWord.word.charAt(0)}, sound ${currentWord.word.charAt(0).toLowerCase()}, for ${currentWord.word}`)}
                    className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-black flex items-center gap-1"
                  >
                    <Volume2 className="h-4 w-4" /> Nghe âm Phonics
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: LISTENING & IMAGE RECOGNITION QUIZ */}
          {currentStepIndex === 3 && (
            <div className="text-center space-y-5 animate-fadeIn">
              <div className="text-xs font-black text-cyan-300 uppercase tracking-widest">
                Bước 4: Nghe Phát Âm &amp; Chọn Đúng Nghĩa / Hình Ảnh Tương Ứng
              </div>

              <div className="flex flex-col items-center gap-2">
                <button
                  type="button"
                  onClick={() => playAudio(currentWord.word)}
                  className="px-6 py-3 rounded-2xl bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-black text-sm shadow-xl flex items-center gap-2 hover:scale-105 transition cursor-pointer"
                >
                  <Volume2 className="h-5 w-5 text-yellow-300" />
                  <span>Nghe Từ Vựng (Bấm Nghe Lại)</span>
                </button>
                <div className="text-xs text-slate-300 font-semibold">
                  Nghe thật kỹ phát âm rồi chọn đáp án khớp đúng nghĩa (từ gốc sẽ hiện sau khi trả lời!)
                </div>
              </div>

              <div className="max-w-md mx-auto grid grid-cols-2 gap-4">
                {quizOptions.map((wOption) => {
                  const isEliminated = eliminatedOptions.includes(wOption.word);
                  if (isEliminated) return null;
                  const isCorrectOpt = wOption.word === currentWord.word;

                  return (
                    <button
                      type="button"
                      key={wOption.id || wOption.word}
                      disabled={isAutoAdvancing}
                      onClick={() => {
                        if (isAutoAdvancing) return;
                        setQuizSelected(wOption.word);
                        setQuizAnswered(true);
                        if (isCorrectOpt) {
                          setIsAutoAdvancing(true);
                          playAudio('Correct! Excellent!');
                          setEarnedXp((prev) => prev + 5);
                          setEarnedStars((prev) => prev + 1);
                          addToast?.(`🎉 Chính xác: "${currentWord.word}" = ${currentWord.meaning}!`, 'success');
                          clearStepAdvanceTimer();
                          stepAdvanceTimerRef.current = scheduleAfterSpeech(
                            () => {
                              stepAdvanceTimerRef.current = null;
                              handleNextStep();
                            },
                            { minDelayMs: 950, settleMs: 380 }
                          );
                        } else {
                          playAudio('Oops, listen carefully and try again!');
                          setLives((l) => Math.max(1, l - 1));
                          addToast?.('❌ Chưa đúng! Bấm loa nghe lại và chọn đáp án khác nhé!', 'warning');
                        }
                      }}
                      className={`p-4 rounded-3xl border-2 text-center transition-all duration-300 space-y-2 cursor-pointer shadow-lg ${
                        quizAnswered && isCorrectOpt
                          ? 'border-emerald-400 bg-emerald-950/80 ring-4 ring-emerald-500/50 scale-105'
                          : quizSelected === wOption.word && !isCorrectOpt
                            ? 'border-rose-500 bg-rose-950/80'
                            : 'border-slate-800 bg-slate-900 hover:border-cyan-400 hover:bg-slate-800'
                      }`}
                    >
                      <VocabSmartIcon item={wOption} className="w-16 h-16 mx-auto text-6xl" animate={false} />
                      <div className="text-sm text-amber-200 font-black leading-snug">"{wOption.meaning}"</div>
                      {quizAnswered && (
                        <div className="font-extrabold text-xs text-cyan-300">
                          {wOption.word} {wOption.ipa || ''}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 4: AI SPEECH COACH */}
          {currentStepIndex === 4 && (
            <div className="text-center space-y-6 animate-fadeIn">
              <div className="text-xs font-black text-purple-300 uppercase tracking-widest">
                Bước 5: Luyện Nói Phát Âm Chuẩn Cùng Chấm Điểm AI
              </div>

              <div className="max-w-md mx-auto p-6 rounded-3xl border-2 border-purple-500/40 bg-slate-900 space-y-4 shadow-2xl">
                <div className="flex justify-center">
                  <VocabSmartIcon item={currentWord} className="w-24 h-24 text-7xl" />
                </div>
                <h3 className="text-3xl font-black font-heading text-white">{currentWord.word}</h3>
                <p className="text-xs font-mono-code text-purple-300">{currentWord.ipa}</p>

                <div className="pt-2 flex flex-col items-center gap-2.5">
                  <button
                    type="button"
                    disabled={isScoringSpeech}
                    onClick={handleSpeechRecord}
                    className={`px-6 sm:px-8 py-3.5 rounded-3xl font-black text-sm transition-all duration-200 flex items-center gap-2.5 shadow-xl cursor-pointer ${
                      isRecording
                        ? 'bg-rose-600 text-white border-2 border-rose-300'
                        : isScoringSpeech
                        ? 'bg-amber-500/25 border border-amber-300 text-amber-200'
                        : 'bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:scale-105'
                    }`}
                  >
                    <Mic className="h-5 w-5" />
                    <span>
                      {isScoringSpeech
                        ? '🎧 AI đang chấm điểm…'
                        : isRecording
                        ? '⏹️ Đang Thu Âm (Bấm Dừng & Chấm)'
                        : '🎤 Bấm Nói & Chấm Điểm'}
                    </span>
                  </button>

                  {isRecording && (
                    <div className="flex items-end justify-center gap-1 h-6">
                      {speechSpectrum.map((v, i) => (
                        <span
                          key={i}
                          className="w-1.5 rounded-full bg-gradient-to-t from-rose-500 via-amber-300 to-cyan-300 transition-[height] duration-75"
                          style={{ height: `${Math.max(18, Math.min(100, v))}%` }}
                        />
                      ))}
                    </div>
                  )}
                </div>

                {speechErrorMsg && (
                  <div className="p-2.5 rounded-xl bg-amber-950/70 border border-amber-400/50 text-amber-100 text-xs text-left">
                    ⚠️ {speechErrorMsg}
                  </div>
                )}

                {speechReport && (
                  <div className="text-left">
                    <SpeechPronunciationReportCard
                      result={speechReport}
                      compact
                      onPlaySample={() => playAudio(currentWord.word)}
                      onRetry={handleSpeechRecord}
                      onInspectUnit={(u) => u?.char && playAudio(u.char, true)}
                    />
                  </div>
                )}

                {!speechReport && speechResult && (
                  <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
                    <div className="text-xs text-slate-400">Giọng nói nhận diện được:</div>
                    <div className="text-base font-extrabold text-cyan-300 font-mono-code">&ldquo;{speechResult}&rdquo;</div>
                  </div>
                )}

                {speechScore === 'excellent' && (
                  <div className="p-3 rounded-2xl bg-emerald-950 border border-emerald-500/50 text-emerald-300 text-xs sm:text-sm font-black flex items-center justify-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
                    <span>🌟 Tuyệt Vời! Bé Phát Âm Rất Chuẩn! (+3 XP)</span>
                  </div>
                )}

                {speechScore === 'retry' && !speechErrorMsg && (
                  <div className="p-3 rounded-2xl bg-amber-950 border border-amber-500/50 text-amber-300 text-xs sm:text-sm font-black flex items-center justify-center gap-2">
                    <RotateCw className="h-5 w-5 text-amber-400 shrink-0" />
                    <span>👍 Gần Đúng Rồi! Bé Nghe Lại Mẫu Và Bấm Nói Lại Nhé!</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 5: SPELLING (Index-tracked tiles, multi-word safe!) */}
          {currentStepIndex === 5 && (() => {
            const expectedLetters = Array.from(String(currentWord.word || '').toUpperCase()).filter((c) => /[A-Z0-9-]/.test(c));
            const usedIds = new Set(spellingInput.map((o) => o.id));
            return (
            <div className="text-center space-y-5 animate-fadeIn">
              <div className="text-xs font-black text-teal-300 uppercase tracking-widest">
                Bước 6: Ghép Chữ Cái Đánh Vần Đúng Từ Vựng
              </div>

              <div className="max-w-md mx-auto p-6 rounded-3xl border border-slate-800 bg-slate-900 space-y-5 shadow-2xl">
                <div className="flex justify-center">
                  <VocabSmartIcon item={currentWord} className="w-20 h-20 text-6xl" />
                </div>
                <div className="space-y-1">
                  <div className="text-base font-extrabold text-amber-300">"{currentWord.meaning}"</div>
                  {currentWord.ipa && <div className="text-xs font-mono-code text-cyan-300">{currentWord.ipa}</div>}
                </div>

                {/* Target Letter Slot Boxes */}
                <div className="flex justify-center gap-1.5 flex-wrap">
                  {expectedLetters.map((_, slotIdx) => {
                    const placed = spellingInput[slotIdx];
                    return (
                      <button
                        type="button"
                        key={slotIdx}
                        disabled={!placed || isAutoAdvancing}
                        onClick={() => setSpellingInput((prev) => prev.filter((_, i) => i !== slotIdx))}
                        className="w-11 h-12 rounded-2xl border-2 border-dashed border-teal-400 bg-slate-950 flex items-center justify-center text-xl font-black font-mono-code text-cyan-300 shadow-inner cursor-pointer disabled:cursor-default"
                      >
                        {placed?.ch || '_'}
                      </button>
                    );
                  })}
                </div>

                {/* Available Scrambled Letter Tiles */}
                <div className="flex justify-center gap-2 flex-wrap pt-2">
                  {spellingTiles.map((tileObj) => {
                    const isUsed = usedIds.has(tileObj.id);
                    return (
                      <button
                        type="button"
                        key={tileObj.id}
                        disabled={isAutoAdvancing || isUsed}
                        onClick={() => {
                          if (isAutoAdvancing || isUsed) return;
                          if (spellingInput.length < expectedLetters.length) {
                            const next = [...spellingInput, tileObj];
                            setSpellingInput(next);
                            playAudio(tileObj.ch);

                            if (next.length === expectedLetters.length) {
                              if (next.map((o) => o.ch).join('') === expectedLetters.join('')) {
                                setIsAutoAdvancing(true);
                                playAudio(currentWord.word);
                                setEarnedXp((prev) => prev + 5);
                                setEarnedStars((prev) => prev + 1);
                                addToast?.(`🎉 Đánh vần chuẩn xác "${currentWord.word}"!`, 'success');
                                clearStepAdvanceTimer();
                                stepAdvanceTimerRef.current = scheduleAfterSpeech(
                                  () => {
                                    stepAdvanceTimerRef.current = null;
                                    handleNextStep();
                                  },
                                  { minDelayMs: 900, settleMs: 380 }
                                );
                              } else {
                                playAudio('Oops, try spelling again!');
                                setLives((l) => Math.max(1, l - 1));
                                addToast?.('❌ Chưa chính xác thứ tự chữ cái! Thử ghép lại nhé.', 'warning');
                                clearStepAdvanceTimer();
                                stepAdvanceTimerRef.current = setTimeout(() => {
                                  stepAdvanceTimerRef.current = null;
                                  setSpellingInput([]);
                                }, 650);
                              }
                            }
                          }
                        }}
                        className={`w-11 h-11 rounded-2xl font-black text-lg shadow-lg transition cursor-pointer ${
                          isUsed
                            ? 'bg-slate-800/50 text-slate-600 opacity-35 cursor-default'
                            : 'bg-gradient-to-br from-teal-500 to-emerald-600 text-white hover:scale-110'
                        }`}
                      >
                        {tileObj.ch}
                      </button>
                    );
                  })}
                </div>

                {spellingInput.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSpellingInput([])}
                    className="text-xs text-rose-400 underline font-bold cursor-pointer"
                  >
                    🔄 Xóa ghép lại
                  </button>
                )}
              </div>
            </div>
            );
          })()}

          {/* STEP 6: SENTENCE BUILDER (Full real validation + Vietnamese context + structure feedback!) */}
          {currentStepIndex === 6 && (() => {
            const usedWordIds = new Set(sentenceInput.map((o) => o.id));
            const handleVerifySentence = () => {
              const userSent = sentenceInput.map((o) => o.text).join(' ').toLowerCase().trim();
              const targetSent = sentenceTargetWords.join(' ').toLowerCase().trim();
              if (userSent === targetSent) {
                setSentenceFeedback('correct');
                setIsAutoAdvancing(true);
                playAudio(currentWord.example || sentenceTargetWords.join(' '));
                setEarnedXp((prev) => prev + 6);
                setEarnedStars((prev) => prev + 1);
                addToast?.('🎉 Ghép câu chuẩn ngữ pháp 100%!', 'success');
                clearStepAdvanceTimer();
                stepAdvanceTimerRef.current = scheduleAfterSpeech(
                  () => {
                    stepAdvanceTimerRef.current = null;
                    handleNextStep();
                  },
                  { minDelayMs: 1100, settleMs: 420 }
                );
              } else {
                setSentenceFeedback('wrong');
                playAudio('Almost! Check the word order and try again.');
                setLives((l) => Math.max(1, l - 1));
                addToast?.('❌ Thứ tự từ chưa đúng cấu trúc câu! Hãy xem gợi ý nghĩa Việt và thử lại.', 'warning');
              }
            };
            return (
            <div className="text-center space-y-5 animate-fadeIn">
              <div className="text-xs font-black text-emerald-300 uppercase tracking-widest">
                Bước 7: Sắp Xếp Từ Thành Câu Đúng Ngữ Pháp &amp; Ý Nghĩa
              </div>

              <div className="max-w-lg mx-auto p-6 rounded-3xl border border-slate-800 bg-slate-900 space-y-4 shadow-2xl">
                <div className="space-y-1">
                  <div className="text-xs font-bold text-slate-300">
                    Xếp đúng trật tự câu Tiếng Anh có nghĩa là:
                  </div>
                  <div className="text-sm sm:text-base font-black text-amber-200">
                    “{currentWord.exampleVi || `Câu mẫu với từ "${currentWord.word}" (${currentWord.meaning})`}”
                  </div>
                </div>

                {/* Assembled Sentence Box */}
                <div className={`min-h-[64px] p-3 rounded-2xl border-2 flex flex-wrap items-center justify-center gap-2 ${
                  sentenceFeedback === 'correct'
                    ? 'border-emerald-400 bg-emerald-950/40'
                    : sentenceFeedback === 'wrong'
                      ? 'border-rose-400 bg-rose-950/35'
                      : 'border-emerald-500/50 bg-slate-950'
                }`}>
                  {sentenceInput.length === 0 ? (
                    <span className="text-xs text-slate-400 font-mono-code">Bấm từng từ bên dưới để lắp câu hoàn chỉnh (bấm lại từ đã chọn để bỏ)...</span>
                  ) : (
                    sentenceInput.map((wObj, pos) => (
                      <button
                        type="button"
                        key={`${wObj.id}_${pos}`}
                        disabled={isAutoAdvancing}
                        onClick={() => {
                          setSentenceFeedback(null);
                          setSentenceInput((prev) => prev.filter((_, i) => i !== pos));
                        }}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm shadow cursor-pointer"
                      >
                        {wObj.text}
                      </button>
                    ))
                  )}
                </div>

                {/* Scrambled Word Blocks */}
                <div className="flex justify-center gap-2 flex-wrap pt-1">
                  {sentenceTiles.map((wObj) => {
                    const used = usedWordIds.has(wObj.id);
                    return (
                      <button
                        type="button"
                        key={wObj.id}
                        disabled={used || isAutoAdvancing}
                        onClick={() => {
                          setSentenceFeedback(null);
                          setSentenceInput((prev) => [...prev, wObj]);
                          playAudio(wObj.text);
                        }}
                        className={`px-3.5 py-2 rounded-xl border font-extrabold text-sm shadow transition cursor-pointer ${
                          used
                            ? 'bg-slate-900 border-slate-800 text-slate-600 opacity-35 cursor-default'
                            : 'bg-slate-800 border-slate-700 text-emerald-300 hover:bg-slate-700'
                        }`}
                      >
                        {wObj.text}
                      </button>
                    );
                  })}
                </div>

                {sentenceFeedback === 'wrong' && (
                  <div className="p-2.5 rounded-xl bg-rose-950/50 border border-rose-400/40 text-xs text-rose-200 font-bold">
                    💡 Gợi ý từ mở đầu câu: <strong className="text-amber-200">"{sentenceTargetWords[0]}"</strong> ({sentenceTargetWords.length} từ tất cả).
                  </div>
                )}

                <div className="flex items-center justify-center gap-3 pt-1">
                  <button
                    type="button"
                    disabled={sentenceInput.length === 0 || isAutoAdvancing}
                    onClick={() => { setSentenceInput([]); setSentenceFeedback(null); }}
                    className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-rose-300 font-bold disabled:opacity-40 cursor-pointer"
                  >
                    🔄 Xếp lại
                  </button>
                  <button
                    type="button"
                    disabled={sentenceInput.length === 0 || isAutoAdvancing}
                    onClick={handleVerifySentence}
                    className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-xs font-black shadow-lg disabled:opacity-40 cursor-pointer"
                  >
                    ✅ Kiểm Tra Câu ({sentenceInput.length}/{sentenceTargetWords.length})
                  </button>
                </div>
              </div>
            </div>
            );
          })()}

          {/* STEP 7: MINI CONVERSATION & ROLE PLAY (POS-aware, zero hardcoded animal nonsense!) */}
          {currentStepIndex === 7 && (
            <div className="text-center space-y-5 animate-fadeIn">
              <div className="text-xs font-black text-cyan-300 uppercase tracking-widest">
                Bước 8: Hội Thoại Giao Tiếp Theo Ngữ Cảnh Từ "{currentWord.word}"
              </div>

              <div className="max-w-md mx-auto p-5 rounded-3xl border border-slate-800 bg-slate-950 space-y-4 shadow-2xl">
                <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-3">
                    <div className="text-4xl">🦄</div>
                    <div className="text-left">
                      <div className="text-xs font-black text-cyan-300">Lumi Mascot</div>
                      <div className="text-[10px] text-slate-400">Hội thoại thực hành ngữ cảnh</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => playAudio(activeDialogue.aiPrompt)}
                    className="px-2.5 py-1 rounded-xl bg-cyan-500/20 text-cyan-200 border border-cyan-400/40 text-xs font-bold cursor-pointer"
                  >
                    🔊 Nghe Lumi
                  </button>
                </div>

                {/* Dialogue History */}
                <div className="space-y-3 text-left">
                  {chatHistory.map((msg, mIdx) => (
                    <div key={mIdx} className={`flex items-start gap-2 ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}>
                      <div className={`p-3 rounded-2xl text-xs font-bold leading-relaxed max-w-[85%] space-y-0.5 ${
                        msg.sender === 'user'
                          ? 'bg-cyan-600 text-white rounded-tr-none'
                          : 'bg-slate-900 border border-slate-800 text-slate-100 rounded-tl-none'
                      }`}>
                        <div>{msg.text}</div>
                        {msg.vi && <div className="text-[11px] opacity-80 font-medium">👉 {msg.vi}</div>}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Contextual Dialogue Reply Choices (3 shuffled realistic options!) */}
                {!chatReplied && (
                  <div className="space-y-2 pt-2">
                    <div className="text-[11px] font-bold text-slate-400 text-left">Chọn câu trả lời đúng ngữ cảnh nhất:</div>
                    {dialogueChoices.map((ch) => (
                      <button
                        type="button"
                        key={ch.id}
                        onClick={() => {
                          if (ch.isCorrect) {
                            setChatReplied(true);
                            setChatHistory((prev) => [
                              ...prev,
                              { sender: 'user', text: ch.text, vi: ch.vi },
                              { sender: 'ai', text: activeDialogue.aiCheer }
                            ]);
                            setEarnedXp((prev) => prev + 5);
                            playAudio(ch.text);
                            addToast?.('💬 Phản xạ hội thoại chuẩn xác! (+5 XP)', 'success');
                          } else {
                            setLives((l) => Math.max(1, l - 1));
                            playAudio('Hmm, that is about another word. Try again!');
                            addToast?.(`❌ Câu đó nói về "${ch.word}", hãy chọn câu đúng với "${currentWord.meaning}" nhé!`, 'warning');
                          }
                        }}
                        className="w-full py-2.5 px-4 rounded-xl bg-cyan-950/80 border border-cyan-500/45 text-cyan-200 text-xs font-black hover:bg-cyan-900 transition text-left cursor-pointer space-y-0.5"
                      >
                        <div>💬 “{ch.text}”</div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 8: STORY MODE & KARAOKE READING (Real POS-accurate micro-story!) */}
          {currentStepIndex === 8 && (
            <div className="text-center space-y-5 animate-fadeIn">
              <div className="text-xs font-black text-yellow-300 uppercase tracking-widest">
                Bước 9: Đọc Truyện Ngắn Ngữ Cảnh Theo Từ Vựng
              </div>

              <div className="max-w-lg mx-auto p-6 rounded-3xl border-2 border-yellow-400/50 bg-slate-950 space-y-4 shadow-2xl">
                <div className="flex justify-center">
                  <VocabSmartIcon item={currentWord} className="w-20 h-20 text-6xl" />
                </div>
                <h4 className="text-base sm:text-lg font-black text-amber-300">{activeStory.title}</h4>

                <div className="space-y-2.5 text-left">
                  {activeStory.sentences.map((st, sIdx) => (
                    <button
                      type="button"
                      key={sIdx}
                      onClick={() => {
                        setKaraokeActiveIndex(sIdx);
                        playAudio(st.en);
                      }}
                      className={`w-full p-3.5 rounded-2xl border text-left transition cursor-pointer space-y-1 ${
                        karaokeActiveIndex === sIdx
                          ? 'bg-amber-500/20 border-amber-400 text-white'
                          : 'bg-slate-900 border-slate-800 text-slate-100 hover:border-amber-400/50'
                      }`}
                    >
                      <div className="text-sm sm:text-base font-extrabold leading-relaxed">{st.en}</div>
                      <div className="text-xs text-amber-200/90 font-medium">👉 {st.vi}</div>
                    </button>
                  ))}
                </div>

                <div className="flex justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setKaraokeActiveIndex(1);
                      playAudio(activeStory.sentences.map((s) => s.en).join(' '));
                    }}
                    className="px-5 py-2.5 rounded-2xl bg-yellow-500 text-slate-950 font-black text-xs shadow-lg flex items-center gap-2 cursor-pointer"
                  >
                    <Play className="h-4 w-4" /> Đọc Cả Đoạn Truyện
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 9: MINI GAME CHALLENGE (Shuffled balloons + no spoiled answer in prompt!) */}
          {currentStepIndex === 9 && (
            <div className="text-center space-y-5 animate-fadeIn">
              <div className="text-xs font-black text-pink-300 uppercase tracking-widest">
                Bước 10: Thử Thách Đập Bóng Bay Đúng Nghĩa &amp; Phát Âm
              </div>

              <div className="max-w-md mx-auto p-6 rounded-3xl border border-slate-800 bg-slate-900 space-y-4 shadow-2xl">
                <div className="space-y-2">
                  <div className="text-xs text-slate-300 font-bold">
                    Bấm quả bóng chứa từ Tiếng Anh đúng nghĩa là:
                  </div>
                  <div className="text-lg font-black text-amber-300">“{currentWord.meaning}”</div>
                  <button
                    type="button"
                    onClick={() => playAudio(currentWord.word)}
                    className="px-3.5 py-1.5 rounded-xl bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5" /> Nghe Gợi Ý Phát Âm
                  </button>
                </div>

                <div className="flex justify-center gap-4 py-3 flex-wrap">
                  {balloonOptions.map((w, bIdx) => {
                    const isRight = w.word === currentWord.word;
                    const isPicked = balloonPicked === w.word;
                    return (
                      <button
                        type="button"
                        key={w.id || bIdx}
                        disabled={isAutoAdvancing}
                        onClick={() => {
                          setBalloonPicked(w.word);
                          playAudio(w.word);
                          if (isRight) {
                            setIsAutoAdvancing(true);
                            addToast?.(`🎈 Đập bóng chuẩn xác: "${w.word}" (${w.meaning})! +10 XP`, 'success');
                            setEarnedXp((prev) => prev + 10);
                            clearStepAdvanceTimer();
                            stepAdvanceTimerRef.current = scheduleAfterSpeech(
                              () => {
                                stepAdvanceTimerRef.current = null;
                                handleNextStep();
                              },
                              { minDelayMs: 900, settleMs: 380 }
                            );
                          } else {
                            setLives((l) => Math.max(1, l - 1));
                            addToast?.(`❌ "${w.word}" nghĩa là "${w.meaning}". Thử chọn quả bóng khác nhé!`, 'warning');
                          }
                        }}
                        className={`w-28 h-28 rounded-full text-white font-black text-sm shadow-2xl flex flex-col items-center justify-center gap-1 transition cursor-pointer px-2 ${
                          isPicked && isRight
                            ? 'bg-gradient-to-t from-emerald-600 to-teal-400 ring-4 ring-emerald-300 scale-110'
                            : isPicked && !isRight
                              ? 'bg-gradient-to-t from-rose-700 to-rose-500 opacity-60'
                              : 'bg-gradient-to-t from-pink-600 to-purple-500 hover:scale-105'
                        }`}
                      >
                        <VocabSmartIcon item={w} className="w-10 h-10 text-2xl" animate={false} />
                        <span className="truncate max-w-full">{w.word}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* STEP 10: TOPIC TEST & FINAL VICTORY SCREEN */}
          {currentStepIndex === 10 && (
            <div className="text-center space-y-6 animate-fadeIn">
              <div className="text-6xl animate-bounce">🎉</div>
              <h2 className="text-3xl font-black font-heading text-yellow-300 tracking-tight">
                XUẤT SẮC BÉ ƠI! HOÀN THÀNH BÀI HỌC!
              </h2>

              <div className="max-w-md mx-auto p-6 rounded-3xl border-2 border-emerald-400 bg-slate-900 space-y-4 shadow-2xl">
                <div className="flex justify-center gap-2 text-4xl">
                  ⭐⭐⭐
                </div>

                <div className="grid grid-cols-2 gap-3 text-left pt-2">
                  <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800">
                    <div className="text-xs text-slate-400">Tổng điểm XP</div>
                    <div className="text-xl font-black text-indigo-300 font-mono-code">+{earnedXp + 20} XP</div>
                  </div>

                  <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800">
                    <div className="text-xs text-slate-400">Tổng Sao Thu Độc</div>
                    <div className="text-xl font-black text-yellow-300 font-mono-code">+{earnedStars + 3} ⭐</div>
                  </div>
                </div>

                <button
                  onClick={handleNextStep}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-black text-sm shadow-xl hover:scale-105 transition cursor-pointer"
                >
                  🚀 Hoàn Thành Bài Học
                </button>
              </div>
            </div>
          )}

        </div>

        {/* ========================================================================= */}
        {/* FOOTER ACTIONS & STEP NAVIGATION */}
        {/* ========================================================================= */}
        {currentStepIndex < 10 && (
          <div className="flex items-center justify-between border-t border-slate-800 pt-3">
            <button
              onClick={() => setCurrentStepIndex((prev) => Math.max(0, prev - 1))}
              disabled={currentStepIndex === 0}
              className="px-4 py-2 rounded-2xl bg-slate-900 border border-slate-800 text-xs font-bold text-slate-300 disabled:opacity-30 hover:bg-slate-800 cursor-pointer"
            >
              ◀ Bước Trước
            </button>

            <div className="text-xs font-mono-code font-bold text-slate-400">
              Bước <strong className="text-cyan-300">{currentStepIndex + 1}</strong> / 11
            </div>

            <button
              onClick={handleNextStep}
              className="px-6 py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 text-xs font-black hover:scale-105 transition shadow-lg flex items-center gap-1.5 cursor-pointer"
            >
              <span>Bước Tiếp Theo</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}

      </div>
    </div>,
    document.body
  );
}
