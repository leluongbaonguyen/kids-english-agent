import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ClipboardPaste,
  Clock,
  Copy,
  Download,
  Edit3,
  Eye,
  EyeOff,
  FileText,
  FolderOpen,
  GraduationCap,
  HelpCircle,
  Link2,
  Loader2,
  Mic,
  MicOff,
  Pause,
  Play,
  Plus,
  Printer,
  Radio,
  Repeat,
  RotateCcw,
  Save,
  Search,
  SlidersHorizontal,
  Sparkles,
  Square,
  Subtitles,
  Trash2,
  Upload,
  Video,
  Volume2,
  X,
  ArrowUp,
  ArrowDown,
  Files,
  Library,
  Languages,
  Globe,
  BookmarkPlus,
  SkipBack,
  SkipForward,
} from 'lucide-react';
import { loadSqliteVideoLessons } from '../services/sqliteDataClient.js';
import { apiRequest } from '../services/apiClient.js';
import {
  speakWord,
  speakChineseWord,
  stopSpeaking,
} from '../services/nativeSpeechEngine.js';
import { registerSubsystem, markSubsystemActive } from '../services/resourceLifecycleManager.js';
import { isAutopilotFeatureActive, saveAutopilotResume } from '../services/systemAutopilotEngine.js';
import { startUniversalSpeechCapture } from '../services/speechCaptureEngine.js';
import {
  VIDEO_DOCS_STORAGE_KEY,
  MAX_STORAGE_BYTES,
  extractYouTubeId,
  extractDirectMediaUrl,
  extractWavChunksFromMediaFile,
  encodePcmToWavBase64,
  downsamplePcmTo16k,
  tokenizeSubtitleLine,
  scoreShadowingSpeech,
  formatTimestamp,
  parseTimestamp,
  createEmptyLine,
  parseTranscriptText,
  buildClozeTokens,
  createNewStudyDoc,
  createStudyDocFromLibraryVideo,
  loadSavedVideoDocs,
  saveVideoDoc,
  deleteVideoDoc,
  duplicateVideoDoc,
  consumeVideoComposerHandoff,
  parseAiStudyGuideJson,
  buildStudyDocFilename,
  exportStudyDocToMarkdown,
  exportStudyDocToWordHtml,
  exportStudyDocToSrt,
  exportStudyDocToText,
  triggerTextDownload,
  getUtf8ByteLength,
} from '../services/videoComposerService.js';

const SPEED_OPTIONS = [0.5, 0.75, 1, 1.25, 1.5, 2];
const YOUTUBE_ORIGIN = 'https://www.youtube.com';

