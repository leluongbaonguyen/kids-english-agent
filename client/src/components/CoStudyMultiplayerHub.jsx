import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  Users,
  Wifi,
  WifiOff,
  Copy,
  Check,
  Link2,
  Send,
  Sparkles,
  Zap,
  Volume2,
  RotateCw,
  ArrowLeft,
  ArrowRight,
  MessageCircle,
  Palette,
  Trash2,
  Grid,
  Play,
  LogOut,
  Smile,
  Crown
} from 'lucide-react';
import { useCoStudyRoom } from '../contexts/CoStudyRoomContext.jsx';
import { realtimeGameService } from '../services/realtimeGameService.js';
import { VOCABULARY_DATABASE } from '../constants/kidsVocabularyDatabase.js';
import { CHINESE_DICTIONARY_DATABASE } from '../constants/chineseDictionaryDatabase.js';
import { getUniversalCoStudyQuizPool } from '../constants/universal2000ExerciseBank.js';
import {
  speakWord,
  speakEnglishInstant,
  speakChineseWord,
  prefetchEnglishAudio,
  scheduleAfterSpeech
} from '../services/nativeSpeechEngine.js';
import { awardLearningStars } from '../services/learningProgressHub.js';
import {
  playMatchSound,
  playMismatchSound,
  playVictorySound,
  playClickSound,
  playComboSound
} from '../utils/gameAudio.js';
import VocabSmartIcon from './VocabSmartIcon.jsx';
import { useLearnerIdentity, getActiveLearnerIdentity } from '../services/learnerIdentityEngine.js';
import { ViewportModalPortal, ViewportFixedPortal } from './ViewportModalPortal.jsx';

const AVATAR_CHOICES = ['👧', '👦', '🦄', '🐼', '🦊', '🦁', '🐰', '🚀'];

const QUICK_STICKERS = [
  { emoji: '👍', text: 'Tuyệt vời!' },
  { emoji: '🔥', text: 'Quá đỉnh!' },
  { emoji: '👏', text: 'Cố lên bạn!' },
  { emoji: '🔊', text: 'Đọc lại nhé!' },
  { emoji: '🎮', text: 'Chơi game thôi!' },
  { emoji: '❤️', text: 'Yêu thương!' }
];

const WHITEBOARD_COLORS = [
  { id: 'cyan', hex: '#22d3ee', label: 'Cyan' },
  { id: 'pink', hex: '#f472b6', label: 'Hồng' },
  { id: 'amber', hex: '#facc15', label: 'Vàng' },
  { id: 'emerald', hex: '#34d399', label: 'Xanh' },
  { id: 'white', hex: '#f8fafc', label: 'Trắng' }
];

function buildQuizQuestionPool(langMode, count) {
  const safeCount = Math.max(5, Math.min(20, count || 10));
  const pool = [];

  // Blend 50% dedicated Universal +2,000 P2P daily-communication & academic items (100-item slice)
  const universalCount = Math.ceil(safeCount / 2);
  const universalItems = getUniversalCoStudyQuizPool(langMode, universalCount, Date.now());
  pool.push(...universalItems);

  const remainCount = Math.max(0, safeCount - pool.length);

  if (remainCount > 0 && (langMode === 'en' || langMode === 'both')) {
    const validEn = VOCABULARY_DATABASE.filter((v) => v && v.word && v.meaning);
    const shuffledEn = [...validEn].sort(() => Math.random() - 0.5).slice(0, langMode === 'both' ? Math.ceil(remainCount / 2) : remainCount);
    for (const item of shuffledEn) {
      const distractors = validEn
        .filter((x) => x.word !== item.word)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3)
        .map((x) => x.meaning);
      const options = [item.meaning, ...distractors].sort(() => Math.random() - 0.5);
      pool.push({
        id: `en-${item.word}`,
        lang: 'en',
        prompt: item.word,
        subPrompt: item.ipa || '',
        emoji: item.emoji || '📘',
        correctAnswer: item.meaning,
        options
      });
    }
  }

  if (remainCount > 0 && (langMode === 'zh' || langMode === 'both')) {
    const validZh = CHINESE_DICTIONARY_DATABASE.filter((v) => v && (v.hanziClean || v.hanzi) && v.meaning);
    const targetZhCount = langMode === 'both' ? Math.floor(remainCount / 2) : remainCount;
    const shuffledZh = [...validZh].sort(() => Math.random() - 0.5).slice(0, targetZhCount);
    for (const item of shuffledZh) {
      const hz = item.hanziClean || item.hanzi;
      const distractors = validZh
        .filter((x) => (x.hanziClean || x.hanzi) !== hz)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3)
        .map((x) => x.meaning);
      const options = [item.meaning, ...distractors].sort(() => Math.random() - 0.5);
      pool.push({
        id: `zh-${hz}`,
        lang: 'zh',
        prompt: hz,
        subPrompt: item.pinyin || '',
        emoji: item.emoji || '🀄',
        correctAnswer: item.meaning,
        options
      });
    }
  }

  return pool.sort(() => Math.random() - 0.5).slice(0, safeCount);
}

export default function CoStudyMultiplayerHub({ addToast, onNavigateTab, currentActor }) {
  const room = useCoStudyRoom();
  const {
    roomState,
    isConnected,
    isWaiting,
    isConnecting,
    chatMessages,
    floatingEmote,
    pendingInviteRoom,
    clearPendingInvite,
    createRoom,
    joinRoom,
    leaveRoom,
    sendTextChat,
    sendQuickChat,
    sendEmote,
    navigateTogether,
    setPlayerInfo
  } = room;

  const learner = useLearnerIdentity(null, currentActor);
  const [subView, setSubView] = useState('lobby'); // 'lobby' | 'study' | 'quiz'
  const [playerName, setPlayerName] = useState(() => {
    try {
      const saved = localStorage.getItem('kids_coop_player_name');
      if (saved) return saved;
    } catch {}
    return getActiveLearnerIdentity(null, currentActor).callNameCap;
  });

  useEffect(() => {
    try {
      if (!localStorage.getItem('kids_coop_player_name')) {
        setPlayerName(learner.callNameCap);
      }
    } catch {}
  }, [learner.signature, learner.callNameCap]);
  const [playerAvatar, setPlayerAvatar] = useState(() => {
    try {
      return localStorage.getItem('kids_coop_player_avatar') || '🦄';
    } catch {}
    return '🦄';
  });
  const [joinCodeInput, setJoinCodeInput] = useState(pendingInviteRoom || '');
  const [copiedType, setCopiedType] = useState(''); // 'code' | 'link' | ''
  const [chatInput, setChatInput] = useState('');

  // ── Co-Study Flashcard & Whiteboard State ──
  const [studyLang, setStudyLang] = useState('en'); // 'en' | 'zh'
  const [studyLevel, setStudyLevel] = useState('all');
  const [studyIndex, setStudyIndex] = useState(0);
  const [isCardFlipped, setIsCardFlipped] = useState(false);
  const [autoPlayRemoteAudio, setAutoPlayRemoteAudio] = useState(true);
  const [allowGuestControl, setAllowGuestControl] = useState(true);
  const [popQuiz, setPopQuiz] = useState(null); // { prompt, subPrompt, lang, options, correctAnswer, fromName }
  const [popQuizFeedback, setPopQuizFeedback] = useState(null);

  // Whiteboard state
  const canvasRef = useRef(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef(null);
  const [brushColor, setBrushColor] = useState('#22d3ee');
  const [showMiGrid, setShowMiGrid] = useState(true);

  // ── Speed Quiz Battle State ──
  const [quizLangMode, setQuizLangMode] = useState('both'); // 'en' | 'zh' | 'both'
  const [quizCount, setQuizCount] = useState(10);
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [quizPhase, setQuizPhase] = useState('setup'); // 'setup' | 'playing' | 'finished'
  const [currentQIdx, setCurrentQIdx] = useState(0);
  const [qTimeLeft, setQTimeLeft] = useState(12);
  const [myQuizAnswer, setMyQuizAnswer] = useState(null);
  const [peerQuizStatus, setPeerQuizStatus] = useState(null); // { answered, isCorrect, scoreDelta }
  const [myQuizScore, setMyQuizScore] = useState(0);
  const [myQuizCombo, setMyQuizCombo] = useState(0);
  const [peerQuizScore, setPeerQuizScore] = useState(0);
  const [peerQuizCombo, setPeerQuizCombo] = useState(0);
  const qStartTimeRef = useRef(Date.now());

  // Sync URL ?room=... if detected
  useEffect(() => {
    if (pendingInviteRoom && !isConnected && !isConnecting) {
      setJoinCodeInput(pendingInviteRoom);
      addToast?.(`🔗 Phát hiện mã phòng mời ${pendingInviteRoom}! Bấm "Vào Phòng Ngay" để kết nối.`, 'info');
      clearPendingInvite?.();
    }
  }, [pendingInviteRoom, isConnected, isConnecting, clearPendingInvite, addToast]);

  // Save profile updates (declared before effects that depend on it to avoid TDZ in minified builds)
  const handleSaveProfile = useCallback((nextName, nextAvatar) => {
    try {
      localStorage.setItem('kids_coop_player_name', nextName);
      localStorage.setItem('kids_coop_player_avatar', nextAvatar);
    } catch {}
    setPlayerInfo?.({ name: nextName, avatar: nextAvatar });
  }, [setPlayerInfo]);

  // Allow 1-click joining directly from Community Chat invite cards!
  useEffect(() => {
    const onChatRoomJoin = (ev) => {
      const code = String(ev?.detail?.roomCode || '').trim().toUpperCase();
      if (!code) return;
      setJoinCodeInput(code);
      handleSaveProfile(playerName, playerAvatar);
      joinRoom(code, { name: playerName, avatar: playerAvatar });
      setSubView('lobby');
      addToast?.(`🚀 Đang vào phòng ${code} (2–6 người chơi)!`, 'success');
    };
    window.addEventListener('kids-join-costudy-room', onChatRoomJoin);
    return () => window.removeEventListener('kids-join-costudy-room', onChatRoomJoin);
  }, [playerName, playerAvatar, handleSaveProfile, joinRoom, addToast]);

  // Study vocabulary list
  const studyWords = useMemo(() => {
    if (studyLang === 'en') {
      const list = studyLevel === 'all'
        ? VOCABULARY_DATABASE
        : VOCABULARY_DATABASE.filter((v) => v.level === studyLevel);
      return list.slice(0, 120);
    }
    const zhList = studyLevel === 'all'
      ? CHINESE_DICTIONARY_DATABASE
      : CHINESE_DICTIONARY_DATABASE.filter((v) => String(v.hsk ?? v.hskLevel ?? '1') === studyLevel);
    return zhList.slice(0, 120);
  }, [studyLang, studyLevel]);

  const activeWord = studyWords[studyIndex % Math.max(1, studyWords.length)] || studyWords[0];
  const currentQuestion = quizQuestions[currentQIdx] || null;

  // Lookahead prefetch English Co-Study Flashcards so card clicks speak at 0ms
  useEffect(() => {
    if (subView !== 'study' || studyLang !== 'en' || studyWords.length === 0) return;
    const upcoming = [];
    for (let offset = 0; offset <= 3; offset += 1) {
      const w = studyWords[(studyIndex + offset) % studyWords.length];
      if (w?.word) upcoming.push(w.word);
    }
    if (upcoming.length > 0) prefetchEnglishAudio(upcoming, { limit: 6, concurrency: 2 });
  }, [subView, studyLang, studyIndex, studyWords]);

  // Lookahead prefetch + 0ms instant English pronunciation for Speed Quiz Battle!
  useEffect(() => {
    if (subView !== 'quiz' || quizPhase !== 'playing' || quizQuestions.length === 0) return;
    const upcoming = [];
    for (let offset = 0; offset <= 3; offset += 1) {
      const q = quizQuestions[currentQIdx + offset];
      if (q && q.lang !== 'zh') {
        const txt = q.audioText || q.prompt;
        if (txt) upcoming.push(txt);
      }
    }
    if (upcoming.length > 0) prefetchEnglishAudio(upcoming, { limit: 6, concurrency: 2 });
  }, [subView, quizPhase, currentQIdx, quizQuestions]);

  useEffect(() => {
    if (subView !== 'quiz' || quizPhase !== 'playing' || !currentQuestion) return;
    const textToSpeak = currentQuestion.audioText || currentQuestion.prompt;
    if (!textToSpeak) return;
    if (currentQuestion.lang === 'zh') {
      speakChineseWord(textToSpeak, '', { preserveIfSameSpeaking: true });
    } else {
      speakEnglishInstant(textToSpeak, { preserveIfSameSpeaking: true });
    }
  }, [subView, quizPhase, currentQIdx, currentQuestion]);

  // Auto-speak received Pop-Quiz immediately
  useEffect(() => {
    if (!popQuiz || !autoPlayRemoteAudio) return;
    const txt = popQuiz.audioText || popQuiz.prompt;
    if (!txt) return;
    if (popQuiz.lang === 'zh') speakChineseWord(txt, '', { preserveIfSameSpeaking: true });
    else speakEnglishInstant(txt, { preserveIfSameSpeaking: true });
  }, [popQuiz, autoPlayRemoteAudio]);

  // Draw stroke helper on canvas
  const drawStrokeOnCanvas = useCallback((stroke) => {
    const canvas = canvasRef.current;
    if (!canvas || !stroke) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    ctx.strokeStyle = stroke.color || '#22d3ee';
    ctx.lineWidth = stroke.width || 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(stroke.x1 * w, stroke.y1 * h);
    ctx.lineTo(stroke.x2 * w, stroke.y2 * h);
    ctx.stroke();
  }, []);

  const clearCanvasLocal = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
  }, []);

  // Listen to Co-Study, Whiteboard, and Quiz messages
  useEffect(() => {
    const unsub = realtimeGameService.onMessage((msg) => {
      if (!msg || !msg.type) return;

      if (msg.type === 'CO_STUDY_SYNC') {
        if (msg.subView) setSubView(msg.subView);
        if (msg.studyLang) setStudyLang(msg.studyLang);
        if (msg.studyLevel !== undefined) setStudyLevel(msg.studyLevel);
        if (typeof msg.studyIndex === 'number') setStudyIndex(msg.studyIndex);
        if (typeof msg.isCardFlipped === 'boolean') setIsCardFlipped(msg.isCardFlipped);
        if (typeof msg.allowGuestControl === 'boolean') setAllowGuestControl(msg.allowGuestControl);
      } else if (msg.type === 'CO_STUDY_AUDIO') {
        addToast?.(`🔊 ${msg.senderName || 'Bạn học'} đang đọc: "${msg.text}"`, 'info');
        if (autoPlayRemoteAudio) {
          if (msg.lang === 'zh') {
            speakChineseWord(msg.text, msg.pinyin || '', { delayMs: 0 });
          } else {
            speakEnglishInstant(msg.text);
          }
        }
      } else if (msg.type === 'CO_STUDY_POP_QUIZ' && msg.quizData) {
        playClickSound();
        setPopQuiz({ ...msg.quizData, fromName: msg.senderName || 'Bạn học' });
        setPopQuizFeedback(null);
      } else if (msg.type === 'CO_STUDY_POP_ANSWER') {
        if (msg.isCorrect) {
          playMatchSound();
          addToast?.(`🎉 ${msg.senderName || 'Bạn học'} đã trả lời ĐÚNG câu đố nhanh (+5⭐)!`, 'success');
        } else {
          playMismatchSound();
          addToast?.(`😅 ${msg.senderName || 'Bạn học'} chọn nhầm rồi, cổ vũ bạn nhé!`, 'warning');
        }
      } else if (msg.type === 'WHITEBOARD_STROKE' && msg.stroke) {
        drawStrokeOnCanvas(msg.stroke);
      } else if (msg.type === 'WHITEBOARD_CLEAR') {
        clearCanvasLocal();
      } else if (msg.type === 'QUIZ_SYNC_DECK' && Array.isArray(msg.questions)) {
        setSubView('quiz');
        setQuizQuestions(msg.questions);
        setQuizPhase('playing');
        setCurrentQIdx(0);
        setQTimeLeft(12);
        setMyQuizAnswer(null);
        setPeerQuizStatus(null);
        setMyQuizScore(0);
        setMyQuizCombo(0);
        setPeerQuizScore(0);
        setPeerQuizCombo(0);
        qStartTimeRef.current = Date.now();
        playComboSound(1);
        addToast?.('⚡ Trận Đấu Quiz Tốc Độ 2 Máy BẮT ĐẦU!', 'success');
      } else if (msg.type === 'QUIZ_PLAYER_ANSWER') {
        setPeerQuizStatus({
          answered: true,
          isCorrect: msg.isCorrect,
          scoreDelta: msg.scoreDelta
        });
        if (msg.isCorrect) {
          setPeerQuizScore((s) => s + (msg.scoreDelta || 0));
          setPeerQuizCombo(msg.combo || 0);
        } else {
          setPeerQuizCombo(0);
        }
      } else if (msg.type === 'QUIZ_NEXT_QUESTION') {
        if (msg.questionIdx >= quizQuestions.length) {
          setQuizPhase('finished');
          playVictorySound();
        } else {
          setCurrentQIdx(msg.questionIdx);
          setQTimeLeft(12);
          setMyQuizAnswer(null);
          setPeerQuizStatus(null);
          qStartTimeRef.current = Date.now();
        }
      }
    });

    return () => unsub();
  }, [autoPlayRemoteAudio, addToast, drawStrokeOnCanvas, clearCanvasLocal, quizQuestions.length]);

  // Quiz countdown timer (STRICT Finish-Before-Switch in solo mode so English voice never cuts off!)
  useEffect(() => {
    if (quizPhase !== 'playing' || subView !== 'quiz') return;
    if (!isConnected && myQuizAnswer !== null) {
      const cancel = scheduleAfterSpeech(() => {
        const nextIdx = currentQIdx + 1;
        if (nextIdx >= quizQuestions.length) {
          setQuizPhase('finished');
          playVictorySound();
          awardLearningStars(10, 'quiz_practice', 'Hoàn thành luyện Quiz Tốc Độ');
        } else {
          setCurrentQIdx(nextIdx);
          setQTimeLeft(12);
          setMyQuizAnswer(null);
          qStartTimeRef.current = Date.now();
        }
      }, { minDelayMs: 1100, settleMs: 340 });
      return () => cancel();
    }
    if (qTimeLeft <= 0) {
      // Host advances to next question automatically after brief pause
      if (roomState.role === 'host' || !isConnected) {
        const t = setTimeout(() => {
          const nextIdx = currentQIdx + 1;
          if (isConnected) realtimeGameService.sendQuizNext(nextIdx);
          if (nextIdx >= quizQuestions.length) {
            setQuizPhase('finished');
            playVictorySound();
            awardLearningStars(10, 'quiz_pvp', 'Hoàn thành Đấu Quiz 2 Người');
          } else {
            setCurrentQIdx(nextIdx);
            setQTimeLeft(12);
            setMyQuizAnswer(null);
            setPeerQuizStatus(null);
            qStartTimeRef.current = Date.now();
          }
        }, 1600);
        return () => clearTimeout(t);
      }
      return;
    }

    // If both players answered in connected mode, advance early
    if (isConnected && myQuizAnswer !== null && peerQuizStatus?.answered && roomState.role === 'host') {
      const t = setTimeout(() => {
        const nextIdx = currentQIdx + 1;
        realtimeGameService.sendQuizNext(nextIdx);
        if (nextIdx >= quizQuestions.length) {
          setQuizPhase('finished');
          playVictorySound();
          awardLearningStars(10, 'quiz_pvp', 'Hoàn thành Đấu Quiz 2 Người');
        } else {
          setCurrentQIdx(nextIdx);
          setQTimeLeft(12);
          setMyQuizAnswer(null);
          setPeerQuizStatus(null);
          qStartTimeRef.current = Date.now();
        }
      }, 1500);
      return () => clearTimeout(t);
    }

    const timer = setTimeout(() => setQTimeLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearTimeout(timer);
  }, [quizPhase, subView, qTimeLeft, myQuizAnswer, peerQuizStatus, currentQIdx, quizQuestions.length, roomState.role, isConnected]);

  // ── Handlers ──
  const handleCreateRoom = () => {
    playClickSound();
    handleSaveProfile(playerName, playerAvatar);
    const code = createRoom({ name: playerName, avatar: playerAvatar });
    addToast?.(`✨ Đã tạo phòng ${code}! Gửi mã cho bạn ở máy khác nhé.`, 'success');
  };

  const handleJoinRoom = (e) => {
    e?.preventDefault();
    const clean = joinCodeInput.trim().toUpperCase();
    if (!clean) {
      addToast?.('⚠️ Hãy nhập mã phòng (ví dụ: STAR-782)', 'warning');
      return;
    }
    playClickSound();
    handleSaveProfile(playerName, playerAvatar);
    joinRoom(clean, { name: playerName, avatar: playerAvatar });
  };

  const inviteUrl = useMemo(() => {
    if (!roomState.roomCode || typeof window === 'undefined') return '';
    return `${window.location.origin}/#/hoc-cung-ban?room=${roomState.roomCode}`;
  }, [roomState.roomCode]);

  const handleCopy = async (text, type) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedType(type);
      addToast?.(type === 'link' ? '🔗 Đã copy Link mời 2 máy!' : '📋 Đã copy Mã phòng!', 'success');
      setTimeout(() => setCopiedType(''), 2000);
    } catch {
      addToast?.('Không thể copy tự động, hãy bôi đen mã để sao chép.', 'warning');
    }
  };

  const canControlStudy = !isConnected || roomState.role === 'host' || allowGuestControl;

  const syncStudyState = (overrides = {}) => {
    const nextState = {
      subView: 'study',
      studyLang,
      studyLevel,
      studyIndex,
      isCardFlipped,
      allowGuestControl,
      ...overrides
    };
    if (isConnected) {
      realtimeGameService.sendCoStudySync(nextState);
    }
  };

  const handleChangeWord = (delta) => {
    if (!canControlStudy) {
      addToast?.('🔒 Chủ phòng đang bật chế độ chỉ Chủ phòng chuyển thẻ.', 'info');
      return;
    }
    playClickSound();
    const total = Math.max(1, studyWords.length);
    const nextIdx = (studyIndex + delta + total) % total;
    setStudyIndex(nextIdx);
    setIsCardFlipped(false);
    syncStudyState({ studyIndex: nextIdx, isCardFlipped: false });
  };

  const handleSpeakTogether = () => {
    if (!activeWord) return;
    const isZh = studyLang === 'zh';
    const text = isZh ? (activeWord.hanziClean || activeWord.hanzi) : activeWord.word;
    if (isZh) {
      speakChineseWord(text, activeWord.pinyin || '', { delayMs: 0 });
    } else {
      speakEnglishInstant(text);
    }
    if (isConnected) {
      realtimeGameService.sendCoStudyAudio({
        lang: studyLang,
        text,
        pinyin: activeWord.pinyin || ''
      });
    }
  };

  const handleSendPopQuiz = () => {
    if (!activeWord || !isConnected) return;
    const isZh = studyLang === 'zh';
    const prompt = isZh ? (activeWord.hanziClean || activeWord.hanzi) : activeWord.word;
    const sourcePool = isZh ? CHINESE_DICTIONARY_DATABASE : VOCABULARY_DATABASE;
    const distractors = sourcePool
      .filter((x) => x.meaning && x.meaning !== activeWord.meaning)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)
      .map((x) => x.meaning);
    const options = [activeWord.meaning, ...distractors].sort(() => Math.random() - 0.5);

    realtimeGameService.sendCoStudyPopQuiz({
      prompt,
      subPrompt: isZh ? activeWord.pinyin : activeWord.ipa,
      lang: studyLang,
      options,
      correctAnswer: activeWord.meaning
    });
    addToast?.(`⚡ Đã gửi câu đố nhanh từ "${prompt}" sang máy bạn!`, 'success');
  };

  const handleAnswerPopQuiz = (opt) => {
    if (!popQuiz || popQuizFeedback) return;
    const isCorrect = opt === popQuiz.correctAnswer;
    setPopQuizFeedback({ chosen: opt, isCorrect });
    if (isCorrect) {
      playMatchSound();
      awardLearningStars(5, 'co_study_pop_quiz', `Trả lời đúng đố nhanh: ${popQuiz.prompt}`);
    } else {
      playMismatchSound();
    }
    if (isConnected) {
      realtimeGameService.sendCoStudyPopAnswer({ isCorrect, chosen: opt });
    }
    setTimeout(() => {
      setPopQuiz(null);
      setPopQuizFeedback(null);
    }, 2000);
  };

  // Whiteboard pointer handlers
  const getCanvasPoint = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: Math.max(0, Math.min(1, (clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (clientY - rect.top) / rect.height))
    };
  };

  const handlePointerDown = (e) => {
    isDrawingRef.current = true;
    lastPointRef.current = getCanvasPoint(e);
  };

  const handlePointerMove = (e) => {
    if (!isDrawingRef.current || !lastPointRef.current) return;
    const nextPt = getCanvasPoint(e);
    if (!nextPt) return;
    const stroke = {
      x1: lastPointRef.current.x,
      y1: lastPointRef.current.y,
      x2: nextPt.x,
      y2: nextPt.y,
      color: brushColor,
      width: 4
    };
    drawStrokeOnCanvas(stroke);
    if (isConnected) realtimeGameService.sendWhiteboardStroke(stroke);
    lastPointRef.current = nextPt;
  };

  const handlePointerUp = () => {
    isDrawingRef.current = false;
    lastPointRef.current = null;
  };

  const handleClearWhiteboard = () => {
    clearCanvasLocal();
    if (isConnected) realtimeGameService.sendWhiteboardClear();
  };

  // Quiz Battle handlers
  const handleStartQuizBattle = () => {
    playClickSound();
    const questions = buildQuizQuestionPool(quizLangMode, quizCount);
    setQuizQuestions(questions);
    setQuizPhase('playing');
    setCurrentQIdx(0);
    setQTimeLeft(12);
    setMyQuizAnswer(null);
    setPeerQuizStatus(null);
    setMyQuizScore(0);
    setMyQuizCombo(0);
    setPeerQuizScore(0);
    setPeerQuizCombo(0);
    qStartTimeRef.current = Date.now();
    if (isConnected) {
      realtimeGameService.sendQuizDeck(questions, { quizLangMode, quizCount });
    }
  };

  const handleChooseQuizAnswer = (opt) => {
    if (myQuizAnswer !== null || quizPhase !== 'playing') return;
    const q = quizQuestions[currentQIdx];
    if (!q) return;
    const elapsedMs = Date.now() - qStartTimeRef.current;
    const isCorrect = opt === q.correctAnswer;
    const speedBonus = isCorrect ? Math.max(10, Math.round((12000 - Math.min(12000, elapsedMs)) / 120)) : 0;
    const nextCombo = isCorrect ? myQuizCombo + 1 : 0;
    const scoreDelta = isCorrect ? 100 + speedBonus + (nextCombo - 1) * 20 : 0;

    setMyQuizAnswer(opt);
    setMyQuizCombo(nextCombo);
    if (isCorrect) {
      setMyQuizScore((s) => s + scoreDelta);
      playComboSound(nextCombo);
    } else {
      playMismatchSound();
    }

    if (isConnected) {
      realtimeGameService.sendQuizAnswer(currentQIdx, isCorrect, scoreDelta, nextCombo, elapsedMs);
    }
    // Solo practice auto-advance is handled cleanly inside the quiz useEffect above (no duplicate timer race)
  };

  const handleSendChatSubmit = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    sendTextChat(chatInput);
    setChatInput('');
  };

  return (
    <div className="w-full mx-auto space-y-4 sm:space-y-5 relative">
      {/* Floating Emote Reaction (Portaled cleanly below Header) */}
      {floatingEmote && (
        <ViewportFixedPortal>
          <div className="fixed top-[calc(env(safe-area-inset-top,0px)+82px)] md:top-[122px] left-1/2 -translate-x-1/2 z-[999935] pointer-events-none animate-toast-in">
            <div className="px-5 py-2.5 rounded-full bg-slate-900/95 border-2 border-pink-400 shadow-[0_0_30px_rgba(244,114,182,0.5)] flex items-center gap-2">
              <span className="text-3xl">{floatingEmote.emoji}</span>
              <span className="text-xs font-black text-pink-200">{floatingEmote.senderName}</span>
            </div>
          </div>
        </ViewportFixedPortal>
      )}

      {/* Pop-Quiz Modal sent from Partner (Viewport-centered Portal) */}
      {popQuiz && (
        <ViewportModalPortal
          zIndexClass="z-[999925]"
          backdropClassName="bg-slate-950/85 backdrop-blur-md"
        >
          <div className="viewport-modal-panel w-full max-w-md max-h-[90dvh] overflow-y-auto custom-scrollbar rounded-3xl bg-slate-900 border-2 border-cyan-400/70 p-6 shadow-2xl space-y-4 text-center">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 text-xs font-black">
              <Zap className="w-3.5 h-3.5" />
              <span>{popQuiz.fromName} đố nhanh bạn (+5⭐)!</span>
            </div>
            <div className="text-3xl sm:text-4xl font-black text-white">{popQuiz.prompt}</div>
            {popQuiz.subPrompt && <div className="text-sm font-mono-code text-cyan-300">{popQuiz.subPrompt}</div>}
            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const txt = popQuiz.audioText || popQuiz.prompt;
                  if (popQuiz.lang === 'zh') speakChineseWord(txt, '');
                  else speakEnglishInstant(txt);
                }}
                className="px-3 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/40 text-cyan-200 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Nghe {popQuiz.lang === 'zh' ? 'TQ' : 'Anh chuẩn'}</span>
              </button>
            </div>
            <div className="grid grid-cols-1 gap-2.5 pt-2">
              {popQuiz.options.map((opt, idx) => {
                const chosen = popQuizFeedback?.chosen === opt;
                const isAnswer = opt === popQuiz.correctAnswer;
                let cls = 'bg-slate-800/90 hover:bg-slate-700 border-white/10 text-white';
                if (popQuizFeedback) {
                  if (isAnswer) cls = 'bg-emerald-500/30 border-emerald-400 text-emerald-200';
                  else if (chosen) cls = 'bg-rose-500/30 border-rose-400 text-rose-200';
                }
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleAnswerPopQuiz(opt)}
                    className={`w-full px-4 py-3 rounded-2xl border-2 font-bold text-sm transition cursor-pointer ${cls}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>
        </ViewportModalPortal>
      )}

      {/* Hero Header Banner */}
      <section className="rounded-3xl border border-cyan-400/25 bg-gradient-to-br from-slate-900/95 via-indigo-950/70 to-slate-950/95 p-4 sm:p-6 shadow-2xl">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1.5 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 text-[11px] font-black uppercase tracking-wider">
              <Users className="w-3.5 h-3.5" />
              <span>Học Cùng &amp; Chơi Game 2–6 Người Thông Suốt Mọi Mạng</span>
            </div>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-black text-white font-heading">
              Phòng Học Nhóm &amp; Đấu Trường 2–6 Người Khác Máy 🌐
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mx-auto lg:mx-0">
              Kết nối đồng thời 2, 3 đến 6 máy tính hoặc điện thoại qua Cloudflare Edge Relay (chạy thông suốt 4G/5G/Wi-Fi) — cùng học từ vựng Anh–Trung, viết bảng chung, đấu Quiz tốc độ &amp; rủ bạn từ Chat Chung!
            </p>
          </div>

          {/* Connection Status Pill with Multi-Player Roster Chips */}
          <div className="flex flex-wrap items-center justify-center lg:justify-end gap-2">
            {isConnected ? (
              <div className="flex flex-col sm:flex-row items-center gap-2 px-4 py-2 rounded-2xl bg-emerald-500/15 border border-emerald-400/40 text-emerald-200">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
                  <div className="text-left">
                    <div className="text-xs font-black">
                      Phòng {roomState.roomCode} • {roomState.peerCount || 2} Người Đang Chơi
                    </div>
                    <div className="text-[10px] text-emerald-300/80 font-mono-code">
                      {roomState.latency > 0 ? `${roomState.latency}ms` : 'Online'} •{' '}
                      {roomState.transportMode === 'broadcast'
                        ? 'Cùng thiết bị'
                        : 'Cloudflare Edge 2–6 Người'}
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-1">
                  {(roomState.players || []).map((pl) => (
                    <span
                      key={pl.id}
                      className="px-2 py-0.5 rounded-full bg-slate-950/80 border border-emerald-300/35 text-[10px] font-black text-white whitespace-nowrap"
                    >
                      {pl.avatar || '🐼'} {pl.name}
                    </span>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={leaveRoom}
                  className="ml-1 p-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500 text-rose-200 hover:text-white transition cursor-pointer"
                  title="Rời phòng"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : isWaiting || isConnecting ? (
              <div className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-amber-500/15 border border-amber-400/40 text-amber-200 text-xs font-black">
                <RotateCw className="w-4 h-4 animate-spin text-amber-300" />
                <span>Phòng {roomState.roomCode} • Đang mở chờ bạn bè vào...</span>
                <button
                  type="button"
                  onClick={leaveRoom}
                  className="ml-1 px-2 py-0.5 rounded-lg bg-slate-900/80 text-rose-300 text-[10px] cursor-pointer"
                >
                  Hủy
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-slate-900/80 border border-white/10 text-slate-400 text-xs font-bold">
                <WifiOff className="w-4 h-4 text-slate-500" />
                <span>Chưa vào phòng • Tạo hoặc nhập mã để kết nối 2–6 máy</span>
              </div>
            )}
          </div>
        </div>

        {/* Even 4-Tab Sub-Navigation (2×2 mobile / 4×1 desktop) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-4 pt-4 border-t border-white/10">
          {[
            { id: 'lobby', label: 'Phòng 2–6 Người', icon: '🔗' },
            { id: 'study', label: 'Học & Viết Chung', icon: '📚' },
            { id: 'quiz', label: 'Đấu Quiz Nhóm', icon: '⚡' },
            { id: 'global_chat', label: 'Chat Chung Toàn Web', icon: '💬' }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                playClickSound();
                if (tab.id === 'global_chat') {
                  window.dispatchEvent(new CustomEvent('kids-open-community-chat', {
                    detail: { channel: 'multiplayer', roomInviteCode: roomState.roomCode || '' }
                  }));
                  return;
                }
                setSubView(tab.id);
              }}
              className={`arena-tactile-btn px-3 py-2.5 rounded-2xl text-xs sm:text-sm font-black transition flex items-center justify-center gap-2 cursor-pointer border whitespace-nowrap ${
                subView === tab.id
                  ? 'bg-gradient-to-r from-cyan-500/30 via-indigo-500/30 to-pink-500/30 border-cyan-300/70 text-white shadow-lg'
                  : 'bg-slate-900/75 border-white/10 text-slate-200 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <span>{tab.icon}</span>
              <span className="truncate">{tab.label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Main Content + Persistent Real-time Chat Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left/Center Main Area (8 cols on lg) */}
        <div className="lg:col-span-8 space-y-4">
          {/* ═══════════ VIEW 1: LOBBY & LAUNCHER ═══════════ */}
          {subView === 'lobby' && (
            <div className="space-y-4">
              {/* Profile Setup Card */}
              <div className="rounded-3xl border border-white/10 bg-slate-900/85 p-4 sm:p-5 space-y-3">
                <h2 className="text-sm sm:text-base font-black text-white flex items-center gap-2">
                  <span>🪪</span>
                  <span>1. Hồ Sơ Của Bạn Trên Máy Này</span>
                </h2>
                <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
                  <input
                    type="text"
                    value={playerName}
                    onChange={(e) => {
                      setPlayerName(e.target.value);
                      handleSaveProfile(e.target.value, playerAvatar);
                    }}
                    maxLength={24}
                    placeholder="Nhập tên hiển thị..."
                    className="flex-1 px-4 py-2.5 rounded-2xl bg-slate-950 border border-white/15 text-white text-sm font-bold focus:outline-none focus:border-cyan-400"
                  />
                  <div className="flex items-center gap-1.5 flex-wrap justify-center">
                    {AVATAR_CHOICES.map((av) => (
                      <button
                        key={av}
                        type="button"
                        onClick={() => {
                          setPlayerAvatar(av);
                          handleSaveProfile(playerName, av);
                        }}
                        className={`w-9 h-9 rounded-xl text-lg flex items-center justify-center transition cursor-pointer border ${
                          playerAvatar === av
                            ? 'bg-cyan-500/25 border-cyan-400 scale-110 shadow-md'
                            : 'bg-slate-950 border-white/10 hover:border-white/30'
                        }`}
                      >
                        {av}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Create or Join Room Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Host: Create Room */}
                <div className="rounded-3xl border border-cyan-400/30 bg-gradient-to-br from-slate-900/95 to-cyan-950/30 p-5 space-y-4 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
                        <Crown className="w-4 h-4 text-amber-300" />
                        Chủ Phòng (Máy 1)
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-200 text-[10px] font-bold">
                        Host
                      </span>
                    </div>
                    <h3 className="text-lg font-black text-white">Tạo Phòng Học &amp; Chơi Mới</h3>
                    <p className="text-xs text-slate-300">
                      Tạo mã phòng riêng (VD: STAR-782) rồi gửi mã hoặc link cho bạn ở máy khác để vào cùng học &amp; thi đấu.
                    </p>
                  </div>

                  {roomState.roomCode && roomState.role === 'host' ? (
                    <div className="space-y-2.5 bg-slate-950/80 rounded-2xl p-3.5 border border-cyan-400/30">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="text-[10px] text-slate-400 font-bold">MÃ PHÒNG CỦA BẠN</div>
                          <div className="text-2xl font-black font-mono-code text-cyan-300 tracking-wider">
                            {roomState.roomCode}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopy(roomState.roomCode, 'code')}
                          className="px-3 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/40 text-cyan-200 text-xs font-black flex items-center gap-1.5 cursor-pointer"
                        >
                          {copiedType === 'code' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedType === 'code' ? 'Đã Copy' : 'Copy Mã'}</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => handleCopy(inviteUrl, 'link')}
                          className="arena-tactile-btn w-full py-2 px-2.5 rounded-xl bg-indigo-500/25 hover:bg-indigo-500/40 border border-indigo-300/45 text-indigo-100 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          {copiedType === 'link' ? <Check className="w-3.5 h-3.5" /> : <Link2 className="w-3.5 h-3.5" />}
                          <span>{copiedType === 'link' ? 'Đã Copy Link!' : 'Copy Link Mời'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            window.dispatchEvent(
                              new CustomEvent('kids-open-community-chat', {
                                detail: { channel: 'multiplayer', roomInviteCode: roomState.roomCode }
                              })
                            )
                          }
                          className="arena-tactile-btn w-full py-2 px-2.5 rounded-xl bg-gradient-to-r from-pink-500/35 to-amber-500/35 hover:brightness-110 border border-amber-300/55 text-amber-100 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>Mời Qua Chat Chung</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={handleCreateRoom}
                      className="w-full py-3 rounded-2xl bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 font-black text-sm shadow-lg hover:scale-[1.02] active:scale-95 transition cursor-pointer flex items-center justify-center gap-2"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>Tạo Phòng Mới Ngay</span>
                    </button>
                  )}
                </div>

                {/* Guest: Join Room */}
                <form
                  onSubmit={handleJoinRoom}
                  className="rounded-3xl border border-pink-400/30 bg-gradient-to-br from-slate-900/95 to-pink-950/30 p-5 space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black uppercase tracking-wider text-pink-300 flex items-center gap-1.5">
                        <Wifi className="w-4 h-4" />
                        Khách Mời (Máy 2)
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-pink-500/15 text-pink-200 text-[10px] font-bold">
                        Guest
                      </span>
                    </div>
                    <h3 className="text-lg font-black text-white">Tham Gia Phòng Của Bạn</h3>
                    <p className="text-xs text-slate-300">
                      Nhập mã phòng do bạn ở máy 1 cung cấp (ví dụ: <span className="font-mono-code text-pink-300">STAR-782</span>) để kết nối ngay lập tức.
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    <input
                      type="text"
                      value={joinCodeInput}
                      onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                      placeholder="Nhập mã phòng (VD: STAR-782)"
                      className="w-full px-4 py-3 rounded-2xl bg-slate-950 border border-pink-400/35 text-center font-mono-code text-base font-black text-white uppercase tracking-widest focus:outline-none focus:border-pink-400"
                    />
                    <button
                      type="submit"
                      className="w-full py-3 rounded-2xl bg-gradient-to-r from-pink-500 to-purple-600 text-white font-black text-sm shadow-lg hover:scale-[1.02] active:scale-95 transition cursor-pointer flex items-center justify-center gap-2"
                    >
                      <Users className="w-4 h-4" />
                      <span>Vào Phòng Ngay 🚀</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* 4 Shared Activities Launcher */}
              <div className="rounded-3xl border border-white/10 bg-slate-900/85 p-5 space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <h2 className="text-sm sm:text-base font-black text-white flex items-center gap-2">
                    <span>🎯</span>
                    <span>Chọn Hoạt Động Học &amp; Chơi Cùng Nhau</span>
                  </h2>
                  {isConnected && (
                    <span className="text-[11px] font-bold text-emerald-300">
                      ✅ Bấm vào game sẽ tự động mời cả 2 máy cùng sang!
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setSubView('study');
                      if (isConnected) realtimeGameService.sendCoStudySync({ subView: 'study' });
                    }}
                    className="p-4 rounded-2xl bg-slate-950/80 hover:bg-slate-800/90 border border-cyan-400/30 text-left space-y-1.5 transition cursor-pointer group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-2xl">📚</span>
                      <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-black">
                        Học &amp; Bảng Vẽ
                      </span>
                    </div>
                    <div className="font-black text-white text-sm group-hover:text-cyan-300 transition">
                      Học Từ Vựng &amp; Viết Chữ Chung
                    </div>
                    <div className="text-xs text-slate-400">
                      Đồng bộ thẻ Anh/Trung, nghe phát âm chung, đố nhanh &amp; viết bảng trắng Mễ Tự Cách real-time.
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setSubView('quiz');
                      if (isConnected) realtimeGameService.sendCoStudySync({ subView: 'quiz' });
                    }}
                    className="p-4 rounded-2xl bg-slate-950/80 hover:bg-slate-800/90 border border-amber-400/30 text-left space-y-1.5 transition cursor-pointer group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-2xl">⚡</span>
                      <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-black">
                        Đấu Tốc Độ
                      </span>
                    </div>
                    <div className="font-black text-white text-sm group-hover:text-amber-300 transition">
                      Đấu Trường Quiz Tốc Độ 2 Máy
                    </div>
                    <div className="text-xs text-slate-400">
                      Tranh tài phản xạ 10 câu hỏi song ngữ Anh–Trung, cộng điểm tốc độ &amp; combo trực tiếp.
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      navigateTogether('memory_game', 'en_memory', { label: 'Game Lật Thẻ Tiếng Anh 3D' });
                    }}
                    className="p-4 rounded-2xl bg-slate-950/80 hover:bg-slate-800/90 border border-pink-400/30 text-left space-y-1.5 transition cursor-pointer group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-2xl">🃏</span>
                      <span className="px-2 py-0.5 rounded-full bg-pink-500/20 text-pink-300 text-[10px] font-black">
                        PvP Tiếng Anh
                      </span>
                    </div>
                    <div className="font-black text-white text-sm group-hover:text-pink-300 transition">
                      Lật Thẻ Trí Nhớ Tiếng Anh 3D
                    </div>
                    <div className="text-xs text-slate-400">
                      Luân phiên lật thẻ ghép cặp từ vựng Tiếng Anh 3D giữa 2 máy đang kết nối.
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      navigateTogether('super_arena', 'super_arena', { label: 'Siêu Trí Tuệ & 8 Siêu Game 3D' });
                    }}
                    className="p-4 rounded-2xl bg-slate-950/80 hover:bg-slate-800/90 border border-rose-400/30 text-left space-y-1.5 transition cursor-pointer group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-2xl">🧠</span>
                      <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-black">
                        Đấu Trường Song Ngữ
                      </span>
                    </div>
                    <div className="font-black text-white text-sm group-hover:text-rose-300 transition">
                      Siêu Trí Tuệ &amp; 8 Siêu Game 3D
                    </div>
                    <div className="text-xs text-slate-400">
                      Cùng chinh phục 26,000+ bài tập Anh – Trung, Cờ Tỉ Phú &amp; Đấu Trường 300 ải.
                    </div>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ═══════════ VIEW 2: CO-STUDY FLASHCARDS & LIVE WHITEBOARD ═══════════ */}
          {subView === 'study' && (
            <div className="space-y-4">
              {/* Controls Bar */}
              <div className="rounded-3xl border border-white/10 bg-slate-900/90 p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => {
                      setStudyLang('en');
                      setStudyLevel('all');
                      setStudyIndex(0);
                      syncStudyState({ studyLang: 'en', studyLevel: 'all', studyIndex: 0 });
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-black cursor-pointer border transition ${
                      studyLang === 'en'
                        ? 'bg-cyan-500/25 border-cyan-400 text-white'
                        : 'bg-slate-950 border-white/10 text-slate-400'
                    }`}
                  >
                    🇬🇧 Tiếng Anh 3D
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setStudyLang('zh');
                      setStudyLevel('all');
                      setStudyIndex(0);
                      syncStudyState({ studyLang: 'zh', studyLevel: 'all', studyIndex: 0 });
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-black cursor-pointer border transition ${
                      studyLang === 'zh'
                        ? 'bg-rose-500/25 border-rose-400 text-white'
                        : 'bg-slate-950 border-white/10 text-slate-400'
                    }`}
                  >
                    🇨🇳 Tiếng Trung HSK
                  </button>

                  <select
                    value={studyLevel}
                    onChange={(e) => {
                      setStudyLevel(e.target.value);
                      setStudyIndex(0);
                      syncStudyState({ studyLevel: e.target.value, studyIndex: 0 });
                    }}
                    className="px-3 py-1.5 rounded-xl bg-slate-950 border border-white/15 text-xs font-bold text-slate-200 focus:outline-none"
                  >
                    <option value="all">Tất cả cấp độ</option>
                    {studyLang === 'en'
                      ? ['L1', 'L2', 'L3', 'L4', 'L5', 'L6'].map((lvl) => (
                          <option key={lvl} value={lvl}>Cấp {lvl}</option>
                        ))
                      : ['1', '2', '3', '4', '5', '6'].map((hsk) => (
                          <option key={hsk} value={hsk}>HSK {hsk}</option>
                        ))}
                  </select>
                </div>

                <div className="flex items-center gap-3 text-[11px] font-bold text-slate-300">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={autoPlayRemoteAudio}
                      onChange={(e) => setAutoPlayRemoteAudio(e.target.checked)}
                      className="accent-cyan-400"
                    />
                    <span>Nghe chung audio</span>
                  </label>
                  {roomState.role === 'host' && (
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={allowGuestControl}
                        onChange={(e) => {
                          setAllowGuestControl(e.target.checked);
                          syncStudyState({ allowGuestControl: e.target.checked });
                        }}
                        className="accent-pink-400"
                      />
                      <span>Bạn cùng chuyển thẻ</span>
                    </label>
                  )}
                </div>
              </div>

              {/* Synchronized Flashcard Display */}
              {activeWord && (
                <div className="rounded-3xl border-2 border-cyan-400/35 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/60 p-5 sm:p-7 shadow-2xl space-y-4">
                  <div className="flex items-center justify-between text-xs text-slate-400 font-bold">
                    <span>
                      Thẻ {(studyIndex % studyWords.length) + 1} / {studyWords.length}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-cyan-300">
                      {studyLang === 'zh' ? `HSK ${activeWord.hsk ?? activeWord.hskLevel ?? 1}` : activeWord.level || 'L1'}
                    </span>
                  </div>

                  <div
                    onClick={() => {
                      const next = !isCardFlipped;
                      setIsCardFlipped(next);
                      if (canControlStudy) syncStudyState({ isCardFlipped: next });
                    }}
                    className="min-h-[210px] rounded-3xl bg-slate-950/80 border border-white/10 p-6 flex flex-col items-center justify-center text-center space-y-3 cursor-pointer hover:border-cyan-400/40 transition"
                  >
                    {!isCardFlipped ? (
                      <>
                        <div className="text-5xl sm:text-6xl">
                          {studyLang === 'en' ? (
                            <VocabSmartIcon item={activeWord} word={activeWord.word} image={activeWord.image} size={64} />
                          ) : (
                            <span className="font-black text-white">{activeWord.hanziClean || activeWord.hanzi}</span>
                          )}
                        </div>
                        <div className="text-2xl sm:text-4xl font-black text-white tracking-wide">
                          {studyLang === 'en' ? activeWord.word : activeWord.pinyin}
                        </div>
                        <div className="text-sm font-mono-code text-cyan-300">
                          {studyLang === 'en' ? activeWord.ipa : activeWord.hanViet || ''}
                        </div>
                        <span className="text-[11px] text-slate-400 pt-1">
                          👆 Bấm vào thẻ để lật xem nghĩa (đồng bộ 2 máy)
                        </span>
                      </>
                    ) : (
                      <>
                        <div className="text-xs font-black uppercase tracking-wider text-emerald-300">
                          Nghĩa Tiếng Việt
                        </div>
                        <div className="text-2xl sm:text-3xl font-black text-white">
                          {activeWord.meaning}
                        </div>
                        {activeWord.example && (
                          <div className="max-w-lg text-xs sm:text-sm text-slate-300 bg-slate-900/90 px-4 py-2.5 rounded-2xl border border-white/10">
                            💬 {activeWord.example}
                          </div>
                        )}
                        <span className="text-[11px] text-slate-400 pt-1">
                          👆 Bấm lại để quay về mặt trước
                        </span>
                      </>
                    )}
                  </div>

                  {/* Card Actions */}
                  <div className="flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleChangeWord(-1)}
                      className="px-4 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Trước</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleSpeakTogether}
                      className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-xs font-black flex items-center gap-1.5 shadow-lg hover:scale-105 transition cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4" />
                      <span>Đọc Chung 🔊</span>
                    </button>

                    {isConnected && (
                      <button
                        type="button"
                        onClick={handleSendPopQuiz}
                        className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 text-xs font-black flex items-center gap-1.5 shadow-lg hover:scale-105 transition cursor-pointer"
                      >
                        <Zap className="w-4 h-4" />
                        <span>Đố Bạn Từ Này!</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleChangeWord(1)}
                      className="px-4 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>Tiếp</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* Shared Live Whiteboard / Hanzi Writing Pad */}
              <div className="rounded-3xl border border-white/10 bg-slate-900/90 p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Palette className="w-4 h-4 text-pink-400" />
                    <h3 className="text-sm font-black text-white">
                      Bảng Viết &amp; Tập Vẽ Chung 2 Máy (Live Sync)
                    </h3>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <div className="flex items-center gap-1">
                      {WHITEBOARD_COLORS.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setBrushColor(c.hex)}
                          className={`w-6 h-6 rounded-full border-2 cursor-pointer transition ${
                            brushColor === c.hex ? 'border-white scale-110' : 'border-transparent opacity-70'
                          }`}
                          style={{ backgroundColor: c.hex }}
                          title={c.label}
                        />
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowMiGrid((v) => !v)}
                      className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border cursor-pointer flex items-center gap-1 ${
                        showMiGrid
                          ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200'
                          : 'bg-slate-950 border-white/10 text-slate-400'
                      }`}
                    >
                      <Grid className="w-3 h-3" />
                      <span>Lưới Ô</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleClearWhiteboard}
                      className="px-2.5 py-1 rounded-xl bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/40 text-rose-200 text-[11px] font-bold cursor-pointer flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Xóa Bảng</span>
                    </button>
                  </div>
                </div>

                <div className="relative w-full h-56 sm:h-64 rounded-2xl bg-slate-950 border border-white/15 overflow-hidden touch-none">
                  {showMiGrid && (
                    <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-20" viewBox="0 0 100 100" preserveAspectRatio="none">
                      <line x1="50" y1="0" x2="50" y2="100" stroke="#38bdf8" strokeDasharray="2,2" strokeWidth="0.6" />
                      <line x1="0" y1="50" x2="100" y2="50" stroke="#38bdf8" strokeDasharray="2,2" strokeWidth="0.6" />
                      <line x1="0" y1="0" x2="100" y2="100" stroke="#f472b6" strokeDasharray="2,2" strokeWidth="0.4" />
                      <line x1="100" y1="0" x2="0" y2="100" stroke="#f472b6" strokeDasharray="2,2" strokeWidth="0.4" />
                    </svg>
                  )}
                  <canvas
                    ref={canvasRef}
                    width={800}
                    height={360}
                    onMouseDown={handlePointerDown}
                    onMouseMove={handlePointerMove}
                    onMouseUp={handlePointerUp}
                    onMouseLeave={handlePointerUp}
                    onTouchStart={handlePointerDown}
                    onTouchMove={handlePointerMove}
                    onTouchEnd={handlePointerUp}
                    className="relative z-10 w-full h-full cursor-crosshair block"
                  />
                </div>
              </div>
            </div>
          )}

          {/* ═══════════ VIEW 3: LIVE SPEED QUIZ BATTLE ═══════════ */}
          {subView === 'quiz' && (
            <div className="rounded-[22px] sm:rounded-3xl border border-amber-400/30 bg-slate-900/90 p-3.5 sm:p-6 space-y-4 sm:space-y-5 shadow-2xl">
              {quizPhase === 'setup' && (
                <div className="space-y-5 text-center max-w-lg mx-auto">
                  <div className="text-5xl">⚡🏆⚡</div>
                  <h2 className="text-xl sm:text-2xl font-black text-white">
                    Đấu Trường Quiz Tốc Độ 2 Máy
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-300">
                    Cả 2 máy cùng trả lời bộ câu hỏi giống hệt nhau. Ai bấm đúng nhanh hơn được cộng điểm tốc độ &amp; chuỗi Combo!
                  </p>

                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'en', label: '🇬🇧 Tiếng Anh' },
                      { id: 'zh', label: '🇨🇳 Tiếng Trung' },
                      { id: 'both', label: '🌏 Song Ngữ' }
                    ].map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setQuizLangMode(m.id)}
                        className={`py-2.5 px-2 rounded-2xl text-xs font-black border cursor-pointer transition ${
                          quizLangMode === m.id
                            ? 'bg-amber-400/20 border-amber-400 text-amber-200'
                            : 'bg-slate-950 border-white/10 text-slate-400'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center justify-center gap-2">
                    {[5, 10, 15].map((cnt) => (
                      <button
                        key={cnt}
                        type="button"
                        onClick={() => setQuizCount(cnt)}
                        className={`px-4 py-2 rounded-xl text-xs font-black border cursor-pointer ${
                          quizCount === cnt
                            ? 'bg-cyan-500/25 border-cyan-400 text-cyan-200'
                            : 'bg-slate-950 border-white/10 text-slate-400'
                        }`}
                      >
                        {cnt} Câu
                      </button>
                    ))}
                  </div>

                  {isConnected && roomState.role === 'guest' ? (
                    <div className="p-4 rounded-2xl bg-slate-950 border border-amber-400/30 text-amber-200 text-xs font-bold">
                      ⏳ Đang chờ Chủ phòng ({roomState.opponentInfo?.name || 'Host'}) bấm Bắt Đầu trận đấu...
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={handleStartQuizBattle}
                      className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-500 to-pink-500 text-slate-950 font-black text-sm shadow-xl hover:scale-[1.02] active:scale-95 transition cursor-pointer flex items-center justify-center gap-2"
                    >
                      <Play className="w-4 h-4 fill-current" />
                      <span>{isConnected ? 'Bắt Đầu Đấu 2 Máy Ngay!' : 'Chơi Thử / Tự Luyện Tốc Độ'}</span>
                    </button>
                  )}
                </div>
              )}

              {quizPhase === 'playing' && currentQuestion && (
                <div className="space-y-4">
                  {/* Live Scoreboard Header */}
                  <div className="grid grid-cols-3 items-center gap-2 bg-slate-950/90 rounded-2xl p-3 border border-white/10">
                    <div className="text-left">
                      <div className="text-[11px] text-cyan-300 font-black truncate">
                        {playerAvatar} {playerName}
                      </div>
                      <div className="text-lg font-black text-white font-mono-code">
                        {myQuizScore} <span className="text-[10px] text-amber-300">{myQuizCombo > 1 ? `🔥x${myQuizCombo}` : ''}</span>
                      </div>
                    </div>

                    <div className="text-center">
                      <div className="text-[10px] text-slate-400 font-bold">
                        Câu {currentQIdx + 1}/{quizQuestions.length}
                      </div>
                      <div className={`text-xl font-black font-mono-code ${qTimeLeft <= 4 ? 'text-rose-400 animate-pulse' : 'text-amber-300'}`}>
                        {qTimeLeft}s
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-[11px] text-pink-300 font-black truncate">
                        {isConnected ? `${roomState.opponentInfo?.avatar || '🐼'} ${roomState.opponentInfo?.name || 'Đối thủ'}` : '🤖 Mục tiêu'}
                      </div>
                      <div className="text-lg font-black text-white font-mono-code">
                        {isConnected ? peerQuizScore : '---'}
                      </div>
                    </div>
                  </div>

                  {/* Question Card */}
                  <div className="rounded-[22px] sm:rounded-3xl bg-slate-950/80 border border-white/10 p-4 sm:p-6 text-center space-y-2">
                    <div className="flex items-center justify-center gap-2">
                      <span className="text-3xl">{currentQuestion.emoji}</span>
                      {currentQuestion.registerLabel && (
                        <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-400/40 text-indigo-200 text-[11px] font-black">
                          {currentQuestion.registerLabel}
                        </span>
                      )}
                    </div>
                    <div
                      onClick={() => {
                        const txt = currentQuestion.audioText || currentQuestion.prompt;
                        if (currentQuestion.lang === 'zh') speakChineseWord(txt, '');
                        else speakEnglishInstant(txt);
                      }}
                      className={`${currentQuestion.isUniversal2000 ? 'text-lg sm:text-2xl leading-snug' : 'text-2xl sm:text-4xl'} font-black text-white cursor-pointer hover:text-cyan-200 transition-colors`}
                      title="Chạm để nghe phát âm chuẩn ngay lập tức"
                    >
                      {currentQuestion.prompt}
                    </div>
                    {currentQuestion.subPrompt && (
                      <div className="text-xs sm:text-sm font-mono-code text-cyan-300">{currentQuestion.subPrompt}</div>
                    )}
                    <div className="flex items-center justify-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          const txt = currentQuestion.audioText || currentQuestion.prompt;
                          if (currentQuestion.lang === 'zh') speakChineseWord(txt, '');
                          else speakEnglishInstant(txt);
                        }}
                        className="px-3 py-1 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/40 text-cyan-200 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>Nghe {currentQuestion.lang === 'zh' ? 'TQ' : 'Anh chuẩn'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const txt = currentQuestion.audioText || currentQuestion.prompt;
                          if (currentQuestion.lang === 'zh') speakChineseWord(txt, '', { slow: true });
                          else speakEnglishInstant(txt, { slow: true, rate: 0.72 });
                        }}
                        className="px-2.5 py-1 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/35 text-sky-200 text-xs font-black cursor-pointer"
                      >
                        🐢 0.7x
                      </button>
                    </div>
                    {(myQuizAnswer !== null || qTimeLeft === 0) && currentQuestion.explain && (
                      <div className="mt-2 px-3 py-2 rounded-xl bg-cyan-500/10 border border-cyan-400/30 text-xs text-cyan-100 text-left">
                        💡 <strong>Giải thích:</strong> {currentQuestion.explain}
                      </div>
                    )}
                    {isConnected && (
                      <div className="text-[11px] font-bold pt-1 text-slate-400">
                        {peerQuizStatus?.answered
                          ? `⚡ ${roomState.opponentInfo?.name || 'Đối thủ'} đã chọn đáp án!`
                          : '⏳ Đối thủ đang suy nghĩ...'}
                      </div>
                    )}
                  </div>

                  {/* 4 Options */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {currentQuestion.options.map((opt, idx) => {
                      const reveal = myQuizAnswer !== null || qTimeLeft === 0;
                      const isCorrect = opt === currentQuestion.correctAnswer;
                      const isChosen = opt === myQuizAnswer;
                      let cls = 'bg-slate-800/90 hover:bg-slate-700 border-white/10 text-white';
                      if (reveal) {
                        if (isCorrect) cls = 'bg-emerald-500/30 border-emerald-400 text-emerald-200';
                        else if (isChosen) cls = 'bg-rose-500/30 border-rose-400 text-rose-200';
                        else cls = 'bg-slate-900/50 border-white/5 text-slate-500';
                      }
                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={reveal}
                          onClick={() => handleChooseQuizAnswer(opt)}
                          className={`p-4 rounded-2xl border-2 font-bold text-sm text-left transition cursor-pointer ${cls}`}
                        >
                          <span className="inline-block w-6 font-mono-code text-cyan-300">{String.fromCharCode(65 + idx)}.</span>
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {quizPhase === 'finished' && (
                <div className="text-center space-y-4 py-4">
                  <div className="text-6xl">🏆</div>
                  <h2 className="text-2xl font-black text-white">
                    {!isConnected
                      ? `Hoàn Thành! Điểm của bạn: ${myQuizScore}`
                      : myQuizScore > peerQuizScore
                      ? `🎉 ${playerName} Chiến Thắng!`
                      : myQuizScore < peerQuizScore
                      ? `👏 ${roomState.opponentInfo?.name || 'Đối thủ'} Thắng Trận Này!`
                      : '🤝 Hòa Nhau Siêu Kịch Tính!'}
                  </h2>
                  <div className="flex items-center justify-center gap-6 text-sm font-black">
                    <div className="px-4 py-2 rounded-2xl bg-cyan-500/15 border border-cyan-400/40 text-cyan-200">
                      {playerAvatar} {playerName}: {myQuizScore}đ
                    </div>
                    {isConnected && (
                      <div className="px-4 py-2 rounded-2xl bg-pink-500/15 border border-pink-400/40 text-pink-200">
                        {roomState.opponentInfo?.avatar || '🐼'} {roomState.opponentInfo?.name || 'Đối thủ'}: {peerQuizScore}đ
                      </div>
                    )}
                  </div>
                  <div className="flex items-center justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setQuizPhase('setup')}
                      className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-black text-xs cursor-pointer"
                    >
                      🔄 Chơi Trận Mới
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Sidebar: Live Chat & Stickers (4 cols on lg) */}
        <aside className="lg:col-span-4 rounded-3xl border border-white/10 bg-slate-900/90 p-4 flex flex-col h-[460px] lg:h-[560px]">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <MessageCircle className="w-4 h-4 text-cyan-300" />
              <h3 className="text-sm font-black text-white">Trò Chuyện &amp; Cổ Vũ 2 Máy</h3>
            </div>
            <span className="text-[10px] font-bold text-slate-400">
              {isConnected ? '🟢 Live' : 'Offline'}
            </span>
          </div>

          {/* Messages Stream */}
          <div className="flex-1 overflow-y-auto py-3 space-y-2 pr-1 custom-scrollbar">
            {chatMessages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-xs text-slate-500 px-4 space-y-2">
                <Smile className="w-8 h-8 text-slate-600" />
                <p>Kết nối 2 máy để nhắn tin, gửi sticker và học cùng nhau theo thời gian thực!</p>
              </div>
            ) : (
              chatMessages.map((m) => {
                if (m.kind === 'system') {
                  return (
                    <div key={m.id} className="text-center text-[11px] text-cyan-300/90 bg-cyan-500/10 border border-cyan-400/20 rounded-xl px-2.5 py-1.5">
                      {m.text}
                    </div>
                  );
                }
                const isSelf = m.kind === 'self';
                return (
                  <div key={m.id} className={`flex flex-col ${isSelf ? 'items-end' : 'items-start'}`}>
                    <span className="text-[10px] text-slate-400 mb-0.5 px-1">
                      {m.senderAvatar} {m.senderName} • {m.timestamp}
                    </span>
                    <div
                      className={`max-w-[85%] px-3 py-2 rounded-2xl text-xs font-semibold break-words ${
                        isSelf
                          ? 'bg-gradient-to-r from-cyan-600 to-indigo-600 text-white rounded-br-sm'
                          : 'bg-slate-800 text-slate-100 border border-white/10 rounded-bl-sm'
                      }`}
                    >
                      {m.text}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Quick Emotes & Stickers */}
          <div className="pt-2 border-t border-white/10 space-y-2">
            <div className="grid grid-cols-6 gap-1">
              {['❤️', '🔥', '👏', '😂', '🎉', '🌟'].map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => sendEmote(em)}
                  className="px-2 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-white/10 text-sm cursor-pointer transition active:scale-90 text-center"
                  title="Thả cảm xúc bay"
                >
                  {em}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1">
              {QUICK_STICKERS.map((st, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => sendQuickChat(st)}
                  className="px-2 py-1 rounded-lg bg-slate-800/80 hover:bg-slate-700 border border-white/10 text-[10px] font-bold text-slate-200 whitespace-nowrap cursor-pointer"
                >
                  {st.emoji} {st.text}
                </button>
              ))}
            </div>

            <form onSubmit={handleSendChatSubmit} className="flex items-center gap-1.5">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder={isConnected ? 'Nhắn tin cho bạn...' : 'Nhắn thử tin nhắn...'}
                className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-white/15 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
              <button
                type="submit"
                className="p-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 cursor-pointer transition"
                title="Gửi tin nhắn"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </aside>
      </div>
    </div>
  );
}