function getSpeechRecognitionCtor() {
  if (typeof window === 'undefined') return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

function mergeAutoStudyIntoDoc(prev, autoStudy) {
  if (!autoStudy) return prev;
  const existingWords = new Set((prev.vocabulary || []).map((v) => String(v.word || '').trim().toLowerCase()));
  const nextVocab = [
    ...(prev.vocabulary || []),
    ...(Array.isArray(autoStudy.vocabulary) ? autoStudy.vocabulary : []).filter(
      (v) => v?.word && !existingWords.has(String(v.word).trim().toLowerCase())
    ),
  ];
  const existingPatterns = new Set((prev.grammar || []).map((g) => String(g.pattern || '').trim().toLowerCase()));
  const nextGrammar = [
    ...(prev.grammar || []),
    ...(Array.isArray(autoStudy.grammar) ? autoStudy.grammar : []).filter(
      (g) => g?.pattern && !existingPatterns.has(String(g.pattern).trim().toLowerCase())
    ),
  ];
  const nextQuiz =
    Array.isArray(autoStudy.quiz) && autoStudy.quiz.length > 0
      ? autoStudy.quiz
      : prev.quiz || [];
  return {
    ...prev,
    vocabulary: nextVocab,
    grammar: nextGrammar,
    quiz: nextQuiz,
  };
}

export default function VideoTranscriptStudioPage({ addToast, onNavigateTab }) {
  const initialBootRef = useRef(null);
  if (initialBootRef.current === null) {
    const handoff = consumeVideoComposerHandoff();
    if (handoff) {
      initialBootRef.current = { doc: createStudyDocFromLibraryVideo(handoff), shouldAutoExtract: Boolean(handoff.youtubeId) };
    } else {
      const existing = loadSavedVideoDocs();
      if (existing.length > 0) {
        const first = existing[0];
        const needsExtract = Boolean(first.youtubeId && first.sourceType === 'youtube' && (first.lines?.length || 0) <= 3);
        initialBootRef.current = { doc: first, shouldAutoExtract: needsExtract };
      } else {
        const starter = createNewStudyDoc({
          title: 'Luyện Phát Âm Chuẩn 44 Âm IPA — Anh Anh (British English)',
          youtubeId: 'Lpig0AEHZ0E',
          lang: 'en',
          level: 'A0–A1 • Nền Tảng',
          channel: 'English pronunciation with Ms. Vi'
        });
        initialBootRef.current = { doc: starter, shouldAutoExtract: Boolean(starter.youtubeId) };
      }
    }
  }

  const [libraryVideos, setLibraryVideos] = useState([]);
  useEffect(() => {
    let cancelled = false;
    loadSqliteVideoLessons().then((res) => {
      if (!cancelled && Array.isArray(res?.items)) setLibraryVideos(res.items);
    });
    return () => { cancelled = true; };
  }, []);

  const [savedDocs, setSavedDocs] = useState(() => loadSavedVideoDocs());
  const [doc, setDoc] = useState(() => initialBootRef.current.doc);

  const [isDirty, setIsDirty] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState('');
  const [showDocsDrawer, setShowDocsDrawer] = useState(false);
  const [showMetaFields, setShowMetaFields] = useState(false);
  const [docsSearch, setDocsSearch] = useState('');
  const [docsLangFilter, setDocsLangFilter] = useState('all');

  // Source import controls
  const [importMode, setImportMode] = useState(() =>
    doc.sourceType === 'local' ? 'local' : doc.sourceType === 'direct' ? 'direct' : 'youtube'
  );
  const [ytInput, setYtInput] = useState(() => (doc.youtubeId ? `https://www.youtube.com/watch?v=${doc.youtubeId}` : ''));
  const [directUrlInput, setDirectUrlInput] = useState(() => doc.directMediaUrl || '');
  const [loadingMeta, setLoadingMeta] = useState(false);
  const [metaNotice, setMetaNotice] = useState('');
  const [availableTracks, setAvailableTracks] = useState([]);
  const [activeTrackLang, setActiveTrackLang] = useState('');
  const [targetLang, setTargetLang] = useState('vi');
  const [isTranslatingLines, setIsTranslatingLines] = useState(false);
  const [isTranscribingLocal, setIsTranscribingLocal] = useState(false);
  const [isTabWhisperLive, setIsTabWhisperLive] = useState(false);

  // Unified Real-Time Video Player State (works identically for YouTube, Local MP4 & Direct MP4!)
  const [localBlobUrl, setLocalBlobUrl] = useState('');
  const [localIsAudio, setLocalIsAudio] = useState(false);
  const [isPlayerMounted, setIsPlayerMounted] = useState(() => Boolean(doc.youtubeId));
  const [playbackRate, setPlaybackRate] = useState(1);
  const [playerCurrentSec, setPlayerCurrentSec] = useState(0);
  const [playerDurationSec, setPlayerDurationSec] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [ytApiReady, setYtApiReady] = useState(false);
  const [activeCueId, setActiveCueId] = useState('');
  const [loopCueId, setLoopCueId] = useState('');
  const [autoPauseCue, setAutoPauseCue] = useState(false);
  const [autoScrollTranscript, setAutoScrollTranscript] = useState(true);
  const [showOverlaySubOnVideo, setShowOverlaySubOnVideo] = useState(true);

  // Transcript Reader vs Editor Mode
  const [transcriptViewMode, setTranscriptViewMode] = useState('reader'); // 'reader' | 'edit'
  const [lineSearch, setLineSearch] = useState('');
  const [compactLines, setCompactLines] = useState(false);

  // Click-a-Word Instant Bilingual Dictionary
  const [wordLookup, setWordLookup] = useState(null); // { word, meaning, phonetic, loading, contextLine }
  const wordCacheRef = useRef(new Map());

  // Shadowing Pronunciation Scorer per Cue
  const [shadowingCueId, setShadowingCueId] = useState('');
  const [shadowingScores, setShadowingScores] = useState({}); // { [lineId]: { score, spoken } }

  // Library quick picker
  const [libSearch, setLibSearch] = useState('');
  const [libLang, setLibLang] = useState('all');

  // Bulk transcript paste modal/panel
  const [showPastePanel, setShowPastePanel] = useState(false);
  const [rawPasteText, setRawPasteText] = useState('');
  const [pasteMode, setPasteMode] = useState('replace');

  // Live voice dictation (Web Speech API)
  const [dictationLang, setDictationLang] = useState('en-US');
  const [isDictating, setIsDictating] = useState(false);
  const [interimText, setInterimText] = useState('');
  const speechSupported = useMemo(() => Boolean(getSpeechRecognitionCtor()), []);

  // AI composer state
  const [isAiComposing, setIsAiComposing] = useState(false);
  const [aiError, setAiError] = useState('');

  // Right-hand workspace tabs
  const [activeTab, setActiveTab] = useState('transcript'); // 'transcript' | 'guide' | 'vocab' | 'practice' | 'export' | 'library'
  const [showPhonetic, setShowPhonetic] = useState(true);
  const [showTranslation, setShowTranslation] = useState(true);
  const [showNotes, setShowNotes] = useState(true);
  const [largeReadingFont, setLargeReadingFont] = useState(false);

  // Practice (Cloze + Quiz)
  const [clozeRatio, setClozeRatio] = useState(0.28);
  const [revealedBlanks, setRevealedBlanks] = useState({});
  const [quizAnswers, setQuizAnswers] = useState({});

  // Refs
  const mediaRef = useRef(null);
  const ytIframeRef = useRef(null);
  const localFileObjRef = useRef(null);
  const subtitleFileRef = useRef(null);
  const localMediaFileRef = useRef(null);
  const jsonImportRef = useRef(null);
  const recognitionRef = useRef(null);
  const shadowingRecRef = useRef(null);
  const tabCaptureCleanupRef = useRef(null);
  const transcriptItemRefs = useRef(new Map());
  const lastAutoPausedCueRef = useRef('');
  const playerCurrentSecRef = useRef(0);
  const docRef = useRef(doc);
  const loopCueIdRef = useRef(loopCueId);
  const autoPauseCueRef = useRef(autoPauseCue);
  const autoExtractedOnceRef = useRef(false);

  useEffect(() => { playerCurrentSecRef.current = playerCurrentSec; }, [playerCurrentSec]);
  useEffect(() => { docRef.current = doc; }, [doc]);
  useEffect(() => { loopCueIdRef.current = loopCueId; }, [loopCueId]);
  useEffect(() => { autoPauseCueRef.current = autoPauseCue; }, [autoPauseCue]);

  const storageBytes = useMemo(() => {
    try {
      return getUtf8ByteLength(JSON.stringify(savedDocs));
    } catch {
      return 0;
    }
  }, [savedDocs]);

  const updateDoc = useCallback((updater) => {
    setDoc((prev) => (typeof updater === 'function' ? updater(prev) : { ...prev, ...updater }));
    setIsDirty(true);
  }, []);

  // Sync dictation language with doc language
  useEffect(() => {
    if (doc.lang === 'zh') setDictationLang('zh-CN');
    else if (doc.lang === 'en') setDictationLang('en-US');
  }, [doc.lang]);

  // Register with Eco/Sleep manager (NEVER hibernate active video!)
  useEffect(() => {
    const cleanup = registerSubsystem({
      id: 'video_composer_player',
      name: 'Studio Dịch Thuật & Soạn Thảo Video',
      category: 'media',
      estMemoryMB: 20,
      canHibernate: false,
      routeScope: ['video_composer'],
      initialState: 'active',
    });
    return () => {
      cleanup();
      stopSpeaking();
      try { recognitionRef.current?.stop(); } catch {}
      try { shadowingRecRef.current?.stop(); } catch {}
      try { tabCaptureCleanupRef.current?.(); } catch {}
    };
  }, []);

  // Cleanup local blob URL
  useEffect(() => {
    return () => {
      if (localBlobUrl) {
        try { URL.revokeObjectURL(localBlobUrl); } catch {}
      }
    };
  }, [localBlobUrl]);

  // Cross-device vault sync listener
  useEffect(() => {
    const refreshFromStorage = () => setSavedDocs(loadSavedVideoDocs());
    const onStorage = (e) => {
      if (!e || e.key === VIDEO_DOCS_STORAGE_KEY || e.key === null) refreshFromStorage();
    };
    const onVaultUpdated = (ev) => {
      if (ev?.type === 'kids-vault-updated') {
        const kind = ev?.detail?.kind;
        if (kind !== 'cloud_delta' && kind !== 'hydrated') return;
        const keys = ev?.detail?.keys;
        if (Array.isArray(keys) && !keys.includes(VIDEO_DOCS_STORAGE_KEY)) return;
      }
      refreshFromStorage();
    };
    window.addEventListener('storage', onStorage);
    window.addEventListener('kids-vault-updated', onVaultUpdated);
    window.addEventListener('kids-vault-restored', onVaultUpdated);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('kids-vault-updated', onVaultUpdated);
      window.removeEventListener('kids-vault-restored', onVaultUpdated);
    };
  }, []);

  // Send a command safely to the YouTube IFrame Player (EXACT origin match: https://www.youtube.com!)
  const sendYouTubeCommand = useCallback((func, args = []) => {
    const win = ytIframeRef.current?.contentWindow;
    if (!win) return false;
    try {
      win.postMessage(JSON.stringify({ event: 'command', func, args }), YOUTUBE_ORIGIN);
      return true;
    } catch {
      return false;
    }
  }, []);

  const handshakeYouTubeIframe = useCallback(() => {
    const win = ytIframeRef.current?.contentWindow;
    if (!win) return;
    try {
      win.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), YOUTUBE_ORIGIN);
      win.postMessage(JSON.stringify({ event: 'command', func: 'addEventListener', args: ['onStateChange'] }), YOUTUBE_ORIGIN);
      win.postMessage(JSON.stringify({ event: 'command', func: 'addEventListener', args: ['onPlaybackRateChange'] }), YOUTUBE_ORIGIN);
    } catch {}
  }, []);

  // REAL-TIME YouTube IFrame `infoDelivery` Sync Listener (currentTime, duration, playerState, A-B loop & auto-pause!)
  useEffect(() => {
    if (doc.sourceType !== 'youtube' || !doc.youtubeId || !isPlayerMounted) return undefined;
    const onMessage = (event) => {
      if (event.origin !== YOUTUBE_ORIGIN && event.origin !== 'https://www.youtube-nocookie.com') return;
      let payload = event.data;
      if (typeof payload === 'string') {
        try { payload = JSON.parse(payload); } catch { return; }
      }
      if (!payload || typeof payload !== 'object') return;
      if (payload.event === 'onReady') {
        setYtApiReady(true);
        handshakeYouTubeIframe();
      }
      if (payload.event === 'infoDelivery' && payload.info) {
        setYtApiReady(true);
        if (typeof payload.info.currentTime === 'number' && Number.isFinite(payload.info.currentTime)) {
          const sec = payload.info.currentTime;
          setPlayerCurrentSec(sec);
          // A-B Sentence Loop or Auto-Pause logic
          const sorted = [...(docRef.current?.lines || [])].sort((a, b) => (Number(a.startSec) || 0) - (Number(b.startSec) || 0));
          const loopId = loopCueIdRef.current;
          if (loopId) {
            const idx = sorted.findIndex((l) => l.id === loopId);
            if (idx >= 0) {
              const cue = sorted[idx];
              const nextCue = sorted[idx + 1];
              const endBound = cue.endSec && cue.endSec > cue.startSec ? cue.endSec : nextCue ? nextCue.startSec : cue.startSec + 6;
              if (sec >= endBound - 0.15) {
                sendYouTubeCommand('seekTo', [Math.max(0, cue.startSec), true]);
              }
            }
          } else if (autoPauseCueRef.current && sorted.length > 0) {
            const curCue = sorted.reduce((best, ln) => ((Number(ln.startSec) || 0) <= sec + 0.2 ? ln : best), null);
            if (curCue && curCue.id !== lastAutoPausedCueRef.current) {
              const curIdx = sorted.findIndex((l) => l.id === curCue.id);
              const nextCue = sorted[curIdx + 1];
              const endBound = curCue.endSec && curCue.endSec > curCue.startSec ? curCue.endSec : nextCue ? nextCue.startSec : curCue.startSec + 6;
              if (sec >= endBound - 0.25) {
                lastAutoPausedCueRef.current = curCue.id;
                sendYouTubeCommand('pauseVideo');
              }
            }
          }
        }
        if (typeof payload.info.duration === 'number' && payload.info.duration > 0) {
          setPlayerDurationSec(payload.info.duration);
        }
        if (typeof payload.info.playerState === 'number') {
          setIsPlaying(payload.info.playerState === 1);
        }
      }
    };
    window.addEventListener('message', onMessage);
    const retryTimer = setInterval(() => {
      if (ytIframeRef.current) handshakeYouTubeIframe();
    }, 1500);
    const stopRetry = setTimeout(() => clearInterval(retryTimer), 9000);
    return () => {
      window.removeEventListener('message', onMessage);
      clearInterval(retryTimer);
      clearTimeout(stopRetry);
    };
  }, [doc.sourceType, doc.youtubeId, isPlayerMounted, handshakeYouTubeIframe, sendYouTubeCommand]);

  // Apply playbackRate for BOTH HTML5 media AND YouTube!
  useEffect(() => {
    if (mediaRef.current) {
      mediaRef.current.playbackRate = playbackRate;
    }
    if (doc.sourceType === 'youtube' && isPlayerMounted) {
      sendYouTubeCommand('setPlaybackRate', [playbackRate]);
    }
  }, [playbackRate, localBlobUrl, doc.sourceType, isPlayerMounted, sendYouTubeCommand]);

  // HTML5 Video/Audio timeupdate handler with A-B Loop & Auto-Pause
  const handleHtmlMediaTimeUpdate = (e) => {
    const sec = e.currentTarget.currentTime || 0;
    setPlayerCurrentSec(sec);
    if (Number.isFinite(e.currentTarget.duration) && e.currentTarget.duration > 0) {
      setPlayerDurationSec(e.currentTarget.duration);
    }
    const sorted = [...(doc.lines || [])].sort((a, b) => (Number(a.startSec) || 0) - (Number(b.startSec) || 0));
    if (loopCueId) {
      const idx = sorted.findIndex((l) => l.id === loopCueId);
      if (idx >= 0) {
        const cue = sorted[idx];
        const nextCue = sorted[idx + 1];
        const endBound = cue.endSec && cue.endSec > cue.startSec ? cue.endSec : nextCue ? nextCue.startSec : cue.startSec + 6;
        if (sec >= endBound - 0.15) {
          e.currentTarget.currentTime = Math.max(0, cue.startSec);
        }
      }
    } else if (autoPauseCue && sorted.length > 0) {
      const curCue = sorted.reduce((best, ln) => ((Number(ln.startSec) || 0) <= sec + 0.2 ? ln : best), null);
      if (curCue && curCue.id !== lastAutoPausedCueRef.current) {
        const curIdx = sorted.findIndex((l) => l.id === curCue.id);
        const nextCue = sorted[curIdx + 1];
        const endBound = curCue.endSec && curCue.endSec > curCue.startSec ? curCue.endSec : nextCue ? nextCue.startSec : curCue.startSec + 6;
        if (sec >= endBound - 0.25) {
          lastAutoPausedCueRef.current = curCue.id;
          e.currentTarget.pause();
        }
      }
    }
  };

  // Unified Seek + Play (works identically for YouTube, Local MP4 & Direct MP4!)
  const seekPlayerTo = useCallback(
    (sec, lineId = '', autoPlay = true) => {
      const target = Math.max(0, Math.floor(Number(sec) || 0));
      setPlayerCurrentSec(target);
      if (lineId) {
        setActiveCueId(lineId);
        lastAutoPausedCueRef.current = '';
      }
      if ((doc.sourceType === 'local' && localBlobUrl) || (doc.sourceType === 'direct' && doc.directMediaUrl)) {
        if (mediaRef.current) {
          mediaRef.current.currentTime = target;
          if (autoPlay) mediaRef.current.play().catch(() => {});
        }
        return;
      }
      if (doc.sourceType === 'youtube' && doc.youtubeId) {
        if (!isPlayerMounted) {
          setIsPlayerMounted(true);
          markSubsystemActive('video_composer_player', 20);
          setTimeout(() => {
            handshakeYouTubeIframe();
            sendYouTubeCommand('seekTo', [target, true]);
            if (autoPlay) sendYouTubeCommand('playVideo');
          }, 1100);
          return;
        }
        sendYouTubeCommand('seekTo', [target, true]);
        if (autoPlay) sendYouTubeCommand('playVideo');
      }
    },
    [doc.sourceType, doc.directMediaUrl, doc.youtubeId, localBlobUrl, isPlayerMounted, handshakeYouTubeIframe, sendYouTubeCommand]
  );

  const togglePlayPause = () => {
    if ((doc.sourceType === 'local' && localBlobUrl) || (doc.sourceType === 'direct' && doc.directMediaUrl)) {
      if (mediaRef.current) {
        if (mediaRef.current.paused) mediaRef.current.play().catch(() => {});
        else mediaRef.current.pause();
      }
      return;
    }
    if (doc.sourceType === 'youtube' && doc.youtubeId) {
      if (!isPlayerMounted) {
        setIsPlayerMounted(true);
        markSubsystemActive('video_composer_player', 20);
        setTimeout(() => {
          handshakeYouTubeIframe();
          sendYouTubeCommand('playVideo');
        }, 1000);
        return;
      }
      if (isPlaying) {
        sendYouTubeCommand('pauseVideo');
        setIsPlaying(false);
      } else {
        lastAutoPausedCueRef.current = '';
        sendYouTubeCommand('playVideo');
        setIsPlaying(true);
      }
    }
  };

  // Compute live synchronized active cue for Cinema Subtitle Bar & Transcript highlight
  const activeCue = useMemo(() => {
    if (!doc.lines.length) return null;
    if (playerCurrentSec > 0.2 || isPlaying) {
      const sorted = [...doc.lines].sort((a, b) => (Number(a.startSec) || 0) - (Number(b.startSec) || 0));
      const synced = sorted.reduce((best, ln) => ((Number(ln.startSec) || 0) <= playerCurrentSec + 0.4 ? ln : best), null);
      if (synced) return synced;
    }
    if (activeCueId) {
      const byId = doc.lines.find((l) => l.id === activeCueId);
      if (byId) return byId;
    }
    return doc.lines[0] || null;
  }, [doc.lines, playerCurrentSec, isPlaying, activeCueId]);

  // Smoothly scroll active cue into view in Reader Mode while video plays
  useEffect(() => {
    if (!autoScrollTranscript || !isPlaying || transcriptViewMode !== 'reader' || activeTab !== 'transcript') return;
    if (!activeCue?.id) return;
    const node = transcriptItemRefs.current.get(activeCue.id);
    if (node && typeof node.scrollIntoView === 'function') {
      node.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [activeCue?.id, autoScrollTranscript, isPlaying, transcriptViewMode, activeTab]);

  const getCurrentCaptureSeconds = useCallback(() => {
    if (playerCurrentSec > 0) return Math.floor(playerCurrentSec);
    const last = doc.lines[doc.lines.length - 1];
    return last ? Math.floor((Number(last.startSec) || 0) + 8) : 0;
  }, [playerCurrentSec, doc.lines]);

  // Instant Word Lookup when clicking ANY word in Cinema Bar or Subtitle Stream
  const handleWordClick = async (rawWord, contextLine = '') => {
    const clean = String(rawWord || '').replace(/^[\s.,!?;:"'()\[\]《》【】「」]+|[\s.,!?;:"'()\[\]《》【】「」]+$/g, '').trim();
    if (!clean) return;
    const cacheKey = `${clean.toLowerCase()}::${targetLang}`;
    const cached = wordCacheRef.current.get(cacheKey);
    if (cached) {
      setWordLookup({ ...cached, loading: false, contextLine });
      return;
    }
    setWordLookup({ word: clean, meaning: '', phonetic: '', loading: true, contextLine });
    try {
      const res = await apiRequest('/api/v1/video/word', {
        method: 'POST',
        timeoutMs: 8000,
        body: JSON.stringify({
          word: clean,
          sourceLang: /[\u4e00-\u9fff]/.test(clean) ? 'zh' : doc.lang === 'zh' ? 'zh' : 'en',
          targetLang,
        }),
      });
      const data = res?.data?.data || res?.data || res;
      const entry = {
        word: data?.word || clean,
        meaning: data?.meaning || clean,
        phonetic: data?.phonetic || '',
        detectedLang: data?.detectedLang || (/[\u4e00-\u9fff]/.test(clean) ? 'zh' : 'en'),
      };
      wordCacheRef.current.set(cacheKey, entry);
      setWordLookup({ ...entry, loading: false, contextLine });
    } catch {
      setWordLookup({ word: clean, meaning: 'Không tra được lúc này (thử lại sau)', phonetic: '', loading: false, contextLine });
    }
  };

  const handleSaveLookedUpWord = () => {
    if (!wordLookup?.word) return;
    const exists = doc.vocabulary.some((v) => v.word.trim().toLowerCase() === wordLookup.word.trim().toLowerCase());
    if (exists) {
      addToast?.(`✅ Từ "${wordLookup.word}" đã có trong bảng Từ Vựng bài học.`, 'info');
      return;
    }
    updateDoc((prev) => ({
      ...prev,
      vocabulary: [
        {
          word: wordLookup.word,
          phonetic: wordLookup.phonetic || '',
          pos: wordLookup.detectedLang === 'zh' ? 'Từ Hán từ video' : 'Từ vựng từ video',
          meaning: wordLookup.meaning || '',
          example: wordLookup.contextLine || '',
        },
        ...prev.vocabulary,
      ],
    }));
    addToast?.(`💾 Đã lưu "${wordLookup.word}" vào tab Từ Vựng & NP!`, 'success');
  };

  const handleSaveDoc = useCallback(
    (docOverride = null, silent = false) => {
      const target = docOverride || doc;
      const res = saveVideoDoc(target);
      if (!res.ok) {
        addToast?.(`⚠️ ${res.error}`, 'error');
        return false;
      }
      setDoc(res.doc);
      setSavedDocs(res.docs);
      setIsDirty(false);
      setLastSavedAt(new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      if (!silent) {
        addToast?.(
          res.trimmed
            ? '💾 Đã lưu & đồng bộ! (Một bài quá cũ đã được dọn bớt để giữ dung lượng < 440 KB).'
            : '💾 Đã lưu bài soạn & tự động đồng bộ toàn thiết bị!',
          'success'
        );
      }
      return true;
    },
    [doc, addToast]
  );

  const handleCreateNew = () => {
    if (isDirty && !window.confirm('Bạn có thay đổi chưa lưu. Tạo bài soạn mới?')) return;
    const fresh = createNewStudyDoc({ title: 'Bài Dịch Video Mới', lang: 'en', sourceType: 'youtube' });
    setDoc(fresh);
    setYtInput('');
    setLocalBlobUrl('');
    setIsPlayerMounted(false);
    setPlayerCurrentSec(0);
    setPlayerDurationSec(0);
    setIsPlaying(false);
    setLoopCueId('');
    setMetaNotice('');
    setAiError('');
    setWordLookup(null);
    setRevealedBlanks({});
    setQuizAnswers({});
    setIsDirty(false);
    setActiveTab('transcript');
  };

  const handleOpenSavedDoc = (saved) => {
    if (isDirty && saved.id !== doc.id && !window.confirm('Bạn có thay đổi chưa lưu. Mở bài soạn khác?')) return;
    setDoc(createNewStudyDoc(saved));
    setImportMode(saved.sourceType === 'local' ? 'local' : saved.sourceType === 'direct' ? 'direct' : 'youtube');
    setYtInput(saved.youtubeId ? `https://www.youtube.com/watch?v=${saved.youtubeId}` : '');
    setDirectUrlInput(saved.directMediaUrl || '');
    if (saved.sourceType !== 'local') setLocalBlobUrl('');
    setIsPlayerMounted(Boolean(saved.youtubeId));
    setPlayerCurrentSec(0);
    setIsPlaying(false);
    setLoopCueId('');
    setMetaNotice('');
    setAiError('');
    setWordLookup(null);
    setRevealedBlanks({});
    setQuizAnswers({});
    setIsDirty(false);
    setShowDocsDrawer(false);
  };

  const handleLoadDirectMediaUrl = (rawUrl = directUrlInput) => {
    const cleanUrl = extractDirectMediaUrl(rawUrl);
    if (!cleanUrl) {
      addToast?.('⚠️ Vui lòng nhập link HTTPS trực tiếp tới tệp video/audio (.mp4, .webm, .ogg, .mp3, .wav).', 'warning');
      return;
    }
    const isAud = /\.(mp3|wav|m4a|ogg)(?:$|\?)/i.test(cleanUrl);
    const baseName = decodeURIComponent(cleanUrl.split('/').pop()?.split('?')[0] || 'Video Trực Tuyến').replace(/\.[^.]+$/, '');
    setLocalBlobUrl('');
    localFileObjRef.current = null;
    setLocalIsAudio(isAud);
    setPlayerCurrentSec(0);
    setAvailableTracks([]);
    updateDoc((prev) => ({
      ...prev,
      sourceType: 'direct',
      directMediaUrl: cleanUrl,
      youtubeId: '',
      localFileName: '',
      title: baseName || prev.title,
    }));
    setMetaNotice('✅ Đã nạp trình phát video MP4/WebM trực tiếp! Bạn có thể nạp phụ đề .SRT/.VTT, bấm "🤖 AI Nghe Tab (Whisper)" hoặc "🎙️ Thu Âm Live" để dịch song ngữ từng giây.');
    addToast?.(`🎬 Đã mở video trực tiếp: ${baseName}`, 'success');
  };

  const handleFetchYouTubeMeta = useCallback(
    async (overrideSourceLang = 'auto', overrideInput = null, { preserveCuratedMeta = false } = {}) => {
      const raw = String(overrideInput ?? ytInput).trim();
      const directUrl = extractDirectMediaUrl(raw);
      if (directUrl) {
        setImportMode('direct');
        setDirectUrlInput(directUrl);
        handleLoadDirectMediaUrl(directUrl);
        return;
      }
      const ytId = extractYouTubeId(raw);
      if (!ytId) {
        addToast?.('⚠️ Vui lòng nhập link YouTube (watch, youtu.be, shorts, live), mã ID 11 ký tự hoặc link video .mp4/.webm.', 'warning');
        return;
      }
      setLoadingMeta(true);
      setMetaNotice('⏳ Đang trích xuất phụ đề YouTube (6 tầng), dịch song ngữ & tự động tạo Từ Vựng + Quiz...');
      setIsPlayerMounted(true);
      setPlayerCurrentSec(0);
      setLoopCueId('');
      markSubsystemActive('video_composer_player', 20);
      updateDoc((prev) => ({
        ...prev,
        sourceType: 'youtube',
        youtubeId: ytId,
        directMediaUrl: '',
        localFileName: '',
      }));

      try {
        const res = await apiRequest('/api/v1/video/extract', {
          method: 'POST',
          timeoutMs: 28000,
          body: JSON.stringify({
            urlOrId: ytId,
            sourceLang: overrideSourceLang || 'auto',
            targetLang,
          }),
        });
        const data = res?.data?.data || res?.data || res;
        const extracted = Array.isArray(data?.lines)
          ? data.lines.map((ln, idx) =>
              createEmptyLine(Number(ln.startSec) || 0, {
                id: `yt_${ytId}_${idx}_${Date.now().toString(36)}`,
                endSec: ln.endSec != null ? Number(ln.endSec) : null,
                text: String(ln.text || ''),
                phonetic: String(ln.phonetic || ''),
                translation: String(ln.translation || ''),
                note:
                  data?.captionSource === 'description_chapters'
                    ? 'Phân đoạn trích từ mục lục video'
                    : data?.captionSource === 'metadata_only'
                    ? 'Trích từ tiêu đề/mô tả video'
                    : '',
              })
            )
          : [];

        const detectedDocLang = data?.detectedLang === 'zh' ? 'zh' : 'en';
        setAvailableTracks(Array.isArray(data?.availableTracks) ? data.availableTracks : []);
        setActiveTrackLang(data?.activeTrack?.languageCode || '');
        if (Number(data?.lengthSeconds) > 0) setPlayerDurationSec(Number(data.lengthSeconds));
        if (extracted[0]?.id) setActiveCueId(extracted[0].id);

        let nextDocSnapshot = null;
        setDoc((prev) => {
          const base = {
            ...prev,
            sourceType: 'youtube',
            youtubeId: ytId,
            directMediaUrl: '',
            localFileName: '',
            lang: preserveCuratedMeta ? prev.lang : detectedDocLang,
            title: preserveCuratedMeta && prev.title ? prev.title : data?.title || prev.title,
            channel: data?.authorName || prev.channel,
            summary:
              preserveCuratedMeta && prev.summary
                ? prev.summary
                : data?.titleTranslated && data?.title
                ? `🎬 ${data.title} — Dịch nghĩa: ${data.titleTranslated}`
                : prev.summary,
            lines: extracted.length > 0 ? extracted : prev.lines,
          };
          nextDocSnapshot = mergeAutoStudyIntoDoc(base, data?.autoStudy);
          return nextDocSnapshot;
        });
        setIsDirty(true);
        setActiveTab('transcript');
        setTranscriptViewMode('reader');
        setMetaNotice(
          data?.captionsNote ||
            `✅ Đã trích xuất & dịch xong ${extracted.length} dòng phụ đề song ngữ!`
        );
        if (!preserveCuratedMeta) {
          addToast?.(
            extracted.length > 0
              ? `🎬 Đã nạp & dịch tự động ${extracted.length} dòng phụ đề + Từ vựng + Quiz!`
              : `🎬 Đã nạp video: ${data?.title || ytId}`,
            'success'
          );
        }
        if (nextDocSnapshot && extracted.length > 0) {
          setTimeout(() => handleSaveDoc(nextDocSnapshot, true), 250);
        }
      } catch (err) {
        try {
          const metaRes = await apiRequest(`/api/v1/video/metadata?id=${encodeURIComponent(ytId)}`, { timeoutMs: 6000 });
          const metaData = metaRes?.data?.data || metaRes?.data || metaRes;
          updateDoc((prev) => ({
            ...prev,
            sourceType: 'youtube',
            youtubeId: ytId,
            title: preserveCuratedMeta && prev.title ? prev.title : metaData?.title || prev.title,
            channel: metaData?.authorName || prev.channel,
          }));
        } catch {
          updateDoc((prev) => ({ ...prev, sourceType: 'youtube', youtubeId: ytId }));
        }
        setIsPlayerMounted(true);
        setMetaNotice(
          '⚠️ Video này chưa mở phụ đề đóng (CC) tự động. Hãy bấm "🤖 AI Nghe Tab (Whisper)" để AI nghe trực tiếp âm thanh từ video & dịch từng câu, hoặc bấm "🎙️ Thu Âm Live" / nạp file .SRT!'
        );
        if (!preserveCuratedMeta) {
          addToast?.(`⚠️ ${err?.message || 'Đã mở video — mời dùng AI Nghe Tab (Whisper) hoặc nạp SRT'}`, 'warning');
        }
      } finally {
        setLoadingMeta(false);
      }
    },
    [ytInput, targetLang, addToast, updateDoc, handleSaveDoc]
  );

  // AUTO-EXTRACT full real subtitles on first entry when opened with a YouTube video having only 0–3 starter lines!
  useEffect(() => {
    if (autoExtractedOnceRef.current) return;
    if (initialBootRef.current?.shouldAutoExtract && doc.youtubeId) {
      autoExtractedOnceRef.current = true;
      handleFetchYouTubeMeta('auto', `https://www.youtube.com/watch?v=${doc.youtubeId}`, { preserveCuratedMeta: true });
    }
  }, [doc.youtubeId, handleFetchYouTubeMeta]);

  const lastAutoFetchedUrlRef = useRef('');
  // Full-System Autopilot (`autoVideoFlow`): paste any valid YouTube or MP4 URL -> auto-extract & translate!
  useEffect(() => {
    if (!isAutopilotFeatureActive('autoVideoFlow')) return undefined;
    const raw = String(ytInput || '').trim();
    if (!raw || raw === lastAutoFetchedUrlRef.current || loadingMeta) return undefined;
    const ytId = extractYouTubeId(raw);
    const directUrl = extractDirectMediaUrl(raw);
    if (!ytId && !directUrl) return undefined;
    if (ytId && ytId === doc.youtubeId && doc.lines?.length > 0) return undefined;
    if (directUrl && directUrl === doc.directMediaUrl) return undefined;
    const t = setTimeout(() => {
      lastAutoFetchedUrlRef.current = raw;
      handleFetchYouTubeMeta('auto', raw);
    }, 650);
    return () => clearTimeout(t);
  }, [ytInput, loadingMeta, doc.youtubeId, doc.directMediaUrl, doc.lines?.length, handleFetchYouTubeMeta]);

  useEffect(() => {
    if (doc?.title && (doc.youtubeId || doc.directMediaUrl || doc.lines?.length > 0)) {
      saveAutopilotResume('video_composer', {
        tab: 'video_composer',
        title: `Dịch Video • ${doc.title}`,
        subtitle: `${doc.lines?.length || 0} dòng phụ đề song ngữ`,
        icon: '🎬'
      });
    }
  }, [doc?.id, doc?.title, doc?.lines?.length]);

  const handleTranslateAllLines = async (forceOverwrite = false) => {
    const targets = doc.lines.filter((l) => l.text.trim().length > 0 && (forceOverwrite || !l.translation.trim()));
    if (targets.length === 0) {
      addToast?.(
        doc.lines.length === 0
          ? '⚠️ Chưa có dòng lời thoại nào để dịch. Hãy nhập link YouTube, dùng AI Nghe Tab (Whisper) hoặc nạp .SRT!'
          : '✅ Toàn bộ các dòng đều đã có bản dịch! Bấm "Dịch lại tất cả" nếu muốn dịch sang ngôn ngữ đích mới.',
        'info'
      );
      return;
    }
    setIsTranslatingLines(true);
    try {
      const res = await apiRequest('/api/v1/video/translate', {
        method: 'POST',
        timeoutMs: 25000,
        body: JSON.stringify({
          sourceLang: doc.lang === 'zh' ? 'zh' : doc.lang === 'en' ? 'en' : 'auto',
          targetLang,
          lines: targets.map((l) => ({
            id: l.id,
            startSec: l.startSec,
            text: l.text,
            phonetic: forceOverwrite ? '' : l.phonetic,
            translation: forceOverwrite ? '' : l.translation,
          })),
        }),
      });
      const data = res?.data?.data || res?.data || res;
      const mapById = new Map((data?.lines || []).map((item) => [item.id, item]));
      let updatedSnapshot = null;
      setDoc((prev) => {
        updatedSnapshot = {
          ...prev,
          lines: prev.lines.map((ln) => {
            const hit = mapById.get(ln.id);
            if (!hit) return ln;
            return {
              ...ln,
              translation: hit.translation || ln.translation,
              phonetic: hit.phonetic || ln.phonetic,
            };
          }),
        };
        return updatedSnapshot;
      });
      setIsDirty(true);
      addToast?.(`🌐 Đã dịch song ngữ xong ${targets.length} dòng sang ${targetLang === 'vi' ? 'Tiếng Việt' : targetLang.toUpperCase()}!`, 'success');
      if (updatedSnapshot) setTimeout(() => handleSaveDoc(updatedSnapshot, true), 200);
    } catch (err) {
      addToast?.(`⚠️ Lỗi dịch phụ đề: ${err?.message || 'Không thể kết nối máy chủ dịch'}`, 'error');
    } finally {
      setIsTranslatingLines(false);
    }
  };

  // REAL-TIME BROWSER TAB AUDIO CAPTURE -> CLOUDFLARE WORKERS AI WHISPER (works on ANY captionless video!)
  const toggleTabWhisperCapture = async () => {
    if (isTabWhisperLive) {
      try { tabCaptureCleanupRef.current?.(); } catch {}
      tabCaptureCleanupRef.current = null;
      setIsTabWhisperLive(false);
      setMetaNotice('⏹️ Đã dừng chế độ AI Whisper nghe âm thanh tab.');
      return;
    }
    if (!navigator.mediaDevices?.getDisplayMedia) {
      addToast?.('⚠️ Trình duyệt này không hỗ trợ thu âm tab (dùng Chrome/Edge trên máy tính hoặc chọn tệp MP4/thu âm Mic).', 'warning');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
        preferCurrentTab: true,
      });
      const audioTracks = stream.getAudioTracks();
      if (audioTracks.length === 0) {
        stream.getTracks().forEach((t) => t.stop());
        addToast?.('⚠️ Bạn chưa tích ô "Chia sẻ âm thanh tab (Share tab audio)". Vui lòng thử lại và bật âm thanh!', 'warning');
        return;
      }
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      const source = ctx.createMediaStreamSource(new MediaStream(audioTracks));
      const processor = ctx.createScriptProcessor(4096, 1, 1);
      const silentGain = ctx.createGain();
      silentGain.gain.value = 0;

      let pcmBuffers = [];
      let sampleCount = 0;
      let chunkStartSec = Math.floor(playerCurrentSecRef.current || 0);
      const CHUNK_SECONDS = 12;
      let stopped = false;

      const flushChunk = async () => {
        if (pcmBuffers.length === 0) return;
        const merged = new Float32Array(sampleCount);
        let offset = 0;
        for (const buf of pcmBuffers) {
          merged.set(buf, offset);
          offset += buf.length;
        }
        const sendOffsetSec = chunkStartSec;
        pcmBuffers = [];
        sampleCount = 0;
        chunkStartSec = Math.floor(playerCurrentSecRef.current || sendOffsetSec + CHUNK_SECONDS);

        const down16k = downsamplePcmTo16k(merged, ctx.sampleRate || 48000);
        // Skip pure silence chunks to save bandwidth
        let energy = 0;
        for (let i = 0; i < down16k.length; i += 16) energy += Math.abs(down16k[i]);
        if (energy / Math.max(1, down16k.length / 16) < 0.002) return;

        const wavBase64 = encodePcmToWavBase64(down16k, 16000);
        try {
          const res = await apiRequest('/api/v1/video/transcribe', {
            method: 'POST',
            timeoutMs: 30000,
            body: JSON.stringify({ audioBase64: wavBase64, offsetSec: sendOffsetSec, targetLang }),
          });
          const data = res?.data?.data || res?.data || res;
          const incoming = (data?.lines || []).map((ln, idx) =>
            createEmptyLine(Number(ln.startSec) || sendOffsetSec, {
              id: `tw_${Date.now().toString(36)}_${idx}`,
              endSec: ln.endSec != null ? Number(ln.endSec) : null,
              text: String(ln.text || ''),
              phonetic: String(ln.phonetic || ''),
              translation: String(ln.translation || ''),
              note: 'AI Whisper nghe trực tiếp từ video',
            })
          );
          if (incoming.length > 0) {
            setDoc((prev) => mergeAutoStudyIntoDoc({ ...prev, lines: [...prev.lines, ...incoming] }, data?.autoStudy));
            setActiveCueId(incoming[incoming.length - 1].id);
            setIsDirty(true);
            setMetaNotice(`🤖 AI Whisper đã nghe & dịch thêm ${incoming.length} câu trực tiếp từ âm thanh video!`);
          }
        } catch (err) {
          setMetaNotice(`⚠️ AI Whisper tạm gián đoạn: ${err?.message || 'Thử lại sau ít giây'}`);
        }
      };

      processor.onaudioprocess = (ev) => {
        if (stopped) return;
        const ch = ev.inputBuffer.getChannelData(0);
        pcmBuffers.push(new Float32Array(ch));
        sampleCount += ch.length;
        if (sampleCount >= (ctx.sampleRate || 48000) * CHUNK_SECONDS) {
          flushChunk();
        }
      };

      source.connect(processor);
      processor.connect(silentGain);
      silentGain.connect(ctx.destination);

      const cleanup = () => {
        if (stopped) return;
        stopped = true;
        flushChunk();
        try { processor.disconnect(); source.disconnect(); silentGain.disconnect(); } catch {}
        try { ctx.close(); } catch {}
        try { stream.getTracks().forEach((t) => t.stop()); } catch {}
        setIsTabWhisperLive(false);
      };

      stream.getTracks().forEach((t) => {
        t.onended = cleanup;
      });
      tabCaptureCleanupRef.current = cleanup;
      setIsTabWhisperLive(true);
      setMetaNotice('🔴 AI Whisper ĐANG NGHE ÂM THANH VIDEO: Hãy nhấn Phát video ngay! Cứ mỗi 12 giây, lời thoại + bản dịch song ngữ sẽ tự hiện ra bên phải.');
      addToast?.('🤖 Đã bật AI Whisper nghe trực tiếp âm thanh tab! Nhấn Phát video ngay nhé.', 'success');
    } catch (err) {
      if (err?.name !== 'NotAllowedError') {
        addToast?.(`⚠️ Không thể thu âm thanh tab: ${err?.message || 'Lỗi trình duyệt'}`, 'warning');
      }
    }
  };

  // Local Video/Audio Whisper AI Batch Transcription (15s chunks, up to 3 mins!)
  const handleTranscribeLocalMedia = async () => {
    const file = localFileObjRef.current;
    if (!file) {
      addToast?.('⚠️ Hãy chọn tệp video/audio từ máy trước khi tách lời thoại AI.', 'warning');
      return;
    }
    setIsTranscribingLocal(true);
    setMetaNotice('🎙️ Đang giải mã rãnh âm thanh (16kHz mono WAV) và nhờ AI Whisper Large v3 Turbo tách lời + dịch song ngữ...');
    try {
      const { chunks, totalSec, truncated } = await extractWavChunksFromMediaFile(file, {
        maxDurationSec: 180,
        chunkSec: 15,
      });
      const collected = [];
      let mergedAutoStudy = { vocabulary: [], grammar: [], quiz: [] };
      for (let i = 0; i < chunks.length; i += 1) {
        setMetaNotice(`🤖 AI Whisper đang nghe & dịch đoạn ${i + 1}/${chunks.length} (${totalSec}s âm thanh)...`);
        const res = await apiRequest('/api/v1/video/transcribe', {
          method: 'POST',
          timeoutMs: 35000,
          body: JSON.stringify({
            audioBase64: chunks[i].audioBase64,
            offsetSec: chunks[i].offsetSec,
            targetLang,
          }),
        });
        const data = res?.data?.data || res?.data || res;
        (data?.lines || []).forEach((ln, idx) => {
          collected.push(
            createEmptyLine(Number(ln.startSec) || chunks[i].offsetSec, {
              id: `wh_${i}_${idx}_${Date.now().toString(36)}`,
              endSec: ln.endSec != null ? Number(ln.endSec) : null,
              text: String(ln.text || ''),
              phonetic: String(ln.phonetic || ''),
              translation: String(ln.translation || ''),
              note: 'AI Whisper tự động tách lời từ video',
            })
          );
        });
        if (data?.autoStudy) {
          mergedAutoStudy = {
            vocabulary: [...mergedAutoStudy.vocabulary, ...(data.autoStudy.vocabulary || [])],
            grammar: [...mergedAutoStudy.grammar, ...(data.autoStudy.grammar || [])],
            quiz: mergedAutoStudy.quiz.length > 0 ? mergedAutoStudy.quiz : data.autoStudy.quiz || [],
          };
        }
      }
      if (collected.length === 0) {
        setMetaNotice('⚠️ Không phát hiện giọng nói rõ trong tệp video này. Bạn có thể nạp file .SRT/.VTT hoặc bật micro thu âm trực tiếp.');
        addToast?.('⚠️ Không tìm thấy lời nói rõ trong âm thanh video.', 'warning');
        return;
      }
      updateDoc((prev) => mergeAutoStudyIntoDoc({ ...prev, lines: collected }, mergedAutoStudy));
      setActiveCueId(collected[0].id);
      setActiveTab('transcript');
      setTranscriptViewMode('reader');
      setMetaNotice(
        `✅ AI Whisper đã tách & dịch thành công ${collected.length} câu từ video cục bộ${truncated ? ' (3 phút đầu — video dài hơn có thể nạp .SRT để xem đủ 100%)' : ''}!`
      );
      addToast?.(`✨ Đã tự động tách lời & dịch ${collected.length} dòng từ video!`, 'success');
    } catch (err) {
      const msg = err?.message || 'Không thể tách lời tự động trên môi trường này.';
      setMetaNotice(`ℹ️ ${msg} Bạn có thể bấm "🎙️ Thu Âm Live" khi phát video hoặc nạp file .SRT/.VTT.`);
      addToast?.(`⚠️ ${msg}`, 'warning');
    } finally {
      setIsTranscribingLocal(false);
    }
  };

  const handleSelectLocalMedia = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (localBlobUrl) {
      try { URL.revokeObjectURL(localBlobUrl); } catch {}
    }
    localFileObjRef.current = file;
    const blobUrl = URL.createObjectURL(file);
    setLocalBlobUrl(blobUrl);
    setLocalIsAudio(file.type.startsWith('audio/'));
    setPlayerCurrentSec(0);
    setAvailableTracks([]);
    const cleanName = file.name.replace(/\.[^.]+$/, '');
    updateDoc((prev) => ({
      ...prev,
      sourceType: 'local',
      localFileName: file.name,
      youtubeId: '',
      directMediaUrl: '',
      title: cleanName || prev.title,
    }));
    setMetaNotice('✅ Đã mở trình phát video/audio cục bộ! Bấm "🤖 AI Tách Lời & Dịch Video Này" bên trên hoặc nạp file .SRT/.VTT để xem phụ đề đôi chạy khớp từng giây.');
    addToast?.(`📁 Đã mở tệp cục bộ: ${file.name}`, 'success');
    e.target.value = '';
  };

  // Picking a video from Kho 100 Video HD immediately loads AND auto-extracts its real YouTube subtitles!
  const handleImportFromLibrary = (video) => {
    const loaded = createStudyDocFromLibraryVideo(video);
    setDoc(loaded);
    setImportMode('youtube');
    const urlStr = `https://www.youtube.com/watch?v=${video.youtubeId}`;
    setYtInput(urlStr);
    setLocalBlobUrl('');
    setIsPlayerMounted(true);
    markSubsystemActive('video_composer_player', 20);
    setPlayerCurrentSec(0);
    setLoopCueId('');
    setIsDirty(true);
    setActiveTab('transcript');
    setTranscriptViewMode('reader');
    addToast?.(`✨ Đang nạp "${video.title}" & tự động trích phụ đề song ngữ...`, 'info');
    handleFetchYouTubeMeta('auto', urlStr, { preserveCuratedMeta: true });
  };

  const handleApplyPastedTranscript = () => {
    const parsed = parseTranscriptText(rawPasteText);
    if (parsed.length === 0) {
      addToast?.('⚠️ Chưa có nội dung văn bản hợp lệ để tách dòng.', 'warning');
      return;
    }
    updateDoc((prev) => ({
      ...prev,
      lines: pasteMode === 'append' ? [...prev.lines, ...parsed] : parsed,
    }));
    setRawPasteText('');
    setShowPastePanel(false);
    setActiveTab('transcript');
    addToast?.(`📝 Đã tách thành công ${parsed.length} dòng! Bấm "🌐 Dịch Toàn Bộ" để dịch ngay.`, 'success');
  };

  const handleUploadSubtitleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || '');
      const parsed = parseTranscriptText(content);
      if (parsed.length === 0) {
        addToast?.('⚠️ Không đọc được dòng phụ đề nào từ tệp này.', 'warning');
        return;
      }
      updateDoc((prev) => ({
        ...prev,
        lines: pasteMode === 'append' ? [...prev.lines, ...parsed] : parsed,
      }));
      setShowPastePanel(false);
      setActiveTab('transcript');
      setTranscriptViewMode('reader');
      addToast?.(`📄 Đã nhập ${parsed.length} dòng từ ${file.name}! Bấm "🌐 Dịch Toàn Bộ" để dịch song ngữ.`, 'success');
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  // Continuous Live Mic Dictation + Auto-Translation
  const toggleDictation = () => {
    if (isDictating) {
      try { recognitionRef.current?.stop(); } catch {}
      setIsDictating(false);
      setInterimText('');
      return;
    }
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      addToast?.('⚠️ Trình duyệt hiện tại không hỗ trợ Web Speech API. Hãy dùng Chrome/Edge mới nhất.', 'warning');
      return;
    }
    try {
      stopSpeaking();
      const rec = new Ctor();
      rec.lang = dictationLang;
      rec.continuous = true;
      rec.interimResults = true;
      rec.onresult = (event) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const transcript = event.results[i][0]?.transcript || '';
          if (event.results[i].isFinal) {
            const cleaned = transcript.trim();
            if (cleaned) {
              const sec = Math.floor(playerCurrentSecRef.current || 0);
              const newLine = createEmptyLine(sec, { text: cleaned, note: `Thu âm trực tiếp (${dictationLang})` });
              updateDoc((prev) => ({ ...prev, lines: [...prev.lines, newLine] }));
              setActiveCueId(newLine.id);
              apiRequest('/api/v1/video/translate', {
                method: 'POST',
                timeoutMs: 8000,
                body: JSON.stringify({
                  sourceLang: dictationLang.startsWith('zh') ? 'zh' : dictationLang.startsWith('vi') ? 'vi' : 'en',
                  targetLang,
                  lines: [{ id: newLine.id, startSec: sec, text: cleaned }],
                }),
              })
                .then((trRes) => {
                  const trData = trRes?.data?.data || trRes?.data || trRes;
                  const hit = trData?.lines?.[0];
                  if (hit?.translation) {
                    setDoc((prev) => ({
                      ...prev,
                      lines: prev.lines.map((item) =>
                        item.id === newLine.id
                          ? { ...item, translation: hit.translation, phonetic: hit.phonetic || item.phonetic }
                          : item
                      ),
                    }));
                  }
                })
                .catch(() => {});
            }
          } else {
            interim += transcript;
          }
        }
        setInterimText(interim.trim());
      };
      rec.onerror = (ev) => {
        if (ev.error !== 'no-speech') addToast?.(`⚠️ Lỗi nhận diện giọng nói: ${ev.error}`, 'warning');
      };
      rec.onend = () => {
        setIsDictating(false);
        setInterimText('');
      };
      recognitionRef.current = rec;
      rec.start();
      setIsDictating(true);
      addToast?.(`🎙️ Đang thu âm & tự động dịch (${dictationLang})...`, 'info');
    } catch (err) {
      addToast?.(`⚠️ Không thể bật micro: ${err?.message || 'Lỗi quyền truy cập'}`, 'error');
    }
  };

  // Per-Sentence Shadowing Practice Scorer (Universal Audio DSP + AI Whisper across ALL browsers!)
  const handleShadowSentence = async (line) => {
    if (!line?.text) return;
    if (shadowingCueId === line.id && shadowingRecRef.current) {
      try { shadowingRecRef.current.stop(); } catch {}
      return;
    }

    stopSpeaking();
    try { shadowingRecRef.current?.cancel?.(); } catch {}
    shadowingRecRef.current = null;
    const isZh = doc.lang === 'zh' || /[\u4e00-\u9fff]/.test(line.text);
    setShadowingCueId(line.id);

    const session = await startUniversalSpeechCapture({
      lang: isZh ? 'zh-CN' : 'en-US',
      expectedText: line.text,
      autoStopOnSilence: true,
      silenceStopMs: 1650,
      maxDurationMs: 14000,
      moduleId: 'video_shadowing',
      onError: (errMsg) => {
        shadowingRecRef.current = null;
        setShadowingCueId('');
        addToast?.(`🎙️ ${errMsg}`, 'warning');
      },
      onFinish: (res) => {
        shadowingRecRef.current = null;
        setShadowingCueId('');
        if (!res || res.noSpeechDetected || !res.transcript) {
          addToast?.(`🎙️ ${res?.tipVi || 'Chưa thu được giọng nói rõ ràng. Hãy thử đọc gần Micro hơn nhé!'}`, 'info');
          return;
        }
        const spoken = String(res.transcript || '').trim();
        const score = Number.isFinite(Number(res.score))
          ? Number(res.score)
          : scoreShadowingSpeech(line.text, spoken, isZh ? 'zh' : 'en');
        setShadowingScores((prev) => ({
          ...prev,
          [line.id]: { score, spoken, grade: res.grade || '', tipVi: res.tipVi || '' }
        }));
        addToast?.(
          score >= 80
            ? `🌟 Xuất sắc! Phát âm khớp ${score}/100 (Hạng ${res.grade || 'A'} • "${spoken}")`
            : `🎤 Khớp ${score}/100 — Bạn nói: "${spoken}". ${res.tipVi || 'Thử đọc chậm lại nhé!'}`,
          score >= 80 ? 'success' : 'info'
        );
      }
    });

    if (session) {
      shadowingRecRef.current = session;
    } else {
      setShadowingCueId('');
    }
  };

  const handleAiCompose = async () => {
    const hasLines = doc.lines.some((l) => l.text.trim().length > 0);
    if (!hasLines && !doc.summary.trim() && !doc.personalNotes.trim()) {
      addToast?.('⚠️ Hãy tải video YouTube, bật AI Nghe Tab (Whisper) hoặc nạp transcript trước khi nhờ AI soạn giáo trình!', 'warning');
      return;
    }
    setIsAiComposing(true);
    setAiError('');
    try {
      const sampleLines = doc.lines.slice(0, 45).map((l, idx) => ({
        index: idx,
        time: formatTimestamp(l.startSec),
        text: l.text.trim().slice(0, 320),
      }));
      const langDesc = doc.lang === 'zh' ? 'Tiếng Trung (kèm Pinyin có dấu thanh và âm Hán-Việt)' : doc.lang === 'bilingual' ? 'Song ngữ Anh – Trung' : 'Tiếng Anh (kèm phiên âm IPA chuẩn)';
      const userPrompt = [
        `Hãy biên soạn giáo trình học ${langDesc} siêu chi tiết TỪ ĐÚNG NỘI DUNG DƯỚI ĐÂY (không bịa lời thoại mới).`,
        `Tiêu đề video: ${doc.title}`,
        doc.channel ? `Kênh: ${doc.channel}` : '',
        doc.summary ? `Tóm tắt hiện có: ${doc.summary}` : '',
        sampleLines.length > 0
          ? `Danh sách ${sampleLines.length} dòng transcript (giữ đúng index khi điền phonetic/translation/note):\n${JSON.stringify(sampleLines)}`
          : `Ghi chú gốc:\n${doc.personalNotes.slice(0, 4000)}`,
        'Yêu cầu trích xuất thêm 8–12 từ vựng quan trọng nhất, 3–5 cấu trúc ngữ pháp/cụm hay và 6 câu hỏi trắc nghiệm 4 đáp án.',
      ]
        .filter(Boolean)
        .join('\n\n')
        .slice(0, 11500);

      const res = await apiRequest('/api/ai/chat', {
        method: 'POST',
        timeoutMs: 45000,
        body: JSON.stringify({
          mode: 'video_study',
          maxTokens: 2600,
          temperature: 0.25,
          messages: [{ role: 'user', content: userPrompt }],
        }),
      });

      const aiPayload = res?.data || res;
      const parsed = parseAiStudyGuideJson(aiPayload?.reply || '');
      if (!parsed) {
        setAiError('AI đã phản hồi nhưng chưa đúng định dạng JSON chuẩn. Bạn có thể bấm thử lại.');
        addToast?.('⚠️ Phản hồi AI chưa đúng cấu trúc JSON, vui lòng thử lại.', 'warning');
        return;
      }

      const aiLinesMap = new Map(
        (Array.isArray(parsed.lines) ? parsed.lines : [])
          .filter((item) => item && typeof item.index === 'number')
          .map((item) => [item.index, item])
      );

      let mergedDoc = null;
      setDoc((prev) => {
        const nextLines = prev.lines.map((ln, idx) => {
          const hit = aiLinesMap.get(idx);
          if (!hit) return ln;
          return {
            ...ln,
            phonetic: ln.phonetic?.trim() ? ln.phonetic : String(hit.phonetic || ''),
            translation: ln.translation?.trim() ? ln.translation : String(hit.translation || ''),
            note: ln.note?.trim() ? ln.note : String(hit.note || ''),
          };
        });
        const existingWords = new Set(prev.vocabulary.map((v) => v.word.trim().toLowerCase()));
        const addedVocab = (Array.isArray(parsed.vocabulary) ? parsed.vocabulary : [])
          .filter((v) => v?.word && !existingWords.has(String(v.word).trim().toLowerCase()))
          .map((v) => ({
            word: String(v.word || ''),
            phonetic: String(v.phonetic || ''),
            pos: String(v.pos || ''),
            meaning: String(v.meaning || ''),
            example: String(v.example || ''),
          }));
        const existingPatterns = new Set(prev.grammar.map((g) => g.pattern.trim().toLowerCase()));
        const addedGrammar = (Array.isArray(parsed.grammar) ? parsed.grammar : [])
          .filter((g) => g?.pattern && !existingPatterns.has(String(g.pattern).trim().toLowerCase()))
          .map((g) => ({
            pattern: String(g.pattern || ''),
            meaning: String(g.meaning || ''),
            explanation: String(g.explanation || ''),
            example: String(g.example || ''),
          }));
        const addedQuiz = (Array.isArray(parsed.quiz) ? parsed.quiz : [])
          .filter((q) => q?.question && Array.isArray(q.options) && q.options.length >= 2)
          .map((q) => ({
            question: String(q.question || ''),
            options: q.options.slice(0, 4).map((o) => String(o || '')),
            answerIndex: Math.max(0, Math.min(3, Number(q.answerIndex) || 0)),
            explanation: String(q.explanation || ''),
          }));

        mergedDoc = {
          ...prev,
          summary: String(parsed.summary || '').trim() || prev.summary,
          objectives:
            Array.isArray(parsed.objectives) && parsed.objectives.length > 0
              ? parsed.objectives.map((s) => String(s))
              : prev.objectives,
          keyPoints:
            Array.isArray(parsed.keyPoints) && parsed.keyPoints.length > 0
              ? parsed.keyPoints.map((s) => String(s))
              : prev.keyPoints,
          lines: nextLines,
          vocabulary: [...prev.vocabulary, ...addedVocab],
          grammar: [...prev.grammar, ...addedGrammar],
          quiz: addedQuiz.length > 0 ? addedQuiz : prev.quiz,
        };
        return mergedDoc;
      });

      setIsDirty(true);
      setQuizAnswers({});
      setActiveTab('guide');
      addToast?.(
        `✨ AI đã soạn xong giáo trình (${aiPayload?.model ? aiPayload.model.split('/').pop() : 'Workers AI'})!`,
        'success'
      );
      if (mergedDoc) setTimeout(() => handleSaveDoc(mergedDoc, true), 200);
    } catch (err) {
      const msg = err?.message || 'Không thể kết nối Workers AI.';
      setAiError(msg);
      addToast?.(`⚠️ ${msg}`, 'error');
    } finally {
      setIsAiComposing(false);
    }
  };

  // Speech helpers
  const speakOriginal = (text, { slow = false } = {}) => {
    const clean = String(text || '').trim();
    if (!clean) return;
    const isZh = doc.lang === 'zh' || /[\u4e00-\u9fff]/.test(clean);
    if (isZh) {
      speakChineseWord(clean, '', { bilingual: false, slow });
    } else {
      speakWord(clean, { repeat: 1, rate: slow ? 0.72 : 1.0 });
    }
  };

  // Line CRUD helpers
  const updateLine = (lineId, patch) => {
    updateDoc((prev) => ({
      ...prev,
      lines: prev.lines.map((l) => (l.id === lineId ? { ...l, ...patch } : l)),
    }));
  };

  const addLineAtNow = () => {
    const sec = getCurrentCaptureSeconds();
    updateDoc((prev) => ({ ...prev, lines: [...prev.lines, createEmptyLine(sec)] }));
    setActiveTab('transcript');
    setTranscriptViewMode('edit');
  };

  const removeLine = (lineId) => {
    updateDoc((prev) => ({ ...prev, lines: prev.lines.filter((l) => l.id !== lineId) }));
  };

  const moveLine = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= doc.lines.length) return;
    updateDoc((prev) => {
      const copy = [...prev.lines];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      return { ...prev, lines: copy };
    });
  };

  // Filtered lists (loaded dynamically from MySQLite Edge + IndexedDB!)
  const libraryMatches = useMemo(() => {
    const q = libSearch.trim().toLowerCase();
    return libraryVideos.filter((v) => {
      if (libLang !== 'all' && v.lang !== libLang) return false;
      if (!q) return true;
      return (
        String(v.title || '').toLowerCase().includes(q) ||
        String(v.category || '').toLowerCase().includes(q) ||
        String(v.channel || '').toLowerCase().includes(q) ||
        String(v.level || '').toLowerCase().includes(q)
      );
    }).slice(0, 24);
  }, [libraryVideos, libSearch, libLang]);

  const filteredSavedDocs = useMemo(() => {
    const q = docsSearch.trim().toLowerCase();
    return savedDocs.filter((d) => {
      if (docsLangFilter !== 'all' && d.lang !== docsLangFilter) return false;
      if (!q) return true;
      return (d.title || '').toLowerCase().includes(q) || (d.channel || '').toLowerCase().includes(q);
    });
  }, [savedDocs, docsSearch, docsLangFilter]);

  const visibleLines = useMemo(() => {
    const q = lineSearch.trim().toLowerCase();
    if (!q) return doc.lines.map((ln, idx) => ({ ln, idx }));
    return doc.lines
      .map((ln, idx) => ({ ln, idx }))
      .filter(
        ({ ln }) =>
          ln.text.toLowerCase().includes(q) ||
          ln.translation.toLowerCase().includes(q) ||
          ln.phonetic.toLowerCase().includes(q)
      );
  }, [doc.lines, lineSearch]);

  const handleImportJsonDoc = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        const imported = createNewStudyDoc({ ...parsed, id: undefined });
        setDoc(imported);
        setYtInput(imported.youtubeId ? `https://www.youtube.com/watch?v=${imported.youtubeId}` : '');
        setLocalBlobUrl('');
        setIsPlayerMounted(Boolean(imported.youtubeId));
        setIsDirty(true);
        addToast?.(`📥 Đã nhập bài soạn "${imported.title}"!`, 'success');
      } catch {
        addToast?.('⚠️ File JSON không hợp lệ.', 'error');
      }
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  const quizScore = useMemo(() => {
    let correct = 0;
    let answered = 0;
    doc.quiz.forEach((q, idx) => {
      if (quizAnswers[idx] !== undefined) {
        answered += 1;
        if (quizAnswers[idx] === q.answerIndex) correct += 1;
      }
    });
    return { correct, answered, total: doc.quiz.length };
  }, [doc.quiz, quizAnswers]);

  const markdownPreview = useMemo(() => exportStudyDocToMarkdown(doc), [doc]);

  const renderClickableTokens = (text, contextLine, large = false) => {
    const tokens = tokenizeSubtitleLine(text, doc.lang);
    return (
      <span className={large ? 'text-base sm:text-lg font-black text-white leading-snug' : 'text-sm font-black text-white leading-snug'}>
        {tokens.map((tk) =>
          tk.clickable ? (
            <button
              key={tk.id}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleWordClick(tk.value, contextLine);
              }}
              className="inline px-0.5 rounded hover:bg-cyan-400/25 hover:text-cyan-200 transition cursor-pointer underline decoration-dotted decoration-cyan-400/40 underline-offset-4"
              title={`Bấm để tra nghĩa nhanh "${tk.value}"`}
            >
              {tk.value}
            </button>
          ) : (
            <span key={tk.id}>{tk.value}</span>
          )
        )}
      </span>
    );
  };

  return (
    <div className="space-y-3 animate-fadeIn">
      {/* COMPACT PRO COMMAND HEADER (~140px total so Video + Subtitles fit ABOVE THE FOLD!) */}
      <div className="rounded-3xl border border-fuchsia-500/35 bg-gradient-to-br from-slate-900/95 via-indigo-950/80 to-slate-950/95 p-3.5 sm:p-4 shadow-2xl space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-cyan-400 to-fuchsia-500 flex items-center justify-center text-lg shadow-lg shrink-0">
              🎬
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-base sm:text-lg font-black text-white font-heading truncate">
                  Dịch Thuật Video AI &amp; Phụ Đề Song Ngữ Thời Gian Thực
                </h1>
                <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 text-[10px] font-black">
                  {doc.lines.length} câu
                </span>
                <span className="px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-200 text-[10px] font-black">
                  {doc.vocabulary.length} từ
                </span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-[10px] font-black">
                  {doc.quiz.length} Quiz
                </span>
              </div>
              <p className="text-[11px] text-slate-300 truncate">
                {doc.title} {doc.channel ? `• ${doc.channel}` : ''}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            {onNavigateTab && (
              <button
                type="button"
                onClick={() => onNavigateTab('video_academy')}
                className="px-2.5 py-1.5 rounded-xl bg-slate-900 border border-white/15 text-slate-200 hover:text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Kho 100 Video</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowMetaFields((v) => !v)}
              className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-bold flex items-center gap-1 cursor-pointer ${
                showMetaFields ? 'bg-cyan-500/25 border-cyan-400 text-cyan-100' : 'bg-slate-900 border-white/15 text-slate-300 hover:text-white'
              }`}
              title="Sửa tiêu đề, ngôn ngữ, trình độ"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Thông tin bài</span>
            </button>
            <button
              type="button"
              onClick={() => setShowDocsDrawer((v) => !v)}
              className="px-2.5 py-1.5 rounded-xl bg-indigo-500/20 border border-indigo-400/40 text-indigo-100 hover:bg-indigo-500/30 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
            >
              <FolderOpen className="h-3.5 w-3.5" />
              <span>Đã lưu ({savedDocs.length})</span>
            </button>
            <button
              type="button"
              onClick={handleCreateNew}
              className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/10 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Bài mới</span>
            </button>
            <button
              type="button"
              onClick={() => handleSaveDoc()}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-black flex items-center gap-1 shadow-lg cursor-pointer transition ${
                isDirty
                  ? 'bg-gradient-to-r from-emerald-400 to-cyan-400 text-slate-950 hover:brightness-110'
                  : 'bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 hover:bg-emerald-500/30'
              }`}
            >
              <Save className="h-3.5 w-3.5" />
              <span>{isDirty ? 'Lưu ngay' : lastSavedAt ? `Đã lưu ${lastSavedAt}` : 'Lưu & Đồng bộ'}</span>
            </button>
          </div>
        </div>

        {/* Collapsible Saved Docs Drawer */}
        {showDocsDrawer && (
          <div className="rounded-2xl border border-indigo-400/35 bg-slate-950/90 p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xs font-black uppercase tracking-wider text-indigo-200 flex items-center gap-1.5">
                <FolderOpen className="h-4 w-4" />
                Thư Viện Bài Đã Lưu ({savedDocs.length} bài • {(storageBytes / 1024).toFixed(1)} / {Math.round(MAX_STORAGE_BYTES / 1024)} KB)
              </h2>
              <button type="button" onClick={() => setShowDocsDrawer(false)} className="p-1 text-slate-400 hover:text-white cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              <div className="relative flex-1 min-w-[180px]">
                <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={docsSearch}
                  onChange={(e) => setDocsSearch(e.target.value)}
                  placeholder="Tìm bài đã lưu..."
                  className="w-full rounded-xl bg-slate-900 border border-slate-700 pl-8 pr-3 py-1.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <select
                value={docsLangFilter}
                onChange={(e) => setDocsLangFilter(e.target.value)}
                className="rounded-xl bg-slate-900 border border-slate-700 px-3 py-1.5 text-xs text-white"
              >
                <option value="all">Mọi ngôn ngữ</option>
                <option value="en">🇬🇧 Tiếng Anh</option>
                <option value="zh">🇨🇳 Tiếng Trung</option>
                <option value="bilingual">🌐 Song ngữ</option>
              </select>
            </div>
            {filteredSavedDocs.length === 0 ? (
              <div className="text-center text-xs text-slate-400 py-3">Chưa có bài nào được lưu.</div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 max-h-52 overflow-y-auto custom-scrollbar pr-1">
                {filteredSavedDocs.map((item) => (
                  <div
                    key={item.id}
                    className={`rounded-xl border p-2.5 flex flex-col justify-between gap-2 transition ${
                      item.id === doc.id ? 'border-cyan-400 bg-cyan-950/35' : 'border-white/10 bg-slate-900/80 hover:border-slate-600'
                    }`}
                  >
                    <button type="button" onClick={() => handleOpenSavedDoc(item)} className="text-left space-y-1 cursor-pointer">
                      <div className="text-xs font-black text-white line-clamp-2">{item.title}</div>
                      <div className="text-[10px] text-slate-400">
                        {item.lang === 'zh' ? '🇨🇳 Trung' : item.lang === 'bilingual' ? '🌐 Song ngữ' : '🇬🇧 Anh'} • {item.lines?.length || 0} câu
                      </div>
                    </button>
                    <div className="flex items-center justify-between text-[10px] text-slate-500">
                      <span>{new Date(item.updatedAt || Date.now()).toLocaleDateString('vi-VN')}</span>
                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            const dup = duplicateVideoDoc(item.id);
                            if (dup.ok) {
                              setSavedDocs(dup.docs);
                              addToast?.('📄 Đã nhân bản bài.', 'info');
                            }
                          }}
                          className="p-1 text-slate-400 hover:text-cyan-300 cursor-pointer"
                          title="Nhân bản"
                        >
                          <Files className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`Xóa bài "${item.title}"?`)) {
                              setSavedDocs(deleteVideoDoc(item.id));
                              addToast?.('🗑️ Đã xóa bài.', 'info');
                            }
                          }}
                          className="p-1 text-slate-400 hover:text-rose-400 cursor-pointer"
                          title="Xóa"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Source Bar — Strictly Even 4-Mode Strip + Single-Line Input */}
        <div className="space-y-2">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            {[
              { id: 'youtube', icon: Link2, label: 'Link YouTube / Shorts' },
              { id: 'local', icon: Upload, label: 'Video / Audio từ máy' },
              { id: 'direct', icon: Globe, label: 'Link MP4 / WebM' },
              { id: 'library', icon: Library, label: 'Kho 100 Video HD' },
            ].map((m) => {
              const Icon = m.icon;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setImportMode(m.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition ${
                    importMode === m.id
                      ? 'bg-cyan-400 text-slate-950 shadow'
                      : 'bg-slate-900/90 text-slate-300 border border-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{m.label}</span>
                </button>
              );
            })}
          </div>

          {importMode === 'youtube' && (
            <div className="space-y-1.5">
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={ytInput}
                  onChange={(e) => setYtInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleFetchYouTubeMeta('auto');
                  }}
                  placeholder="Dán link YouTube (watch?v=..., youtu.be/..., shorts/...) hoặc link .mp4..."
                  className="flex-1 rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white placeholder-slate-400 focus:border-cyan-400 focus:outline-none"
                />
                {availableTracks.length > 0 && (
                  <select
                    value={activeTrackLang}
                    disabled={loadingMeta}
                    onChange={(e) => handleFetchYouTubeMeta(e.target.value)}
                    className="rounded-xl bg-slate-900 border border-cyan-400/40 px-2.5 py-2 text-xs font-bold text-cyan-200 max-w-[175px] shrink-0"
                    aria-label="Chọn ngôn ngữ phụ đề gốc YouTube"
                    title="Chọn rãnh phụ đề gốc trên YouTube"
                  >
                    {availableTracks.slice(0, 12).map((tk) => {
                      const cleanLabel = /auto/i.test(tk.name) ? tk.name : `${tk.name}${tk.kind === 'asr' ? ' (Auto)' : ''}`;
                      return (
                        <option key={`${tk.languageCode}_${tk.kind}`} value={tk.languageCode}>
                          CC: {cleanLabel}
                        </option>
                      );
                    })}
                  </select>
                )}
                <select
                  value={targetLang}
                  onChange={(e) => setTargetLang(e.target.value)}
                  className="rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs font-bold text-amber-200 shrink-0"
                  aria-label="Ngôn ngữ đích dịch video"
                >
                  <option value="vi">🇻🇳 Dịch sang Việt</option>
                  <option value="en">🇬🇧 Dịch sang Anh</option>
                  <option value="zh">🇨🇳 Dịch sang Trung</option>
                </select>
                <button
                  type="button"
                  disabled={loadingMeta}
                  onClick={() => handleFetchYouTubeMeta('auto')}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60 shrink-0 shadow-lg hover:brightness-110"
                >
                  {loadingMeta ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Languages className="h-3.5 w-3.5" />}
                  <span>{loadingMeta ? 'Đang trích & dịch...' : 'Tải & Dịch Video Ngay'}</span>
                </button>
              </div>
            </div>
          )}

          {importMode === 'direct' && (
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="url"
                value={directUrlInput}
                onChange={(e) => setDirectUrlInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleLoadDirectMediaUrl();
                }}
                placeholder="Dán link video trực tiếp HTTPS (https://.../lesson.mp4, .webm, .mp3)..."
                className="flex-1 rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white placeholder-slate-400 focus:border-cyan-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => handleLoadDirectMediaUrl()}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
              >
                <Video className="h-3.5 w-3.5" />
                <span>Mở &amp; Phát Video</span>
              </button>
            </div>
          )}

          {importMode === 'local' && (
            <div className="flex flex-wrap items-center gap-2">
              <input ref={localMediaFileRef} type="file" accept="video/*,audio/*" onChange={handleSelectLocalMedia} className="hidden" />
              <button
                type="button"
                onClick={() => localMediaFileRef.current?.click()}
                className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-fuchsia-500 to-indigo-500 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>Chọn MP4 / WebM / MOV / MP3 từ máy</span>
              </button>
              {localBlobUrl && (
                <button
                  type="button"
                  disabled={isTranscribingLocal}
                  onClick={handleTranscribeLocalMedia}
                  className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 text-slate-950 text-xs font-black flex items-center gap-1.5 cursor-pointer disabled:opacity-60 shadow"
                >
                  {isTranscribingLocal ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                  <span>{isTranscribingLocal ? 'AI Whisper đang tách lời...' : '🤖 AI Tách Lời & Dịch Video Này'}</span>
                </button>
              )}
              <span className="text-xs text-slate-300">
                {doc.localFileName ? `Đang mở: ${doc.localFileName}` : 'Hỗ trợ AI Whisper Large v3 Turbo tách lời & dịch tối đa 3 phút tự động.'}
              </span>
            </div>
          )}

          {importMode === 'library' && (
            <div className="space-y-2">
              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={libSearch}
                  onChange={(e) => setLibSearch(e.target.value)}
                  placeholder="Tìm trong 100 video (IPA, IELTS, Pinyin, HSK 3.0...)"
                  className="flex-1 min-w-[200px] rounded-xl bg-slate-900 border border-slate-700 px-3 py-1.5 text-xs text-white"
                />
                <select
                  value={libLang}
                  onChange={(e) => setLibLang(e.target.value)}
                  className="rounded-xl bg-slate-900 border border-slate-700 px-3 py-1.5 text-xs text-white"
                >
                  <option value="all">Tất cả (100)</option>
                  <option value="en">🇬🇧 Tiếng Anh (50)</option>
                  <option value="zh">🇨🇳 Tiếng Trung (50)</option>
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 max-h-44 overflow-y-auto custom-scrollbar pr-1">
                {libraryMatches.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => handleImportFromLibrary(v)}
                    className="text-left flex items-center gap-2 p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/10 hover:border-cyan-400/50 transition cursor-pointer"
                  >
                    <img
                      src={`https://i.ytimg.com/vi/${v.youtubeId}/default.jpg`}
                      alt={v.title}
                      loading="lazy"
                      className="w-12 h-9 rounded-lg object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-[11px] font-bold text-white line-clamp-2">{v.title}</div>
                      <div className="text-[10px] text-cyan-300 truncate">{v.lang === 'zh' ? '🇨🇳' : '🇬🇧'} {v.channel}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {showMetaFields && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 pt-1">
              <input
                type="text"
                value={doc.title}
                onChange={(e) => updateDoc({ title: e.target.value })}
                placeholder="Tiêu đề bài..."
                className="sm:col-span-2 rounded-xl bg-slate-900 border border-slate-700 px-3 py-1.5 text-xs font-bold text-white focus:border-cyan-400 focus:outline-none"
              />
              <select
                value={doc.lang}
                onChange={(e) => updateDoc({ lang: e.target.value })}
                className="rounded-xl bg-slate-900 border border-slate-700 px-3 py-1.5 text-xs text-white"
              >
                <option value="en">🇬🇧 Tiếng Anh</option>
                <option value="zh">🇨🇳 Tiếng Trung</option>
                <option value="bilingual">🌐 Song ngữ Anh – Trung</option>
              </select>
              <input
                type="text"
                value={doc.level}
                onChange={(e) => updateDoc({ level: e.target.value })}
                placeholder="Trình độ (A2, B1, HSK 3...)"
                className="rounded-xl bg-slate-900 border border-slate-700 px-3 py-1.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>
          )}

          {metaNotice && (
            <div className="rounded-xl bg-cyan-950/45 border border-cyan-400/35 px-3 py-1.5 text-[11px] text-cyan-100 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <AlertCircle className="h-3.5 w-3.5 text-cyan-300 shrink-0" />
                <span className="truncate sm:whitespace-normal">{metaNotice}</span>
              </div>
              <button type="button" onClick={() => setMetaNotice('')} className="text-slate-400 hover:text-white shrink-0 cursor-pointer">
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* MAIN SPLIT CINEMA STUDIO — IMMEDIATELY ABOVE THE FOLD */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-start">
        {/* LEFT (6 COLS): CINEMA PLAYER + LIVE DUAL SUBTITLE BAR + UNIFIED REAL-TIME CONTROLS */}
        <div className="lg:col-span-6 lg:sticky lg:top-20 space-y-3">
          <div className="rounded-3xl border border-cyan-400/30 bg-[#070b1a] overflow-hidden shadow-2xl">
            {/* 16:9 Video Frame */}
            <div className="relative aspect-video w-full bg-black flex items-center justify-center overflow-hidden">
              {doc.sourceType === 'direct' && doc.directMediaUrl ? (
                localIsAudio ? (
                  <div className="w-full p-6 text-center space-y-3">
                    <div className="text-3xl">🎧</div>
                    <div className="text-xs font-bold text-white truncate">{doc.title}</div>
                    <audio
                      ref={mediaRef}
                      src={doc.directMediaUrl}
                      controls
                      onPlay={() => setIsPlaying(true)}
                      onPause={() => setIsPlaying(false)}
                      onTimeUpdate={handleHtmlMediaTimeUpdate}
                      className="w-full"
                    />
                  </div>
                ) : (
                  <video
                    ref={mediaRef}
                    src={doc.directMediaUrl}
                    controls
                    playsInline
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                    onTimeUpdate={handleHtmlMediaTimeUpdate}
                    className="w-full h-full object-contain bg-black"
                  />
                )
              ) : doc.sourceType === 'local' ? (
                localBlobUrl ? (
                  localIsAudio ? (
                    <div className="w-full p-6 text-center space-y-3">
                      <div className="text-3xl">🎧</div>
                      <div className="text-xs font-bold text-white truncate">{doc.localFileName}</div>
                      <audio
                        ref={mediaRef}
                        src={localBlobUrl}
                        controls
                        onPlay={() => setIsPlaying(true)}
                        onPause={() => setIsPlaying(false)}
                        onTimeUpdate={handleHtmlMediaTimeUpdate}
                        className="w-full"
                      />
                    </div>
                  ) : (
                    <video
                      ref={mediaRef}
                      src={localBlobUrl}
                      controls
                      playsInline
                      onPlay={() => setIsPlaying(true)}
                      onPause={() => setIsPlaying(false)}
                      onTimeUpdate={handleHtmlMediaTimeUpdate}
                      className="w-full h-full object-contain bg-black"
                    />
                  )
                ) : (
                  <div className="p-6 text-center space-y-2">
                    <div className="text-xs text-slate-300">
                      Bài này gắn tệp cục bộ: <strong>{doc.localFileName || 'Chưa chọn'}</strong>
                    </div>
                    <button
                      type="button"
                      onClick={() => localMediaFileRef.current?.click()}
                      className="px-3.5 py-1.5 rounded-xl bg-fuchsia-500/20 border border-fuchsia-400/40 text-fuchsia-200 text-xs font-bold cursor-pointer"
                    >
                      Chọn lại tệp trên máy để phát
                    </button>
                  </div>
                )
              ) : doc.youtubeId ? (
                isPlayerMounted ? (
                  <iframe
                    ref={ytIframeRef}
                    key={doc.youtubeId}
                    onLoad={() => {
                      handshakeYouTubeIframe();
                      setTimeout(handshakeYouTubeIframe, 600);
                    }}
                    className="w-full h-full border-0"
                    src={`https://www.youtube.com/embed/${doc.youtubeId}?enablejsapi=1&rel=0&modestbranding=1&playsinline=1${typeof window !== 'undefined' && window.location?.origin ? `&origin=${encodeURIComponent(window.location.origin)}` : ''}`}
                    title={doc.title}
                    referrerPolicy="strict-origin-when-cross-origin"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setIsPlayerMounted(true);
                      markSubsystemActive('video_composer_player', 20);
                    }}
                    className="group relative w-full h-full flex items-center justify-center cursor-pointer"
                  >
                    <img
                      src={`https://i.ytimg.com/vi/${doc.youtubeId}/hqdefault.jpg`}
                      alt={doc.title}
                      className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition"
                    />
                    <span className="absolute flex h-14 w-14 items-center justify-center rounded-full bg-rose-500 text-white shadow-xl group-hover:scale-110 transition">
                      <Play className="h-6 w-6 fill-current ml-0.5" />
                    </span>
                  </button>
                )
              ) : (
                <div className="p-6 text-center text-xs text-slate-400 space-y-1.5">
                  <div className="text-2xl">🎬</div>
                  <div>Dán link YouTube, chọn 100 Video HD hoặc mở tệp MP4 để dịch tự động ngay!</div>
                </div>
              )}

              {/* Floating Dual-Subtitle Overlay on HTML5 Local/MP4 Video */}
              {showOverlaySubOnVideo && activeCue && (doc.sourceType === 'local' || doc.sourceType === 'direct') && !localIsAudio && (
                <div className="pointer-events-none absolute bottom-12 left-3 right-3 flex justify-center">
                  <div className="max-w-full rounded-xl bg-black/80 px-3.5 py-2 text-center border border-white/15 shadow-lg">
                    <div className="text-xs sm:text-sm font-black text-white">{activeCue.text}</div>
                    {activeCue.translation && (
                      <div className="text-[11px] sm:text-xs font-bold text-emerald-300 mt-0.5">{activeCue.translation}</div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* LIVE SYNCED CINEMA DUAL-SUBTITLE BAR (WITH CLICKABLE WORDS!) */}
            <div
              data-video-dual-subtitle="true"
              className="px-4 py-3 bg-gradient-to-b from-[#0b1026] to-[#080c1d] border-t border-cyan-400/35 space-y-1.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
                  <Subtitles className="h-3.5 w-3.5" />
                  <span>
                    Phụ Đề Song Ngữ • [{formatTimestamp(activeCue?.startSec ?? playerCurrentSec)}]
                    {isPlaying && ytApiReady ? ' • 🟢 Đồng bộ trực tiếp' : ''}
                  </span>
                </span>
                {activeCue && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => speakOriginal(activeCue.text)}
                      className="px-2 py-0.5 rounded-lg bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 hover:bg-cyan-500 hover:text-slate-950 text-[10px] font-black cursor-pointer"
                    >
                      🔊 Đọc
                    </button>
                    <button
                      type="button"
                      onClick={() => speakOriginal(activeCue.text, { slow: true })}
                      className="px-2 py-0.5 rounded-lg bg-amber-500/20 border border-amber-400/40 text-amber-200 hover:bg-amber-400 hover:text-slate-950 text-[10px] font-black cursor-pointer"
                    >
                      🐢 0.7x
                    </button>
                    <button
                      type="button"
                      onClick={() => setLoopCueId((prev) => (prev === activeCue.id ? '' : activeCue.id))}
                      className={`px-2 py-0.5 rounded-lg border text-[10px] font-black flex items-center gap-1 cursor-pointer ${
                        loopCueId === activeCue.id
                          ? 'bg-fuchsia-500 border-fuchsia-300 text-white shadow'
                          : 'bg-slate-800 border-white/15 text-slate-300 hover:text-white'
                      }`}
                    >
                      <Repeat className="h-3 w-3" />
                      <span>{loopCueId === activeCue.id ? 'Đang lặp' : 'Lặp câu'}</span>
                    </button>
                  </div>
                )}
              </div>

              {activeCue ? (
                <>
                  <div className="leading-snug">
                    {renderClickableTokens(activeCue.text || 'Chưa có câu gốc', activeCue.text, true)}
                  </div>
                  {activeCue.phonetic && (
                    <div className="text-xs font-mono-code text-amber-300">{activeCue.phonetic}</div>
                  )}
                  <div className="text-xs sm:text-sm font-bold text-emerald-300 leading-snug">
                    {activeCue.translation
                      ? `🇻🇳 ${activeCue.translation}`
                      : '⏳ Bấm "🌐 Dịch Toàn Bộ" bên dưới để dịch tự động toàn bộ phụ đề!'}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    💡 Mẹo: Bấm vào <strong>bất kỳ từ nào</strong> ở dòng chữ trắng phía trên để tra nghĩa tức thì &amp; lưu vào Từ Vựng!
                  </div>
                </>
              ) : (
                <div className="text-xs text-slate-400 py-1">
                  Chưa có dòng phụ đề. Bấm <strong>Tải &amp; Dịch Video Ngay</strong>, <strong>AI Nghe Tab (Whisper)</strong> hoặc nạp file <code>.SRT</code>.
                </div>
              )}

              {/* INSTANT CLICK-A-WORD POPUP CARD */}
              {wordLookup && (
                <div
                  data-video-word-popup="true"
                  className="mt-2 rounded-2xl border border-amber-400/50 bg-[#121736] p-2.5 flex flex-wrap items-center justify-between gap-2 shadow-lg"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-black text-amber-300">{wordLookup.word}</span>
                      {wordLookup.phonetic && (
                        <span className="text-xs font-mono-code text-cyan-300">{wordLookup.phonetic}</span>
                      )}
                      {wordLookup.loading ? (
                        <span className="text-xs text-slate-300 flex items-center gap-1">
                          <Loader2 className="h-3 w-3 animate-spin" /> Đang tra nghĩa...
                        </span>
                      ) : (
                        <span className="text-xs sm:text-sm font-bold text-emerald-300">→ {wordLookup.meaning}</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => speakOriginal(wordLookup.word)}
                      className="px-2 py-1 rounded-lg bg-cyan-500/20 text-cyan-200 hover:bg-cyan-500 hover:text-slate-950 text-[10px] font-black cursor-pointer"
                    >
                      🔊 Nghe
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveLookedUpWord}
                      className="px-2.5 py-1 rounded-lg bg-emerald-500 text-slate-950 hover:brightness-110 text-[10px] font-black flex items-center gap-1 cursor-pointer"
                    >
                      <BookmarkPlus className="h-3 w-3" />
                      <span>Lưu từ</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setWordLookup(null)}
                      className="p-1 text-slate-400 hover:text-white cursor-pointer"
                      aria-label="Đóng tra từ"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* UNIFIED REAL-TIME TRANSPORT BAR (YOUTUBE + LOCAL + DIRECT MP4!) */}
            <div
              data-video-realtime-controls="true"
              className="p-3 bg-slate-900/95 border-t border-white/10 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={togglePlayPause}
                    className="px-3 py-1.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-black flex items-center gap-1 cursor-pointer shadow"
                  >
                    {isPlaying ? <Pause className="h-3.5 w-3.5 fill-current" /> : <Play className="h-3.5 w-3.5 fill-current" />}
                    <span>{isPlaying ? 'Tạm dừng' : 'Phát'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => seekPlayerTo(Math.max(0, playerCurrentSec - 5))}
                    className="px-2 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold flex items-center gap-0.5 cursor-pointer"
                    title="Lùi 5 giây"
                  >
                    <SkipBack className="h-3 w-3" /> -5s
                  </button>
                  <button
                    type="button"
                    onClick={() => seekPlayerTo(playerCurrentSec + 5)}
                    className="px-2 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold flex items-center gap-0.5 cursor-pointer"
                    title="Tua tới 5 giây"
                  >
                    +5s <SkipForward className="h-3 w-3" />
                  </button>
                  <span className="px-2 py-1 rounded-lg bg-slate-950 border border-white/10 font-mono-code font-black text-cyan-300">
                    {formatTimestamp(playerCurrentSec)}
                    {playerDurationSec > 0 ? ` / ${formatTimestamp(playerDurationSec)}` : ''}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1">
                  {SPEED_OPTIONS.map((sp) => (
                    <button
                      key={sp}
                      type="button"
                      onClick={() => setPlaybackRate(sp)}
                      className={`px-1.5 py-1 rounded-lg font-bold cursor-pointer ${
                        playbackRate === sp ? 'bg-amber-400 text-slate-950' : 'bg-slate-800 text-slate-300 hover:text-white'
                      }`}
                    >
                      {sp}x
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setAutoPauseCue((v) => !v)}
                    className={`px-2 py-1 rounded-lg font-bold border cursor-pointer ${
                      autoPauseCue
                        ? 'bg-fuchsia-500/30 border-fuchsia-400 text-fuchsia-200'
                        : 'bg-slate-800 border-white/10 text-slate-300 hover:text-white'
                    }`}
                    title="Tự động dừng sau mỗi câu để bạn đọc nhại theo (Shadowing)"
                  >
                    ⏸ Dừng từng câu
                  </button>
                </div>
              </div>

              {/* Strictly Even 2×2 Smart Video Translation Action Grid */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={isTranslatingLines || doc.lines.length === 0}
                  onClick={() => handleTranslateAllLines(false)}
                  className="px-3 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 shadow"
                >
                  {isTranslatingLines ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Languages className="h-3.5 w-3.5" />}
                  <span>{isTranslatingLines ? 'Đang dịch...' : '🌐 Dịch Toàn Bộ'}</span>
                </button>
                <button
                  type="button"
                  onClick={toggleTabWhisperCapture}
                  className={`px-3 py-2 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition ${
                    isTabWhisperLive
                      ? 'bg-rose-500 text-white animate-pulse shadow-lg'
                      : 'bg-fuchsia-500/20 border border-fuchsia-400/50 text-fuchsia-100 hover:bg-fuchsia-500/35'
                  }`}
                  title="Dùng AI Whisper nghe trực tiếp âm thanh từ tab video đang phát (kể cả video không có phụ đề CC!)"
                >
                  <Radio className="h-3.5 w-3.5" />
                  <span>{isTabWhisperLive ? '⏹ Dừng AI Nghe Tab' : '🤖 AI Nghe Tab (Whisper)'}</span>
                </button>
                <button
                  type="button"
                  onClick={toggleDictation}
                  disabled={!speechSupported}
                  className={`px-3 py-2 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition disabled:opacity-50 ${
                    isDictating
                      ? 'bg-rose-500 text-white animate-pulse'
                      : 'bg-indigo-500/25 border border-indigo-400/40 text-indigo-100 hover:bg-indigo-500/35'
                  }`}
                >
                  {isDictating ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
                  <span>{isDictating ? '⏹ Dừng Micro Live' : '🎙️ Thu Âm & Dịch Live'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowPastePanel((v) => !v)}
                  className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/10 text-xs font-bold text-white flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ClipboardPaste className="h-3.5 w-3.5 text-amber-300" />
                  <span>📋 Dán / Nạp .SRT</span>
                </button>
              </div>

              {isDictating && (
                <div className="flex items-center justify-between gap-2 rounded-xl bg-rose-950/45 border border-rose-400/40 px-3 py-1.5 text-xs text-rose-100">
                  <span>🎙️ {interimText || `Đang lắng nghe (${dictationLang})...`}</span>
                  <select
                    value={dictationLang}
                    onChange={(e) => setDictationLang(e.target.value)}
                    className="rounded-lg bg-slate-950 border border-slate-700 px-2 py-0.5 text-[11px] text-white"
                  >
                    <option value="en-US">🇬🇧 Anh (US)</option>
                    <option value="en-GB">🇬🇧 Anh (UK)</option>
                    <option value="zh-CN">🇨🇳 Trung</option>
                    <option value="vi-VN">🇻🇳 Việt</option>
                  </select>
                </div>
              )}

              {/* Deep AI Lesson Composer CTA */}
              <button
                type="button"
                disabled={isAiComposing}
                onClick={handleAiCompose}
                className="w-full py-2 px-4 rounded-2xl bg-gradient-to-r from-fuchsia-500 via-indigo-500 to-cyan-500 text-white text-xs font-black shadow-lg hover:brightness-110 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {isAiComposing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4 text-amber-200" />}
                <span>
                  {isAiComposing
                    ? 'AI đang phân tích IPA/Pinyin, Ngữ pháp & Quiz...'
                    : '✨ AI Soạn Giáo Trình + IPA/Pinyin + Ngữ Pháp + Quiz Siêu Chi Tiết'}
                </span>
              </button>
              {aiError && (
                <div className="rounded-xl bg-rose-950/50 border border-rose-400/40 px-3 py-1.5 text-[11px] text-rose-200">
                  {aiError}
                </div>
              )}
            </div>
          </div>

          {/* Bulk Paste / SRT / VTT Import Panel */}
          {showPastePanel && (
            <div className="rounded-3xl border border-amber-400/35 bg-slate-950/95 p-4 space-y-3 shadow-xl">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-black text-amber-200 uppercase">Dán Transcript / YouTube / File .SRT / .VTT</h3>
                <button type="button" onClick={() => setShowPastePanel(false)} className="text-slate-400 hover:text-white cursor-pointer">
                  <X className="h-4 w-4" />
                </button>
              </div>
              <textarea
                rows={5}
                value={rawPasteText}
                onChange={(e) => setRawPasteText(e.target.value)}
                placeholder={'0:00\nHello everyone, welcome back!\n0:04\nToday we will practice daily English.'}
                className="w-full rounded-xl bg-slate-900 border border-slate-700 p-2.5 text-xs text-white font-mono-code focus:border-amber-400 focus:outline-none"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <select
                    value={pasteMode}
                    onChange={(e) => setPasteMode(e.target.value)}
                    className="rounded-xl bg-slate-900 border border-slate-700 px-2.5 py-1.5 text-[11px] text-white"
                  >
                    <option value="replace">Thay thế danh sách</option>
                    <option value="append">Nối thêm vào cuối</option>
                  </select>
                  <input ref={subtitleFileRef} type="file" accept=".srt,.vtt,.txt" onChange={handleUploadSubtitleFile} className="hidden" />
                  <button
                    type="button"
                    onClick={() => subtitleFileRef.current?.click()}
                    className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 cursor-pointer"
                  >
                    📂 Mở file .SRT/.VTT
                  </button>
                </div>
                <button
                  type="button"
                  onClick={handleApplyPastedTranscript}
                  className="px-4 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black cursor-pointer"
                >
                  Tách dòng ngay
                </button>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT (6 COLS): EVEN 6-TAB SYNCHRONIZED BILINGUAL LEARNING WORKSPACE */}
        <div className="lg:col-span-6 space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 bg-slate-900/90 border border-white/10 rounded-2xl p-1.5">
            {[
              { id: 'transcript', label: `Transcript (${doc.lines.length})`, icon: '📝' },
              { id: 'guide', label: 'Giáo Trình', icon: '📖' },
              { id: 'vocab', label: `Từ Vựng (${doc.vocabulary.length + doc.grammar.length})`, icon: '🔤' },
              { id: 'practice', label: `Luyện Tập (${doc.quiz.length})`, icon: '🧠' },
              { id: 'export', label: 'Xuất File', icon: '📤' },
              { id: 'library', label: 'Kho 100 Video', icon: '🎬' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`px-2.5 py-2 rounded-xl text-xs font-black transition cursor-pointer flex items-center justify-center gap-1.5 ${
                  activeTab === t.id
                    ? 'bg-gradient-to-r from-cyan-500 to-indigo-500 text-white shadow'
                    : 'bg-slate-950/70 text-slate-300 hover:text-white'
                }`}
              >
                <span>{t.icon}</span>
                <span>{t.label}</span>
              </button>
            ))}
          </div>

          {/* TAB 1: SYNCHRONIZED BILINGUAL SUBTITLE STREAM (READER + EDITOR MODES!) */}
          {activeTab === 'transcript' && (
            <div className="rounded-3xl border border-white/10 bg-slate-950/90 p-3.5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="relative flex-1 min-w-[160px]">
                  <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={lineSearch}
                    onChange={(e) => setLineSearch(e.target.value)}
                    placeholder="Tìm trong phụ đề song ngữ..."
                    className="w-full rounded-xl bg-slate-900 border border-slate-700 pl-8 pr-3 py-1.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setTranscriptViewMode((m) => (m === 'reader' ? 'edit' : 'reader'))}
                    className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-black flex items-center gap-1 cursor-pointer ${
                      transcriptViewMode === 'reader'
                        ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200'
                        : 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                    }`}
                  >
                    {transcriptViewMode === 'reader' ? <Edit3 className="h-3 w-3" /> : <Subtitles className="h-3 w-3" />}
                    <span>{transcriptViewMode === 'reader' ? 'Sửa lời thoại' : 'Chế độ Học'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAutoScrollTranscript((v) => !v)}
                    className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-bold cursor-pointer ${
                      autoScrollTranscript ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200' : 'bg-slate-900 border-white/10 text-slate-400'
                    }`}
                  >
                    {autoScrollTranscript ? '🔄 Tự cuộn' : 'Tắt cuộn'}
                  </button>
                  <button
                    type="button"
                    onClick={addLineAtNow}
                    className="px-2.5 py-1.5 rounded-xl bg-slate-800 border border-white/10 text-[11px] font-bold text-cyan-200 hover:text-white cursor-pointer"
                  >
                    + Dòng
                  </button>
                  <button
                    type="button"
                    onClick={() => stopSpeaking()}
                    className="px-2 py-1.5 rounded-xl bg-rose-500/15 border border-rose-400/30 text-[11px] font-bold text-rose-200 flex items-center gap-1 cursor-pointer"
                    title="Dừng đọc TTS"
                  >
                    <Square className="h-3 w-3 fill-current" />
                  </button>
                </div>
              </div>

              {visibleLines.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/15 p-8 text-center space-y-2 text-xs text-slate-400">
                  <FileText className="h-8 w-8 mx-auto text-slate-500" />
                  <div>Chưa có phụ đề nào. Dán link YouTube bấm <strong>Tải &amp; Dịch Video Ngay</strong>, bật <strong>AI Nghe Tab (Whisper)</strong> hoặc nạp <strong>.SRT</strong>.</div>
                </div>
              ) : transcriptViewMode === 'reader' ? (
                /* LANGUAGE-REACTOR STYLE LIVE BILINGUAL READER */
                <div
                  data-video-reader-mode="true"
                  className="space-y-2 max-h-[650px] overflow-y-auto custom-scrollbar pr-1"
                >
                  {visibleLines.map(({ ln, idx }) => {
                    const isActive = activeCue?.id === ln.id;
                    const isLooped = loopCueId === ln.id;
                    const shadowRes = shadowingScores[ln.id];
                    return (
                      <div
                        key={ln.id}
                        ref={(el) => {
                          if (el) transcriptItemRefs.current.set(ln.id, el);
                          else transcriptItemRefs.current.delete(ln.id);
                        }}
                        onClick={() => seekPlayerTo(ln.startSec, ln.id, true)}
                        className={`rounded-2xl border p-3 space-y-1.5 transition cursor-pointer ${
                          isActive
                            ? 'border-cyan-400 bg-gradient-to-r from-cyan-950/60 via-indigo-950/50 to-slate-900/90 shadow-lg'
                            : 'border-white/10 bg-slate-900/75 hover:border-cyan-400/40 hover:bg-slate-900'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] font-black text-slate-500">#{idx + 1}</span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                seekPlayerTo(ln.startSec, ln.id, true);
                              }}
                              className={`px-2 py-0.5 rounded-lg border text-[11px] font-mono-code font-black cursor-pointer ${
                                isActive
                                  ? 'bg-cyan-400 border-cyan-300 text-slate-950'
                                  : 'bg-cyan-500/15 border-cyan-400/35 text-cyan-200 hover:bg-cyan-400 hover:text-slate-950'
                              }`}
                            >
                              ▶ {formatTimestamp(ln.startSec)}
                            </button>
                            {shadowRes && (
                              <span
                                className={`px-2 py-0.5 rounded-lg text-[10px] font-black ${
                                  shadowRes.score >= 80
                                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                                    : 'bg-amber-500/20 text-amber-200 border border-amber-400/40'
                                }`}
                              >
                                🎤 {shadowRes.score}%
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                speakOriginal(ln.text);
                              }}
                              className="px-2 py-0.5 rounded-lg bg-cyan-500/15 text-cyan-200 hover:bg-cyan-500 hover:text-slate-950 text-[10px] font-bold cursor-pointer"
                            >
                              🔊
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setLoopCueId((prev) => (prev === ln.id ? '' : ln.id));
                                seekPlayerTo(ln.startSec, ln.id, true);
                              }}
                              className={`px-2 py-0.5 rounded-lg text-[10px] font-bold cursor-pointer ${
                                isLooped ? 'bg-fuchsia-500 text-white' : 'bg-slate-800 text-slate-300 hover:text-white'
                              }`}
                              title="Lặp lại đúng câu này"
                            >
                              🔁
                            </button>
                            {speechSupported && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleShadowSentence(ln);
                                }}
                                className={`px-2 py-0.5 rounded-lg text-[10px] font-bold cursor-pointer ${
                                  shadowingCueId === ln.id
                                    ? 'bg-rose-500 text-white animate-pulse'
                                    : 'bg-indigo-500/20 text-indigo-200 hover:bg-indigo-500 hover:text-white'
                                }`}
                                title="Đọc nhại theo câu này để chấm điểm %"
                              >
                                {shadowingCueId === ln.id ? '⏹ Đang nghe' : '🎤 Nói'}
                              </button>
                            )}
                          </div>
                        </div>

                        <div>{renderClickableTokens(ln.text, ln.text, false)}</div>
                        {ln.phonetic && <div className="text-[11px] font-mono-code text-amber-300">{ln.phonetic}</div>}
                        {ln.translation && (
                          <div className="text-xs font-bold text-emerald-300 leading-snug">🇻🇳 {ln.translation}</div>
                        )}
                        {ln.note && <div className="text-[10px] text-slate-400 italic">💡 {ln.note}</div>}
                      </div>
                    );
                  })}
                </div>
              ) : (
                /* DIRECT INLINE EDITOR MODE */
                <div className="space-y-2.5 max-h-[650px] overflow-y-auto custom-scrollbar pr-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-amber-200 font-bold">✏️ Chế độ Chỉnh sửa trực tiếp mốc thời gian &amp; lời dịch</span>
                    <button
                      type="button"
                      onClick={() => setCompactLines((v) => !v)}
                      className="px-2.5 py-1 rounded-lg bg-slate-900 border border-white/10 text-[11px] font-bold text-slate-300 cursor-pointer"
                    >
                      {compactLines ? 'Mở rộng ô' : 'Thu gọn'}
                    </button>
                  </div>
                  {visibleLines.map(({ ln, idx }) => (
                    <div key={ln.id} className="rounded-2xl border border-white/10 bg-slate-900/80 p-3 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-black text-slate-500">#{idx + 1}</span>
                          <button
                            type="button"
                            onClick={() => seekPlayerTo(ln.startSec, ln.id)}
                            className="px-2 py-0.5 rounded-lg bg-cyan-500/20 border border-cyan-400/40 text-[11px] font-mono-code font-black text-cyan-200 cursor-pointer"
                          >
                            ▶ {formatTimestamp(ln.startSec)}
                          </button>
                          <input
                            type="text"
                            defaultValue={formatTimestamp(ln.startSec)}
                            key={`${ln.id}_${ln.startSec}`}
                            onBlur={(e) => updateLine(ln.id, { startSec: parseTimestamp(e.target.value) })}
                            className="w-16 rounded-lg bg-slate-950 border border-slate-700 px-1.5 py-0.5 text-[11px] font-mono-code text-slate-200 text-center"
                          />
                        </div>
                        <div className="flex items-center gap-1">
                          <button type="button" onClick={() => speakOriginal(ln.text)} className="px-2 py-1 rounded-lg bg-cyan-500/15 text-cyan-200 text-[10px] font-bold cursor-pointer">
                            🔊
                          </button>
                          <button type="button" onClick={() => moveLine(idx, -1)} disabled={idx === 0} className="p-1 text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer">
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button type="button" onClick={() => moveLine(idx, 1)} disabled={idx === doc.lines.length - 1} className="p-1 text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer">
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button type="button" onClick={() => removeLine(ln.id)} className="p-1 text-rose-400 hover:text-rose-300 cursor-pointer">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      <textarea
                        rows={compactLines ? 1 : 2}
                        value={ln.text}
                        onChange={(e) => updateLine(ln.id, { text: e.target.value })}
                        placeholder="Câu gốc (Tiếng Anh / Chữ Hán)..."
                        className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-1.5 text-sm font-bold text-white focus:border-cyan-400 focus:outline-none"
                      />
                      {!compactLines && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={ln.phonetic}
                            onChange={(e) => updateLine(ln.id, { phonetic: e.target.value })}
                            placeholder="Phiên âm (IPA hoặc Pinyin)..."
                            className="rounded-xl bg-slate-950 border border-slate-800 px-3 py-1.5 text-xs font-mono-code text-cyan-300"
                          />
                          <input
                            type="text"
                            value={ln.translation}
                            onChange={(e) => updateLine(ln.id, { translation: e.target.value })}
                            placeholder="Dịch nghĩa tiếng Việt..."
                            className="rounded-xl bg-slate-950 border border-slate-800 px-3 py-1.5 text-xs text-emerald-200"
                          />
                          <input
                            type="text"
                            value={ln.note}
                            onChange={(e) => updateLine(ln.id, { note: e.target.value })}
                            placeholder="Ghi chú phát âm / ngữ pháp..."
                            className="sm:col-span-2 rounded-xl bg-slate-950 border border-slate-800 px-3 py-1 text-[11px] text-slate-300"
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: FULL BILINGUAL STUDY GUIDE */}
          {activeTab === 'guide' && (
            <div className="rounded-3xl border border-white/10 bg-slate-950/90 p-4 space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-black text-cyan-300 uppercase flex items-center gap-1.5">
                  <BookOpen className="h-4 w-4" /> 1. Tóm tắt bài học
                </label>
                <textarea
                  rows={3}
                  value={doc.summary}
                  onChange={(e) => updateDoc({ summary: e.target.value })}
                  placeholder="Nhập tóm tắt nội dung video hoặc bấm 'AI Soạn Giáo Trình'..."
                  className="w-full rounded-2xl bg-slate-900 border border-slate-700 p-3 text-xs sm:text-sm text-slate-100 leading-relaxed focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {[
                  { key: 'objectives', title: '2. Mục tiêu học tập', icon: GraduationCap, accent: 'text-indigo-300', bullet: '•' },
                  { key: 'keyPoints', title: '3. Ý chính trọng tâm', icon: CheckCircle2, accent: 'text-emerald-300', bullet: '✓' },
                ].map((sec) => {
                  const Icon = sec.icon;
                  const items = doc[sec.key] || [];
                  return (
                    <div key={sec.key} className="rounded-2xl bg-slate-900/80 border border-white/10 p-3.5 space-y-2">
                      <div className="flex items-center justify-between">
                        <h3 className={`text-xs font-black uppercase flex items-center gap-1.5 ${sec.accent}`}>
                          <Icon className="h-3.5 w-3.5" /> {sec.title}
                        </h3>
                        <button type="button" onClick={() => updateDoc({ [sec.key]: [...items, ''] })} className="text-[11px] font-bold text-cyan-300 cursor-pointer">
                          + Thêm ý
                        </button>
                      </div>
                      <div className="space-y-1.5">
                        {items.map((val, i) => (
                          <div key={i} className="flex items-center gap-1.5">
                            <span className={`${sec.accent} font-black text-xs`}>{sec.bullet}</span>
                            <input
                              type="text"
                              value={val}
                              onChange={(e) => {
                                const copy = [...items];
                                copy[i] = e.target.value;
                                updateDoc({ [sec.key]: copy });
                              }}
                              className="flex-1 rounded-lg bg-slate-950 border border-slate-800 px-2.5 py-1 text-xs text-slate-200"
                            />
                            <button type="button" onClick={() => updateDoc({ [sec.key]: items.filter((_, idx) => idx !== i) })} className="text-slate-500 hover:text-rose-400 cursor-pointer">
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                        {items.length === 0 && <div className="text-[11px] text-slate-500 italic">Chưa có mục nào.</div>}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-black text-amber-200 uppercase">4. Bản đọc song ngữ toàn bài</h3>
                  <div className="flex flex-wrap gap-1.5 text-[11px]">
                    {[
                      { label: 'Phiên âm', active: showPhonetic, set: setShowPhonetic },
                      { label: 'Dịch Việt', active: showTranslation, set: setShowTranslation },
                      { label: 'Ghi chú', active: showNotes, set: setShowNotes },
                      { label: 'Chữ lớn', active: largeReadingFont, set: setLargeReadingFont },
                    ].map((opt) => (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => opt.set((v) => !v)}
                        className={`px-2 py-1 rounded-lg font-bold border cursor-pointer ${
                          opt.active ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200' : 'bg-slate-900 border-white/10 text-slate-400'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-2 max-h-[380px] overflow-y-auto custom-scrollbar pr-1">
                  {doc.lines.map((ln) => (
                    <div key={ln.id} className="rounded-xl bg-slate-900/75 border border-white/5 p-3 flex items-start justify-between gap-3">
                      <div className="space-y-0.5 min-w-0">
                        <button type="button" onClick={() => seekPlayerTo(ln.startSec, ln.id)} className="text-[10px] font-mono-code font-bold text-cyan-400 hover:underline cursor-pointer">
                          [{formatTimestamp(ln.startSec)}]
                        </button>
                        <div className={`font-black text-white leading-snug ${largeReadingFont ? 'text-lg' : 'text-sm'}`}>{ln.text}</div>
                        {showPhonetic && ln.phonetic && <div className="text-xs font-mono-code text-cyan-300">{ln.phonetic}</div>}
                        {showTranslation && ln.translation && (
                          <div className={`text-emerald-200 ${largeReadingFont ? 'text-base' : 'text-xs'}`}>→ {ln.translation}</div>
                        )}
                        {showNotes && ln.note && <div className="text-[11px] text-slate-400 italic">💡 {ln.note}</div>}
                      </div>
                      <button type="button" onClick={() => speakOriginal(ln.text)} className="p-2 rounded-xl bg-cyan-500/15 text-cyan-200 hover:bg-cyan-500 hover:text-slate-950 shrink-0 cursor-pointer">
                        <Volume2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-black text-slate-300 uppercase">5. Ghi chú cá nhân</label>
                <textarea
                  rows={2}
                  value={doc.personalNotes}
                  onChange={(e) => updateDoc({ personalNotes: e.target.value })}
                  placeholder="Viết thêm cảm nhận hoặc ví dụ tự đặt..."
                  className="w-full rounded-2xl bg-slate-900 border border-slate-700 p-3 text-xs text-slate-200"
                />
              </div>
            </div>
          )}

          {/* TAB 3: AUTO-EXTRACTED VOCABULARY & GRAMMAR */}
          {activeTab === 'vocab' && (
            <div className="space-y-4">
              <div className="rounded-3xl border border-white/10 bg-slate-950/90 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black text-cyan-300 uppercase">Bảng Từ Vựng Trọng Tâm ({doc.vocabulary.length})</h3>
                  <button
                    type="button"
                    onClick={() => updateDoc({ vocabulary: [...doc.vocabulary, { word: '', phonetic: '', pos: '', meaning: '', example: '' }] })}
                    className="px-3 py-1 rounded-xl bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 text-xs font-bold cursor-pointer"
                  >
                    + Thêm từ vựng
                  </button>
                </div>
                <div className="space-y-2 max-h-[380px] overflow-y-auto custom-scrollbar pr-1">
                  {doc.vocabulary.map((v, idx) => (
                    <div key={idx} className="rounded-2xl bg-slate-900/80 border border-white/10 p-3 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                      <input
                        type="text"
                        value={v.word}
                        onChange={(e) => {
                          const copy = [...doc.vocabulary];
                          copy[idx] = { ...copy[idx], word: e.target.value };
                          updateDoc({ vocabulary: copy });
                        }}
                        placeholder="Từ / Hán tự"
                        className="sm:col-span-3 rounded-lg bg-slate-950 border border-slate-700 px-2.5 py-1.5 text-xs font-black text-white"
                      />
                      <input
                        type="text"
                        value={v.phonetic}
                        onChange={(e) => {
                          const copy = [...doc.vocabulary];
                          copy[idx] = { ...copy[idx], phonetic: e.target.value };
                          updateDoc({ vocabulary: copy });
                        }}
                        placeholder="IPA / Pinyin"
                        className="sm:col-span-3 rounded-lg bg-slate-950 border border-slate-800 px-2.5 py-1.5 text-xs font-mono-code text-cyan-300"
                      />
                      <input
                        type="text"
                        value={v.pos}
                        onChange={(e) => {
                          const copy = [...doc.vocabulary];
                          copy[idx] = { ...copy[idx], pos: e.target.value };
                          updateDoc({ vocabulary: copy });
                        }}
                        placeholder="Loại từ"
                        className="sm:col-span-2 rounded-lg bg-slate-950 border border-slate-800 px-2 py-1.5 text-[11px] text-amber-200"
                      />
                      <input
                        type="text"
                        value={v.meaning}
                        onChange={(e) => {
                          const copy = [...doc.vocabulary];
                          copy[idx] = { ...copy[idx], meaning: e.target.value };
                          updateDoc({ vocabulary: copy });
                        }}
                        placeholder="Nghĩa tiếng Việt"
                        className="sm:col-span-3 rounded-lg bg-slate-950 border border-slate-800 px-2.5 py-1.5 text-xs text-emerald-200"
                      />
                      <div className="sm:col-span-1 flex justify-end gap-1">
                        <button type="button" onClick={() => speakOriginal(v.word)} className="p-1 text-cyan-300 hover:text-white cursor-pointer">
                          <Volume2 className="h-3.5 w-3.5" />
                        </button>
                        <button type="button" onClick={() => updateDoc({ vocabulary: doc.vocabulary.filter((_, i) => i !== idx) })} className="p-1 text-rose-400 hover:text-rose-300 cursor-pointer">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <input
                        type="text"
                        value={v.example}
                        onChange={(e) => {
                          const copy = [...doc.vocabulary];
                          copy[idx] = { ...copy[idx], example: e.target.value };
                          updateDoc({ vocabulary: copy });
                        }}
                        placeholder="Câu ví dụ trong video..."
                        className="sm:col-span-12 rounded-lg bg-slate-950 border border-slate-800 px-2.5 py-1 text-[11px] text-slate-300"
                      />
                    </div>
                  ))}
                  {doc.vocabulary.length === 0 && (
                    <div className="text-xs text-slate-500 italic text-center py-4">Bấm vào bất kỳ từ nào trong phụ đề để lưu ngay, hoặc bấm Tải &amp; Dịch Video!</div>
                  )}
                </div>
              </div>

              <div className="rounded-3xl border border-white/10 bg-slate-950/90 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black text-fuchsia-300 uppercase">Cấu Trúc Ngữ Pháp &amp; Mẫu Câu Hay ({doc.grammar.length})</h3>
                  <button
                    type="button"
                    onClick={() => updateDoc({ grammar: [...doc.grammar, { pattern: '', meaning: '', explanation: '', example: '' }] })}
                    className="px-3 py-1 rounded-xl bg-fuchsia-500/20 border border-fuchsia-400/40 text-fuchsia-200 text-xs font-bold cursor-pointer"
                  >
                    + Thêm cấu trúc
                  </button>
                </div>
                <div className="space-y-2.5">
                  {doc.grammar.map((g, idx) => (
                    <div key={idx} className="rounded-2xl bg-slate-900/80 border border-white/10 p-3 space-y-2">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={g.pattern}
                          onChange={(e) => {
                            const copy = [...doc.grammar];
                            copy[idx] = { ...copy[idx], pattern: e.target.value };
                            updateDoc({ grammar: copy });
                          }}
                          placeholder="Cấu trúc / Mẫu câu"
                          className="flex-1 rounded-lg bg-slate-950 border border-slate-700 px-2.5 py-1.5 text-xs font-black text-white"
                        />
                        <input
                          type="text"
                          value={g.meaning}
                          onChange={(e) => {
                            const copy = [...doc.grammar];
                            copy[idx] = { ...copy[idx], meaning: e.target.value };
                            updateDoc({ grammar: copy });
                          }}
                          placeholder="Nghĩa ngắn"
                          className="flex-1 rounded-lg bg-slate-950 border border-slate-800 px-2.5 py-1.5 text-xs text-amber-200"
                        />
                        <button type="button" onClick={() => updateDoc({ grammar: doc.grammar.filter((_, i) => i !== idx) })} className="p-1 text-rose-400 cursor-pointer">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <input
                        type="text"
                        value={g.explanation}
                        onChange={(e) => {
                          const copy = [...doc.grammar];
                          copy[idx] = { ...copy[idx], explanation: e.target.value };
                          updateDoc({ grammar: copy });
                        }}
                        placeholder="Giải thích ngữ nghĩa & cách dùng..."
                        className="w-full rounded-lg bg-slate-950 border border-slate-800 px-2.5 py-1 text-xs text-slate-300"
                      />
                    </div>
                  ))}
                  {doc.grammar.length === 0 && <div className="text-xs text-slate-500 italic text-center py-4">Chưa có cấu trúc ngữ pháp nào.</div>}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: PRACTICE (CLOZE LISTENING + AUTO-GENERATED QUIZ) */}
          {activeTab === 'practice' && (
            <div className="space-y-4">
              <div className="rounded-3xl border border-white/10 bg-slate-950/90 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-black text-cyan-300 uppercase">Luyện Nghe &amp; Che Từ (Cloze — Bấm Ô Trống Để Lật)</h3>
                  <div className="flex items-center gap-1.5 text-[11px]">
                    {[
                      { label: '20%', val: 0.2 },
                      { label: '30%', val: 0.3 },
                      { label: '45%', val: 0.45 },
                    ].map((opt) => (
                      <button
                        key={opt.val}
                        type="button"
                        onClick={() => {
                          setClozeRatio(opt.val);
                          setRevealedBlanks({});
                        }}
                        className={`px-2 py-1 rounded-lg font-bold cursor-pointer ${
                          clozeRatio === opt.val ? 'bg-cyan-500 text-slate-950' : 'bg-slate-900 text-slate-300'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                    <button type="button" onClick={() => setRevealedBlanks({})} className="px-2 py-1 rounded-lg bg-slate-800 text-slate-200 font-bold flex items-center gap-1 cursor-pointer">
                      <EyeOff className="h-3 w-3" /> Ẩn
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const all = {};
                        doc.lines.forEach((ln) => {
                          buildClozeTokens(ln.text, doc.lang, clozeRatio).forEach((tk) => {
                            if (tk.isBlank) all[`${ln.id}_${tk.index}`] = true;
                          });
                        });
                        setRevealedBlanks(all);
                      }}
                      className="px-2 py-1 rounded-lg bg-emerald-500/20 text-emerald-200 font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Eye className="h-3 w-3" /> Hiện
                    </button>
                  </div>
                </div>
                <div className="space-y-2 max-h-[300px] overflow-y-auto custom-scrollbar pr-1">
                  {doc.lines.slice(0, 30).map((ln) => {
                    const tokens = buildClozeTokens(ln.text, doc.lang, clozeRatio);
                    return (
                      <div key={ln.id} className="rounded-2xl bg-slate-900/80 border border-white/10 p-3 flex items-start justify-between gap-2">
                        <div className="space-y-1">
                          <button type="button" onClick={() => seekPlayerTo(ln.startSec, ln.id)} className="text-[10px] font-mono-code font-bold text-cyan-400 hover:underline cursor-pointer">
                            ▶ Nghe đoạn [{formatTimestamp(ln.startSec)}] trên video
                          </button>
                          <div className="text-sm font-bold text-white leading-relaxed">
                            {tokens.map((tk) => {
                              if (!tk.isBlank) return <span key={tk.index}>{tk.value}</span>;
                              const key = `${ln.id}_${tk.index}`;
                              const isOpen = Boolean(revealedBlanks[key]);
                              return (
                                <span key={tk.index}>
                                  {tk.prefix || ''}
                                  <button
                                    type="button"
                                    onClick={() => setRevealedBlanks((prev) => ({ ...prev, [key]: !prev[key] }))}
                                    className={`mx-0.5 px-1.5 py-0.5 rounded-md border font-black transition cursor-pointer ${
                                      isOpen
                                        ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                                        : 'bg-cyan-500/20 border-cyan-400/60 text-transparent hover:bg-cyan-500/35 select-none'
                                    }`}
                                  >
                                    {tk.value}
                                  </button>
                                  {tk.suffix || ''}
                                </span>
                              );
                            })}
                          </div>
                          {ln.translation && <div className="text-[11px] text-emerald-300/80">{ln.translation}</div>}
                        </div>
                        <button type="button" onClick={() => speakOriginal(ln.text)} className="p-2 rounded-xl bg-cyan-500/15 text-cyan-200 hover:bg-cyan-500 hover:text-slate-950 shrink-0 cursor-pointer">
                          <Volume2 className="h-4 w-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-3xl border border-white/10 bg-slate-950/90 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-black text-amber-200 uppercase flex items-center gap-1.5">
                    <HelpCircle className="h-4 w-4" />
                    Trắc Nghiệm Từ Nội Dung Video ({quizScore.correct}/{quizScore.total} đúng)
                  </h3>
                  <div className="flex gap-1.5">
                    {quizScore.answered > 0 && (
                      <button type="button" onClick={() => setQuizAnswers({})} className="px-2.5 py-1 rounded-xl bg-slate-800 text-xs font-bold text-slate-200 cursor-pointer">
                        Làm lại
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        updateDoc({
                          quiz: [
                            ...doc.quiz,
                            { question: 'Câu hỏi mới...', options: ['Đáp án A', 'Đáp án B', 'Đáp án C', 'Đáp án D'], answerIndex: 0, explanation: '' },
                          ],
                        })
                      }
                      className="px-2.5 py-1 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-200 text-xs font-bold cursor-pointer"
                    >
                      + Thêm câu hỏi
                    </button>
                  </div>
                </div>
                <div className="space-y-3">
                  {doc.quiz.map((q, qi) => {
                    const picked = quizAnswers[qi];
                    return (
                      <div key={qi} className="rounded-2xl bg-slate-900/80 border border-white/10 p-3.5 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="text-xs sm:text-sm font-black text-white">Câu {qi + 1}: {q.question}</div>
                          <button type="button" onClick={() => updateDoc({ quiz: doc.quiz.filter((_, idx) => idx !== qi) })} className="text-slate-500 hover:text-rose-400 cursor-pointer">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {(q.options || []).map((opt, oi) => {
                            const isPicked = picked === oi;
                            const isRight = oi === q.answerIndex;
                            let cls = 'bg-slate-950 border-slate-800 text-slate-200 hover:border-cyan-400';
                            if (picked !== undefined) {
                              if (isRight) cls = 'bg-emerald-500/25 border-emerald-400 text-emerald-100';
                              else if (isPicked) cls = 'bg-rose-500/25 border-rose-400 text-rose-100';
                            }
                            return (
                              <button
                                key={oi}
                                type="button"
                                onClick={() => setQuizAnswers((prev) => ({ ...prev, [qi]: oi }))}
                                className={`text-left px-3 py-2 rounded-xl border text-xs font-bold transition cursor-pointer ${cls}`}
                              >
                                <span className="font-black mr-1.5">{String.fromCharCode(65 + oi)}.</span>
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                        {picked !== undefined && q.explanation && (
                          <div className="text-[11px] text-cyan-200 bg-cyan-950/35 border border-cyan-500/25 rounded-xl px-3 py-1.5">
                            💡 {q.explanation}
                          </div>
                        )}
                      </div>
                    );
                  })}
                  {doc.quiz.length === 0 && (
                    <div className="text-xs text-slate-500 italic text-center py-4">
                      Bấm <strong>Tải &amp; Dịch Video Ngay</strong> hoặc <strong>AI Soạn Giáo Trình</strong> để tự sinh 6 câu hỏi Quiz!
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: SAVE & EXPORT */}
          {activeTab === 'export' && (
            <div className="rounded-3xl border border-white/10 bg-slate-950/90 p-4 space-y-4">
              <div className="rounded-2xl bg-slate-900/80 border border-emerald-500/30 p-3 space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold text-emerald-200">
                  <span>☁️ Đồng bộ đám mây toàn thiết bị</span>
                  <span>{(storageBytes / 1024).toFixed(1)} / {Math.round(MAX_STORAGE_BYTES / 1024)} KB</span>
                </div>
                <div className="h-2 rounded-full bg-slate-950 overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-emerald-400 to-cyan-400" style={{ width: `${Math.min(100, Math.round((storageBytes / MAX_STORAGE_BYTES) * 100))}%` }} />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    triggerTextDownload(exportStudyDocToWordHtml(doc), buildStudyDocFilename(doc, 'doc'), 'application/msword;charset=utf-8');
                    addToast?.('📄 Đã tải file Word (.doc)!', 'success');
                  }}
                  className="p-3 rounded-2xl bg-blue-600/25 border border-blue-400/50 text-blue-100 hover:bg-blue-600/35 text-xs font-black flex flex-col items-center gap-1.5 cursor-pointer"
                >
                  <Download className="h-5 w-5 text-blue-300" />
                  <span>Xuất Word (.doc)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    triggerTextDownload(markdownPreview, buildStudyDocFilename(doc, 'md'), 'text/markdown;charset=utf-8');
                    addToast?.('📝 Đã tải Markdown (.md)!', 'success');
                  }}
                  className="p-3 rounded-2xl bg-cyan-600/20 border border-cyan-400/40 text-cyan-100 hover:bg-cyan-600/30 text-xs font-black flex flex-col items-center gap-1.5 cursor-pointer"
                >
                  <FileText className="h-5 w-5 text-cyan-300" />
                  <span>Xuất Markdown (.md)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    triggerTextDownload(exportStudyDocToSrt(doc), buildStudyDocFilename(doc, 'srt'), 'text/plain;charset=utf-8');
                    addToast?.('🎬 Đã tải phụ đề song ngữ (.srt)!', 'success');
                  }}
                  className="p-3 rounded-2xl bg-fuchsia-600/20 border border-fuchsia-400/40 text-fuchsia-100 hover:bg-fuchsia-600/30 text-xs font-black flex flex-col items-center gap-1.5 cursor-pointer"
                >
                  <Clock className="h-5 w-5 text-fuchsia-300" />
                  <span>Xuất Phụ Đề (.srt)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    triggerTextDownload(exportStudyDocToText(doc), buildStudyDocFilename(doc, 'txt'), 'text/plain;charset=utf-8');
                    addToast?.('📃 Đã tải văn bản (.txt)!', 'success');
                  }}
                  className="p-3 rounded-2xl bg-slate-800 border border-white/15 text-slate-100 hover:bg-slate-700 text-xs font-black flex flex-col items-center gap-1.5 cursor-pointer"
                >
                  <FileText className="h-5 w-5 text-slate-300" />
                  <span>Xuất Văn Bản (.txt)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    triggerTextDownload(JSON.stringify(doc, null, 2), buildStudyDocFilename(doc, 'json'), 'application/json;charset=utf-8');
                    addToast?.('💾 Đã tải bản sao lưu (.json)!', 'success');
                  }}
                  className="p-3 rounded-2xl bg-emerald-600/20 border border-emerald-400/40 text-emerald-100 hover:bg-emerald-600/30 text-xs font-black flex flex-col items-center gap-1.5 cursor-pointer"
                >
                  <Save className="h-5 w-5 text-emerald-300" />
                  <span>Sao lưu (.json)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(markdownPreview).then(
                      () => addToast?.('📋 Đã copy giáo trình Markdown!', 'success'),
                      () => addToast?.('⚠️ Không thể truy cập clipboard.', 'warning')
                    );
                  }}
                  className="p-3 rounded-2xl bg-amber-500/20 border border-amber-400/40 text-amber-100 hover:bg-amber-500/30 text-xs font-black flex flex-col items-center gap-1.5 cursor-pointer"
                >
                  <Copy className="h-5 w-5 text-amber-300" />
                  <span>Copy Markdown</span>
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                <input ref={jsonImportRef} type="file" accept=".json" onChange={handleImportJsonDoc} className="hidden" />
                <button type="button" onClick={() => jsonImportRef.current?.click()} className="px-3 py-1.5 rounded-xl bg-slate-900 border border-white/15 text-xs font-bold text-slate-200 cursor-pointer">
                  📥 Nhập .json
                </button>
                <button type="button" onClick={() => window.print()} className="px-3 py-1.5 rounded-xl bg-slate-900 border border-white/15 text-xs font-bold text-slate-200 flex items-center gap-1.5 cursor-pointer">
                  <Printer className="h-3.5 w-3.5" /> In giáo trình
                </button>
                <button
                  type="button"
                  onClick={() => setShowOverlaySubOnVideo((v) => !v)}
                  className="px-3 py-1.5 rounded-xl bg-slate-900 border border-white/15 text-xs font-bold text-cyan-200 cursor-pointer"
                >
                  {showOverlaySubOnVideo ? '✅ Phụ đề nổi trên MP4' : 'Ẩn phụ đề nổi MP4'}
                </button>
              </div>

              <pre className="rounded-2xl bg-slate-900 border border-white/10 p-3 text-[11px] text-slate-200 font-mono-code whitespace-pre-wrap max-h-64 overflow-y-auto custom-scrollbar">
                {markdownPreview}
              </pre>
            </div>
          )}

          {/* TAB 6: QUICK 100-VIDEO LIBRARY SWITCHER */}
          {activeTab === 'library' && (
            <div className="rounded-3xl border border-white/10 bg-slate-950/90 p-4 space-y-3">
              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={libSearch}
                  onChange={(e) => setLibSearch(e.target.value)}
                  placeholder="Tìm nhanh trong 100 Video HD (IPA, IELTS, Pinyin, HSK)..."
                  className="flex-1 min-w-[180px] rounded-xl bg-slate-900 border border-slate-700 px-3 py-1.5 text-xs text-white"
                />
                <select
                  value={libLang}
                  onChange={(e) => setLibLang(e.target.value)}
                  className="rounded-xl bg-slate-900 border border-slate-700 px-3 py-1.5 text-xs text-white"
                >
                  <option value="all">Tất cả (100)</option>
                  <option value="en">🇬🇧 Tiếng Anh (50)</option>
                  <option value="zh">🇨🇳 Tiếng Trung (50)</option>
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[600px] overflow-y-auto custom-scrollbar pr-1">
                {libraryMatches.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => handleImportFromLibrary(v)}
                    className="text-left flex items-center gap-2.5 p-2.5 rounded-2xl bg-slate-900/85 hover:bg-slate-800 border border-white/10 hover:border-cyan-400/60 transition cursor-pointer"
                  >
                    <img
                      src={`https://i.ytimg.com/vi/${v.youtubeId}/hqdefault.jpg`}
                      alt={v.title}
                      loading="lazy"
                      className="w-20 h-14 rounded-xl object-cover shrink-0"
                    />
                    <div className="min-w-0 space-y-0.5">
                      <div className="text-xs font-black text-white line-clamp-2">{v.title}</div>
                      <div className="text-[10px] text-cyan-300 truncate">{v.lang === 'zh' ? '🇨🇳 Trung' : '🇬🇧 Anh'} • {v.channel}</div>
                      <div className="text-[10px] text-emerald-300 font-bold">Bấm để mở &amp; dịch tự động →</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
